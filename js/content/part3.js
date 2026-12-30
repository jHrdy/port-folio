// Educational content for Modules 7, 8, and 9 (Market Models, Risk Measurement, Portfolio Construction).

export const CONTENT_3 = {
  '7.1': {
    heading: 'Pure randomness effortlessly draws convincing “trends”',
    intro: [
      'A <b>Random Walk</b> takes a memoryless step up or down at every tick: Sₜ = Sₜ₋₁ + εₜ. Because each increment is completely independent of the past (the <b>Markov property</b>), yesterday’s rally gives zero information about tomorrow’s move.',
      'Yet human pattern-seeking brains see “support levels”, “uptrends”, and “head-and-shoulders” in pure coin-flip walks. Understanding random walks protects you from mistaking noise for signal.',
    ],
    vizTitle: 'Generate random walks and watch illusory trends appear',
    vizLead: 'Click “Generate new walk” to draw a fresh 120-step pure 50/50 random walk (or toggle a subtle drift). Notice how strongly a zero-edge walk can appear to “trend”.',
    formula: 'Sₜ = Sₜ₋₁ + εₜ    where    E[εₜ | S₀,…,Sₜ₋₁] = 0',
    terms: [
      ['Sₜ', 'Current level — the best forecast of tomorrow’s level under a pure random walk'],
      ['εₜ', 'Independent zero-mean shock (unpredictable news)'],
      ['Var(Sₜ) = t·σ²', 'Uncertainty grows linearly in variance (√t in distance)'],
    ],
    takeaways: [
      '<b>Best forecast of a pure random walk tomorrow is simply today’s price</b> (martingale property).',
      '<b>Never trust visual chart patterns without statistical testing</b> — coin flips produce identical patterns.',
      '<b>Weak-form market efficiency</b> states that past price paths alone cannot reliably predict future returns.',
    ],
    quiz: [
      {
        q: 'In a pure zero-drift random walk, today’s price is $105 after rising 5 days in a row. What is the expected price tomorrow?',
        opts: ['$106 (momentum continues)', '$105 (today’s price)', '$100 (reverts to start)'],
        ans: 1,
        why: 'Because E[εₜ₊₁] = 0 independently of prior steps, E[Sₜ₊₁ | Sₜ = 105] = $105.',
      },
      {
        q: 'How does the typical spread (standard deviation) of a random walk grow with time t?',
        opts: ['Proportional to √t', 'Proportional to t²', 'It stays constant'],
        ans: 0,
        why: 'Independent variances sum as t·σ², so standard deviation scales with √t.',
      },
    ],
  },

  '7.2': {
    heading: 'Modeling stock prices as steady drift plus multiplicative noise',
    intro: [
      '<b>Geometric Brownian Motion (GBM)</b> is the standard continuous-time model of stock prices (and the foundation of Black–Scholes). Instead of adding fixed dollar steps, percentage returns combine a deterministic <b>drift μ</b> with random Brownian noise scaled by <b>volatility σ</b>.',
      'Because shocks multiply the current price, GBM paths stay strictly positive and fan out into a Log-Normal distribution at every future horizon.',
    ],
    vizTitle: 'Turn drift μ and volatility σ to redraw 16 market futures',
    vizLead: 'Adjust annual drift μ and volatility σ. Notice how raising volatility not only widens the fan of paths, but also pulls the median path down via −½σ².',
    formula: 'dSₜ / Sₜ = μ dt + σ dWₜ    ⇒    Sₜ = S₀ exp((μ − ½σ²)t + σ Wₜ)',
    terms: [
      ['μ dt', 'Expected percentage drift over a tiny slice of time dt'],
      ['σ dWₜ', 'Random Gaussian shock scaled by volatility and √dt'],
      ['−½σ²', 'Itô correction (volatility drag) separating median growth from arithmetic drift'],
    ],
    takeaways: [
      '<b>GBM is a Markov process:</b> the future price distribution depends only on today’s price Sₜ, μ, and σ.',
      '<b>High volatility makes the drift invisible in the short run:</b> over 1 year, σ√t swamps μt.',
      '<b>Limitations:</b> real markets add jumps and stochastic volatility on top of baseline GBM.',
    ],
    quiz: [
      {
        q: 'In Geometric Brownian Motion, why does −½σ² appear inside the exponent exp((μ − ½σ²)t + σWₜ)?',
        opts: ['To account for volatility drag (Itô’s lemma) when compounding random shocks', 'To ensure prices can go negative', 'To remove drift completely'],
        ans: 0,
        why: 'Compounding symmetric +/− percentage shocks reduces geometric growth by ½σ².',
      },
      {
        q: 'Which parameter controls how widely the fan of GBM paths spreads out over time?',
        opts: ['Volatility σ', 'Initial price S₀', 'Neither — spread is fixed'],
        ans: 0,
        why: 'The random diffusion term σ dWₜ scales directly with σ.',
      },
    ],
  },

  '7.3': {
    heading: 'Treating the future as a distribution of scenarios, not one number',
    intro: [
      'A spreadsheet that projects “8% every year for 15 years” gives a single clean line — and a dangerously false sense of certainty. <b>Monte Carlo simulation</b> runs hundreds or thousands of randomized market paths to map the full range of plausible futures.',
      'Instead of asking “what will I have?”, Monte Carlo lets you ask far better questions: “What is my <b>10th-percentile downside</b>? What is the probability I miss my retirement target?”',
    ],
    vizTitle: 'Fan out 200 simulated portfolio futures',
    vizLead: 'Adjust portfolio return μ and volatility σ, or click “Run new simulation” to project 10-year wealth cones (10th, 50th, and 90th percentiles) from $10,000.',
    formula: 'Sᵢ(t + Δt) = Sᵢ(t) · exp((μ − ½σ²)Δt + σ√Δt · Zᵢ,ₜ)    for i = 1…M',
    terms: [
      ['M', 'Number of independent simulated paths (accuracy improves with √M)'],
      ['P10 / P50 / P90', '10th (unlucky), 50th (median), and 90th (lucky) wealth percentiles'],
      ['Goal probability', 'Fraction of simulated paths ending above your target wealth'],
    ],
    takeaways: [
      '<b>Monte Carlo solves problems with no closed-form formula:</b> recurring contributions, withdrawals, taxes, and path-dependent options.',
      '<b>Garbage in, garbage out:</b> Monte Carlo is only as realistic as the return distribution and correlations you feed it.',
      '<b>Focus on the 10th percentile,</b> not just the median — surviving unlucky sequences is the essence of risk management.',
    ],
    quiz: [
      {
        q: 'What is the main advantage of Monte Carlo simulation over a deterministic “8% every year” projection?',
        opts: ['It predicts the exact future stock price', 'It reveals the full distribution of outcomes, including unlucky downside percentiles', 'It eliminates market volatility'],
        ans: 1,
        why: 'Monte Carlo quantifies uncertainty and tail probabilities rather than presenting a single misleading line.',
      },
      {
        q: 'If 160 out of 200 simulated paths finish above $20,000, what is the estimated probability of hitting your $20k goal?',
        opts: ['20%', '80%', '160%'],
        ans: 1,
        why: 'Empirical probability = 160 / 200 = 0.80 = 80%.',
      },
    ],
  },

  '7.4': {
    heading: 'Why market storms tend to follow storms — and slowly fade',
    intro: [
      'Constant-volatility models fail the moment a crisis hits. <b>GARCH(1, 1)</b> (Generalized Autoregressive Conditional Heteroskedasticity) models today’s variance σₜ² as a weighted blend of three pieces: a long-run baseline variance ω, yesterday’s squared return shock (α rₜ₋₁²), and yesterday’s variance (β σₜ₋₁²).',
      'When a sudden crash hits, α makes volatility jump immediately. Then persistence (α + β, typically 0.90–0.98 in equity markets) determines how many weeks or months the storm lingers before mean-reverting to calm.',
    ],
    vizTitle: 'Inject a market shock and watch GARCH volatility decay',
    vizLead: 'Press “Inject −5% Shock” and adjust persistence (α + β). Watch conditional volatility spike sharply and mean-revert back toward its long-run calm level.',
    formula: 'σₜ² = ω + α · rₜ₋₁² + β · σₜ₋₁²    (stationary when α + β < 1)',
    terms: [
      ['α (reaction)', 'How violently volatility jumps after a big return shock'],
      ['β (memory)', 'How strongly yesterday’s volatility carries over to today'],
      ['α + β (persistence)', 'Closer to 1 means volatility storms linger much longer'],
    ],
    takeaways: [
      '<b>GARCH captures volatility clustering mathematically</b> using just three interpretable parameters.',
      '<b>Volatility mean-reverts:</b> extreme spikes eventually calm down, and ultra-quiet markets eventually wake up.',
      '<b>Risk-targeting portfolios</b> scale down exposure when GARCH forecasts rising σₜ², dampening crash drawdowns.',
    ],
    quiz: [
      {
        q: 'In a GARCH(1, 1) model, what happens after a big shock if persistence (α + β) is 0.97 instead of 0.70?',
        opts: ['Volatility returns to normal almost immediately', 'Elevated volatility lingers for a much longer period before decaying', 'Volatility drops to zero'],
        ans: 1,
        why: 'Higher α + β means slower exponential decay back to long-run variance.',
      },
      {
        q: 'Which term in σₜ² = ω + α rₜ₋₁² + β σₜ₋₁² causes volatility to jump right after a sudden crash day?',
        opts: ['α · rₜ₋₁²', 'ω', 'Both stay unchanged'],
        ans: 0,
        why: 'A huge negative return rₜ₋₁ makes rₜ₋₁² large, immediately boosting σₜ² through α.',
      },
    ],
  },

  '7.5': {
    heading: 'Separating market exposure (β) from true skill (α)',
    intro: [
      'When a tech stock jumps +20% during a year when the market jumped +15%, how much was company-specific skill and how much was just riding the market wave? The <b>Capital Asset Pricing Model (CAPM)</b> splits returns into the risk-free rate, exposure to broad market risk (<b>beta β</b>), and excess return (<b>alpha α</b>).',
      'A stock with <b>β = 1.5</b> amplifies market moves by 1.5× (up and down); a defensive utility with <b>β = 0.5</b> moves half as much. Because idiosyncratic risk can be diversified away, CAPM says markets reward only systematic β risk.',
    ],
    vizTitle: 'Turn beta up to amplify or dampen the market wave',
    vizLead: 'Adjust a stock’s Beta (β) and Alpha (α) to see how its return path responds to the exact same market wave (dashed).',
    formula: 'E[Rᵢ] = Rf + βᵢ · (E[Rm] − Rf)    with    βᵢ = Cov(Rᵢ, Rm) / Var(Rm)',
    terms: [
      ['Rf', 'Risk-free rate (e.g., short-term Treasury bills)'],
      ['βᵢ', 'Systematic market sensitivity (β = 1 moves 1-for-1 with the market)'],
      ['αᵢ', 'Return above or below what CAPM predicts for the stock’s beta'],
    ],
    takeaways: [
      '<b>Don’t pay hedge-fund fees for plain beta:</b> a fund up +18% with β = 1.8 in a +10% market generated zero alpha.',
      '<b>Portfolio beta is simply the weighted average of asset betas:</b> β_p = Σ wᵢ βᵢ.',
      '<b>Low-beta or negative-beta assets</b> dampen total portfolio swings during market sell-offs.',
    ],
    quiz: [
      {
        q: 'If Rf = 3%, expected market return E[Rm] = 9%, and a stock has β = 1.5, what expected return does CAPM predict?',
        opts: ['9.0%', '12.0%', '13.5%'],
        ans: 1,
        why: 'E[R] = 3% + 1.5 × (9% − 3%) = 3% + 9% = 12.0%.',
      },
      {
        q: 'A stock has β = 0.5. When the broad market drops −10%, what move does its systematic exposure predict?',
        opts: ['About −5%', 'About −20%', 'About +10%'],
        ans: 0,
        why: 'Beta scales systematic market moves: 0.5 × (−10%) = −5% (plus any idiosyncratic noise).',
      },
    ],
  },

  '7.6': {
    heading: 'Decomposing returns across multiple systematic drivers',
    intro: [
      'CAPM uses a single factor: the overall market. Decades of empirical research (Fama–French, Carhart) showed that additional persistent return drivers exist across stocks: <b>Size (SMB)</b>, <b>Value (HML)</b>, and <b>Momentum (MOM)</b>.',
      'A <b>multi-factor model</b> works like a studio mixing desk: any portfolio’s return is a linear recipe of factor exposures (loadings βₖ) multiplied by each factor’s return, plus residual idiosyncratic noise ε.',
    ],
    vizTitle: 'Mix a portfolio on a 4-factor studio desk',
    vizLead: 'Adjust loadings on Market, Size, Value, and Momentum. Watch how your factor recipe shapes total expected return and risk contribution.',
    formula: 'Rᵢ − Rf = αᵢ + β_MKT·MKT + β_SMB·SMB + β_HML·HML + β_MOM·MOM + εᵢ',
    terms: [
      ['MKT', 'Broad equity market premium over cash (~6%/yr)'],
      ['SMB / HML', 'Small-minus-Big (size) and High-minus-Low (value) premiums'],
      ['MOM', 'Momentum — recent winners outperforming recent losers'],
    ],
    takeaways: [
      '<b>What looks like “alpha” in CAPM often turns out to be known factor tilts</b> (like buying cheap value stocks or small caps).',
      '<b>Factor diversification:</b> Value and Momentum are often negatively correlated, smoothing multi-factor portfolios.',
      '<b>Factor models also shrink covariance matrices</b> by reducing hundreds of stock pairs to a handful of shared drivers.',
    ],
    quiz: [
      {
        q: 'Why do institutional investors use multi-factor models instead of CAPM alone?',
        opts: ['To explain systematic return drivers beyond the broad market (like Value, Size, and Momentum)', 'Because CAPM has too many factors', 'Because factors guarantee positive returns every month'],
        ans: 0,
        why: 'Multi-factor models separate genuine manager skill from well-known systematic risk premia.',
      },
      {
        q: 'In a factor model, what does the residual term εᵢ represent?',
        opts: ['The market return', 'Asset-specific idiosyncratic noise uncorrelated with the systematic factors', 'The risk-free rate'],
        ans: 1,
        why: 'εᵢ captures company-specific surprises (like an earnings shock) that diversify away in large portfolios.',
      },
    ],
  },

  '8.1': {
    heading: 'Putting a single dollar threshold on left-tail losses',
    intro: [
      '<b>Value at Risk (VaR)</b> answers an executive-friendly question: “At a 95% confidence level, what is the worst loss we should not exceed over the next period?” Formally, 95% VaR is simply the <b>5th percentile</b> of the profit-and-loss distribution.',
      'VaR is intuitive and standardized across banks and funds, yet it comes with a major blind spot: it tells you where the bad tail <i>starts</i>, not how deep the cliff drops once you cross the line.',
    ],
    vizTitle: 'Slide confidence level and volatility to position the VaR cutoff',
    vizLead: 'Switch between 90%, 95%, and 99% VaR and adjust portfolio volatility σ. Watch the pink tail beyond the VaR threshold shrink in probability yet deepen in loss.',
    formula: 'VaR_α = −Q(1 − α)    ·    Normal VaR:  VaR_α ≈ z_α · σ − μ',
    terms: [
      ['α (confidence)', '95% VaR leaves 5% in the left tail; 99% VaR leaves 1%'],
      ['z_α', 'Normal multiplier: 1.28 (90%), 1.645 (95%), 2.326 (99%)'],
      ['Threshold loss', 'Losses exceed VaR on roughly (1 − α) of periods'],
    ],
    takeaways: [
      '<b>95% daily VaR of −2.5% means ~12–13 days per trading year</b> are expected to lose <i>more</i> than 2.5%.',
      '<b>VaR is not a worst-case bound</b> — it is merely a boundary line at the edge of normal weather.',
      '<b>VaR violates sub-additivity</b> in skewed portfolios (occasionally penalizing diversification), which led regulators toward Expected Shortfall.',
    ],
    quiz: [
      {
        q: 'Your portfolio has a 1-day 95% VaR of $50,000. What does that mean?',
        opts: ['You can never lose more than $50,000 in a day', 'On roughly 5% of trading days (~1 in 20), losses are expected to exceed $50,000', 'Your average daily loss is $50,000'],
        ans: 1,
        why: 'VaR marks the 5% tail boundary — losses beyond $50,000 occur about 5% of the time.',
      },
      {
        q: 'Moving from 95% VaR to 99% VaR on the same portfolio will make the VaR loss number:',
        opts: ['Smaller', 'Larger (deeper into the left tail)', 'Identical'],
        ans: 1,
        why: 'The 1st percentile sits farther into the negative left tail than the 5th percentile.',
      },
    ],
  },

  '8.2': {
    heading: 'Measuring how bad the bad days actually are on average',
    intro: [
      'Imagine two portfolios with the <b>exact same 95% VaR of −3.0%</b>. Portfolio A has light normal tails: on its worst 5% of days it averages −3.8%. Portfolio B sells uncovered crash insurance: on its worst 5% of days it averages <b>−11.5%</b>!',
      '<b>Expected Shortfall (ES)</b> — also called <b>Conditional VaR (CVaR)</b> — fixes VaR’s blind spot by computing the <b>average loss across the entire worst (1 − α) tail</b>. It is a “coherent” risk measure that always rewards diversification.',
    ],
    vizTitle: 'Compare two portfolios with identical 95% VaR and unequal pain',
    vizLead: 'Adjust the hidden crash severity of Portfolio B while keeping both portfolios’ 95% VaR pinned near −3.0%. Watch VaR stay blind while Expected Shortfall immediately sounds the alarm.',
    formula: 'ES_α = E[ −R  |  R ≤ −VaR_α ]',
    terms: [
      ['VaR_α', 'Where the worst (1 − α) tail begins'],
      ['ES_α (CVaR)', 'Average severity of all losses beyond the VaR cutoff'],
      ['Tail gap', 'ES − VaR widens dramatically under fat tails or short-option payoffs'],
    ],
    takeaways: [
      '<b>Always pair VaR with Expected Shortfall:</b> VaR asks “how often do we cross the line?”; ES asks “if we cross, do we survive?”',
      '<b>ES is coherent:</b> diversifying two portfolios can never increase Expected Shortfall.',
      '<b>Post-2008 banking regulations (Basel III / FRTB)</b> shifted from 99% VaR to 97.5% Expected Shortfall specifically for this reason.',
    ],
    quiz: [
      {
        q: 'Two portfolios have identical 95% VaR (−3%), but Portfolio B has much fatter crash tails. Which metric distinguishes them?',
        opts: ['95% VaR', 'Expected Shortfall (CVaR)', 'Neither metric'],
        ans: 1,
        why: 'Expected Shortfall averages the entire worst 5% tail, capturing the catastrophic losses VaR ignores.',
      },
      {
        q: 'For any continuous return distribution, how does Expected Shortfall (ES) compare to Value at Risk (VaR) at the same confidence level?',
        opts: ['ES is always strictly smaller than VaR', 'ES is always greater than or equal to VaR (deeper loss)', 'ES is always exactly 2× VaR'],
        ans: 1,
        why: 'Because ES averages losses that are all at least as bad as VaR, ES ≥ VaR always holds.',
      },
    ],
  },

  '8.3': {
    heading: 'The fall from the peak — and the steeper climb back',
    intro: [
      'Investors rarely feel risk as an abstract annual standard deviation; they feel it as a <b>drawdown</b> — the percentage decline from a portfolio’s all-time peak to its lowest trough before recovering.',
      'Drawdowns exhibit brutal arithmetic asymmetry: a <b>−20%</b> drawdown requires <b>+25%</b> to recover, a <b>−50%</b> drawdown requires <b>+100%</b>, and a <b>−80%</b> crash demands a staggering <b>+400%</b> climb just to get back to even!',
    ],
    vizTitle: 'Sink a portfolio and see the recovery gain required',
    vizLead: 'Slide the drawdown depth from −5% to −80%. Watch the required recovery curve shoot upward non-linearly and inspect the underwater chart.',
    formula: 'DDₜ = (Vₜ − Peakₜ) / Peakₜ    ·    Gain to Recover = DD / (1 − DD)',
    terms: [
      ['Peakₜ', 'Running highest portfolio value achieved up to time t'],
      ['Max Drawdown', 'Deepest peak-to-trough percentage drop across the entire history'],
      ['DD / (1 − DD)', 'Non-linear gain required to climb back to the previous high'],
    ],
    takeaways: [
      '<b>Preventing deep drawdowns matters more than chasing top-tick gains:</b> avoiding −50% saves years of dead recovery time.',
      '<b>Drawdown duration (time underwater)</b> tests investor psychology — many abandon good strategies right near the trough.',
      '<b>Calmar ratio</b> (CAGR / Max Drawdown) pairs return directly against peak-to-trough pain.',
    ],
    quiz: [
      {
        q: 'Your portfolio drops −50% from its peak. What percentage gain from the bottom is required just to break even?',
        opts: ['+50%', '+100%', '+200%'],
        ans: 1,
        why: 'From $100 to $50 is −50%; climbing from $50 back to $100 requires +$50 / $50 = +100%.',
      },
      {
        q: 'What does an “underwater chart” display?',
        opts: ['Cumulative percentage loss below the running previous peak at every point in time', 'Daily trading volume', 'The correlation with bonds'],
        ans: 0,
        why: 'It sits at 0% whenever the portfolio makes new highs and dips below 0% during drawdowns.',
      },
    ],
  },

  '8.4': {
    heading: 'Measuring extra return earned per unit of volatility',
    intro: [
      'A portfolio returning +14% sounds better than one returning +9% — until you discover the first had 30% volatility and the second had 8%. The <b>Sharpe Ratio</b> levels the playing field by dividing <b>excess return above cash (μ − Rf)</b> by <b>volatility (σ)</b>.',
      'Geometrically, on a risk-return chart, the Sharpe ratio is simply the <b>slope of the straight line</b> connecting the risk-free rate (0, Rf) to your portfolio (σ, μ). Steeper line = higher risk-adjusted efficiency!',
    ],
    vizTitle: 'Hunt for the steepest Capital Allocation Line',
    vizLead: 'Adjust expected return μ, volatility σ, and risk-free rate Rf. Watch the slope of the gold line tilt and compare it against common Sharpe benchmarks.',
    formula: 'Sharpe = (E[Rₚ] − Rf) / σₚ',
    terms: [
      ['E[Rₚ] − Rf', 'Excess return earned above risk-free Treasury bills'],
      ['σₚ', 'Annualized volatility of portfolio returns'],
      ['Slope', 'Geometrically, Sharpe is the rise-over-run from (0, Rf) to (σₚ, E[Rₚ])'],
    ],
    takeaways: [
      '<b>Rule of thumb for long-term portfolios:</b> ~0.4–0.6 is typical for broad equities; ~0.8–1.0 is strong for diversified multi-asset portfolios.',
      '<b>With leverage or cash, the highest-Sharpe portfolio dominates all others:</b> mixing it with cash lets you dial any volatility along the steepest possible line.',
      '<b>Beware inflated Sharpe ratios</b> on illiquid or short-volatility strategies with hidden negative skew.',
    ],
    quiz: [
      {
        q: 'Portfolio A has μ = 11%, σ = 16%. Portfolio B has μ = 8%, σ = 8%. If Rf = 3%, which has the higher Sharpe ratio?',
        opts: ['Portfolio A (Sharpe 0.50)', 'Portfolio B (Sharpe 0.63)', 'They are equal'],
        ans: 1,
        why: 'Sharpe A = (11 − 3)/16 = 0.50; Sharpe B = (8 − 3)/8 = 0.625 — Portfolio B earns more excess return per unit of risk.',
      },
      {
        q: 'Geometrically, what is the Sharpe ratio on a Volatility (x) vs. Return (y) chart?',
        opts: ['The area under the curve', 'The slope of the line from the risk-free rate (0, Rf) to the portfolio', 'The y-intercept'],
        ans: 1,
        why: 'Rise / run = (E[Rₚ] − Rf) / (σₚ − 0) = Sharpe ratio.',
      },
    ],
  },

  '8.5': {
    heading: 'When panic hits, correlations jump toward +1',
    intro: [
      'A portfolio that looks beautifully diversified in calm markets can unravel overnight in a crisis. Why? Because <b>correlations are not constant</b>: during forced liquidations and margin calls, investors sell everything risky at once — pushing cross-asset correlations sharply higher.',
      '<b>Stress testing</b> intentionally breaks your calm-market covariance matrix by spiking volatilities and correlations simultaneously, revealing whether your portfolio truly survives a panic.',
    ],
    vizTitle: 'Toggle Calm Market vs. Crisis Regime and watch risk ignite',
    vizLead: 'Flip between Calm and Crisis regimes for a 4-asset equity/credit/bond portfolio. Watch correlations converge upward and portfolio volatility jump.',
    formula: 'σ²_crisis = wᵀ Σ_crisis w    where    ρᵢⱼ(crisis) ≫ ρᵢⱼ(calm)',
    terms: [
      ['Σ_calm', 'Normal-weather covariance matrix estimated from quiet years'],
      ['Σ_crisis', 'Stressed covariance matrix with elevated σ and converging correlations'],
      ['True safe haven', 'Assets (like high-grade Treasuries or cash) whose correlation stays ≤ 0 in panics'],
    ],
    takeaways: [
      '<b>“In a crisis, the only thing that goes up is correlation”</b> — risk assets that looked independent in bull markets often crash together.',
      '<b>Test both historical crises</b> (2008, 2020, 2022) and hypothetical shocks (rates +3%, equity −35%).',
      '<b>True resilience requires assets with different economic drivers,</b> not just 10 correlated tech stocks.',
    ],
    quiz: [
      {
        q: 'Why can a portfolio’s volatility surge far more than individual asset volatilities during a market panic?',
        opts: ['Because pairwise correlations between risky assets jump upward at the same time, erasing diversification', 'Because portfolio weights suddenly change to 200%', 'Because risk-free rates drop'],
        ans: 0,
        why: 'Higher off-diagonal correlations ρᵢⱼ increase every cross-term 2wᵢwⱼρᵢⱼσᵢσⱼ inside portfolio variance.',
      },
      {
        q: 'What is the primary goal of portfolio stress testing?',
        opts: ['Maximizing backtested bull-market returns', 'Discovering hidden vulnerabilities under extreme correlation and volatility regimes before a crisis hits', 'Eliminating the need for bonds'],
        ans: 1,
        why: 'Stress tests probe how a portfolio behaves when normal statistical assumptions break down.',
      },
    ],
  },

  '9.1': {
    heading: 'Return averages linearly — risk bends inward',
    intro: [
      'Combine two assets with weights w and (1 − w). Portfolio expected return is a simple straight-line average: <b>μₚ = w μ_A + (1 − w) μ_B</b>. Put 50% in an 8% asset and 50% in a 4% asset, and you get exactly 6%.',
      'Portfolio <b>risk (σₚ)</b>, however, is <i>not</i> a straight-line average whenever correlation ρ < 1! Because variances include the cross-term <b>2 w(1−w) ρ σ_A σ_B</b>, the combined volatility is strictly <b>lower</b> than the weighted average of the two volatilities.',
    ],
    vizTitle: 'Slide the weight mix between Stocks and Bonds',
    vizLead: 'Drag weight w from 0% Bonds to 100% Stocks. Watch the gold portfolio dot travel along a curved arc — achieving lower risk than the straight dashed line.',
    formula: 'μₚ = wμₐ + (1−w)μᵦ    ·    σₚ = √[ w²σₐ² + (1−w)²σᵦ² + 2w(1−w)ρσₐσᵦ ]',
    terms: [
      ['w, 1 − w', 'Portfolio weights summing to 100%'],
      ['2w(1−w)ρσₐσᵦ', 'Diversification cross-term — smaller ρ pulls σₚ down'],
      ['Curvature', 'The inward bend is the literal “free lunch” of diversification'],
    ],
    takeaways: [
      '<b>Adding a small slice of a volatile asset (e.g., 20% stocks) to 100% bonds can actually <i>lower</i> total risk</b> while raising return!',
      '<b>Return is linear in weights; risk is concave/curved</b> — this geometry drives all of Modern Portfolio Theory.',
      '<b>Weights sum to 1 (100%)</b> in a fully invested, unlevered portfolio.',
    ],
    quiz: [
      {
        q: 'Asset A has σ = 16% and Asset B has σ = 16%, with correlation ρ = 0. What is the volatility of a 50/50 mix?',
        opts: ['16.0%', '11.3% (16% / √2)', '8.0%'],
        ans: 1,
        why: 'σₚ = √(0.25·16² + 0.25·16² + 0) = √(0.5)·16% ≈ 11.3% — a 29% risk drop with zero return loss!',
      },
      {
        q: 'How does expected return behave as you vary weights between two assets?',
        opts: ['It moves linearly along the weighted average of the two returns', 'It drops below both assets’ returns', 'It depends on correlation ρ'],
        ans: 0,
        why: 'Expected value is strictly linear and completely independent of correlation.',
      },
    ],
  },

  '9.2': {
    heading: 'Bending the risk curve until volatility disappears',
    intro: [
      'Harry Markowitz famously called diversification <b>“the only free lunch in finance”</b>. Everything depends on one dial: the correlation <b>ρ</b> between assets.',
      'At ρ = +1, the risk-return frontier is a rigid straight line (zero diversification). As you dial ρ down toward 0, the curve bows sharply left toward lower risk. At ρ = −1, the curve touches the vertical axis — meaning a specific blend achieves <b>zero risk</b>!',
    ],
    vizTitle: 'Bend correlation ρ from +1 down to −1',
    vizLead: 'Drag the correlation slider ρ between Asset A and Asset B. Watch the curve bow inward toward lower volatility — hitting σ = 0% at ρ = −1.',
    formula: 'ρ = +1  ⇒  σₚ = wσₐ + (1−w)σᵦ    |    ρ = −1  ⇒  σₚ = |wσₐ − (1−w)σᵦ|',
    terms: [
      ['ρ = +1', 'Straight line — risk is just the weighted average, no free lunch'],
      ['ρ = 0', 'Noticeable inward bow — independent swings partially cancel'],
      ['ρ = −1', 'Perfect hedge — risk hits 0% when w = σᵦ / (σₐ + σᵦ)'],
    ],
    takeaways: [
      '<b>Correlation is the engine of diversification:</b> adding a 10th asset with ρ = 0.95 helps far less than adding 1 asset with ρ = 0.0.',
      '<b>Even mildly correlated assets (ρ = +0.4) still bend the frontier left,</b> cutting risk for free.',
      '<b>At ρ = −1,</b> the minimum-variance portfolio eliminates volatility entirely.',
    ],
    quiz: [
      {
        q: 'At what correlation ρ does diversification completely fail to reduce portfolio volatility below the weighted average?',
        opts: ['ρ = 0', 'ρ = +1', 'ρ = −1'],
        ans: 1,
        why: 'When ρ = +1, assets move in exact lockstep and σₚ = wσₐ + (1−w)σᵦ (a straight line).',
      },
      {
        q: 'What happens to the two-asset risk-return curve as correlation ρ decreases from +0.8 down to −0.5?',
        opts: ['It bows further to the left, offering lower volatility at the same expected return', 'It bows to the right, increasing risk', 'It stays unchanged'],
        ans: 0,
        why: 'Lower ρ reduces the 2w(1−w)ρσₐσᵦ cross-term, shifting every mixed portfolio left toward lower risk.',
      },
    ],
  },

  '9.3': {
    heading: 'Every feasible mix forms a cloud — only the top edge is efficient',
    intro: [
      'With 4 or 5 assets, there are infinitely many possible weight combinations. Plot thousands of them by Volatility (x) and Expected Return (y), and they fill a distinctive bullet-shaped region called the <b>feasible set</b>.',
      'Any portfolio sitting in the interior is <b>dominated</b>: you can move straight up (higher return for the exact same risk) or straight left (lower risk for the exact same return). The glowing upper-left boundary is the <b>Efficient Frontier</b>.',
    ],
    vizTitle: 'Throw random portfolios and watch the frontier emerge',
    vizLead: 'Click to throw 40, 200, or 800 random portfolios onto the risk-return plane. Watch the sharp teal Efficient Frontier crystallize along the upper-left boundary.',
    formula: 'min_w  wᵀ Σ w    subject to   wᵀ μ = μ_target,   Σ wᵢ = 1',
    terms: [
      ['Feasible set', 'All achievable (σ, μ) pairs from valid portfolio weights'],
      ['Efficient Frontier', 'Upper-left envelope offering maximum return for every risk level'],
      ['Dominated portfolio', 'Any interior point beaten in both risk and return by the frontier'],
    ],
    takeaways: [
      '<b>No rational risk-averse investor chooses an interior portfolio</b> when a frontier portfolio offers higher return at the same volatility.',
      '<b>The bottom half of the bullet is inefficient:</b> for the same volatility, the upper branch always pays higher return.',
      '<b>Adding an uncorrelated new asset class</b> pushes the entire Efficient Frontier upward and to the left.',
    ],
    quiz: [
      {
        q: 'Why is a portfolio sitting inside the middle of the feasible cloud considered “inefficient”?',
        opts: ['Because its weights don’t sum to 100%', 'Because another valid mix on the upper edge achieves higher expected return for the exact same risk', 'Because it owns too many bonds'],
        ans: 1,
        why: 'Portfolios on the Efficient Frontier strictly dominate interior portfolios.',
      },
      {
        q: 'Which part of the bullet-shaped boundary is the Efficient Frontier?',
        opts: ['The upper-left edge above the minimum-variance point', 'The lower-right edge', 'Only the single highest-volatility asset'],
        ans: 0,
        why: 'Above the minimum-variance point, every step right rewards extra risk with the maximum possible return.',
      },
    ],
  },

  '9.4': {
    heading: 'Two landmarks on the frontier: safest possible, and steepest Sharpe',
    intro: [
      'Every point on the Efficient Frontier is mathematically optimal for some level of risk tolerance, yet two portfolios stand out above all others:',
      '1) The <b>Global Minimum Variance Portfolio (GMVP)</b> sits at the leftmost nose of the frontier — lowest possible risk, and it requires <b>zero expected-return guesses</b>! 2) The <b>Tangency (Max Sharpe) Portfolio</b> is the exact point where a ray from the risk-free rate touches the frontier, delivering the highest excess return per unit of risk.',
    ],
    vizTitle: 'Inspect GMVP and swing the Capital Market Line to Max Sharpe',
    vizLead: 'Switch between the Global Minimum Variance Portfolio, the Max Sharpe Tangency Portfolio, and an Interior mix. Adjust Rf to see how the tangency point shifts.',
    formula: 'Tangency Portfolio = argmax_w  (wᵀμ − Rf) / √(wᵀΣw)',
    terms: [
      ['GMVP', 'Leftmost frontier point — minimizes wᵀΣw without needing μ'],
      ['Tangency (Max Sharpe)', 'Highest risk-adjusted slope from (0, Rf) to the frontier'],
      ['Capital Market Line (CML)', 'Straight line mixing cash (Rf) with the Tangency Portfolio'],
    ],
    takeaways: [
      '<b>Two-Fund Separation Theorem:</b> with a risk-free asset, every investor ideally holds a mix of just two things — cash and the Max Sharpe portfolio!',
      '<b>GMVP often outperforms Max Sharpe out-of-sample</b> because it avoids noisy expected-return inputs.',
      '<b>Raising the risk-free rate Rf</b> shifts the tangency point further up the frontier toward higher-return assets.',
    ],
    quiz: [
      {
        q: 'Why does the Global Minimum Variance Portfolio (GMVP) often hold up well in real-world out-of-sample tests?',
        opts: ['It relies only on the covariance matrix Σ and avoids noisy expected-return forecasts μ', 'It puts 100% into the highest-return stock', 'It ignores correlations'],
        ans: 0,
        why: 'Covariances are far easier to estimate reliably than expected returns.',
      },
      {
        q: 'What is the Capital Market Line (CML)?',
        opts: ['The line connecting the risk-free rate to the Max Sharpe tangency portfolio', 'The historical price chart of the S&P 500', 'The horizontal zero-return line'],
        ans: 0,
        why: 'Combining cash (Rf) with the Max Sharpe portfolio traces a straight line dominating every other risky mix.',
      },
    ],
  },

  '9.5': {
    heading: 'Real-world rules reshape — and often improve — the frontier',
    intro: [
      'Unconstrained Markowitz optimization loves extreme bets: “short −140% Bonds, buy +210% Tech!” In reality, portfolios face <b>constraints</b>: long-only (wᵢ ≥ 0), maximum position caps (e.g., max 40% in any asset), or minimum bond floors.',
      'Mathematically, adding constraints shrinks the feasible set and shifts the frontier slightly inward. Yet in practice, <b>position caps act as guardrails against estimation error</b>, often producing much healthier real-world portfolios!',
    ],
    vizTitle: 'Switch constraints on and watch the frontier reshape',
    vizLead: 'Toggle real-world portfolio rules (Max 40% per asset, Min 25% Bonds) and compare the constrained frontier (gold) against the unconstrained long-only frontier (dashed teal).',
    formula: 'Σ wᵢ = 1,   wᵢ ≥ 0,   wᵢ ≤ w_max,   w_bonds ≥ w_min',
    terms: [
      ['Long-only (wᵢ ≥ 0)', 'Bans short-selling; keeps weights between 0% and 100%'],
      ['Position cap (w_max)', 'Prevents dangerous concentration in a single asset'],
      ['Shadow cost', 'Slight drop in in-sample Sharpe traded for massive real-world robustness'],
    ],
    takeaways: [
      '<b>Constraints always reduce or preserve in-sample optimality</b> (you can’t improve an optimum by removing choices) — yet they frequently <i>improve</i> out-of-sample performance.',
      '<b>Weight caps act as implicit shrinkage</b> against noisy inputs.',
      '<b>Turnover and tax constraints</b> are critical in live institutional rebalancing.',
    ],
    quiz: [
      {
        q: 'When you add a strict constraint (like “max 35% in any asset”) to an optimizer, what happens to the theoretical in-sample Efficient Frontier?',
        opts: ['It shifts outward to higher returns and lower risk', 'It shifts inward or stays equal, because feasible choices were restricted', 'It becomes a vertical line'],
        ans: 1,
        why: 'Removing feasible weight vectors can never raise the theoretical in-sample maximum.',
      },
      {
        q: 'Why do practitioners intentionally add weight caps even though they lower theoretical in-sample Sharpe?',
        opts: ['Because caps prevent noisy input errors from creating extreme, fragile single-asset bets', 'Because caps guarantee 0% volatility', 'Because caps raise expected returns'],
        ans: 0,
        why: 'Guardrails stop the optimizer from over-concentrating on whichever asset had a lucky recent sample.',
      },
    ],
  },

  '9.6': {
    heading: 'Why tiny return errors can wreck Markowitz weights — and how shrinkage calms them',
    intro: [
      'Classic mean-variance optimization is infamously an <b>“error maximizer”</b>. Because it tries to exploit every tiny difference in expected return, bumping one asset’s estimated return by just +1.5% (well inside statistical noise!) can make the optimizer swing its weight from 10% to 75%!',
      'The cure is <b>shrinkage</b> (James–Stein / Ledoit–Wolf): blending raw noisy estimates toward a calm prior (like the grand average return or equal-weight benchmark) stabilizes weights dramatically.',
    ],
    vizTitle: 'Shake expected returns and calm the optimizer with shrinkage',
    vizLead: 'Press “Shake Return Estimates (±1.5%)” to watch unconstrained weights whipsaw wildly. Then dial up the Shrinkage slider λ to stabilize the allocation.',
    formula: 'μ_shrunk = (1 − λ) · μ_sample + λ · μ_prior',
    terms: [
      ['μ_sample', 'Noisy historical sample mean return'],
      ['λ (shrinkage)', 'Blend factor (0 = raw noisy optimizer, 1 = calm prior)'],
      ['Weight turnover', 'How violently allocations jump when inputs wiggle slightly'],
    ],
    takeaways: [
      '<b>Unregularized Markowitz weights are hyper-sensitive to μ</b> — small errors produce absurd corner portfolios.',
      '<b>Shrinkage trades a tiny bit of bias for a massive drop in estimation variance.</b>',
      '<b>Resampled optimization, Ledoit–Wolf covariance shrinkage, and Black–Litterman</b> all solve this exact fragility.',
    ],
    quiz: [
      {
        q: 'Why is naive mean-variance optimization often called an “error maximizer”?',
        opts: ['It overweights whichever assets happen to have positively biased return estimates and underweights negative errors', 'It cannot compute square roots', 'It always chooses equal weights'],
        ans: 0,
        why: 'The optimizer aggressively chases the largest noisy return estimates and smallest noisy variances.',
      },
      {
        q: 'What does applying shrinkage (λ > 0) to expected return inputs accomplish?',
        opts: ['Pulls extreme noisy estimates toward a stable prior, reducing erratic weight swings', 'Doubles portfolio volatility', 'Removes all bonds from the portfolio'],
        ans: 0,
        why: 'Shrinkage dampens sampling noise so small data perturbations don’t whipsaw portfolio weights.',
      },
    ],
  },

  '9.7': {
    heading: 'Balancing risk instead of dollars — and blending your own market views',
    intro: [
      'A classic <b>60% Stocks / 40% Bonds</b> portfolio looks balanced in dollars — until you compute each asset’s <b>contribution to total risk</b>. Because stocks are ~3× more volatile than bonds, equities actually drive nearly <b>90% of a 60/40 portfolio’s risk</b>!',
      '<b>Risk Parity</b> allocates weights so every asset class contributes an <i>equal share of total portfolio risk</i>. Meanwhile, <b>Black–Litterman</b> starts from the calm market equilibrium and smoothly blends in your personal views according to your conviction.',
    ],
    vizTitle: 'Compare Dollar Weights vs. Risk Contribution (60/40 vs. Risk Parity)',
    vizLead: 'Switch between 60/40 Classic and Risk Parity to see the stark difference between capital allocation (dollars) and actual risk contribution (% of variance).',
    formula: 'RCᵢ = wᵢ · (Σw)ᵢ / σₚ    ·    Risk Parity sets  RC₁ = RC₂ = … = RCₙ',
    terms: [
      ['Dollar weight wᵢ', 'Fraction of capital invested in asset i'],
      ['Risk contribution RCᵢ', 'Exact share of total portfolio volatility driven by asset i'],
      ['Black–Litterman', 'Bayesian blend of market-implied equilibrium returns with investor conviction'],
    ],
    takeaways: [
      '<b>60/40 is a ~90% equity-risk portfolio in disguise</b> — bonds barely move the needle on daily P&L unless weighted much higher.',
      '<b>Risk Parity achieves genuine balance across growth and defensive regimes</b> (often using modest leverage on bonds to match target returns).',
      '<b>Black–Litterman avoids Markowitz blow-ups</b> by anchoring expected returns to market cap weights unless you express explicit conviction.',
    ],
    quiz: [
      {
        q: 'In a traditional 60% Stocks (σ=16%) / 40% Bonds (σ=6%) portfolio, roughly what share of total portfolio risk comes from Stocks?',
        opts: ['Exactly 60%', 'Roughly 88–92%', 'Roughly 40%'],
        ans: 1,
        why: 'Risk contribution scales with both weight and volatility squared; equities dominate total variance.',
      },
      {
        q: 'What is the core objective of a Risk Parity portfolio?',
        opts: ['Put equal dollars into every asset', 'Equalize each asset’s contribution to total portfolio risk', 'Hold 100% of the highest-returning asset'],
        ans: 1,
        why: 'Risk Parity allocates more capital to lower-volatility assets so no single asset dominates total risk.',
      },
    ],
  },

  '9.8': {
    heading: 'The past is dangerously easy to overfit — only unseen data counts',
    intro: [
      'Test 200 parameter combinations on historical data and the winner will look like a straight line upward. That is <b>backtest overfitting</b>: memorizing past noise instead of discovering a real edge. The moment it hits live unseen data, performance collapses.',
      'Meanwhile, disciplined <b>periodic rebalancing</b> (trimming winners back to target weights and buying laggards) keeps risk on target and harvests volatility without chasing yesterday’s fads.',
    ],
    vizTitle: 'Race an Overfit Strategy vs. Rebalanced Portfolio on unseen data',
    vizLead: 'In the historical training window (Years 1–5), the Overfit Strategy looks unstoppable. Press “Reveal Unseen Future (Years 6–10)” to see what happens out-of-sample.',
    formula: 'Out-of-Sample Reality  ≪  In-Sample Best of K Overfit Trials',
    terms: [
      ['In-sample', 'Historical window used to tune parameters — prone to hindsight bias'],
      ['Out-of-sample', 'Unseen future data — the only honest test of a portfolio rule'],
      ['Rebalancing', 'Resetting drifted weights back to target risk budgets on a schedule'],
    ],
    takeaways: [
      '<b>Always hold out unseen test data</b> — and distrust any strategy with dozens of finely tuned rules.',
      '<b>Simpler, well-diversified, periodically rebalanced portfolios</b> consistently outlast over-engineered backtests.',
      '<b>Next step:</b> take everything you’ve learned across all 9 modules into the live <b>Portfolio Lab</b>!',
    ],
    quiz: [
      {
        q: 'Why does picking the best of 500 backtested strategies almost always disappoint in live trading?',
        opts: ['Because testing hundreds of variants selects whichever curve best fit random past noise (overfitting)', 'Because markets stop moving once you invest', 'Because rebalancing causes losses'],
        ans: 0,
        why: 'Multiple testing guarantees some random rules look extraordinary in-sample purely by chance.',
      },
      {
        q: 'What is the primary risk-management benefit of periodic portfolio rebalancing?',
        opts: ['It prevents high-volatility winners from quietly drifting to dominate your entire portfolio risk', 'It eliminates all market drawdowns', 'It predicts next month’s top stock'],
        ans: 0,
        why: 'Without rebalancing, equities grow to an ever-larger share of the portfolio, silently increasing crash risk.',
      },
    ],
  },
};
