// Subtle audio feedback, confetti celebration, toast notifications, and counters.
import { store } from './store.js';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const css = (name, el = document.documentElement) =>
  getComputedStyle(el).getPropertyValue(name).trim();

let audioCtx = null;
const SCALE_SEMITONES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export function pop(step = 0, duration = 0.09) {
  if (!store.state.sound) return;
  try {
    audioCtx ||= new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = 'triangle';
    const idx = Math.abs(Math.round(step)) % SCALE_SEMITONES.length;
    osc.frequency.value = 330 * 2 ** (SCALE_SEMITONES[idx] / 12);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Web Audio unavailable or blocked before gesture.
  }
}

export const fanfare = () =>
  [0, 2, 3, 5].forEach((note, i) => setTimeout(() => pop(note, 0.26), i * 90));

let particles = [];
let animating = false;

export function confetti(el, count = 84) {
  fanfare();
  if (calm()) return;

  const canvas = document.getElementById('fx');
  if (!canvas) return;

  const rect = el?.getBoundingClientRect();
  const originX = rect ? rect.left + rect.width / 2 : innerWidth / 2;
  const originY = rect
    ? Math.min(innerHeight - 60, Math.max(80, rect.top + rect.height / 2))
    : innerHeight / 3;

  const colors = ['--teal', '--orange', '--pink', '--gold', '--violet', '--lime'].map((v) => css(v));
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 10.5;
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6.5,
      w: 6 + Math.random() * 6,
      r: Math.random() * 6,
      spin: Math.random() * 0.28 - 0.14,
      color: colors[i % colors.length],
      life: 1,
    });
  }

  if (animating) return;
  animating = true;

  const ctx = canvas.getContext('2d');
  let last = performance.now();

  function step(now) {
    const k = Math.min(3, (now - last) / 16.7 || 1);
    last = now;

    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 24);

    for (const p of particles) {
      p.vy += 0.36 * k;
      p.vx *= 0.985;
      p.x += p.vx * k;
      p.y += p.vy * k;
      p.r += p.spin * k;
      p.life -= 0.0095 * k;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.globalAlpha = Math.min(1, p.life * 3);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2);
      ctx.restore();
    }

    if (particles.length) {
      requestAnimationFrame(step);
    } else {
      animating = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(step);
}

let toastTimer = null;
export function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2700);
}

export function reward(key, points, el, message) {
  const first = store.award(key, points);
  confetti(el, first ? 90 : 36);
  toast(first ? `${message} +${points} XP` : message);
  return first;
}

export function countTo(el, target, format, ms = 560) {
  if (!el) return;
  cancelAnimationFrame(el._raf);
  const startVal = el._v ?? 0;
  el._v = target;

  if (calm() || startVal === target) {
    el.textContent = format(target);
    return;
  }

  const t0 = performance.now();
  function tick(now) {
    const progress = Math.min(1, Math.max(0, (now - t0) / ms));
    const eased = 1 - (1 - progress) ** 3;
    el.textContent = format(startVal + (target - startVal) * eased);
    if (progress < 1) el._raf = requestAnimationFrame(tick);
  }
  el._raf = requestAnimationFrame(tick);
}
