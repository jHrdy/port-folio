// Home and Course Map views (all 50 lessons + Portfolio Lab are live and playable).
import { modules, all, glyph, route } from './data.js';
import { store } from './store.js';
import { markovPaths } from './paths.js';

const isDone = (x) => store.has('done:' + x.route);
const featuredLesson = all.find((x) => x.deepDive);

const footerHTML = () => `
  <footer class="site-foot">
    <div class="in">
      <span><b>Port-folio</b> — Interactive quantitative finance &amp; portfolio optimization</span>
      <span class="row">
        <a href="#lesson-1-1">Lesson 1.1</a>
        <a href="#normal-distribution">Lesson 3.3</a>
        <a href="#portfolio-lab">Portfolio Lab</a>
        <a href="#map">Course map</a>
      </span>
    </div>
  </footer>`;

export function mapHTML() {
  return `<div class="mods">${modules
    .map(
      (mod, m) => `
    <section class="mod c-${mod.color}">
      <div class="modhead">
        <div class="modhead-top">
          <span class="eyebrow">Module ${String(m + 1).padStart(2, '0')}</span>
          <svg viewBox="0 0 120 60" aria-hidden="true">${glyph[m]}</svg>
        </div>
        <h3>${mod.name}</h3>
        <p>${mod.line}</p>
      </div>
      <ol>
        ${mod.lessons
          .map((x, l) => {
            const it = all.find((a) => a.m === m && a.l === l);
            const done = isDone(it);
            const cls = `${it.deepDive ? 'flagship' : ''}${done ? ' done' : ''}`;
            const tag = done ? '<em>Done</em>' : it.deepDive ? '<em>7-Stage</em>' : '';
            return `<li><a href="#${route(m, l)}" class="${cls.trim()}"><span>${it.id}</span><b>${x[0]}</b>${tag}</a></li>`;
          })
          .join('')}
      </ol>
    </section>`
    )
    .join('')}</div>`;
}

