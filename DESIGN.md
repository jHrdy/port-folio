# Port-folio — Visual Identity & Design System (`DESIGN.md`)

## Creative Direction: Playful Scientific Editorial

Port-folio is designed as an **interactive scientific publication about quantitative finance** — a safe harbor (*port*) for learning portfolio math through direct experimentation, combining:
- **Seeing Theory's** visual mathematical storytelling.
- **Chess.com's** tactile, direct-manipulation interaction design.
- **W3Schools'** clear, modular educational structure.
- **Minimalist scientific editorial design** — calm surfaces, crisp hairlines, and generous whitespace so the mathematics and live visualizations are always the visual centerpiece.

---

## Color System

All colors are defined as semantic CSS custom properties in [css/tokens.css](css/tokens.css).

### Surfaces & Ink

| Token | Dark Mode (Default) | Light Mode (Warm Paper) | Role |
|---|---|---|---|
| `--bg` | `#141416` | `#f8f6f0` | Primary page canvas (neutral charcoal / warm editorial paper) |
| `--bg-elev` | `#1a1a1e` | `#f1eee5` | Sidebar, lesson header bands, inset controls |
| `--card` | `#1e1e23` | `#ffffff` | Flat cards and interactive visualization frames |
| `--card-alt` | `#26262c` | `#f4f1e8` | Subtle hover / active surface contrast |
| `--edge` | `#2f2f37` | `#ddd9ce` | 1px structural borders and grid hairlines |
| `--edge-strong` | `#464652` | `#b8b3a5` | Axes, interactive borders, range tracks |
| `--ink` | `#f3f1eb` | `#161618` | Warm off-white / deep charcoal primary text |
| `--mute` | `#9a9892` | `#615f59` | Secondary prose, axis ticks, captions |

### Brand & Data-Visualization Palette

Restrained, non-neon colors calibrated for legibility on both charcoal and paper:

| Token | Dark | Light | Primary Mathematical Role |
|---|---|---|---|
| `--gold` | `#f2c12e` | `#e5b219` | **Signature brand accent**, primary CTAs, expected drift path, user portfolio dot |
| `--teal` | `#34b3a0` | `#178072` | Mean ($\mu$), Efficient Frontier curve, upward trajectories, positive validation |
| `--orange` | `#e07a3f` | `#c4571c` | Standard deviation ($\sigma$), volatility metrics, $\pm 2\sigma$ band |
| `--pink` | `#d95b7a` | `#ba3257` | Tail risk / VaR, $\pm 3\sigma$ band, outlier highlights |
| `--coral` | `#d96452` | `#be4432` | Downward stochastic trajectories, stress highlights |
| `--blue` | `#5f95d9` | `#2d62ab` | Sample histograms, equity asset class |
| `--violet` | `#9580d9` | `#624ab3` | Emerging markets, correlation chapters |

---

## Typography

Loaded via Google Fonts in [index.html](index.html):

1. **Headlines — `Bricolage Grotesque` (600, 700, 800):** Expressive, warm editorial grotesque with subtle personality and zero futuristic/sci-fi clichés. Tight negative tracking (`-0.025em` to `-0.03em`).
2. **Educational Body — `Figtree` (400, 500, 600, 700):** Clean, open-counter sans-serif optimized for long-form readability (`16.5px / 1.62`).
3. **Numbers, Formulas & Annotations — `JetBrains Mono` (400, 500, 600, 700):** Used with `font-variant-numeric: tabular-nums` across all KPIs, axis ticks, slider readouts, lesson IDs, and figure captions so live numbers never jitter during interaction.

---

## Geometry, Surfaces & Elevation

- **Flat surfaces only:** No glassmorphism, no blur cards, no heavy drop shadows, no purple/blue gradients.
- **Restrained corner radii:** `--r-xs: 4px`, `--r-sm: 6px`, `--r-md: 8px`.
- **1px structural hairlines:** Sections, cards, and interactive lab frames are separated by `1px solid var(--edge)` and subtle background-value shifts.
- **Chapter identity:** Each module uses a thin `3px` top accent rule and a clean geometric SVG diagram derived from its mathematical concept (histograms, bell curves, scatter plots, efficient frontier) rather than loud full-bleed color blocks.

---

## Visualization-First Principles

- **Hero (`js/paths.js`):** A calm, **one-shot Markov price-path simulation** ($S_0 = 100$, $\mu = 8\%$, adjustable $\sigma$) that draws 22 branching trajectories and a theoretical $\pm 1\sigma$ cone once from left to right and then rests—eliminating distracting infinite motion while inviting direct re-simulation.
- **Interactive Lab Grid (`.card--lab`):** Subtle 28px hairline graph-paper background (`var(--grid-line)`) anchors interactive SVG and Canvas figures.
- **Consistent Chart Language:** Monospace 11–12px axis labels, `1px` gridlines, `1.5px` axes, and high-contrast interactive handles (`μ`, `σ`, user portfolio marker).
- **Reduced Motion:** Full respect for `prefers-reduced-motion: reduce` across CSS transitions, one-shot path drawing, histogram drops, and counters.
