// Complete 9-module, 50-lesson curriculum.
// Each lesson entry: [title, core intuition, interactive lab concept, live route (optional)].

export const modules = [
  {
    name: 'Describing Data',
    color: 'lime',
    line: 'Give a pile of numbers a shape.',
    lessons: [
      ['Data and Histograms', 'Data has a shape.', 'Drop points into bars and change how wide the bars are.'],
      ['Mean and Median', 'Extremes drag the mean, but hardly touch the median.', 'Pull one point on a seesaw and watch which one moves.'],
      ['Variance and Standard Deviation', 'Variance is the average squared distance from the mean.', 'Grow a real square from every point and compare their areas.'],
      ['Percentiles and Quantiles', 'A quantile splits the data into parts.', 'Slide a line through the points and count what is left behind.'],
      ['Skewness and Kurtosis', 'Same mean and variance, very different shape.', 'Bend the lean and the tails against a normal curve.'],
    ],
  },
  {
    name: 'Randomness and Random Variables',
    color: 'blue',
    line: 'Turn chance into numbers.',
    lessons: [
      ['What Is Probability?', 'From counting outcomes and measuring areas to ratios of measures.', 'Bias a six-sided die and watch the ratio of measures μ(A) / μ(Ω) change.'],
      ['Random Variables', 'A function from the sample space Ω to the real line — turning raw outcomes into numbers you can calculate with.', 'Switch rules X(ω) on a 36-outcome dice grid, inspect preimages, and roll up to 500× to match the PMF.'],
      ['PDF and CDF', 'Probability is the area under the density.', 'Select an area on one chart and see its height on the other.'],
      ['Expected Value', 'Expected value is a weighted average.', 'Design a slot machine and find out who wins.'],
      ['Conditional Probability', 'New information changes the odds.', 'Filter a crowd of 400 signals and count how many are real.'],
    ],
  },
  {
    name: 'Distributions',
    color: 'pink',
    line: 'Meet the shapes that randomness makes.',
    lessons: [
      ['Uniform and Bernoulli', 'The two simplest building blocks of chance.', 'Tune a ball dropper with your own odds.'],
      ['Binomial', 'Many yes-or-no trials add up to a bell.', 'Run a Galton board with more rows and a tilt.'],
      ['The Normal Distribution', 'Two numbers, the mean and the standard deviation, describe the whole bell.', 'Drag the bell curve with your hands.', 'normal-distribution'],
      ['Log-Normal', 'Multiplied growth is lopsided, and prices stay above zero.', 'Switch between adding and multiplying and watch the bell lean.'],
      ["Student's t and Fat Tails", 'Extremes happen more often than the bell says.', 'Race two distributions to the first crash.'],
      ['Distribution Zoo', 'Know which shape fits which story.', 'Match mystery samples to their distribution families.'],
    ],
  },
  {
    name: 'Sampling and Estimation',
    color: 'sky',
    line: 'Learn how little a sample tells you.',
    lessons: [
      ['Sample vs Population', 'You only ever see a sample.', 'Buy points and guess the hidden curve.'],
      ['Law of Large Numbers', 'Averages settle down as data grows.', 'Watch dozens of wobbling lines meet at one value.'],
      ['Central Limit Theorem', 'Averages turn into bells when the variance is finite.', 'Pick a non-normal shape and see a bell grow out of it.'],
      ['Confidence Intervals', 'What being 95% confident really means.', 'Launch 100 intervals and spot the ones that miss.'],
      ['Estimation Error in Returns', 'Average returns are very hard to pin down.', 'Add years of data and see how slowly the doubt shrinks.'],
    ],
  },
  {
    name: 'How Things Move Together',
    color: 'violet',
    line: 'See the links between assets.',
    lessons: [
      ['Covariance', 'The sign of moving together.', 'Colour a scatter plot with positive and negative rectangles.'],
      ['Correlation', 'The strength of a linear link, from −1 to 1.', 'Guess the correlation and keep your winning run alive.'],
      ['When Correlation Lies', 'One number can hide very different pictures.', 'Drag a single point and break a perfect correlation.'],
      ['Linear Regression', 'The line with the smallest squared errors.', 'Rotate a line and shrink the squares.'],
      ['Covariance Matrix', 'A whole market in one table.', 'Click a heatmap cell to open the pair behind it.'],
    ],
  },
  {
    name: 'Market Data and Returns',
    color: 'teal',
    line: 'Read prices like a statistician.',
    lessons: [
      ['Prices vs Returns', 'Why analysts study returns, not prices.', 'Melt a price chart into returns, then into a histogram.'],
      ['Simple and Log Returns', 'Log returns add up over time.', 'Win 50%, lose 50%, and see where you end.'],
      ['Compounding and Volatility Drag', 'Swings eat long-run growth.', 'Race two investments with the same average return.'],
      ['Volatility', 'The standard deviation of returns, scaled to a year.', 'Slide a window over a chart that changes colour.'],
      ['What Real Markets Look Like', 'Fat tails and clusters of wild days.', 'Tell a real market from a fake one.'],
    ],
  },
  {
    name: 'Modelling Markets',
    color: 'coral',
    line: 'Build a market from maths.',
    lessons: [
      ['Random Walk', 'Pure chance also draws trends.', 'Generate pure 50/50 walks and spot illusory trends.'],
      ['Geometric Brownian Motion', 'A price is drift plus noise.', 'Turn two dials and redraw dozens of glowing paths.'],
      ['Monte Carlo Simulation', 'The future is a distribution, not a number.', 'Fan out 1,000 futures and land them in a histogram.'],
      ['Changing Volatility (GARCH)', 'Storms tend to follow storms.', 'Press Shock and watch the calm return.'],
      ['CAPM and Beta', 'How much of a stock is just the market.', 'Turn beta up and amplify the market wave.'],
      ['Factor Models', 'Returns come from several sources.', 'Mix a return on a studio desk of factors.'],
    ],
  },
  {
    name: 'Measuring Risk',
    color: 'orange',
    line: 'Put a number on what can go wrong.',
    lessons: [
      ['Value at Risk', 'A loss you exceed only rarely.', 'Drag the line in the left tail.'],
      ['Expected Shortfall', 'How bad the bad days are on average.', 'Compare two portfolios with equal VaR and unequal pain.'],
      ['Drawdown', 'The fall from the peak and the climb back.', 'Sink a portfolio and see the gain it needs to recover.'],
      ['Sharpe Ratio', 'Extra return for each unit of risk.', 'Hunt for the steepest line.'],
      ['Stress Testing', 'Correlations often rise in a crisis.', 'Press Crisis and watch the heatmap ignite.'],
    ],
  },
  {
    name: 'Building Portfolios',
    color: 'gold',
    line: 'Put it all together.',
    lessons: [
      ['Weights, Return and Risk', 'Return averages out. Risk does not.', 'Drag a ring of weights and move the portfolio dot.'],
      ['The Magic of Diversification', 'Lower correlation means lower risk.', 'Bend the line between two assets until risk disappears.'],
      ['The Efficient Frontier', 'The best return for every level of risk.', 'Throw thousands of random portfolios and light up the edge.'],
      ['Minimum Variance and Max Sharpe', 'Two special points on the frontier.', 'Roll a ball to the lowest risk and swing the tangent line.'],
      ['Constraints', 'Rules reshape the frontier.', 'Switch rules on and watch the curve move.'],
      ['When Optimization Breaks', 'Tiny input errors can wreck the weights.', 'Shake the inputs, then calm them with shrinkage.'],
      ['Risk Parity and Black–Litterman', 'Share out risk, and add your own view.', 'Balance money against risk and dial in your conviction.'],
      ['Backtesting and Rebalancing', 'The past is easy to overfit.', 'Race strategies, then reveal the unseen data.'],
    ],
  },
];

