// Lesson 3.3: The Normal Distribution — 7 interactive stages.
import { store } from './store.js';
import { pdf, cdf, randn, clamp, pct, signed, overlap } from './math.js';
import { bell, MU, SD } from './plot.js';
import { calm, pop, css, reward, confetti, countTo, toast } from './fx.js';

const STEPS = [
  ['predict', 'Predict'],
  ['drag', 'Drag'],
  ['bands', 'Light up'],
  ['formula', 'Formula'],
  ['weird', 'Rare days'],
  ['challenge', 'Challenge'],
  ['check', 'Quiz'],
];

const K = 'n:';

const slider = (id, label, cls, min, max, step, val) => `
  <label class="sl ${cls}" for="${id}">
    <span>${label}</span>
    <output id="${id}o"></output>
    <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}">
  </label>`;

export function lesson(main, x) {
  const cleanups = [];

  main.innerHTML = `
    <nav class="dots" aria-label="Parts of this lesson">
      ${STEPS.map(([id, title]) => `<button data-to="${id}">${title}</button>`).join('')}
    </nav>

    <article class="lesson c-pink">
      <header class="hook">
        <span class="eyebrow">Lesson ${x.id} · Module 3: Distributions</span>
        <h1>${x.title}</h1>
        <p class="big">A stock usually moves about 1% a day. One morning it falls 3%. Bad luck, or something very unusual?</p>
        <p>By the end of this lesson you can answer that with two numbers and one curve.</p>
      </header>

      <section id="predict">
        <h2>First, take a guess</h2>
        <p>Here are 1,000 trading days of an imaginary stock. The average day is 0% and a typical move is 1%. <b>Drag the bars</b> to draw where you think the days will land.</p>
        <div class="card card--lab">
          <canvas id="guess" role="img" aria-label="Thirteen bars from minus 3 percent to plus 3 percent that you can drag to draw your guess"></canvas>
          <div class="row">
            <span class="hint">Or start from</span>
            <button class="chip" data-shape="flat">Flat</button>
            <button class="chip" data-shape="hill">Hill</button>
            <button class="chip" data-shape="valley">Valley</button>
            <button class="btn" id="rain">Drop 1,000 days</button>
          </div>
          <p id="verdict" class="verdict" aria-live="polite">Your guess stays on the chart, so you can compare.</p>
        </div>
      </section>

      <section id="drag">
        <h2>Two numbers control the whole bell</h2>
        <p>The <b class="t-teal">mean μ</b> says where the middle is. The <b class="t-orange">standard deviation σ</b> says how wide the bell is. <b>Grab the two handles</b> on the curve.</p>
        <div class="card card--lab">
          <svg id="lab" class="plot" role="img" aria-label="Normal curve with draggable mean and standard deviation"></svg>
          <div class="two">
            ${slider('mu', 'Mean μ', 'teal', MU[0], MU[1], 0.05, 0)}
            ${slider('sd', 'Standard deviation σ', 'orange', SD[0], SD[1], 0.05, 1)}
          </div>
          <p id="labsay" class="verdict" aria-live="off"></p>
        </div>
        <p>When the bell gets wider it also gets lower. The area under it is always 100%, because every day has to land somewhere.</p>
      </section>

      <section id="bands">
        <h2>The 68, 95, 99.7 rule</h2>
        <p>For every normal curve, the same share of days falls within one, two, and three standard deviations of the mean. Light the bands up one by one.</p>
        <div class="card card--lab">
          <div class="seg" role="group" aria-label="Choose a band">
            <button data-k="1">±1σ</button>
            <button data-k="2">±2σ</button>
            <button data-k="3">±3σ</button>
          </div>
          <svg id="band" class="plot low" role="img" aria-label="Normal curve with shaded bands"></svg>
          <div class="year">
            <p>
              <strong id="share">0%</strong>
              <span id="shareSay">Pick a band</span>
            </p>
            <div>
              <div id="days" aria-hidden="true">${'<i></i>'.repeat(252)}</div>
              <p class="small" id="daysSay">One trading year has about 252 days. Each square is one day.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="formula">
        <h2>Take the formula apart</h2>
        <p>It looks intimidating at first, but each piece has one job. Point at a piece, or tap its name, and see it on the curve.</p>
        <div class="card card--lab">
          <div class="tex">
            <math display="block">
              <mi data-p="x">f</mi><mo>(</mo><mi data-p="x">x</mi><mo>)</mo><mo>=</mo>
              <mfrac data-p="height"><mn>1</mn><mrow><mi class="t-orange">σ</mi><msqrt><mrow><mn>2</mn><mi>π</mi></mrow></msqrt></mrow></mfrac>
              <msup><mi data-p="fade">e</mi><mrow><mo>−</mo><mfrac><msup data-p="dist"><mrow><mo>(</mo><mi>x</mi><mo>−</mo><mi class="t-teal">μ</mi><mo>)</mo></mrow><mn>2</mn></msup><mrow data-p="width"><mn>2</mn><msup><mi class="t-orange">σ</mi><mn>2</mn></msup></mrow></mfrac></mrow></msup>
            </math>
          </div>
          <div class="seg wrap" role="group" aria-label="Parts of the formula">
            <button data-p="dist">Distance from middle</button>
            <button data-p="width">Width</button>
            <button data-p="fade">Fading</button>
            <button data-p="height">Peak height</button>
            <button data-p="x">Result</button>
          </div>
          <p id="partSay" class="verdict" aria-live="polite"></p>
          <svg id="fx1" class="plot low" role="img" aria-label="Normal curve showing the selected part of the formula"></svg>
          ${slider('fxx', 'Move x', 'pink', -4, 6, 0.05, 2.2)}
        </div>
      </section>

      <section id="weird">
        <h2>How weird was that day?</h2>
        <p>Count how many standard deviations a day is from the mean. That count is the <b>z-score</b>: <span class="nb mono">z = (x − μ) ÷ σ</span>. Here μ is 0% and σ is 1%, so set the day and read off how rare it is.</p>
        <div class="card card--lab">
          <svg id="tail" class="plot low" role="img" aria-label="Normal curve with the shaded tail beyond the chosen day"></svg>
          ${slider('day', 'Return on the day', 'pink', -6, 6, 0.1, -1)}
          <div id="outlierNote" class="outlier-note" hidden>
            Showing −20.5% (Black Monday, 19 Oct 1987) — far beyond the −6% slider scale.
          </div>
          <div class="row">
            <button class="chip" data-day="-1">−1%</button>
            <button class="chip" data-day="-3">−3%</button>
            <button class="chip" data-day="-5">−5%</button>
            <button class="chip" data-day="-20.5">19 October 1987</button>
          </div>
          <div class="facts">
            <p><strong id="z"></strong><span>z-score</span></p>
            <p><strong id="pr"></strong><span id="prSay"></span></p>
            <p><strong id="wait"></strong><span>average wait for one</span></p>
          </div>
          <p id="tailSay" class="verdict" aria-live="polite"></p>
        </div>
      </section>

      <section id="challenge">
        <h2>Beat three challenges</h2>
        <div class="card card--lab">
          <div class="seg" role="group" aria-label="Choose a challenge">
            <button data-c="0">Frame it</button>
            <button data-c="1">Tame the tail</button>
            <button data-c="2">Mystery stock</button>
          </div>
          <p id="goal" class="goal"></p>
          <svg id="arena" class="plot" role="img" aria-label="Normal curve to match to the goal"></svg>
          <div class="two">
            ${slider('cmu', 'Mean μ', 'teal', MU[0], MU[1], 0.05, 0)}
            ${slider('csd', 'Standard deviation σ', 'orange', SD[0], SD[1], 0.05, 1)}
          </div>
          <div class="meter"><i id="heat"></i></div>
          <p id="near" class="verdict" aria-live="off"></p>
        </div>
      </section>

      <section id="check">
        <h2>Quick quiz</h2>
        <div id="quiz"></div>
      </section>

      <section id="end" class="end"></section>
    </article>`;

  const $ = (id) => main.querySelector('#' + id);
  const $$ = (sel) => [...main.querySelectorAll(sel)];

  /* ---------- progress & step navigation ---------- */
  const updateMarks = () => {
    STEPS.forEach(([id]) => {
      main.querySelector(`[data-to="${id}"]`).classList.toggle('done', store.has(K + id));
    });
    const completed = STEPS.filter(([id]) => store.has(K + id)).length;
    if (completed === STEPS.length && store.award('done:' + x.route, 50)) {
      setTimeout(() => {
        confetti(null, 200);
        toast('Lesson complete. +50 XP');
      }, 850);
    }

    const done = store.has('done:' + x.route);
    $('end').innerHTML = done
      ? `<h2>You own the bell curve</h2>
         <p>You can read μ and σ off a chart, say how rare a day is, and explain why real markets break the rules. Ready to put distributions to work in a real portfolio?</p>
         <p class="row">
           <a class="btn" href="#lesson-3-4">Next: 3.4 Log-Normal →</a>
           <a class="btn line" href="#portfolio-lab">Launch Portfolio Lab</a>
           <a class="btn line" href="#map">Course map</a>
         </p>`
      : `<h2>${completed} of ${STEPS.length} parts done</h2>
         <p>Finish every part to complete the lesson and earn a +50 XP bonus.</p>
         <p class="row">
           ${STEPS.filter(([id]) => !store.has(K + id))
             .map(([id, title]) => `<button class="chip" data-to2="${id}">${title}</button>`)
             .join('')}
         </p>`;

    $('end')
      .querySelectorAll('[data-to2]')
      .forEach((btn) => (btn.onclick = () => jump(btn.dataset.to2)));
  };

  const jump = (id) => $(id).scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
  const pay = (id, pts, el, msg) => {
    const first = reward(K + id, pts, el, msg);
    updateMarks();
    return first;
  };

  $$('.dots button').forEach((btn) => (btn.onclick = () => jump(btn.dataset.to)));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          $$('.dots button').forEach((b) => b.classList.toggle('now', b.dataset.to === entry.target.id));
        }
      });
    },
    { rootMargin: '-35% 0px -60% 0px' }
  );
  STEPS.forEach(([id]) => io.observe($(id)));
  cleanups.push(() => io.disconnect());

  /* ---------- 1. Predict ---------- */
  {
    const canvas = $('guess');
    const ctx = canvas.getContext('2d');
    const N = 13;
    const MAX = 260;
    const bins = Array(N).fill(77);
    let real = null;
    let drops = [];
    let W = 0;
    let H = 0;
    let raf = 0;
    let scale = 1;
    let held = false;
    let lastI = 0;

    const bx = (i) => 10 + (i * (W - 20)) / N;
    const bw = () => (W - 20) / N;
    const y = (v) => H - 32 - (Math.min(v, MAX) / MAX) * (H - 48);

    const draw = () => {
      if (!W) return;
      const ink = css('--ink');
      const mute = css('--mute');
      const pink = css('--pink');
      const teal = css('--teal');
      const dark = css('--dark');

      ctx.clearRect(0, 0, W, H);
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';

      for (let i = 0; i < N; i++) {
        const v = bins[i] * (real ? scale : 1);
        ctx.fillStyle = pink;
        ctx.globalAlpha = real ? 0.28 : 1;
        ctx.beginPath();
        ctx.roundRect(bx(i) + 2, y(v), bw() - 4, y(0) - y(v), [6, 6, 0, 0]);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (real) {
          ctx.fillStyle = teal;
          const w = bw() * 0.56;
          ctx.beginPath();
          ctx.roundRect(bx(i) + (bw() - w) / 2, y(real[i]), w, y(0) - y(real[i]), [5, 5, 0, 0]);
          ctx.fill();

          ctx.strokeStyle = pink;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(bx(i) + 2, y(v));
          ctx.lineTo(bx(i) + bw() - 2, y(v));
          ctx.stroke();
        } else {
          ctx.fillStyle = dark;
          if (y(0) - y(v) > 16) {
            ctx.fillRect(bx(i) + bw() / 2 - 7, y(v) + 7, 14, 3);
          }
        }

        if (i % 2 === 0) {
          const r = (i - 6) / 2;
          const prefix = i === 0 ? '≤' : i === 12 ? '≥' : '';
          const sign = r > 0 ? '+' : r < 0 ? '−' : '';
          ctx.fillStyle = mute;
          ctx.fillText(`${prefix}${sign}${Math.abs(r)}%`, bx(i) + bw() / 2, H - 10);
        }
      }

      ctx.fillStyle = ink;
      ctx.fillRect(8, y(0), W - 16, 2);

      ctx.fillStyle = css('--gold');
      for (const d of drops) {
        if (d.y > 0) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (real) {
        ctx.textAlign = 'left';
        ctx.fillStyle = teal;
        ctx.fillText('Real days', 14, 18);
        ctx.fillStyle = pink;
        ctx.fillText('Your guess', 14, 36);
      }
    };

    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      if (!W || !H) return;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    const resetEdit = () => {
      cancelAnimationFrame(raf);
      real = null;
      drops = [];
      $('rain').disabled = false;
      $('rain').textContent = 'Drop 1,000 days';
      $('verdict').textContent = 'Your guess stays on the chart, so you can compare.';
    };

    const pull = (e) => {
      const rect = canvas.getBoundingClientRect();
      const i = clamp(Math.floor((e.clientX - rect.left - 10) / bw()), 0, N - 1);
      const v = clamp(((H - 32 - (e.clientY - rect.top)) / (H - 48)) * MAX, 4, MAX);
      const [a, b] = [Math.min(i, lastI), Math.max(i, lastI)];
      for (let k = a; k <= b; k++) bins[k] = v;
      if (i !== lastI) pop(Math.round(v / 26));
      lastI = i;
      draw();
    };

    canvas.addEventListener('pointerdown', (e) => {
      resetEdit();
      held = true;
      canvas.setPointerCapture(e.pointerId);
      const rect = canvas.getBoundingClientRect();
      lastI = clamp(Math.floor((e.clientX - rect.left - 10) / bw()), 0, N - 1);
      pull(e);
    });
    canvas.addEventListener('pointermove', (e) => held && pull(e));
    canvas.addEventListener('pointerup', () => (held = false));
    canvas.addEventListener('pointercancel', () => (held = false));

    $$('[data-shape]').forEach((btn) => {
      btn.onclick = () => {
        resetEdit();
        for (let i = 0; i < N; i++) {
          const dist = Math.abs(i - 6);
          bins[i] = { flat: 77, hill: 150 - dist * 21, valley: 20 + dist * 22 }[btn.dataset.shape];
        }
        draw();
      };
    });

    const finish = () => {
      const score = Math.round(overlap(bins, real) * 100);
      const note =
        score >= 88
          ? 'Superb. You already think in bells.'
          : score >= 70
          ? 'Close. Most days crowd around the middle and big moves are rare.'
          : 'Surprised? Small moves are common and big ones are rare, on both sides.';
      $('verdict').innerHTML = `<b>${score}% match.</b> ${note} This shape is the normal distribution.`;
      $('rain').disabled = false;
      $('rain').textContent = 'Drop again';
      pay('predict', 10 + (score >= 88 ? 15 : score >= 70 ? 10 : 5), canvas, `${score}% match.`);
    };

    $('rain').onclick = () => {
      cancelAnimationFrame(raf);
      real = Array(N).fill(0);
      scale = 1000 / bins.reduce((a, b) => a + b, 0);
      const land = () => clamp(Math.round(randn() * 2) + 6, 0, N - 1);

      if (calm()) {
        for (let i = 0; i < 1000; i++) real[land()]++;
        draw();
        finish();
        return;
      }

      $('rain').disabled = true;
      $('rain').textContent = 'Dropping…';
      $('verdict').textContent = 'Watch where the days land.';
      drops = Array.from({ length: 1000 }, (_, n) => {
        const i = land();
        return {
          i,
          x: bx(i) + bw() * (0.2 + Math.random() * 0.6),
          y: -8,
          t: (n / 1000) * 3 + Math.random() * 0.15,
        };
      });

      const t0 = performance.now();
      let hits = 0;
      const step = (now) => {
        const t = (now - t0) / 1000;
        drops = drops.filter((d) => {
          if (t < d.t) return true;
          d.y = -8 + 1500 * (t - d.t) ** 2;
          if (d.y < y(real[d.i])) return true;
          real[d.i]++;
          if (++hits % 40 === 0) pop((hits / 100) | 0);
          return false;
        });
        draw();
        if (drops.length) raf = requestAnimationFrame(step);
        else finish();
      };
      raf = requestAnimationFrame(step);
    };

    const modeObserver = new MutationObserver(draw);
    modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    cleanups.push(() => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      modeObserver.disconnect();
    });
  }

  /* ---------- helper: bind sliders to a bell state ---------- */
  const tieSliders = (state, ids, after) => {
    const [m, s] = ids.map($);
    const sync = () => {
      m.value = state.mu;
      s.value = state.sd;
      $(ids[0] + 'o').textContent = signed(state.mu) + '%';
      $(ids[1] + 'o').textContent = state.sd.toFixed(2) + '%';
      after();
    };
    m.oninput = () => {
      state.mu = +m.value;
      sync();
    };
    s.oninput = () => {
      state.sd = +s.value;
      sync();
    };
    return sync;
  };

  /* ---------- 2. Drag ---------- */
  {
    const st = { mu: 0, sd: 1 };
    let movedM = false;
    let movedS = false;

    const plot = bell($('lab'), st, {
      drag: true,
      change: () => show(),
      release: () => earn(),
      under: (p) => `<path d="${p.line(0, 1)}" class="ghostc"/>`,
    });
    cleanups.push(() => plot.destroy());

    const earn = () => {
      if (movedM && movedS && !store.has(K + 'drag')) {
        pay('drag', 15, $('lab'), 'You moved both dials.');
      }
    };

    const show = tieSliders(st, ['mu', 'sd'], () => {
      plot.draw();
      movedM ||= Math.abs(st.mu) >= 0.5;
      movedS ||= Math.abs(st.sd - 1) >= 0.3;
      const flavor =
        st.sd >= 2
          ? 'That is a wild stock.'
          : st.sd <= 0.7
          ? 'That is a sleepy stock.'
          : 'The dashed line shows where you started.';
      $('labsay').innerHTML = `A typical day lands between <b class="mono">${signed(st.mu - st.sd)}%</b> and <b class="mono">${signed(st.mu + st.sd)}%</b>. ${flavor}`;
    });

    ['mu', 'sd'].forEach((id) => $(id).addEventListener('change', earn));
    show();
  }

  /* ---------- 3. 68-95-99.7 bands ---------- */
  {
    const st = { mu: 0, sd: 1 };
    const seen = new Set();
    const P = [0, 0.6827, 0.9545, 0.9973];
    let k = 0;

    const plot = bell($('band'), st, {
      x: [-4.2, 4.2],
      yMax: 0.44,
      step: 1,
      fill: false,
      mid: (p) =>
        [3, 2, 1]
          .filter((i) => i <= k)
          .map((i) => `<path d="${p.area(0, 1, -i, i)}" class="b${i}"/>`)
          .join(''),
    });
    cleanups.push(() => plot.destroy());

    $$('[data-k]').forEach((btn) => {
      btn.onclick = () => {
        k = +btn.dataset.k;
        seen.add(k);
        $$('[data-k]').forEach((o) => o.setAttribute('aria-pressed', o === btn));
        plot.draw();
        countTo($('share'), P[k] * 100, (v) => v.toFixed(k === 3 ? 1 : 0) + '%');
        $('shareSay').textContent = `of days are within ${k}σ of the mean`;

        const counts = [1, 2, 3].map((i) => Math.round(P[i] * 252));
        $$('#days i').forEach((cell, i) => {
          const rank = daysOrder[i];
          const zone = rank < counts[0] ? 1 : rank < counts[1] ? 2 : rank < counts[2] ? 3 : 4;
          cell.className = zone <= k ? 'b' + zone : 'out';
        });

        const outside = 252 - counts[k - 1];
        $('daysSay').textContent = `In a year of 252 trading days, expect about ${outside} ${outside === 1 ? 'day' : 'days'} outside.`;
        pop(k * 3, 0.24);
        if (seen.size === 3 && !store.has(K + 'bands')) {
          pay('bands', 15, $('band'), 'All three bands lit.');
        }
      };
    });
  }

  /* ---------- 4. Formula ---------- */
  {
    const st = { mu: 1, sd: 1.2 };
    const seen = new Set();
    let part = 'dist';
    let v = 2.2;

    const describe = {
      dist: () =>
        `<b>Distance from the middle.</b> x is ${Math.abs(v - st.mu).toFixed(2)} away from μ. Squaring makes left and right count the same, so the bell is symmetric.`,
      width: () =>
        `<b>Width.</b> Dividing by 2σ² turns distance into “how far for this stock”. A bigger σ forgives bigger moves, so the bell spreads out.`,
      fade: () =>
        `<b>Fading.</b> e to a negative power shrinks quickly but never reaches zero. At this x the curve keeps ${pct(pdf(v, st.mu, st.sd) / pdf(st.mu, st.mu, st.sd), 0)} of its peak height.`,
      height: () =>
        `<b>Peak height.</b> This number sets the top of the bell at ${pdf(st.mu, st.mu, st.sd).toFixed(3)}, exactly right for the total area to be 1.`,
      x: () =>
        `<b>Result.</b> f(${v.toFixed(2)}) = ${pdf(v, st.mu, st.sd).toFixed(3)}. It is a density, the height of the curve. Probability is the area under it.`,
    };

    const plot = bell($('fx1'), st, {
      x: [-4, 6],
      yMax: 0.42,
      step: 1,
      over: (p) => {
        const { x: X, y: Y } = p;
        const top = Y(pdf(1, 1, 1.2));
        const py = Y(pdf(v, 1, 1.2));
        const s = pdf(2.2, 1, 1.2);
        const extra = {
          dist: `<line x1="${X(1)}" x2="${X(v)}" y1="${Y(0) - 12}" y2="${Y(0) - 12}" class="hot"/>`,
          width: `<line x1="${X(-0.2)}" x2="${X(2.2)}" y1="${Y(s)}" y2="${Y(s)}" class="hot o"/>`,
          fade: `<line x1="${X(v)}" x2="${X(v)}" y1="${top}" y2="${py}" class="hot dash"/><line x1="${X(v)}" x2="${X(v)}" y1="${py}" y2="${Y(0)}" class="hot"/>`,
          height: `<line x1="${X(1)}" x2="${X(1)}" y1="${top}" y2="${Y(0)}" class="hot o"/>`,
          x: `<line x1="${X(-4)}" x2="${X(v)}" y1="${py}" y2="${py}" class="hot dash"/>`,
        }[part];
        return `<line x1="${X(1)}" x2="${X(1)}" y1="${top}" y2="${Y(0)}" class="muL"/>${extra}<circle cx="${X(v)}" cy="${py}" r="9" class="h pk"/><text x="${X(v) + (v > 5 ? -14 : 14)}" y="${py - 10}" text-anchor="${v > 5 ? 'end' : 'start'}" class="tag">x</text>`;
      },
    });
    cleanups.push(() => plot.destroy());

    const pick = (p, fromUser) => {
      if (fromUser) {
        seen.add(p);
        if (p !== part) pop([...'dwfhx'].indexOf(p[0]) * 2);
      }
      part = p;
      $$('[data-p]').forEach((el) => {
        const on = el.dataset.p === p;
        el.classList.toggle('on', on);
        if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', on);
      });
      $('partSay').innerHTML = describe[p]();
      plot.draw();
      if (fromUser && seen.size === 5 && !store.has(K + 'formula')) {
        pay('formula', 15, $('fx1'), 'You read the whole formula.');
      }
    };

    $$('[data-p]').forEach((el) => {
      el.addEventListener('click', () => pick(el.dataset.p, true));
      if (el.tagName !== 'BUTTON') {
        el.addEventListener('pointerenter', () => pick(el.dataset.p, true));
      }
    });

    $('fxx').oninput = () => {
      v = +$('fxx').value;
      $('fxxo').textContent = signed(v) + '%';
      pick(part, false);
    };
    $('fxxo').textContent = signed(v) + '%';
    pick('dist', false);
  }

  /* ---------- 5. Rare days ---------- */
  {
    const st = { mu: 0, sd: 1 };
    let d = -1;
    let tried = false;

    const plot = bell($('tail'), st, {
      x: [-6.4, 6.4],
      yMax: 0.44,
      step: (W) => (W < 560 ? 2 : 1),
      mid: (p) => `<path d="${d < 0 ? p.area(0, 1, -7, d) : p.area(0, 1, d, 7)}" class="b3"/>`,
      over: (p) =>
        d < -6.4
          ? `<path d="M46 ${p.y(0.06)}H18m9-9l-9 9 9 9" class="hot"/><text x="54" y="${p.y(0.06) + 5}" class="tag">${signed(d, 1)}% is far off this chart</text>`
          : `<line x1="${p.x(d)}" x2="${p.x(d)}" y1="${p.y(0)}" y2="${p.y(Math.max(pdf(d), 0.08))}" class="hot"/><text x="${clamp(p.x(d), 34, p.W - 34)}" y="${p.y(Math.max(pdf(d), 0.08)) - 9}" text-anchor="middle" class="tag">${signed(d, 1)}%</text>`,
    });
    cleanups.push(() => plot.destroy());

    const formatWait = (days) => {
      if (days < 60) return `${days < 10 ? days.toFixed(1) : Math.round(days)} days`;
      if (days < 504) return `${Math.round(days / 21)} months`;
      const years = days / 252;
      if (years < 1e6) return `${Math.round(years >= 100 ? +years.toPrecision(2) : years).toLocaleString('en')} years`;
      if (years < 1e9) return `${+(years / 1e6).toPrecision(2)} million years`;
      return years < 1e12 ? `${+(years / 1e9).toPrecision(2)} billion years` : `10<sup>${Math.round(Math.log10(years))}</sup> years`;
    };

    const show = (fromUser) => {
      const p = d < 0 ? cdf(d) : cdf(-d);
      $('dayo').textContent = signed(d, 1) + '%';
      $('z').textContent = signed(d, 1);
      $('pr').innerHTML =
        p > 1e-4
          ? pct(p, p > 0.01 ? 1 : 2)
          : p > 1e-12
          ? `1 in ${(+(1 / p).toPrecision(2)).toLocaleString('en')}`
          : `1 in 10<sup>${Math.round(-Math.log10(p))}</sup>`;
      $('prSay').textContent = d < 0 ? 'chance of a day this bad or worse' : 'chance of a day this good or better';
      $('wait').innerHTML = formatWait(1 / p);
      $('outlierNote').hidden = d >= -6.4;

      const abs = Math.abs(d);
      $('tailSay').innerHTML =
        d < -7
          ? '<b>The bell says this should practically never happen. It did.</b> On Black Monday the S&amp;P 500 fell about 20% in a single day. Real markets have fat tails, which is what lesson 3.5 covers.'
          : abs < 1
          ? 'An ordinary day. Nobody would notice.'
          : abs < 2
          ? 'A noticeable day, but nothing strange.'
          : abs < 3
          ? 'Unusual. You would check the news.'
          : abs < 4
          ? 'Very unusual. The bell expects one like this every few years at most.'
          : 'Almost impossible under the bell. If you see one, suspect the model.';

      plot.draw();
      if (fromUser) {
        tried ||= Math.abs(d) >= 3;
        if (tried && !store.has(K + 'weird')) pay('weird', 15, $('tail'), 'You found a rare day.');
      }
    };

    $('day').oninput = () => {
      d = +$('day').value;
      if (Math.abs(d) < 0.05) d = 0;
      show(false);
    };
    $('day').onchange = () => show(true);
    $$('[data-day]').forEach((btn) => {
      btn.onclick = () => {
        d = +btn.dataset.day;
        $('day').value = clamp(d, -6, 6);
        pop(Math.abs(d));
        show(true);
      };
    });
    show(false);
  }

  /* ---------- 6. Challenges ---------- */
  {
    const st = { mu: 0, sd: 1 };
    const pickRandom = (arr) => arr[(Math.random() * arr.length) | 0];
    let n = 0;
    let won = false;
    let secret;
    let hist;

    const generateMystery = () => {
      secret = { mu: pickRandom([-2, -1.5, 1.5, 2]), sd: pickRandom([0.7, 1.5, 2]) };
      let sample = Array.from({ length: 500 }, randn);
      const mean = sample.reduce((a, b) => a + b) / 500;
      const sd = Math.sqrt(sample.reduce((a, b) => a + (b - mean) ** 2, 0) / 500);
      sample = sample.map((v) => ((v - mean) / sd) * secret.sd + secret.mu);
      hist = Array(32).fill(0);
      sample.forEach((v) => {
        const idx = Math.floor((v + 8) * 2);
        if (idx >= 0 && idx < 32) hist[idx]++;
      });
    };

    const challenges = [
      {
        goal: 'Move the bell so that the band from <b>−1% to +3%</b> is exactly <b>μ ± 1σ</b>.',
        start: [-2, 0.8],
        miss: () => (Math.abs(st.mu - 1) + Math.abs(st.sd - 2)) / 4,
        ok: () => Math.abs(st.mu - 1) < 0.11 && Math.abs(st.sd - 2) < 0.11,
        say: () => `Your ±1σ band runs from ${signed(st.mu - st.sd)}% to ${signed(st.mu + st.sd)}%.`,
        win: 'The middle of the band is the mean, and half its width is σ.',
        under: (p) => `<rect x="${p.x(-1)}" width="${p.x(3) - p.x(-1)}" y="26" height="${p.y(0) - 26}" class="zone"/>`,
      },
      {
        goal: 'The mean is fixed at 0%. Choose σ so that a day <b>worse than −2%</b> happens only <b>2.5%</b> of the time.',
        start: [0, 2.6],
        lock: true,
        miss: () => Math.abs(st.sd - 1) / 2,
        ok: () => Math.abs(cdf(-2, 0, st.sd) - 0.025) < 0.003,
        say: () => `Days worse than −2% happen ${pct(cdf(-2, 0, st.sd))} of the time.`,
        win: 'About 95% of days sit within ±2σ, which leaves roughly 2.5% in each tail.',
        under: (p) => `<path d="${p.area(0, st.sd, -8, -2)}" class="b3"/><line x1="${p.x(-2)}" x2="${p.x(-2)}" y1="26" y2="${p.y(0)}" class="hot"/>`,
      },
      {
        goal: 'Here are 500 days of a mystery stock. Fit the bell to them and reveal its <b>μ and σ</b>.',
        start: [0, 1],
        miss: () => (Math.abs(st.mu - secret.mu) + Math.abs(st.sd - secret.sd)) / 4,
        ok: () => Math.abs(st.mu - secret.mu) < 0.16 && Math.abs(st.sd - secret.sd) < 0.13,
        say: () => `Your bell: μ ${signed(st.mu)}%, σ ${st.sd.toFixed(2)}%.`,
        get win() {
          return `The stock was built with μ ${signed(secret.mu)}% and σ ${secret.sd}%.`;
        },
        under: (p) =>
          hist
            .map((c, i) =>
              c
                ? `<rect x="${p.x(i / 2 - 8) + 1}" width="${p.x(0.5) - p.x(0) - 2}" y="${p.y(c / 250)}" height="${p.y(0) - p.y(c / 250)}" class="bar"/>`
                : ''
            )
            .join(''),
      },
    ];

    const opt = {
      drag: true,
      fill: false,
      change: () => show(),
      release: () => checkWin(),
      under: (p) => challenges[n].under(p),
    };

    generateMystery();
    const plot = bell($('arena'), st, opt);
    cleanups.push(() => plot.destroy());

    const checkWin = () => {
      if (won || !challenges[n].ok()) return;
      won = true;
      const first = !store.has(K + 'c' + n);
      reward(K + 'c' + n, 20, $('arena'), 'Challenge beaten.');
      main.querySelector(`[data-c="${n}"]`).classList.add('done');
      show();
      if (first && [0, 1, 2].every((i) => store.has(K + 'c' + i))) {
        store.award(K + 'challenge', 10);
      }
      updateMarks();
    };

    const show = tieSliders(st, ['cmu', 'csd'], () => {
      plot.draw();
      const heat = clamp(1 - challenges[n].miss(), 0.03, 1);
      $('heat').style.width = (won ? 100 : heat * 96) + '%';
      $('heat').className = won ? 'won' : '';
      $('near').innerHTML = won
        ? `<b>Got it.</b> ${challenges[n].win} <button class="chip" id="nextc">${n < 2 ? 'Next challenge' : 'New mystery stock'}</button>`
        : `${challenges[n].say()} ${heat > 0.93 ? 'Very hot.' : heat > 0.75 ? 'Getting warmer.' : ''}`;
      if (won) {
        $('nextc').onclick = () => {
          if (n === 2) generateMystery();
          openChallenge(n < 2 ? n + 1 : 2);
        };
      }
    });

    const openChallenge = (i) => {
      n = i;
      won = false;
      [st.mu, st.sd] = challenges[n].start;
      opt.lockMu = Boolean(challenges[n].lock);
      $('cmu').disabled = Boolean(challenges[n].lock);
      $('goal').innerHTML = challenges[n].goal;
      $$('[data-c]').forEach((b, j) => {
        b.setAttribute('aria-pressed', j === n);
        b.classList.toggle('done', store.has(K + 'c' + j));
      });
      show();
    };

    ['cmu', 'csd'].forEach((id) => $(id).addEventListener('change', checkWin));
    $$('[data-c]').forEach((btn) => (btn.onclick = () => openChallenge(+btn.dataset.c)));
    openChallenge(0);
  }

  /* ---------- 7. Quiz (with persisted solved state) ---------- */
  {
    const questions = [
      [
        'Daily returns have μ = 0.5% and σ = 2%. Which range holds about 95% of days?',
        ['−1.5% to +2.5%', '−3.5% to +4.5%', '−5.5% to +6.5%'],
        1,
        'Two standard deviations each way: 0.5 − 4 and 0.5 + 4.',
        ['That is only one σ each way, so about 68%.', '', 'That is three σ each way, so about 99.7%.'],
      ],
      [
        'You double σ and leave μ alone. What happens to the peak?',
        ['It stays the same height', 'It doubles', 'It drops to half'],
        2,
        'σ sits in the denominator of the peak height, so twice the width means half the height.',
        ['The total area must stay at 1, so a wider bell has to be lower.', 'That would double the area as well as widen it.', ''],
      ],
      [
        'A stock with σ = 1% falls 5% in a day. What is the best conclusion?',
        ['The normal model may be a poor fit for this stock', 'It will rise 5% tomorrow to balance out', 'This happens a few times a year'],
        0,
        'A 5σ fall should come about once in 14,000 years, so doubt the model first.',
        ['', 'Days do not owe each other anything. The bell has no memory.', 'The bell gives about one such day in 3.5 million.'],
      ],
    ];

    const solved = { ...(store.getMeta('n:quiz', {}) || {}) };

    $('quiz').innerHTML = questions
      .map(
        (q, i) => `
      <fieldset class="card q" data-q="${i}">
        <legend>${q[0]}</legend>
        ${q[1].map((opt, j) => `<button data-a="${j}">${opt}</button>`).join('')}
        <p class="verdict" aria-live="polite"></p>
      </fieldset>`
      )
      .join('');

    $$('.q').forEach((fieldset, i) => {
      const [, , right, why, wrongNotes] = questions[i];
      let tries = 0;
      const buttons = [...fieldset.querySelectorAll('button')];
      const verdict = fieldset.querySelector('.verdict');

      // Restore solved state if user already answered this question.
      if (solved[i] || store.has(K + 'q' + i)) {
        buttons[right].classList.add('yes');
        buttons.forEach((o) => (o.disabled = true));
        verdict.innerHTML = `<b>Correct.</b> ${why}`;
        return;
      }

      buttons.forEach((btn, j) => {
        btn.onclick = () => {
          if (j !== right) {
            tries++;
            btn.classList.add('no');
            btn.disabled = true;
            verdict.innerHTML = `<b>Not quite.</b> ${wrongNotes[j]} Try again.`;
            return;
          }
          btn.classList.add('yes');
          buttons.forEach((o) => (o.disabled = true));
          verdict.innerHTML = `<b>Correct.</b> ${why}`;
          solved[i] = true;
          store.setMeta('n:quiz', solved);

          reward(K + 'q' + i, tries ? 5 : 10, btn, tries ? 'Got there.' : 'First try.');
          if ([0, 1, 2].every((k) => store.has(K + 'q' + k))) {
            store.award(K + 'check', 10);
          }
          updateMarks();
        };
      });
    });
  }

  updateMarks();
  return () => cleanups.forEach((fn) => fn());
}

// Deterministic scatter of 252 ranks so rare days look naturally distributed across the year.
const daysOrder = Array.from({ length: 252 }, (_, i) => (i * 101 + 37) % 252);
