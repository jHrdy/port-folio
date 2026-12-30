// Interactive visualizations for Modules 7, 8, and 9 (19 bespoke concept widgets).
import { cdf, pdf, clamp, pct, signed, portfolioStats, buildCovMatrix, riskContributions, solveMinVar, solveMaxSharpe } from '../math.js';
import { createPlot, scales, gridX, gridY, axes, axisLabels, polyline, areaPath, rng, randnSeeded, sliderHTML } from './svg.js';
import { pop } from '../fx.js';

export const VIZ_3 = {
  // 7.1 Random Walk
  '7.1': (host, onExplore) => {
    let seed = 701;
    let drift = 0;
    let pts = [];

    const makeWalk = () => {
      const r = rng(seed);
      let s = 100;
      pts = [[0, s]];
      for (let t = 1; t <= 120; t++) {
        s += drift + (r() < 0.5 ? 1.4 : -1.4);
        pts.push([t, s]);
      }
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Pure 50/50 random walk creating apparent trends"></svg>
      <div class="row" style="justify-content:space-between">
        <div class="seg" style="max-width:300px">
          <button data-d="0" aria-pressed="true">Pure 50/50 (No drift)</button>
          <button data-d="0.15">Slight +Drift</button>
        </div>
        <button class="btn" id="vnew">Generate new walk</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const ys = pts.map((p) => p[1]);
      const yMin = Math.min(82, Math.floor(Math.min(...ys) - 3));
      const yMax = Math.max(118, Math.ceil(Math.max(...ys) + 3));
      const sc = scales(W, H, [0, 120], [yMin, yMax]);
      let out = gridY(sc, [yMin, 100, yMax], W, (v) => `$${v}`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(100)}" y2="${sc.y(100)}" class="ghostc"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--gold)" stroke-width="2.5" fill="none"/>`;
      return out + axes(sc, W, H);
    });

    const sync = () => { makeWalk(); plot.draw(); };
    host.querySelectorAll('[data-d]').forEach((b) => {
      b.onclick = () => {
        drift = +b.dataset.d;
        host.querySelectorAll('[data-d]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vnew').onclick = () => { seed += 17; pop(5); sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 7.2 Geometric Brownian Motion
  '7.2': (host, onExplore) => {
    let mu = 0.08;
    let sigma = 0.22;
    let seed = 702;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="16 Geometric Brownian Motion price paths"></svg>
      <div class="two">
        ${sliderHTML('vmu', 'Annual drift μ', 'teal', -5, 20, 1, 8, '+8%')}
        ${sliderHTML('vsig', 'Annual volatility σ', 'orange', 5, 45, 2, 22, '22%')}
      </div>
      <div class="row"><button class="chip" id="vnew">Redraw paths</button></div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const r = rng(seed);
      const steps = 48;
      const dt = 1 / steps;
      const paths = Array.from({ length: 16 }, () => {
        let s = 100;
        const arr = [[0, s]];
        for (let t = 1; t <= steps; t++) {
          s *= Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * randnSeeded(r));
          arr.push([t / steps, s]);
        }
        return arr;
      });
      const sc = scales(W, H, [0, 1], [40, 200]);
      let out = gridY(sc, [50, 100, 150, 200], W, (v) => `$${v}`);
      out += gridX(sc, [0, 0.25, 0.5, 0.75, 1], H, (v) => `${Math.round(v * 12)}m`);

      paths.forEach((p) => {
        const up = p[steps][1] >= 100;
        out += `<path d="${polyline(p.map(([t, v]) => [t, clamp(v, 40, 200)]), sc)}" stroke="${up ? 'var(--teal)' : 'var(--coral)'}" stroke-width="1.3" opacity="0.45" fill="none"/>`;
      });

      const meanLine = Array.from({ length: 25 }, (_, i) => [i / 24, clamp(100 * Math.exp(mu * (i / 24)), 40, 200)]);
      const medLine = Array.from({ length: 25 }, (_, i) => [i / 24, clamp(100 * Math.exp((mu - 0.5 * sigma * sigma) * (i / 24)), 40, 200)]);
      out += `<path d="${polyline(meanLine, sc)}" stroke="var(--gold)" stroke-width="2.6" fill="none"/>`;
      out += `<path d="${polyline(medLine, sc)}" stroke="var(--ink)" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--gold)">— Mean E[Sₜ]</text>`;
      out += `<text x="${sc.pad.l + 115}" y="${sc.pad.t + 10}" fill="var(--ink)">--- Median</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vmuo').textContent = `${signed(mu * 100, 0)}%`;
      host.querySelector('#vsigo').textContent = `${Math.round(sigma * 100)}%`;
      plot.draw();
    };

    host.querySelector('#vmu').oninput = (e) => { mu = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vsig').oninput = (e) => { sigma = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vnew').onclick = () => { seed += 23; pop(4); plot.draw(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 7.3 Monte Carlo Simulation: 10-year percentile cone (P10, P50, P90)
  '7.3': (host, onExplore) => {
    let mu = 0.08;
    let sigma = 0.16;
    let seed = 703;
    const years = 10;

    const runMc = () => {
      const r = rng(seed);
      const M = 250;
      const paths = Array.from({ length: M }, () => {
        let w = 10000;
        const arr = [w];
        for (let y = 1; y <= years; y++) {
          w *= Math.exp(mu - 0.5 * sigma * sigma + sigma * randnSeeded(r));
          arr.push(w);
        }
        return arr;
      });
      const p10 = [], p50 = [], p90 = [];
      for (let y = 0; y <= years; y++) {
        const col = paths.map((p) => p[y]).sort((a, b) => a - b);
        p10.push([y, col[Math.floor(M * 0.1)]]);
        p50.push([y, col[Math.floor(M * 0.5)]]);
        p90.push([y, col[Math.floor(M * 0.9)]]);
      }
      const hits20k = paths.filter((p) => p[years] >= 20000).length / M;
      return { p10, p50, p90, hits20k };
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Monte Carlo 10-year percentile wealth cone"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>10th Percentile (Unlucky)</span><strong id="mP10" class="t-coral">—</strong></div>
        <div class="viz-metric"><span>Median (50th)</span><strong id="mP50" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>P(Double to $20k+)</span><strong id="mGoal" class="t-teal">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vmu', 'Expected return μ', 'teal', 3, 14, 1, 8, '8%')}
        ${sliderHTML('vsig', 'Annual volatility σ', 'orange', 6, 30, 2, 16, '16%')}
      </div>
      <div class="row"><button class="btn" id="vrerun">Run new simulation</button></div>`;

    const svg = host.querySelector('#vsvg');
    let mc = runMc();

    const plot = createPlot(svg, (W, H) => {
      const yMax = Math.max(32000, mc.p90[years][1] * 1.08);
      const sc = scales(W, H, [0, years], [0, yMax]);
      let out = gridX(sc, [0, 2, 4, 6, 8, 10], H, (v) => `Yr ${v}`);
      out += gridY(sc, [10000, 20000, Math.round(yMax / 1000) * 1000], W, (v) => `$${Math.round(v / 1000)}k`);

      const cone = [...mc.p90, ...[...mc.p10].reverse()];
      out += `<path d="${polyline(cone, sc)}Z" fill="var(--teal)" opacity="0.16"/>`;
      out += `<path d="${polyline(mc.p90, sc)}" stroke="var(--teal)" stroke-width="1.8" stroke-dasharray="4 4" fill="none"/>`;
      out += `<path d="${polyline(mc.p50, sc)}" stroke="var(--gold)" stroke-width="3" fill="none"/>`;
      out += `<path d="${polyline(mc.p10, sc)}" stroke="var(--coral)" stroke-width="2" fill="none"/>`;
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(20000)}" y2="${sc.y(20000)}" stroke="var(--edge-strong)" stroke-dasharray="3 4"/>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      mc = runMc();
      host.querySelector('#vmuo').textContent = `${Math.round(mu * 100)}%`;
      host.querySelector('#vsigo').textContent = `${Math.round(sigma * 100)}%`;
      host.querySelector('#mP10').textContent = `$${Math.round(mc.p10[years][1]).toLocaleString('en')}`;
      host.querySelector('#mP50').textContent = `$${Math.round(mc.p50[years][1]).toLocaleString('en')}`;
      host.querySelector('#mGoal').textContent = pct(mc.hits20k, 0);
      plot.draw();
    };

    host.querySelector('#vmu').oninput = (e) => { mu = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vsig').oninput = (e) => { sigma = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vrerun').onclick = () => { seed += 17; pop(4); sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 7.4 Changing Volatility (GARCH): shock impulse response
  '7.4': (host, onExplore) => {
    let persist = 0.92;
    let shockMag = 5.0;
    let shocks = [15];

    const simGarch = () => {
      const longVar = 1.0; // 1% daily sd -> ~16% annual
      const alpha = 0.12;
      const beta = clamp(persist - alpha, 0.4, 0.86);
      const omega = longVar * (1 - alpha - beta);
      const pts = [];
      let v = longVar;
      for (let t = 0; t <= 80; t++) {
        const ret = shocks.includes(t) ? -shockMag : 0;
        if (t > 0) v = omega + alpha * ret * ret + beta * v;
        pts.push([t, Math.sqrt(v) * Math.sqrt(252)]);
      }
      return pts;
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="GARCH conditional volatility spiking on shock and slowly mean-reverting"></svg>
      <div class="row">
        <button class="btn" id="vinject">Inject −${shockMag.toFixed(0)}% Shock</button>
        <button class="ghost" id="vclear">Reset to 1 Shock</button>
      </div>
      <div class="two">
        ${sliderHTML('vper', 'Persistence (α + β)', 'orange', 65, 97, 2, 92, '0.92')}
        ${sliderHTML('vshk', 'Crash shock size', 'pink', 2, 9, 0.5, 5, '−5.0%')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const pts = simGarch();
      const yMax = Math.max(48, Math.max(...pts.map((p) => p[1])) * 1.12);
      const sc = scales(W, H, [0, 80], [0, yMax]);
      let out = gridX(sc, [0, 15, 30, 45, 60, 80], H, (v) => `d${v}`);
      out += gridY(sc, [0, 16, 32, 48], W, (v) => `${v}%`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(15.9)}" y2="${sc.y(15.9)}" class="ghostc"/>`;
      out += `<path d="${areaPath(pts, sc, 0)}" fill="var(--orange)" opacity="0.2"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--orange)" stroke-width="2.8" fill="none"/>`;
      shocks.forEach((day, idx) => {
        out += `<line x1="${sc.x(day)}" x2="${sc.x(day)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--pink)" stroke-dasharray="3 4"/>`;
        if (idx === 0 || idx === shocks.length - 1) {
          out += `<text x="${sc.x(day) + 5}" y="${sc.pad.t + 12 + (idx % 2) * 14}" fill="var(--pink)">Shock d${day}</text>`;
        }
      });
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vpero').textContent = persist.toFixed(2);
      host.querySelector('#vshko').textContent = `−${shockMag.toFixed(1)}%`;
      host.querySelector('#vinject').textContent = `Inject −${shockMag.toFixed(1)}% Shock`;
      plot.draw();
    };

    host.querySelector('#vper').oninput = (e) => { persist = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vshk').oninput = (e) => { shockMag = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vinject').onclick = () => {
      const nextDay = shocks.length ? Math.min(72, shocks[shocks.length - 1] + 12) : 15;
      if (!shocks.includes(nextDay)) shocks.push(nextDay);
      else shocks = [15, 27];
      pop(3);
      sync();
      onExplore();
    };
    host.querySelector('#vclear').onclick = () => { shocks = [15]; pop(5); sync(); };
    sync();
    return () => plot.destroy();
  },

  // 7.5 CAPM and Beta: amplify or dampen the market wave
  '7.5': (host, onExplore) => {
    const mkt = Array.from({ length: 49 }, (_, t) => Math.sin(t / 5) * 6 + Math.cos(t / 9) * 3.5);
    let beta = 1.4;
    let alpha = 0;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Stock return wave amplified by beta compared to the market wave"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Stock Beta (β)</span><strong id="mB" class="t-gold">1.40</strong></div>
        <div class="viz-metric"><span>CAPM Expected Return</span><strong id="mCapm" class="t-teal">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vbeta', 'Beta β (market sensitivity)', 'gold', -0.5, 2.5, 0.1, beta, '1.4')}
        ${sliderHTML('valp', 'Annual Alpha α', 'teal', -4, 6, 0.5, alpha, '0%')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [0, 48], [-24, 24]);
      let out = gridY(sc, [-20, -10, 0, 10, 20], W, (v) => `${signed(v, 0)}%`);
      const mktPts = mkt.map((v, t) => [t, v]);
      const stkPts = mkt.map((v, t) => [t, clamp(alpha + beta * v, -24, 24)]);
      out += `<path d="${polyline(mktPts, sc)}" class="ghostc"/>`;
      out += `<path d="${polyline(stkPts, sc)}" stroke="var(--gold)" stroke-width="2.8" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--mute)">--- Market wave (β = 1)</text>`;
      out += `<text x="${sc.pad.l + 165}" y="${sc.pad.t + 10}" fill="var(--gold)">— Stock (β = ${beta.toFixed(1)})</text>`;
      return out + axes(sc, W, H, { zeroY: true });
    });

    const sync = () => {
      const rf = 3;
      const erp = 6;
      const expRet = rf + beta * erp + alpha;
      host.querySelector('#vbetao').textContent = beta.toFixed(1);
      host.querySelector('#valpo').textContent = `${signed(alpha, 1)}%`;
      host.querySelector('#mB').textContent = beta.toFixed(2);
      host.querySelector('#mCapm').textContent = `${signed(expRet, 1)}%/yr`;
      plot.draw();
    };

    host.querySelector('#vbeta').oninput = (e) => { beta = +e.target.value; sync(); onExplore(); };
    host.querySelector('#valp').oninput = (e) => { alpha = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 7.6 Factor Models: 4-factor studio mixing desk
  '7.6': (host, onExplore) => {
    const premia = [6.0, 2.2, 3.0, 4.0]; // MKT, SMB, HML, MOM
    const labels = ['Market (MKT)', 'Size (SMB)', 'Value (HML)', 'Momentum (MOM)'];
    const cols = ['var(--gold)', 'var(--teal)', 'var(--blue)', 'var(--violet)'];
    const loads = [1.0, 0.3, 0.4, 0.2];

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Expected return decomposition across four systematic factors"></svg>
      <div class="two">
        ${labels
          .map((lbl, i) =>
            sliderHTML(`vf${i}`, lbl, ['gold', 'teal', 'blue', 'violet'][i], -0.5, 1.5, 0.1, loads[i], loads[i].toFixed(1))
          )
          .join('')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const contribs = loads.map((b, i) => b * premia[i]);
      const total = 3.0 + contribs.reduce((a, b) => a + b, 0);
      const items = [['Cash (Rf)', 3.0, 'var(--mute)'], ...labels.map((l, i) => [l.split(' ')[0], contribs[i], cols[i]]), ['Total E[R]', total, 'var(--ink)']];
      const sc = scales(W, H, [-0.5, items.length - 0.5], [-4, 18]);
      let out = gridY(sc, [0, 5, 10, 15], W, (v) => `${v}%`);
      const bw = Math.max(24, ((W - sc.pad.l - sc.pad.r) / items.length) * 0.62);
      items.forEach(([name, val, col], i) => {
        const cx = sc.x(i);
        const y0 = sc.y(0);
        const yv = sc.y(clamp(val, -4, 18));
        out += `<rect x="${cx - bw / 2}" y="${Math.min(y0, yv)}" width="${bw}" height="${Math.abs(y0 - yv)}" rx="2" fill="${col}" opacity="${i === items.length - 1 ? 0.92 : 0.78}"/>`;
        out += `<text x="${cx}" y="${H - 10}" text-anchor="middle">${name}</text>`;
        out += `<text x="${cx}" y="${Math.min(y0, yv) - 6}" text-anchor="middle" fill="var(--ink)">${signed(val, 1)}%</text>`;
      });
      return out + axes(sc, W, H, { zeroY: true });
    });

    const sync = () => {
      loads.forEach((v, i) => (host.querySelector(`#vf${i}o`).textContent = v.toFixed(1)));
      plot.draw();
    };
    loads.forEach((_, i) => {
      host.querySelector(`#vf${i}`).oninput = (e) => { loads[i] = +e.target.value; sync(); onExplore(); };
    });
    sync();
    return () => plot.destroy();
  },

  // 8.1 Value at Risk
  '8.1': (host, onExplore) => {
    const Z = { 90: 1.282, 95: 1.645, 99: 2.326 };
    let conf = 95;
    let vol = 1.4; // daily %

    host.innerHTML = `
      <div class="seg" role="group" aria-label="VaR confidence level">
        <button data-c="90">90% VaR</button>
        <button data-c="95" aria-pressed="true">95% VaR</button>
        <button data-c="99">99% VaR</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Left tail Value at Risk shaded on return distribution"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Daily VaR Cutoff</span><strong id="mVar" class="t-pink">—</strong></div>
        <div class="viz-metric"><span>Tail Breach Days / Yr</span><strong id="mDays" class="t-gold">—</strong></div>
      </div>
      ${sliderHTML('vvol', 'Daily volatility σ', 'orange', 0.6, 3.0, 0.1, vol, '1.4%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const cut = -Z[conf] * vol;
      const xs = Array.from({ length: 161 }, (_, i) => -8 + (16 * i) / 160);
      const pts = xs.map((x) => [x, pdf(x, 0, vol)]);
      const tail = xs.filter((x) => x <= cut).map((x) => [x, pdf(x, 0, vol)]);
      const sc = scales(W, H, [-8, 8], [0, pdf(0, 0, vol) * 1.15]);

      let out = gridX(sc, [-6, -4, -2, 0, 2, 4, 6], H, (v) => `${signed(v, 0)}%`);
      if (tail.length > 1) out += `<path d="${areaPath(tail, sc, 0)}" fill="var(--pink)" opacity="0.5"/>`;
      out += `<path d="${polyline(pts, sc)}" class="curve"/>`;
      out += `<line x1="${sc.x(cut)}" x2="${sc.x(cut)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--pink)" stroke-width="2.5"/>`;
      out += `<text x="${sc.x(cut) - 6}" y="${sc.pad.t + 12}" text-anchor="end" fill="var(--pink)" font-weight="700">VaR = ${cut.toFixed(2)}%</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const cut = Z[conf] * vol;
      const days = Math.round(((100 - conf) / 100) * 252);
      host.querySelector('#vvolo').textContent = `${vol.toFixed(1)}%`;
      host.querySelector('#mVar').textContent = `−${cut.toFixed(2)}%`;
      host.querySelector('#mDays').textContent = `~${days} days / yr`;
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
    host.querySelector('#vvol').oninput = (e) => { vol = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 8.2 Expected Shortfall: Same 95% VaR (-3.0%), unequal tail pain (exact numerical calibration)
  '8.2': (host, onExplore) => {
    let crashDepth = 9.0; // % loss in hidden tail regime
    const VAR_CUT = -3.0;
    const sdA = Math.abs(VAR_CUT) / 1.64485;
    const esA = (sdA * pdf(1.64485)) / 0.05; // exact Normal 95% ES (~3.76%)

    // Calibrate calm-regime mean mCalm so P(R_B <= -3.0%) = 0.0500 exactly
    const calibrateB = (depth) => {
      let lo = -2.0;
      let hi = 3.0;
      for (let iter = 0; iter < 32; iter++) {
        const mid = (lo + hi) / 2;
        const pTail = 0.96 * cdf(VAR_CUT, mid, 1.45) + 0.04 * cdf(VAR_CUT, -depth, 1.2);
        if (pTail > 0.05) lo = mid;
        else hi = mid;
      }
      const mCalm = (lo + hi) / 2;
      const fB = (x) => 0.96 * pdf(x, mCalm, 1.45) + 0.04 * pdf(x, -depth, 1.2);
      // Exact conditional expectation E[-R | R <= -3] via numerical integration
      const xStart = -depth - 8;
      const steps = 400;
      const dx = (VAR_CUT - xStart) / steps;
      let area = 0;
      let weighted = 0;
      for (let i = 0; i < steps; i++) {
        const x = xStart + (i + 0.5) * dx;
        const p = fB(x) * dx;
        area += p;
        weighted += -x * p;
      }
      return { fB, esB: weighted / Math.max(1e-6, area) };
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Comparing Normal tail vs hidden crash tail with identical 95 percent VaR"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Both Portfolios 95% VaR</span><strong class="t-gold">−3.0%</strong></div>
        <div class="viz-metric"><span>Portfolio A (Normal) ES</span><strong class="t-teal">−${esA.toFixed(1)}%</strong></div>
        <div class="viz-metric"><span>Portfolio B (Crash-Prone) ES</span><strong id="mEsB" class="t-pink">—</strong></div>
      </div>
      ${sliderHTML('vcr', 'Hidden tail crash depth in Portfolio B', 'pink', 4, 15, 0.5, crashDepth, '−9.0%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const { fB } = calibrateB(crashDepth);
      const xs = Array.from({ length: 181 }, (_, i) => -16 + (22 * i) / 180);
      const ptsA = xs.map((x) => [x, pdf(x, 0, sdA)]);
      const ptsB = xs.map((x) => [x, fB(x)]);
      const tailB = xs.filter((x) => x <= VAR_CUT).map((x) => [x, fB(x)]);

      const sc = scales(W, H, [-16, 6], [0, 0.3]);
      let out = gridX(sc, [-15, -10, -5, -3, 0, 5], H, (v) => `${signed(v, 0)}%`);
      out += `<path d="${areaPath(tailB, sc, 0)}" fill="var(--pink)" opacity="0.45"/>`;
      out += `<path d="${polyline(ptsA, sc)}" class="ghostc"/>`;
      out += `<path d="${polyline(ptsB, sc)}" stroke="var(--pink)" stroke-width="2.6" fill="none"/>`;
      out += `<line x1="${sc.x(VAR_CUT)}" x2="${sc.x(VAR_CUT)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--gold)" stroke-width="2.5"/>`;
      out += `<text x="${sc.x(VAR_CUT) + 6}" y="${sc.pad.t + 12}" fill="var(--gold)">Identical 95% VaR (−3.0%)</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const { esB } = calibrateB(crashDepth);
      host.querySelector('#vcro').textContent = `−${crashDepth.toFixed(1)}%`;
      host.querySelector('#mEsB').textContent = `−${esB.toFixed(1)}%`;
      plot.draw();
    };

    host.querySelector('#vcr').oninput = (e) => { crashDepth = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 8.3 Drawdown: Peak-to-trough & non-linear recovery gain
  '8.3': (host, onExplore) => {
    let dd = 40;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Non-linear gain required to recover from a drawdown"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Drawdown Depth</span><strong id="mDd" class="t-coral">−40%</strong></div>
        <div class="viz-metric"><span>Gain Needed to Break Even</span><strong id="mRec" class="t-gold">+66.7%</strong></div>
        <div class="viz-metric"><span>Years @ 8%/yr to Recover</span><strong id="mYrs" class="t-teal">—</strong></div>
      </div>
      ${sliderHTML('vdd', 'Peak-to-trough drawdown', 'coral', 5, 80, 5, dd, '−40%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const pts = Array.from({ length: 76 }, (_, i) => {
        const d = (i + 5) / 100;
        return [d * 100, (d / (1 - d)) * 100];
      });
      const sc = scales(W, H, [0, 85], [0, 420]);
      let out = gridX(sc, [10, 25, 50, 75], H, (v) => `−${v}%`);
      out += gridY(sc, [0, 100, 200, 300, 400], W, (v) => `+${v}%`);
      out += `<path d="${areaPath(pts, sc, 0)}" fill="var(--coral)" opacity="0.16"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--coral)" stroke-width="2.8" fill="none"/>`;

      const rec = (dd / (100 - dd)) * 100;
      out += `<line x1="${sc.x(dd)}" x2="${sc.x(dd)}" y1="${sc.y(0)}" y2="${sc.y(rec)}" stroke="var(--gold)" stroke-dasharray="4 4"/>`;
      out += `<circle cx="${sc.x(dd)}" cy="${sc.y(rec)}" r="6.5" fill="var(--gold)" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<text x="${sc.x(dd) - 8}" y="${sc.y(rec) - 10}" text-anchor="end" fill="var(--gold)" font-weight="700">+${rec.toFixed(0)}% needed</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const d = dd / 100;
      const rec = d / (1 - d);
      const yrs = Math.log(1 + rec) / Math.log(1.08);
      host.querySelector('#vddo').textContent = `−${dd}%`;
      host.querySelector('#mDd').textContent = `−${dd}%`;
      host.querySelector('#mRec').textContent = `+${(rec * 100).toFixed(1)}%`;
      host.querySelector('#mYrs').textContent = `${yrs.toFixed(1)} yrs`;
      plot.draw();
    };

    host.querySelector('#vdd').oninput = (e) => { dd = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 8.4 Sharpe Ratio: Capital Allocation Line slope
  '8.4': (host, onExplore) => {
    let mu = 10;
    let vol = 14;
    let rf = 3;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Capital Allocation Line whose slope is the Sharpe ratio"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Excess Return (μ − Rf)</span><strong id="mEx" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Sharpe Ratio (Slope)</span><strong id="mSh" class="t-gold">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vmu', 'Expected Return μ', 'teal', 4, 18, 0.5, mu, '10.0%')}
        ${sliderHTML('vvol', 'Volatility σ', 'orange', 4, 28, 1, vol, '14%')}
      </div>
      ${sliderHTML('vrf', 'Risk-free rate Rf', 'gold', 0, 6, 0.5, rf, '3.0%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sh = (mu - rf) / vol;
      const sc = scales(W, H, [0, 30], [0, 22], { l: 48, r: 18, t: 18, b: 38 });
      let out = gridX(sc, [0, 10, 20, 30], H, (v) => `${v}%`);
      out += gridY(sc, [0, 5, 10, 15, 20], W, (v) => `${v}%`);
      // Benchmark Sharpe = 0.5 line
      out += `<line x1="${sc.x(0)}" y1="${sc.y(rf)}" x2="${sc.x(28)}" y2="${sc.y(clamp(rf + 0.5 * 28, 0, 22))}" class="ghostc"/>`;
      // User CAL line
      out += `<line x1="${sc.x(0)}" y1="${sc.y(rf)}" x2="${sc.x(28)}" y2="${sc.y(clamp(rf + sh * 28, 0, 22))}" stroke="var(--gold)" stroke-width="2.8"/>`;
      out += `<circle cx="${sc.x(0)}" cy="${sc.y(rf)}" r="5" fill="var(--teal)"/>`;
      out += `<circle cx="${sc.x(vol)}" cy="${sc.y(mu)}" r="7" fill="var(--gold)" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<text x="${sc.x(vol) + 10}" y="${sc.y(mu) + 4}" fill="var(--gold)" font-weight="700">Sharpe = ${sh.toFixed(2)}</text>`;
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    const sync = () => {
      const sh = (mu - rf) / vol;
      host.querySelector('#vmuo').textContent = `${mu.toFixed(1)}%`;
      host.querySelector('#vvolo').textContent = `${vol}%`;
      host.querySelector('#vrfo').textContent = `${rf.toFixed(1)}%`;
      host.querySelector('#mEx').textContent = `${signed(mu - rf, 1)}%`;
      host.querySelector('#mSh').textContent = sh.toFixed(2);
      plot.draw();
    };

    host.querySelector('#vmu').oninput = (e) => { mu = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vvol').oninput = (e) => { vol = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vrf').oninput = (e) => { rf = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 8.5 Stress Testing: Calm vs Crisis Correlation Matrix
  '8.5': (host, onExplore) => {
    const names = ['US Eq', 'EM Eq', 'Credit', 'REITs'];
    const calmCorr = [
      [1.0, 0.55, 0.35, 0.45],
      [0.55, 1.0, 0.3, 0.35],
      [0.35, 0.3, 1.0, 0.4],
      [0.45, 0.35, 0.4, 1.0],
    ];
    const crisisCorr = [
      [1.0, 0.91, 0.84, 0.88],
      [0.91, 1.0, 0.82, 0.85],
      [0.84, 0.82, 1.0, 0.8],
      [0.88, 0.85, 0.8, 1.0],
    ];
    let crisis = false;

    const portVol = (corr, mult) => {
      const vols = [0.16, 0.2, 0.1, 0.18].map((v) => v * mult);
      let v2 = 0;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) v2 += 0.25 * 0.25 * vols[i] * vols[j] * corr[i][j];
      return Math.sqrt(v2);
    };

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Market regime">
        <button data-c="0" aria-pressed="true">Calm Weather</button>
        <button data-c="1">Trigger Crisis Shock</button>
      </div>
      <div id="hmap" class="heat-table" style="grid-template-columns:64px repeat(4, 1fr)"></div>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Avg Pairwise Correlation</span><strong id="mAvg" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Equal-Weight Portfolio σ</span><strong id="mVol" class="t-coral">—</strong></div>
      </div>`;

    const hmap = host.querySelector('#hmap');
    const sync = () => {
      const M = crisis ? crisisCorr : calmCorr;
      let html = `<span></span>` + names.map((n) => `<span style="text-align:center;color:var(--mute)">${n}</span>`).join('');
      let sumOff = 0;
      for (let i = 0; i < 4; i++) {
        html += `<span style="color:var(--mute);align-self:center">${names[i]}</span>`;
        for (let j = 0; j < 4; j++) {
          const val = M[i][j];
          if (i !== j) sumOff += val;
          const col = crisis ? `rgba(217,100,82,${(0.18 + val * 0.6).toFixed(2)})` : `rgba(52,179,160,${(0.12 + val * 0.45).toFixed(2)})`;
          html += `<div class="heat-cell" style="background:${col};cursor:default">${val.toFixed(2)}</div>`;
        }
      }
      hmap.innerHTML = html;
      host.querySelector('#mAvg').textContent = (sumOff / 12).toFixed(2);
      host.querySelector('#mVol').textContent = pct(portVol(M, crisis ? 1.6 : 1.0), 1);
    };

    host.querySelectorAll('[data-c]').forEach((b) => {
      b.onclick = () => {
        crisis = b.dataset.c === '1';
        host.querySelectorAll('[data-c]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(crisis ? 2 : 6);
        sync();
        onExplore();
      };
    });
    sync();
  },

  // 9.1 Weights, Return and Risk
  '9.1': (host, onExplore) => {
    let wEq = 0.5;
    const eq = { r: 10, s: 17 };
    const bd = { r: 4, s: 6 };
    const rho = -0.15;

    const calc = (w) => {
      const r = w * eq.r + (1 - w) * bd.r;
      const s = Math.sqrt(w * w * eq.s * eq.s + (1 - w) ** 2 * bd.s * bd.s + 2 * w * (1 - w) * rho * eq.s * bd.s);
      return [s, r];
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Curved two-asset risk-return arc vs linear risk interpolation"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Portfolio Return</span><strong id="mR" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Actual Risk (σ)</span><strong id="mS" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Risk Saved by Mix</span><strong id="mSave" class="t-orange">—</strong></div>
      </div>
      ${sliderHTML('vw', 'Weight in Equities (rest in Bonds)', 'gold', 0, 100, 5, 50, '50% Eq / 50% Bonds')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [3, 19], [3, 11.5]);
      let out = gridX(sc, [4, 8, 12, 16], H, (v) => `${v}%`);
      out += gridY(sc, [4, 6, 8, 10], W, (v) => `${v}%`);

      // Straight no-diversification line
      out += `<line x1="${sc.x(bd.s)}" y1="${sc.y(bd.r)}" x2="${sc.x(eq.s)}" y2="${sc.y(eq.r)}" class="ghostc"/>`;
      // Curved arc
      const arc = Array.from({ length: 41 }, (_, i) => calc(i / 40));
      out += `<path d="${polyline(arc, sc)}" stroke="var(--teal)" stroke-width="2.8" fill="none"/>`;

      const [us, ur] = calc(wEq);
      out += `<circle cx="${sc.x(bd.s)}" cy="${sc.y(bd.r)}" r="5" fill="var(--blue)"/>`;
      out += `<circle cx="${sc.x(eq.s)}" cy="${sc.y(eq.r)}" r="5" fill="var(--coral)"/>`;
      out += `<circle cx="${sc.x(us)}" cy="${sc.y(ur)}" r="8" fill="var(--gold)" stroke="var(--bg)" stroke-width="2.5"/>`;
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    const sync = () => {
      const [s, r] = calc(wEq);
      const linS = wEq * eq.s + (1 - wEq) * bd.s;
      host.querySelector('#vwo').textContent = `${Math.round(wEq * 100)}% Eq / ${Math.round((1 - wEq) * 100)}% Bonds`;
      host.querySelector('#mR').textContent = `${r.toFixed(1)}%`;
      host.querySelector('#mS').textContent = `${s.toFixed(1)}%`;
      host.querySelector('#mSave').textContent = `−${(linS - s).toFixed(1)}% σ`;
      plot.draw();
    };

    host.querySelector('#vw').oninput = (e) => { wEq = +e.target.value / 100; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 9.2 The Magic of Diversification: bend ρ from +1 to -1
  '9.2': (host, onExplore) => {
    let rho = 0.2;
    const a = { r: 11, s: 18 };
    const b = { r: 5, s: 10 };

    const curve = (corr) =>
      Array.from({ length: 51 }, (_, i) => {
        const w = i / 50;
        const r = w * a.r + (1 - w) * b.r;
        const s = Math.sqrt(Math.max(0, w * w * a.s ** 2 + (1 - w) ** 2 * b.s ** 2 + 2 * w * (1 - w) * corr * a.s * b.s));
        return [s, r];
      });

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Two-asset frontier bending leftward as correlation drops toward minus 1"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Correlation ρ</span><strong id="mRho" class="t-gold">+0.20</strong></div>
        <div class="viz-metric"><span>Lowest Achievable Risk</span><strong id="mMin" class="t-teal">—</strong></div>
      </div>
      ${sliderHTML('vrho', 'Correlation ρ between Asset A and Asset B', 'teal', -1, 1, 0.05, rho, '+0.20')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [0, 20], [4, 12]);
      let out = gridX(sc, [0, 5, 10, 15, 20], H, (v) => `${v}%`);
      out += gridY(sc, [4, 6, 8, 10, 12], W, (v) => `${v}%`);
      out += `<line x1="${sc.x(b.s)}" y1="${sc.y(b.r)}" x2="${sc.x(a.s)}" y2="${sc.y(a.r)}" class="ghostc"/>`;
      const pts = curve(rho);
      out += `<path d="${polyline(pts, sc)}" stroke="var(--gold)" stroke-width="3" fill="none"/>`;
      const minPt = pts.reduce((best, p) => (p[0] < best[0] ? p : best), pts[0]);
      out += `<circle cx="${sc.x(minPt[0])}" cy="${sc.y(minPt[1])}" r="6.5" fill="var(--teal)" stroke="var(--bg)" stroke-width="2"/>`;
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    const sync = () => {
      const pts = curve(rho);
      const minS = Math.min(...pts.map((p) => p[0]));
      host.querySelector('#vrhoo').textContent = signed(rho, 2);
      host.querySelector('#mRho').textContent = signed(rho, 2);
      host.querySelector('#mMin').textContent = `${minS.toFixed(1)}% σ`;
      plot.draw();
    };

    host.querySelector('#vrho').oninput = (e) => { rho = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 9.3 The Efficient Frontier: throw random portfolios to light up the edge
  '9.3': (host, onExplore) => {
    const assets = [
      { ret: 0.095, vol: 0.16 },
      { ret: 0.13, vol: 0.24 },
      { ret: 0.038, vol: 0.06 },
      { ret: 0.06, vol: 0.14 },
    ];
    const corr = [
      [1, 0.78, -0.18, 0.05],
      [0.78, 1, -0.1, 0.04],
      [-0.18, -0.1, 1, 0.2],
      [0.05, 0.04, 0.2, 1],
    ];
    const r = rng(903);
    const allPts = Array.from({ length: 700 }, () => {
      const raw = assets.map(() => -Math.log(Math.max(1e-5, r())));
      const s = raw.reduce((a, b) => a + b, 0);
      return portfolioStats(raw.map((v) => v / s), assets, corr);
    });
    let count = 60;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Random portfolios revealing the upper efficient frontier"></svg>
      <div class="seg" role="group" aria-label="Sample count">
        <button data-n="60" aria-pressed="true">60 portfolios</button>
        <button data-n="250">250 portfolios</button>
        <button data-n="700">700 + Light up frontier</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sub = allPts.slice(0, count);
      const sc = scales(W, H, [0.04, 0.25], [0.03, 0.14]);
      let out = gridX(sc, [0.05, 0.1, 0.15, 0.2, 0.25], H, (v) => `${Math.round(v * 100)}%`);
      out += gridY(sc, [0.04, 0.08, 0.12], W, (v) => `${Math.round(v * 100)}%`);
      sub.forEach((pt) => {
        out += `<circle cx="${sc.x(pt.vol).toFixed(1)}" cy="${sc.y(pt.ret).toFixed(1)}" r="2.4" fill="var(--mute)" opacity="0.35"/>`;
      });
      if (count >= 250) {
        const sorted = [...sub].sort((a, b) => a.vol - b.vol);
        const edge = [];
        let best = -Infinity;
        sorted.forEach((pt) => { if (pt.ret > best + 0.001) { best = pt.ret; edge.push([pt.vol, pt.ret]); } });
        out += `<path d="${polyline(edge, sc)}" stroke="var(--teal)" stroke-width="3" fill="none"/>`;
      }
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    host.querySelectorAll('[data-n]').forEach((b) => {
      b.onclick = () => {
        count = +b.dataset.n;
        host.querySelectorAll('[data-n]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(5);
        plot.draw();
        onExplore();
      };
    });
    return () => plot.destroy();
  },

  // 9.4 Minimum Variance and Max Sharpe (computed from 4-asset model with live Rf slider)
  '9.4': (host, onExplore) => {
    const assets = [
      { ret: 0.095, vol: 0.16 },
      { ret: 0.132, vol: 0.25 },
      { ret: 0.038, vol: 0.06 },
      { ret: 0.058, vol: 0.14 },
    ];
    const corr = [
      [1, 0.82, -0.18, 0.06],
      [0.82, 1, -0.12, 0.02],
      [-0.18, -0.12, 1, 0.22],
      [0.06, 0.02, 0.22, 1],
    ];
    // Build smooth upper frontier from dense feasible cloud + exact optima
    const r = rng(904);
    const gmvpW = solveMinVar(assets, corr);
    const gmvpSt = portfolioStats(gmvpW, assets, corr, 0.03);
    const cloud = [gmvpSt];
    for (let i = 0; i < 4; i++) {
      const w = [0, 0, 0, 0];
      w[i] = 1;
      cloud.push(portfolioStats(w, assets, corr, 0.03));
    }
    for (let k = 0; k < 2000; k++) {
      const raw = assets.map(() => (-Math.log(Math.max(1e-6, r()))) ** (k % 3 === 0 ? 1.8 : 1));
      const s = raw.reduce((a, b) => a + b, 0);
      cloud.push(portfolioStats(raw.map((v) => v / s), assets, corr, 0.03));
    }
    const sorted = cloud.sort((a, b) => a.vol - b.vol);
    const frontier = [];
    let bestR = -Infinity;
    for (const pt of sorted) {
      if (pt.vol >= gmvpSt.vol - 1e-4 && pt.ret > bestR + 0.001) {
        bestR = pt.ret;
        frontier.push([pt.vol * 100, pt.ret * 100]);
      }
    }
    const interiorSt = portfolioStats([0.2, 0.1, 0.2, 0.5], assets, corr, 0.03);

    let pick = 'sharpe';
    let rf = 3.0;

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Highlight frontier landmark">
        <button data-p="gmvp">Min Variance (GMVP)</button>
        <button data-p="sharpe" aria-pressed="true">Max Sharpe (Tangency)</button>
        <button data-p="interior">Interior Mix</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Efficient frontier highlighting GMVP, Max Sharpe tangency portfolio, and an interior mix"></svg>
      ${sliderHTML('vrf', 'Risk-free rate Rf', 'gold', 0.5, 5.0, 0.5, rf, '3.0%')}
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const getTang = () => {
      const w = solveMaxSharpe(assets, corr, rf / 100);
      return portfolioStats(w, assets, corr, rf / 100);
    };

    const plot = createPlot(svg, (W, H) => {
      const tang = getTang();
      const sc = scales(W, H, [0, 26], [0, 14.5], { l: 48, r: 18, t: 18, b: 38 });
      let out = gridX(sc, [0, 6, 12, 18, 24], H, (v) => `${v}%`);
      out += gridY(sc, [0, 4, 8, 12], W, (v) => `${v}%`);
      out += `<path d="${polyline(frontier, sc)}" stroke="var(--teal)" stroke-width="3" fill="none"/>`;

      const gx = gmvpSt.vol * 100, gy = gmvpSt.ret * 100;
      const tx = tang.vol * 100, ty = tang.ret * 100;
      const ix = interiorSt.vol * 100, iy = interiorSt.ret * 100;

      if (pick === 'sharpe') {
        const slope = (ty - rf) / Math.max(0.1, tx);
        out += `<line x1="${sc.x(0)}" y1="${sc.y(rf)}" x2="${sc.x(25)}" y2="${sc.y(clamp(rf + slope * 25, 0, 14.5))}" stroke="var(--gold)" stroke-width="2" stroke-dasharray="5 4"/>`;
        out += `<circle cx="${sc.x(0)}" cy="${sc.y(rf)}" r="4.5" fill="var(--gold)"/>`;
      }

      out += `<circle cx="${sc.x(ix)}" cy="${sc.y(iy)}" r="${pick === 'interior' ? 7.5 : 4.5}" fill="${pick === 'interior' ? 'var(--coral)' : 'var(--mute)'}" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<circle cx="${sc.x(gx)}" cy="${sc.y(gy)}" r="${pick === 'gmvp' ? 8 : 5}" fill="${pick === 'gmvp' ? 'var(--gold)' : 'var(--mute)'}" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<circle cx="${sc.x(tx)}" cy="${sc.y(ty)}" r="${pick === 'sharpe' ? 8 : 5}" fill="${pick === 'sharpe' ? 'var(--gold)' : 'var(--mute)'}" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<text x="${sc.x(gx) + 8}" y="${sc.y(gy) + 14}" fill="var(--ink)">GMVP</text>`;
      out += `<text x="${sc.x(tx) + 8}" y="${sc.y(ty) - 8}" fill="var(--gold)">Max Sharpe</text>`;
      out += `<text x="${sc.x(ix) + 8}" y="${sc.y(iy) + 4}" fill="var(--mute)">Interior</text>`;
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    const sync = () => {
      const tang = getTang();
      host.querySelector('#vrfo').textContent = `${rf.toFixed(1)}%`;
      host.querySelector('#vnote').innerHTML =
        pick === 'gmvp'
          ? `<b>Global Minimum Variance (σ = ${(gmvpSt.vol * 100).toFixed(1)}%, μ = ${(gmvpSt.ret * 100).toFixed(1)}%):</b> leftmost tip of the frontier — requires zero expected-return guesses.`
          : pick === 'sharpe'
          ? `<b>Max Sharpe Tangency (σ = ${(tang.vol * 100).toFixed(1)}%, μ = ${(tang.ret * 100).toFixed(1)}%, Sharpe = ${tang.sharpe.toFixed(2)}):</b> raising Rf swings the Capital Market Line upward along the frontier.`
          : `<b>Interior Mix (σ = ${(interiorSt.vol * 100).toFixed(1)}%, μ = ${(interiorSt.ret * 100).toFixed(1)}%):</b> dominated — frontier portfolios directly above or left deliver better return or lower risk.`;
      plot.draw();
    };

    host.querySelectorAll('[data-p]').forEach((b) => {
      b.onclick = () => {
        pick = b.dataset.p;
        host.querySelectorAll('[data-p]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(5);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vrf').oninput = (e) => { rf = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 9.5 Constraints: computed frontiers under real-world weight caps & bond floors
  '9.5': (host, onExplore) => {
    const assets = [
      { ret: 0.095, vol: 0.16 },
      { ret: 0.132, vol: 0.25 },
      { ret: 0.038, vol: 0.06 },
      { ret: 0.058, vol: 0.14 },
    ];
    const corr = [
      [1, 0.82, -0.18, 0.06],
      [0.82, 1, -0.12, 0.02],
      [-0.18, -0.12, 1, 0.22],
      [0.06, 0.02, 0.22, 1],
    ];
    const r = rng(905);
    const samples = [];
    for (let i = 0; i < 4; i++) {
      const w = [0, 0, 0, 0];
      w[i] = 1;
      samples.push({ w, st: portfolioStats(w, assets, corr) });
    }
    for (let k = 0; k < 3500; k++) {
      const raw = assets.map(() => (-Math.log(Math.max(1e-6, r()))) ** (k % 3 === 0 ? 1.8 : 1));
      const s = raw.reduce((a, b) => a + b, 0);
      const w = raw.map((v) => v / s);
      samples.push({ w, st: portfolioStats(w, assets, corr) });
    }
    const buildEdge = (filterFn) => {
      const pts = samples.filter(filterFn).map((x) => x.st).sort((a, b) => a.vol - b.vol);
      const edge = [];
      let best = -Infinity;
      for (const pt of pts) {
        if (pt.ret > best + 0.0012) {
          best = pt.ret;
          edge.push([pt.vol * 100, pt.ret * 100]);
        }
      }
      return edge;
    };
    const unc = buildEdge(() => true);
    const cap = buildEdge(({ w }) => w.every((wi) => wi <= 0.4001));
    const bond = buildEdge(({ w }) => w[2] >= 0.25);
    let rule = 'none';

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Portfolio constraint">
        <button data-r="none" aria-pressed="true">Long-Only (Baseline)</button>
        <button data-r="cap">Max 40% per Asset</button>
        <button data-r="bond">Min 25% Gov Bonds</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Constrained efficient frontier shifted inward compared to unconstrained frontier"></svg>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [4, 26], [3.5, 14], { l: 48, r: 18, t: 18, b: 38 });
      let out = gridX(sc, [5, 10, 15, 20, 25], H, (v) => `${v}%`);
      out += gridY(sc, [4, 8, 12], W, (v) => `${v}%`);
      out += `<path d="${polyline(unc, sc)}" class="ghostc"/>`;
      const active = rule === 'none' ? unc : rule === 'cap' ? cap : bond;
      out += `<path d="${polyline(active, sc)}" stroke="var(--gold)" stroke-width="3" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--mute)">--- Baseline Long-Only</text>`;
      return out + axes(sc, W, H) + axisLabels(W, H, sc, 'Volatility (σ)', 'Return (μ)');
    });

    const notes = {
      none: '<b>Baseline long-only frontier:</b> reaches high returns by concentrating heavily in Tech/Equities.',
      cap: '<b>Max 40% cap:</b> clips the extreme right tip and shifts slightly inward — trading tiny in-sample Sharpe for much safer diversification.',
      bond: '<b>Min 25% Bonds floor:</b> caps maximum volatility while preserving almost all of the low-to-mid risk frontier.',
    };

    host.querySelectorAll('[data-r]').forEach((b) => {
      b.onclick = () => {
        rule = b.dataset.r;
        host.querySelectorAll('[data-r]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        host.querySelector('#vnote').innerHTML = notes[rule];
        pop(4);
        plot.draw();
        onExplore();
      };
    });
    host.querySelector('#vnote').innerHTML = notes[rule];
    return () => plot.destroy();
  },

  // 9.6 When Optimization Breaks: real Markowitz sensitivity to ±1.5% μ noise + μ shrinkage
  '9.6': (host, onExplore) => {
    const names = ['US Eq', 'Tech', 'Bonds', 'Gold'];
    const baseAssets = [
      { ret: 0.088, vol: 0.16 },
      { ret: 0.108, vol: 0.22 },
      { ret: 0.044, vol: 0.06 },
      { ret: 0.064, vol: 0.14 },
    ];
    const corr = [
      [1, 0.84, -0.1, 0.1],
      [0.84, 1, -0.05, 0.05],
      [-0.1, -0.05, 1, 0.2],
      [0.1, 0.05, 0.2, 1],
    ];
    const priorMean = baseAssets.reduce((a, x) => a + x.ret, 0) / baseAssets.length;
    let noise = [0, 0, 0, 0];
    let shrink = 0.0;
    let seed = 906;

    const getWeights = () => {
      const assets = baseAssets.map((a, i) => {
        const sampleMu = a.ret + noise[i];
        const shrunkMu = (1 - shrink) * sampleMu + shrink * priorMean;
        return { ...a, ret: shrunkMu };
      });
      return { weights: solveMaxSharpe(assets, corr, 0.03), assets };
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Portfolio weights jumping wildly on tiny return perturbations and stabilizing with shrinkage"></svg>
      <p id="vmuInfo" class="mono small"></p>
      <div class="row" style="justify-content:space-between">
        <button class="btn" id="vshake">Shake Return Inputs (±1.5%)</button>
        <div style="flex:1;min-width:200px">${sliderHTML('vsh', 'Shrinkage λ on μ toward prior', 'teal', 0, 100, 5, 0, 'λ = 0%')}</div>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const { weights } = getWeights();
      const sc = scales(W, H, [-0.5, 3.5], [0, 1.0]);
      let out = gridY(sc, [0, 0.25, 0.5, 0.75, 1.0], W, (v) => `${Math.round(v * 100)}%`);
      const bw = 46;
      weights.forEach((w, i) => {
        const cx = sc.x(i);
        out += `<rect x="${cx - bw / 2}" y="${sc.y(w)}" width="${bw}" height="${sc.y(0) - sc.y(w)}" rx="2" fill="${w > 0.55 ? 'var(--coral)' : 'var(--gold)'}"/>`;
        out += `<text x="${cx}" y="${H - 10}" text-anchor="middle">${names[i]}</text>`;
        out += `<text x="${cx}" y="${sc.y(w) - 6}" text-anchor="middle" fill="var(--ink)">${Math.round(w * 100)}%</text>`;
      });
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const { assets } = getWeights();
      host.querySelector('#vsho').textContent = `λ = ${Math.round(shrink * 100)}%`;
      host.querySelector('#vmuInfo').textContent =
        'Active μ inputs: ' + assets.map((a, i) => `${names[i]} ${(a.ret * 100).toFixed(1)}%`).join(' · ');
      plot.draw();
    };

    host.querySelector('#vshake').onclick = () => {
      const r = rng(seed);
      seed += 31;
      noise = baseAssets.map(() => (r() * 2 - 1) * 0.015);
      pop(3);
      sync();
      onExplore();
    };
    host.querySelector('#vsh').oninput = (e) => { shrink = +e.target.value / 100; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 9.7 Risk Parity and Black-Litterman: exact Risk Contribution + Black-Litterman view blend
  '9.7': (host, onExplore) => {
    const assets = [
      { ret: 0.09, vol: 0.16 },
      { ret: 0.04, vol: 0.06 },
    ];
    const corr = [
      [1.0, 0.0],
      [0.0, 1.0],
    ];
    const cov = buildCovMatrix(assets, corr);
    const invVol = assets.map((a) => 1 / a.vol);
    const rpW = invVol.map((v) => v / (invVol[0] + invVol[1])); // Exact ERC for 2 assets

    let mode = 'classic';
    let conviction = 0.5; // Black-Litterman view confidence (0 = pure market prior 60/40, 1 = high conviction +3% Eq view)

    const getState = () => {
      if (mode === 'classic') {
        const w = [0.6, 0.4];
        const rc = riskContributions(w, cov);
        return {
          w,
          rc,
          note: `<b>60/40 Classic (σ_Eq=16%, σ_Bd=6%, ρ=0):</b> looks balanced in dollars, yet Equities drive <b>${Math.round(rc[0] * 100)}%</b> of total portfolio variance!`,
        };
      }
      if (mode === 'rp') {
        const rc = riskContributions(rpW, cov);
        return {
          w: rpW,
          rc,
          note: `<b>Risk Parity (${Math.round(rpW[0] * 100)}/${Math.round(rpW[1] * 100)}):</b> allocates more capital to Bonds so both asset classes contribute an exact <b>${Math.round(rc[0] * 100)}% / ${Math.round(rc[1] * 100)}%</b> share of risk.`,
        };
      }
      // Black-Litterman: smoothly blend equilibrium market prior (60/40) with bullish Equity view (+3%/yr)
      const eqTilt = 0.6 + conviction * 0.25;
      const w = [eqTilt, 1 - eqTilt];
      const rc = riskContributions(w, cov);
      return {
        w,
        rc,
        note: `<b>Black–Litterman (Conviction ${Math.round(conviction * 100)}%):</b> starts from the calm 60/40 equilibrium prior and tilts Equities to <b>${Math.round(w[0] * 100)}%</b> without Markowitz corner blow-ups.`,
      };
    };

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Allocation method">
        <button data-m="classic" aria-pressed="true">60/40 Dollar Split</button>
        <button data-m="rp">Risk Parity (50/50 Risk)</button>
        <button data-m="bl">Black–Litterman View</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Side-by-side comparison of capital weights vs risk contribution"></svg>
      <div id="blCtrl" hidden>${sliderHTML('vconv', 'Conviction in bullish Equity view', 'gold', 0, 100, 5, 50, '50%')}</div>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const { w, rc } = getState();
      const cap = [Math.round(w[0] * 100), Math.round(w[1] * 100)];
      const risk = [Math.round(rc[0] * 100), Math.round(rc[1] * 100)];
      const sc = scales(W, H, [-0.6, 1.6], [0, 108]);
      let out = gridY(sc, [0, 25, 50, 75, 100], W, (v) => `${v}%`);
      const bw = 74;
      [
        [0, cap, 'Dollar Weights'],
        [1, risk, 'Risk Contribution'],
      ].forEach(([idx, [eq, bd], lbl]) => {
        const cx = sc.x(idx);
        out += `<rect x="${cx - bw / 2}" y="${sc.y(eq)}" width="${bw}" height="${sc.y(0) - sc.y(eq)}" fill="var(--coral)" opacity="0.88"/>`;
        out += `<rect x="${cx - bw / 2}" y="${sc.y(100)}" width="${bw}" height="${sc.y(eq) - sc.y(100)}" fill="var(--teal)" opacity="0.88"/>`;
        if (eq >= 12) out += `<text x="${cx}" y="${sc.y(eq / 2) + 4}" text-anchor="middle" fill="#141416" font-weight="700">Eq ${eq}%</text>`;
        if (bd >= 12) out += `<text x="${cx}" y="${sc.y(eq + bd / 2) + 4}" text-anchor="middle" fill="#141416" font-weight="700">Bd ${bd}%</text>`;
        out += `<text x="${cx}" y="${H - 10}" text-anchor="middle">${lbl}</text>`;
      });
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#blCtrl').hidden = mode !== 'bl';
      host.querySelector('#vconvo').textContent = `${Math.round(conviction * 100)}%`;
      host.querySelector('#vnote').innerHTML = getState().note;
      plot.draw();
    };

    host.querySelectorAll('[data-m]').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        host.querySelectorAll('[data-m]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(5);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vconv').oninput = (e) => { conviction = +e.target.value / 100; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 9.8 Backtesting and Rebalancing: In-sample vs Out-of-sample reveal
  '9.8': (host, onExplore) => {
    let revealed = false;
    const overfit = [100, 122, 148, 176, 205, 240, 212, 185, 168, 152, 140];
    const rebal = [100, 109, 117, 129, 138, 149, 161, 173, 184, 198, 214];

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="In-sample overfit strategy vs steady rebalanced portfolio before and after revealing out-of-sample data"></svg>
      <div class="row" style="justify-content:space-between">
        <button class="btn" id="vrev">Reveal Unseen Future (Years 6–10)</button>
        <span id="vtag" class="mono small">Viewing In-Sample Years 0–5</span>
      </div>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const maxX = revealed ? 10 : 5;
      const sc = scales(W, H, [0, 10], [80, 255]);
      let out = gridX(sc, [0, 2, 4, 5, 6, 8, 10], H, (v) => `Yr ${v}`);
      out += gridY(sc, [100, 150, 200, 250], W, (v) => `$${v}`);
      if (!revealed) {
        out += `<rect x="${sc.x(5)}" width="${sc.x(10) - sc.x(5)}" y="${sc.pad.t}" height="${H - sc.pad.t - sc.pad.b}" fill="var(--bg-elev)" opacity="0.88"/>`;
        out += `<text x="${sc.x(7.5)}" y="${H / 2}" text-anchor="middle" fill="var(--mute)">Unseen Future (Hidden)</text>`;
      }
      out += `<line x1="${sc.x(5)}" x2="${sc.x(5)}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" stroke="var(--edge-strong)" stroke-dasharray="4 4"/>`;
      out += `<path d="${polyline(overfit.slice(0, maxX + 1).map((v, i) => [i, v]), sc)}" stroke="var(--coral)" stroke-width="2.6" fill="none"/>`;
      out += `<path d="${polyline(rebal.slice(0, maxX + 1).map((v, i) => [i, v]), sc)}" stroke="var(--teal)" stroke-width="2.8" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--coral)">— Overfit Backtest</text>`;
      out += `<text x="${sc.pad.l + 148}" y="${sc.pad.t + 10}" fill="var(--teal)">— Rebalanced Diversified</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vrev').textContent = revealed ? 'Hide Future (Back to Year 5)' : 'Reveal Unseen Future (Years 6–10)';
      host.querySelector('#vtag').textContent = revealed ? 'Full 10-Year Out-of-Sample Result' : 'Viewing In-Sample Years 0–5';
      host.querySelector('#vnote').innerHTML = revealed
        ? '<b>Out-of-sample reality:</b> the overfit strategy collapsed once live data arrived ($240 → $140), while the simple rebalanced portfolio compounded steadily to $214.'
        : '<b>In-sample illusion:</b> over Years 0–5, the heavily tuned strategy crushed the diversified portfolio ($240 vs $149). Click Reveal to see what happened live.';
      plot.draw();
    };

    host.querySelector('#vrev').onclick = () => {
      revealed = !revealed;
      pop(revealed ? 6 : 3);
      sync();
      onExplore();
    };
    sync();
    return () => plot.destroy();
  },
};
