// Interactive visualizations for Modules 4, 5, and 6 (15 bespoke concept widgets).
import { pdf, clamp, pct, signed } from '../math.js';
import { createPlot, scales, gridX, gridY, axes, axisLabels, polyline, areaPath, rng, randnSeeded, sliderHTML } from './svg.js';
import { pop } from '../fx.js';

export const VIZ_2 = {
  // 4.1 Sample vs Population
  '4.1': (host, onExplore) => {
    const trueMu = 0.4;
    const trueSd = 1.4;
    let n = 20;
    let sample = [];

    const drawSample = () => {
      sample = Array.from({ length: n }, () => trueMu + trueSd * (Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())));
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Sample histogram compared against hidden population bell"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Sample Mean x̄</span><strong id="mXbar" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>True Population μ</span><strong class="t-teal">+0.40%</strong></div>
        <div class="viz-metric"><span>Sample SD s</span><strong id="mS">—</strong></div>
      </div>
      <div class="row">
        <button class="chip" data-n="8">n = 8</button>
        <button class="chip" data-n="25" aria-pressed="true">n = 25</button>
        <button class="chip" data-n="100">n = 100</button>
        <button class="chip" data-n="400">n = 400</button>
        <button class="btn" id="vnew">Draw fresh sample</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const bins = 16;
      const xMin = -4.5;
      const xMax = 5.5;
      const bw = (xMax - xMin) / bins;
      const counts = Array(bins).fill(0);
      sample.forEach((v) => counts[clamp(Math.floor((v - xMin) / bw), 0, bins - 1)]++);
      const dens = counts.map((c) => c / (sample.length * bw));
      const yMax = Math.max(0.4, ...dens) * 1.12;
      const sc = scales(W, H, [xMin, xMax], [0, yMax]);

      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => `${signed(v, 0)}%`);
      dens.forEach((d, i) => {
        const x0 = sc.x(xMin + i * bw);
        const x1 = sc.x(xMin + (i + 1) * bw);
        out += `<rect x="${x0 + 1}" y="${sc.y(d)}" width="${Math.max(1, x1 - x0 - 2)}" height="${sc.y(0) - sc.y(d)}" rx="1.5" fill="var(--sky)" opacity="0.65"/>`;
      });

      const xs = Array.from({ length: 121 }, (_, i) => xMin + ((xMax - xMin) * i) / 120);
      out += `<path d="${polyline(xs.map((x) => [x, pdf(x, trueMu, trueSd)]), sc)}" class="ghostc"/>`;
      const xbar = sample.reduce((a, b) => a + b, 0) / sample.length;
      out += `<line x1="${sc.x(trueMu)}" x2="${sc.x(trueMu)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--teal)" stroke-width="2" stroke-dasharray="4 4"/>`;
      out += `<line x1="${sc.x(xbar)}" x2="${sc.x(xbar)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--gold)" stroke-width="2.5"/>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const xbar = sample.reduce((a, b) => a + b, 0) / sample.length;
      const s = Math.sqrt(sample.reduce((a, v) => a + (v - xbar) ** 2, 0) / Math.max(1, sample.length - 1));
      host.querySelector('#mXbar').textContent = `${signed(xbar, 2)}%`;
      host.querySelector('#mS').textContent = `${s.toFixed(2)}%`;
      plot.draw();
    };

    host.querySelectorAll('[data-n]').forEach((b) => {
      b.onclick = () => {
        n = +b.dataset.n;
        host.querySelectorAll('[data-n]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        drawSample();
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vnew').onclick = () => { drawSample(); pop(5); sync(); onExplore(); };
    n = 25;
    drawSample();
    sync();
    return () => plot.destroy();
  },

  // 4.2 Law of Large Numbers: 10 running-average trajectories funneling to μ
  '4.2': (host, onExplore) => {
    const mu = 8;
    let sigma = 18;
    let seed = 77;
    let paths = [];

    const simulate = () => {
      const r = rng(seed);
      paths = Array.from({ length: 10 }, () => {
        let sum = 0;
        const pts = [];
        for (let t = 1; t <= 250; t++) {
          sum += mu + sigma * randnSeeded(r);
          pts.push([t, sum / t]);
        }
        return pts;
      });
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="10 running sample means converging toward true mu"></svg>
      <div class="row" style="justify-content:space-between">
        <div style="flex:1;min-width:200px">${sliderHTML('vsig', 'Underlying noise σ', 'orange', 6, 36, 2, sigma, '18%')}</div>
        <button class="btn" id="vsim">Re-simulate 10 paths</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [1, 250], [-18, 34]);
      let out = gridX(sc, [1, 50, 100, 150, 200, 250], H, (v) => `n=${v}`);
      out += gridY(sc, [-10, 0, 8, 16, 26], W, (v) => `${v}%`);

      // ±2*sigma/sqrt(n) funnel
      const upper = [];
      const lower = [];
      for (let t = 4; t <= 250; t += 4) {
        const err = (1.96 * sigma) / Math.sqrt(t);
        upper.push([t, clamp(mu + err, -18, 34)]);
        lower.push([t, clamp(mu - err, -18, 34)]);
      }
      out += `<path d="${polyline(upper, sc)}" class="ghostc"/>`;
      out += `<path d="${polyline(lower, sc)}" class="ghostc"/>`;

      paths.forEach((pts, i) => {
        out += `<path d="${polyline(pts, sc)}" stroke="${i === 0 ? 'var(--gold)' : 'var(--sky)'}" stroke-width="${i === 0 ? 2.4 : 1.2}" opacity="${i === 0 ? 0.95 : 0.4}" fill="none"/>`;
      });
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(mu)}" y2="${sc.y(mu)}" stroke="var(--teal)" stroke-width="2"/>`;
      out += `<text x="${W - sc.pad.r - 4}" y="${sc.y(mu) - 6}" text-anchor="end" fill="var(--teal)">True μ = 8%</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vsigo').textContent = `${sigma}%`;
      simulate();
      plot.draw();
    };

    host.querySelector('#vsig').oninput = (e) => { sigma = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vsim').onclick = () => { seed += 13; pop(5); sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 4.3 Central Limit Theorem: parent shape + sample size n -> Normal bell
  '4.3': (host, onExplore) => {
    let shape = 'skew';
    let n = 1;

    const sampleOne = (r) => {
      if (shape === 'uniform') return r();
      if (shape === 'skew') return -Math.log(Math.max(1e-5, r())) / 3;
      return r() < 0.5 ? 0.12 + r() * 0.16 : 0.72 + r() * 0.16; // bimodal U
    };

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Parent distribution shape">
        <button data-s="uniform">Uniform (Flat)</button>
        <button data-s="skew" aria-pressed="true">Right-Skewed</button>
        <button data-s="bimodal">U-Shaped (Bimodal)</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Distribution of sample means morphing into a Normal bell"></svg>
      ${sliderHTML('vn', 'Draws averaged per sample (n)', 'gold', 1, 25, 1, n, 'n = 1 (raw parent)')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const r = rng(909);
      const means = Array.from({ length: 1200 }, () => {
        let sum = 0;
        for (let k = 0; k < n; k++) sum += sampleOne(r);
        return sum / n;
      });
      const avg = means.reduce((a, b) => a + b, 0) / means.length;
      const sd = Math.sqrt(means.reduce((a, v) => a + (v - avg) ** 2, 0) / means.length) || 0.05;

      const xMin = 0;
      const xMax = shape === 'skew' ? 1.4 : 1.0;
      const bins = 28;
      const bw = (xMax - xMin) / bins;
      const counts = Array(bins).fill(0);
      means.forEach((v) => {
        const i = Math.floor((v - xMin) / bw);
        if (i >= 0 && i < bins) counts[i]++;
      });
      const dens = counts.map((c) => c / (means.length * bw));
      const yMax = Math.max(...dens, pdf(avg, avg, sd)) * 1.15;
      const sc = scales(W, H, [xMin, xMax], [0, yMax]);

      let out = gridX(sc, [0, 0.25, 0.5, 0.75, 1.0], H, (v) => v.toFixed(2));
      dens.forEach((d, i) => {
        const x0 = sc.x(xMin + i * bw);
        const x1 = sc.x(xMin + (i + 1) * bw);
        out += `<rect x="${x0 + 1}" y="${sc.y(d)}" width="${Math.max(1, x1 - x0 - 2)}" height="${sc.y(0) - sc.y(d)}" rx="1.5" fill="var(--gold)" opacity="0.78"/>`;
      });

      if (n >= 2) {
        const xs = Array.from({ length: 100 }, (_, i) => xMin + ((xMax - xMin) * i) / 99);
        out += `<path d="${polyline(xs.map((x) => [x, pdf(x, avg, sd)]), sc)}" class="ghostc"/>`;
      }
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vno').textContent = n === 1 ? 'n = 1 (raw parent)' : `n = ${n} averaged`;
      plot.draw();
    };

    host.querySelectorAll('[data-s]').forEach((b) => {
      b.onclick = () => {
        shape = b.dataset.s;
        host.querySelectorAll('[data-s]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vn').oninput = (e) => { n = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 4.4 Confidence Intervals: launch 40 intervals
  '4.4': (host, onExplore) => {
    const Z = { 80: 1.282, 90: 1.645, 95: 1.96, 99: 2.576 };
    let conf = 95;
    let seed = 44;
    let intervals = [];

    const drawBatch = () => {
      const r = rng(seed);
      const z = Z[conf];
      const se = 1.0;
      intervals = Array.from({ length: 40 }, () => {
        const mean = randnSeeded(r) * se;
        const lo = mean - z * se;
        const hi = mean + z * se;
        return { mean, lo, hi, hit: lo <= 0 && hi >= 0 };
      });
    };

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Confidence level">
        <button data-c="80">80% CI</button>
        <button data-c="90">90% CI</button>
        <button data-c="95" aria-pressed="true">95% CI</button>
        <button data-c="99">99% CI</button>
      </div>
      <svg id="vsvg" class="plot" role="img" aria-label="40 confidence intervals compared against true vertical mu line"></svg>
      <div class="row" style="justify-content:space-between">
        <span id="ciStat" class="mono small"></span>
        <button class="btn" id="vlaunch">Launch 40 new samples</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [-5.5, 5.5], [0, 41], { l: 24, r: 24, t: 20, b: 30 });
      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => (v === 0 ? 'True μ' : `${signed(v, 0)} SE`));
      out += `<line x1="${sc.x(0)}" x2="${sc.x(0)}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" stroke="var(--gold)" stroke-width="2"/>`;

      intervals.forEach((iv, i) => {
        const y = sc.y(i + 1);
        const col = iv.hit ? 'var(--teal)' : 'var(--coral)';
        out += `<line x1="${sc.x(iv.lo).toFixed(1)}" x2="${sc.x(iv.hi).toFixed(1)}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col}" stroke-width="${iv.hit ? 1.8 : 2.6}" opacity="${iv.hit ? 0.78 : 1}"/>`;
        out += `<circle cx="${sc.x(iv.mean).toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${col}"/>`;
      });
      return out;
    });

    const sync = () => {
      drawBatch();
      const hits = intervals.filter((iv) => iv.hit).length;
      host.querySelector('#ciStat').innerHTML = `Captured true μ: <b class="t-teal">${hits} / 40</b> (${Math.round((hits / 40) * 100)}%) · Missed: <b class="t-pink">${40 - hits}</b>`;
      plot.draw();
    };

    host.querySelectorAll('[data-c]').forEach((b) => {
      b.onclick = () => {
        conf = +b.dataset.c;
        host.querySelectorAll('[data-c]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vlaunch').onclick = () => { seed += 19; pop(5); sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 4.5 Estimation Error in Returns: Merton's blur SE = σ/√T
  '4.5': (host, onExplore) => {
    let years = 10;
    let vol = 18;
    const trueMu = 8;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="95 percent confidence funnel of expected return shrinking slowly over 100 years"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>History (T)</span><strong id="mT" class="t-gold">10 yrs</strong></div>
        <div class="viz-metric"><span>Std Error (σ/√T)</span><strong id="mSe" class="t-orange">—</strong></div>
        <div class="viz-metric"><span>95% Range around +8%</span><strong id="mCi">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vt', 'Calendar years of data (T)', 'gold', 1, 100, 1, years, '10 yrs')}
        ${sliderHTML('vvol', 'Annual volatility σ', 'orange', 6, 36, 2, vol, '18%')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [1, 100], [-25, 42]);
      let out = gridX(sc, [1, 20, 40, 60, 80, 100], H, (v) => `${v}y`);
      out += gridY(sc, [-20, 0, 8, 20, 40], W, (v) => `${v}%`);

      const topPts = [];
      const botPts = [];
      for (let t = 2; t <= 100; t += 2) {
        const hw = (1.96 * vol) / Math.sqrt(t);
        topPts.push([t, clamp(trueMu + hw, -25, 42)]);
        botPts.push([t, clamp(trueMu - hw, -25, 42)]);
      }
      const bandPoly = [...topPts, ...botPts.reverse()];
      out += `<path d="${polyline(bandPoly, sc)}Z" fill="var(--orange)" opacity="0.2"/>`;
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(trueMu)}" y2="${sc.y(trueMu)}" stroke="var(--teal)" stroke-width="2"/>`;

      const hw = (1.96 * vol) / Math.sqrt(years);
      const px = sc.x(years);
      out += `<line x1="${px}" x2="${px}" y1="${sc.y(clamp(trueMu - hw, -25, 42))}" y2="${sc.y(clamp(trueMu + hw, -25, 42))}" stroke="var(--gold)" stroke-width="4"/>`;
      out += `<circle cx="${px}" cy="${sc.y(trueMu)}" r="5" fill="var(--gold)"/>`;
      return out + axes(sc, W, H, { zeroY: true });
    });

    const sync = () => {
      const se = vol / Math.sqrt(years);
      const hw = 1.96 * se;
      host.querySelector('#vto').textContent = `${years} yrs`;
      host.querySelector('#vvolo').textContent = `${vol}%`;
      host.querySelector('#mT').textContent = `${years} yrs`;
      host.querySelector('#mSe').textContent = `±${se.toFixed(1)}%`;
      host.querySelector('#mCi').textContent = `${signed(trueMu - hw, 1)}% to ${signed(trueMu + hw, 1)}%`;
      plot.draw();
    };

    host.querySelector('#vt').oninput = (e) => { years = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vvol').oninput = (e) => { vol = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 5.1 Covariance: signed quadrant rectangles
  '5.1': (host, onExplore) => {
    const r = rng(501);
    const base = Array.from({ length: 24 }, () => [randnSeeded(r), randnSeeded(r)]);
    let rho = 0.7;

    host.innerHTML = `
      <svg id="vsvg" class="plot" role="img" aria-label="Scatter plot with positive teal and negative coral covariance rectangles"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Cov(X, Y)</span><strong id="mCov" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Positive Area Count</span><strong id="mPos" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Negative Area Count</span><strong id="mNeg" class="t-coral">—</strong></div>
      </div>
      ${sliderHTML('vrho', 'Co-movement strength', 'gold', -0.95, 0.95, 0.05, rho, '+0.70')}`;

    const svg = host.querySelector('#vsvg');
    const getPts = () => base.map(([u, v]) => [u * 1.4, (rho * u + Math.sqrt(Math.max(0, 1 - rho * rho)) * v) * 1.4]);
    const getMeans = (pts) => [
      pts.reduce((a, p) => a + p[0], 0) / pts.length,
      pts.reduce((a, p) => a + p[1], 0) / pts.length,
    ];

    const plot = createPlot(svg, (W, H) => {
      const pts = getPts();
      const [mx, my] = getMeans(pts);
      const sc = scales(W, H, [-4, 4], [-4, 4]);
      const cx = sc.x(mx);
      const cy = sc.y(my);
      let out = axes(sc, W, H);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${cy.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="var(--gold)" stroke-width="1.3" stroke-dasharray="4 4"/>`;
      out += `<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" stroke="var(--gold)" stroke-width="1.3" stroke-dasharray="4 4"/>`;

      pts.forEach(([x, y]) => {
        const px = sc.x(x);
        const py = sc.y(y);
        const pos = (x - mx) * (y - my) >= 0;
        const col = pos ? 'var(--teal)' : 'var(--coral)';
        out += `<rect x="${Math.min(cx, px).toFixed(1)}" y="${Math.min(cy, py).toFixed(1)}" width="${Math.abs(px - cx).toFixed(1)}" height="${Math.abs(py - cy).toFixed(1)}" fill="${col}" opacity="0.11" stroke="${col}" stroke-opacity="0.3"/>`;
        out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${col}"/>`;
      });
      out += `<text x="${cx + 6}" y="${sc.pad.t + 12}" fill="var(--gold)">x̄</text>`;
      out += `<text x="${W - sc.pad.r - 4}" y="${cy - 6}" text-anchor="end" fill="var(--gold)">ȳ</text>`;
      return out + axisLabels(W, H, sc, 'Asset X Return', 'Asset Y Return');
    });

    const sync = () => {
      const pts = getPts();
      const [mx, my] = getMeans(pts);
      const cov = pts.reduce((a, [x, y]) => a + (x - mx) * (y - my), 0) / (pts.length - 1);
      const pos = pts.filter(([x, y]) => (x - mx) * (y - my) >= 0).length;
      host.querySelector('#vrhoo').textContent = signed(rho, 2);
      host.querySelector('#mCov').textContent = signed(cov, 2);
      host.querySelector('#mPos').textContent = String(pos);
      host.querySelector('#mNeg').textContent = String(pts.length - pos);
      plot.draw();
    };

    host.querySelector('#vrho').oninput = (e) => { rho = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 5.2 Correlation: interactive ρ explorer + mystery guess mode
  '5.2': (host, onExplore) => {
    let seed = 502;
    const makeBase = () => {
      const r = rng(seed);
      return Array.from({ length: 65 }, () => [randnSeeded(r), randnSeeded(r)]);
    };
    let base = makeBase();
    let rho = 0.65;
    let mystery = false;
    let secretRho = 0.65;
    let guess = 0;
    let streak = 0;

    const sampleCorr = (pts) => {
      const n = pts.length;
      const mx = pts.reduce((a, p) => a + p[0], 0) / n;
      const my = pts.reduce((a, p) => a + p[1], 0) / n;
      let num = 0, dx = 0, dy = 0;
      pts.forEach(([x, y]) => { num += (x - mx) * (y - my); dx += (x - mx) ** 2; dy += (y - my) ** 2; });
      return num / Math.sqrt(Math.max(1e-9, dx * dy));
    };

    const getPts = (targetRho) => base.map(([u, v]) => [u, targetRho * u + Math.sqrt(Math.max(0, 1 - targetRho * targetRho)) * v]);

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Correlation mode">
        <button data-mode="explore" aria-pressed="true">Explore ρ</button>
        <button data-mode="mystery">Mystery ρ Game</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Scatter plot demonstrating Pearson correlation from minus 1 to plus 1"></svg>
      <div id="exploreWrap">
        <div class="row" style="margin-bottom:10px">
          <button class="chip" data-r="-0.9">ρ = −0.9</button>
          <button class="chip" data-r="-0.4">ρ = −0.4</button>
          <button class="chip" data-r="0">ρ = 0.0</button>
          <button class="chip" data-r="0.5">ρ = +0.5</button>
          <button class="chip" data-r="0.95">ρ = +0.95</button>
        </div>
        ${sliderHTML('vrho', 'Target correlation ρ', 'teal', -1, 1, 0.05, rho, '+0.65')}
      </div>
      <div id="mysteryWrap" hidden>
        ${sliderHTML('vguess', 'Your guess for ρ', 'gold', -1, 1, 0.05, 0, '0.00')}
        <div class="row" style="margin-top:8px;justify-content:space-between">
          <button class="btn" id="vcheck">Check Guess</button>
          <span id="mStreak" class="mono small">Streak: 0</span>
        </div>
      </div>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const activeRho = mystery ? secretRho : rho;
      const pts = getPts(activeRho);
      const sc = scales(W, H, [-3.5, 3.5], [-3.5, 3.5]);
      let out = axes(sc, W, H, { zeroX: true, zeroY: true });
      if (!mystery) {
        out += `<line x1="${sc.x(-3)}" y1="${sc.y(-3 * activeRho)}" x2="${sc.x(3)}" y2="${sc.y(3 * activeRho)}" stroke="var(--gold)" stroke-width="2" stroke-dasharray="4 4"/>`;
      }
      pts.forEach(([x, y]) => {
        out += `<circle cx="${sc.x(clamp(x, -3.4, 3.4)).toFixed(1)}" cy="${sc.y(clamp(y, -3.4, 3.4)).toFixed(1)}" r="4" fill="var(--violet)" opacity="0.82"/>`;
      });
      return out + axisLabels(W, H, sc, 'Asset X', 'Asset Y');
    });

    const newMystery = () => {
      seed += 29;
      base = makeBase();
      const choices = [-0.9, -0.7, -0.45, -0.2, 0.0, 0.25, 0.5, 0.75, 0.9];
      secretRho = choices[Math.floor(Math.random() * choices.length)];
      guess = 0;
      host.querySelector('#vguess').value = 0;
      host.querySelector('#vguesso').textContent = '0.00';
      host.querySelector('#vnote').textContent = 'Estimate the correlation ρ of this cloud (within ±0.15 keeps your streak alive).';
      plot.draw();
    };

    const sync = () => {
      host.querySelector('#exploreWrap').hidden = mystery;
      host.querySelector('#mysteryWrap').hidden = !mystery;
      if (!mystery) {
        const pts = getPts(rho);
        const emp = sampleCorr(pts);
        host.querySelector('#vrhoo').textContent = `${signed(rho, 2)} (sample r = ${signed(emp, 2)})`;
        host.querySelector('#vrho').value = rho;
        host.querySelector('#vnote').innerHTML = `Target <b>ρ = ${signed(rho, 2)}</b> · Realized 65-point sample correlation <b>r = ${signed(emp, 2)}</b>.`;
      }
      plot.draw();
    };

    host.querySelectorAll('[data-mode]').forEach((b) => {
      b.onclick = () => {
        mystery = b.dataset.mode === 'mystery';
        host.querySelectorAll('[data-mode]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        if (mystery) newMystery();
        sync();
        onExplore();
      };
    });
    host.querySelector('#vrho').oninput = (e) => { rho = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vguess').oninput = (e) => { guess = +e.target.value; host.querySelector('#vguesso').textContent = signed(guess, 2); };
    host.querySelector('#vcheck').onclick = () => {
      const actual = sampleCorr(getPts(secretRho));
      const err = Math.abs(guess - actual);
      if (err <= 0.16) {
        streak++;
        pop(6);
        host.querySelector('#vnote').innerHTML = `<b>Nice eye!</b> True sample r = <b>${signed(actual, 2)}</b> (off by ${err.toFixed(2)}). <button class="chip" id="vnextm">Next cloud →</button>`;
      } else {
        streak = 0;
        pop(2);
        host.querySelector('#vnote').innerHTML = `<b>Close, streak reset.</b> True sample r = <b>${signed(actual, 2)}</b> vs your ${signed(guess, 2)}. <button class="chip" id="vnextm">Try another →</button>`;
      }
      host.querySelector('#mStreak').textContent = `Streak: ${streak}`;
      host.querySelector('#vnextm').onclick = newMystery;
      onExplore();
    };
    host.querySelectorAll('[data-r]').forEach((b) => {
      b.onclick = () => { rho = +b.dataset.r; pop(4); sync(); onExplore(); };
    });
    sync();
    return () => plot.destroy();
  },

  // 5.3 When Correlation Lies: Outlier breaker vs Parabola
  '5.3': (host, onExplore) => {
    const r = rng(503);
    const noise = Array.from({ length: 24 }, () => [randnSeeded(r) * 0.8, randnSeeded(r) * 0.8]);
    let mode = 'outlier';
    let outVal = 5.5;

    const calcCorr = (pts) => {
      const n = pts.length;
      const mx = pts.reduce((a, p) => a + p[0], 0) / n;
      const my = pts.reduce((a, p) => a + p[1], 0) / n;
      let num = 0, dx = 0, dy = 0;
      pts.forEach(([x, y]) => { num += (x - mx) * (y - my); dx += (x - mx) ** 2; dy += (y - my) ** 2; });
      return num / Math.sqrt(Math.max(1e-9, dx * dy));
    };

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Correlation trap">
        <button data-m="outlier" aria-pressed="true">1 Outlier on Pure Noise</button>
        <button data-m="parabola">Perfect Curve (Y = X²)</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Scatter plot showing how correlation can mislead"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Measured Pearson ρ</span><strong id="mRho" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>True Underlying Pattern</span><strong id="mTrue">—</strong></div>
      </div>
      <div id="outWrap">${sliderHTML('vout', 'Move the single outlier (x = y)', 'coral', -6, 6, 0.5, outVal, '+5.5')}</div>`;

    const svg = host.querySelector('#vsvg');
    const getPts = () =>
      mode === 'outlier'
        ? [...noise, [outVal, outVal]]
        : Array.from({ length: 25 }, (_, i) => {
            const x = -3 + (6 * i) / 24;
            return [x, (x * x - 4.5) * 0.9];
          });

    const plot = createPlot(svg, (W, H) => {
      const pts = getPts();
      const sc = scales(W, H, [-6.5, 6.5], [-6.5, 6.5]);
      let out = axes(sc, W, H, { zeroX: true, zeroY: true });
      pts.forEach(([x, y], i) => {
        const isOut = mode === 'outlier' && i === pts.length - 1;
        out += `<circle cx="${sc.x(x).toFixed(1)}" cy="${sc.y(y).toFixed(1)}" r="${isOut ? 7.5 : 4.2}" fill="${isOut ? 'var(--coral)' : 'var(--violet)'}"/>`;
      });
      return out;
    });

    const sync = () => {
      const pts = getPts();
      const rho = calcCorr(pts);
      host.querySelector('#outWrap').hidden = mode !== 'outlier';
      host.querySelector('#vouto').textContent = signed(outVal, 1);
      host.querySelector('#mRho').textContent = signed(rho, 2);
      host.querySelector('#mTrue').textContent = mode === 'outlier' ? 'Zero relationship (noise)' : '100% deterministic Y = X²';
      plot.draw();
    };

    host.querySelectorAll('[data-m]').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        host.querySelectorAll('[data-m]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vout').oninput = (e) => { outVal = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 5.4 Linear Regression: interactive slope/intercept OLS fitter with squared residual boxes
  '5.4': (host, onExplore) => {
    const pts = [
      [-3, -2.6], [-2.2, -1.3], [-1.5, -1.6], [-0.7, -0.1], [0.1, 0.7],
      [0.9, 0.4], [1.6, 1.9], [2.3, 1.8], [3.1, 3.3],
    ];
    // Compute exact OLS
    const n = pts.length;
    const mx = pts.reduce((a, p) => a + p[0], 0) / n;
    const my = pts.reduce((a, p) => a + p[1], 0) / n;
    const optBeta = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
    const optAlpha = my - optBeta * mx;
    const sst = pts.reduce((a, p) => a + (p[1] - my) ** 2, 0);

    let beta = 0.3;
    let alpha = -0.5;

    host.innerHTML = `
      <svg id="vsvg" class="plot" role="img" aria-label="Scatter plot with adjustable regression line and squared error boxes"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Sum of Squared Errors</span><strong id="mSse" class="t-coral">—</strong></div>
        <div class="viz-metric"><span>R² Explained</span><strong id="mR2" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Optimal OLS</span><strong class="t-gold">β=${optBeta.toFixed(2)}, α=${signed(optAlpha, 2)}</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vbeta', 'Slope β', 'gold', -0.5, 2.0, 0.05, beta, '0.30')}
        ${sliderHTML('valpha', 'Intercept α', 'teal', -2.0, 2.0, 0.05, alpha, '−0.50')}
      </div>
      <div class="row"><button class="btn" id="vsnap">Snap to OLS Optimum</button></div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [-4, 4], [-4, 4]);
      let out = axes(sc, W, H, { zeroX: true, zeroY: true });
      pts.forEach(([x, y]) => {
        const yhat = alpha + beta * x;
        const px = sc.x(x);
        const py = sc.y(y);
        const pyh = sc.y(yhat);
        const side = Math.abs(py - pyh);
        out += `<rect x="${px.toFixed(1)}" y="${Math.min(py, pyh).toFixed(1)}" width="${side.toFixed(1)}" height="${side.toFixed(1)}" fill="var(--coral)" opacity="0.16" stroke="var(--coral)" stroke-width="1"/>`;
        out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.8" fill="var(--ink)"/>`;
      });
      out += `<line x1="${sc.x(-3.8)}" y1="${sc.y(alpha - 3.8 * beta)}" x2="${sc.x(3.8)}" y2="${sc.y(alpha + 3.8 * beta)}" stroke="var(--gold)" stroke-width="2.8"/>`;
      return out;
    });

    const sync = () => {
      const sse = pts.reduce((a, [x, y]) => a + (y - (alpha + beta * x)) ** 2, 0);
      const r2 = 1 - sse / sst;
      host.querySelector('#vbetao').textContent = beta.toFixed(2);
      host.querySelector('#valphao').textContent = signed(alpha, 2);
      host.querySelector('#vbeta').value = beta;
      host.querySelector('#valpha').value = alpha;
      host.querySelector('#mSse').textContent = sse.toFixed(2);
      host.querySelector('#mR2').textContent = `${Math.max(-99, Math.round(r2 * 100))}%`;
      plot.draw();
    };

    host.querySelector('#vbeta').oninput = (e) => { beta = +e.target.value; sync(); onExplore(); };
    host.querySelector('#valpha').oninput = (e) => { alpha = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vsnap').onclick = () => { beta = +optBeta.toFixed(2); alpha = +optAlpha.toFixed(2); pop(6); sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 5.5 Covariance Matrix: clickable 5x5 heatmap + pairwise scatter
  '5.5': (host, onExplore) => {
    const names = ['US Eq', 'Tech', 'Bonds', 'Gold', 'EM'];
    const vols = [0.16, 0.25, 0.06, 0.14, 0.21];
    const corr = [
      [1.0, 0.82, -0.18, 0.06, 0.72],
      [0.82, 1.0, -0.12, 0.02, 0.64],
      [-0.18, -0.12, 1.0, 0.22, -0.1],
      [0.06, 0.02, 0.22, 1.0, 0.14],
      [0.72, 0.64, -0.1, 0.14, 1.0],
    ];
    let sel = [0, 2];
    const base = Array.from({ length: 45 }, (_, k) => {
      const r = rng(550 + k);
      return [randnSeeded(r), randnSeeded(r)];
    });

    host.innerHTML = `
      <div class="two" style="align-items:center">
        <div>
          <p class="small" style="margin-bottom:8px">Click any cell to inspect (<span class="t-teal">teal +</span> · <span class="t-coral">coral −</span> · <span class="t-gold">gold = 1</span>):</p>
          <div id="hmap" class="heat-table" style="grid-template-columns:56px repeat(5, 1fr)"></div>
        </div>
        <div>
          <p id="pairTitle" class="mono small" style="margin-bottom:6px"></p>
          <svg id="vsvg" class="plot low" role="img" aria-label="Pairwise scatter plot for selected covariance cell"></svg>
        </div>
      </div>`;

    const hmap = host.querySelector('#hmap');
    const svg = host.querySelector('#vsvg');

    const renderMap = () => {
      let html = `<span></span>` + names.map((n) => `<span style="text-align:center;color:var(--mute);align-self:end">${n}</span>`).join('');
      for (let i = 0; i < 5; i++) {
        html += `<span style="color:var(--mute);align-self:center">${names[i]}</span>`;
        for (let j = 0; j < 5; j++) {
          const val = corr[i][j];
          const active = sel[0] === i && sel[1] === j;
          const bg =
            i === j
              ? 'rgba(242,193,46,0.22)'
              : val >= 0
              ? `rgba(52,179,160,${(0.1 + val * 0.45).toFixed(2)})`
              : `rgba(217,100,82,${(0.12 + Math.abs(val) * 0.6).toFixed(2)})`;
          html += `<button class="heat-cell ${active ? 'active' : ''}" data-i="${i}" data-j="${j}" style="background:${bg}">${val.toFixed(2)}</button>`;
        }
      }
      hmap.innerHTML = html;
      hmap.querySelectorAll('.heat-cell').forEach((btn) => {
        btn.onclick = () => {
          sel = [+btn.dataset.i, +btn.dataset.j];
          pop(4);
          sync();
          onExplore();
        };
      });
    };

    const plot = createPlot(svg, (W, H) => {
      const [i, j] = sel;
      const rho = corr[i][j];
      const sc = scales(W, H, [-3.4, 3.4], [-3.4, 3.4]);
      let out = axes(sc, W, H, { zeroX: true, zeroY: true });
      base.forEach(([u, v]) => {
        const y = rho * u + Math.sqrt(Math.max(0, 1 - rho * rho)) * v;
        out += `<circle cx="${sc.x(clamp(u, -3.2, 3.2)).toFixed(1)}" cy="${sc.y(clamp(y, -3.2, 3.2)).toFixed(1)}" r="4" fill="${rho < 0 ? 'var(--coral)' : 'var(--teal)'}" opacity="0.82"/>`;
      });
      return out;
    });

    const sync = () => {
      const [i, j] = sel;
      const rho = corr[i][j];
      const cov = rho * vols[i] * vols[j] * 10000;
      host.querySelector('#pairTitle').innerHTML = `<b>${names[i]} × ${names[j]}</b> · ρ = ${signed(rho, 2)} · Cov = ${cov.toFixed(1)} bp²`;
      renderMap();
      plot.draw();
    };

    sync();
    return () => plot.destroy();
  },

  // 6.1 Prices vs Returns
  '6.1': (host, onExplore) => {
    const r = rng(601);
    const rets = Array.from({ length: 120 }, () => 0.0007 + 0.013 * randnSeeded(r));
    const prices = [100];
    rets.forEach((rt) => prices.push(prices[prices.length - 1] * (1 + rt)));
    let view = 'price';

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Series view">
        <button data-v="price" aria-pressed="true">1. Price Level ($)</button>
        <button data-v="ret">2. Daily Returns (%)</button>
        <button data-v="hist">3. Return Histogram</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Price level transforming into stationary returns"></svg>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      if (view === 'price') {
        const yMin = Math.floor(Math.min(...prices) - 4);
        const yMax = Math.ceil(Math.max(...prices) + 4);
        const sc = scales(W, H, [0, prices.length - 1], [yMin, yMax]);
        let out = gridY(sc, [yMin, Math.round((yMin + yMax) / 2), yMax], W, (v) => `$${v}`);
        out += `<path d="${polyline(prices.map((p, i) => [i, p]), sc)}" stroke="var(--gold)" stroke-width="2.5" fill="none"/>`;
        return out + axes(sc, W, H);
      }
      if (view === 'ret') {
        const sc = scales(W, H, [0, rets.length - 1], [-0.045, 0.045]);
        let out = gridY(sc, [-0.04, 0, 0.04], W, (v) => `${signed(v * 100, 0)}%`);
        rets.forEach((rt, i) => {
          const px = sc.x(i);
          out += `<line x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="${sc.y(0).toFixed(1)}" y2="${sc.y(rt).toFixed(1)}" stroke="${rt >= 0 ? 'var(--teal)' : 'var(--coral)'}" stroke-width="2"/>`;
        });
        return out + axes(sc, W, H, { zeroY: true });
      }
      const bins = 14;
      const counts = Array(bins).fill(0);
      rets.forEach((rt) => counts[clamp(Math.floor(((rt + 0.04) / 0.08) * bins), 0, bins - 1)]++);
      const sc = scales(W, H, [-4, 4], [0, Math.max(...counts) * 1.15]);
      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => `${signed(v, 0)}%`);
      const bw = ((W - sc.pad.l - sc.pad.r) / bins) * 0.8;
      counts.forEach((c, i) => {
        const cx = sc.x(-4 + ((i + 0.5) * 8) / bins);
        out += `<rect x="${cx - bw / 2}" y="${sc.y(c)}" width="${bw}" height="${sc.y(0) - sc.y(c)}" rx="2" fill="var(--teal)" opacity="0.8"/>`;
      });
      return out + axes(sc, W, H);
    });

    const notes = {
      price: '<b>Non-stationary price:</b> wanders away from $100 with no fixed mean or scale.',
      ret: '<b>Stationary daily returns:</b> fluctuate cleanly around 0% with stable dispersion.',
      hist: '<b>Distributional shape:</b> once converted to returns, we can measure mean, σ, and tail risk.',
    };

    host.querySelectorAll('[data-v]').forEach((b) => {
      b.onclick = () => {
        view = b.dataset.v;
        host.querySelectorAll('[data-v]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        host.querySelector('#vnote').innerHTML = notes[view];
        pop(4);
        plot.draw();
        onExplore();
      };
    });
    host.querySelector('#vnote').innerHTML = notes[view];
    return () => plot.destroy();
  },

  // 6.2 Simple and Log Returns: Win +r%, Lose -r%
  '6.2': (host, onExplore) => {
    let swing = 50;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Wealth after winning r percent then losing r percent"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Simple Return Avg</span><strong class="t-teal">0.0%</strong></div>
        <div class="viz-metric"><span>Actual Ending Wealth</span><strong id="mEnd" class="t-coral">$75</strong></div>
        <div class="viz-metric"><span>Sum of Log Returns</span><strong id="mLog" class="t-gold">−28.8%</strong></div>
      </div>
      ${sliderHTML('vsw', 'Win +r%, then lose −r%', 'coral', 5, 75, 5, swing, '±50%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const r = swing / 100;
      const w0 = 100;
      const w1 = 100 * (1 + r);
      const w2 = w1 * (1 - r);
      const sc = scales(W, H, [0, 2], [0, 190]);
      let out = gridY(sc, [0, 50, 100, 150], W, (v) => `$${v}`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(100)}" y2="${sc.y(100)}" class="ghostc"/>`;
      out += `<path d="${polyline([[0, w0], [1, w1], [2, w2]], sc)}" stroke="var(--gold)" stroke-width="3" fill="none"/>`;
      [
        [0, w0, 'Start $100', 'var(--ink)'],
        [1, w1, `After +${swing}% ($${Math.round(w1)})`, 'var(--teal)'],
        [2, w2, `After −${swing}% ($${w2.toFixed(0)})`, 'var(--coral)'],
      ].forEach(([t, val, lbl, col]) => {
        out += `<circle cx="${sc.x(t)}" cy="${sc.y(val)}" r="6" fill="${col}" stroke="var(--bg)" stroke-width="2"/>`;
        out += `<text x="${t === 2 ? sc.x(t) - 6 : t === 0 ? sc.x(t) + 6 : sc.x(t)}" y="${sc.y(val) - 12}" text-anchor="${t === 2 ? 'end' : t === 0 ? 'start' : 'middle'}" fill="${col}" font-weight="700">${lbl}</text>`;
      });
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const r = swing / 100;
      const end = 100 * (1 - r * r);
      const logSum = Math.log(1 + r) + Math.log(1 - r);
      host.querySelector('#vswo').textContent = `±${swing}%`;
      host.querySelector('#mEnd').textContent = `$${end.toFixed(1)} (${signed(end - 100, 1)}%)`;
      host.querySelector('#mLog').textContent = `${signed(logSum * 100, 1)}%`;
      plot.draw();
    };

    host.querySelector('#vsw').oninput = (e) => { swing = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 6.3 Compounding and Volatility Drag: race calm vs volatile with same 10% arithmetic mean
  '6.3': (host, onExplore) => {
    const mu = 0.1;
    const volA = 0.08;
    let volB = 0.36;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="20-year compounded wealth of calm vs volatile asset with identical 10 percent average return"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Calm Fund CAGR (σ=8%)</span><strong id="mA" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Volatile Fund CAGR</span><strong id="mB" class="t-coral">—</strong></div>
        <div class="viz-metric"><span>Volatility Drag (½σ²)</span><strong id="mDrag" class="t-gold">—</strong></div>
      </div>
      ${sliderHTML('vb', 'Volatile Fund σ (same +10% mean)', 'coral', 8, 52, 2, 36, '36%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const gA = mu - 0.5 * volA * volA;
      const gB = mu - 0.5 * volB * volB;
      const ptsA = Array.from({ length: 21 }, (_, t) => [t, 100 * Math.exp(gA * t)]);
      const ptsB = Array.from({ length: 21 }, (_, t) => [t, 100 * Math.exp(gB * t)]);
      const yMax = Math.max(700, ptsA[20][1] * 1.1);
      const sc = scales(W, H, [0, 20], [0, yMax]);
      let out = gridX(sc, [0, 5, 10, 15, 20], H, (v) => `Yr ${v}`);
      out += gridY(sc, [100, 300, 500, 700], W, (v) => `$${v}`);
      out += `<path d="${polyline(ptsA, sc)}" stroke="var(--teal)" stroke-width="3" fill="none"/>`;
      out += `<path d="${polyline(ptsB, sc)}" stroke="var(--coral)" stroke-width="3" fill="none"/>`;
      out += `<text x="${sc.x(20) - 6}" y="${sc.y(ptsA[20][1]) - 8}" text-anchor="end" fill="var(--teal)" font-weight="700">Calm: $${Math.round(ptsA[20][1])}</text>`;
      out += `<text x="${sc.x(20) - 6}" y="${sc.y(ptsB[20][1]) - 8}" text-anchor="end" fill="var(--coral)" font-weight="700">Volatile: $${Math.round(ptsB[20][1])}</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const gA = mu - 0.5 * volA * volA;
      const dragB = 0.5 * volB * volB;
      const gB = mu - dragB;
      host.querySelector('#vbo').textContent = `${Math.round(volB * 100)}%`;
      host.querySelector('#mA').textContent = `${signed(gA * 100, 1)}%/yr`;
      host.querySelector('#mB').textContent = `${signed(gB * 100, 1)}%/yr`;
      host.querySelector('#mDrag').textContent = `−${pct(dragB, 1)}/yr`;
      plot.draw();
    };

    host.querySelector('#vb').oninput = (e) => { volB = +e.target.value / 100; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 6.4 Volatility: rolling annualized volatility window over calm-then-stormy returns
  '6.4': (host, onExplore) => {
    const r = rng(604);
    const rets = Array.from({ length: 180 }, (_, t) => {
      const dailySd = t > 70 && t < 115 ? 0.028 : 0.008;
      return randnSeeded(r) * dailySd;
    });
    let win = 20;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Rolling annualized volatility across calm and stormy market regimes"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Window Length</span><strong id="mW" class="t-gold">20 days</strong></div>
        <div class="viz-metric"><span>Peak Annualized σ</span><strong id="mPeak" class="t-coral">—</strong></div>
        <div class="viz-metric"><span>Calm Regime σ</span><strong id="mCalm" class="t-teal">—</strong></div>
      </div>
      ${sliderHTML('vwin', 'Rolling window W (trading days)', 'gold', 8, 60, 2, win, '20 days')}`;

    const svg = host.querySelector('#vsvg');
    const rolling = () => {
      const out = [];
      for (let t = win; t < rets.length; t++) {
        const slice = rets.slice(t - win, t);
        const m = slice.reduce((a, b) => a + b, 0) / win;
        const sd = Math.sqrt(slice.reduce((a, v) => a + (v - m) ** 2, 0) / (win - 1));
        out.push([t, sd * Math.sqrt(252) * 100]);
      }
      return out;
    };

    const plot = createPlot(svg, (W, H) => {
      const pts = rolling();
      const sc = scales(W, H, [0, 180], [0, 62]);
      let out = gridY(sc, [0, 15, 30, 45, 60], W, (v) => `${v}%`);
      out += `<rect x="${sc.x(70)}" width="${sc.x(115) - sc.x(70)}" y="${sc.pad.t}" height="${H - sc.pad.t - sc.pad.b}" fill="var(--coral)" opacity="0.1"/>`;
      out += `<text x="${sc.x(92)}" y="${sc.pad.t + 12}" text-anchor="middle" fill="var(--coral)">Market Storm</text>`;
      out += `<path d="${areaPath(pts, sc, 0)}" fill="var(--orange)" opacity="0.18"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--orange)" stroke-width="2.6" fill="none"/>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const pts = rolling();
      const vals = pts.map((p) => p[1]);
      host.querySelector('#vwino').textContent = `${win} days`;
      host.querySelector('#mW').textContent = `${win} days`;
      host.querySelector('#mPeak').textContent = `${Math.max(...vals).toFixed(1)}%`;
      host.querySelector('#mCalm').textContent = `${Math.min(...vals).toFixed(1)}%`;
      plot.draw();
    };

    host.querySelector('#vwin').oninput = (e) => { win = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 6.5 What Real Markets Look Like: Real vs Fake i.i.d. Normal detector
  '6.5': (host, onExplore) => {
    const r1 = rng(605);
    const fake = Array.from({ length: 160 }, () => randnSeeded(r1) * 1.15);
    const r2 = rng(606);
    let vol = 0.7;
    const real = Array.from({ length: 160 }, (_, t) => {
      if (t === 55 || t === 118) vol = 2.6;
      const shock = randnSeeded(r2) * vol * (Math.abs(randnSeeded(r2)) > 2.2 ? 1.8 : 1);
      vol = 0.88 * vol + 0.12 * 0.65 + 0.12 * Math.abs(shock);
      return clamp(shock, -5.8, 5.2);
    });

    let revealed = false;

    host.innerHTML = `
      <div class="two">
        <div>
          <p class="mono small" style="margin-bottom:4px">Series A</p>
          <svg id="svgA" class="plot low" style="height:185px" role="img" aria-label="Return series A"></svg>
        </div>
        <div>
          <p class="mono small" style="margin-bottom:4px">Series B</p>
          <svg id="svgB" class="plot low" style="height:185px" role="img" aria-label="Return series B"></svg>
        </div>
      </div>
      <div class="row">
        <button class="btn" data-pick="A">Series A has real-market dynamics</button>
        <button class="btn line" data-pick="B">Series B has real-market dynamics</button>
      </div>
      <p id="vnote" class="verdict">Both simulated series have nearly identical overall volatility (~1.15%/day). Which one exhibits real-world volatility clustering and fat tails (vs. textbook i.i.d. Normal)?</p>`;

    const drawSeries = (svg, data, col) =>
      createPlot(svg, (W, H) => {
        const sc = scales(W, H, [0, data.length - 1], [-6, 6], { l: 38, r: 12, t: 12, b: 22 });
        let out = gridY(sc, [-4, 0, 4], W, (v) => `${signed(v, 0)}%`);
        data.forEach((v, i) => {
          out += `<line x1="${sc.x(i).toFixed(1)}" x2="${sc.x(i).toFixed(1)}" y1="${sc.y(0).toFixed(1)}" y2="${sc.y(v).toFixed(1)}" stroke="${Math.abs(v) > 3.2 ? 'var(--pink)' : col}" stroke-width="1.8"/>`;
        });
        return out + axes(sc, W, H, { zeroY: true });
      });

    const pA = drawSeries(host.querySelector('#svgA'), fake, 'var(--teal)');
    const pB = drawSeries(host.querySelector('#svgB'), real, 'var(--gold)');

    host.querySelectorAll('[data-pick]').forEach((b) => {
      b.onclick = () => {
        if (revealed) return;
        const ok = b.dataset.pick === 'B';
        revealed = true;
        host.querySelectorAll('[data-pick]').forEach((btn) => (btn.disabled = true));
        pop(ok ? 6 : 2);
        host.querySelector('#vnote').innerHTML = ok
          ? '<b>Correct! Series B models real-market dynamics (GARCH clustering + fat tails).</b> Notice the quiet calm spells broken by clustered volatility storms and pink 4σ–5σ outlier spikes, whereas Series A is uniform i.i.d. Normal noise.'
          : '<b>Actually, Series B models real-market dynamics.</b> Look closely: Series A has uniform constant jitter from start to finish (textbook i.i.d. Normal), whereas Series B clusters into calm stretches and sudden violent storms.';
        onExplore();
      };
    });

    return () => { pA.destroy(); pB.destroy(); };
  },
};
