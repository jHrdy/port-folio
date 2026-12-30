// Reusable Distribution Lab: an interactive SVG bell curve with draggable μ and σ handles.
import { pdf, clamp, snap } from './math.js';

export const X = [-8, 8];
export const MU = [-3, 3];
export const SD = [0.5, 3];

export function bell(svg, state, opt = {}) {
  const [xMin, xMax] = opt.x || X;
  const yMax = opt.yMax || 0.88;
  const pad = { l: 16, r: 16, t: 26, b: 34 };

  let W = 0;
  let H = 0;

  const x = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * (W - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / yMax) * (H - pad.t - pad.b);
  const inv = (px) => xMin + ((px - pad.l) / (W - pad.l - pad.r)) * (xMax - xMin);

  const curvePoints = (mu, sd, from = xMin, to = xMax) => {
    const steps = 160;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const v = from + ((to - from) * i) / steps;
      pts.push(`${x(v).toFixed(1)} ${y(pdf(v, mu, sd)).toFixed(1)}`);
    }
    return pts;
  };

  const line = (mu, sd) => 'M' + curvePoints(mu, sd).join('L');

  const area = (mu, sd, from, to) => {
    const a = clamp(from, xMin, xMax);
    const b = clamp(to, xMin, xMax);
    if (a >= b) return '';
    return `M${x(a)} ${y(0)}L${curvePoints(mu, sd, a, b).join('L')}L${x(b)} ${y(0)}Z`;
  };

  const api = {
    x,
    y,
    line,
    area,
    get W() {
      return W;
    },
    get H() {
      return H;
    },
    draw,
    destroy,
  };

  function draw() {
    W = svg.clientWidth;
    H = svg.clientHeight;
    if (!W || !H) return;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const { mu, sd } = state;
    const step =
      typeof opt.step === 'function' ? opt.step(W) : opt.step || (W < 480 ? 4 : 2);

    let markup = '';
    for (let v = Math.ceil(xMin / step) * step; v <= xMax; v += step) {
      const label = `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%`;
      markup += `<line x1="${x(v)}" x2="${x(v)}" y1="${pad.t}" y2="${y(0)}" class="grid"/>`;
      markup += `<text x="${x(v)}" y="${H - 10}" text-anchor="middle">${label}</text>`;
    }

    markup += opt.under?.(api) || '';
    if (opt.fill !== false) {
      markup += `<path d="${area(mu, sd, xMin, xMax)}" class="fill"/>`;
    }
    markup += opt.mid?.(api) || '';
    markup += `<path d="${line(mu, sd)}" class="curve"/>`;
    markup += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" class="axis"/>`;

    if (opt.drag) {
      const hx = x(mu);
      const hy = y(pdf(mu, mu, sd));
      const sx = x(mu + sd);
      const sy = y(pdf(mu + sd, mu, sd));

      markup += `<line x1="${hx}" x2="${hx}" y1="${hy}" y2="${y(0)}" class="muL"/>`;
      markup += `<line x1="${hx}" x2="${sx}" y1="${sy}" y2="${sy}" class="sdL"/>`;
      markup += `<circle cx="${sx}" cy="${sy}" r="13" class="h sd"/><text x="${sx}" y="${sy + 5}" text-anchor="middle" class="hl">σ</text>`;
      if (!opt.lockMu) {
        markup += `<circle cx="${hx}" cy="${hy}" r="13" class="h mu"/><text x="${hx}" y="${hy + 5}" text-anchor="middle" class="hl">μ</text>`;
      }
    }

    svg.innerHTML = markup + (opt.over?.(api) || '');
  }

  const ro = new ResizeObserver(draw);
  ro.observe(svg);

  let held = null;
  const pointerPos = (e) => {
    const r = svg.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const nearestHandle = (px, py) => {
    const { mu, sd } = state;
    const candidates = [['sd', x(mu + sd), y(pdf(mu + sd, mu, sd))]];
    if (!opt.lockMu) candidates.push(['mu', x(mu), y(pdf(mu, mu, sd))]);
    const [key, dist] = candidates
      .map(([k, cx, cy]) => [k, Math.hypot(px - cx, py - cy)])
      .sort((a, b) => a[1] - b[1])[0];
    return dist < 40 ? key : null;
  };

  const onDown = (e) => {
    held = nearestHandle(...pointerPos(e));
    if (!held) return;
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('held');
    e.preventDefault();
  };

  const onMove = (e) => {
    const [px, py] = pointerPos(e);
    if (!held) {
      svg.style.cursor = nearestHandle(px, py) ? 'grab' : '';
      return;
    }
    const val = inv(px);
    if (held === 'mu') {
      state.mu = snap(clamp(val, ...MU));
    } else {
      state.sd = snap(clamp(val - state.mu, ...SD));
    }
    opt.change?.();
  };

  const onUp = () => {
    if (!held) return;
    held = null;
    svg.classList.remove('held');
    opt.release?.();
  };

  if (opt.drag) {
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
  }

  function destroy() {
    ro.disconnect();
    if (opt.drag) {
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
    }
  }

  draw();
  return api;
}
