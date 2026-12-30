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
