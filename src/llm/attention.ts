import {
  p,
  swap,
  tune,
  pick,
  order,
  flow,
  bars,
  probs,
  heat,
  plane,
  fan,
  budget,
  sum,
  pct,
  softmax,
  sigmoid,
} from './model.ts'
const story = 'The|fox|ran|because|it'
const scores = [0, 3, 1, 0, 1]
const qkv = ['Query', 'Key', 'Value']
export const attention = [
  p(
    'A Question at Each Position',
    'In “The fox ran because it …”, which vector at it is used to look for relevant earlier tokens?',
    'Query|Value|Output vocabulary row',
    'Which vector starts the comparison?',
    'A head projects each hidden state into a query, key and value. Queries match keys. The resulting weights mix values. A head can focus on a noun without explicitly representing a grammatical rule.',
    swap('Uniform|Noun focus|Verb focus', 1, (x) =>
      fan(
        story,
        4,
        softmax([scores.map(() => 0), scores, [0, 0, 3, 0, 1]][x]),
        'Illustrative attention from it · edge width shows weight',
      ),
    ),
    'Select the projection pattern that sends the largest share to fox.',
    'The noun-focused scores favor fox. A high attention weight alone cannot establish which feature of the noun the output uses.',
  ),
  p(
    'Three Projections, One Input',
    'Why can a token advertise one feature while transmitting another?',
    'Its key and value use separate projections|The tokenizer chooses the attention weights|A query stores all other tokens',
    'Distinguish matching from content.',
    'A key controls how well a position matches a query. A value provides content to the weighted sum. Their matrices can learn different combinations of the same hidden state.',
    pick(
      'Query|Key|Value',
      '01',
      heat(
        qkv,
        'x|y',
        [
          [2, 1],
          [1, -1],
          [0, 4],
        ],
        'Three projections of one state',
      ),
    ),
    'Choose the two vector types multiplied to produce a match score.',
    'A query at the receiving position meets a key at the source. The value enters later, once the scores become weights.',
  ),
  p(
    'Build a Score Row',
    'A query [1, 2] compares with keys [1, 0] and [0, 1]. Which raw score is larger?',
    'The second, 2|The first, 1|They tie',
    'A basis vector selects one coordinate.',
    'For row-oriented inputs, QKᵀ compares every query with every key. A single row contains all scores used by one receiving position before scaling, masking and normalization.',
    tune('First query coordinate', 5, 3, (x) =>
      bars('Key [1,0]|Key [0,1]|Key [1,1]', [x, 2, x + 2], 'Query · [' + x + ', 2]', '', 7),
    ),
    'Make the third key score 5 while the second stays at 2.',
    'With q = [3, 2] the raw row is [3, 2, 5]. A key can combine multiple coordinates to earn a stronger match.',
  ),
  p(
    'Why Divide by √d?',
    'If independent unit-variance products are added across 64 coordinates, what is the standard deviation of their sum?',
    '8|64|1',
    'Variances add under independence.',
    'Variance grows with key width d under these assumptions. Dividing a raw dot product by √d keeps the score scale more stable. Large score gaps can push softmax into a nearly one-hot regime.',
    swap('No scaling|Divide by 8|Divide by 64', 1, (i) => {
      const s = [16, 8, 0].map((x) => x / [1, 8, 64][i])
      return probs('A|B|C', softmax(s), 'Scaled logits · ' + s.join(' / '))
    }),
    'Use the standard scaling for a 64-dimensional head. Inspect how much mass remains off the top key.',
    'Dividing by eight produces [2,1,0] and a top probability near 66.5%. Dividing by d instead would flatten this example much further.',
  ),
  p(
    'Close the Future Leak',
    'An earlier query assigns a huge score to the next input token during training. Which operation removes that shortcut?',
    'Mask its score before softmax|Set its score to zero|Double its value',
    'Exponentiating zero still gives one.',
    'The causal mask conceptually assigns negative infinity to forbidden logits, giving them zero exponential weight. Multiplying already normalized weights by a mask alone would lose probability mass.',
    swap('Open|Zero logits|Causal mask', 2, (x) => {
      const s = [
        [1, 2, 5, 4],
        [1, 2, 0, 0],
        [1, 2, -Infinity, -Infinity],
      ][x]
      return fan('a|fox|runs|fast', 1, softmax(s), 'Future mass · ' + pct(sum(softmax(s).slice(2))))
    }),
    'Make both future weights exactly zero while retaining normalized attention over a and fox.',
    'Only a and fox share the full mass. Zero logits still contribute exp(0) = 1 each, so a zero score is not a hard mask.',
  ),
  p(
    'Softmax Without Overflow',
    'What happens to softmax if every score increases by 100?',
    'Probabilities stay the same|The highest probability doubles|All weights become equal',
    'Every exponential gains the same factor.',
    'Subtracting the largest score before exponentiation cancels a common factor. The largest exponential becomes one, preventing overflow for large finite scores.',
    tune('Common subtraction', 12, 10, (x) =>
      probs('A|B|C', softmax([8 - x, 10 - x, 9 - x]), 'Scores · ' + [8 - x, 10 - x, 9 - x].join(' / ')),
    ),
    'Shift [8,10,9] until the maximum is zero, preserving the distribution.',
    'Subtract ten to get [−2,0,−1]. The probabilities never moved. Stable implementations exploit this symmetry.',
  ),
  p(
    'From Weights to Values',
    'Two source values are 2 and 10. With attention weights 0.75 and 0.25, what is the output?',
    '4|6|8',
    'Multiply each value by its own weight.',
    'Attention takes a weighted sum of value vectors. With nonnegative weights summing to one, the result lies in their convex hull. The output projection can change that range afterward.',
    tune('Weight on 10 · eighths', 8, 5, (x) => {
      const w = x / 8
      return bars(
        'From 2|From 10|Output',
        [2 * (1 - w), 10 * w, 2 + 8 * w],
        'Weights · ' + pct(1 - w) + ' and ' + pct(w),
        '',
        10,
      )
    }),
    'Set the mixture to an output of 7.',
    'Five eighths on 10 contributes 6.25. Three eighths on 2 contributes 0.75. A larger value can matter even with modest attention.',
  ),
  p(
    'Challenge · One Attention Head',
    'For T positions and head width d, what is the shape of the score matrix QKᵀ?',
    'T × T|T × d|d × d',
    'Each position scores all positions.',
    'Each of T queries takes a dot product with T keys. Scale, mask and normalize row by row, then multiply by V to return to one value vector per position.',
    order(
      'Mix V|Apply causal mask|Project Q, K, V|Row softmax|Scaled QKᵀ',
      '24130',
      heat(
        'A|B|C',
        'A|B|C',
        [
          [1, null, null],
          [0.4, 0.6, null],
          [0.1, 0.7, 0.2],
        ],
        'Causal probabilities · each row sums to 1',
      ),
    ),
    'Build a standard scaled dot-product attention head in execution order.',
    'The computation is softmax(QKᵀ / √d + mask)V. A fused implementation can produce this result without storing the entire score matrix at once.',
  ),
]
export const blocks = [
  p(
    'Parallel Attention Heads',
    'Two heads read the same sequence. Why can their attention maps differ?',
    'They use different learned projections|They require different vocabularies|They must work in separate layers',
    'Inspect the score pattern for each head.',
    'Separate projections let heads compute distinct patterns in parallel. The same receiving position can collect local and distant information. Heads need not specialize neatly.',
    swap('Head A|Head B|Head C', 1, (x) =>
      fan(
        story,
        4,
        softmax([[0, 0, 0, 3, 1], scores, [1, 1, 1, 1, 1]][x]),
        'One query · different projections',
      ),
    ),
    'Find the head that gives most weight to the distant subject fox.',
    'Head B emphasizes fox while A favors the previous token and C spreads its mass evenly. Their outputs are still separate vectors at this point.',
  ),
  p(
    'Join and Project',
    'Four heads return three coordinates each. How wide is their concatenation?',
    '12|7|3',
    'Put the outputs side by side.',
    'Concatenation keeps every head coordinate. A learned output matrix Wₒ mixes those coordinates and maps them back to the width required by the residual connection.',
    tune(
      'Heads',
      8,
      6,
      (x) => budget('Joined features', [x * 3], 18, x + ' × 3 → ' + 3 * x + ' coordinates'),
      2,
    ),
    'Fill a concatenation width of 18 with three-dimensional heads.',
    'Six heads contribute 18 features. If the residual width is 12, a subsequent 18 × 12 projection can map those features back.',
  ),
  p(
    'A Residual Highway',
    'If an attention update is exactly zero, what remains after adding it to x?',
    'x|A zero vector|The attention weights',
    'Trace the skip connection.',
    'A residual update adds a learned change to an existing representation. The identity path lets features and gradients travel through many blocks. Later operations can still overwrite information.',
    tune('Update strength', 5, 3, (x) =>
      plane(
        'Original|Updated',
        [
          [2, 1],
          [2 - x, 1 + x],
        ],
        '[2, 1] + ' + x + ' × [−1, 1]',
      ),
    ),
    'Reach the residual state [−1, 4] using the same update direction.',
    'Three updates subtract three from the first coordinate and add three to the second. Residual widths must match for elementwise addition.',
  ),
  p(
    'Normalize a Token',
    'Layer normalization in this decoder computes statistics over which axis?',
    'Features of one token|All conversations in a batch|The vocabulary IDs',
    'A token has several feature coordinates.',
    'LayerNorm centers coordinates and divides by their standard deviation with a small stabilizer, then applies learned scale and bias. RMSNorm rescales using root mean square without subtracting the mean.',
    swap('Raw|LayerNorm|RMSNorm', 1, (i) =>
      bars(
        'x|y|z',
        [[1, 2, 3], [-Math.sqrt(1.5), 0, Math.sqrt(1.5)], [1, 2, 3].map((v) => v / Math.sqrt(14 / 3))][i],
        'No learned affine terms · ε omitted here',
        '',
        3,
      ),
    ),
    'Choose the transformation that centers [1,2,3] at zero and gives unit variance.',
    'The mean is two and the variance is two thirds. Centering makes the middle coordinate zero. RMS normalization keeps every coordinate positive here.',
  ),
  p(
    'A Network at Each Position',
    'Which standard sublayer can modify a token without directly reading other positions?',
    'Position-wise feed-forward network|Full self-attention|Cross-attention',
    'Look for the same operation applied row by row.',
    'A feed-forward network expands features, applies a nonlinearity and projects back. Parameters are shared across positions, while activations depend on the local hidden state.',
    tune('Activation threshold', 5, 2, (t) =>
      bars(
        'A|B|C|D',
        [-1, 1, 3, 5].map((v) => Math.max(0, v - t)),
        'ReLU(x − threshold) · inputs −1, 1, 3, 5',
        '',
        5,
      ),
    ),
    'Set the threshold so C outputs 1 and D outputs 3.',
    'Subtracting two leaves [−3,−1,1,3]. ReLU clips negative entries to zero. Without nonlinearities, two affine maps would collapse to one.',
  ),
  p(
    'Gated Features',
    'What happens to a feature multiplied by a gate of zero?',
    'The contribution vanishes|It doubles|It becomes one',
    'Multiply the two branches.',
    'A gated MLP multiplies an activated projection by a second feature projection. In SwiGLU the activation is SiLU(x) = x × sigmoid(x). Its output can be negative or exceed one.',
    tune('Gate input plus 3', 6, 3, (i) => {
      const x = i - 3,
        g = x * sigmoid(x)
      return bars('Input|SiLU gate|Product × 2', [x, g, 2 * g], 'Gate input · ' + x, '', 6)
    }),
    'Move the gate input from −3 to the point where the product vanishes exactly.',
    'At input zero the SiLU factor is zero. A negative input gives a small negative product, unlike the hard cutoff in ReLU.',
  ),
  p(
    'Pre-Norm or Post-Norm?',
    'In a pre-norm attention sublayer, where is normalization applied?',
    'Before attention on the update branch|Only after the sum|Across all attention heads after sampling',
    'Keep an untouched skip path.',
    'A common pre-norm design computes x + Attention(Norm(x)). A post-norm variant uses Norm(x + Attention(x)). These operations generally produce different values and gradient paths.',
    order(
      'Add original x|Project and attend|Normalize x',
      '210',
      flow('x|Norm|Attention|+ x', 3, 'Pre-norm residual branch'),
    ),
    'Order the operations on the pre-norm update branch, ending at the residual sum.',
    'Normalization prepares the attention input. The attention output then joins the original, unnormalized residual stream. A second residual branch often wraps the MLP.',
  ),
  p(
    'Challenge · Read the Block',
    'In a decoder with 12 separately parameterized blocks, what is typically preserved from one block boundary to the next?',
    'Sequence length and model width|All hidden values|The same attention matrix',
    'The next block needs a compatible input shape.',
    'Each block takes T × d states and returns T × d updated states. Attention exchanges information across positions and the position-wise network transforms features. Final normalization and an output head turn states into scores.',
    order(
      'MLP residual|Token embeddings|Vocabulary projection|Attention residual|Final norm',
      '13042',
      flow(
        'Embed|Attention|MLP|Norm|Scores',
        2,
        'One pre-norm decoder block · residuals include their input',
      ),
    ),
    'Arrange a one-block decoder from input IDs to logits.',
    'With several blocks the attention and MLP pair repeats. Encoder-only models may use bidirectional attention, and encoder-decoder models can add cross-attention over a separate source.',
  ),
]
