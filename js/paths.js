// One-shot Markov stochastic path fan (discrete-time Geometric Brownian Motion).
// Multiple trajectories originate from S0 = 100; each step transitions randomly
// based only on the current state, animates once from left to right, then rests.
import { randn } from './math.js';
import { calm, css, pop } from './fx.js';

const PATH_COUNT = 22;
const STEPS = 48; // 48 steps over 1 year
const DRIFT = 0.08; // 8% annual drift
const S0 = 100;

export function markovPaths(canvas, volInput, volOutput, rerunBtn) {
  const ctx = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let raf = 0;
  let alive = true;
  let paths = [];
  let progress = 1; // 0..1 one-shot draw progress

  const getVol = () => Number(volInput.value) / 100;

  function generate() {
    const sigma = getVol();
    const dt = 1 / STEPS;
    const sqrtDt = Math.sqrt(dt);
    const driftStep = (DRIFT - 0.5 * sigma * sigma) * dt;

    if (volOutput) volOutput.textContent = `σ = ${Math.round(sigma * 100)}%`;

    paths = Array.from({ length: PATH_COUNT }, () => {
      const pts = [S0];
      let val = S0;
      for (let t = 1; t <= STEPS; t++) {
        val = val * Math.exp(driftStep + sigma * sqrtDt * randn());
        pts.push(val);
      }
      return pts;
    });
  }

  function paint() {
    if (!W || !H || !paths.length) return;

    const ink = css('--ink');
    const mute = css('--mute');
    const edge = css('--edge');
    const gold = css('--gold');
    const teal = css('--teal');
    const coral = css('--coral');
    const bg = css('--card');

    ctx.clearRect(0, 0, W, H);

    const pad = { l: 44, r: 22, t: 20, b: 30 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;

    const yMin = 50;
    const yMax = 175;
    const xAt = (step) => pad.l + (step / STEPS) * plotW;
    const yAt = (val) => pad.t + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

    // Subtle horizontal grid & Y-axis ticks
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const level of [60, 80, 100, 120, 140, 160]) {
      const y = yAt(level);
      ctx.strokeStyle = level === 100 ? mute : edge;
      ctx.globalAlpha = level === 100 ? 0.35 : 0.7;
      ctx.lineWidth = 1;
      ctx.setLineDash(level === 100 ? [4, 4] : []);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(W - pad.r, y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = mute;
      ctx.fillText(String(level), pad.l - 8, y);
    }
    ctx.setLineDash([]);

    // X-axis baseline & labels
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.l, H - pad.b);
    ctx.lineTo(W - pad.r, H - pad.b);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = mute;
    [
      [0, 't = 0'],
      [16, '4m'],
      [32, '8m'],
      [48, '1y'],
    ].forEach(([s, label]) => {
      ctx.fillText(label, xAt(s), H - pad.b + 8);
    });

    // Theoretical ±1σ envelope (expanding with √t)
    const sigma = getVol();
    const maxStepFloat = progress * STEPS;
    const drawSteps = Math.max(1, Math.floor(maxStepFloat));

    ctx.strokeStyle = mute;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    for (const sign of [1, -1]) {
      ctx.beginPath();
      for (let t = 0; t <= drawSteps; t++) {
        const tau = t / STEPS;
        const val = S0 * Math.exp((DRIFT - 0.5 * sigma * sigma) * tau + sign * sigma * Math.sqrt(tau));
        const px = xAt(t);
        const py = Math.max(pad.t, Math.min(H - pad.b, yAt(val)));
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Individual Markov paths
    const frac = maxStepFloat - drawSteps;
    paths.forEach((pts, idx) => {
      const endVal = pts[STEPS];
      const isUp = endVal >= S0;
      const isFeatured = idx === 0 || idx === 1;

      ctx.strokeStyle = isFeatured ? (isUp ? teal : coral) : isUp ? teal : coral;
      ctx.globalAlpha = isFeatured ? 0.82 : 0.26;
      ctx.lineWidth = isFeatured ? 1.9 : 1.2;

      ctx.beginPath();
      for (let t = 0; t <= drawSteps; t++) {
        const px = xAt(t);
        const py = Math.max(pad.t, Math.min(H - pad.b, yAt(pts[t])));
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      if (drawSteps < STEPS && frac > 0) {
        const interp = pts[drawSteps] + (pts[drawSteps + 1] - pts[drawSteps]) * frac;
        ctx.lineTo(xAt(maxStepFloat), Math.max(pad.t, Math.min(H - pad.b, yAt(interp))));
      }
      ctx.stroke();

      // Terminal dot once finished
      if (progress >= 0.999) {
        const ty = Math.max(pad.t + 3, Math.min(H - pad.b - 3, yAt(endVal)));
        ctx.globalAlpha = isFeatured ? 0.95 : 0.55;
        ctx.fillStyle = isUp ? teal : coral;
        ctx.beginPath();
        ctx.arc(xAt(STEPS), ty, isFeatured ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Expected mean path E[S_t] = S0 * exp(mu * t) in signature warm yellow
    ctx.globalAlpha = 1;
    ctx.strokeStyle = gold;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let t = 0; t <= drawSteps; t++) {
      const val = S0 * Math.exp(DRIFT * (t / STEPS));
      const px = xAt(t);
      const py = yAt(val);
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    if (drawSteps < STEPS && frac > 0) {
      const val = S0 * Math.exp(DRIFT * (maxStepFloat / STEPS));
      ctx.lineTo(xAt(maxStepFloat), yAt(val));
    }
    ctx.stroke();

    // Origin marker S0 = 100
    const ox = xAt(0);
    const oy = yAt(S0);
    ctx.fillStyle = gold;
    ctx.strokeStyle = bg;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ox, oy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Subtle legend in top-left of plot
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = gold;
    ctx.fillText('— E[Sₜ] drift', pad.l + 10, pad.t + 2);
    ctx.fillStyle = mute;
    ctx.fillText('--- ±1σ cone', pad.l + 114, pad.t + 2);
  }

  function runOnce() {
    cancelAnimationFrame(raf);
    generate();

    if (calm()) {
      progress = 1;
      paint();
      return;
    }

    progress = 0;
    const duration = 1050;
    const start = performance.now();

    function frame(now) {
      if (!alive) return;
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic for a crisp scientific reveal that settles cleanly
      progress = 1 - (1 - t) ** 3;
      paint();
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        progress = 1;
        paint();
      }
    }

    raf = requestAnimationFrame(frame);
  }

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const modeObs = new MutationObserver(paint);
  modeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

  const onVolChange = () => {
    pop(3, 0.08);
    runOnce();
  };

  const onRerun = () => {
    pop(5, 0.1);
    runOnce();
  };

  volInput.addEventListener('change', onVolChange);
  volInput.addEventListener('input', () => {
    if (volOutput) volOutput.textContent = `σ = ${volInput.value}%`;
  });
  canvas.addEventListener('click', onRerun);
  rerunBtn?.addEventListener('click', onRerun);

  resize();
  runOnce();

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    modeObs.disconnect();
    volInput.removeEventListener('change', onVolChange);
    canvas.removeEventListener('click', onRerun);
    rerunBtn?.removeEventListener('click', onRerun);
  };
}
