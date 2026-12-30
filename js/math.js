// Pure statistical and portfolio math helpers (zero dependencies).

export const pdf = (x, mu = 0, sd = 1) =>
  Math.exp(-(((x - mu) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI));

// Complementary error function (Numerical Recipes, relative error < 1.2e-7).
function erfc(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + z / 2);
  const r =
    t *
    Math.exp(
      -z * z -
        1.26551223 +
        t *
          (1.00002368 +
            t *
              (0.37409196 +
                t *
                  (0.09678418 +
                    t *
                      (-0.18628806 +
                        t *
                          (0.27886807 +
                            t *
                              (-1.13520398 +
                                t *
                                  (1.48851587 +
                                    t * (-0.82215223 + t * 0.17087277))))))))
    );
  return x >= 0 ? r : 2 - r;
}

export const cdf = (x, mu = 0, sd = 1) => erfc(-(x - mu) / (sd * Math.SQRT2)) / 2;

export const randn = () =>
  Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const snap = (v, step = 0.05) => Math.round(v / step) * step;

export const pct = (v, decimals = 1) => `${(v * 100).toFixed(decimals)}%`;

export const signed = (v, decimals = 2) => {
  if (Math.abs(v) < 1e-9) return '0';
  const sign = v < 0 ? '−' : '+';
  return sign + Math.abs(v).toFixed(decimals).replace(/\.?0+$/, '');
};

// Share (0 to 1) of a guessed histogram that overlaps the simulated one.
export function overlap(a, b) {
  const totalA = a.reduce((sum, v) => sum + v, 0) || 1;
  const totalB = b.reduce((sum, v) => sum + v, 0) || 1;
  return a.reduce((acc, v, i) => acc + Math.min(v / totalA, b[i] / totalB), 0);
}

// Compute expected return, annualized volatility, Sharpe ratio, and 95% annual VaR.
export function portfolioStats(weights, assets, corr, rf = 0.03) {
  let ret = 0;
  let variance = 0;

  for (let i = 0; i < weights.length; i++) {
    ret += weights[i] * assets[i].ret;
    for (let j = 0; j < weights.length; j++) {
      variance += weights[i] * weights[j] * assets[i].vol * assets[j].vol * corr[i][j];
    }
  }

  const vol = Math.sqrt(Math.max(0, variance));
  const sharpe = vol > 1e-6 ? (ret - rf) / vol : 0;
  const var95 = Math.max(0, 1.64485 * vol - ret);

  return { ret, vol, sharpe, var95 };
}

// Build NxN covariance matrix from asset volatilities and correlation matrix.
export function buildCovMatrix(assets, corr) {
  const n = assets.length;
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => assets[i].vol * assets[j].vol * corr[i][j])
  );
}

// Exact fractional risk contribution RC_i = w_i (Σw)_i / (w^T Σ w).
export function riskContributions(weights, cov) {
  const n = weights.length;
  const Sw = Array(n).fill(0);
  let totalVar = 0;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) s += cov[i][j] * weights[j];
    Sw[i] = s;
    totalVar += weights[i] * s;
  }
  if (totalVar <= 1e-12) return weights.map(() => 1 / n);
  return weights.map((w, i) => (w * Sw[i]) / totalVar);
}

// Euclidean projection of vector v onto the probability simplex {w >= 0, sum w = 1}.
export function projectSimplex(v) {
  const n = v.length;
  const u = [...v].sort((a, b) => b - a);
  let cssv = 0;
  let rho = 0;
  for (let i = 0; i < n; i++) {
    cssv += u[i];
    if (u[i] - (cssv - 1) / (i + 1) > 0) rho = i;
  }
  let sumTop = 0;
  for (let i = 0; i <= rho; i++) sumTop += u[i];
  const theta = (sumTop - 1) / (rho + 1);
  return v.map((x) => Math.max(0, x - theta));
}

// Long-only Global Minimum Variance solver via projected gradient descent.
export function solveMinVar(assets, corr) {
  const n = assets.length;
  const cov = buildCovMatrix(assets, corr);
  let w = Array(n).fill(1 / n);
  let lr = 2.0;
  for (let iter = 0; iter < 400; iter++) {
    const grad = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = 0; j < n; j++) s += cov[i][j] * w[j];
      grad[i] = 2 * s;
    }
    const next = projectSimplex(w.map((wi, i) => wi - lr * grad[i]));
    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(next[i] - w[i]);
    w = next;
    if (diff < 1e-7) break;
    if (iter === 120) lr = 0.8;
    if (iter === 250) lr = 0.25;
  }
  return w;
}

// Long-only Max Sharpe solver via projected gradient ascent on (w^T mu - rf) / sqrt(w^T Sigma w).
export function solveMaxSharpe(assets, corr, rf = 0.03) {
  const n = assets.length;
  const cov = buildCovMatrix(assets, corr);
  let w = Array(n).fill(1 / n);
  let lr = 0.12;
  for (let iter = 0; iter < 500; iter++) {
    let excess = 0;
    let variance = 0;
    const Sw = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      excess += w[i] * (assets[i].ret - rf);
      let s = 0;
      for (let j = 0; j < n; j++) s += cov[i][j] * w[j];
      Sw[i] = s;
      variance += w[i] * s;
    }
    const vol = Math.sqrt(Math.max(1e-12, variance));
    const grad = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      grad[i] = ((assets[i].ret - rf) * vol - (excess * Sw[i]) / vol) / variance;
    }
    const next = projectSimplex(w.map((wi, i) => wi + lr * grad[i]));
    let diff = 0;
    for (let i = 0; i < n; i++) diff += Math.abs(next[i] - w[i]);
    w = next;
    if (diff < 1e-7) break;
    if (iter === 180) lr = 0.04;
    if (iter === 340) lr = 0.015;
  }
  return w;
}

// Exact Equal Risk Contribution (Risk Parity) solver via cyclical coordinate descent.
export function solveRiskParity(assets, corr) {
  const n = assets.length;
  const cov = buildCovMatrix(assets, corr);
  let w = assets.map((a) => 1 / a.vol);
  let s = w.reduce((a, b) => a + b, 0);
  w = w.map((x) => x / s);

  for (let iter = 0; iter < 200; iter++) {
    let maxDiff = 0;
    for (let i = 0; i < n; i++) {
      let b = 0;
      for (let j = 0; j < n; j++) if (j !== i) b += cov[i][j] * w[j];
      const a = cov[i][i];
      // Solve a*x^2 + b*x - 1/n = 0 (unnormalized positive root)
      const disc = b * b + (4 * a) / n;
      const xNew = (-b + Math.sqrt(Math.max(0, disc))) / (2 * a);
      maxDiff = Math.max(maxDiff, Math.abs(xNew - w[i]));
      w[i] = xNew;
    }
    if (maxDiff < 1e-8) break;
  }
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
}
