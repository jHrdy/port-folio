// Interactive Capstone: Portfolio Lab — Efficient Frontier & Crisis Stress Tester.
import { portfolioStats, solveMinVar, solveMaxSharpe, solveRiskParity, pct, signed, clamp } from './math.js';
import { store } from './store.js';
import { pop, reward, confetti, toast } from './fx.js';

const RF = 0.03;

const ASSETS = [
  { id: 'eq', name: 'US Equities', code: 'EQ', ret: 0.095, vol: 0.16, color: '--blue', cls: 'blue' },
  { id: 'tech', name: 'Tech Growth', code: 'TECH', ret: 0.132, vol: 0.25, color: '--pink', cls: '' },
  { id: 'bond', name: 'Gov Bonds', code: 'BOND', ret: 0.038, vol: 0.06, color: '--teal', cls: 'teal' },
  { id: 'gold', name: 'Gold', code: 'GOLD', ret: 0.058, vol: 0.14, color: '--gold', cls: 'gold' },
  { id: 'em', name: 'Emerging Mkts', code: 'EM', ret: 0.106, vol: 0.21, color: '--violet', cls: 'violet' },
];

// Symmetric 5x5 correlation matrix: [EQ, TECH, BOND, GOLD, EM]
const CORR = [
  [1.0, 0.82, -0.18, 0.06, 0.72],
  [0.82, 1.0, -0.12, 0.02, 0.64],
  [-0.18, -0.12, 1.0, 0.22, -0.1],
  [0.06, 0.02, 0.22, 1.0, 0.14],
  [0.72, 0.64, -0.1, 0.14, 1.0],
];

// Historical crisis monthly return paths (10 steps) for each asset class.
const CRISES = [
  {
    id: '2008',
    name: '2008 Financial Crisis',
    subtitle: 'Credit freeze: equities collapse while government bonds act as a safe haven.',
    months: ['M0', 'M2', 'M4', 'M6', 'M8', 'M10', 'M12', 'M14', 'M16', 'M18'],
    // Cumulative wealth multipliers per step for [EQ, TECH, BOND, GOLD, EM]
    paths: [
      [1.0, 0.94, 0.88, 0.74, 0.62, 0.52, 0.58, 0.69, 0.77, 0.83],
      [1.0, 0.91, 0.84, 0.69, 0.56, 0.49, 0.59, 0.72, 0.82, 0.91],
      [1.0, 1.02, 1.05, 1.09, 1.14, 1.17, 1.15, 1.16, 1.18, 1.2],
      [1.0, 1.04, 0.98, 0.91, 0.97, 1.05, 1.12, 1.18, 1.24, 1.31],
      [1.0, 0.92, 0.81, 0.62, 0.48, 0.44, 0.55, 0.68, 0.76, 0.82],
    ],
  },
  {
    id: '2020',
    name: '2020 COVID Shock',
    subtitle: 'Fastest 30% drop in history followed by a rapid liquidity-driven rebound.',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    paths: [
      [1.0, 0.92, 0.72, 0.84, 0.88, 0.91, 0.96, 1.03, 1.0, 1.05],
      [1.0, 0.94, 0.78, 0.93, 1.01, 1.09, 1.17, 1.28, 1.22, 1.29],
      [1.0, 1.03, 1.08, 1.09, 1.08, 1.09, 1.1, 1.09, 1.09, 1.08],
      [1.0, 1.01, 0.97, 1.06, 1.1, 1.13, 1.22, 1.23, 1.18, 1.19],
      [1.0, 0.93, 0.74, 0.82, 0.84, 0.9, 0.97, 1.01, 0.99, 1.04],
    ],
  },
  {
    id: '2022',
    name: '2022 Inflation & Rates',
    subtitle: 'Correlations break: stocks and bonds fall together as interest rates surge.',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    paths: [
      [1.0, 0.96, 0.98, 0.9, 0.89, 0.82, 0.88, 0.84, 0.76, 0.81],
      [1.0, 0.93, 0.95, 0.83, 0.8, 0.72, 0.8, 0.75, 0.67, 0.7],
      [1.0, 0.98, 0.94, 0.9, 0.9, 0.88, 0.9, 0.87, 0.83, 0.82],
      [1.0, 1.04, 1.07, 1.05, 1.01, 0.99, 0.97, 0.95, 0.93, 0.96],
      [1.0, 0.95, 0.92, 0.87, 0.86, 0.81, 0.8, 0.79, 0.72, 0.74],
    ],
  },
];

