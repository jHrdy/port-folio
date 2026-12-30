# Port-folio

Interactive course and sandbox for learning portfolio optimization by hand.

## What is included

- **Home & Markov Price Paths** — one-shot discrete-time Markov (Geometric Brownian Motion) simulation originating from $S_0 = 100$ with controllable annual volatility $\sigma$ and theoretical $\pm 1\sigma$ cone.
- **Lesson 3.3: The Normal Distribution** — 7 interactive stages covering prediction histograms, draggable `μ` and `σ` handles, the 68–95–99.7 rule, formula dissection, z-scores & Black Monday (1987), 3 challenges, and a persisted quiz.
- **Portfolio Lab** — interactive capstone sandbox with 5 asset classes, live Efficient Frontier chart, optimization presets (*60/40 Classic*, *Equal Weight*, *Min Variance*, *Max Sharpe*, *Risk Parity*), and 3 historical crisis stress tests (*2008*, *2020*, *2022*).
- **All 50 Interactive Lessons (9 Modules)** — every lesson from *1.1 Data and Histograms* through *9.8 Backtesting and Rebalancing* includes conceptual intuition, a bespoke interactive SVG/DOM visualization, mathematical formulation, portfolio takeaways, and a persisted concept check.
- **Zero runtime dependencies** — pure HTML, CSS, and ES Modules with Light/Dark themes, optional Web Audio feedback, and `localStorage` XP/streak tracking.

## Project structure

```text
port-folio/
├── index.html          # Entry point, metadata, and layout shell
├── DESIGN.md           # Visual identity & design system documentation
├── favicon.svg         # Brand anchor icon
├── css/
│   ├── tokens.css      # Color palettes (Dark & Warm Paper Light) and typography
│   ├── base.css        # Layout, top bar, sidebar, and base typography
│   ├── components.css  # Buttons, badges, cards, sliders, SVG plot primitives, quizzes
│   └── views.css       # Page layouts (Home, Map, Syllabus, Lesson 3.3, Portfolio Lab)
└── js/
    ├── main.js         # Hash router, sidebar, theme/sound toggles, global stats
    ├── data.js         # 9-module, 50-lesson curriculum & SVG glyphs
    ├── store.js        # LocalStorage state (XP, daily streak, solved quiz state)
    ├── math.js         # Normal PDF/CDF, random sampling, and portfolio statistics
    ├── fx.js           # Web Audio synth, confetti, toast notifications, counters
    ├── plot.js         # Reusable draggable SVG bell curve
    ├── paths.js        # One-shot Markov stochastic price-path hero visualization
    ├── home.js         # Home, Course Map, and Curriculum Preview views
    ├── lesson-normal.js# Full interactive Lesson 3.3
    └── portfolio-lab.js# Interactive Efficient Frontier & Crisis Stress Tester
```

## Run locally

ES Modules require a local HTTP server (opening `index.html` via `file://` is blocked by browsers). From this directory, run any static server:

```bash
npx serve -l 8000
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy to GitHub Pages (subdomain or repository site)

No build step is required. Every asset path is relative and routing uses URL hashes (`#home`, `#map`, `#normal-distribution`, `#portfolio-lab`), so deep links work cleanly on GitHub Pages without server-side rewrites.

1. Push this repository to GitHub (`main` branch).
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. To publish or update the live site (manual prod release):
   - Go to **Actions → Deploy Port-folio to GitHub Pages → Run workflow** (or publish a GitHub Release).
   - The workflow checks every JS module with `node --check`, packages only production files (`index.html`, `favicon.svg`, `css/`, `js/`, and optional `CNAME`), and deploys to GitHub Pages.
4. For a custom subdomain (e.g., `port-folio.yourdomain.com`):
   - Add a `CNAME` DNS record pointing `port-folio` to `<your-username>.github.io`.
   - Enter `port-folio.yourdomain.com` under **Custom domain** in GitHub Pages settings and enable **Enforce HTTPS**.
