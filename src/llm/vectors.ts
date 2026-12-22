import {
  p,
  swap,
  tune,
  pick,
  ribbon,
  bars,
  heat,
  plane,
  budget,
  nums,
  dot,
  fmt,
  norm,
  rotate,
} from './model.ts'
const table = [
  [1, 0],
  [0.8, 0.2],
  [-0.6, 0.7],
]
const words = 'cat|kitten|engine'
const cats = ['cat', 'kitten', 'engine']
const eye = (n: number) => nums(n).map((i) => nums(n).map((j) => Number(i === j)))
export const vectors = [
  p(
    'An ID Is an Address',
    'Token 2 follows token 1 in the vocabulary. Does that imply similar meanings?',
    'No, the IDs are row addresses|Yes, adjacent IDs always match|Only for short words',
    'Inspect the vector stored in each row.',
    'An ID is a discrete index. Coordinates in the selected embedding row are learned from training signals. Reordering IDs consistently with the table leaves the lookup unchanged.',
    tune('Token ID', 2, 1, (x) =>
      heat(
        cats.map((s, i) => (x === i ? '→ ' : '') + s),
        'x|y',
        table,
        'Selected vector · [' + table[x].join(', ') + ']',
      ),
    ),
    'Find the ID that returns [0.8, 0.2].',
    'The second row has ID 1. Similarity to cat follows from the coordinates, not the numerical gap between IDs.',
  ),
  p(
    'One-Hot to Dense',
    'What does multiplying [0, 1, 0] by a three-row embedding table do?',
    'Selects the second row|Sums all three rows|Returns the second column',
    'Expand the product as a weighted sum of rows.',
    'A one-hot vector has a single one. Multiplication zeroes out every other row. A direct lookup computes the same result without allocating a vocabulary-wide input vector.',
    swap('First|Second|Third', 2, (x) =>
      bars(words, eye(3)[x], 'Lookup · [' + table[x].join(', ') + ']', '', 1),
    ),
    'Select the one-hot input that looks up engine, whose vector is [−0.6, 0.7].',
    'Only the third coefficient must be one. During a backward pass, this lookup contributes its gradient to that selected row.',
  ),
  p(
    'A Dot Product by Hand',
    'For q = [2, 1] and k = [3, −1], what is q · k?',
    '5|7|6',
    'Multiply matching coordinates, then add.',
    'Two times three contributes six. The second pair contributes negative one. Their sum, five, is a scalar compatibility score. Attention repeats this comparison across positions.',
    tune('First key coordinate', 5, 3, (x) =>
      bars(
        'First product|Second product|Dot product',
        [2 * x, -1, 2 * x - 1],
        '[2, 1] · [' + x + ', −1] = ' + (2 * x - 1),
        '',
        10,
      ),
    ),
    'Set the first key coordinate so the dot product equals 5.',
    'The score is 2x − 1. Increasing x by one raises the score by two because the first query coordinate is two.',
  ),
  p(
    'Direction and Magnitude',
    'If a nonzero key doubles in length without rotating, which comparison with a fixed query stays unchanged?',
    'Cosine similarity|A positive dot product|Euclidean distance in every case',
    'Cosine divides by both lengths.',
    'Cosine similarity is the dot product divided by the product of the norms. It tracks angle. A raw dot product also responds to magnitude, which can matter for attention scores.',
    tune(
      'Scale of key',
      5,
      4,
      (x) => {
        const q = [1, 1],
          k = [x, 0]
        return plane(
          'q|k',
          [q, k],
          'Dot · ' +
            dot(q, k) +
            '   /   Cosine · ' +
            (x ? fmt(dot(q, k) / norm(q) / norm(k)) : 'undefined'),
        )
      },
      1,
    ),
    'Keep the direction fixed and raise the dot product to 4.',
    'The dot rises to four while cosine stays about 0.71. The zero vector has no direction, so its cosine is undefined.',
  ),
  p(
    'Neighbors in a Small Space',
    'With Euclidean distance, which vector is closest to cat at [1, 0]?',
    'kitten [0.8, 0.2]|engine [−0.6, 0.7]|Both tie',
    'Measure the size of each displacement.',
    'In this illustrative space kitten differs by 0.2 along each axis. The distance is about 0.28. Real embeddings use many coordinates and their geometry depends on the objective.',
    swap('cat|kitten|engine', 1, (x) =>
      bars(
        words,
        table.map((a) => norm(a.map((v, j) => v - table[x][j]))),
        'Distance from ' + cats[x],
        '',
        2,
      ),
    ),
    'Choose the anchor whose distance to cat is about 0.28 and whose distance to itself is zero.',
    'Changing the anchor recomputes every displacement. Distance is symmetric, so kitten to cat matches cat to kitten.',
  ),
  p(
    'Matrix as a Feature Mixer',
    'A matrix maps [x,y] to [x+y,x−y]. What does [2,1] become?',
    '[3,1]|[2,−1]|[1,3]',
    'Each output is one dot product.',
    'Learned projections recombine features. With row vectors, each output is the dot product of the input and a column of the matrix. Attention learns separate matrices for queries, keys and values.',
    tune('Second coordinate y', 5, 2, (y) =>
      plane(
        'Input|Output',
        [
          [2, y],
          [2 + y, 2 - y],
        ],
        'Output · [' + (2 + y) + ', ' + (2 - y) + ']',
      ),
    ),
    'Make the difference coordinate vanish without changing x = 2.',
    'Equal inputs cancel in the difference feature. The sum feature becomes four, illustrating why a projection can separate shared and contrasting information.',
  ),
  p(
    'One Word, Two States',
    'The token bank has the same ID in two prompts. At which stage can earlier words change its representation?',
    'Contextual transformer layers|The fixed lookup alone|Renumbering the vocabulary',
    'Compare input and output states.',
    'A static lookup begins with the same row. After attention and nonlinear updates, the hidden state at that position can reflect earlier clues. These two axes illustrate a distinction, not a literal dictionary inside a model.',
    swap('No clue|river bank|central bank', 2, (x) =>
      plane(
        'Start|After context',
        [
          [0, 1],
          [
            [0.6, 1],
            [-2, 2],
            [2, -1],
          ][x],
        ],
        ['Weak context', 'Water clue', 'Finance clue'][x],
      ),
    ),
    'Choose the context that moves the output toward positive x and negative y.',
    'Central shifts this illustrative bank state toward the finance region. In a causal decoder, later tokens cannot rewrite an earlier position in that same forward pass.',
  ),
  p(
    'Challenge · Read the Shapes',
    'A four-token input looks up rows of a width-three table. What shape enters the first block, ignoring batch?',
    '4 × 3|3 × 4|4 × vocabulary',
    'Keep positions as rows.',
    'A sequence of T token IDs becomes a T × d array. A projection from d to h changes the last axis, keeping positions separate. Mixing positions needs another operation such as attention.',
    tune(
      'Projection width',
      6,
      5,
      (x) =>
        budget(
          'One row|Other three rows',
          [x, 3 * x],
          20,
          '4 × ' + x + ' = ' + 4 * x + ' output entries',
        ),
      2,
    ),
    'Choose the widest projection that fits exactly 20 output entries for four tokens.',
    'A 3 × 5 projection takes the 4 × 3 input to 4 × 5. Its 15 learned coefficients are distinct from the 20 activations it produces.',
  ),
]
const five = 'A|B|C|D|E'
const mask = (n: number, w: number) =>
  nums(n).map((i) => nums(n).map((j) => (j > i || i - j >= w ? null : 1)))
