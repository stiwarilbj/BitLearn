import {
  p,
  swap,
  tune,
  pick,
  ribbon,
  bars,
  probs,
  heat,
  budget,
  nums,
  sum,
  fmt,
  pct,
  sigmoid,
} from './model.ts'
export const feedback = [
  p(
    'Compare Two Answers',
    'Why ask a reviewer to choose between two answers to the same prompt?',
    'It measures a relative preference|It proves the winner is true|It determines an absolute reward scale',
    'Keep the request fixed.',
    'Pairwise data records a chosen response and a rejected alternative. Preferences can reflect usefulness, style or errors. The result depends on the prompt, rubric and population of reviewers.',
    pick(
      'Prompt|Chosen response|Reviewer’s screen width|Rejected response',
      '013',
      ribbon('One comparison', 'Summarize|A · concise|B · off topic', 'Reviewer prefers A'),
    ),
    'Choose the three fields in a basic preference-training example.',
    'Both answers share the same prompt. The comparison gives their ordering, without indicating how far apart they are in quality.',
  ),
  p(
    'Predict a Preference',
    'A pairwise reward model estimates P(A wins) = sigmoid(rA − rB). What happens when the scores tie?',
    '50%|0%|100%',
    'Evaluate sigmoid at zero.',
    'The logistic comparison depends on the score difference. A common offset does not affect the probability, so absolute reward values are not inherently calibrated measures of quality.',
    tune(
      'Score of A',
      8,
      5,
      (x) => {
        const a = sigmoid(x - 3)
        return probs('A preferred|B preferred', [a, 1 - a], 'B scores 3 · gap ' + (x - 3))
      },
      3,
    ),
    'Raise A to the smallest whole score that gives A at least an 85% chance of winning.',
    'A score of five beats three by two. Sigmoid(2) is about 88.1%. A one-point margin gives only about 73.1%.',
  ),
  p(
    'When Length Wins',
    'A reward gives two points per sentence regardless of accuracy. What behavior does maximizing it encourage?',
    'Adding sentences|Checking facts|Reducing latency',
    'Look for a way to improve the score without improving the answer.',
    'Optimizing a proxy can amplify an unintended shortcut. If reviewers or automated judges reward length independently of utility, an answer can grow while factual quality stagnates.',
    tune('Redundant sentences', 6, 4, (x) =>
      bars(
        'Proxy points|Correct facts',
        [2 * (x + 1), 1],
        'One useful sentence plus ' + x + ' redundant ones',
        '',
        14,
      ),
    ),
    'Reach exactly ten proxy points without adding another correct fact.',
    'Four redundant sentences inflate the score to ten. Compare against independent factuality checks and length-controlled pairs before trusting the proxy.',
  ),
  p(
    'Keep a Reference Policy',
    'Why penalize divergence from a reference model during reward optimization?',
    'To discourage excessive distribution drift|To guarantee truthful output|To eliminate every new behavior',
    'A familiar distribution anchors updates.',
    'A KL penalty trades reward against deviation from a reference distribution. For distributions P and Q, KL(P∥Q) averages log(P/Q) under P. It is directional and nonnegative.',
    tune(
      'New probability of A · tenths',
      10,
      5,
      (x) => {
        const a = x / 10
        const kl = sum([a, 1 - a].map((v) => (v ? v * Math.log(v / 0.5) : 0)))
        return probs('A|B', [a, 1 - a], 'Reference [0.5, 0.5] · KL ' + fmt(kl) + ' nats')
      },
      9,
    ),
    'Make the divergence from the uniform reference exactly zero.',
    'The probabilities must match the reference on both outcomes. A strong penalty may preserve useful behaviors but can also limit improvement.',
  ),
  p(
    'An RLHF Update',
    'What does a positive advantage indicate in a policy-gradient update?',
    'Outcome above its baseline|Every token is factual|The model should forget the prompt',
    'Compare observed reward to expected reward.',
    'Reinforcement learning from human feedback can train a reward model from comparisons, then optimize a policy using generated replies. An advantage estimates how much better an action was than expected. Practical updates can include clipping and penalties.',
    tune(
      'Observed return',
      10,
      7,
      (x) => bars('Return|Baseline|Advantage', [x, 5, x - 5], 'Advantage · ' + (x - 5), '', 10),
      3,
    ),
    'Produce a positive advantage of two over the baseline of five.',
    'Seven minus five gives two. In the simple policy-gradient term this favors the sampled behavior. It does not certify which part of the reply deserved credit.',
  ),
  p(
    'Direct Preference Optimization',
    'What data does standard DPO compare directly?',
    'Chosen and rejected replies with reference log probabilities|Only a single unlabelled answer|Human-written model weights',
    'Track how each answer changes relative to a reference.',
    'Direct Preference Optimization uses differences in policy-to-reference log ratios. It can train on preference pairs without fitting a separate explicit reward model. The margin here uses β = 1.',
    tune('Chosen log-ratio plus 2', 6, 3, (x) => {
      const m = x - 2 - -1
      return bars(
        'Chosen ratio in logs|Rejected ratio in logs|Margin',
        [x - 2, -1, m],
        'Preference loss · ' + fmt(Math.log1p(Math.exp(-m))),
        '',
        5,
      )
    }),
    'Set the chosen log-ratio so the reference-adjusted margin equals 2.',
    'A chosen log-ratio of +1 minus the rejected −1 gives two. The logistic loss falls to about 0.13. These are sequence log-ratios, not raw probabilities.',
  ),
  p(
    'Distill a Distribution',
    'Why might a student benefit from a teacher distribution instead of only its most likely token?',
    'It exposes plausible alternatives|It removes the need for inputs|It makes the student identical',
    'Two distributions can have the same winner.',
    'Distillation can fit soft targets or train on generated demonstrations. Soft targets transfer relative preferences among alternatives. Students can inherit teacher errors, so independent evaluation remains important.',
    swap('Student A|Student B|Student C', 1, (i) => {
      const v = [
        [0.98, 0.01, 0.01],
        [0.6, 0.3, 0.1],
        [0.6, 0.1, 0.3],
      ][i]
      return probs('Red|Green|Blue', v, 'Teacher · 60%, 30%, 10%')
    }),
    'Match the whole teacher distribution, including the runner-up.',
    'All three select red greedily. Only B matches both lower-probability alternatives and achieves zero KL divergence to this teacher.',
  ),
  p(
    'Challenge · Audit the Judge',
    'A model judge favors the first response in a comparison. Which control most directly tests this bias?',
    'Swap answer order and repeat|Increase answer length|Add more first-place answers',
    'Keep the content unchanged.',
    'Position bias can inflate preference results. Randomize positions and measure consistency under swapping. Compare automated judgments with independent human reviews on a held-out sample.',
    pick(
      'Pair 1|Pair 2|Pair 3|Pair 4',
      '13',
      heat(
        'Pair 1|Pair 2|Pair 3|Pair 4',
        'AB order|BA order',
        [
          [1, 1],
          [1, 0],
          [0, 0],
          [0, 1],
        ],
        '1 = answer A wins · 0 = answer B wins, regardless of position',
      ),
    ),
    'Select every pair whose winning answer changes when the display order is reversed.',
    'Pairs two and four flip. Pair two always rewards the first position and pair four the second. One overall win rate would obscure this inconsistency.',
  ),
]
const cache = (layers: number, heads: number, d: number, bytes: number, tokens: number, requests = 1) =>
  (2 * layers * heads * d * bytes * tokens * requests) / 2 ** 20