// Deterministic PRNG so the frontier cloud is identical across renders.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Precompute feasible cloud, efficient frontier envelope, and optimal presets.
function buildFrontierData() {
  const rand = mulberry32(42069);
  const cloud = [];

  // Exact analytical / numerical optima for Min Variance, Max Sharpe, and Equal Risk Contribution.
  const minVarWeights = solveMinVar(ASSETS, CORR);
  const maxSharpeWeights = solveMaxSharpe(ASSETS, CORR, RF);
  const riskParityWeights = solveRiskParity(ASSETS, CORR);

  // Include pure assets, exact optima, and 1200 Dirichlet-like random portfolios.
  const candidates = [minVarWeights, maxSharpeWeights, riskParityWeights];
  for (let i = 0; i < ASSETS.length; i++) {
    const w = Array(ASSETS.length).fill(0);
    w[i] = 1;
    candidates.push(w);
  }

  for (let n = 0; n < 1200; n++) {
    const raw = ASSETS.map(() => (-Math.log(Math.max(1e-6, rand()))) ** (n % 3 === 0 ? 1.8 : 1));
    const sum = raw.reduce((a, b) => a + b, 0);
    candidates.push(raw.map((v) => v / sum));
  }

  const minVar = portfolioStats(minVarWeights, ASSETS, CORR, RF);
  for (const w of candidates) {
    cloud.push(portfolioStats(w, ASSETS, CORR, RF));
  }

  // Extract upper efficient frontier envelope across volatility buckets.
  const sorted = [...cloud].sort((a, b) => a.vol - b.vol);
  const frontier = [];
  let bestRet = -Infinity;
  for (const pt of sorted) {
    if (pt.ret > bestRet + 0.0012 && pt.vol >= minVar.vol - 0.001) {
      bestRet = pt.ret;
      frontier.push(pt);
    }
  }

  return {
    cloud: cloud.slice(0, 750),
    frontier,
    presets: {
      classic: [0.6, 0.0, 0.4, 0.0, 0.0],
      equal: [0.2, 0.2, 0.2, 0.2, 0.2],
      minvar: minVarWeights,
      maxsharpe: maxSharpeWeights,
      riskparity: riskParityWeights,
    },
  };
}

const FRONTIER = buildFrontierData();
const BENCHMARK_WEIGHTS = FRONTIER.presets.classic;
const BENCHMARK_STATS = portfolioStats(BENCHMARK_WEIGHTS, ASSETS, CORR, RF);

