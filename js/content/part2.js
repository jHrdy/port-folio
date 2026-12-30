// Educational content for Modules 4, 5, and 6 (Sampling, Comovement, Market Returns).

export const CONTENT_2 = {
  '4.1': {
    heading: 'You never see the true curve — only a finite sample',
    intro: [
      'In finance, the true data-generating process (the <b>population</b>, with parameters μ and σ) is invisible. All you ever observe is a finite <b>sample</b> of historical days, giving sample estimates x̄ and s.',
      'Small samples are treacherous: 10 random days drawn from a +0.1% mean process can easily average −0.6%, tricking an analyst into rejecting a good asset or chasing a lucky one.',
    ],
    vizTitle: 'Buy sample points and watch the estimate settle',
    vizLead: 'Increase sample size n from 5 up to 400 and redraw samples. Compare your noisy sample histogram and mean x̄ against the hidden population bell.',
    formula: 'x̄ = (1/n) Σ xᵢ    →    estimates true population mean μ',
    terms: [
      ['μ, σ', 'True (unknown) population parameters'],
      ['x̄, s', 'Sample estimates computed from n observed data points'],
      ['Sampling error', 'The random gap x̄ − μ that shrinks only as n grows'],
    ],
    takeaways: [
      '<b>Parameter vs. statistic:</b> Greek letters (μ, σ) denote hidden truths; Roman letters (x̄, s) denote noisy estimates from data.',
      '<b>Small samples lie:</b> a 1-year fund track record (12 monthly points) is dominated by luck.',
      '<b>Always ask “how big was n?”</b> before trusting any reported average return or Sharpe ratio.',
    ],
    quiz: [
      {
        q: 'If you draw two different samples of n = 15 days from the exact same population, their sample means x̄ will:',
        opts: ['Always equal the exact population mean μ', 'Differ from each other and from μ due to sampling error', 'Always be positive'],
        ans: 1,
        why: 'Finite samples contain random fluctuations around the true population mean.',
      },
      {
        q: 'Which notation represents a hidden population parameter rather than a sample estimate?',
        opts: ['μ (mu)', 'x̄ (x-bar)', 's'],
        ans: 0,
        why: 'Greek letters (μ, σ) denote population parameters; x̄ and s denote sample statistics.',
      },
    ],
  },

  '4.2': {
    heading: 'Averages settle down as observations accumulate',
    intro: [
      'The <b>Law of Large Numbers (LLN)</b> guarantees that as you average more independent draws from a distribution with finite mean μ, the sample average x̄ converges toward μ.',
      'Critically, the LLN governs <b>averages</b>, not sums — and convergence is proportional to 1/√n. Early paths fan out wildly before slowly pinching into a narrow funnel around μ.',
    ],
    vizTitle: 'Watch 10 independent sample averages funnel toward μ',
    vizLead: 'Adjust volatility σ or re-simulate 10 parallel histories over 300 periods. Higher volatility widens the funnel and delays convergence.',
    formula: 'x̄ₙ = (1/n) Σᵢ₌₁ⁿ Xᵢ  →  μ    as n → ∞',
    terms: [
      ['x̄ₙ', 'Running average after n independent observations'],
      ['μ', 'True underlying expected value'],
      ['±σ / √n', 'Standard error envelope showing how quickly uncertainty shrinks'],
    ],
    takeaways: [
      '<b>Diversification is the LLN across assets:</b> averaging many independent bets narrows uncertainty around the expected return.',
      '<b>High volatility slows learning:</b> an asset with 2× higher σ requires 4× more data to pin down its average with equal precision.',
      '<b>Beware the “Law of Small Numbers”:</b> assuming 5–10 observations already reflect the true average.',
    ],
    quiz: [
      {
        q: 'To cut the standard error of a sample mean in half, how many times more observations do you need?',
        opts: ['2× as many', '4× as many', '10× as many'],
        ans: 1,
        why: 'Standard error is σ / √n, so dividing error by 2 requires multiplying n by 2² = 4.',
      },
      {
        q: 'The Law of Large Numbers applies to:',
        opts: ['The running average x̄ₙ as n grows large', 'Guaranteeing the next single outcome cancels previous ones', 'Distributions without a finite mean'],
        ans: 0,
        why: 'LLN describes how averages stabilize over many draws; individual draws remain independent.',
      },
    ],
  },

  '4.3': {
    heading: 'Why averages of almost any shape turn into a bell',
    intro: [
      'The <b>Central Limit Theorem (CLT)</b> is the crown jewel of probability theory: take almost any distribution with finite variance — flat, heavily skewed, or even U-shaped — and average <i>n</i> independent draws. As <i>n</i> grows, the distribution of those sample averages becomes <b>Normal</b>.',
      'This explains why bell curves appear everywhere in nature and finance: whenever an outcome is the sum of many small, independent influences, the CLT pulls its shape toward a Gaussian bell.',
    ],
    vizTitle: 'Transform a wild parent shape into a bell curve',
    vizLead: 'Choose a non-normal parent shape (Uniform, Right-Skewed, or U-Shaped) and slide sample size n from 1 up to 25. Watch the sampling histogram of means morph into a bell.',
    formula: '√n · (x̄ₙ − μ) / σ  →  N(0, 1)    as n grows',
    terms: [
      ['Parent shape', 'Original distribution of individual draws Xᵢ (need not be Normal)'],
      ['x̄ₙ', 'Average of n independent draws from the parent'],
      ['σ / √n', 'Standard deviation of the resulting Normal bell of sample means'],
    ],
    takeaways: [
      '<b>Averages are much more Normal than raw data:</b> monthly or annual returns look closer to Normal than 1-minute returns.',
      '<b>Two caveats break the CLT:</b> strong dependence across draws (like correlated assets in a crisis) or infinite variance (extreme power-law tails).',
      '<b>Standard error σ/√n</b> directly quantifies how tight the bell of sample means becomes.',
    ],
    quiz: [
      {
        q: 'You repeatedly average n = 25 independent draws from a heavily right-skewed distribution. What shape will the histogram of those averages have?',
        opts: ['Uniform and flat', 'Nearly symmetric and bell-shaped (Normal)', 'Identical to the skewed parent'],
        ans: 1,
        why: 'By the Central Limit Theorem, sums and averages of independent finite-variance draws converge to Normal.',
      },
      {
        q: 'As sample size n increases from 4 to 16, what happens to the width (standard deviation) of the distribution of sample means?',
        opts: ['It doubles', 'It shrinks to half', 'It stays identical'],
        ans: 1,
        why: 'The spread of x̄ₙ is σ / √n, so increasing n by 4× shrinks width by √4 = 2×.',
      },
    ],
  },

  '4.4': {
    heading: 'What “95% confident” actually means',
    intro: [
      'A single point estimate like “expected return = 8.2%” hides how uncertain that number is. A <b>95% confidence interval</b> builds a bracket x̄ ± 1.96 · (s / √n) around the sample mean.',
      'Here is the subtle frequentist meaning: the true μ is fixed — it is the <b>interval</b> that jumps randomly from sample to sample. If you repeat the procedure 100 times, roughly 95 of those intervals will straddle the true μ, and about 5 will miss completely.',
    ],
    vizTitle: 'Launch 40 confidence intervals and spot the misses',
    vizLead: 'Switch confidence level (80%, 90%, 95%, 99%) or draw a fresh batch of 40 intervals. Teal brackets capture true μ; coral brackets miss.',
    formula: 'CI = x̄ ± z_(α/2) · (s / √n)',
    terms: [
      ['z_(α/2)', 'Critical multiplier: 1.28 (80%), 1.64 (90%), 1.96 (95%), 2.58 (99%)'],
      ['s / √n', 'Standard error of the sample mean'],
      ['Coverage rate', 'Long-run share of intervals that contain the true parameter μ'],
    ],
    takeaways: [
      '<b>Higher confidence = wider interval:</b> 99% confidence requires a much wider bracket than 80% confidence.',
      '<b>Even a 95% CI misses 1 time in 20:</b> test 20 trading strategies and one will look “statistically significant” purely by luck.',
      '<b>Wider intervals warn you</b> when data is too noisy to make aggressive portfolio bets.',
    ],
    quiz: [
      {
        q: 'If you increase the confidence level from 90% to 99% on the exact same sample, what happens to the interval?',
        opts: ['It becomes wider', 'It becomes narrower', 'It stays the exact same width'],
        ans: 0,
        why: 'Higher certainty requires a larger z-multiplier (2.58 vs 1.64), widening the bracket.',
      },
      {
        q: 'In 100 independent studies each building a 95% confidence interval for true μ, roughly how many intervals will miss μ?',
        opts: ['0', 'About 5', 'About 50'],
        ans: 1,
        why: 'A 95% CI procedure captures true μ 95% of the time and misses roughly 5% of the time.',
      },
    ],
  },

  '4.5': {
    heading: 'Why average returns are brutally hard to estimate',
    intro: [
      'In portfolio optimization, you need two ingredients: expected returns (μ) and volatility/covariance (σ). Here is the uncomfortable asymmetry of financial statistics — often called <b>Merton’s Blur</b>: sampling more frequently (daily instead of yearly) pins down <b>volatility</b> very accurately, yet does <i>nothing</i> to improve your estimate of <b>mean return</b>!',
      'Only total calendar time T reduces mean-return error: SE(μ̂) = σ / √T. With typical equity volatility σ = 18%, even <b>10 years</b> of data leaves a ±11% confidence band around average return.',
    ],
    vizTitle: 'Add decades of history and watch the doubt shrink slowly',
    vizLead: 'Slide calendar years T from 1 to 100 and tune asset volatility σ. Notice how many decades it takes before the 95% confidence band even excludes 0% return.',
    formula: 'SE(μ̂) = σ / √T    ⇒    95% CI = μ̂ ± 1.96 · (σ / √T)',
    terms: [
      ['T', 'Total length of history in years (higher frequency does NOT shrink SE of μ)'],
      ['σ', 'Annualized volatility of the asset'],
      ['μ̂', 'Estimated annualized return (true μ assumed +8% in the chart)'],
    ],
    takeaways: [
      '<b>Volatility is easy to estimate; mean return is nearly impossible</b> over 3–5 year horizons.',
      '<b>This is why naive Markowitz optimization breaks:</b> tiny estimation errors in μ dominate the optimizer’s weights.',
      '<b>Practical fix:</b> rely more heavily on risk estimates (Min Variance, Risk Parity) or shrink return estimates toward a sensible prior.',
    ],
    quiz: [
      {
        q: 'An asset has annual volatility σ = 20%. With T = 4 years of history, what is the standard error of its estimated annual mean return?',
        opts: ['10% per year', '1% per year', '0.2% per year'],
        ans: 0,
        why: 'SE = σ / √T = 20% / √4 = 20% / 2 = 10% per year — giving a huge ±19.6% 95% confidence band!',
      },
      {
        q: 'Which improves your estimate of an asset’s true expected annual return μ?',
        opts: ['Switching from daily to 1-second price ticks over the same 2 years', 'Collecting more calendar years T of data', 'Multiplying all returns by 100'],
        ans: 1,
        why: 'Higher sampling frequency cancels out in the telescopic sum of returns; only longer calendar horizon T shrinks SE(μ̂).',
      },
    ],
  },

  '5.1': {
    heading: 'Signed rectangles reveal whether two assets move together',
    intro: [
      '<b>Covariance</b> measures whether two variables tend to be above their averages at the same time. Draw crosshairs at the means (x̄, ȳ) of a scatter plot: every point forms a rectangle from the center to (xᵢ, yᵢ).',
      'Points in the top-right and bottom-left quadrants have positive area product (xᵢ − x̄)(yᵢ − ȳ) > 0 (moving together). Points in the top-left and bottom-right have negative products (moving opposite). Covariance is simply the average signed area.',
    ],
    vizTitle: 'Color the scatter plot by positive and negative rectangles',
    vizLead: 'Slide the co-movement strength from −1 to +1. Watch teal (positive) and coral (negative) deviation rectangles compete to determine the sign of Cov(X, Y).',
    formula: 'Cov(X, Y) = [1 / (n − 1)] Σ (xᵢ − x̄)(yᵢ − ȳ)',
    terms: [
      ['(xᵢ − x̄)(yᵢ − ȳ)', 'Signed area of the rectangle from the center (x̄, ȳ) to point i'],
      ['Cov > 0', 'Assets tend to rise and fall together'],
      ['Cov < 0', 'Assets hedge each other — when one drops, the other tends to rise'],
    ],
    takeaways: [
      '<b>Covariance carries units</b> (e.g., %²), so its raw magnitude depends on how volatile X and Y are.',
      '<b>Negative covariance is gold for portfolios:</b> combining negatively covarying assets actively cancels variance.',
      '<b>Cov(X, X) = Var(X):</b> an asset’s covariance with itself is simply its variance.',
    ],
    quiz: [
      {
        q: 'If most points lie in the top-left (x < x̄, y > ȳ) and bottom-right (x > x̄, y < ȳ) quadrants, what is the sign of Cov(X, Y)?',
        opts: ['Positive', 'Negative', 'Exactly zero'],
        ans: 1,
        why: 'Opposite-sign deviations multiply to negative products, producing negative covariance.',
      },
      {
        q: 'Why is raw covariance hard to compare across two different asset pairs?',
        opts: ['Because it is scale-dependent and depends on each asset’s volatility', 'Because covariance is always between 0 and 1', 'Because it ignores negative returns'],
        ans: 0,
        why: 'Doubling the scale of X doubles Cov(X, Y) even though the strength of the link didn’t change.',
      },
    ],
  },

  '5.2': {
    heading: 'Standardizing covariance onto a clean −1 to +1 ruler',
    intro: [
      'Divide covariance by both standard deviations and the units vanish completely. The result is <b>Pearson correlation (ρ)</b>, always bounded between <b>−1</b> (perfect mirror opposites) and <b>+1</b> (perfect lockstep), with <b>0</b> meaning no linear relationship.',
      'Correlation is the single most important number in diversification: the lower ρ is between two holdings, the more their random swings cancel out inside a portfolio.',
    ],
    vizTitle: 'Explore correlation from −1 to +1 (and test your eye)',
    vizLead: 'Slide ρ to see how tightly a 60-day return cloud hugs a line, or click “Mystery ρ” to test your intuition by guessing the hidden correlation.',
    formula: 'ρ(X, Y) = Cov(X, Y) / (σₓ · σᵧ)    ∈ [−1, +1]',
    terms: [
      ['ρ = +1', 'Perfect positive linear lockstep — zero diversification benefit'],
      ['ρ = 0', 'Uncorrelated — independent linear movements'],
      ['ρ = −1', 'Perfect hedge — volatility can be eliminated completely'],
    ],
    takeaways: [
      '<b>Scale-invariant:</b> multiplying returns by 10 or switching currencies leaves ρ completely unchanged.',
      '<b>Moderate correlation (e.g., ρ = 0.3) still hides huge scatter</b> — humans routinely overestimate how tight ρ = 0.5 looks.',
      '<b>Portfolio diversification depends on ρ,</b> not just holding many ticker symbols.',
    ],
    quiz: [
      {
        q: 'Asset A and Asset B have Cov = 0.012, σ_A = 0.20, and σ_B = 0.15. What is their correlation ρ?',
        opts: ['0.40', '0.80', '0.12'],
        ans: 0,
        why: 'ρ = 0.012 / (0.20 × 0.15) = 0.012 / 0.030 = 0.40.',
      },
      {
        q: 'Which correlation between two stocks provides the strongest risk reduction in a portfolio?',
        opts: ['ρ = +0.90', 'ρ = +0.10', 'ρ = −0.60'],
        ans: 2,
        why: 'Negative correlation means losses in one asset tend to be offset by gains in the other.',
      },
    ],
  },

  '5.3': {
    heading: 'One summary number can hide completely different pictures',
    intro: [
      'Pearson correlation measures only <b>linear</b> relationships — and it is highly fragile to single outliers. A crisp U-shaped parabola y = x² has a perfect deterministic relationship, yet its Pearson correlation is <b>0.00</b>!',
      'Conversely, a completely random noise cloud with zero true relationship can suddenly display <b>ρ = +0.85</b> if a single extreme outlier sits far in the upper-right corner.',
    ],
    vizTitle: 'Break correlation with curves and single outliers',
    vizLead: 'Switch between an Outlier Trap, a Perfect Parabola (ρ ≈ 0!), and Regime Clusters. In Outlier mode, drag the single leverage point and watch ρ swing wildly.',
    formula: 'ρ = 0  ⇏  Independence    and    |ρ| ≈ 1  ⇏  Linear causation',
    terms: [
      ['Non-linear link', 'Strong curved relationships (like option payoffs) can have ρ = 0'],
      ['Leverage point', 'One extreme observation that hijacks the linear correlation calculation'],
      ['Anscombe’s insight', 'Always plot the scatter before trusting a correlation table'],
    ],
    takeaways: [
      '<b>Correlation ≠ independence:</b> options (straddles, gamma) have strong non-linear dependence with ρ ≈ 0.',
      '<b>One crisis month can dominate a 5-year correlation estimate</b> — inspect scatter plots and rank (Spearman) correlation too.',
      '<b>Spurious correlations</b> arise easily when correlating raw price levels instead of returns.',
    ],
    quiz: [
      {
        q: 'If Y = X² for symmetric values of X from −3 to +3, what is the Pearson correlation ρ(X, Y)?',
        opts: ['+1.0', '0.0', '−1.0'],
        ans: 1,
        why: 'Positive X gives positive slope and negative X gives negative slope; they cancel out to ρ = 0 despite a 100% exact formula.',
      },
      {
        q: 'How can a single extreme data point distort Pearson correlation?',
        opts: ['It cannot affect ρ because correlation is bounded by ±1', 'It can pull ρ from near 0 all the way above 0.8 (or flip its sign)', 'It always forces ρ to 0'],
        ans: 1,
        why: 'Because correlation uses squared deviations and cross-products, one far-out point dominates the sums.',
      },
    ],
  },

  '5.4': {
    heading: 'Finding the line that minimizes squared vertical errors',
    intro: [
      '<b>Ordinary Least Squares (OLS) linear regression</b> fits a straight line ŷ = α + βx through a scatter of points by minimizing the sum of <b>squared vertical residuals</b> (the distance from each point down to the line).',
      'In quantitative finance, this is the workhorse behind CAPM and factor investing: regress a stock’s returns on the market’s returns, and the slope is <b>beta (β)</b> while the intercept is <b>alpha (α)</b>.',
    ],
    vizTitle: 'Rotate the line to shrink the squared error boxes',
    vizLead: 'Adjust slope β and intercept α manually to minimize the Sum of Squared Errors (SSE), or click “Snap to OLS Optimum” to see the mathematical best fit.',
    formula: 'ŷ = α + βx    with    β = Cov(X, Y) / Var(X),   α = ȳ − βx̄',
    terms: [
      ['β (slope)', 'How much Y changes per 1-unit move in X (sensitivity / market beta)'],
      ['α (intercept)', 'Expected value of Y when X = 0 (excess return / alpha)'],
      ['R²', 'Fraction of Y’s variance explained by the linear line (equals ρ² in simple regression)'],
    ],
    takeaways: [
      '<b>OLS minimizes vertical errors (Y − ŷ)²,</b> predicting Y from X — swapping X and Y gives a different line.',
      '<b>β = ρ · (σᵧ / σₓ):</b> beta combines both correlation with the market and relative volatility.',
      '<b>High R² means tight fit,</b> but low R² in finance can still be enormously profitable if α is genuine.',
    ],
    quiz: [
      {
        q: 'What exact quantity does Ordinary Least Squares (OLS) regression minimize?',
        opts: ['The sum of raw residuals Σ(yᵢ − ŷᵢ)', 'The sum of squared vertical residuals Σ(yᵢ − ŷᵢ)²', 'The slope β'],
        ans: 1,
        why: 'OLS finds the unique α and β that minimize total squared vertical error.',
      },
      {
        q: 'In simple linear regression of stock returns on market returns, if ρ = 0.70, what is R²?',
        opts: ['0.70 (70%)', '0.49 (49%)', '0.35 (35%)'],
        ans: 1,
        why: 'In one-variable linear regression, R² = ρ² = 0.70² = 0.49.',
      },
    ],
  },

  '5.5': {
    heading: 'Capturing an entire market’s relationships in one symmetric table',
    intro: [
      'With 2 assets you only need one covariance. With 5 assets there are 10 pairs; with 500 stocks there are 124,750 pairs! A <b>covariance matrix (Σ)</b> organizes every variance along its diagonal and every pairwise covariance off the diagonal.',
      'The matrix is always <b>symmetric</b> (Σᵢⱼ = Σⱼᵢ) and <b>positive semi-definite</b> (no portfolio can have negative variance). Every modern portfolio optimizer takes Σ as its core risk input.',
    ],
    vizTitle: 'Click any heatmap cell to inspect the asset pair',
    vizLead: 'Select any cell in the 5×5 correlation/covariance matrix to display that pair’s underlying scatter plot, correlation ρ, and covariance value.',
    formula: 'Σᵢⱼ = Cov(Rᵢ, Rⱼ) = ρᵢⱼ σᵢ σⱼ    ·    Portfolio Var = wᵀ Σ w',
    terms: [
      ['Diagonal Σᵢᵢ', 'Each asset’s own variance σᵢ²'],
      ['Off-diagonal Σᵢⱼ', 'Co-movement between asset i and asset j — drives diversification'],
      ['wᵀ Σ w', 'Compact matrix formula for total portfolio variance'],
    ],
    takeaways: [
      '<b>In a large portfolio, off-diagonal covariances matter far more than individual variances:</b> N variances vs. N(N−1) covariance terms.',
      '<b>Estimation curse:</b> estimating N(N+1)/2 entries from limited history creates noisy matrices — motivating shrinkage and factor models.',
      '<b>Look for negative or low-correlation blocks</b> (like bonds or gold against equities) to stabilize wᵀΣw.',
    ],
    quiz: [
      {
        q: 'What sits along the main diagonal (row i = column i) of a covariance matrix Σ?',
        opts: ['Zeros', 'Each asset’s variance σᵢ²', 'Each asset’s expected return μᵢ'],
        ans: 1,
        why: 'Cov(Rᵢ, Rᵢ) = Var(Rᵢ) = σᵢ².',
      },
      {
        q: 'Why is every covariance matrix symmetric (Σᵢⱼ = Σⱼᵢ)?',
        opts: ['Because Cov(A, B) is always identical to Cov(B, A)', 'Because all stocks have equal volatility', 'Because correlations are always positive'],
        ans: 0,
        why: 'Multiplication in (x − x̄)(y − ȳ) is commutative, so order doesn’t matter.',
      },
    ],
  },

  '6.1': {
    heading: 'Why analysts convert prices into returns before doing math',
    intro: [
      'Raw stock prices wander over time ($20 ten years ago, $180 today) — they are <b>non-stationary</b>, meaning their average and scale keep drifting. Computing a mean or correlation on raw prices is statistically meaningless.',
      'Converting prices into <b>percentage returns</b> rₜ = (Pₜ − Pₜ₋₁) / Pₜ₋₁ strips away the dollar scale and trend, producing a roughly stationary series centered near zero that can be compared directly across any asset or decade.',
    ],
    vizTitle: 'Melt a wandering price chart into stationary returns',
    vizLead: 'Toggle between the Price Path, Daily Returns, and Return Histogram of the exact same 120-day series. Notice how wild price trends collapse into a clean return distribution.',
    formula: 'Rₜ = (Pₜ − Pₜ₋₁) / Pₜ₋₁ = (Pₜ / Pₜ₋₁) − 1',
    terms: [
      ['Pₜ', 'Asset price at time t (non-stationary, scale-dependent)'],
      ['Rₜ', 'Simple percentage return from t − 1 to t (scale-free)'],
      ['Stationarity', 'Stable statistical properties over time — required for distributions & regressions'],
    ],
    takeaways: [
      '<b>Never correlate raw stock prices:</b> two unrelated growing assets will look falsely correlated near +0.95 simply because both trend upward.',
      '<b>Returns make assets comparable:</b> a $15 stock and a $3,000 stock can be analyzed on the exact same percentage scale.',
      '<b>Total return includes dividends</b> — price-only charts understate long-run equity and bond returns.',
    ],
    quiz: [
      {
        q: 'Why do quantitative analysts model returns instead of raw price levels?',
        opts: ['Returns are scale-free and much closer to stationary over time', 'Prices are never positive', 'Returns are always larger numbers'],
        ans: 0,
        why: 'Percentage returns normalize dollar scale and remove trending non-stationarity.',
      },
      {
        q: 'If a stock closes at $80 yesterday and $84 today, what is its simple daily return?',
        opts: ['+4.0%', '+5.0%', '+4.8%'],
        ans: 1,
        why: '(84 − 80) / 80 = 4 / 80 = +0.05 = +5.0%.',
      },
    ],
  },

  '6.2': {
    heading: 'Why winning 50% and losing 50% leaves you down 25%',
    intro: [
      '<b>Simple returns</b> are intuitive across assets in a single period (a portfolio’s return is the weighted sum of simple returns). Yet across time, simple returns don’t add — gaining +50% ($100 → $150) then losing −50% ($150 → $75) leaves you <b>down 25%</b>, even though the arithmetic average is 0%!',
      '<b>Log returns</b> rₜ = ln(Pₜ / Pₜ₋₁) solve time-additivity cleanly: multi-period log return is literally the exact sum r₁ + r₂ + … + rₜ, and +r followed by −r brings you straight back to $100.',
    ],
    vizTitle: 'Win +r%, lose −r%, and watch wealth shrink',
    vizLead: 'Slide the symmetric swing size r from 5% to 70%. Compare the deceptive 0% simple average against your actual ending wealth and exact log return.',
    formula: 'rₜ = ln(Pₜ / Pₜ₋₁) = ln(1 + Rₜ)    ·    ln(Pₜ / P₀) = Σ rᵢ',
    terms: [
      ['Rₜ', 'Simple return — adds across assets in a portfolio (w₁R₁ + w₂R₂)'],
      ['rₜ', 'Log (continuously compounded) return — adds across time'],
      ['1 − r²', 'Ending wealth factor after +r% followed by −r%'],
    ],
    takeaways: [
      '<b>For tiny daily moves (±1%), simple and log returns are nearly identical</b> (ln(1.01) = 0.995%). For big swings, they diverge sharply.',
      '<b>Use simple returns across portfolio weights;</b> use log returns when compounding across time or modeling GBM.',
      '<b>Losses hurt asymmetrically:</b> a −50% loss requires a +100% gain just to break even.',
    ],
    quiz: [
      {
        q: 'Your portfolio gains +40% in Year 1 and loses −40% in Year 2. Where does a $100 investment end?',
        opts: ['$100 (break-even)', '$84 (−16% total)', '$96 (−4% total)'],
        ans: 1,
        why: '$100 × 1.40 × 0.60 = $84. In general, (1 + r)(1 − r) = 1 − r² = 1 − 0.16 = 0.84.',
      },
      {
        q: 'What is the key algebraic advantage of log returns over simple returns across time?',
        opts: ['Log returns add linearly across multiple time periods', 'Log returns are always positive', 'Log returns never need prices'],
        ans: 0,
        why: 'ln(P₂/P₀) = ln(P₁/P₀) + ln(P₂/P₁), making multi-period math additive.',
      },
    ],
  },

  '6.3': {
    heading: 'Why big swings silently eat long-run compounding',
    intro: [
      'Suppose two funds have the <b>exact same arithmetic average return (+10%/yr)</b>, but Fund A has low volatility (8%) while Fund B swings wildly (38%). Over 20 years, Fund A leaves Fund B in the dust.',
      'This gap is <b>volatility drag</b> (or variance drain): geometric compounded growth is approximately <b>μ − ½σ²</b>. Volatility isn’t merely an emotional nuisance — it directly destroys compounded wealth.',
    ],
    vizTitle: 'Race two funds with identical 10% average return',
    vizLead: 'Increase the risky fund’s volatility σ_B while keeping its arithmetic mean fixed at +10%. Watch the ½σ² drag pull its compounded wealth trajectory down.',
    formula: 'g ≈ μ − ½σ²',
    terms: [
      ['μ', 'Arithmetic average annual return'],
      ['g', 'Geometric (compounded) annual growth rate (CAGR)'],
      ['½σ²', 'Volatility drag — grows quadratically with volatility'],
    ],
    takeaways: [
      '<b>Cutting volatility boosts compounded growth</b> even without raising arithmetic expected return — the core mathematical magic of rebalancing and diversification.',
      '<b>Doubling volatility quadruples volatility drag:</b> at σ = 40%, drag costs ½(0.40)² = 8% per year!',
      '<b>Leveraged ETFs suffer severely from ½σ² drag</b> in choppy sideways markets.',
    ],
    quiz: [
      {
        q: 'Two portfolios both have an arithmetic expected return of 10%/yr. Portfolio A has σ = 10%, Portfolio B has σ = 40%. Approximately what are their compounded growth rates (μ − ½σ²)?',
        opts: ['A ≈ 9.5%, B ≈ 2.0%', 'Both compound at 10.0%', 'A ≈ 5.0%, B ≈ 10.0%'],
        ans: 0,
        why: 'Drag for A is ½(0.10)² = 0.5% → 9.5%; drag for B is ½(0.40)² = 8.0% → 2.0%.',
      },
      {
        q: 'Because drag equals ½σ², how does volatility drag change when volatility doubles?',
        opts: ['It doubles (2×)', 'It quadruples (4×)', 'It stays constant'],
        ans: 1,
        why: 'Variance σ² scales with the square of volatility.',
      },
    ],
  },

  '6.4': {
    heading: 'Scaling daily jitter into an annualized risk ruler',
    intro: [
      '<b>Volatility</b> is the standard deviation of returns — almost always quoted as an <b>annualized percentage</b> (e.g., 16% for US equities, 6% for government bonds).',
      'Under independent daily returns, variance adds linearly across the ~252 trading days in a year, so standard deviation scales with the <b>square root of time</b>: σ_annual = σ_daily × √252 ≈ 15.87 × σ_daily. In practice, volatility is not constant — it breathes in calm and stormy regimes.',
    ],
    vizTitle: 'Slide a rolling volatility window over a stormy market',
    vizLead: 'Adjust the rolling lookback window (10 to 60 days). Short windows react rapidly to sudden market storms; long windows stay smooth but lag behind regime shifts.',
    formula: 'σ_annual = σ_daily · √252',
    terms: [
      ['σ_daily', 'Sample standard deviation of daily returns over a rolling window'],
      ['√252', 'Square-root-of-time scaling factor (~15.87 for 252 trading days/year)'],
      ['Window W', 'Trade-off between responsiveness (small W) and noise reduction (large W)'],
    ],
    takeaways: [
      '<b>Rule of 16:</b> because √252 ≈ 15.87, a 16% annual volatility implies a typical ~1% daily move.',
      '<b>Rolling windows face a ghost effect:</b> a single crash day elevates volatility for exactly W days, then drops off abruptly.',
      '<b>Volatility is far more predictable than returns</b> — yesterday’s storm strongly predicts elevated risk tomorrow.',
    ],
    quiz: [
      {
        q: 'A stock has a daily return standard deviation of 1.5%. Roughly what is its annualized volatility (using √252 ≈ 16)?',
        opts: ['About 24%', 'About 378%', 'About 1.5%'],
        ans: 0,
        why: 'σ_annual ≈ 1.5% × 15.87 ≈ 23.8% (about 24%).',
      },
      {
        q: 'Why does standard deviation scale by √T instead of T for independent returns?',
        opts: ['Because variance scales linearly with T, and σ is the square root of variance', 'Because markets are only open half the year', 'Because returns shrink over time'],
        ans: 0,
        why: 'Var(sum of T independent days) = T · σ²_daily, so taking the square root gives √T · σ_daily.',
      },
    ],
  },

  '6.5': {
    heading: 'Spotting the fingerprints of real markets vs. textbook bells',
    intro: [
      'Put a synthetic i.i.d. Normal return series next to a real S&P 500 return series and your eyes can tell them apart in seconds. Real markets display three unmistakable <b>stylized facts</b>:',
      '<b>1) Fat tails</b> (frequent 4σ+ shocks), <b>2) Volatility clustering</b> (wild days clump together in storms, calm days clump in quiet stretches), and <b>3) Leverage asymmetry</b> (volatility jumps much harder after drops than after rallies).',
    ],
    vizTitle: 'Real Market vs. Textbook Normal — spot the difference',
    vizLead: 'Compare two 200-day return series with identical mean and overall standard deviation. Inspect the clustered storms and extreme spikes, then test yourself.',
    formula: 'Real Returns  ≠  i.i.d. Normal(μ, σ²)    [Fat Tails + Clustering + Asymmetry]',
    terms: [
      ['i.i.d. Normal', 'Constant volatility, evenly scattered noise, rare extremes'],
      ['Volatility clustering', 'Large moves followed by large moves (of either sign)'],
      ['Fat tails', 'Sudden 4σ–6σ spikes far beyond Gaussian expectations'],
    ],
    takeaways: [
      '<b>Constant-volatility Gaussian models underestimate both crash size and storm persistence.</b>',
      '<b>Volatility clustering is why GARCH models exist</b> — risk is time-varying, not static.',
      '<b>Knowing where a model simplifies reality</b> is what separates careful quants from fragile backtests.',
    ],
    quiz: [
      {
        q: 'What does “volatility clustering” mean in real financial markets?',
        opts: ['Every Monday has higher volatility than Friday', 'Turbulent high-volatility days tend to bunch together in storms, and calm days bunch together', 'All stocks have the same volatility'],
        ans: 1,
        why: 'Mandelbrot observed in 1963: “large changes tend to be followed by large changes, and small changes by small changes.”',
      },
      {
        q: 'Which visual cue immediately gives away a synthetic i.i.d. Normal return series compared to a real stock index?',
        opts: ['Uniformly even jitter with no storm clusters and almost no spikes past ±3σ', 'A positive average return', 'More than 100 trading days'],
        ans: 0,
        why: 'Real markets alternate between quiet spells and clustered bursts with sharp 4σ+ outliers.',
      },
    ],
  },
};
