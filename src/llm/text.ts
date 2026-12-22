import {
  p,
  swap,
  tune,
  pick,
  order,
  ribbon,
  bars,
  probs,
  heat,
  curve,
  budget,
  nums,
  fmt,
  pct,
  merge,
} from './model.ts'
const sky = 'blue|gray|clear|falling'
const histories = [
  [0.48, 0.3, 0.18, 0.04],
  [0.1, 0.72, 0.12, 0.06],
  [0.26, 0.1, 0.6, 0.04],
]
export const prediction = [
  p(
    'One Token at a Time',
    'Finish “The sky is …”. What does a language model produce before it chooses a token?',
    'A score for each vocabulary item|A finished paragraph|A single verified fact',
    'Several endings could fit.',
    'A decoder turns its current context into a vector of scores called logits. Softmax converts the scores to a distribution. These four illustrative probabilities stand in for a much larger vocabulary.',
    swap('The sky is|After the storm, the sky is|Tonight the sky is', 1, (x) =>
      probs(
        sky,
        histories[x],
        'Next token · ' + sky.split('|')[histories[x].indexOf(Math.max(...histories[x]))] + ' leads',
      ),
    ),
    'Change the prompt until gray receives more than 70% of the probability.',
    'The storm prefix moves gray to 72%. A different prefix changes the input to the same model. These numbers are examples, not a weather forecast.',
  ),
  p(
    'The Moving Target',
    'Training text reads “A fox jumps high”. What should the model predict at the position occupied by fox?',
    'jumps|fox|high',
    'Shift the target by one place.',
    'A single passage provides many examples. Each position predicts the following token from its prefix. A causal mask hides later input positions even though the targets are known.',
    tune(
      'Prefix length',
      4,
      3,
      (x) =>
        ribbon(
          'A fox jumps high',
          'A|fox|jumps|high|END',
          'Next target · ' + ['A', 'fox', 'jumps', 'high', 'END'][x],
          nums(x),
        ),
      1,
    ),
    'Choose the shortest prefix whose next target is high.',
    'The three inputs A, fox and jumps lead to high. Revealing high as an input at that position would leak the answer.',
  ),
  p(
    'Count a Continuation',
    'In six training pairs, four copies of “rain” are followed by “falls”. What probability does a raw frequency model give falls after rain?',
    '4/6|4/10|1/4',
    'Use the count of rain as the denominator.',
    'A bigram model conditions on just one previous token. Count each successor and divide by all opportunities. Neural models can share evidence across many related contexts.',
    tune('Extra falls examples', 8, 4, (x) =>
      probs(
        'falls|stops|returns',
        [(4 + x) / (6 + x), 1 / (6 + x), 1 / (6 + x)],
        'Observed transitions · ' + (6 + x),
      ),
    ),
    'Add the fewest falls examples needed to reach 80%.',
    'Four extra pairs give 8 of 10. Both numerator and denominator increase. Unobserved successors still get zero under raw counting.',
  ),
  p(
    'What the Prefix Remembers',
    'Both prompts end in “the bank”. Why might the next token depend on an earlier word?',
    'Bank has different meanings|Each word has one permanent next token|Only length matters',
    'Compare fishing and a loan.',
    'A model that reads only the last token cannot distinguish these prefixes. A longer context provides evidence about which sense is intended.',
    pick(
      'river|the|loan|bank|fishing',
      '024',
      heat(
        'river|loan|fishing',
        'water|finance',
        [
          [0.9, 0.1],
          [0.02, 0.98],
          [0.8, 0.2],
        ],
        'Illustrative association strengths',
      ),
    ),
    'Select the words that distinguish a financial setting from a riverside setting in these examples.',
    'River and fishing favor water. Loan favors finance. The shared ending is identical, so it alone cannot explain the difference.',
  ),
  p(
    'Multiply Along a Path',
    'A continuation has two steps, each with conditional probability 0.5. What is the probability of the whole sequence?',
    '0.25|1|0.5',
    'The second choice is conditional on reaching it.',
    'The chain rule multiplies conditional probabilities. This makes long exact strings individually unlikely even when each step looks reasonable. Summing log probabilities avoids numerical underflow.',
    tune(
      'Half-probability steps',
      8,
      4,
      (x) =>
        curve(
          nums(9).map((i) => 0.5 ** i),
          x,
          'Path probability · ' + pct(0.5 ** x),
          'Tokens',
        ),
      1,
    ),
    'Find the first length at which this exact path falls below 10%.',
    'Three steps give 12.5%. Four give 6.25%. Comparing raw sequence probabilities across lengths can favor short answers.',
  ),
  p(
    'The Generation Loop',
    'A decoder selects “sleeps” after “The cat”. What changes before the next prediction?',
    'The prefix gains sleeps|All weights are retrained|The vocabulary shrinks',
    'Follow what becomes input.',
    'Autoregressive generation feeds each chosen token back into the context. Model weights usually stay fixed during this loop. An end token or a separate limit can stop generation.',
    order(
      'Append token|Read prefix|Choose token|Score vocabulary',
      '1320',
      ribbon('One step', 'The|cat|sleeps', 'The next prediction now has three input tokens', [2]),
    ),
    'Arrange one generation step from reading the prefix to updating it.',
    'Read, score, choose and append. Caching can reuse earlier computations while preserving the same logical sequence.',
  ),
  p(
    'Parameters or Context?',
    'You teach a model a made-up name in a prompt. Why might it forget the name in a fresh conversation?',
    'The fact was supplied in context|It updated every weight|Training removed the alphabet',
    'Separate temporary inputs from learned parameters.',
    'In-context learning uses examples present in the input. Fine-tuning changes parameters through optimization. A product can also store information separately and insert it into future prompts.',
    pick(
      'Embedding table|Prompt examples|Projection weights|Generated prefix',
      '02',
      bars('Input tokens|Generated tokens', [12, 4], 'Model weights stay fixed during this example'),
    ),
    'Choose the learned parameters in this ordinary inference run.',
    'Embedding and projection matrices were learned before inference. Prompt examples and outputs belong to this particular sequence.',
  ),
  p(
    'Challenge · Follow a Token',
    'Which step translates a token ID into a learned vector?',
    'Embedding lookup|Sampling|Text decoding',
    'An integer selects one row.',
    'A tokenizer produces IDs. An embedding table supplies vectors. Transformer layers mix information among positions. The output head supplies scores that drive selection.',
    order(
      'Vocabulary scores|Embedding lookup|Choose next ID|Tokenize|Transformer blocks',
      '31402',
      heat(
        'ID 0|ID 1|ID 2',
        'x|y',
        [
          [1, 0],
          [0, 1],
          [-1, 0.5],
        ],
        'A tiny embedding table · rows are indexed by ID',
      ),
    ),
    'Build the path from raw text to the next selected token ID.',
    'Text becomes IDs, vectors, contextual states and scores. Selection produces a new ID that can be appended. The next units open up each operation.',
  ),
]