export function portfolioLab(main) {
  let weights = [...BENCHMARK_WEIGHTS];
  let crisisIdx = 0;
  const crisesSeen = new Set(['2008']);

  main.innerHTML = `
    <section class="plab-hero">
      <div class="in">
        <span class="eyebrow">Capstone Sandbox · Module 9</span>
        <h1>Portfolio Lab</h1>
        <p class="big">Mix five asset classes, map your portfolio onto the efficient frontier, and see how it survives three real market crises.</p>
      </div>
    </section>

    <section class="band">
      <div class="in" style="display:grid;gap:24px">
        <div class="plab-grid">
          <div class="card">
            <div class="row" style="justify-content:space-between">
              <h3>Asset Allocation</h3>
              <span class="small mono">Total: 100%</span>
            </div>

            <div class="alloc-bar" id="allocBar" aria-hidden="true"></div>

            <div class="seg wrap" role="group" aria-label="Optimization presets">
              <button data-preset="classic" aria-pressed="true">60/40 Classic</button>
              <button data-preset="equal">Equal Weight</button>
              <button data-preset="minvar">Min Variance</button>
              <button data-preset="maxsharpe">Max Sharpe</button>
              <button data-preset="riskparity">Risk Parity</button>
            </div>

            <div class="asset-list" id="assetControls">
              ${ASSETS.map(
                (a, i) => `
                <div class="asset-row">
                  <div class="asset-top">
                    <span class="asset-name">
                      <span class="asset-dot" style="background:var(${a.color})"></span>
                      ${a.name}
                    </span>
                    <output class="asset-val" id="wval-${i}">0%</output>
                  </div>
                  <div class="asset-meta">Exp. return ${pct(a.ret, 1)} · Volatility ${pct(a.vol, 0)}</div>
                  <label class="sl ${a.cls}" style="--t:var(${a.color})" for="w-${i}">
                    <span class="sr-only">${a.name} weight</span>
                    <input type="range" id="w-${i}" min="0" max="100" step="1" value="${Math.round(weights[i] * 100)}">
                  </label>
                </div>`
              ).join('')}
            </div>
          </div>

          <div class="card card--lab">
            <div class="row" style="justify-content:space-between">
              <div>
                <h3>Efficient Frontier</h3>
                <p class="small">Annualized expected return vs. volatility (risk-free rate 3.0%)</p>
              </div>
              <span class="badge">Gold dot = Yours</span>
            </div>

            <svg id="frontierSvg" class="plot" role="img" aria-label="Efficient frontier scatter plot showing your portfolio against random portfolios and individual assets"></svg>

            <div class="kpi-grid">
              <div class="kpi">
                <span>Expected Return</span>
                <strong id="kpiRet" class="t-teal">—</strong>
              </div>
              <div class="kpi">
                <span>Volatility (σ)</span>
                <strong id="kpiVol" class="t-orange">—</strong>
              </div>
              <div class="kpi">
                <span>Sharpe Ratio</span>
                <strong id="kpiSharpe" class="t-gold">—</strong>
              </div>
              <div class="kpi">
                <span>95% Annual VaR <small>(Normal)</small></span>
                <strong id="kpiVar" class="t-pink">—</strong>
              </div>
            </div>

            <p id="frontierNote" class="verdict" aria-live="polite"></p>
          </div>
        </div>

        <div class="card card--lab">
          <div class="row" style="justify-content:space-between">
            <div>
              <span class="eyebrow t-orange">Stress Test · Illustrative Historical Regimes</span>
              <h2 style="margin-top:4px">Send your portfolio through a crisis</h2>
            </div>
          </div>

          <div class="seg wrap" role="group" aria-label="Choose a historical crisis">
            ${CRISES.map(
              (c, i) => `<button data-crisis="${i}" aria-pressed="${i === 0}">${c.name}</button>`
            ).join('')}
          </div>

          <p id="crisisSubtitle" class="small"></p>

          <div class="crisis-grid">
            <svg id="crisisSvg" class="plot low" role="img" aria-label="Simulated portfolio value during the selected crisis compared to a 60/40 benchmark"></svg>
            <div class="crisis-stats">
              <div class="crisis-stat">
                <span>Your Max Drawdown</span>
                <strong id="cMaxDd" class="t-pink">—</strong>
              </div>
              <div class="crisis-stat">
                <span>60/40 Max Drawdown</span>
                <strong id="cBenchDd">—</strong>
              </div>
              <div class="crisis-stat">
                <span>$10,000 Ending Value</span>
                <strong id="cEndVal" class="t-gold">—</strong>
              </div>
              <p id="crisisVerdict" class="verdict" style="min-height:0"></p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <footer class="site-foot">
      <div class="in">
        <span><b>Port-folio</b> — Portfolio Lab (illustrative annualized assumptions &amp; crisis stress regimes)</span>
        <span class="row">
          <a href="#normal-distribution">Lesson 3.3</a>
          <a href="#map">Course map</a>
          <a href="#home">Home</a>
        </span>
      </div>
    </footer>`;

  const $ = (id) => main.querySelector('#' + id);
  const $$ = (sel) => [...main.querySelectorAll(sel)];

  const frontierSvg = $('frontierSvg');
  const crisisSvg = $('crisisSvg');

  function checkLabCompletion() {
    if (
      store.has('lab:preset') &&
      store.has('lab:sharpe') &&
      store.has('lab:crisis') &&
      store.award('done:portfolio-lab', 35)
    ) {
      setTimeout(() => {
        confetti(null, 180);
        toast('Portfolio Lab mastered! +35 XP');
      }, 650);
    }
  }

  function updateWeight(changedIdx, newRawPct) {
    const target = clamp(newRawPct / 100, 0, 1);
    const remaining = 1 - target;
    const othersSum = weights.reduce((sum, w, i) => (i === changedIdx ? sum : sum + w), 0);

    const next = weights.map((w, i) => {
      if (i === changedIdx) return target;
      if (othersSum > 1e-6) return (w / othersSum) * remaining;
      return remaining / (ASSETS.length - 1);
    });

    weights = next;
    $$('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    renderAll(true);
  }

  function simulateCrisis(w, crisis) {
    const steps = crisis.months.length;
    const curve = [];
    for (let t = 0; t < steps; t++) {
      let val = 0;
      for (let i = 0; i < ASSETS.length; i++) {
        val += w[i] * crisis.paths[i][t];
      }
      curve.push(val);
    }
    let peak = curve[0];
    let maxDd = 0;
    for (const v of curve) {
      if (v > peak) peak = v;
      const dd = (v - peak) / peak;
      if (dd < maxDd) maxDd = dd;
    }
    return { curve, maxDd, endVal: curve[curve.length - 1] * 10000 };
  }

  function drawFrontier(stats) {
    const W = frontierSvg.clientWidth;
    const H = frontierSvg.clientHeight;
    if (!W || !H) return;

    frontierSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pad = { l: 54, r: 22, t: 22, b: 44 };
    const xMin = 0.04;
    const xMax = 0.27;
    const yMin = 0.025;
    const yMax = 0.145;

    const x = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
    const y = (r) => H - pad.b - ((r - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);

    let out = '';

    // Grid lines
    for (let v = 0.05; v <= 0.251; v += 0.05) {
      out += `<line x1="${x(v)}" x2="${x(v)}" y1="${pad.t}" y2="${H - pad.b}" class="grid"/>`;
      out += `<text x="${x(v)}" y="${H - 22}" text-anchor="middle">${Math.round(v * 100)}%</text>`;
    }
    for (let r = 0.04; r <= 0.141; r += 0.02) {
      out += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(r)}" y2="${y(r)}" class="grid"/>`;
      out += `<text x="${pad.l - 8}" y="${y(r) + 4}" text-anchor="end">${Math.round(r * 100)}%</text>`;
    }

    // Axis titles
    out += `<text x="${(pad.l + W - pad.r) / 2}" y="${H - 4}" text-anchor="middle" style="font-size:10.5px;fill:var(--mute)">Annualized Volatility (σ) →</text>`;
    out += `<text x="13" y="${(pad.t + H - pad.b) / 2}" text-anchor="middle" transform="rotate(-90 13 ${(pad.t + H - pad.b) / 2})" style="font-size:10.5px;fill:var(--mute)">Expected Return (μ) →</text>`;

    // Axes
    out += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${H - pad.b}" y2="${H - pad.b}" class="axis"/>`;
    out += `<line x1="${pad.l}" x2="${pad.l}" y1="${pad.t}" y2="${H - pad.b}" class="axis"/>`;

    // Feasible portfolio cloud
    for (const pt of FRONTIER.cloud) {
      out += `<circle cx="${x(pt.vol).toFixed(1)}" cy="${y(pt.ret).toFixed(1)}" r="2.2" class="ef-cloud"/>`;
    }

    // Efficient frontier curve
    const efPath = FRONTIER.frontier
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${x(pt.vol).toFixed(1)} ${y(pt.ret).toFixed(1)}`)
      .join(' ');
    out += `<path d="${efPath}" class="ef-line"/>`;

    // Individual assets
    for (const a of ASSETS) {
      const cx = x(a.vol);
      const cy = y(a.ret);
      out += `<circle cx="${cx}" cy="${cy}" r="6" fill="var(${a.color})" class="ef-asset"/>`;
      out += `<text x="${cx}" y="${cy - 10}" text-anchor="middle">${a.code}</text>`;
    }

    // 60/40 Benchmark marker
    const bx = x(BENCHMARK_STATS.vol);
    const by = y(BENCHMARK_STATS.ret);
    out += `<circle cx="${bx}" cy="${by}" r="5.5" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="2 2"/>`;
    out += `<text x="${bx + 9}" y="${by + 4}" text-anchor="start">60/40</text>`;

    // User portfolio crosshairs & dot
    const ux = x(stats.vol);
    const uy = y(stats.ret);
    out += `<line x1="${ux}" x2="${ux}" y1="${uy}" y2="${H - pad.b}" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    out += `<line x1="${pad.l}" x2="${ux}" y1="${uy}" y2="${uy}" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    out += `<circle cx="${ux}" cy="${uy}" r="9.5" class="ef-user"/>`;

    frontierSvg.innerHTML = out;
  }

  function drawCrisis() {
    const crisis = CRISES[crisisIdx];
    $('crisisSubtitle').textContent = crisis.subtitle;

    const userSim = simulateCrisis(weights, crisis);
    const benchSim = simulateCrisis(BENCHMARK_WEIGHTS, crisis);

    $('cMaxDd').textContent = pct(userSim.maxDd, 1);
    $('cBenchDd').textContent = pct(benchSim.maxDd, 1);
    $('cEndVal').textContent = `$${Math.round(userSim.endVal).toLocaleString('en')}`;

    const diffDd = (userSim.maxDd - benchSim.maxDd) * 100;
    $('crisisVerdict').innerHTML =
      diffDd > 1.5
        ? `<b>More resilient than 60/40.</b> Your peak-to-trough fall was ${diffDd.toFixed(1)} percentage points shallower.`
        : diffDd < -1.5
        ? `<b>Rougher ride than 60/40.</b> Your drawdown went ${Math.abs(diffDd).toFixed(1)} percentage points deeper.`
        : `<b>Similar stress profile to 60/40.</b> Try shifting bonds or gold to see how crisis drawdowns react.`;

    const W = crisisSvg.clientWidth;
    const H = crisisSvg.clientHeight;
    if (!W || !H) return;

    crisisSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pad = { l: 48, r: 20, t: 20, b: 32 };
    const n = crisis.months.length;
    const allVals = [...userSim.curve, ...benchSim.curve, 1.0];
    const yMin = Math.min(0.45, Math.floor((Math.min(...allVals) - 0.05) * 10) / 10);
    const yMax = Math.max(1.2, Math.ceil((Math.max(...allVals) + 0.05) * 10) / 10);

    const x = (i) => pad.l + (i / (n - 1)) * (W - pad.l - pad.r);
    const y = (v) => H - pad.b - ((v - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);

    let out = '';
    for (let v = 0.5; v <= yMax + 0.01; v += 0.2) {
      if (v < yMin - 0.01) continue;
      out += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/>`;
      out += `<text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">$${Math.round(v * 10)}k</text>`;
    }

    // $10k baseline
    out += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(1)}" y2="${y(1)}" stroke="var(--edge-strong)" stroke-width="1.5" stroke-dasharray="3 5"/>`;

    // X labels
    const step = W < 440 ? 2 : 1;
    for (let i = 0; i < n; i += step) {
      out += `<text x="${x(i)}" y="${H - 10}" text-anchor="middle">${crisis.months[i]}</text>`;
    }

    const toPath = (arr) =>
      arr.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');

    out += `<path d="${toPath(benchSim.curve)}" class="ef-bench"/>`;
    out += `<path d="${toPath(userSim.curve)}" class="ef-crisis"/>`;

    const lastUser = userSim.curve[n - 1];
    out += `<circle cx="${x(n - 1)}" cy="${y(lastUser)}" r="6" class="ef-user"/>`;

    // Legend
    out += `<text x="${pad.l + 10}" y="${pad.t + 8}" fill="var(--gold)" font-weight="700">— Your portfolio</text>`;
    out += `<text x="${pad.l + 148}" y="${pad.t + 8}" fill="var(--mute)">--- 60/40 benchmark</text>`;

    crisisSvg.innerHTML = out;
  }

  function renderAll(fromUser = false) {
    // Sync sliders & allocation bar
    const barHTML = weights
      .map((w, i) => `<i style="width:${(w * 100).toFixed(2)}%;background:var(${ASSETS[i].color})"></i>`)
      .join('');
    $('allocBar').innerHTML = barHTML;

    weights.forEach((w, i) => {
      const pctInt = Math.round(w * 100);
      $(`w-${i}`).value = pctInt;
      $(`wval-${i}`).textContent = `${pctInt}%`;
    });

    const stats = portfolioStats(weights, ASSETS, CORR, RF);
    $('kpiRet').textContent = `${signed(stats.ret * 100, 1)}%`;
    $('kpiVol').textContent = pct(stats.vol, 1);
    $('kpiSharpe').textContent = stats.sharpe.toFixed(2);
    $('kpiVar').textContent = `−${pct(stats.var95, 1)}`;

    const beatsBench = stats.sharpe > BENCHMARK_STATS.sharpe + 0.04;
    $('frontierNote').innerHTML = beatsBench
      ? `<b>Strong efficiency.</b> Your Sharpe ratio (${stats.sharpe.toFixed(2)}) beats the classic 60/40 benchmark (${BENCHMARK_STATS.sharpe.toFixed(2)}).`
      : `Classic 60/40 sits at Sharpe <b>${BENCHMARK_STATS.sharpe.toFixed(2)}</b>. Try mixing low-correlation assets or click <b>Max Sharpe</b> to climb onto the teal frontier.`;

    drawFrontier(stats);
    drawCrisis();

    if (fromUser && beatsBench && !store.has('lab:sharpe')) {
      reward('lab:sharpe', 25, frontierSvg, 'Beat 60/40 Sharpe ratio!');
      checkLabCompletion();
    }
  }

  // Bind weight sliders
  ASSETS.forEach((_, i) => {
    $(`w-${i}`).addEventListener('input', (e) => {
      updateWeight(i, Number(e.target.value));
    });
  });

  // Bind preset buttons
  $$('[data-preset]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.preset;
      weights = [...FRONTIER.presets[key]];
      $$('[data-preset]').forEach((o) => o.setAttribute('aria-pressed', o === btn));
      pop(4, 0.14);
      renderAll(true);
      if (key !== 'classic' && !store.has('lab:preset')) {
        reward('lab:preset', 15, frontierSvg, 'Explored frontier strategies.');
        checkLabCompletion();
      }
    };
  });

  // Bind crisis buttons
  $$('[data-crisis]').forEach((btn) => {
    btn.onclick = () => {
      crisisIdx = Number(btn.dataset.crisis);
      crisesSeen.add(CRISES[crisisIdx].id);
      $$('[data-crisis]').forEach((o) => o.setAttribute('aria-pressed', o === btn));
      pop(crisisIdx * 3 + 2, 0.16);
      drawCrisis();
      if (crisesSeen.size === CRISES.length && !store.has('lab:crisis')) {
        reward('lab:crisis', 25, crisisSvg, 'Survived all 3 market crises.');
        checkLabCompletion();
      }
    };
  });

  const ro = new ResizeObserver(() => {
    const stats = portfolioStats(weights, ASSETS, CORR, RF);
    drawFrontier(stats);
    drawCrisis();
  });
  ro.observe(frontierSvg);
  ro.observe(crisisSvg);

  renderAll(false);

  return () => {
    ro.disconnect();
  };
}
