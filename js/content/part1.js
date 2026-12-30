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
    heading: 'Three ways mathematics defines probability',
    intro: [
      'Probability did not arrive as a single ready-made formula. Historically, mathematicians built it in three stages — each one fixing the limits of the previous one.',
    ],
    blocks: [
      {
        label: 'Definition 01 · Classical',
        title: 'Counting equally likely outcomes',
        body: [
          'The oldest definition treats probability as a simple <b>proportion</b>: count how many outcomes belong to the event <i>A</i>, and divide by the total number of possible outcomes in the sample space Ω.',
        ],
        formula:
          '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mo>|</mo><mi>A</mi><mo>|</mo></mrow><mrow><mo>|</mo><mi>Ω</mi><mo>|</mo></mrow></mfrac></math><span class="def-formula-note">favorable outcomes ÷ all equally likely outcomes</span>',
        example: [
          'Suppose you roll a <b>fair six-sided die</b> once. The sample space contains six equally likely outcomes: <span class="mono">Ω = {1, 2, 3, 4, 5, 6}</span>, so <span class="mono">|Ω| = 6</span>.',
          'You want the event <i>A</i> = “roll strictly less than 3”. Only two outcomes satisfy this: <span class="mono">A = {1, 2}</span>, so <span class="mono">|A| = 2</span>.',
          'Dividing the counts gives <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>2</mn><mn>6</mn></mfrac><mo>=</mo><mfrac><mn>1</mn><mn>3</mn></mfrac><mo>≈</mo><mn>33.3%</mn></math>. The same logic applies to cards (drawing an ace: 4/52) or a fair coin (heads: 1/2).',
        ],
        note: '<b>Where it breaks down:</b> requires a finite number of outcomes that are all strictly equally likely. It cannot handle biased dice or continuous quantities like stock returns.',
      },
      {
        label: 'Definition 02 · Geometric',
        title: 'Measuring length, area, or volume',
        body: [
          'When an outcome can land anywhere on a continuous interval, surface, or region, there are infinitely many points — so counting gives 0/∞. Geometric probability replaces counting with <b>size</b>: the ratio of the favorable length, area, or volume to the whole region.',
        ],
        formula:
          '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mtext>size</mtext><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo></mrow><mrow><mtext>size</mtext><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="def-formula-note">length, area, or volume</span>',
        example: [
          'Suppose a bus arrives uniformly at random sometime between <b>12:00 and 13:00</b>. Every exact timestamp (like 12:17:04.23) is a single point of length 0, so counting fails.',
          'Instead, treat the whole hour as an interval of length <span class="mono">size(Ω) = 60 min</span>. The event “arrives in the first 15 minutes” is the sub-interval <span class="mono">[12:00, 12:15]</span> with <span class="mono">size(A) = 15 min</span>.',
          'The probability is the ratio of lengths: <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>15</mn><mn>60</mn></mfrac><mo>=</mo><mfrac><mn>1</mn><mn>4</mn></mfrac><mo>=</mo><mn>25%</mn></math>. The same rule works in 2D (dart hitting a bullseye: inner area ÷ board area) and 3D (volume ÷ volume).',
        ],
        note: '<b>Where it breaks down:</b> still assumes probability is spread uniformly over the region — it cannot directly weight some zones more heavily than others.',
      },
      {
        label: 'Definition 03 · Measure-Theoretic',
        title: 'Probability as a ratio of measures',
        body: [
          'You do not need formal measure theory to grasp the intuition behind the modern definition. Instead of counting points or assuming flatness, assign a non-negative <b>measure μ</b> (weight) to subsets of Ω, and take the ratio of the favorable set’s measure to the measure of the whole space.',
          'Think back to the six-sided die. Asking whether a roll lands below 3 is literally comparing the measure of <b>{1, 2}</b> to the measure of <b>{1, 2, 3, 4, 5, 6}</b>. On a fair die every face naturally has the same measure (1/6), so the ratio is (2/6) / (6/6) = 1/3. On a biased die the faces carry unequal weights — yet the exact same formula still works without changing a thing.',
        ],
        formula:
          '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="def-formula-note">with μ(Ω) = 1 for a probability measure</span>',
        visual: `
          <svg viewBox="0 0 640 164" role="img" aria-label="Comparison of measure partitions for a fair die and a loaded die showing A = {1,2} inside sample space Omega = {1,2,3,4,5,6}">
            <text x="8" y="18" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">FAIR DIE — equal measure μ(i) = 1/6 on every face</text>
            <g font-family="var(--mono)" font-size="12" text-anchor="middle">
              <rect x="8" y="28" width="102" height="34" rx="4" fill="var(--gold)" opacity="0.9"/><text x="59" y="49" fill="var(--dark)" font-weight="700">1 · 0.167</text>
              <rect x="112" y="28" width="102" height="34" rx="4" fill="var(--gold)" opacity="0.9"/><text x="163" y="49" fill="var(--dark)" font-weight="700">2 · 0.167</text>
              <rect x="216" y="28" width="102" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="267" y="49" fill="var(--ink)">3 · 0.167</text>
              <rect x="320" y="28" width="102" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="371" y="49" fill="var(--ink)">4 · 0.167</text>
              <rect x="424" y="28" width="102" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="475" y="49" fill="var(--ink)">5 · 0.167</text>
              <rect x="528" y="28" width="102" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="579" y="49" fill="var(--ink)">6 · 0.167</text>
            </g>
            <line x1="8" y1="68" x2="214" y2="68" stroke="var(--gold)" stroke-width="2"/>
            <text x="111" y="81" text-anchor="middle" fill="var(--gold)" font-family="var(--mono)" font-size="11" font-weight="700">μ({1, 2}) = 1/3</text>
            <text x="630" y="81" text-anchor="end" fill="var(--mute)" font-family="var(--mono)" font-size="11">μ(Ω) = 1.00  →  P(A) = 1/3</text>

            <text x="8" y="106" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">LOADED DIE — unequal measure, same ratio formula</text>
            <g font-family="var(--mono)" font-size="12" text-anchor="middle">
              <rect x="8" y="114" width="186" height="34" rx="4" fill="var(--gold)" opacity="0.9"/><text x="101" y="135" fill="var(--dark)" font-weight="700">1 · 0.30</text>
              <rect x="196" y="114" width="136" height="34" rx="4" fill="var(--gold)" opacity="0.9"/><text x="264" y="135" fill="var(--dark)" font-weight="700">2 · 0.22</text>
              <rect x="334" y="114" width="99" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="383" y="135" fill="var(--ink)">3 · .16</text>
              <rect x="435" y="114" width="80" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="475" y="135" fill="var(--ink)">4 · .13</text>
              <rect x="517" y="114" width="68" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="551" y="135" fill="var(--ink)">5</text>
              <rect x="587" y="114" width="43" height="34" rx="4" fill="var(--mute)" opacity="0.24"/><text x="608" y="135" fill="var(--ink)">6</text>
            </g>
            <line x1="8" y1="154" x2="332" y2="154" stroke="var(--gold)" stroke-width="2"/>
            <text x="170" y="164" text-anchor="middle" fill="var(--gold)" font-family="var(--mono)" font-size="11" font-weight="700">μ({1, 2}) = 0.52</text>
            <text x="630" y="164" text-anchor="end" fill="var(--mute)" font-family="var(--mono)" font-size="11">μ(Ω) = 1.00  →  P(A) = 52%</text>
          </svg>`,
        example: [
          'Compare the two strips above. In both cases the sample space is the same <span class="mono">Ω = {1, 2, 3, 4, 5, 6}</span> and the event is <span class="mono">A = {1, 2}</span>.',
          '<b>Fair die:</b> every face receives equal measure <span class="mono">1/6</span>, so <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mo>{</mo><mn>1</mn><mo>,</mo><mn>2</mn><mo>}</mo><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac><mo>=</mo><mfrac><mrow><mn>2</mn><mo>/</mo><mn>6</mn></mrow><mrow><mn>6</mn><mo>/</mo><mn>6</mn></mrow></mfrac><mo>=</mo><mfrac><mn>1</mn><mn>3</mn></mfrac></math>.',
          '<b>Loaded die:</b> if extra weight shifts onto faces 1 (<span class="mono">0.30</span>) and 2 (<span class="mono">0.22</span>) while all six faces still sum to <span class="mono">1.00</span>, the exact same ratio gives <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mn>0.30</mn><mo>+</mo><mn>0.22</mn></mrow><mn>1.00</mn></mfrac><mo>=</mo><mn>0.52</mn></math> (52%).',
        ],
        note: '<b>Why it matters:</b> measure theory is the rock-solid bedrock that lets probability work rigorously in both discrete and continuous spaces (including modern financial calculus). We do not derive it here — if it sparks your curiosity, it is well worth studying separately outside this site, starting with <b>Kolmogorov’s axioms</b>.',
      },
    ],
    vizTitle: 'Bias a die and compute P(A) as a ratio of measures',
    vizLead: 'Choose an event A (by default, rolling less than 3) and tilt how heavily the die is biased toward low or high faces. Watch each face’s measure shift and see the ratio μ(A) / μ(Ω) update live.',
    formula:
      '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="formula-eq-sub">classical: <math display="inline"><mfrac><mrow><mo>|</mo><mi>A</mi><mo>|</mo></mrow><mrow><mo>|</mo><mi>Ω</mi><mo>|</mo></mrow></mfrac></math></span><span class="formula-eq-sub">geometric: <math display="inline"><mfrac><mrow><mtext>size</mtext><mo stretchy="false">(</mo><mi>A</mi><mo stretchy="false">)</mo></mrow><mrow><mtext>size</mtext><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math></span>',
    terms: [
      ['Ω', 'Sample space — the full set of all possible outcomes (for a die, {1, 2, 3, 4, 5, 6})'],
      ['μ(A)', 'Measure (total weight) assigned to the favorable event set A (e.g., {1, 2})'],
      ['μ(Ω)', 'Measure of the entire sample space (normalized to 1 for a probability measure)'],
    ],
    takeaways: [
      '<b>Classical and geometric probability are special cases</b> of taking a ratio of measures — counting points or measuring area.',
      '<b>Fairness is not required:</b> a biased die simply gives different faces different measures while keeping the total measure equal to 1.',
      '<b>Measure theory is the rock-solid foundation</b> of modern probability (and stochastic finance), well worth studying separately if you want the rigorous proofs.',
    ],
    quiz: [
      {
        q: 'Under the measure-theoretic view, what is the probability of rolling less than 3 on a fair six-sided die?',
        opts: ['The ratio μ({1, 2}) / μ({1, 2, 3, 4, 5, 6}) = 1/3', 'The average of 1 and 2 divided by 6', 'Always 1/2 because there are two numbers'],
        ans: 0,
        why: 'Each face carries equal measure 1/6, so μ({1, 2}) / μ(Ω) = (2/6) / (6/6) = 1/3.',
      },
      {
        q: 'When does the classical definition |A| / |Ω| break down, requiring geometric or measure-theoretic probability?',
        opts: ['When a coin is flipped more than 10 times', 'When outcomes are continuous or do not all have equal weight', 'Whenever an event has more than one outcome'],
        ans: 1,
        why: 'Classical counting requires a finite set of equally likely outcomes; biased or continuous spaces need a general measure μ.',
      },
    ],
  },

  '2.2': {
    heading: 'Why a random variable is actually a function — not a number',
    intro: [
      'Raw outcomes in a sample space Ω — two coins landing heads-tails, a pair of dice showing faces, or a central bank holding rates steady — are qualitative events, not numbers you can average or optimize. A <b>random variable</b> bridges that gap by mapping every outcome in Ω onto the real number line.',
    ],
    techNote: {
      label: 'Heads up · Slightly more technical',
      text: 'The three cards below dig a bit deeper into <b>why</b> a random variable is formally a function and how probability transfers through preimages. If it feels too formal right now, jump straight to the plain-English summary and visual example below.',
      jumpLabel: 'Skip to simple summary ↓',
      targetId: 'simple-summary',
    },
    blocks: [
      {
        label: 'Concept 01 · The Mapping',
        title: 'A deterministic rule defined on Ω',
        body: [
          'Despite its historical name, a random variable <i>X</i> is neither random nor an algebraic unknown to solve for. It is a fixed <b>function</b> that assigns one real number <i>X(ω)</i> to each outcome <i>ω</i> in Ω. All randomness comes from which <i>ω</i> nature draws; once <i>ω</i> happens, the number <i>X(ω)</i> is completely determined.',
          'Because <i>X</i> is simply a measurement rule, you can define <b>several different random variables on the exact same Ω</b> — each highlighting a different payoff or feature of the outcome.',
        ],
        formula:
          '<math display="inline"><mi>X</mi><mo>:</mo><mi>Ω</mi><mo>→</mo><mi>ℝ</mi><mo>,</mo><mspace width="1.2em"/><mi>ω</mi><mo>↦</mo><mi>X</mi><mo stretchy="false">(</mo><mi>ω</mi><mo stretchy="false">)</mo></math><span class="def-formula-note">every outcome ω ∈ Ω maps to exactly one real value X(ω)</span>',
        visual: `
          <svg viewBox="0 0 640 176" role="img" aria-label="Diagram mapping four two-coin outcomes TT, HT, TH, HH in sample space Omega onto real numbers 0, 1, 2 via X(omega) = number of heads">
            <text x="16" y="18" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">SAMPLE SPACE Ω (μ = 1/4 each)</text>
            <text x="296" y="18" text-anchor="middle" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">RULE  X(ω) = # HEADS</text>
            <text x="624" y="18" text-anchor="end" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">REAL LINE ℝ &amp; MASS P(X = x)</text>

            <rect x="16" y="28" width="176" height="138" rx="6" fill="none" stroke="var(--edge-strong)" stroke-dasharray="4 4"/>
            <g font-family="var(--mono)" font-size="12" text-anchor="middle">
              <rect x="28" y="36" width="152" height="26" rx="4" fill="var(--mute)" opacity="0.22"/>
              <text x="104" y="53" fill="var(--ink)">ω₁ = TT  (1/4)</text>

              <rect x="28" y="68" width="152" height="26" rx="4" fill="var(--gold)" opacity="0.92"/>
              <text x="104" y="85" fill="var(--dark)" font-weight="700">ω₂ = HT  (1/4)</text>

              <rect x="28" y="100" width="152" height="26" rx="4" fill="var(--gold)" opacity="0.92"/>
              <text x="104" y="117" fill="var(--dark)" font-weight="700">ω₃ = TH  (1/4)</text>

              <rect x="28" y="132" width="152" height="26" rx="4" fill="var(--mute)" opacity="0.22"/>
              <text x="104" y="149" fill="var(--ink)">ω₄ = HH  (1/4)</text>
            </g>

            <path d="M 182 49 L 392 49" fill="none" stroke="var(--mute)" stroke-width="1.8" opacity="0.7"/>
            <polygon points="396,49 388,45 388,53" fill="var(--mute)" opacity="0.8"/>

            <path d="M 182 81 C 270 81, 310 97, 392 97" fill="none" stroke="var(--gold)" stroke-width="2.4"/>
            <path d="M 182 113 C 270 113, 310 97, 392 97" fill="none" stroke="var(--gold)" stroke-width="2.4"/>
            <polygon points="397,97 388,92 388,102" fill="var(--gold)"/>
            <text x="296" y="73" text-anchor="middle" fill="var(--gold)" font-family="var(--mono)" font-size="11" font-weight="700">2 outcomes collapse → x = 1</text>

            <path d="M 182 145 L 392 145" fill="none" stroke="var(--mute)" stroke-width="1.8" opacity="0.7"/>
            <polygon points="396,145 388,141 388,149" fill="var(--mute)" opacity="0.8"/>

            <line x1="412" y1="32" x2="412" y2="162" stroke="var(--edge-strong)" stroke-width="2"/>
            <g font-family="var(--mono)" font-size="12">
              <circle cx="412" cy="49" r="5" fill="var(--blue)"/>
              <text x="424" y="53" fill="var(--ink)" font-weight="600">x = 0</text>
              <rect x="472" y="39" width="52" height="20" rx="3" fill="var(--blue)" opacity="0.78"/>
              <text x="532" y="53" fill="var(--mute)">1/4 (25%)</text>

              <circle cx="412" cy="97" r="6" fill="var(--gold)"/>
              <text x="424" y="101" fill="var(--gold)" font-weight="700">x = 1</text>
              <rect x="472" y="87" width="104" height="20" rx="3" fill="var(--gold)" opacity="0.92"/>
              <text x="584" y="101" fill="var(--gold)" font-weight="700">2/4 (50%)</text>

              <circle cx="412" cy="145" r="5" fill="var(--blue)"/>
              <text x="424" y="149" fill="var(--ink)" font-weight="600">x = 2</text>
              <rect x="472" y="135" width="52" height="20" rx="3" fill="var(--blue)" opacity="0.78"/>
              <text x="532" y="149" fill="var(--mute)">1/4 (25%)</text>
            </g>
          </svg>`,
        example: [
          'Toss a fair coin twice. The raw sample space holds four equally likely strings: <span class="mono">Ω = {TT, HT, TH, HH}</span>, each with measure <span class="mono">1/4</span>.',
          'Define <i>X(ω)</i> = “number of Heads”. As shown above, <span class="mono">X(TT) = 0</span> and <span class="mono">X(HH) = 2</span>, while <b>both</b> <span class="mono">HT</span> and <span class="mono">TH</span> collapse onto <span class="mono">X = 1</span>.',
          'On the exact same Ω, a game paying $10 per Head for a $10 entry fee is just another random variable <span class="mono">Y(ω) = 10·X(ω) − 10</span>, mapping Ω onto <span class="mono">{−10, 0, +10}</span>.',
        ],
        note: '<b>Notation convention:</b> uppercase letters (<i>X</i>, <i>Y</i>, <i>R</i>) denote the random variable (the function as a whole), while lowercase letters (<i>x</i>, <i>y</i>, <i>r</i>) denote specific numerical values on the real line.',
      },
      {
        label: 'Concept 02 · Discrete Variables & PMF',
        title: 'Pushing probability onto numbers via preimages',
        body: [
          'Because probabilities originally live on Ω, how do we find the probability that <i>X</i> equals a particular number <i>x</i>? Follow the arrows backward: gather the <b>preimage</b> <span class="mono">X⁻¹(x) = {ω ∈ Ω : X(ω) = x}</span> of all raw outcomes landing on <i>x</i>, and take their measure ratio from Lesson 2.1.',
          'When <i>X</i> takes a countable list of isolated values (counts, defaults, dice sums), it is a <b>discrete random variable</b>, and the rule giving the mass at every value <i>x</i> is its <b>Probability Mass Function (PMF)</b>.',
        ],
        formula:
          '<math display="inline"><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mi>P</mi><mo stretchy="false">(</mo><mi>X</mi><mo>=</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mo>{</mo><mi>ω</mi><mo>∈</mo><mi>Ω</mi><mo>:</mo><mi>X</mi><mo stretchy="false">(</mo><mi>ω</mi><mo stretchy="false">)</mo><mo>=</mo><mi>x</mi><mo>}</mo><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="def-formula-note">every p<sub>X</sub>(x) ≥ 0, and summing across all values gives ∑ p<sub>X</sub>(x) = 1</span>',
        example: [
          'Roll two fair six-sided dice. The sample space Ω consists of <span class="mono">|Ω| = 36</span> equally likely ordered pairs <span class="mono">(d₁, d₂)</span>.',
          'For the sum <span class="mono">X(d₁, d₂) = d₁ + d₂</span>, the preimage of <span class="mono">x = 2</span> contains a single pair <span class="mono">{(1, 1)}</span>, whereas the preimage of <span class="mono">x = 7</span> contains six pairs: <span class="mono">{(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)}</span>.',
          'Counting preimages gives <math display="inline"><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><mn>2</mn><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>1</mn><mn>36</mn></mfrac><mo>≈</mo><mn>2.8%</mn></math> versus <math display="inline"><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><mn>7</mn><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>6</mn><mn>36</mn></mfrac><mo>=</mo><mfrac><mn>1</mn><mn>6</mn></mfrac><mo>≈</mo><mn>16.7%</mn></math>. If instead you measure <span class="mono">M = max(d₁, d₂)</span> on the same 36 pairs, 11 pairs contain at least one 6, pushing <math display="inline"><msub><mi>p</mi><mi>M</mi></msub><mo stretchy="false">(</mo><mn>6</mn><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>11</mn><mn>36</mn></mfrac><mo>≈</mo><mn>30.6%</mn></math>.',
        ],
        note: '<b>Why every PMF sums to 1:</b> because each <i>ω ∈ Ω</i> maps to one and only one number <i>X(ω)</i>, the preimages slice Ω into mutually exclusive pieces whose measures add back up to <i>μ(Ω)</i>.',
      },
      {
        label: 'Concept 03 · Discrete vs. Continuous',
        title: 'Isolated spikes versus continuous intervals',
        body: [
          'Financial models rely on two main types of random variables depending on what subset of ℝ their values fill.',
          'A <b>discrete</b> variable places positive probability lumps on separated points — like how many bonds default in a 20-issuer credit basket. A <b>continuous</b> variable varies smoothly across intervals — like tomorrow’s log return on a stock index — where hitting one infinite-precision number has measure zero, so probability lives on <b>intervals</b> <span class="mono">[a, b]</span>.',
        ],
        formula:
          '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>a</mi><mo>≤</mo><mi>X</mi><mo>≤</mo><mi>b</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mo>{</mo><mi>ω</mi><mo>∈</mo><mi>Ω</mi><mo>:</mo><mi>a</mi><mo>≤</mo><mi>X</mi><mo stretchy="false">(</mo><mi>ω</mi><mo stretchy="false">)</mo><mo>≤</mo><mi>b</mi><mo>}</mo><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="def-formula-note">unified interval preimage for both discrete jumps and continuous densities</span>',
        example: [
          'Consider a 1-year corporate bond that pays in full with measure <span class="mono">0.98</span> or defaults with measure <span class="mono">0.02</span>.',
          'Its <b>default indicator</b> <span class="mono">I(ω) ∈ {0, 1}</span> is discrete, placing exact point masses <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>I</mi><mo>=</mo><mn>1</mn><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>2</mn><mn>100</mn></mfrac><mo>=</mo><mn>0.02</mn></math> and <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>I</mi><mo>=</mo><mn>0</mn><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>98</mn><mn>100</mn></mfrac><mo>=</mo><mn>0.98</mn></math>.',
          'By contrast, an equity ETF’s daily return <i>R</i> is modeled continuously: <span class="mono">P(R = +0.500000…%) = 0</span>, so risk managers compute range probabilities like <span class="mono">P(−2% ≤ R ≤ +2%)</span> — which Lesson 2.3 turns into area under a density curve.',
        ],
        note: '<b>Technical footnote (measurability):</b> in formal measure theory, a function <span class="mono">X : Ω → ℝ</span> qualifies as a random variable only if every preimage <span class="mono">{ω : X(ω) ≤ x}</span> is a measurable event in Ω so <i>μ</i> can evaluate it. Every standard algebraic or piecewise payoff in finance satisfies this automatically.',
      },
    ],
    simpleSummary: {
      id: 'simple-summary',
      label: 'Plain-English Summary · How to picture it',
      title: 'Think of a random variable as a number tag for chance',
      body: [
        'You do not need to memorize terms like <i>preimage</i> or <i>measurability</i>. The one intuition to keep is simple: <b>a random variable is just a rule that tags every messy real-world outcome with a number.</b>',
        'For a <b>continuous</b> example, take <b>tomorrow’s daily return <i>R</i> on a broad stock ETF</b>. Tomorrow’s market outcome <i>ω</i> mixes earnings news, rates, and investor mood — too messy to average directly. The random variable <i>R(ω)</i> reads that outcome and outputs one number on a smooth scale, such as <span class="mono">−2.4%</span>, <span class="mono">0.0%</span>, or <span class="mono">+1.3%</span>.',
      ],
      visual: `
        <svg viewBox="0 0 640 242" role="img" aria-label="Continuous random variable example showing a smooth bell-shaped density curve for tomorrow's daily stock ETF return R, centered at 0 percent with 68.3 percent between minus 1 and plus 1 percent and 2.3 percent below minus 2 percent">
          <text x="62" y="19" fill="var(--ink)" font-family="var(--mono)" font-size="11.5" font-weight="700">CONTINUOUS EXAMPLE · Tomorrow’s daily ETF return R (μ = 0%, σ = 1%)</text>
          <text x="62" y="34" fill="var(--mute)" font-family="var(--mono)" font-size="10.5">Height = relative likelihood (density) · Shaded area = probability of landing in that range</text>

          <!-- Shaded regions computed from standard Normal(0, 1) -->
          <path d="M252.6 188 L252.6 113.1 L260.5 105.6 L268.5 98.3 L276.4 91.3 L284.4 84.9 L292.3 79.0 L300.2 74.0 L308.2 70.0 L316.1 67.0 L324.1 65.1 L332.0 64.5 L339.9 65.1 L347.9 67.0 L355.8 70.0 L363.8 74.0 L371.7 79.0 L379.6 84.9 L387.6 91.3 L395.5 98.3 L403.5 105.6 L411.4 113.1 L411.4 188 Z" fill="var(--teal)" opacity="0.28"/>
          <path d="M62.0 188 L62.0 187.6 L69.9 187.5 L77.9 187.3 L85.8 187.0 L93.8 186.6 L101.7 186.2 L109.6 185.5 L117.6 184.8 L125.5 183.8 L133.5 182.6 L141.4 181.1 L149.4 179.2 L157.3 177.0 L165.2 174.4 L173.2 171.3 L173.2 188 Z" fill="var(--coral)" opacity="0.62"/>

          <!-- Density curve -->
          <path d="M62.0 187.6 L69.9 187.5 L77.9 187.3 L85.8 187.0 L93.8 186.6 L101.7 186.2 L109.6 185.5 L117.6 184.8 L125.5 183.8 L133.5 182.6 L141.4 181.1 L149.4 179.2 L157.3 177.0 L165.2 174.4 L173.2 171.3 L181.1 167.7 L189.1 163.6 L197.0 158.9 L204.9 153.7 L212.9 147.9 L220.8 141.7 L228.8 135.0 L236.7 127.9 L244.6 120.6 L252.6 113.1 L260.5 105.6 L268.5 98.3 L276.4 91.3 L284.4 84.9 L292.3 79.0 L300.2 74.0 L308.2 70.0 L316.1 67.0 L324.1 65.1 L332.0 64.5 L339.9 65.1 L347.9 67.0 L355.8 70.0 L363.8 74.0 L371.7 79.0 L379.6 84.9 L387.6 91.3 L395.5 98.3 L403.5 105.6 L411.4 113.1 L419.4 120.6 L427.3 127.9 L435.2 135.0 L443.2 141.7 L451.1 147.9 L459.1 153.7 L467.0 158.9 L474.9 163.6 L482.9 167.7 L490.8 171.3 L498.8 174.4 L506.7 177.0 L514.6 179.2 L522.6 181.1 L530.5 182.6 L538.5 183.8 L546.4 184.8 L554.4 185.5 L562.3 186.2 L570.2 186.6 L578.2 187.0 L586.1 187.3 L594.1 187.5 L602.0 187.6" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/>

          <!-- Guide lines for center & boundaries -->
          <line x1="332.0" y1="64.5" x2="332.0" y2="188" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="4 4"/>
          <line x1="173.2" y1="171.3" x2="173.2" y2="188" stroke="var(--coral)" stroke-width="1.6"/>
          <line x1="252.6" y1="113.1" x2="252.6" y2="188" stroke="var(--teal)" stroke-width="1.2" opacity="0.7"/>
          <line x1="411.4" y1="113.1" x2="411.4" y2="188" stroke="var(--teal)" stroke-width="1.2" opacity="0.7"/>

          <!-- Axes -->
          <line x1="62" y1="54" x2="62" y2="188" stroke="var(--edge-strong)" stroke-width="1.6"/>
          <line x1="62" y1="188" x2="602" y2="188" stroke="var(--edge-strong)" stroke-width="1.6"/>

          <!-- X-axis ticks & labels -->
          <g font-family="var(--mono)" font-size="11" fill="var(--mute)" text-anchor="middle">
            <line x1="93.8" y1="188" x2="93.8" y2="193" stroke="var(--edge-strong)"/><text x="93.8" y="207">−3%</text>
            <line x1="173.2" y1="188" x2="173.2" y2="193" stroke="var(--coral)"/><text x="173.2" y="207" fill="var(--coral)" font-weight="700">−2%</text>
            <line x1="252.6" y1="188" x2="252.6" y2="193" stroke="var(--edge-strong)"/><text x="252.6" y="207">−1%</text>
            <line x1="332.0" y1="188" x2="332.0" y2="193" stroke="var(--teal)"/><text x="332.0" y="207" fill="var(--ink)" font-weight="700">0%</text>
            <line x1="411.4" y1="188" x2="411.4" y2="193" stroke="var(--edge-strong)"/><text x="411.4" y="207">+1%</text>
            <line x1="490.8" y1="188" x2="490.8" y2="193" stroke="var(--edge-strong)"/><text x="490.8" y="207">+2%</text>
            <line x1="570.2" y1="188" x2="570.2" y2="193" stroke="var(--edge-strong)"/><text x="570.2" y="207">+3%</text>
          </g>
          <text x="332" y="229" text-anchor="middle" fill="var(--mute)" font-family="var(--mono)" font-size="11" font-weight="600">Daily return R(ω) — percentage change over one trading day</text>

          <!-- Y-axis label -->
          <text x="24" y="122" text-anchor="middle" transform="rotate(-90 24 122)" fill="var(--mute)" font-family="var(--mono)" font-size="10.5" font-weight="600">Relative likelihood (density)</text>

          <!-- Callouts -->
          <g font-family="var(--mono)" font-size="10.5">
            <text x="332" y="55" text-anchor="middle" fill="var(--ink)" font-weight="700">Peak: most days land near 0%</text>

            <text x="332" y="138" text-anchor="middle" fill="var(--teal)" font-weight="700" font-size="12">68.3% of days</text>
            <text x="332" y="153" text-anchor="middle" fill="var(--ink)">Normal daily swing (−1% to +1%)</text>

            <line x1="136" y1="176" x2="112" y2="132" stroke="var(--coral)" stroke-width="1.3"/>
            <circle cx="136" cy="176" r="2.8" fill="var(--coral)"/>
            <text x="110" y="114" text-anchor="middle" fill="var(--coral)" font-weight="700">2.3% chance</text>
            <text x="110" y="127" text-anchor="middle" fill="var(--mute)">Drop of −2% or worse</text>
          </g>
        </svg>`,
      use: [
        '<b>Compare assets cleanly:</b> once every stock’s future is written as a random variable <i>R</i>, you can immediately see which one swings wider (riskier) and which one averages higher.',
        '<b>Measure downside risk in advance:</b> instead of guessing “could it drop tomorrow?”, you read a shaded range like <span class="mono">P(R ≤ −2%) ≈ 2.3%</span> — roughly 1 bad day every ~44 trading days.',
        '<b>Combine into portfolios:</b> because random variables are numbers, you can add weighted returns <span class="mono">w₁R₁ + w₂R₂</span> to see whether diversification shrinks that red left tail.',
      ],
    },
    vizTitle: 'Map a 36-outcome dice space Ω onto different random variables',
    vizLead: 'Switch between three functions X(d₁, d₂) defined on the exact same 6×6 sample space Ω. Click any grid cell or bar to highlight its preimage X⁻¹(x), then roll 1×, 50×, or 500× to watch simulated frequencies converge to the exact PMF.',
    formula:
      '<math display="inline"><mi>X</mi><mo>:</mo><mi>Ω</mi><mo>→</mo><mi>ℝ</mi><mo>,</mo><mspace width="1.1em"/><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mrow><mi>μ</mi><mo stretchy="false">(</mo><mo>{</mo><mi>ω</mi><mo>∈</mo><mi>Ω</mi><mo>:</mo><mi>X</mi><mo stretchy="false">(</mo><mi>ω</mi><mo stretchy="false">)</mo><mo>=</mo><mi>x</mi><mo>}</mo><mo stretchy="false">)</mo></mrow><mrow><mi>μ</mi><mo stretchy="false">(</mo><mi>Ω</mi><mo stretchy="false">)</mo></mrow></mfrac></math><span class="formula-eq-sub">equally likely Ω: <math display="inline"><mfrac><mrow><mo>|</mo><msup><mi>X</mi><mrow><mo>−</mo><mn>1</mn></mrow></msup><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>|</mo></mrow><mrow><mo>|</mo><mi>Ω</mi><mo>|</mo></mrow></mfrac></math></span><span class="formula-eq-sub">total mass: <math display="inline"><munder><mo>∑</mo><mi>x</mi></munder><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mn>1</mn></math></span>',
    terms: [
      ['X : Ω → ℝ', 'Random variable — deterministic rule mapping each raw outcome ω ∈ Ω to a real number'],
      ['X⁻¹(x)', 'Preimage {ω ∈ Ω : X(ω) = x} — the subset of outcomes in Ω that collapse onto value x'],
      ['p<sub>X</sub>(x)', 'Probability Mass Function (PMF) — probability pushed onto each discrete value x'],
    ],
    takeaways: [
      '<b>Same sample space Ω, many payoffs:</b> an asset price, an option payoff max(S<sub>T</sub> − K, 0), and a default flag are simply different functions acting on the same future market states.',
      '<b>Preimage size shapes the distribution:</b> middle sums occur far more often than extremes because many distinct outcome pairs collapse onto the same middle number.',
      '<b>Numbers unlock portfolio math:</b> once outcomes become real values X(ω), we can integrate densities (Lesson 2.3), take expectations E[X] (Lesson 2.4), and combine asset returns.',
    ],
    quiz: [
      {
        q: 'Mathematically, what is a random variable X?',
        opts: [
          'An unknown constant in an equation that you solve for using algebra',
          'A deterministic function X : Ω → ℝ assigning a number to each outcome',
          'A random number generator that replaces the underlying sample space Ω',
        ],
        ans: 1,
        why: 'Nature randomly draws ω ∈ Ω, and the fixed function X maps that outcome onto a real number X(ω).',
      },
      {
        q: 'On two fair dice (36 equally likely pairs), let X = max(d₁, d₂). What are P(X = 1) and P(X = 6)?',
        opts: [
          '1/36 and 11/36, matching how many pairs in Ω map to each value',
          '1/6 and 1/6, because there are six possible maximum faces',
          '2/36 and 12/36, because rolling two dice doubles every face weight',
        ],
        ans: 0,
        why: 'Only (1,1) maps to max = 1 (1/36), whereas 11 pairs contain at least one 6 — (1,6)…(6,6)…(6,1) — giving 11/36.',
      },
      {
        q: 'Which pair properly distinguishes a discrete random variable from a continuous one in finance?',
        opts: [
          'Daily index log return is discrete; bond default count in a basket is continuous',
          'ETF return is discrete whenever markets rise; coin-flip count is continuous',
          'Bond default count in a basket is discrete; daily index log return is continuous',
        ],
        ans: 2,
        why: 'Default counts jump across isolated integers {0, 1, …, n}, while daily index returns span continuous intervals.',
      },
    ],
  },

  '2.3': {
    heading: 'Probability is area under the PDF — and height on the CDF',
    intro: [
      'For a continuous random variable, hitting one exact infinite-precision number (like <span class="mono">+1.000000%</span>) has probability zero. Instead, probability lives in intervals — measured as <b>area under the density curve (PDF)</b>, or equivalently as a <b>vertical jump on the cumulative curve (CDF)</b>.',
    ],
    blocks: [
      {
        label: 'Concept 01 · Probability Density Function',
        title: 'PDF f(x): probability per unit width',
        body: [
          'The <b>PDF</b> measures how tightly probability is packed around <i>x</i>. Because it is a <i>density</i> (height ÷ width), <i>f(x)</i> can exceed 1 — as long as it stays non-negative and the total area under the entire curve equals 1.',
        ],
        formula:
          '<math display="inline"><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>≥</mo><mn>0</mn><mo>,</mo><mspace width="1.4em"/><msubsup><mo>∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>∞</mi></msubsup><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>x</mi><mo>=</mo><mn>1</mn></math><span class="def-formula-note">density is non-negative and integrates to 100% total probability</span>',
        example: [
          'Take a flat <b>Uniform</b> distribution on the narrow interval <span class="mono">[0, 0.2]</span> (width = <span class="mono">0.2</span>).',
          'To make total area equal <span class="mono">1</span>, the density height must be <math display="inline"><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mfrac><mn>1</mn><mn>0.2</mn></mfrac><mo>=</mo><mn>5</mn></math> inside <span class="mono">[0, 0.2]</span> — well above 1, yet completely valid because <span class="mono">5 × 0.2 = 1</span>.',
        ],
        note: '<b>Common trap:</b> never read <i>f(x)</i> directly as “the probability of <i>x</i>”. For a tiny interval of width <i>dx</i>, the probability is the thin rectangle area <b>f(x) · dx</b>.',
      },
      {
        label: 'Concept 02 · Cumulative Distribution Function',
        title: 'CDF F(x): running total of area',
        body: [
          'The <b>CDF</b> keeps a running sum of probability from −∞ up to <i>x</i>, climbing monotonically from 0 to 1. Its slope is the PDF (<span class="mono">F′(x) = f(x)</span>), and it turns any interval probability into one clean subtraction.',
        ],
        formula:
          '<math display="inline"><mi>F</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mi>P</mi><mo stretchy="false">(</mo><mi>X</mi><mo>≤</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><msubsup><mo>∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>x</mi></msubsup><mi>f</mi><mo stretchy="false">(</mo><mi>t</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>t</mi><mo>,</mo><mspace width="1.2em"/><msup><mi>F</mi><mo>′</mo></msup><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo></math><span class="def-formula-note">steep CDF = tall PDF · flat CDF = near-zero density</span>',
        example: [
          'Suppose a return distribution has <span class="mono">F(−1) = 0.16</span> and <span class="mono">F(+1) = 0.84</span>.',
          'Rather than integrating under the bell by hand, subtract the two CDF heights: <math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mo>−</mo><mn>1</mn><mo>≤</mo><mi>X</mi><mo>≤</mo><mn>1</mn><mo stretchy="false">)</mo><mo>=</mo><mi>F</mi><mo stretchy="false">(</mo><mn>1</mn><mo stretchy="false">)</mo><mo>−</mo><mi>F</mi><mo stretchy="false">(</mo><mo>−</mo><mn>1</mn><mo stretchy="false">)</mo><mo>=</mo><mn>0.84</mn><mo>−</mo><mn>0.16</mn><mo>=</mo><mn>0.68</mn></math> (68%).',
        ],
        note: '<b>Quantile shortcut:</b> flipping the CDF backward gives percentiles — <span class="mono">F⁻¹(0.05)</span> is the cutoff below which the worst 5% of days land (95% Value at Risk).',
      },
      {
        label: 'Concept 03 · Quick Math Bridge',
        title: 'Integral (∫) vs. Sum (∑) — how to read it',
        body: [
          'An integral looks intimidating, but it is just the <b>continuous cousin of a sum</b>. On a discrete bar chart (like dice), you add up bar heights: <b>∑</b>. On a smooth curve, you slice the interval into infinitely thin strips of width <i>dx</i> and add up their areas: <b>∫</b>.',
        ],
        formula:
          '<math display="inline"><munder><mo>∑</mo><mrow><mi>a</mi><mo>≤</mo><msub><mi>x</mi><mi>i</mi></msub><mo>≤</mo><mi>b</mi></mrow></munder><msub><mi>p</mi><mi>X</mi></msub><mo stretchy="false">(</mo><msub><mi>x</mi><mi>i</mi></msub><mo stretchy="false">)</mo><mspace width="1.2em"/><mo>⟶</mo><mspace width="1.2em"/><msubsup><mo>∫</mo><mi>a</mi><mi>b</mi></msubsup><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>x</mi></math><span class="def-formula-note">discrete: add bar heights · continuous: add thin rectangle areas f(x) · dx</span>',
        example: [
          'On a <b>die</b>, <span class="mono">P(X ≤ 2) = p(1) + p(2)</span> adds two separate bars.',
          'On a <b>smooth return curve</b>, imagine a histogram whose bars get narrower and narrower (<span class="mono">Δx → dx</span>). The exact same sum of bar areas simply turns into the integral <span class="mono">∫ f(x) dx</span>.',
        ],
        note: '<b>Mental shortcut:</b> whenever you see <b>∫</b> in probability or finance, read it simply as <i>“add up the area under the curve.”</i>',
      },
    ],
    vizTitle: 'Link shaded PDF area to CDF height',
    vizLead: 'Slide the lower bound a and upper bound b. Notice how the shaded area on the top PDF curve equals the exact vertical gap on the bottom CDF curve.',
    formula:
      '<math display="inline"><mi>P</mi><mo stretchy="false">(</mo><mi>a</mi><mo>≤</mo><mi>X</mi><mo>≤</mo><mi>b</mi><mo stretchy="false">)</mo><mo>=</mo><msubsup><mo>∫</mo><mi>a</mi><mi>b</mi></msubsup><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>x</mi><mo>=</mo><mi>F</mi><mo stretchy="false">(</mo><mi>b</mi><mo stretchy="false">)</mo><mo>−</mo><mi>F</mi><mo stretchy="false">(</mo><mi>a</mi><mo stretchy="false">)</mo></math><span class="formula-eq-sub">slope: <math display="inline"><msup><mi>F</mi><mo>′</mo></msup><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo></math></span><span class="formula-eq-sub">total area: <math display="inline"><msubsup><mo>∫</mo><mrow><mo>−</mo><mi>∞</mi></mrow><mi>∞</mi></msubsup><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mspace width="0.2em"/><mi>d</mi><mi>x</mi><mo>=</mo><mn>1</mn></math></span>',
    terms: [
      ['f(x)', 'PDF (density) — slope of the CDF; probability per unit width'],
      ['F(x)', 'CDF — cumulative probability P(X ≤ x), climbing from 0 to 1'],
      ['∫ₐᵇ f(x) dx', 'Continuous sum of thin areas f(x) · dx between a and b'],
    ],
    formulaExample: {
      label: 'Simple Worked Example · Triangular density f(x) = 2x on [0, 1]',
      steps: [
        'Skip the bell curve for a moment and use the simplest sloped density: <math display="inline"><mi>f</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><mn>2</mn><mi>x</mi></math> on <span class="mono">[0, 1]</span> (and 0 everywhere else). Its total area is a right triangle: <math display="inline"><mfrac><mn>1</mn><mn>2</mn></mfrac><mo>·</mo><mn>1</mn><mo>·</mo><mn>2</mn><mo>=</mo><mn>1</mn></math>.',
        '<b>Find the CDF by integrating:</b> <math display="inline"><mi>F</mi><mo stretchy="false">(</mo><mi>x</mi><mo stretchy="false">)</mo><mo>=</mo><msubsup><mo>∫</mo><mn>0</mn><mi>x</mi></msubsup><mn>2</mn><mi>t</mi><mspace width="0.2em"/><mi>d</mi><mi>t</mi><mo>=</mo><msup><mi>x</mi><mn>2</mn></msup></math> for <span class="mono">0 ≤ x ≤ 1</span>. Notice the slope check works: <span class="mono">F′(x) = 2x = f(x)</span>.',
        '<b>Find P(0.5 ≤ X ≤ 1) by subtracting:</b> <math display="inline"><mi>F</mi><mo stretchy="false">(</mo><mn>1</mn><mo stretchy="false">)</mo><mo>−</mo><mi>F</mi><mo stretchy="false">(</mo><mn>0.5</mn><mo stretchy="false">)</mo><mo>=</mo><msup><mn>1</mn><mn>2</mn></msup><mo>−</mo><msup><mn>0.5</mn><mn>2</mn></msup><mo>=</mo><mn>1</mn><mo>−</mo><mn>0.25</mn><mo>=</mo><mn>0.75</mn></math> (<b>75%</b>) — matching the shaded trapezoid area on the left and the vertical jump on the right.',
      ],
      visual: `
        <svg viewBox="0 0 640 200" role="img" aria-label="Side by side static graphs of PDF f(x) = 2x and CDF F(x) = x squared on [0, 1] highlighting P(0.5 <= X <= 1) = 0.75">
          <!-- Left panel: PDF f(x) = 2x -->
          <text x="52" y="18" fill="var(--ink)" font-family="var(--mono)" font-size="11.5" font-weight="700">PDF · f(x) = 2x (triangle)</text>
          <!-- Shaded trapezoid for [0.5, 1]: (0.5,0)-(0.5,1)-(1,2)-(1,0) -->
          <polygon points="162,158 162,98 272,38 272,158" fill="var(--gold)" opacity="0.32"/>
          <!-- Axes -->
          <line x1="52" y1="34" x2="52" y2="158" stroke="var(--edge-strong)" stroke-width="1.5"/>
          <line x1="52" y1="158" x2="290" y2="158" stroke="var(--edge-strong)" stroke-width="1.5"/>
          <!-- PDF line -->
          <line x1="52" y1="158" x2="272" y2="38" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Dashed guides -->
          <line x1="162" y1="98" x2="162" y2="158" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="3 3"/>
          <line x1="52" y1="98" x2="162" y2="98" stroke="var(--mute)" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="52" y1="38" x2="272" y2="38" stroke="var(--mute)" stroke-width="1" stroke-dasharray="3 3"/>
          <!-- Ticks -->
          <g font-family="var(--mono)" font-size="10.5" fill="var(--mute)">
            <text x="45" y="162" text-anchor="end">0</text>
            <text x="45" y="102" text-anchor="end">1</text>
            <text x="45" y="42" text-anchor="end">2</text>
            <text x="52" y="174" text-anchor="middle">0</text>
            <text x="162" y="174" text-anchor="middle" fill="var(--teal)" font-weight="700">0.5</text>
            <text x="272" y="174" text-anchor="middle">1</text>
            <text x="162" y="191" text-anchor="middle" font-weight="600">x</text>
          </g>
          <text x="218" y="130" text-anchor="middle" fill="var(--gold)" font-family="var(--mono)" font-size="11.5" font-weight="700">Area = 0.75</text>
          <text x="218" y="144" text-anchor="middle" fill="var(--ink)" font-family="var(--mono)" font-size="10">(75%)</text>

          <!-- Right panel: CDF F(x) = x^2 -->
          <text x="366" y="18" fill="var(--ink)" font-family="var(--mono)" font-size="11.5" font-weight="700">CDF · F(x) = x² (parabola)</text>
          <!-- Axes -->
          <line x1="366" y1="34" x2="366" y2="158" stroke="var(--edge-strong)" stroke-width="1.5"/>
          <line x1="366" y1="158" x2="604" y2="158" stroke="var(--edge-strong)" stroke-width="1.5"/>
          <!-- Dashed guides for F(0.5)=0.25 and F(1)=1 -->
          <line x1="366" y1="128" x2="476" y2="128" stroke="var(--mute)" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="366" y1="38" x2="586" y2="38" stroke="var(--mute)" stroke-width="1" stroke-dasharray="3 3"/>
          <line x1="476" y1="128" x2="476" y2="158" stroke="var(--teal)" stroke-width="1.4" stroke-dasharray="3 3"/>
          <!-- CDF parabola F(x) = x^2 mapped to x in [366,586], y in [158,38] -->
          <path d="M366 158 L388 156.8 L410 153.2 L432 147.2 L454 138.8 L476 128 L498 114.8 L520 99.2 L542 81.2 L564 60.8 L586 38" fill="none" stroke="var(--teal)" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Vertical jump bracket at x = 1 -->
          <line x1="593" y1="128" x2="593" y2="38" stroke="var(--gold)" stroke-width="4" stroke-linecap="round"/>
          <circle cx="476" cy="128" r="4.2" fill="var(--teal)"/>
          <circle cx="586" cy="38" r="4.2" fill="var(--orange)"/>
          <!-- Ticks -->
          <g font-family="var(--mono)" font-size="10.5" fill="var(--mute)">
            <text x="359" y="162" text-anchor="end">0</text>
            <text x="359" y="132" text-anchor="end">0.25</text>
            <text x="359" y="42" text-anchor="end">1.00</text>
            <text x="366" y="174" text-anchor="middle">0</text>
            <text x="476" y="174" text-anchor="middle" fill="var(--teal)" font-weight="700">0.5</text>
            <text x="586" y="174" text-anchor="middle">1</text>
            <text x="476" y="191" text-anchor="middle" font-weight="600">x</text>
          </g>
          <text x="580" y="92" text-anchor="end" fill="var(--gold)" font-family="var(--mono)" font-size="11.5" font-weight="700">Jump = 0.75</text>
          <text x="580" y="106" text-anchor="end" fill="var(--ink)" font-family="var(--mono)" font-size="10">1.00 − 0.25</text>
        </svg>`,
    },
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
      {
        q: 'What is the simplest way to think about the integral ∫ₐᵇ f(x) dx compared to a discrete sum ∑?',
        opts: ['Adding up infinitely thin rectangle areas f(x) · dx across [a, b]', 'Multiplying the highest peak f(x) by the midpoint between a and b', 'Counting how many integer values lie between a and b'],
        ans: 0,
        why: 'The integral is the continuous limit of summing histogram bar areas as bar width shrinks to dx.',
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
