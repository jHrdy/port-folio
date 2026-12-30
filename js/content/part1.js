// Educational content for Modules 1, 2, and 3 (excluding Lesson 3.3 which has its own 7-stage module).

export const CONTENT_1 = {
  '1.1': {
    heading: 'Turning raw numbers into a visible shape',
    intro: [
      'A spreadsheet of 250 daily stock returns is impossible to read row by row. A <b>histogram</b> slices the number line into equal buckets (called <b>bins</b>) and counts how many observations fall into each one.',
      'The choice of bin width is a classic statistical trade-off: bins that are too wide smooth away real structure (like two distinct market regimes), while bins that are too narrow turn noise into jagged spikes.',
    ],
    vizTitle: 'Change the bin width and sample shape',
    vizLead: 'Slide the number of bins to see how the exact same dataset can look smooth, lumpy, or noisy. Switch datasets to compare a symmetric market against a bimodal regime.',
    formula: 'Height(bin k) = count(xᵢ ∈ [bₖ, bₖ₊₁)) / (n · Δb)',
    terms: [
      ['bₖ, bₖ₊₁', 'Lower and upper edges of bin k'],
      ['Δb', 'Bin width — controls the bias-variance trade-off of the picture'],
      ['n', 'Total number of observations in the sample'],
    ],
    takeaways: [
      '<b>Always inspect the histogram</b> before trusting summary averages — two datasets with identical means can have completely different shapes.',
      '<b>Bin width changes perception:</b> start near Freedman–Diaconis or √n bins, then check narrower and wider settings.',
      '<b>In finance,</b> histograms immediately reveal asymmetry, outliers, and whether returns cluster around zero.',
    ],
    quiz: [
      {
        q: 'What happens when you make histogram bins extremely narrow on a small dataset?',
        opts: ['Random sampling noise looks like fake spikes and gaps', 'The shape becomes smooth and hides peaks', 'The total sample size increases'],
        ans: 0,
        why: 'Very narrow bins leave only 0, 1, or 2 observations per bucket, exaggerating random noise.',
      },
      {
        q: 'Which property of a dataset is easiest to spot in a histogram?',
        opts: ['The exact order in which observations occurred over time', 'The correlation with another stock', 'Whether the data is symmetric, skewed, or has multiple peaks'],
        ans: 2,
        why: 'Histograms discard time order and instead reveal the overall distributional shape.',
      },
    ],
  },

  '1.2': {
    heading: 'Why one extreme day moves the mean, not the median',
    intro: [
      'The <b>mean</b> is the physical balance point of a dataset: if you placed identical weights at every observation on a plank, the plank would balance at the mean. The <b>median</b> simply splits the sorted data in half — 50% below, 50% above.',
      'Because every observation pulls the mean in proportion to its distance, a single crash day or a billionaire walking into a coffee shop drags the mean sharply, while the median barely budges.',
    ],
    vizTitle: 'Pull an outlier along the seesaw',
    vizLead: 'Move the outlier slider to shift a single extreme observation. Watch how far the teal Mean gets pulled while the yellow Median stays anchored.',
    formula: 'x̄ = (1/n) Σ xᵢ    vs.    Median = middle sorted value',
    terms: [
      ['x̄', 'Sample arithmetic mean — sensitive to every value’s magnitude'],
      ['Median', '50th percentile — robust against extreme outliers'],
      ['xₙ', 'An extreme observation that exerts leverage on x̄'],
    ],
    takeaways: [
      '<b>Mean ≠ typical</b> when distributions are skewed (such as venture returns, wealth, or crash-prone assets).',
      '<b>Mean > Median</b> signals right skew (a few huge winners); <b>Mean < Median</b> signals left skew (rare, severe crashes).',
      '<b>Robust statistics</b> like the median prevent a single bad data tick from corrupting your baseline estimate.',
    ],
    quiz: [
      {
        q: 'Nine daily returns are near 0%, and the tenth is −12%. How do the mean and median compare?',
        opts: ['Median is much lower than the mean', 'Mean is much lower than the median', 'Both drop by the exact same amount'],
        ans: 1,
        why: 'The −12% crash pulls the mean down by 1.2 percentage points, while the median stays near 0%.',
      },
      {
        q: 'Which measure is more resistant to a single data-entry typo of +500%?',
        opts: ['Arithmetic mean', 'Range', 'Median'],
        ans: 2,
        why: 'The median depends only on the middle rank, not on how far away the largest value sits.',
      },
    ],
  },

  '1.3': {
    heading: 'Measuring spread by growing real squares',
    intro: [
      'If you average the raw distances from the mean (xᵢ − x̄), positive and negative deviations cancel out to exactly zero. To measure dispersion, statistics squares every distance first — turning each deviation into a positive <b>area</b>.',
      '<b>Variance (σ²)</b> is the average area of those squares. Because squared units (like “percent squared”) are hard to read, we take the square root to get the <b>standard deviation (σ)</b>, returning to the original units.',
    ],
    vizTitle: 'Watch the deviation squares grow',
    vizLead: 'Stretch the spread or push a single point outward. Notice how squaring makes one distant outlier contribute a massive square of variance.',
    formula: 's² = [1 / (n − 1)] Σ (xᵢ − x̄)²    and    s = √s²',
    terms: [
      ['(xᵢ − x̄)²', 'Area of the square built on each point’s distance from the mean'],
      ['n − 1', 'Bessel’s correction for unbiased sample variance'],
      ['s (or σ)', 'Standard deviation — typical distance from the mean in original units'],
    ],
    takeaways: [
      '<b>Squaring penalizes extremes heavily:</b> a point 3× farther from the mean adds 9× as much variance.',
      '<b>Variances add for independent risks</b> (σ²ₐ₊ᵦ = σ²ₐ + σ²ᵦ), which is why portfolio math works in variance first and converts to σ at the end.',
      '<b>In markets,</b> standard deviation of returns is the foundation of volatility.',
    ],
    quiz: [
      {
        q: 'Why do we square deviations (xᵢ − x̄) instead of simply averaging them?',
        opts: ['Because unsquared deviations always sum to zero', 'To make the numbers smaller', 'Because variance must always be less than 1'],
        ans: 0,
        why: 'Deviations above and below the mean balance out exactly to zero.',
      },
      {
        q: 'If a single observation moves 2× farther from the mean, its contribution to variance becomes:',
        opts: ['2× larger', '4× larger', 'Unchanged'],
        ans: 1,
        why: 'Variance squares the distance from the mean, so doubling distance quadruples area.',
      },
    ],
  },

  '1.4': {
    heading: 'Slicing sorted data into exact fractions',
    intro: [
      'A <b>quantile</b> answers a practical question: “What threshold leaves a fraction <i>p</i> of observations below it?” The 50th percentile is the median, the 25th and 75th percentiles are quartiles (Q1 and Q3), and the distance between them is the <b>interquartile range (IQR)</b>.',
      'Quantiles require no assumption that data follows a bell curve. That makes them the natural language of downside risk — including Value at Risk (VaR), which is literally a left-tail quantile.',
    ],
    vizTitle: 'Slide a quantile cut across 40 sorted returns',
    vizLead: 'Move the percentile cutoff from 5% to 95%. Observe how many observations sit below the threshold and where Q1, Median, and Q3 lie.',
    formula: 'Q(p) = inf { x : F(x) ≥ p }    and    IQR = Q(0.75) − Q(0.25)',
    terms: [
      ['p', 'Target probability or fraction below the cutoff (0 to 1)'],
      ['Q(p)', 'The p-quantile (or 100p-th percentile) value'],
      ['IQR', 'Spread of the middle 50% of data — immune to extreme outliers'],
    ],
    takeaways: [
      '<b>5% left quantile = 95% Value at Risk:</b> 95% of days are better than this cutoff, and 5% are worse.',
      '<b>IQR measures robust spread</b> when fat tails make standard deviation noisy.',
      '<b>Rank-based summaries</b> work cleanly on any distribution, symmetric or heavily skewed.',
    ],
    quiz: [
      {
        q: 'If your daily return is at the 10th percentile of historical days, what does that mean?',
        opts: ['About 10% of days were worse (or equal) and 90% were better', 'Only 10% of days were better than today', 'The stock fell by exactly 10%'],
        ans: 0,
        why: 'The p-th percentile marks the value with p% of observations at or below it.',
      },
      {
        q: 'What percentage of observations lie inside the Interquartile Range (between Q1 and Q3)?',
        opts: ['25%', '95%', '50%'],
        ans: 2,
        why: 'Q1 is the 25th percentile and Q3 is the 75th percentile, capturing the middle 50%.',
      },
    ],
  },

  '1.5': {
    heading: 'Same mean and volatility — completely different danger',
    intro: [
      'Two investments can share the exact same average return and standard deviation yet behave very differently. <b>Skewness</b> measures asymmetry: negative skew means frequent small gains punctuated by rare, violent crashes (“picking up pennies in front of a steamroller”).',
      '<b>Kurtosis</b> measures tail weight. High excess kurtosis (<b>leptokurtic</b> or “fat-tailed” data) puts more probability into extreme shocks and a sharper peak near zero than a normal curve predicts.',
    ],
    vizTitle: 'Bend skewness and tail weight against a normal bell',
    vizLead: 'Adjust skewness and excess kurtosis while keeping the reference normal curve (dashed) visible. Watch how negative skew stretches the left crash tail.',
    formula: 'Skew = E[((X − μ)/σ)³]    ·    Excess Kurtosis = E[((X − μ)/σ)⁴] − 3',
    terms: [
      ['Skew < 0', 'Longer left tail — sudden crash risk dominates upside surprises'],
      ['Excess Kurtosis > 0', 'Fatter tails than a normal distribution (which has kurtosis 3)'],
      ['μ, σ', 'First two moments; skewness and kurtosis are the 3rd and 4th'],
    ],
    takeaways: [
      '<b>Mean-variance optimization ignores skew and kurtosis</b> — two portfolios with the same Sharpe ratio can hide very different crash profiles.',
      '<b>Equity indices typically exhibit negative skewness</b> and positive excess kurtosis.',
      '<b>Always check higher moments</b> before selling options or leveraging low-volatility strategies.',
    ],
    quiz: [
      {
        q: 'A strategy produces steady +0.5% months most of the time, but once every few years drops −25%. Its return distribution has:',
        opts: ['Positive skewness', 'Negative skewness and high excess kurtosis', 'Zero skewness'],
        ans: 1,
        why: 'Frequent small gains with rare severe drops create a long, heavy left tail (negative skew + fat tails).',
      },
      {
        q: 'What is the excess kurtosis of a pure Normal distribution?',
        opts: ['−3', '1', '0 (total kurtosis = 3)'],
        ans: 2,
        why: 'Excess kurtosis subtracts the Normal benchmark of 3, so Normal = 0 and fat tails > 0.',
      },
    ],
  },

  '2.1': {
    heading: 'Probability emerges only in the long run',
    intro: [
      'In a single coin flip or a single trading day, anything can happen. <b>Frequentist probability</b> defines the probability of an event as the proportion of times it occurs if you repeat the experiment infinitely many times under the same conditions.',
      'In small samples, empirical frequencies swing wildly around the true probability. As trials grow from 10 to 10,000, random noise washes out and the observed share locks onto the true underlying chance <i>p</i>.',
    ],
    vizTitle: 'Watch empirical frequency converge to true probability',
    vizLead: 'Set the true probability p and add trials in batches of 10, 100, or 1,000. Notice how misleading a short streak can look compared to the long-run line.',
    formula: 'P(A) = lim(n → ∞) [ count(A in n trials) / n ]',
    terms: [
      ['P(A)', 'True long-run probability of event A (between 0 and 1)'],
      ['n', 'Number of independent trials observed'],
      ['p̂ₙ', 'Observed sample frequency after n trials'],
    ],
    takeaways: [
      '<b>Short streaks prove almost nothing:</b> a fair 50% coin easily hits 7 heads in 10 flips.',
      '<b>Edge needs repetition:</b> even a real 55% trading edge can lose over 20 trades purely by chance.',
      '<b>Convergence scales with 1/√n,</b> so cutting estimation error in half requires 4× as many trials.',
    ],
    quiz: [
      {
        q: 'A fair coin (p = 0.50) lands Heads 6 times in a row. What is the probability the 7th flip is Heads?',
        opts: ['Still exactly 50%', 'Less than 50% because Tails is due', 'Greater than 50% because the coin is hot'],
        ans: 0,
        why: 'Independent flips have no memory — believing otherwise is the Gambler’s Fallacy.',
      },
      {
        q: 'Why does a 10-day backtest poorly estimate a strategy’s true win rate?',
        opts: ['Probability only applies to coins, not markets', 'Sampling variance is huge when n is small', 'Win rates are always 50%'],
        ans: 1,
        why: 'Empirical frequencies only converge tightly to true probabilities after large numbers of observations.',
      },
    ],
  },

  '2.2': {
    heading: 'Mapping uncertain outcomes onto numbers',
    intro: [
      'A <b>random variable</b> is not a number — it is a rule (a function) that assigns a number to every outcome of a random experiment. Rolling two dice gives pairs like (3, 5); their sum X = 8 is a discrete random variable.',
      'Once outcomes become numbers, we can compute expectations, variances, and portfolio combinations. Every asset’s future return R is a random variable before the market closes.',
    ],
    vizTitle: 'Stack the sum of two dice into a probability mass function',
    vizLead: 'Roll 1, 50, or 500 pairs of dice. Watch why 7 occurs most often (6 ways to make it) while 2 and 12 appear rarely (1 way each).',
    formula: 'X : Ω → ℝ    with    Σ P(X = x) = 1',
    terms: [
      ['Ω', 'Sample space — the set of all possible raw outcomes'],
      ['X(ω)', 'Numerical value assigned to outcome ω'],
      ['P(X = x)', 'Probability Mass Function (PMF) for each discrete value x'],
    ],
    takeaways: [
      '<b>Outcomes combine unevenly:</b> sums of random variables concentrate near the middle because many combinations produce middle values.',
      '<b>Discrete vs. continuous:</b> defaults and credit events are discrete; daily prices and returns are modeled as continuous random variables.',
      '<b>All probabilities sum to 1</b> across the full set of mutually exclusive outcomes.',
    ],
    quiz: [
      {
        q: 'Why is rolling a sum of 7 with two fair dice six times more likely than rolling a 2?',
        opts: ['Six different pairs sum to 7, whereas only (1,1) sums to 2', 'Dice prefer odd numbers', 'Seven is the largest outcome'],
        ans: 0,
        why: '(1,6), (2,5), (3,4), (4,3), (5,2), and (6,1) all map to X = 7; only (1,1) maps to X = 2.',
      },
      {
        q: 'What must be true of the probabilities P(X = x) across all possible values of X?',
        opts: ['They must all be equal', 'They must all be greater than 0.1', 'They must sum to 1'],
        ans: 2,
        why: 'One of the possible outcomes must occur, so total probability equals 1 (100%).',
      },
    ],
  },

  '2.3': {
    heading: 'Probability is area under the PDF — and height on the CDF',
    intro: [
      'For a continuous random variable, the chance of hitting one exact infinite-precision number (like +1.000000%) is zero. Instead, probability lives in intervals: the <b>area under the Probability Density Function (PDF)</b> between a and b.',
      'The <b>Cumulative Distribution Function (CDF)</b>, F(x) = P(X ≤ x), keeps a running total of that area from −∞ up to x. That turns any interval probability into a simple subtraction: P(a ≤ X ≤ b) = F(b) − F(a).',
    ],
    vizTitle: 'Link shaded PDF area to CDF height',
    vizLead: 'Slide the lower bound a and upper bound b. Notice how the shaded area on the top PDF curve equals the exact vertical gap on the bottom CDF curve.',
    formula: 'P(a ≤ X ≤ b) = ∫ₐᵇ f(x) dx = F(b) − F(a)',
    terms: [
      ['f(x)', 'PDF (density) — slope of the CDF; can exceed 1 for narrow distributions'],
      ['F(x)', 'CDF — cumulative probability P(X ≤ x), always climbing from 0 to 1'],
      ['F(b) − F(a)', 'Exact probability of landing inside [a, b]'],
    ],
    takeaways: [
      '<b>Density is not probability:</b> f(x) can be greater than 1 if the distribution is tightly concentrated — only the total area equals 1.',
      '<b>Steep CDF = tall PDF:</b> where probability packs densely, the CDF climbs rapidly.',
      '<b>Inverting the CDF</b> gives quantiles — F⁻¹(0.05) directly yields 95% Value at Risk.',
    ],
    quiz: [
      {
        q: 'If F(−2%) = 0.04 and F(+2%) = 0.96, what is the probability of a return between −2% and +2%?',
        opts: ['0.04 (4%)', '0.92 (92%)', '1.00 (100%)'],
        ans: 1,
        why: 'P(−2% ≤ X ≤ +2%) = F(+2%) − F(−2%) = 0.96 − 0.04 = 0.92.',
      },
      {
        q: 'Can the height of a PDF curve f(x) ever be larger than 1?',
        opts: ['No, because probabilities cannot exceed 1', 'Only for negative values of x', 'Yes, as long as the total area under the curve equals 1'],
        ans: 2,
        why: 'f(x) is probability per unit width. A narrow distribution (e.g., Uniform on [0, 0.2]) has height 5 and area 5 × 0.2 = 1.',
      },
    ],
  },

  '2.4': {
    heading: 'Weighing every payoff by how often it happens',
    intro: [
      '<b>Expected value E[X]</b> is the probability-weighted average of every possible payoff. It tells you what you will average per play over thousands of repetitions — even if no single outcome actually equals E[X].',
      'Casinos and quantitative funds think identically here: a single bet can win or lose wildly, so what determines long-run survival is whether the expected value is positive or negative.',
    ],
    vizTitle: 'Design a slot machine and see who wins',
    vizLead: 'Tune the ticket cost, jackpot payout, and win probability. Spin 1× or 1,000× to watch the realized average converge toward your theoretical E[X].',
    formula: 'E[X] = Σ xᵢ · P(X = xᵢ) = p · (Payout − Cost) + (1 − p) · (−Cost)',
    terms: [
      ['E[X]', 'Expected net profit per spin (positive favors player; negative favors house)'],
      ['p', 'Probability of hitting the winning outcome'],
      ['xᵢ', 'Net payoff of outcome i after subtracting ticket cost'],
    ],
    takeaways: [
      '<b>Positive expected value doesn’t guarantee a win today</b> — it guarantees an edge over many independent bets.',
      '<b>Expected return of a portfolio is linear:</b> E[w₁R₁ + w₂R₂] = w₁E[R₁] + w₂E[R₂], regardless of correlation.',
      '<b>Watch out for ruin:</b> a high E[X] bet can still bankrupt you if position sizing is too aggressive (which motivates Kelly & risk limits).',
    ],
    quiz: [
      {
        q: 'You pay $10 to play a game with a 10% chance of winning $80 (and 90% chance of $0). What is your expected net profit E[X]?',
        opts: ['−$2', '+$8', '+$2'],
        ans: 0,
        why: 'Expected gross payout is 0.10 × $80 = $8. Subtracting the $10 ticket leaves E[X] = −$2 per play.',
      },
      {
        q: 'If a game has E[X] = +$1 per play, what can happen on a single round?',
        opts: ['You are guaranteed to make at least $1', 'You can still lose money on any individual round', 'You can never win more than $1'],
        ans: 1,
        why: 'Expected value describes the long-run average, not a single realization.',
      },
    ],
  },

  '2.5': {
    heading: 'New evidence shrinks the sample space',
    intro: [
      '<b>Conditional probability P(A | B)</b> asks: once you learn event B has occurred, how likely is A inside that smaller world? Visually, you throw away every case where B did not happen and recount.',
      '<b>Bayes’ theorem</b> turns this into an updating engine. Even a highly accurate signal produces mostly false alarms if the underlying event (a market crash, a rare disease, or a truly skilled fund manager) has a low <b>base rate</b>.',
    ],
    vizTitle: 'Filter a population of 400 signals',
    vizLead: 'Adjust the base rate of true positives and the signal’s false-alarm rate, then toggle “Filter to Positive Signals” to see how many glowing signals are actually real.',
    formula: 'P(A | B) = P(B | A) · P(A) / P(B)',
    terms: [
      ['P(A)', 'Prior / base rate — how common A is before seeing any signal'],
      ['P(B | A)', 'Sensitivity — probability the signal fires when A is true'],
      ['P(A | B)', 'Posterior — updated probability of A given that signal B fired'],
    ],
    takeaways: [
      '<b>Never ignore the base rate:</b> a 90% accurate crash indicator still generates mostly false positives if crashes happen only 2% of months.',
      '<b>Conditioning changes risk:</b> market volatility conditioned on yesterday being a crash day is vastly higher than unconditional volatility.',
      '<b>Bayesian updating</b> underpins Black–Litterman portfolio allocation, blending market priors with investor views.',
    ],
    quiz: [
      {
        q: 'Only 5% of startups become winners. A screening test flags 80% of true winners, but also falsely flags 20% of non-winners. Most flagged startups are:',
        opts: ['False positives, because non-winners are 19× more common', 'True winners (80%)', 'Guaranteed to succeed'],
        ans: 0,
        why: 'Out of 100 startups, 4 winners are flagged (80% of 5) vs 19 non-winners (20% of 95), so only 4/23 ≈ 17% of flags are winners.',
      },
      {
        q: 'Geometrically, conditioning on event B means:',
        opts: ['Adding P(A) and P(B)', 'Multiplying the sample size by 2', 'Restricting attention exclusively to the subset where B occurred'],
        ans: 2,
        why: 'P(A | B) = P(A ∩ B) / P(B) rescales probabilities inside the universe where B is true.',
      },
    ],
  },

  '3.1': {
    heading: 'The flattest and simplest distributions in probability',
    intro: [
      'Every complex probability model is built from elementary bricks. The <b>Bernoulli(p)</b> distribution models a single binary outcome — default or survive, up day or down day — taking value 1 with probability <i>p</i> and 0 with probability 1 − <i>p</i>.',
      'The <b>Continuous Uniform(a, b)</b> distribution spreads probability completely evenly across an interval [a, b]. Every sub-interval of equal length has the exact same probability — the mathematical expression of complete ignorance within bounds.',
    ],
    vizTitle: 'Switch between Bernoulli(p) and Uniform(a, b)',
    vizLead: 'Tune p for a binary trial or stretch the Uniform interval [a, b]. Notice how Bernoulli variance p(1 − p) peaks at p = 0.5 and vanishes at 0 or 1.',
    formula: 'Bernoulli: μ = p, σ² = p(1−p)    ·    Uniform: μ = (a+b)/2, σ² = (b−a)²/12',
    terms: [
      ['p', 'Success probability for a single Bernoulli trial'],
      ['a, b', 'Lower and upper endpoints of the Uniform interval'],
      ['1 / (b − a)', 'Constant density height of Uniform(a, b) so total area = 1'],
    ],
    takeaways: [
      '<b>Maximum binary uncertainty occurs at p = 0.5:</b> as odds approach 0% or 100%, variance shrinks to zero.',
      '<b>Uniform random numbers on [0, 1]</b> are the engine behind every Monte Carlo simulator — all other distributions are transformed from Uniform(0, 1).',
      '<b>Credit default risk</b> of a single bond over one year is fundamentally a Bernoulli random variable.',
    ],
    quiz: [
      {
        q: 'At which probability p is the variance of a Bernoulli(p) trial largest?',
        opts: ['p = 0.1', 'p = 0.5', 'p = 0.99'],
        ans: 1,
        why: 'Variance p(1 − p) reaches its maximum of 0.25 at p = 0.5, where the outcome is maximally uncertain.',
      },
      {
        q: 'For a Uniform distribution on [0, 4], what is the probability of landing between 1 and 2?',
        opts: ['1.00 (100%)', '0.50 (50%)', '0.25 (25%)'],
        ans: 2,
        why: 'The interval length is 4 and the sub-interval [1, 2] has length 1, so probability = 1 / 4 = 0.25.',
      },
    ],
  },

  '3.2': {
    heading: 'Adding up independent yes-or-no trials',
    intro: [
      'Repeat an independent Bernoulli(p) trial <i>n</i> times and count the total number of successes: you get the <b>Binomial(n, p)</b> distribution. It models how many trades win out of 50, or how many loans default in a 100-bond basket.',
      'Even if each single trial is heavily lopsided (like p = 0.25), as <i>n</i> grows, the Binomial bar chart smoothly rounds into a bell curve centered at <i>np</i> — our first direct glimpse of the Central Limit Theorem.',
    ],
    vizTitle: 'Grow n and watch a Binomial turn into a Normal bell',
    vizLead: 'Adjust the number of trials n and win probability p. Compare the discrete Binomial bars against the overlaid dashed Normal approximation.',
    formula: 'P(X = k) = C(n, k) · pᵏ (1 − p)ⁿ⁻ᵏ    ·    μ = np,  σ = √(np(1−p))',
    terms: [
      ['n', 'Number of independent yes/no trials'],
      ['p', 'Probability of success on each trial'],
      ['C(n, k)', 'Number of ways to choose k successes out of n trials'],
    ],
    takeaways: [
      '<b>Standard deviation grows as √n, not n:</b> doubling the number of independent bets doubles expected wins, but increases risk by only √2 ≈ 1.41×.',
      '<b>Binomial pricing trees</b> model stock price paths by stacking up/down Bernoulli steps.',
      '<b>Normal approximation works well</b> once both np ≥ 10 and n(1 − p) ≥ 10.',
    ],
    quiz: [
      {
        q: 'You take 100 independent trades, each with a 55% chance of winning. What is the expected number of wins and approximate standard deviation?',
        opts: ['μ = 55, σ ≈ 5', 'μ = 55, σ ≈ 50', 'μ = 50, σ ≈ 1'],
        ans: 0,
        why: 'μ = 100 × 0.55 = 55, and σ = √(100 × 0.55 × 0.45) = √24.75 ≈ 4.97 ≈ 5.',
      },
      {
        q: 'What happens to the shape of a Binomial(n, 0.3) distribution as n increases from 4 to 50?',
        opts: ['It becomes flatter and Uniform', 'It becomes increasingly symmetric and bell-shaped', 'It collapses to a single spike at 0'],
        ans: 1,
        why: 'Adding many independent Bernoulli trials smooths out initial skew toward a Normal shape.',
      },
    ],
  },

  '3.4': {
    heading: 'Why multiplied growth leans right — and prices stay above zero',
    intro: [
      'If daily <b>log returns</b> are normally distributed, then compounded asset <b>prices</b> follow a <b>Log-Normal distribution</b>. Because prices multiply over time ($100 × 1.05 × 0.97 × ...), a stock can lose at most 100% (hitting $0), yet its upside is theoretically unbounded.',
      'This asymmetry creates a striking result: as volatility or time horizon grows, the Log-Normal distribution stretches far to the right — pushing the <b>mean</b> well above the <b>median</b>.',
    ],
    vizTitle: 'Compare Additive (Normal) vs. Multiplicative (Log-Normal)',
    vizLead: 'Increase volatility σ or horizon T. Watch the Log-Normal price distribution stay strictly above $0 while its right tail stretches and the mean separates from the median.',
    formula: 'ln(Sₜ / S₀) ~ N((μ − ½σ²)T, σ²T)    ⇒    Median = S₀ e^{(μ − ½σ²)T}',
    terms: [
      ['Sₜ', 'Asset price at horizon T (always > 0)'],
      ['Mean vs Median', 'Mean = S₀ e^{μT} exceeds Median by a factor of e^{+½σ²T}'],
      ['σ√T', 'Total volatility over horizon T — drives right skewness'],
    ],
    takeaways: [
      '<b>Prices are Log-Normal, log-returns are Normal:</b> modeling prices directly as Normal would allow impossible negative stock prices.',
      '<b>Most stocks underperform the index average</b> over long horizons because Log-Normal right skew concentrates huge gains in a minority of winners.',
      '<b>The Black–Scholes option model</b> rests directly on Log-Normal future asset prices.',
    ],
    quiz: [
      {
        q: 'Why is the mean of a Log-Normal price distribution always greater than its median?',
        opts: ['Because downside is floored at $0 while upside is unbounded, creating right skew', 'Because prices always fall over time', 'Because volatility reduces the mean'],
        ans: 0,
        why: 'A few huge compounding winners pull the arithmetic average above the 50th percentile.',
      },
      {
        q: 'If log-returns r = ln(S₁/S₀) are Normal, what is the lowest possible value of price S₁?',
        opts: ['−∞', 'S₀ / 2', '0 (approached asymptotically, never negative)'],
        ans: 2,
        why: 'Since S₁ = S₀ · eʳ and eʳ > 0 for every real number r, prices stay strictly positive.',
      },
    ],
  },

  '3.5': {
    heading: 'Why real markets crash far more often than a bell predicts',
    intro: [
      'The Normal distribution’s tails decay as e^(−x²/2) — so rapidly that a 5σ crash should happen once every 14,000 years. Yet real financial markets experience 5σ–10σ shocks every decade.',
      '<b>Student’s t-distribution</b> introduces one extra dial: <b>degrees of freedom (ν)</b>. Lower ν shifts probability mass from the shoulders into the far tails, producing realistic <b>fat tails</b>. As ν → ∞, Student’s t converges back to the Normal bell.',
    ],
    vizTitle: 'Dial degrees of freedom ν and inspect crash odds',
    vizLead: 'Lower ν from 30 down to 3. Compare the solid Student’s t curve against the dashed Normal curve and watch the −4σ crash multiplier explode.',
    formula: 'f(x; ν) ∝ (1 + x² / ν) ^ (−(ν + 1) / 2)',
    terms: [
      ['ν (nu)', 'Degrees of freedom — smaller ν means heavier (fatter) tails'],
      ['Power-law tail', 'Decays polynomially instead of exponentially, allowing extreme shocks'],
      ['ν ≈ 3–5', 'Typical range observed in daily equity and crypto returns'],
    ],
    takeaways: [
      '<b>Normal models systematically underprice tail risk</b> — leading to over-leveraged portfolios that blow up in crises.',
      '<b>Even a slight shift in curve shape</b> (ν = 4 vs Normal) can make a −4σ drop 50× to 100× more likely.',
      '<b>Fat-tailed distributions</b> explain why risk managers pair VaR with Expected Shortfall and crisis stress tests.',
    ],
    quiz: [
      {
        q: 'As degrees of freedom ν decrease from 30 down to 3 in a Student’s t-distribution, what happens to the tails?',
        opts: ['They become much thinner', 'They become much heavier, making extreme crashes far more likely', 'The distribution becomes asymmetric'],
        ans: 1,
        why: 'Lower ν increases tail thickness symmetrically on both left and right sides.',
      },
      {
        q: 'What does Student’s t-distribution converge to as ν approaches infinity?',
        opts: ['Uniform distribution', 'Bernoulli distribution', 'Standard Normal distribution'],
        ans: 2,
        why: 'As ν → ∞, (1 + x²/ν)^(−(ν+1)/2) → e^(−x²/2), recovering the exact Normal bell.',
      },
    ],
  },

  '3.6': {
    heading: 'Matching real financial stories to the right mathematical shape',
    intro: [
      'Choosing the wrong probability distribution is one of the costliest mistakes in quantitative modeling. Each shape encodes a physical mechanism: counting yes/no events yields Binomial; adding tiny independent shocks yields Normal; compounding yields Log-Normal; rare regime shocks yield Student’s t.',
      'A skilled modeler reads the story behind the data first, then chooses the family whose structural properties (bounds, symmetry, tail decay) match reality.',
    ],
    vizTitle: 'Distribution Zoo — match the mystery sample',
    vizLead: 'Inspect the empirical histogram and story clue, then select which distribution family generated it. Work through all 4 mystery cases.',
    formula: 'Mechanism  →  Support & Symmetry  →  Tail Behavior  →  Distribution Family',
    terms: [
      ['Support', 'Can values be negative (Normal, t), only positive (Log-Normal), or discrete integers (Binomial)?'],
      ['Tail decay', 'Fast exponential tails (Normal) vs. heavy power-law tails (Student’s t)'],
      ['Fit check', 'Always compare empirical quantiles against your chosen model'],
    ],
    takeaways: [
      '<b>Ask about bounds first:</b> prices (> 0), probabilities ([0, 1]), and counts (0, 1, 2, …) rule out wrong families immediately.',
      '<b>No model is exact</b> — the goal is picking the shape whose errors are least dangerous for your decision.',
      '<b>Combining distributions</b> (e.g., Normal log-returns + fat-tailed shocks) is how modern risk engines work.',
    ],
    quiz: [
      {
        q: 'Which distribution best models the future price of a stock 10 years from now (strictly positive, right-skewed)?',
        opts: ['Log-Normal', 'Bernoulli', 'Uniform'],
        ans: 0,
        why: 'Compounded positive multiplicative returns produce a strictly positive, right-skewed Log-Normal price distribution.',
      },
      {
        q: 'You need to model daily S&P 500 returns while capturing occasional −5σ crashes. Which family is most appropriate?',
        opts: ['Uniform on [−1%, +1%]', 'Student’s t with low ν (e.g., ν = 4)', 'Bernoulli(0.5)'],
        ans: 1,
        why: 'Student’s t preserves symmetry around zero while capturing fat-tailed crash frequency.',
      },
    ],
  },
};