export const route = (m, l) => modules[m].lessons[l][3] || `lesson-${m + 1}-${l + 1}`;

export const all = modules.flatMap((mod, m) =>
  mod.lessons.map((x, l) => ({
    m,
    l,
    id: `${m + 1}.${l + 1}`,
    title: x[0],
    idea: x[1],
    play: x[2],
    live: true,
    deepDive: Boolean(x[3]),
    route: route(m, l),
    color: mod.color,
  }))
);

// Custom geometric SVG glyph per module (120 x 60 viewBox).
export const glyph = [
  '<path d="M12 56V38h14v18M32 56V22h14v34M52 56V8h14v48M72 56V28h14v28M92 56V44h14v12" fill="currentColor"/>',
  '<rect x="10" y="10" width="42" height="42" rx="9" fill="currentColor"/><g fill="var(--c)"><circle cx="22" cy="22" r="4"/><circle cx="31" cy="31" r="4"/><circle cx="40" cy="40" r="4"/></g><circle cx="87" cy="31" r="22" fill="currentColor"/><circle cx="87" cy="31" r="14" fill="none" stroke="var(--c)" stroke-width="3"/>',
  '<path d="M4 56C38 56 40 6 60 6s22 50 56 50z" fill="currentColor"/>',
  '<g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M22 10h52M40 24h58M14 38h50M36 52h48"/><path d="M60 2v56" stroke-width="2"/></g>',
  '<g fill="currentColor"><circle cx="14" cy="50" r="5"/><circle cx="30" cy="38" r="5"/><circle cx="40" cy="47" r="5"/><circle cx="52" cy="28" r="5"/><circle cx="66" cy="35" r="5"/><circle cx="76" cy="18" r="5"/><circle cx="92" cy="22" r="5"/><circle cx="106" cy="8" r="5"/></g>',
  '<path d="M4 48l14-12 12 8 16-24 12 12 14-18 14 14 14-20 14 6" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
  '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M6 34C40 32 70 12 114 4M6 34c40-2 70-10 108-12M6 34c40 0 70 2 108 6M6 34c40 2 70 14 108 22"/></g>',
  '<path d="M4 56C38 56 40 6 60 6s22 50 56 50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M4 56c18 0 28-9 36-22v22z" fill="currentColor"/>',
  '<path d="M100 6C40 8 18 22 18 34s14 18 34 22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="42" cy="17" r="9" fill="currentColor"/>',
];
