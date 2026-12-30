// Client-side progress & preferences store (persisted in localStorage).
const STORAGE_KEY = 'port-folio';

const formatDay = (date = new Date()) =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

let state = {
  got: {},
  meta: {},
  mode: 'dark',
  sound: false,
  last: '',
  streak: 0,
};

try {
  const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  state = {
    ...state,
    ...parsed,
    got: parsed.got && typeof parsed.got === 'object' ? parsed.got : {},
    meta: parsed.meta && typeof parsed.meta === 'object' ? parsed.meta : {},
  };
} catch {
  // Ignore malformed storage or private browsing restrictions.
}

const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (e.g. quota exceeded or restricted mode).
  }
}

function notify() {
  persist();
  listeners.forEach((fn) => fn(state));
}

// Update daily streak on visit and persist immediately.
const today = formatDay();
if (state.last !== today) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  state.streak = state.last === formatDay(yesterday) ? state.streak + 1 : 1;
  state.last = today;
  persist();
}

export const store = {
  get state() {
    return state;
  },

  xp() {
    return Object.values(state.got).reduce((sum, pts) => sum + pts, 0);
  },

  has(key) {
    return key in state.got;
  },

  // Each reward key is paid once; returns true on first earn.
  award(key, points) {
    if (key in state.got) return false;
    state.got[key] = points;
    notify();
    return true;
  },

  getMeta(key, fallback = null) {
    return key in state.meta ? state.meta[key] : fallback;
  },

  setMeta(key, value) {
    state.meta[key] = value;
    persist();
  },

  set(key, value) {
    state[key] = value;
    notify();
  },

  reset() {
    state.got = {};
    state.meta = {};
    notify();
  },

  on(fn) {
    listeners.add(fn);
    fn(state);
    return () => listeners.delete(fn);
  },
};
