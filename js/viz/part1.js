// Interactive visualizations for Modules 1, 2, and 3 (15 bespoke concept widgets).
import { pdf, cdf, clamp, pct, signed } from '../math.js';
import { createPlot, scales, gridX, gridY, axes, polyline, areaPath, rng, randnSeeded, sliderHTML } from './svg.js';
import { pop } from '../fx.js';

export const VIZ_1 = {
  // 1.1 Data and Histograms: adjustable bin count + Normal vs Bimodal dataset
  '1.1': (host, onExplore) => {
    const gen = (mode) => {
      const r = rng(mode === 'normal' ? 101 : 202);
      return Array.from({ length: 240 }, (_, i) => {
        if (mode === 'normal') return randnSeeded(r) * 1.1;
        return i % 2 === 0 ? -1.4 + randnSeeded(r) * 0.65 : 1.5 + randnSeeded(r) * 0.75;
      });
    };
    let mode = 'normal';
    let bins = 14;
    let data = gen(mode);

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Dataset shape">
        <button data-m="normal" aria-pressed="true">Single-regime market</button>
        <button data-m="bimodal">Two-regime (bimodal)</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Interactive histogram"></svg>
      ${sliderHTML('vbins', 'Number of bins', 'gold', 4, 36, 1, bins, '14 bins')}
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const note = host.querySelector('#vnote');
    const plot = createPlot(svg, (W, H) => {
      const xMin = -4;
      const xMax = 4;
      const bw = (xMax - xMin) / bins;
      const counts = Array(bins).fill(0);
      data.forEach((v) => {
        const idx = clamp(Math.floor((v - xMin) / bw), 0, bins - 1);
        counts[idx]++;
      });
      const maxC = Math.max(10, ...counts) * 1.12;
      const sc = scales(W, H, [xMin, xMax], [0, maxC]);
      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => `${v > 0 ? '+' : ''}${v}%`);
      out += gridY(sc, [0, Math.round(maxC / 2), Math.round(maxC * 0.9)], W);
      counts.forEach((c, i) => {
        const x0 = sc.x(xMin + i * bw);
        const x1 = sc.x(xMin + (i + 1) * bw);
        const yTop = sc.y(c);
        const y0 = sc.y(0);
        out += `<rect x="${(x0 + 1).toFixed(1)}" y="${yTop.toFixed(1)}" width="${Math.max(1, x1 - x0 - 2).toFixed(1)}" height="${Math.max(0, y0 - yTop).toFixed(1)}" rx="2" fill="var(--gold)" opacity="0.82"/>`;
      });
      return out + axes(sc, W, H);
    });

    const updateText = () => {
      host.querySelector('#vbinso').textContent = `${bins} bins`;
      note.innerHTML =
        bins <= 6
          ? `<b>Too coarse (${bins} bins):</b> fine detail — even a two-peak regime — gets blurred into a single lump.`
          : bins >= 28
          ? `<b>Too fine (${bins} bins):</b> random sampling gaps look like dramatic spikes.`
          : `<b>Balanced (${bins} bins):</b> the true underlying shape of the 240 returns is clear.`;
      plot.draw();
    };

    host.querySelector('#vbins').oninput = (e) => {
      bins = +e.target.value;
      updateText();
      onExplore();
    };
    host.querySelectorAll('[data-m]').forEach((b) => {
      b.onclick = () => {
        mode = b.dataset.m;
        data = gen(mode);
        host.querySelectorAll('[data-m]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        pop(4);
        updateText();
        onExplore();
      };
    });
    updateText();
    return () => plot.destroy();
  },

  // 1.2 Mean and Median: seesaw with draggable outlier
  '1.2': (host, onExplore) => {
    const base = [-1.4, -0.8, -0.4, -0.1, 0.2, 0.5, 0.9, 1.3];
    let outlier = 2.0;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Number line comparing mean and median"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Mean (balance point)</span><strong id="mMean" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Median (middle value)</span><strong id="mMed" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Gap (Mean − Median)</span><strong id="mGap" class="t-orange">—</strong></div>
      </div>
      ${sliderHTML('vout', 'Move the 9th point (outlier)', 'orange', -10, 18, 0.5, outlier, '+2.0%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const pts = [...base, outlier].sort((a, b) => a - b);
      const mean = pts.reduce((a, b) => a + b, 0) / pts.length;
      const median = pts[4];
      const sc = scales(W, H, [-11, 19], [0, 10], { l: 24, r: 24, t: 24, b: 36 });
      const midY = sc.y(4.5);

      let out = gridX(sc, [-10, -5, 0, 5, 10, 15], H, (v) => `${signed(v, 0)}%`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${midY}" y2="${midY}" class="axis"/>`;

      // Base points
      base.forEach((v) => {
        out += `<circle cx="${sc.x(v).toFixed(1)}" cy="${midY}" r="6" fill="var(--mute)" stroke="var(--bg)" stroke-width="2"/>`;
      });
      // Outlier point
      out += `<circle cx="${sc.x(outlier).toFixed(1)}" cy="${midY}" r="8.5" fill="var(--orange)" stroke="var(--bg)" stroke-width="2"/>`;
      out += `<text x="${sc.x(outlier).toFixed(1)}" y="${midY - 14}" text-anchor="middle" fill="var(--orange)" font-weight="700">Outlier</text>`;

      // Median marker (below line)
      const mx = sc.x(median);
      out += `<line x1="${mx}" x2="${mx}" y1="${midY + 6}" y2="${midY + 34}" stroke="var(--gold)" stroke-width="2.5"/>`;
      out += `<text x="${mx}" y="${midY + 48}" text-anchor="middle" fill="var(--gold)" font-weight="700">Median</text>`;

      // Mean fulcrum triangle (above/on line)
      const ax = sc.x(mean);
      out += `<polygon points="${ax},${midY - 6} ${ax - 8},${midY - 20} ${ax + 8},${midY - 20}" fill="var(--teal)"/>`;
      out += `<text x="${ax}" y="${midY - 26}" text-anchor="middle" fill="var(--teal)" font-weight="700">Mean</text>`;
      return out;
    });

    const sync = () => {
      const pts = [...base, outlier].sort((a, b) => a - b);
      const mean = pts.reduce((a, b) => a + b, 0) / pts.length;
      const median = pts[4];
      host.querySelector('#vouto').textContent = `${signed(outlier, 1)}%`;
      host.querySelector('#mMean').textContent = `${signed(mean, 2)}%`;
      host.querySelector('#mMed').textContent = `${signed(median, 2)}%`;
      host.querySelector('#mGap').textContent = `${signed(mean - median, 2)}%`;
      plot.draw();
    };

    host.querySelector('#vout').oninput = (e) => {
      outlier = +e.target.value;
      sync();
      onExplore();
    };
    sync();
    return () => plot.destroy();
  },

  // 1.3 Variance and Standard Deviation: geometric squares from each point to the mean
  '1.3': (host, onExplore) => {
    const raw = [-2.2, -1.1, -0.4, 0.5, 1.2, 2.0];
    let spread = 1.0;

    host.innerHTML = `
      <svg id="vsvg" class="plot" role="img" aria-label="Geometric squared deviations from the mean"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Sum of squared areas</span><strong id="mSum">—</strong></div>
        <div class="viz-metric"><span>Variance (s²)</span><strong id="mVar" class="t-orange">—</strong></div>
        <div class="viz-metric"><span>Std Dev (s)</span><strong id="mSd" class="t-gold">—</strong></div>
      </div>
      ${sliderHTML('vspr', 'Stretch point spread', 'orange', 0.4, 2.2, 0.1, spread, '1.0×')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const pts = raw.map((v) => v * spread);
      const sc = scales(W, H, [-5.5, 5.5], [0, 7], { l: 24, r: 24, t: 18, b: 34 });
      const meanX = sc.x(0);
      const baseY = sc.y(0);
      let out = gridX(sc, [-5, -2.5, 0, 2.5, 5], H, (v) => `${signed(v, 1)}%`);
      out += `<line x1="${meanX}" x2="${meanX}" y1="${sc.pad.t}" y2="${baseY}" stroke="var(--teal)" stroke-width="2" stroke-dasharray="4 4"/>`;
      out += `<text x="${meanX}" y="${sc.pad.t + 10}" text-anchor="middle" fill="var(--teal)">Mean = 0%</text>`;

      pts.forEach((v, i) => {
        const px = sc.x(v);
        const side = Math.abs(px - meanX);
        const xLeft = Math.min(px, meanX);
        const yTop = Math.max(sc.pad.t + 16, baseY - side);
        const hActual = baseY - yTop;
        const col = v < 0 ? 'var(--coral)' : 'var(--orange)';
        out += `<rect x="${xLeft.toFixed(1)}" y="${yTop.toFixed(1)}" width="${side.toFixed(1)}" height="${hActual.toFixed(1)}" fill="${col}" fill-opacity="0.16" stroke="${col}" stroke-width="1.5"/>`;
        out += `<circle cx="${px.toFixed(1)}" cy="${baseY}" r="5.5" fill="${col}" stroke="var(--bg)" stroke-width="1.8"/>`;
      });
      return out + `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${baseY}" y2="${baseY}" class="axis"/>`;
    });

    const sync = () => {
      const pts = raw.map((v) => v * spread);
      const sumSq = pts.reduce((a, v) => a + v * v, 0);
      const variance = sumSq / (pts.length - 1);
      host.querySelector('#vspro').textContent = `${spread.toFixed(1)}×`;
      host.querySelector('#mSum').textContent = sumSq.toFixed(1);
      host.querySelector('#mVar').textContent = variance.toFixed(2);
      host.querySelector('#mSd').textContent = `${Math.sqrt(variance).toFixed(2)}%`;
      plot.draw();
    };

    host.querySelector('#vspr').oninput = (e) => {
      spread = +e.target.value;
      sync();
      onExplore();
    };
    sync();
    return () => plot.destroy();
  },

  // 1.4 Percentiles and Quantiles: sorted dot strip + draggable percentile line
  '1.4': (host, onExplore) => {
    const r = rng(404);
    const pts = Array.from({ length: 40 }, () => randnSeeded(r) * 1.6 - 0.1).sort((a, b) => a - b);
    let qPct = 25;

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Sorted return dots split by quantile line"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Selected Quantile</span><strong id="mQ" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Observations Below</span><strong id="mBelow">—</strong></div>
        <div class="viz-metric"><span>IQR (Q3 − Q1)</span><strong id="mIqr" class="t-teal">—</strong></div>
      </div>
      ${sliderHTML('vq', 'Quantile percentile p', 'gold', 5, 95, 5, qPct, '25th percentile')}`;

    const svg = host.querySelector('#vsvg');
    const qAt = (p) => pts[clamp(Math.floor((p / 100) * (pts.length - 1)), 0, pts.length - 1)];

    const plot = createPlot(svg, (W, H) => {
      const cut = qAt(qPct);
      const q1 = qAt(25);
      const q3 = qAt(75);
      const sc = scales(W, H, [-4.5, 4.5], [0, 42], { l: 38, r: 20, t: 22, b: 32 });
      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => `${signed(v, 0)}%`);
      // IQR band
      out += `<rect x="${sc.x(q1)}" width="${sc.x(q3) - sc.x(q1)}" y="${sc.pad.t}" height="${H - sc.pad.t - sc.pad.b}" fill="var(--teal)" opacity="0.1"/>`;
      // Sorted rank dots
      pts.forEach((v, idx) => {
        const below = v <= cut;
        out += `<circle cx="${sc.x(v).toFixed(1)}" cy="${sc.y(idx + 1).toFixed(1)}" r="4" fill="${below ? 'var(--gold)' : 'var(--mute)'}" opacity="${below ? 0.95 : 0.45}"/>`;
      });
      // Cut line
      const cx = sc.x(cut);
      out += `<line x1="${cx}" x2="${cx}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" stroke="var(--gold)" stroke-width="2.5"/>`;
      out += `<text x="${cx}" y="${sc.pad.t - 4}" text-anchor="middle" fill="var(--gold)" font-weight="700">Q(${qPct}%) = ${signed(cut, 2)}%</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const cut = qAt(qPct);
      const countBelow = pts.filter((v) => v <= cut).length;
      host.querySelector('#vqo').textContent = `${qPct}th percentile`;
      host.querySelector('#mQ').textContent = `${signed(cut, 2)}%`;
      host.querySelector('#mBelow').textContent = `${countBelow} / ${pts.length}`;
      host.querySelector('#mIqr').textContent = `${(qAt(75) - qAt(25)).toFixed(2)}%`;
      plot.draw();
    };

    host.querySelector('#vq').oninput = (e) => {
      qPct = +e.target.value;
      sync();
      onExplore();
    };
    sync();
    return () => plot.destroy();
  },

  // 1.5 Skewness and Kurtosis: bend a curve against dashed Normal
  '1.5': (host, onExplore) => {
    let skew = -0.8;
    let kurt = 2.0;

    // Smooth skew-t-like visual density with normalized area
    const evalShape = (x) => {
      const nu = clamp(24 - kurt * 4.2, 2.4, 24);
      const scale = x < 0 ? 1 + Math.max(0, -skew) * 0.45 : 1 + Math.max(0, skew) * 0.45;
      const z = x / scale;
      return (1 + (z * z) / nu) ** (-(nu + 1) / 2);
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Skewed and fat-tailed density compared to a Normal curve"></svg>
      <div class="two">
        ${sliderHTML('vsk', 'Skewness (asymmetry)', 'orange', -1.8, 1.8, 0.2, skew, '−0.8')}
        ${sliderHTML('vku', 'Excess kurtosis (fat tails)', 'pink', 0, 5, 0.5, kurt, '+2.0')}
      </div>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      // Evaluate raw skew-t shape on wide grid, then standardize to exact mean = 0, sd = 1
      const grid = Array.from({ length: 401 }, (_, i) => -10 + (20 * i) / 400);
      const dg = 20 / 400;
      const raw = grid.map(evalShape);
      const area0 = raw.reduce((a, b) => a + b, 0) * dg;
      const p0 = raw.map((v) => v / area0);
      const mean0 = grid.reduce((a, x, i) => a + x * p0[i], 0) * dg;
      const var0 = grid.reduce((a, x, i) => a + (x - mean0) ** 2 * p0[i], 0) * dg;
      const sd0 = Math.sqrt(Math.max(1e-6, var0));

      const xs = Array.from({ length: 161 }, (_, i) => -5 + (10 * i) / 160);
      const pts = xs.map((z) => {
        const u = mean0 + z * sd0;
        return [z, (evalShape(u) / area0) * sd0];
      });
      const normPts = xs.map((x) => [x, pdf(x, 0, 1)]);

      const yMax = Math.max(0.52, ...pts.map((p) => p[1]) ) * 1.08;
      const sc = scales(W, H, [-5, 5], [0, yMax]);
      let out = gridX(sc, [-4, -2, 0, 2, 4], H, (v) => `${signed(v, 0)}σ`);
      out += `<path d="${areaPath(pts, sc, 0)}" fill="var(--pink)" opacity="0.16"/>`;
      out += `<path d="${polyline(normPts, sc)}" class="ghostc"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--pink)" stroke-width="3" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 12}" fill="var(--mute)">--- Normal (same μ=0, σ=1)</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vsko').textContent = signed(skew, 1);
      host.querySelector('#vkuo').textContent = `+${kurt.toFixed(1)}`;
      host.querySelector('#vnote').innerHTML =
        skew < -0.4
          ? '<b>Negative skew:</b> the left tail stretches out — typical of stock indices and short-volatility strategies.'
          : skew > 0.4
          ? '<b>Positive skew:</b> rare upside windfalls stretch the right tail — typical of long options or venture bets.'
          : '<b>Symmetric shape:</b> increase kurtosis to pack more shock probability into both extreme tails.';
      plot.draw();
    };

    host.querySelector('#vsk').oninput = (e) => { skew = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vku').oninput = (e) => { kurt = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 2.1 What Is Probability?: long-run frequency convergence simulator
  '2.1': (host, onExplore) => {
    let trueP = 0.55;
    let history = [];
    let hits = 0;

    const addTrials = (n) => {
      for (let i = 0; i < n; i++) {
        if (Math.random() < trueP) hits++;
        const total = history.length + 1;
        history.push(hits / total);
      }
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Running empirical frequency converging to true probability"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Trials (n)</span><strong id="mN">0</strong></div>
        <div class="viz-metric"><span>Observed frequency</span><strong id="mObs" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>True probability p</span><strong id="mTrue" class="t-teal">55%</strong></div>
      </div>
      <div class="row">
        <button class="chip" data-add="10">+10 flips</button>
        <button class="chip" data-add="100">+100 flips</button>
        <button class="btn" data-add="1000">+1,000 flips</button>
        <button class="ghost" id="vreset">Reset</button>
      </div>
      ${sliderHTML('vp', 'True probability p', 'teal', 15, 85, 5, 55, '55%')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const maxX = Math.max(20, history.length);
      const sc = scales(W, H, [1, maxX], [0, 1]);
      let out = gridY(sc, [0, 0.25, 0.5, 0.75, 1], W, (v) => `${Math.round(v * 100)}%`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(trueP)}" y2="${sc.y(trueP)}" stroke="var(--teal)" stroke-width="2" stroke-dasharray="5 5"/>`;

      if (history.length > 1) {
        const step = Math.max(1, Math.floor(history.length / 260));
        const pts = [];
        for (let i = 0; i < history.length; i += step) pts.push([i + 1, history[i]]);
        pts.push([history.length, history[history.length - 1]]);
        out += `<path d="${polyline(pts, sc)}" stroke="var(--gold)" stroke-width="2.5" fill="none"/>`;
      }
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vpo').textContent = `${Math.round(trueP * 100)}%`;
      host.querySelector('#mN').textContent = history.length.toLocaleString('en');
      host.querySelector('#mObs').textContent = history.length ? pct(history[history.length - 1], 1) : '—';
      host.querySelector('#mTrue').textContent = `${Math.round(trueP * 100)}%`;
      plot.draw();
    };

    host.querySelectorAll('[data-add]').forEach((b) => {
      b.onclick = () => {
        addTrials(+b.dataset.add);
        pop(4);
        sync();
        onExplore();
      };
    });
    host.querySelector('#vreset').onclick = () => { history = []; hits = 0; sync(); };
    host.querySelector('#vp').oninput = (e) => { trueP = +e.target.value / 100; history = []; hits = 0; addTrials(25); sync(); onExplore(); };

    addTrials(25);
    sync();
    return () => plot.destroy();
  },

  // 2.2 Random Variables: stacking sum of two dice into PMF
  '2.2': (host, onExplore) => {
    const counts = Array(13).fill(0);
    let total = 0;
    let lastRoll = '—';
    const theo = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map((w) => w / 36);

    const roll = (n) => {
      for (let i = 0; i < n; i++) {
        const d1 = 1 + ((Math.random() * 6) | 0);
        const d2 = 1 + ((Math.random() * 6) | 0);
        counts[d1 + d2]++;
        total++;
        lastRoll = `${d1} + ${d2} = ${d1 + d2}`;
      }
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Empirical vs theoretical distribution of two dice sum"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Total Rolls</span><strong id="mTot">0</strong></div>
        <div class="viz-metric"><span>Last Outcome</span><strong id="mLast" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Empirical Mean</span><strong id="mMean" class="t-teal">—</strong></div>
      </div>
      <div class="row">
        <button class="chip" data-r="1">Roll 1×</button>
        <button class="chip" data-r="25">Roll 25×</button>
        <button class="btn" data-r="250">Roll 250×</button>
        <button class="ghost" id="vreset">Clear</button>
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const sc = scales(W, H, [1.3, 12.7], [0, 0.24]);
      let out = gridY(sc, [0, 0.08, 0.16, 0.24], W, (v) => `${Math.round(v * 100)}%`);
      const bw = (sc.x(3) - sc.x(2)) * 0.68;

      for (let s = 2; s <= 12; s++) {
        const emp = total ? counts[s] / total : 0;
        const cx = sc.x(s);
        const y0 = sc.y(0);
        const yE = sc.y(emp);
        out += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${yE.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, y0 - yE).toFixed(1)}" rx="2" fill="var(--blue)" opacity="0.8"/>`;
        out += `<line x1="${(cx - bw / 2).toFixed(1)}" x2="${(cx + bw / 2).toFixed(1)}" y1="${sc.y(theo[s]).toFixed(1)}" y2="${sc.y(theo[s]).toFixed(1)}" stroke="var(--gold)" stroke-width="3"/>`;
        out += `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle">${s}</text>`;
      }
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--gold)">— Theoretical PMF</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      let sum = 0;
      for (let s = 2; s <= 12; s++) sum += s * counts[s];
      host.querySelector('#mTot').textContent = total.toLocaleString('en');
      host.querySelector('#mLast').textContent = lastRoll;
      host.querySelector('#mMean').textContent = total ? (sum / total).toFixed(2) : '—';
      plot.draw();
    };

    host.querySelectorAll('[data-r]').forEach((b) => {
      b.onclick = () => { roll(+b.dataset.r); pop(3); sync(); onExplore(); };
    });
    host.querySelector('#vreset').onclick = () => { counts.fill(0); total = 0; lastRoll = '—'; sync(); };
    roll(36);
    sync();
    return () => plot.destroy();
  },

  // 2.3 PDF and CDF: synchronized dual plot linking area under PDF to height on CDF
  '2.3': (host, onExplore) => {
    let a = -1.0;
    let b = 1.2;

    host.innerHTML = `
      <svg id="vsvg" class="plot" role="img" aria-label="Synchronized PDF and CDF charts"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>F(a) = P(X ≤ a)</span><strong id="mFa">—</strong></div>
        <div class="viz-metric"><span>F(b) = P(X ≤ b)</span><strong id="mFb">—</strong></div>
        <div class="viz-metric"><span>Area = F(b) − F(a)</span><strong id="mArea" class="t-gold">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('va', 'Lower bound a', 'teal', -3.5, 2.5, 0.1, a, '−1.0')}
        ${sliderHTML('vb', 'Upper bound b', 'orange', -2.5, 3.5, 0.1, b, '+1.2')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const mid = H * 0.5;
      const xs = Array.from({ length: 121 }, (_, i) => -4 + (8 * i) / 120);
      const scTop = scales(W, mid, [-4, 4], [0, 0.46], { l: 44, r: 18, t: 16, b: 18 });
      const scBot = {
        ...scales(W, H - mid, [-4, 4], [0, 1.05], { l: 44, r: 18, t: 16, b: 28 }),
      };
      const yBot = (v) => mid + scBot.y(v);
      const scB = { ...scBot, y: yBot };

      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const pdfPts = xs.map((x) => [x, pdf(x)]);
      const pdfSub = xs.filter((x) => x >= lo && x <= hi).map((x) => [x, pdf(x)]);
      const cdfPts = xs.map((x) => [x, cdf(x)]);

      let out = `<text x="${scTop.pad.l + 8}" y="${scTop.pad.t + 8}" fill="var(--mute)">PDF f(x) — shaded area</text>`;
      if (pdfSub.length > 1) out += `<path d="${areaPath(pdfSub, scTop, 0)}" fill="var(--gold)" opacity="0.3"/>`;
      out += `<path d="${polyline(pdfPts, scTop)}" class="curve"/>`;
      out += `<line x1="${scTop.pad.l}" x2="${W - scTop.pad.r}" y1="${scTop.y(0)}" y2="${scTop.y(0)}" class="axis"/>`;

      out += `<text x="${scB.pad.l + 8}" y="${mid + 18}" fill="var(--mute)">CDF F(x) — vertical jump</text>`;
      out += `<path d="${polyline(cdfPts, scB)}" stroke="var(--teal)" stroke-width="2.6" fill="none"/>`;
      out += `<line x1="${scB.pad.l}" x2="${W - scB.pad.r}" y1="${yBot(0)}" y2="${yBot(0)}" class="axis"/>`;

      // Vertical guides + jump bracket
      const xLo = scTop.x(lo);
      const xHi = scTop.x(hi);
      out += `<line x1="${xLo}" x2="${xLo}" y1="${scTop.pad.t}" y2="${yBot(0)}" stroke="var(--teal)" stroke-width="1.5" stroke-dasharray="3 4"/>`;
      out += `<line x1="${xHi}" x2="${xHi}" y1="${scTop.pad.t}" y2="${yBot(0)}" stroke="var(--orange)" stroke-width="1.5" stroke-dasharray="3 4"/>`;
      out += `<line x1="${xHi + 6}" x2="${xHi + 6}" y1="${yBot(cdf(lo))}" y2="${yBot(cdf(hi))}" stroke="var(--gold)" stroke-width="4"/>`;
      out += `<circle cx="${xLo}" cy="${yBot(cdf(lo))}" r="4.5" fill="var(--teal)"/>`;
      out += `<circle cx="${xHi}" cy="${yBot(cdf(hi))}" r="4.5" fill="var(--orange)"/>`;
      return out;
    });

    const sync = () => {
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      host.querySelector('#vao').textContent = signed(a, 1);
      host.querySelector('#vbo').textContent = signed(b, 1);
      host.querySelector('#mFa').textContent = pct(cdf(lo), 1);
      host.querySelector('#mFb').textContent = pct(cdf(hi), 1);
      host.querySelector('#mArea').textContent = pct(cdf(hi) - cdf(lo), 1);
      plot.draw();
    };

    host.querySelector('#va').oninput = (e) => { a = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vb').oninput = (e) => { b = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 2.4 Expected Value: interactive slot / payoff machine
  '2.4': (host, onExplore) => {
    let winProb = 0.15;
    let jackpot = 60;
    const cost = 10;
    let spins = 0;
    let cumProfit = 0;
    let curve = [0];

    const runSpins = (n) => {
      for (let i = 0; i < n; i++) {
        const won = Math.random() < winProb;
        cumProfit += won ? jackpot - cost : -cost;
        spins++;
        curve.push(cumProfit / spins);
      }
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Average profit per spin converging toward expected value"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Theoretical E[X]</span><strong id="mEx" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>Realized Avg / Spin</span><strong id="mAvg">—</strong></div>
        <div class="viz-metric"><span>Spins / Net Bankroll</span><strong id="mBank">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vprob', 'Win probability p', 'teal', 5, 45, 1, 15, '15%')}
        ${sliderHTML('vpay', 'Jackpot payout ($10 ticket)', 'gold', 20, 120, 5, 60, '$60')}
      </div>
      <div class="row">
        <button class="chip" data-s="1">Spin 1×</button>
        <button class="chip" data-s="50">Spin 50×</button>
        <button class="btn" data-s="500">Spin 500×</button>
        <button class="ghost" id="vreset">Reset</button>
      </div>
      <p id="vnote" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const ex = winProb * jackpot - cost;
      const allY = [...curve, ex, 0];
      const yMin = Math.min(-12, Math.min(...allY) - 4);
      const yMax = Math.max(12, Math.max(...allY) + 4);
      const sc = scales(W, H, [0, Math.max(20, curve.length - 1)], [yMin, yMax]);
      let out = gridY(sc, [Math.round(yMin), 0, Math.round(yMax)], W, (v) => `${v >= 0 ? '+$' : '-$'}${Math.abs(v)}`);
      out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${sc.y(ex)}" y2="${sc.y(ex)}" stroke="var(--gold)" stroke-width="2" stroke-dasharray="5 5"/>`;

      if (curve.length > 1) {
        const step = Math.max(1, Math.floor(curve.length / 240));
        const pts = [];
        for (let i = 1; i < curve.length; i += step) pts.push([i, curve[i]]);
        pts.push([curve.length - 1, curve[curve.length - 1]]);
        out += `<path d="${polyline(pts, sc)}" stroke="${ex >= 0 ? 'var(--teal)' : 'var(--coral)'}" stroke-width="2.5" fill="none"/>`;
      }
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--gold)">--- Theoretical E[X] = ${ex >= 0 ? '+$' : '−$'}${Math.abs(ex).toFixed(2)}</text>`;
      return out + axes(sc, W, H, { zeroY: true });
    });

    const sync = () => {
      const ex = winProb * jackpot - cost;
      host.querySelector('#vprobo').textContent = `${Math.round(winProb * 100)}%`;
      host.querySelector('#vpayo').textContent = `$${jackpot}`;
      host.querySelector('#mEx').textContent = `${ex >= 0 ? '+$' : '−$'}${Math.abs(ex).toFixed(2)}`;
      host.querySelector('#mAvg').textContent = spins ? `${cumProfit >= 0 ? '+$' : '−$'}${Math.abs(cumProfit / spins).toFixed(2)}` : '—';
      host.querySelector('#mBank').textContent = `${spins} · ${cumProfit >= 0 ? '+$' : '−$'}${Math.abs(Math.round(cumProfit))}`;
      host.querySelector('#vnote').innerHTML =
        ex > 0.05
          ? `<b>Player has the edge (+$${ex.toFixed(2)}/spin).</b> Keep spinning and you reliably take money from the house.`
          : ex < -0.05
          ? `<b>House has the edge (−$${Math.abs(ex).toFixed(2)}/spin).</b> You may get lucky early, but volume pulls you into the red.`
          : '<b>Fair game ($0.00/spin).</b> Neither side has a mathematical edge.';
      plot.draw();
    };

    const reset = () => { spins = 0; cumProfit = 0; curve = [0]; };
    host.querySelectorAll('[data-s]').forEach((b) => {
      b.onclick = () => { runSpins(+b.dataset.s); pop(4); sync(); onExplore(); };
    });
    host.querySelector('#vreset').onclick = () => { reset(); sync(); };
    host.querySelector('#vprob').oninput = (e) => { winProb = +e.target.value / 100; reset(); runSpins(30); sync(); onExplore(); };
    host.querySelector('#vpay').oninput = (e) => { jackpot = +e.target.value; reset(); runSpins(30); sync(); onExplore(); };

    runSpins(30);
    sync();
    return () => plot.destroy();
  },

  // 2.5 Conditional Probability: 400-person Bayes population grid
  '2.5': (host, onExplore) => {
    let baseRate = 0.05;
    let fpRate = 0.15;
    let filtered = false;
    const sensitivity = 0.9;
    const N = 400;

    host.innerHTML = `
      <div id="bgrid" class="bayes-grid" aria-label="400 population tiles colored by true positive, false positive, false negative, and true negative"></div>
      <div class="viz-metrics">
        <div class="viz-metric"><span>True Positives (Teal)</span><strong id="mTp" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>False Alarms (Orange)</span><strong id="mFp" class="t-orange">—</strong></div>
        <div class="viz-metric"><span>P(Real | Signal)</span><strong id="mPost" class="t-gold">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vbase', 'Base rate P(A)', 'teal', 2, 40, 1, 5, '5%')}
        ${sliderHTML('vfp', 'False alarm rate P(B | not A)', 'orange', 2, 35, 1, 15, '15%')}
      </div>
      <div class="row">
        <button id="vfilt" class="btn" type="button">Filter to positive signals only</button>
      </div>`;

    const gridEl = host.querySelector('#bgrid');
    gridEl.innerHTML = '<i></i>'.repeat(N);
    const cells = [...gridEl.children];

    const sync = () => {
      const reals = Math.round(N * baseRate);
      const tp = Math.round(reals * sensitivity);
      const fn = reals - tp;
      const fp = Math.round((N - reals) * fpRate);
      const post = tp / Math.max(1, tp + fp);

      cells.forEach((cell, i) => {
        let cls = '';
        if (i < tp) cls = 'tp';
        else if (i < tp + fn) cls = 'fn' + (filtered ? ' dim' : '');
        else if (i < tp + fn + fp) cls = 'fp';
        else cls = filtered ? 'dim' : '';
        cell.className = cls;
      });

      host.querySelector('#vbaseo').textContent = `${Math.round(baseRate * 100)}%`;
      host.querySelector('#vfpo').textContent = `${Math.round(fpRate * 100)}%`;
      host.querySelector('#mTp').textContent = String(tp);
      host.querySelector('#mFp').textContent = String(fp);
      host.querySelector('#mPost').textContent = pct(post, 1);
      host.querySelector('#vfilt').textContent = filtered ? 'Show full population (400)' : 'Filter to positive signals only';
    };

    host.querySelector('#vbase').oninput = (e) => { baseRate = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vfp').oninput = (e) => { fpRate = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vfilt').onclick = () => { filtered = !filtered; pop(5); sync(); onExplore(); };
    sync();
  },

  // 3.1 Uniform and Bernoulli
  '3.1': (host, onExplore) => {
    let mode = 'bernoulli';
    let p = 0.65;
    let width = 4;

    host.innerHTML = `
      <div class="seg" role="group" aria-label="Distribution choice">
        <button data-m="bernoulli" aria-pressed="true">Bernoulli(p)</button>
        <button data-m="uniform">Uniform(0, b)</button>
      </div>
      <svg id="vsvg" class="plot low" role="img" aria-label="Bernoulli or Uniform distribution"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Mean (μ)</span><strong id="mMu" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Variance (σ²)</span><strong id="mVar" class="t-orange">—</strong></div>
        <div class="viz-metric"><span>Std Dev (σ)</span><strong id="mSd" class="t-gold">—</strong></div>
      </div>
      <div id="ctrlA">${sliderHTML('vp', 'Success probability p', 'gold', 5, 95, 5, 65, '0.65')}</div>
      <div id="ctrlB" hidden>${sliderHTML('vw', 'Upper bound b', 'teal', 1, 8, 0.5, 4, '4.0')}</div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      if (mode === 'bernoulli') {
        const sc = scales(W, H, [-0.6, 1.6], [0, 1.1]);
        let out = gridY(sc, [0, 0.5, 1], W, (v) => `${Math.round(v * 100)}%`);
        const bw = 54;
        [
          [0, 1 - p, 'var(--coral)', '0 (Fail)'],
          [1, p, 'var(--gold)', '1 (Win)'],
        ].forEach(([val, prob, col, lbl]) => {
          const cx = sc.x(val);
          const yTop = sc.y(prob);
          out += `<rect x="${cx - bw / 2}" y="${yTop}" width="${bw}" height="${sc.y(0) - yTop}" rx="3" fill="${col}"/>`;
          out += `<text x="${cx}" y="${H - 10}" text-anchor="middle">${lbl}</text>`;
          out += `<text x="${cx}" y="${yTop - 6}" text-anchor="middle" fill="var(--ink)">${pct(prob, 0)}</text>`;
        });
        return out + axes(sc, W, H);
      }
      const height = 1 / width;
      const sc = scales(W, H, [-0.5, 8.5], [0, 1.15]);
      let out = gridX(sc, [0, 2, 4, 6, 8], H);
      out += gridY(sc, [0, 0.5, 1], W, (v) => v.toFixed(1));
      out += `<rect x="${sc.x(0)}" y="${sc.y(height)}" width="${sc.x(width) - sc.x(0)}" height="${sc.y(0) - sc.y(height)}" fill="var(--teal)" opacity="0.28" stroke="var(--teal)" stroke-width="2.5"/>`;
      out += `<text x="${sc.x(width / 2)}" y="${sc.y(height) - 8}" text-anchor="middle" fill="var(--teal)">height = ${(height).toFixed(2)}, area = 1.00</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#ctrlA').hidden = mode !== 'bernoulli';
      host.querySelector('#ctrlB').hidden = mode !== 'uniform';
      if (mode === 'bernoulli') {
        const v = p * (1 - p);
        host.querySelector('#vpo').textContent = p.toFixed(2);
        host.querySelector('#mMu').textContent = p.toFixed(2);
        host.querySelector('#mVar').textContent = v.toFixed(3);
        host.querySelector('#mSd').textContent = Math.sqrt(v).toFixed(3);
      } else {
        const v = (width * width) / 12;
        host.querySelector('#vwo').textContent = width.toFixed(1);
        host.querySelector('#mMu').textContent = (width / 2).toFixed(2);
        host.querySelector('#mVar').textContent = v.toFixed(3);
        host.querySelector('#mSd').textContent = Math.sqrt(v).toFixed(3);
      }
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
    host.querySelector('#vp').oninput = (e) => { p = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vw').oninput = (e) => { width = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 3.2 Binomial: convergence to Normal as n grows
  '3.2': (host, onExplore) => {
    let n = 16;
    let p = 0.5;

    const binomPmf = (N, P) => {
      const probs = [Math.pow(1 - P, N)];
      for (let k = 0; k < N; k++) {
        probs.push((probs[k] * (N - k) * P) / ((k + 1) * (1 - P)));
      }
      return probs;
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Binomial bar chart with Normal overlay"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Mean (np)</span><strong id="mMu" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Std Dev √(np(1−p))</span><strong id="mSd" class="t-orange">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vn', 'Number of trials n', 'gold', 3, 50, 1, n, 'n = 16')}
        ${sliderHTML('vp', 'Success probability p', 'teal', 10, 90, 5, 50, 'p = 0.50')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const probs = binomPmf(n, p);
      const mu = n * p;
      const sd = Math.sqrt(n * p * (1 - p));
      const maxP = Math.max(...probs, pdf(mu, mu, sd)) * 1.15;
      const sc = scales(W, H, [-0.6, n + 0.6], [0, maxP]);
      const step = Math.max(1, Math.round(n / 6));
      const ticks = [];
      for (let k = 0; k <= n; k += step) ticks.push(k);
      let out = gridX(sc, ticks, H);

      const bw = Math.max(2, ((W - sc.pad.l - sc.pad.r) / (n + 1.5)) * 0.72);
      probs.forEach((pr, k) => {
        const yTop = sc.y(pr);
        out += `<rect x="${(sc.x(k) - bw / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, sc.y(0) - yTop).toFixed(1)}" rx="1.5" fill="var(--gold)" opacity="0.82"/>`;
      });

      const normPts = Array.from({ length: 121 }, (_, i) => {
        const x = (n * i) / 120;
        return [x, pdf(x, mu, sd)];
      });
      out += `<path d="${polyline(normPts, sc)}" class="ghostc"/>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      host.querySelector('#vno').textContent = `n = ${n}`;
      host.querySelector('#vpo').textContent = `p = ${p.toFixed(2)}`;
      host.querySelector('#mMu').textContent = (n * p).toFixed(1);
      host.querySelector('#mSd').textContent = Math.sqrt(n * p * (1 - p)).toFixed(2);
      plot.draw();
    };

    host.querySelector('#vn').oninput = (e) => { n = +e.target.value; sync(); onExplore(); };
    host.querySelector('#vp').oninput = (e) => { p = +e.target.value / 100; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 3.4 Log-Normal: multiplicative compounding vs Normal
  '3.4': (host, onExplore) => {
    let sigma = 0.25;
    let years = 5;
    const mu = 0.08;

    const logNormPdf = (s, m, v) => {
      if (s <= 0) return 0;
      const z = (Math.log(s) - m) / v;
      return Math.exp(-0.5 * z * z) / (s * v * Math.sqrt(2 * Math.PI));
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Log-Normal terminal wealth distribution for $100 invested"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Median Wealth</span><strong id="mMed" class="t-teal">—</strong></div>
        <div class="viz-metric"><span>Mean Wealth</span><strong id="mMean" class="t-gold">—</strong></div>
        <div class="viz-metric"><span>P(Loss &lt; $100)</span><strong id="mLoss" class="t-coral">—</strong></div>
      </div>
      <div class="two">
        ${sliderHTML('vsig', 'Annual volatility σ', 'orange', 10, 50, 2, 25, '25%')}
        ${sliderHTML('vyr', 'Horizon (years)', 'gold', 1, 15, 1, 5, '5 yrs')}
      </div>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const m = (mu - 0.5 * sigma * sigma) * years;
      const v = sigma * Math.sqrt(years);
      const meanW = 100 * Math.exp(mu * years);
      const medW = 100 * Math.exp(m);
      const xMax = Math.max(260, meanW * 2.1);

      const pts = Array.from({ length: 140 }, (_, i) => {
        const w = 1 + ((xMax - 1) * i) / 139;
        return [w, logNormPdf(w / 100, m, v)];
      });
      const yMax = Math.max(...pts.map((p) => p[1])) * 1.15;
      const sc = scales(W, H, [0, xMax], [0, yMax]);

      let out = gridX(sc, [0, Math.round(xMax / 3), Math.round((2 * xMax) / 3), Math.round(xMax)], H, (v) => `$${v}`);
      out += `<path d="${areaPath(pts, sc, 0)}" fill="var(--gold)" opacity="0.22"/>`;
      out += `<path d="${polyline(pts, sc)}" stroke="var(--gold)" stroke-width="2.8" fill="none"/>`;
      // Median & Mean markers
      out += `<line x1="${sc.x(medW)}" x2="${sc.x(medW)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--teal)" stroke-width="2"/>`;
      out += `<line x1="${sc.x(meanW)}" x2="${sc.x(meanW)}" y1="${sc.pad.t}" y2="${sc.y(0)}" stroke="var(--orange)" stroke-width="2" stroke-dasharray="4 4"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--teal)">— Median ($${Math.round(medW)})</text>`;
      out += `<text x="${sc.pad.l + 148}" y="${sc.pad.t + 10}" fill="var(--orange)">--- Mean ($${Math.round(meanW)})</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const m = (mu - 0.5 * sigma * sigma) * years;
      const v = sigma * Math.sqrt(years);
      host.querySelector('#vsigo').textContent = `${Math.round(sigma * 100)}%`;
      host.querySelector('#vyro').textContent = `${years} yr${years > 1 ? 's' : ''}`;
      host.querySelector('#mMed').textContent = `$${Math.round(100 * Math.exp(m))}`;
      host.querySelector('#mMean').textContent = `$${Math.round(100 * Math.exp(mu * years))}`;
      host.querySelector('#mLoss').textContent = pct(cdf(0, m, v), 1);
      plot.draw();
    };

    host.querySelector('#vsig').oninput = (e) => { sigma = +e.target.value / 100; sync(); onExplore(); };
    host.querySelector('#vyr').oninput = (e) => { years = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 3.5 Student's t and Fat Tails: ν slider + crash multiplier
  '3.5': (host, onExplore) => {
    let nu = 4;

    const logGamma = (z) => {
      // Lanczos approximation
      const g = 7;
      const p = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
      if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
      z -= 1;
      let x = p[0];
      for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
      const t = z + g + 0.5;
      return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
    };

    const tPdf = (x, df) => {
      const c = Math.exp(logGamma((df + 1) / 2) - logGamma(df / 2)) / Math.sqrt(df * Math.PI);
      return c * (1 + (x * x) / df) ** (-(df + 1) / 2);
    };

    // Accurate tail integral P(T <= -k) = integral_{k}^{inf} tPdf(x, df) dx via x = k + u/(1-u)
    const tTail = (k, df) => {
      const steps = 200;
      const du = 1 / steps;
      let sum = 0;
      for (let i = 0; i < steps; i++) {
        const u = (i + 0.5) * du;
        const om = 1 - u;
        const x = k + u / om;
        sum += tPdf(x, df) / (om * om);
      }
      return sum * du;
    };

    host.innerHTML = `
      <svg id="vsvg" class="plot low" role="img" aria-label="Student t curve vs Normal curve highlighting heavy tails"></svg>
      <div class="viz-metrics">
        <div class="viz-metric"><span>Normal P(X ≤ −4σ)</span><strong class="t-teal">0.003%</strong></div>
        <div class="viz-metric"><span>Student’s t P(X ≤ −4σ)</span><strong id="mTail" class="t-pink">—</strong></div>
        <div class="viz-metric"><span>Crash Multiplier</span><strong id="mMult" class="t-gold">—</strong></div>
      </div>
      ${sliderHTML('vnu', 'Degrees of freedom ν (lower = fatter tails)', 'pink', 2, 30, 1, nu, 'ν = 4')}`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const xs = Array.from({ length: 161 }, (_, i) => -6 + (12 * i) / 160);
      const tPts = xs.map((x) => [x, tPdf(x, nu)]);
      const nPts = xs.map((x) => [x, pdf(x)]);
      const leftTail = xs.filter((x) => x <= -3).map((x) => [x, tPdf(x, nu)]);
      const sc = scales(W, H, [-6, 6], [0, 0.44]);

      let out = gridX(sc, [-6, -4, -2, 0, 2, 4, 6], H, (v) => `${signed(v, 0)}σ`);
      out += `<path d="${areaPath(leftTail, sc, 0)}" fill="var(--pink)" opacity="0.45"/>`;
      out += `<path d="${polyline(nPts, sc)}" class="ghostc"/>`;
      out += `<path d="${polyline(tPts, sc)}" stroke="var(--pink)" stroke-width="2.8" fill="none"/>`;
      out += `<text x="${sc.pad.l + 10}" y="${sc.pad.t + 10}" fill="var(--pink)">— Student’s t (ν = ${nu})</text>`;
      out += `<text x="${sc.pad.l + 160}" y="${sc.pad.t + 10}" fill="var(--mute)">--- Normal</text>`;
      return out + axes(sc, W, H);
    });

    const sync = () => {
      const pT = tTail(4, nu);
      const pN = cdf(-4);
      const mult = pT / pN;
      host.querySelector('#vnuo').textContent = `ν = ${nu}`;
      host.querySelector('#mTail').textContent = `${(pT * 100).toFixed(2)}%`;
      host.querySelector('#mMult').textContent = `${mult >= 10 ? Math.round(mult) : mult.toFixed(1)}× more likely`;
      plot.draw();
    };

    host.querySelector('#vnu').oninput = (e) => { nu = +e.target.value; sync(); onExplore(); };
    sync();
    return () => plot.destroy();
  },

  // 3.6 Distribution Zoo: match mystery samples to distribution families
  '3.6': (host, onExplore) => {
    const cases = [
      {
        clue: '10-year compounded stock prices starting at $100 — strictly above zero with a long right tail.',
        ans: 'Log-Normal',
        bars: [1, 8, 22, 30, 26, 19, 13, 9, 6, 4, 3, 2, 1, 1],
      },
      {
        clue: 'Number of winning trades out of 20 independent bets, each with a 40% win chance.',
        ans: 'Binomial',
        bars: [1, 2, 5, 11, 18, 24, 27, 25, 19, 12, 7, 3, 1, 0],
      },
      {
        clue: 'Daily returns of a stock index including several sudden −5σ crash days.',
        ans: "Student's t",
        bars: [4, 2, 3, 7, 16, 30, 38, 38, 30, 16, 7, 3, 2, 4],
      },
      {
        clue: 'Random arrival times evenly spread across a 60-minute trading window.',
        ans: 'Uniform',
        bars: [18, 20, 19, 21, 17, 20, 19, 21, 18, 20, 19, 20, 18, 21],
      },
    ];
    const choices = ['Uniform', 'Binomial', 'Log-Normal', "Student's t"];
    let idx = 0;
    let score = 0;
    let answered = false;

    host.innerHTML = `
      <div class="row" style="justify-content:space-between">
        <span id="zCase" class="eyebrow">Case 1 / 4</span>
        <span id="zScore" class="mono small">Score: 0 / 4</span>
      </div>
      <p id="zClue" class="goal"></p>
      <svg id="vsvg" class="plot low" role="img" aria-label="Mystery empirical histogram"></svg>
      <div class="seg wrap" id="zBtns">
        ${choices.map((c) => `<button data-c="${c}">${c}</button>`).join('')}
      </div>
      <p id="zVerdict" class="verdict"></p>`;

    const svg = host.querySelector('#vsvg');
    const plot = createPlot(svg, (W, H) => {
      const bars = cases[idx].bars;
      const sc = scales(W, H, [-0.5, bars.length - 0.5], [0, Math.max(...bars) * 1.15]);
      const bw = Math.max(8, ((W - sc.pad.l - sc.pad.r) / bars.length) * 0.76);
      let out = '';
      bars.forEach((v, i) => {
        const yTop = sc.y(v);
        out += `<rect x="${(sc.x(i) - bw / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${sc.y(0) - yTop}" rx="2" fill="var(--teal)" opacity="0.82"/>`;
      });
      return out + axes(sc, W, H);
    });

    const loadCase = () => {
      answered = false;
      host.querySelector('#zCase').textContent = `Case ${idx + 1} / ${cases.length}`;
      host.querySelector('#zClue').textContent = cases[idx].clue;
      host.querySelector('#zVerdict').textContent = 'Pick the distribution family that best fits this shape and story.';
      host.querySelectorAll('#zBtns button').forEach((b) => {
        b.disabled = false;
        b.setAttribute('aria-pressed', 'false');
      });
      plot.draw();
    };

    host.querySelectorAll('#zBtns button').forEach((b) => {
      b.onclick = () => {
        if (answered) return;
        const ok = b.dataset.c === cases[idx].ans;
        if (ok) {
          answered = true;
          score++;
          pop(6);
          host.querySelector('#zScore').textContent = `Score: ${score} / ${cases.length}`;
          b.setAttribute('aria-pressed', 'true');
          host.querySelector('#zVerdict').innerHTML =
            idx < cases.length - 1
              ? `<b>Match!</b> That is ${cases[idx].ans}. <button class="chip" id="zNext">Next case →</button>`
              : `<b>Match!</b> You matched all ${cases.length} mystery distributions. <button class="chip" id="zNext">Play again</button>`;
          host.querySelector('#zNext').onclick = () => {
            if (idx < cases.length - 1) idx++;
            else { idx = 0; score = 0; host.querySelector('#zScore').textContent = `Score: 0 / ${cases.length}`; }
            loadCase();
          };
          onExplore();
        } else {
          b.disabled = true;
          host.querySelector('#zVerdict').innerHTML = `<b>Not ${b.dataset.c}.</b> Check the bounds, symmetry, and tails of the bars and try again.`;
        }
      };
    });

    loadCase();
    return () => plot.destroy();
  },
};