const rules = [
  ['l', 'o'],
  ['lo', 'w'],
  ['e', 'r'],
  ['low', 'er'],
]
function merged(x: number) {
  return rules.slice(0, x).reduce((a, [l, r]) => merge(a, l, r), Array.from('lower'))
}
export const tokens = [
  p(
    'Boundaries Are Learned',
    'Could “replaying” occupy three token positions even though it is one word?',
    'Yes, if the vocabulary splits it|No, words and tokens coincide|Only in a sentence',
    'A token can be a word fragment.',
    'Subword tokenization reuses pieces across words. A vocabulary and its splitting rules determine the exact sequence. The same text can cost different numbers of tokens across models.',
    swap('Characters|Reusable pieces|Whole word', 1, (x) =>
      ribbon(
        'replaying',
        ['r|e|p|l|a|y|i|n|g', 're|play|ing', 'replaying'][x],
        [9, 3, 1][x] + ' token positions',
      ),
    ),
    'Expose the root play and both affixes as separate tokens.',
    'Three pieces share a common root across many words. A whole-word entry saves positions here but consumes a vocabulary slot.',
  ),
  p(
    'Bytes Beneath Text',
    'Why might a single visible symbol use several byte tokens?',
    'UTF-8 can use multiple bytes|Every symbol has exactly one byte|Bytes are words',
    'Count encoded units before merging.',
    'Byte-level tokenizers can represent arbitrary UTF-8 text using a base alphabet of 256 bytes. Learned merges can collapse byte sequences. One grapheme can even contain multiple Unicode code points.',
    swap('A|é|猫|🌊', 3, (x) => {
      const b = Array.from(new TextEncoder().encode(['A', 'é', '猫', '🌊'][x]))
      return ribbon(
        'UTF-8 · hexadecimal',
        b.map((n) => n.toString(16).toUpperCase()),
        b.length + ' bytes before merges',
      )
    }),
    'Find the single symbol that needs four UTF-8 bytes here.',
    'The wave uses four bytes. A trained tokenizer might combine some or all of them. Decoding isolated partial byte sequences can produce replacement characters.',
  ),
  p(
    'Count Adjacent Pairs',
    'In “banana”, how many adjacent pair positions exist before any merges?',
    '5|6|3',
    'Each position except the last begins a pair.',
    'Byte pair encoding counts adjacent pairs in a training corpus. In banana, an and na occur twice each. Ties need a consistent rule. Pair counts can overlap even when replacements cannot.',
    tune('Pair start index', 4, 3, (x) =>
      ribbon('b a n a n a', 'b|a|n|a|n|a', 'Pair · ' + 'banana'.slice(x, x + 2), [x, x + 1]),
    ),
    'Highlight the second occurrence of an, using zero-based indices.',
    'The two occurrences begin at 1 and 3. A merge at each produces b, an, an, a.',
  ),
  p(
    'Apply BPE Merges',
    'Why must lo exist before a merge of lo and w can be applied?',
    'Both pieces must already be tokens|Tokens are sorted alphabetically|Merges delete the letters',
    'Inspect the current boundaries.',
    'BPE learns a ranked list of joins. Encoding applies the learned rules in priority order to the current pieces. It does not count a new vocabulary for each prompt.',
    tune('Merge steps', 4, 3, (x) =>
      ribbon('lower', merged(x), x ? 'Last merge · ' + rules[x - 1].join(' + ') : 'Start with letters'),
    ),
    'Stop at exactly two tokens, low and er.',
    'First l joins o, then lo joins w, then e joins r. A fourth rule could merge the full word, removing the visible suffix boundary.',
  ),
  p(
    'Whitespace Counts',
    'A tokenizer uses a visible ␠ marker for a leading space. Can “cat” and “␠cat” have different IDs?',
    'Yes|Only when capitalized|No, spaces always vanish',
    'Compare the exact bytes.',
    'Many tokenizers incorporate a preceding space into a piece. A tiny formatting change can therefore change several IDs. The marker here is a display convention.',
    pick(
      'cat|␠cat|Cat|␠Cat',
      '13',
      ribbon('Four vocabulary entries', 'cat|␠cat|Cat|␠Cat', 'IDs 14 · 28 · 41 · 52'),
    ),
    'Choose every token that would insert a space before its letters.',
    'IDs 28 and 52 both contain a leading space. Capitalization is a separate distinction. Exact round trips also depend on whether the tokenizer normalizes input.',
  ),
  p(
    'Special Tokens and Roles',
    'What tells a chat model where a user turn ends in a serialized conversation?',
    'The trained chat format|The color of the chat bubble|The size of the browser',
    'The model receives a token sequence.',
    'A template inserts role markers and delimiters into a sequence. Their learned meaning helps distinguish user text from assistant text. Exact formats vary across models.',
    order(
      'Assistant marker|User message|User marker|Turn end',
      '2130',
      ribbon('Example template', 'USER|Hi|END|ASSISTANT', 'The next token begins the reply', [3]),
    ),
    'Assemble the example template before generating an answer.',
    'The user marker opens the turn, the message supplies content, END closes it and the assistant marker begins the response. Formatting consumes context too.',
  ),
  p(
    'The Vocabulary Trade-off',
    'At fixed embedding width, what happens to the input table if the vocabulary doubles?',
    'It doubles in size|Its size stays fixed|It loses half its rows',
    'There is one row per ID.',
    'A V by d table has V × d parameters. Larger vocabularies can shorten sequences, but they expand lookup tables and the number of scores computed at the output.',
    tune(
      'Vocabulary · thousands',
      12,
      8,
      (x) => bars('Rows × 256', [x * 256], fmt(x * 0.256) + ' million parameters', 'k', 3072),
      2,
    ),
    'Choose the largest vocabulary that fits 2.1 million embedding parameters at width 256.',
    '8,000 × 256 = 2,048,000. Another thousand rows would exceed the budget. Weight tying can share this matrix with the output projection.',
  ),
  p(
    'Challenge · Fit the Conversation',
    'With a shared 32-token limit, how much room remains after 8 template tokens and 12 input tokens?',
    '12|20|32',
    'Count both fixed costs.',
    'For a decoder with a shared context budget, the prompt and generated continuation consume positions together. Reserve space for the answer before adding optional passages.',
    tune(
      'Retrieved tokens',
      24,
      12,
      (x) =>
        budget(
          'Template|Question|Evidence|Reply',
          [4, 8, x, 8],
          32,
          'Total · ' + (20 + x) + ' of 32 positions',
        ),
      4,
    ),
    'Include as much evidence as possible while keeping all eight answer tokens.',
    'After reserving 4 + 8 + 8 positions, 12 remain for evidence. A longer passage would require truncating something or increasing the window.',
  ),
]
