// Lightweight SVG visualization helpers for consistent scientific editorial charts.

export function createPlot(svg, renderFn) {
  let destroyed = false;

  const draw = () => {
    if (destroyed) return;
    const W = svg.clientWidth;
    const H = svg.clientHeight;
    if (!W || !H) return;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = renderFn(W, H);
  };

  const ro = new ResizeObserver(draw);
  ro.observe(svg);

  const modeObs = new MutationObserver(draw);
  modeObs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode'],
  });

  draw();

  return {
    draw,
    destroy() {
      destroyed = true;
      ro.disconnect();
      modeObs.disconnect();
    },
  };
}

export function scales(W, H, xDomain, yDomain, pad = { l: 44, r: 18, t: 18, b: 32 }) {
  const [x0, x1] = xDomain;
  const [y0, y1] = yDomain;
  const pw = Math.max(1, W - pad.l - pad.r);
  const ph = Math.max(1, H - pad.t - pad.b);
  const x = (v) => pad.l + ((v - x0) / (x1 - x0 || 1)) * pw;
  const y = (v) => H - pad.b - ((v - y0) / (y1 - y0 || 1)) * ph;
  const invX = (px) => x0 + ((px - pad.l) / pw) * (x1 - x0);
  return { x, y, invX, pad, pw, ph };
}

export function gridX(sc, ticks, H, fmt = (v) => String(v)) {
  let out = '';
  for (const v of ticks) {
    const px = sc.x(v);
    out += `<line x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" class="grid"/>`;
    out += `<text x="${px.toFixed(1)}" y="${H - 10}" text-anchor="middle">${fmt(v)}</text>`;
  }
  return out;
}

export function gridY(sc, ticks, W, fmt = (v) => String(v)) {
  let out = '';
  for (const v of ticks) {
    const py = sc.y(v);
    out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${py.toFixed(1)}" y2="${py.toFixed(1)}" class="grid"/>`;
    out += `<text x="${sc.pad.l - 8}" y="${(py + 4).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`;
  }
  return out;
}

export function axes(sc, W, H, { zeroY = false, zeroX = false } = {}) {
  let out = `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${H - sc.pad.b}" y2="${H - sc.pad.b}" class="axis"/>`;
  out += `<line x1="${sc.pad.l}" x2="${sc.pad.l}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" class="axis"/>`;
  if (zeroY) {
    const py = sc.y(0);
    out += `<line x1="${sc.pad.l}" x2="${W - sc.pad.r}" y1="${py.toFixed(1)}" y2="${py.toFixed(1)}" stroke="var(--edge-strong)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
  }
  if (zeroX) {
    const px = sc.x(0);
    out += `<line x1="${px.toFixed(1)}" x2="${px.toFixed(1)}" y1="${sc.pad.t}" y2="${H - sc.pad.b}" stroke="var(--edge-strong)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
  }
  return out;
}

export function axisLabels(W, H, sc, xLabel = '', yLabel = '') {
  let out = '';
  if (xLabel) {
    const cx = (sc.pad.l + W - sc.pad.r) / 2;
    out += `<text x="${cx.toFixed(1)}" y="${H - 2}" text-anchor="middle" style="font-size:10px;fill:var(--mute);opacity:0.85">${xLabel}</text>`;
  }
  if (yLabel) {
    const cy = (sc.pad.t + H - sc.pad.b) / 2;
    out += `<text x="11" y="${cy.toFixed(1)}" text-anchor="middle" transform="rotate(-90 11 ${cy.toFixed(1)})" style="font-size:10px;fill:var(--mute);opacity:0.85">${yLabel}</text>`;
  }
  return out;
}

export function polyline(points, sc) {
  if (!points.length) return '';
  return points
    .map(([vx, vy], i) => `${i === 0 ? 'M' : 'L'}${sc.x(vx).toFixed(1)} ${sc.y(vy).toFixed(1)}`)
    .join(' ');
}

export function areaPath(points, sc, baselineY = 0) {
  if (!points.length) return '';
  const by = sc.y(baselineY).toFixed(1);
  const firstX = sc.x(points[0][0]).toFixed(1);
  const lastX = sc.x(points[points.length - 1][0]).toFixed(1);
  return `M${firstX} ${by}L${points
    .map(([vx, vy]) => `${sc.x(vx).toFixed(1)} ${sc.y(vy).toFixed(1)}`)
    .join('L')}L${lastX} ${by}Z`;
}

// Deterministic pseudo-random generator for reproducible classroom examples.
export function rng(seed = 1337) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randnSeeded(r) {
  const u1 = Math.max(1e-7, r());
  const u2 = r();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export const sliderHTML = (id, label, cls, min, max, step, val, outText = '') => `
  <label class="sl ${cls}" for="${id}">
    <span>${label}</span>
    <output id="${id}o">${outText}</output>
    <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
  </label>`;