export function home(main) {
  const labDone = store.has('done:portfolio-lab');
  const lessonDone = isDone(featuredLesson);
  const completedCount = all.filter(isDone).length;

  main.innerHTML = `
    <section class="hero">
      <div class="in">
        <div class="say">
          <span class="eyebrow">Interactive Quantitative Finance · 50 Lessons</span>
          <h1>Portfolio maths you can <em>play with</em></h1>
          <p>Go from your first histogram to your own optimized portfolio. Every single lesson pairs clear theory with an interactive mathematical model you can drag, bend, and test.</p>
          <p class="row">
            <a class="btn" href="#lesson-1-1">Start Lesson 1.1</a>
            <a class="btn line" href="#portfolio-lab">Open Portfolio Lab</a>
          </p>
        </div>

        <figure class="hero-figure" style="margin:0">
          <div class="hero-fig-head">
            <span class="hero-fig-title">Fig. 01 · Markov Price Paths (S₀ = 100, μ = 8%)</span>
            <button id="rerunPaths" class="chip" type="button">Simulate</button>
          </div>
          <canvas id="board" role="img" aria-label="One-shot Markov simulation of 22 asset price paths branching from 100 over one year"></canvas>
          <div class="hero-fig-controls">
            <label class="sl gold" for="vol">
              <span>Annual volatility</span>
              <output id="volOut">σ = 20%</output>
              <input type="range" id="vol" min="8" max="40" step="2" value="20" aria-describedby="pathnote">
            </label>
            <p id="pathnote" class="hero-fig-caption">Each step depends only on the current price. Adjust σ or click the chart to draw a fresh set of paths.</p>
          </div>
        </figure>
      </div>
    </section>

    <section class="band">
      <div class="in">
        <span class="eyebrow t-gold">Featured Deep Dives</span>
        <h2>Jump straight into the flagship labs</h2>
        <p class="lead">All 50 lessons below are live and interactive. If you want to test the full-length experiences first, start with the 7-stage Normal Distribution lesson or the Portfolio Lab.</p>
        <div class="featured-grid">
          <article class="featured-card c-pink">
            <div style="display:grid;gap:10px">
              <div class="row">
                <span class="badge badge--live">7-Stage Deep Dive</span>
                <span class="small mono">Lesson 3.3 · ~10 min</span>
              </div>
              <h3>The Normal Distribution</h3>
              <p>Predict a 1,000-day return histogram, drag μ and σ handles directly on the curve, dissect the density formula, inspect Black Monday, and solve 3 challenges.</p>
            </div>
            <div class="row">
              <a class="btn" href="#${featuredLesson.route}">${lessonDone ? 'Replay Lesson 3.3' : 'Start Lesson 3.3'}</a>
            </div>
          </article>

          <article class="featured-card c-gold">
            <div style="display:grid;gap:10px">
              <div class="row">
                <span class="badge badge--live">Capstone Sandbox</span>
                <span class="small mono">Portfolio Lab</span>
              </div>
              <h3>Efficient Frontier &amp; Crisis Stress Test</h3>
              <p>Allocate across 5 asset classes, compare Minimum Variance, Max Sharpe, and Risk Parity on the frontier, and run your mix through 2008, 2020, and 2022.</p>
            </div>
            <div class="row">
              <a class="btn" href="#portfolio-lab">${labDone ? 'Reopen Portfolio Lab' : 'Launch Portfolio Lab'}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="band">
      <div class="in path">
        <span class="eyebrow">How the course builds</span>
        <h2>Three steps to a portfolio</h2>
        <ol class="steps">
          <li class="c-pink"><svg viewBox="0 0 120 60" aria-hidden="true">${glyph[2]}</svg><h3>Understand chance</h3><p>Modules 1 to 5. Distributions, samples, and correlation, learned by hand.</p></li>
          <li class="c-teal"><svg viewBox="0 0 120 60" aria-hidden="true">${glyph[5]}</svg><h3>Model the market</h3><p>Modules 6 to 8. Turn prices into random variables and measure what can go wrong.</p></li>
          <li class="c-gold"><svg viewBox="0 0 120 60" aria-hidden="true">${glyph[8]}</svg><h3>Build the portfolio</h3><p>Module 9 and the Portfolio Lab. Mix assets, find the frontier, and survive a crisis.</p></li>
        </ol>
      </div>
    </section>

    <section class="band">
      <div class="in">
        <span class="eyebrow">Complete Curriculum · ${completedCount} / ${all.length} Completed</span>
        <h2>All 50 interactive lessons</h2>
        <p class="lead">Open any topic across all 9 modules for its interactive visualization, mathematical formulation, portfolio takeaways, and concept check.</p>
        ${mapHTML()}
      </div>
    </section>
    ${footerHTML()}`;

  return markovPaths(
    main.querySelector('#board'),
    main.querySelector('#vol'),
    main.querySelector('#volOut'),
    main.querySelector('#rerunPaths')
  );
}

export function map(main) {
  const draw = () => {
    const labDone = store.has('done:portfolio-lab');
    const completedCount = all.filter(isDone).length;
    main.innerHTML = `
      <section class="band">
        <div class="in">
          <span class="eyebrow t-gold">Curriculum Overview</span>
          <h1>Course map</h1>
          <p class="lead">9 modules, all 50 interactive lessons, and the Portfolio Lab. Progress: <b class="mono">${completedCount} / ${all.length}</b> lessons · <b class="mono">${store.xp()} XP</b>.</p>
          ${mapHTML()}

          <section class="lab c-gold">
            <div>
              <span class="badge badge--live">${labDone ? 'Completed' : 'Capstone Sandbox'}</span>
              <h2 style="margin-top:10px">Portfolio Lab</h2>
              <p>Pick asset weights, compare optimization methods on the efficient frontier, and send your portfolio through three historical market crises.</p>
              <p class="row">
                <a class="btn" href="#portfolio-lab">Open Portfolio Lab</a>
              </p>
            </div>
            <svg viewBox="0 0 120 60" aria-hidden="true">${glyph[8]}</svg>
          </section>

          <p class="small">
            <button id="reset" class="ghost">Reset my progress</button>
          </p>
        </div>
      </section>
      ${footerHTML()}`;

    let armed = false;
    const btn = main.querySelector('#reset');
    btn.onclick = () => {
      if (!armed) {
        armed = true;
        btn.textContent = 'Tap again to erase your XP';
        return;
      }
      store.reset();
      draw();
    };
  };

  draw();
}
