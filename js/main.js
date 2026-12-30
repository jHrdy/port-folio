// Application entry point: hash routing, sidebar, theme/sound toggles, and global stats.
import { modules, all } from './data.js';
import { store } from './store.js';
import { countTo } from './fx.js';
import { home, map } from './home.js';
import { lesson } from './lesson-normal.js';
import { renderRichLesson } from './lesson-engine.js';
import { portfolioLab } from './portfolio-lab.js';

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const main = $('main');
const side = $('side');

let stopCurrentView = null;

function buildSidebar() {
  const labDone = store.has('done:portfolio-lab');
  side.innerHTML =
    `<label for="find">Find a lesson</label>` +
    `<input id="find" type="search" placeholder="Try “expected value” or “VaR”" autocomplete="off">` +
    `<a href="#portfolio-lab" class="side-lab${labDone ? ' is-done' : ''}" data-r="portfolio-lab">` +
    `<span>Portfolio Lab</span><em>${labDone ? 'Done' : 'Lab'}</em></a>` +
    modules
      .map(
        (mod, m) => `
      <details class="c-${mod.color}" data-m="${m}">
        <summary>${m + 1}. ${mod.name}</summary>
        ${all
          .filter((x) => x.m === m)
          .map((x) => {
            const done = store.has('done:' + x.route);
            const badge = done ? '<em>Done</em>' : x.deepDive ? '<em>7-Stage</em>' : '';
            return `<a href="#${x.route}" data-r="${x.route}" class="${done ? 'is-done' : ''}"><span>${x.id}</span>${x.title}${badge}</a>`;
          })
          .join('')}
      </details>`
      )
      .join('');

  $('find').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    side.querySelectorAll('details').forEach((details) => {
      let hits = 0;
      details.querySelectorAll('a').forEach((link) => {
        const match = link.textContent.toLowerCase().includes(q);
        link.hidden = !match;
        if (match) hits++;
      });
      details.hidden = hits === 0;
      if (q) details.open = hits > 0;
    });
  });
}

function refreshSidebarBadges() {
  const labLink = side.querySelector('[data-r="portfolio-lab"]');
  if (labLink) {
    const done = store.has('done:portfolio-lab');
    labLink.classList.toggle('is-done', done);
    const em = labLink.querySelector('em');
    if (em) em.textContent = done ? 'Done' : 'Lab';
  }

  all.forEach((x) => {
    const link = side.querySelector(`a[data-r="${x.route}"]`);
    if (!link) return;
    const done = store.has('done:' + x.route);
    link.classList.toggle('is-done', done);
    let em = link.querySelector('em');
    if (done || x.deepDive) {
      if (!em) {
        em = document.createElement('em');
        link.appendChild(em);
      }
      em.textContent = done ? 'Done' : '7-Stage';
    } else if (em) {
      em.remove();
    }
  });
}

buildSidebar();

const setMenuOpen = (open) => {
  document.body.classList.toggle('open', open);
  $('menu').setAttribute('aria-expanded', String(open));
  $('shade').hidden = !open;
};

$('menu').onclick = () => setMenuOpen(!document.body.classList.contains('open'));
$('shade').onclick = () => setMenuOpen(false);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenuOpen(false);
});

$('mode').onclick = () => {
  store.set('mode', store.state.mode === 'dark' ? 'light' : 'dark');
};

$('sound').onclick = () => {
  store.set('sound', !store.state.sound);
};

store.on((s) => {
  root.dataset.mode = s.mode;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) themeMeta.content = s.mode === 'light' ? '#f8f6f0' : '#141416';

  const isDark = s.mode === 'dark';
  $('mode').textContent = isDark ? 'Dark theme' : 'Light theme';
  $('mode').setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  $('sound').textContent = s.sound ? 'Sound on' : 'Sound off';
  $('sound').setAttribute('aria-pressed', String(s.sound));

  countTo($('xp'), store.xp(), (v) => Math.round(v));
  $('streak').textContent = s.streak;
  refreshSidebarBadges();
});

function navigate(isInitial) {
  const hash = location.hash.slice(1) || 'home';
  const foundLesson = all.find((a) => a.route === hash);
  const isLab = hash === 'portfolio-lab';
  const isKnown = Boolean(foundLesson) || isLab || hash === 'home' || hash === 'map';

  if (!isInitial && !isKnown) return;

  stopCurrentView?.();
  stopCurrentView = null;
  setMenuOpen(false);

  const showSidebar = Boolean(foundLesson) || isLab;
  document.body.classList.toggle('inlesson', showSidebar);

  document.title = foundLesson
    ? `${foundLesson.id} ${foundLesson.title} — Port-folio`
    : isLab
    ? 'Portfolio Lab — Port-folio'
    : hash === 'map'
    ? 'Course map — Port-folio'
    : 'Port-folio — Interactive Portfolio Maths & Optimization';

  document.querySelectorAll('.topnav a[data-nav]').forEach((a) => {
    if (a.dataset.nav === hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  side.querySelectorAll('a[data-r]').forEach((a) => {
    if (a.dataset.r === hash) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  if (foundLesson) {
    side.querySelectorAll('details').forEach((d) => {
      d.open = Number(d.dataset.m) === foundLesson.m;
    });
  }

  if (foundLesson?.deepDive) {
    stopCurrentView = lesson(main, foundLesson);
  } else if (foundLesson) {
    stopCurrentView = renderRichLesson(main, foundLesson);
  } else if (isLab) {
    stopCurrentView = portfolioLab(main);
  } else if (hash === 'map') {
    map(main);
  } else {
    stopCurrentView = home(main);
  }

  scrollTo(0, 0);
  if (!isInitial) main.focus({ preventScroll: true });
}

addEventListener('hashchange', () => navigate(false));
navigate(true);
