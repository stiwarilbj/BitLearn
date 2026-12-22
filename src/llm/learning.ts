import {
  p,
  swap,
  tune,
  order,
  ribbon,
  flow,
  bars,
  probs,
  curve,
  budget,
  nums,
  fmt,
  pct,
  softmax,
  sigmoid,
  sample,
  truncate,
} from './model.ts'
const drinks = 'tea|juice|water|soda'
const base = [0.5, 0.3, 0.15, 0.05]
const name = (i: number) => drinks.split('|')[i]
const draw = (p: number[], u: number) => 'Draw ' + fmt(u) + ' → ' + name(sample(p, u))
export const decoding = [
  p(
    'Turn States into Logits',
    'How many output scores does a decoder with a vocabulary of 8,000 produce for one next position?',
    '8,000|One|The hidden width',
    'Each token is a candidate.',
    'A language modeling head projects the final hidden state to one real-valued score per vocabulary item. A score may be negative. Weight tying reuses the input embedding rows as output directions.',
    tune('Second hidden coordinate', 5, 3, (x) =>
      bars('tea|juice|water', [2, x, 2 - x], 'State [2, ' + x + '] · rows [1,0], [0,1], [1,−1]', '', 5),
    ),
    'Find the smallest whole coordinate that makes juice the unique winner.',
    'At two, tea and juice tie. At three, juice scores three and tea stays at two. The output head need not normalize the state into probabilities itself.',
  ),
  p(
    'Odds from Logit Gaps',
    'Two logits are equal. What odds do their tokens have against each other under softmax?',
    '1 to 1|2 to 1|It depends on the other logits',
    'Shared denominators cancel.',
    'The probability ratio is exp(logit A − logit B). Changing an unrelated candidate changes both probabilities but preserves their ratio. We use natural logarithms for this identity.',
    tune('Logit gap', 5, 2, (x) => probs('A|B', softmax([x, 0]), 'Odds · ' + fmt(Math.exp(x)) + ' to 1')),
    'Choose the gap that produces odds closest to 7.4 to 1.',
    'The gap of two yields e² ≈ 7.39. Doubling a logit gap squares the odds rather than doubling the probability.',
  ),
  p(
    'Turn Up the Temperature',
    'At a positive temperature, what happens to the ordering of fixed logits?',
    'It stays the same|It reverses|The last token always wins',
    'Division by a positive number preserves order.',
    'Sampling uses softmax(logits / T). Low temperatures concentrate probability on high logits. High temperatures flatten the distribution. Greedy decoding is often used separately at zero.',
    swap('T = 0.5|T = 1|T = 2', 2, (x) =>
      probs(drinks, softmax([3, 2, 1, 0], [0.5, 1, 2][x]), 'Same logits · 3, 2, 1, 0'),
    ),
    'Flatten the distribution until the leading token falls below 50%.',
    'At T = 2 the leader has about 46%. Flattening admits more low-score tokens and can change a sampled answer even though the leader stays tea.',
  ),
  p(
    'A Fixed Random Draw',
    'Probabilities in order are 50%, 30%, 15% and 5%. Which token contains the draw 0.63?',
    'juice|tea|water',
    'Lay the probability intervals end to end.',
    'Inverse transform sampling uses a uniform draw and selects the first cumulative probability above it. With a fixed ordering, each token gets an interval equal to its probability.',
    tune(
      'Draw in hundredths',
      99,
      80,
      (x) =>
        budget(
          drinks,
          base.map((n) => n * 100),
          100,
          draw(base, x / 100),
        ),
      35,
    ),
    'Find the smallest draw in hundredths that selects water. Intervals include their left edge.',
    'Tea ends at 0.50 and juice ends at 0.80. Water includes 0.80 through values below 0.95. Sampling randomness comes after computing the probabilities.',
  ),
  p(
    'Top-k Filtering',
    'What happens to a candidate ranked fourth under top-k with k = 3?',
    'It receives zero probability|Its probability doubles|It becomes the fallback token',
    'Only the k strongest candidates remain.',
    'Sort by score, retain k candidates and renormalize their mass. Fixed k controls the count regardless of whether the distribution is sharp or flat.',
    tune(
      'Extra choices after the leader',
      3,
      1,
      (x) => {
        const v = truncate(base, x + 1)
        return probs(drinks, v, 'k = ' + (x + 1) + ' · ' + draw(v, 0.6))
      },
      3,
    ),
    'Keep exactly two candidates and inspect how a fixed draw of 0.60 changes.',
    'Tea grows to 0.5 / 0.8 = 62.5%. The same draw that previously selected juice now lands in tea.',
  ),
  p(
    'Nucleus Sampling',
    'For sorted probabilities [0.50,0.30,0.15,0.05], how many tokens are needed to reach 90%?',
    '3|2|4',
    'Stop at the smallest prefix at or above the threshold.',
    'Top-p chooses a variable-size nucleus by cumulative probability. The final included token can push retained mass above p. Probabilities are normalized within the nucleus.',
    tune(
      'Top-p percent',
      100,
      81,
      (x) => {
        const v = truncate(base, 4, x / 100)
        return probs(drinks, v, v.filter(Boolean).length + ' tokens retained')
      },
      50,
    ),
    'Find the first whole percentage that brings water into the nucleus.',
    'The first two tokens cover exactly 80%. At 81% the third must join and the retained original mass jumps to 95%.',
  ),
  p(
    'Local Winners Can Lose',
    'Path A starts at 0.6 and then takes a 0.4 completion. Path B starts at 0.4 and then takes a 0.9 completion. Which complete path is likelier?',
    'B|A|They tie',
    'Compare products, not first steps.',
    'Greedy search commits to A, losing the opportunity to choose B. A beam keeps several partial sequences, but pruning still cannot guarantee a global optimum in general.',
    swap('First token|Complete paths', 1, (x) =>
      probs(
        'A|B',
        x ? [0.6 * 0.4, 0.4 * 0.9] : [0.6, 0.4],
        x ? 'Only the two named completions are shown' : 'Two initial branches',
      ),
    ),
    'Show the step at which B overtakes A.',
    'The named completions have probabilities 0.24 and 0.36. Other endings carry the remaining mass. More likely strings need not be more useful answers.',
  ),
  p(
    'Challenge · Where to Stop',
    'A model emits END before reaching its token budget. What does a generator configured to honor END do?',
    'Stops that sequence|Always fills the remaining slots|Restarts training',
    'The budget is a maximum.',
    'A generator can stop on an end ID, a length cap or application-specific criteria. Finishing at a length cap may leave a partial word or incomplete structured output.',
    tune(
      'Maximum new tokens',
      7,
      4,
      (x) => {
        const n = Math.min(x, 4)
        return ribbon(
          'After the prompt',
          n ? ['tea', 'is', 'ready', 'END'].slice(0, n) : ['∅'],
          x >= 4 ? 'Stopped on END' : x ? 'Stopped at length cap' : 'No generation',
          x ? [n - 1] : [],
        )
      },
      2,
    ),
    'Use the smallest budget that reaches the END token after three content tokens.',
    'Four positions are consumed even if the interface hides END. Raising the limit further changes nothing once the stopping condition has fired.',
  ),
]
const loss = (x: number) => Math.log1p(Math.exp(-x))
const trajectory = (rate: number) => {
  const w = [-1]
  for (let i = 0; i < 8; i++) w.push(w[i] + rate * (1 - sigmoid(w[i])))
  return w
}
export const training = [
  p(
    'Teacher Forcing',
    'During ordinary next-token pretraining, which prefix does the model see after an incorrect prediction?',
    'The original training prefix|Only its own error|The next document',
    'Targets already exist in the dataset.',
    'Teacher forcing feeds true preceding tokens at each position. With causal masking, all positions can be processed together. During generation a sampled error can become part of the next input.',
    swap('Training|Generation', 1, (x) =>
      ribbon(
        'The model predicted dog instead of cat',
        x ? 'The|dog|…' : 'The|cat|…',
        x ? 'Uses the sampled prefix' : 'Uses the recorded prefix',
        [1],
      ),
    ),
    'Switch to the mode where the wrong prediction influences the next input.',
    'Generation feeds back dog. Teacher forcing would condition the next prediction on cat, so the two modes expose the model to different histories.',
  ),
  p(
    'Surprise Has a Price',
    'Which prediction receives the larger cross-entropy loss for the observed token?',
    'Probability 0.01|Probability 0.8|Both incur the same loss',
    'Evaluate −log p.',
    'For a one-hot target the loss is the negative log probability of the observed token. A confidently wrong prediction has a large penalty. Log base two measures bits and natural logs measure nats.',
    tune('Halvings of target probability', 8, 3, (x) =>
      curve(nums(9), x, 'p = ' + pct(2 ** -x) + ' · ' + x + ' bits of loss', 'Halvings'),
    ),
    'Make the target probability 12.5% and read off its loss in bits.',
    'Three halvings give 1/8. Negative log₂ of 1/8 is three. Doubling the probability removes one bit of surprise.',
  ),
  p(
    'Mean Loss and Perplexity',
    'A model averages two bits of loss per token. What is its perplexity?',
    '4|2|8',
    'Invert the base-two logarithm.',
    'Perplexity is two raised to mean loss in bits, or e raised to mean loss in nats. It behaves like an effective number of equally likely choices. Comparisons depend on the tokenizer and dataset.',
    tune('Last token loss · bits', 7, 5, (x) =>
      bars(
        'Token 1|Token 2|Token 3',
        [1, 3, x],
        'Mean · ' + fmt((4 + x) / 3) + ' bits   /   perplexity · ' + fmt(2 ** ((4 + x) / 3)),
        '',
        7,
      ),
    ),
    'Set the final loss so the sequence perplexity equals 8.',
    'Losses 1, 3 and 5 average to three bits. Exponentiating the average gives eight. Averaging individual perplexities would give a different result.',
  ),
  p(
    'Which Way Should a Logit Move?',
    'For softmax cross-entropy in nats the logit gradient is p − y. What is it for a correct class assigned 0.2?',
    '−0.8|0.2|0.8',
    'The target entry is one.',
    'Subtract the one-hot label from the predicted distribution. A negative gradient means a small descent step raises that logit. The gradient entries sum to zero because probabilities and labels both sum to one.',
    swap('Target A|Target B|Target C', 2, (x) =>
      bars(
        'A|B|C',
        [0.5, 0.3, 0.2].map((v, i) => v - Number(i === x)),
        'Gradient p − y · probabilities [0.5, 0.3, 0.2]',
        '',
        1,
      ),
    ),
    'Choose the label that makes the third logit gradient −0.8.',
    'The gradient is [0.5, 0.3, −0.8]. Descent pushes down the two incorrect logits and raises the third. Shared network parameters couple these effects in a real model.',
  ),
  p(
    'Backpropagate a Signal',
    'A weight changes a hidden feature at rate 3. Loss changes with that feature at rate −2. What is the gradient through this path?',
    '−6|1|6',
    'Apply the chain rule.',
    'Multiply local derivatives along a path. When a parameter influences the loss by several routes, sum their contributions. Backpropagation reuses intermediate derivatives to do this efficiently.',
    tune('Second path contribution', 9, 6, (x) =>
      bars('First path|Second path|Total', [-6, x, x - 6], 'Combined gradient · ' + (x - 6), '', 9),
    ),
    'Cancel the gradient of the first path with an opposing route.',
    'A second contribution of +6 gives zero total. A vanishing gradient need not mean that either individual path was inactive.',
  ),
  p(
    'Take an Optimizer Step',
    'A scalar weight is 2 with gradient 4 and learning rate 0.1. What is its new value after plain gradient descent?',
    '1.6|2.4|0.4',
    'Subtract learning rate times gradient.',
    'A small update goes opposite the gradient. In the simulator, one positive binary example has loss log(1 + exp(−w)). Its gradient is sigmoid(w) − 1. Repeating it raises w.',
    tune('Updates', 8, 3, (x) => {
      const w = trajectory(1)
      return curve(w.map(loss), x, 'w = ' + fmt(w[x]) + ' · p = ' + pct(sigmoid(w[x])))
    }),
    'Find the first update count where the positive-class probability exceeds 65%.',
    'Starting at −1, three updates reach a probability near 67%. As the prediction improves, the gradient magnitude decreases.',
  ),
  p(
    'Learning Rate and Overshoot',
    'On loss L = w²/2, what happens at a learning rate of 2?',
    'The sign flips with unchanged loss|It reaches zero in one step|It always shrinks slowly',
    'The update is w ← (1 − rate)w.',
    'The local curvature limits the safe step size. A rate above two diverges on this quadratic. A model with many parameters has directions of different curvature, so a single rate is a compromise.',
    swap('0.5|1|2|2.2', 1, (x) => {
      const a = [0.5, 1, 2, 2.2][x]
      return curve(
        nums(7).map((i) => 2 * (1 - a) ** (2 * i)),
        6,
        'Start w = 2 · learning rate ' + a,
      )
    }),
    'Choose the rate that reaches zero loss after exactly one step.',
    'Rate one sends w directly to zero. This perfect step is specific to the curvature of this example.',
  ),
  p(
    'Challenge · One Training Step',
    'When should gradients be applied if four microbatches are meant to simulate one large batch?',
    'After all four contributions|After each token|Before computing loss',
    'Keep the weights fixed during accumulation.',
    'Compute losses and gradients on successive microbatches, scale them to represent a mean over all valid targets, then perform one optimizer step. Taking a step between microbatches changes the gradient evaluation point.',
    order(
      'Update weights|Compute loss|Forward pass|Backpropagate|Clear old gradients',
      '42130',
      flow('Clear|Predict|Loss|Gradient|Update', 3, 'One update without accumulation'),
    ),
    'Arrange one ordinary training step, clearing gradients at the beginning.',
    'The forward pass produces logits. Loss compares them with targets. Backpropagation accumulates gradients. The optimizer then updates parameters and any optimizer state.',
  ),
]