export const position = [
  p(
    'What Order Adds',
    'Why would averaging the same three token vectors lose the difference between “dogs chase cats” and “cats chase dogs”?',
    'Addition ignores order|The tokens have no IDs|Averages always equal zero',
    'Swap the first and last terms of a sum.',
    'Commutative pooling loses order. Transformers can distinguish positions through explicit position features and, in causal models, unequal patterns of visible context.',
    swap('Original|Swap subjects|Repeat dogs', 1, (x) =>
      ribbon(
        'Mean of token values · dogs 1, chase 2, cats 3',
        ['dogs|chase|cats', 'cats|chase|dogs', 'dogs|chase|dogs'][x],
        'Mean · ' + fmt(x === 2 ? 4 / 3 : 2),
      ),
    ),
    'Reverse who is chasing whom while preserving the mean of the original sentence.',
    'Swapping the animals keeps the sum at six. A bag of words cannot encode who did what to whom.',
  ),
  p(
    'Learned Positions',
    'What does adding a learned position vector to a token embedding preserve?',
    'The vector width|The exact coordinates|Identical states at every occurrence',
    'Addition is coordinate by coordinate.',
    'A learned absolute position table gives each supported index its own vector. Adding it to the token embedding keeps the residual width fixed. Untrained positions need special handling.',
    tune('Position index', 4, 3, (i) =>
      plane(
        'Token|Combined',
        [
          [1, 1],
          [1 + i, 2],
        ],
        '[1, 1] + [' + i + ', 1] → [' + (i + 1) + ', 2]',
      ),
    ),
    'Move the token to the position whose combined representation is [4, 2].',
    'The position vector [3, 1] shifts the token to [4, 2]. These simplified table entries need not follow a linear pattern in a learned model.',
  ),
  p(
    'A Clock for Each Frequency',
    'Two circular position features turn at different rates. Why use more than one?',
    'A single feature repeats periodically|They increase vocabulary size|Each encodes a particular word',
    'A full turn returns to the start.',
    'Sinusoidal representations combine sine and cosine pairs with different wavelengths. Two positions can alias on a fast pair while remaining distinct on a slower one.',
    tune(
      'Position',
      8,
      4,
      (i) =>
        plane(
          'Fast|Slow',
          [rotate(1, 0, (i * Math.PI) / 2), rotate(0.8, 0, (i * Math.PI) / 4)],
          'Angles · ' + 90 * i + '° and ' + 45 * i + '°',
        ),
      1,
    ),
    'Find the first positive position where the fast arrow points right again and the slow arrow points left.',
    'Four fast quarter turns complete a circle. The slow feature has turned only halfway. Diverse frequencies give richer position signatures.',
  ),
  p(
    'Rotate Queries and Keys',
    'What happens to the length of a vector under a two-dimensional rotation?',
    'It stays constant|It doubles each turn|It becomes the angle',
    'Track the tip along a circle.',
    'Rotary position embeddings, or RoPE, rotate pairs of query and key coordinates by position-dependent angles. A rotation preserves length while changing alignment with an unrotated vector.',
    tune(
      'Quarter turns',
      4,
      2,
      (x) => {
        const k = rotate(1, 0, (x * Math.PI) / 2)
        return plane(
          'Reference|Key',
          [[0.8, 0], k],
          'Dot with [1, 0] · ' + fmt(k[0]) + '   /   length · ' + fmt(norm(k)),
        )
      },
      1,
    ),
    'Rotate the key until its dot product with [1, 0] is −1.',
    'After two quarter turns the key points exactly opposite the reference. The score changes sign without changing the norm.',
  ),
  p(
    'Relative Phase in RoPE',
    'If both query and key are rotated by the same extra angle, what happens to their dot product?',
    'It stays unchanged|It always rises|It always becomes zero',
    'Look at the angle between them.',
    'For a rotation R, RᵀR is the identity. In a rotated query-key dot product, the two positions enter through the difference of their angles. This concerns the rotary operation itself, not every part of a full network.',
    tune('Common offset', 6, 3, (i) => {
      const q = rotate(1, 0, ((i + 2) * Math.PI) / 6),
        k = rotate(1, 0, (i * Math.PI) / 6)
      return plane('Query|Key', [q, k], 'Positions ' + (i + 2) + ' and ' + i + ' · dot ' + fmt(dot(q, k)))
    }),
    'Move the key to position 3 while preserving the gap of two and the score of 0.5.',
    'The query moves to position 5. A difference of two 30° steps keeps the angle at 60° and its cosine at 0.5.',
  ),
  p(
    'A Causal Field of View',
    'For inclusive causal attention at position C, which inputs are available?',
    'A, B and C|Only C|All five positions',
    'Information flows from earlier positions.',
    'A causal mask excludes positions after the query. The diagonal remains available because the output at C predicts the next token. Masked cells have no attention mass.',
    pick('A|B|C|D|E', '34', heat(five, five, mask(5, 5), 'Rows query columns · blank cells are hidden')),
    'Select every column that must be blocked for the query at C.',
    'D and E are in the future. Revealing even one could make the training task artificially easy.',
  ),
  p(
    'Slide the Local Window',
    'A sliding attention window includes the current position and two predecessors. How many direct keys can E read?',
    '3|2|5',
    'Include E itself.',
    'A local attention mask limits each direct interaction. Stacking layers can relay older information through intermediate positions. Direct visibility and indirect influence are different.',
    tune(
      'Visible positions',
      5,
      3,
      (x) => heat(five, five, mask(5, x), 'E directly sees ' + x + ' positions'),
      1,
    ),
    'Set the smallest window that lets E directly read C.',
    'With width three, E reads C, D and E. Width two omits C in one layer, though D could carry a previous summary of C.',
  ),
  p(
    'Challenge · Relay a Clue',
    'Each layer can move information back by at most two positions. How far can a clue travel through three such layers?',
    '6 positions|3 positions|8 positions',
    'Follow the farthest edge in each layer.',
    'With inclusive window width w, a stack of L such causal layers reaches at most L(w−1) positions back. A possible path does not guarantee that useful information survives.',
    tune(
      'Local layers',
      5,
      4,
      (x) =>
        ribbon(
          'Read from the rightmost position',
          'A|B|C|D|E|F|G|H|I',
          'Reach · ' + Math.min(8, x * 2) + ' earlier positions',
          nums(9).filter((j) => j >= 8 - 2 * x),
        ),
      1,
    ),
    'Find the fewest width-three layers that allow I to receive any signal from A.',
    'I can access G after one layer, E after two, C after three and A after four. This counts possible routes through the stack.',
  ),
]
