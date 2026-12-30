// Rich interactive lesson engine for Lessons 1.1–9.8 (except Lesson 3.3 which has its custom 7-stage module).
import { modules, all } from './data.js';
import { store } from './store.js';
import { reward, confetti, toast } from './fx.js';
import { CONTENT_1 } from './content/part1.js';
import { CONTENT_2 } from './content/part2.js';
import { CONTENT_3 } from './content/part3.js';
import { VIZ_1 } from './viz/part1.js';
import { VIZ_2 } from './viz/part2.js';
import { VIZ_3 } from './viz/part3.js';

const CONTENT = { ...CONTENT_1, ...CONTENT_2, ...CONTENT_3 };
const VIZ = { ...VIZ_1, ...VIZ_2, ...VIZ_3 };

export function renderRichLesson(main, x) {
  const mod = modules[x.m];
  const idx = all.indexOf(x);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const data = CONTENT[x.id];
  const mountViz = VIZ[x.id];
  const keyPrefix = `l:${x.id}:`;

  const isLessonDone = () => store.has('done:' + x.route);

  main.innerHTML = `
    <article class="lesson lesson-rich c-${x.color}">
      <header class="hook">
        <div class="syllabus-meta">
          <span class="eyebrow">Module ${String(x.m + 1).padStart(2, '0')} · Lesson ${x.id} · ${mod.name}</span>
          <span id="donePill" class="badge ${isLessonDone() ? 'badge--live' : ''}">${isLessonDone() ? 'Completed' : '~5 min read & play'}</span>
        </div>
        <h1>${x.title}</h1>
        <p class="big">${x.idea}</p>
      </header>

      <section>
        <span class="eyebrow">01 · Core Intuition</span>
        <h2>${data.heading}</h2>
        <div class="prose">
          ${data.intro.map((p) => `<p>${p}</p>`).join('')}
        </div>
      </section>

      <section>
        <span class="eyebrow">02 · Interactive Concept</span>
        <h2>${data.vizTitle}</h2>
        <p>${data.vizLead}</p>
        <div class="card card--lab" id="vizHost"></div>
      </section>

      <section>
        <span class="eyebrow">03 · Mathematical Form</span>
        <div class="formula-box">
          <div class="formula-eq mono">${data.formula}</div>
          <dl class="formula-terms">
            ${data.terms.map(([sym, desc]) => `<div><dt class="mono">${sym}</dt><dd>${desc}</dd></div>`).join('')}
          </dl>
        </div>
      </section>

      <section>
        <span class="eyebrow">04 · Why It Matters for Portfolios</span>
        <h2>Key takeaways</h2>
        <ul class="takeaways">
          ${data.takeaways.map((t) => `<li>${t}</li>`).join('')}
        </ul>
      </section>

      <section id="check">
        <span class="eyebrow">05 · Check Your Understanding</span>
        <h2>Quick concept check</h2>
        <div id="quiz"></div>
      </section>

      <nav class="in hop" aria-label="Neighbouring lessons">
        ${prev ? `<a href="#${prev.route}">← ${prev.id} ${prev.title}</a>` : '<a href="#map">← Course map</a>'}
        ${next ? `<a class="hop-next" href="#${next.route}">${next.id} ${next.title} →</a>` : '<a class="hop-next" href="#portfolio-lab">Launch Portfolio Lab →</a>'}
      </nav>

      <footer class="site-foot">
        <div class="in">
          <span><b>Port-folio</b> — Lesson ${x.id} of ${all.length}</span>
          <span class="row">
            <a href="#map">Course map</a>
            <a href="#normal-distribution">Lesson 3.3</a>
            <a href="#portfolio-lab">Portfolio Lab</a>
          </span>
        </div>
      </footer>
    </article>`;

  const $ = (sel) => main.querySelector(sel);
  const cleanups = [];

  const updateDoneBadge = () => {
    const pill = $('#donePill');
    if (pill && isLessonDone()) {
      pill.textContent = 'Completed';
      pill.classList.add('badge--live');
    }
  };

  const checkCompletion = () => {
    const allSolved = data.quiz.every((_, i) => store.has(`${keyPrefix}q${i}`));
    if (allSolved && store.award('done:' + x.route, 20)) {
      updateDoneBadge();
      setTimeout(() => {
        confetti(null, 120);
        toast(`Lesson ${x.id} complete! +20 XP`);
      }, 450);
    }
  };

  // Mount the bespoke interactive visualization
  const vizHost = $('#vizHost');
  if (mountViz && vizHost) {
    const onExplore = () => {
      if (!store.has(`${keyPrefix}viz`)) {
        reward(`${keyPrefix}viz`, 10, vizHost, 'Concept explored.');
      }
    };
    const cleanup = mountViz(vizHost, onExplore);
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  }

  // Mount interactive 2-question concept check with persisted state
  const quizEl = $('#quiz');
  const savedQuiz = { ...(store.getMeta(`${keyPrefix}quiz`, {}) || {}) };

  quizEl.innerHTML = data.quiz
    .map(
      (q, i) => `
      <fieldset class="card q" data-q="${i}">
        <legend>${q.q}</legend>
        ${q.opts.map((opt, j) => `<button data-a="${j}">${opt}</button>`).join('')}
        <p class="verdict" aria-live="polite"></p>
      </fieldset>`
    )
    .join('');

  main.querySelectorAll('.q').forEach((fieldset, i) => {
    const item = data.quiz[i];
    const buttons = [...fieldset.querySelectorAll('button')];
    const verdict = fieldset.querySelector('.verdict');
    let tries = 0;

    if (savedQuiz[i] || store.has(`${keyPrefix}q${i}`)) {
      buttons[item.ans].classList.add('yes');
      buttons.forEach((b) => (b.disabled = true));
      verdict.innerHTML = `<b>Correct.</b> ${item.why}`;
      return;
    }

    buttons.forEach((btn, j) => {
      btn.onclick = () => {
        if (j !== item.ans) {
          tries++;
          btn.classList.add('no');
          btn.disabled = true;
          verdict.innerHTML = `<b>Not quite.</b> Think about how the visualization behaved and try again.`;
          return;
        }
        btn.classList.add('yes');
        buttons.forEach((b) => (b.disabled = true));
        verdict.innerHTML = `<b>Correct.</b> ${item.why}`;
        savedQuiz[i] = true;
        store.setMeta(`${keyPrefix}quiz`, savedQuiz);
        reward(`${keyPrefix}q${i}`, tries ? 5 : 10, btn, tries ? 'Got it.' : 'Spot on.');
        checkCompletion();
      };
    });
  });

  return () => cleanups.forEach((fn) => fn());
}