export const serving = [
  p(
    'Prefill and Decode',
    'Why can a decoder process all prompt positions in a prefill but usually generates new tokens sequentially?',
    'Prompt tokens are already known|A prompt has no causal mask|Generated tokens have no embeddings',
    'Which inputs depend on earlier samples?',
    'During prefill, the whole prompt is available for parallel matrix operations. Each standard decoding step then consumes the latest chosen token. The final prefill logits already supply the first sample.',
    tune(
      'New tokens requested',
      8,
      5,
      (x) =>
        bars(
          'Prefill calls|Extra decode calls',
          [1, Math.max(0, x - 1)],
          'One prompt · no speculative decoding',
          '',
          8,
        ),
      1,
    ),
    'Request enough tokens to require exactly four additional one-token calls after prefill.',
    'One token comes from prefill logits and four from decode calls. This distinction matters when comparing time to first token and time per subsequent token.',
  ),
  p(
    'Reuse Keys and Values',
    'With a fixed causal prefix, which tensors from earlier positions can be reused by a new query in each attention layer?',
    'Keys and values|Only the final chosen words|Future attention probabilities',
    'Older positions cannot see the newly appended token.',
    'A KV cache stores earlier keys and values. A new query scores those keys and reads the values. Old attention probabilities cannot substitute for a new query-dependent score row.',
    swap('Recompute|Use cache', 1, (x) =>
      bars(
        'Keys computed|Values computed|Keys read',
        [x ? 1 : 8, x ? 1 : 8, 8],
        'Seven cached positions plus one new token',
        '',
        8,
      ),
    ),
    'Reduce new key and value projections to one each while still attending over eight positions.',
    'Caching saves repeated projections. Full attention still reads the eight keys and values for the new token, so decode traffic increases with context.',
  ),
  p(
    'Size a KV Cache',
    'Why does the cache formula include a factor of two before layers × positions × KV heads × head width × bytes?',
    'Keys and values are both stored|Everything runs twice|Every token uses two positions',
    'Count the arrays retained per head.',
    'For dense unpadded storage, multiply the number of K and V elements by bytes per element and active sequences. Leave additional room for weights, work buffers and allocation overhead.',
    tune(
      'Thousands of positions · 1,024 each',
      8,
      4,
      (x) => {
        const m = cache(16, 4, 64, 2, x * 1024)
        return budget('KV · MiB', [m], 64, '16 layers · 4 KV heads · width 64 · 2 bytes → ' + m + ' MiB')
      },
      1,
    ),
    'Fit the longest single context under a 64 MiB cache-only limit.',
    'Each position takes 16 KiB here. 4,096 positions use 64 MiB. MiB denotes 2²⁰ bytes and differs from a decimal megabyte.',
  ),
  p(
    'Share Heads with GQA',
    'Eight query heads share two key-value heads equally. How many query heads use each KV head?',
    '4|2|8',
    'Partition the queries into two groups.',
    'Grouped-query attention shares a key-value head across multiple query heads. Multi-query attention is the special case with one KV head. The number of query outputs need not shrink with cache size.',
    swap('8 KV|4 KV|2 KV|1 KV', 2, (x) => {
      const h = [8, 4, 2, 1][x]
      return ribbon(
        'KV group used by each of eight query heads',
        nums(8).map((i) => 'K' + (1 + Math.floor((i * h) / 8))),
        'Relative cache · ' + pct(h / 8),
      )
    }),
    'Keep all eight query heads and use exactly a quarter of the original eight-head cache.',
    'Two KV heads store a quarter of the original elements. Sharing affects the model architecture, so changing this ratio is not generally a free runtime switch.',
  ),
  p(
    'Batch Uneven Requests',
    'Why can a static batch waste work after shorter generations finish?',
    'Their slots stay idle|All prompts have equal length|The longest reply gets shorter automatically',
    'Compare active rows at each step.',
    'Continuous batching can admit new requests as slots become available. It can raise utilization, although scheduling, memory capacity and per-request latency impose constraints.',
    swap('Static|Continuous', 1, (x) =>
      heat(
        'Slot 1|Slot 2|Slot 3',
        '1|2|3|4',
        [
          [1, 1, 1, 1],
          [1, 1, x ? 2 : null, x ? 2 : null],
          [1, x ? 3 : null, x ? 3 : null, x ? 3 : null],
        ],
        x ? '12 active token slots' : '7 active token slots · blanks idle',
      ),
    ),
    'Fill every freed slot with waiting work before the longest request finishes.',
    'The second row accepts a replacement after step two and the third after step one. This toy schedule ignores prefill time.',
  ),
  p(
    'Quantize a Weight',
    'With symmetric quantization step 0.5, what does rounding 1.2 to the nearest representable multiple produce?',
    '1.0|1.5|1.2',
    'Divide, round and multiply back.',
    'Quantization stores discrete codes plus scale information. A coarser step generally increases rounding error but gives a wider representable range at fixed bit width. Values outside the range can saturate.',
    swap('Step 1|Step 0.5|Step 0.25', 2, (i) => {
      const s = [1, 0.5, 0.25][i],
        y = Math.round(1.2 / s) * s
      return bars(
        'Original|Reconstructed',
        [1.2, y],
        'Absolute error · ' + fmt(Math.abs(y - 1.2)),
        '',
        1.5,
      )
    }),
    'Choose the displayed step with the least reconstruction error for 1.2, assuming no clipping.',
    'Step 0.25 maps 1.2 to 1.25 for an error of 0.05. Model quality depends on where errors occur, not only their average size.',
  ),
  p(
    'Weight Memory in Bytes',
    'Ignoring metadata, how much space do 8 billion weights at 16 bits each require?',
    '16 decimal GB|8 decimal GB|128 decimal GB',
    'Eight bits make one byte.',
    'Multiply parameter count by bits per weight and divide by eight. Low-bit storage can reduce memory traffic. Speed depends on hardware support and dequantization overhead.',
    swap('16 bits|8 bits|4 bits|2 bits', 2, (i) =>
      budget('Weights|Other memory', [16 / 2 ** i, 3], 8, 'Total · ' + (16 / 2 ** i + 3) + ' decimal GB'),
    ),
    'Choose the highest listed precision that fits 8 GB with 3 GB reserved for everything else.',
    'Four-bit weights occupy 4 GB before overhead. Eight-bit weights alone fill 8 GB and leave no room for the reserved 3 GB.',
  ),
  p(
    'Challenge · Admit or Queue',
    'If cache bytes per token stay fixed, what happens when both sequence count and context length double?',
    'Cache memory quadruples|Memory doubles|Memory stays fixed',
    'Count the total active positions.',
    'Cache memory grows with total live tokens. A scheduler must account for both existing prompts and potential generation growth. A system can queue excess work to avoid exhausting capacity.',
    tune(
      'Concurrent requests',
      8,
      5,
      (x) => {
        const m = cache(16, 4, 64, 2, 2048, x)
        return budget(
          'Weights|Buffers|KV cache',
          [256, 96, m],
          512,
          'Each request · 2,048 positions × 16 KiB   /   total ' + (352 + m) + ' MiB',
        )
      },
      1,
    ),
    'Maximize concurrency under the 512 MiB limit, with full-length cache reserved for each request.',
    'The 160 MiB remaining after fixed costs holds five 32 MiB caches. A sixth needs 544 MiB total. Real systems also budget for fragmentation and temporary peaks.',
  ),
]
