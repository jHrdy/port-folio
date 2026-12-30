---
name: upgrade-lesson
description: >-
  Upgrade or rewrite an interactive Port-folio lesson (in js/data.js,
  js/content/part*.js, and js/viz/part*.js) using structured concept cards,
  centered MathML fractions, multi-step worked examples, optional inline SVG
  diagrams, accurate interactive widgets, and balanced quizzes.
---

# Upgrade a Port-folio Lesson

Use this workflow whenever reviewing, deepening, or rewriting a lesson in this repository (`Port-folio` / `sigmaplay`).

## Where lesson files live

- **Curriculum metadata (`idea`, `play`):** [js/data.js](../../../js/data.js)
- **Lesson text, formulas, examples, quiz:** `js/content/part1.js` (Modules 1–3), `part2.js` (Modules 4–6), `part3.js` (Modules 7–9)
- **Interactive SVG visualizations:** `js/viz/part1.js`, `part2.js`, `part3.js` (shared helpers in `js/viz/svg.js`)
- **Lesson renderer & styles:** `js/lesson-engine.js` and `css/views.css` (`.def-blocks`, `.def-block`, `.def-formula`, `.def-visual`, `.def-example`, `.def-note`)
- **Flagship Lesson 3.3:** `js/lesson-normal.js` (standalone 7-stage module)

## Content & Structure Standards

1. **Do not cram multiple definitions or concepts into 1–2 dense paragraphs.**
   - Keep `intro` as a brief framing lead (1–2 sentences).
   - Use the `blocks` array in `js/content/part*.js` so each distinct definition, method, or concept gets its own card:
     - `label`: short eyebrow, e.g. `'Definition 01 · Classical'`
     - `title`: clear concept title
     - `body`: array of readable `<p>` strings explaining *what it is* and *why it exists*
     - `formula`: centered native **MathML** formula + optional `<span class="def-formula-note">`
     - `visual` *(optional)*: static inline `<svg viewBox="...">` diagram using CSS theme tokens (`var(--gold)`, `var(--teal)`, `var(--mute)`, `var(--ink)`, `var(--dark)`, `var(--mono)`) when a picture makes the intuition immediate
     - `example`: array of 2–3 concise `<p>` steps rendered inside the **Worked Example** box — never a single rushed sentence
     - `note`: where the concept breaks down, its assumptions, or why it matters (and when appropriate, point curious learners to deeper external topics such as Kolmogorov's axioms)

2. **Use native MathML with real stacked fractions (zero external libraries).**
   - Always use `<mfrac>` for ratios/fractions instead of inline `/` slashes.
   - Always set `stretchy="false"` on parentheses next to fractions: `<mo stretchy="false">(</mo>` and `<mo stretchy="false">)</mo>`, so brackets never stretch vertically.
   - Put labels/notes like `classical:` or `where μ is ...` **outside** `<math>` using `<span class="def-formula-note">` or `<span class="formula-eq-sub">`.
   - Keep `.def-formula` and `.formula-eq` centered.
   - Keep notation strictly consistent — e.g. in probability definitions, use `|A| / |Ω|` for classical counting, `size(A) / size(Ω)` for geometric length/area/volume, and `μ(A) / μ(Ω)` for measure-theoretic probability.

3. **Keep interactive visualizations honest and synced with copy.**
   - Match every promise in `js/data.js` (`play`) and `vizLead` to actual controls/numbers in `js/viz/part*.js`.
   - Include axis labels/units and a clear legend/color cue; include a Reset button where stateful controls exist.
   - Never pass hardcoded preset arrays off as computed results; use `js/math.js` helpers where applicable.

4. **Check quiz quality.**
   - Write questions that test the *new* lesson content directly.
   - Balance correct answers across indices `0`, `1`, and `2` (A/B/C), and avoid making the correct answer obviously the longest option.

## Workflow Checklist

1. Read the target lesson in `js/data.js`, `js/content/part*.js`, and `js/viz/part*.js`.
2. Update `data.js`, `content/part*.js` (with `blocks`, MathML, `example`, optional `visual`, updated `formula`, `terms`, `takeaways`, `quiz`), and `viz/part*.js`.
3. Verify any non-trivial math or SVG alignment numbers with `node`.
4. Run syntax checks on every edited JS file:
   ```powershell
   node --check js/data.js; node --check js/content/part1.js; node --check js/viz/part1.js
   ```
5. **Local server & git:**
   - Do **not** start a background HTTP server automatically — the user runs it in their own terminal (`python -m http.server 8000 --bind 127.0.0.1`).
   - Do **not** commit or push until the user explicitly asks.
6. Give a concise summary with links to edited files and the `#lesson-x-y` URL to refresh.
