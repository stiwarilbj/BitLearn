import {
  p,
  swap,
  tune,
  pick,
  order,
  ribbon,
  flow,
  bars,
  probs,
  heat,
  nums,
  dot,
  fmt,
  truncate,
} from './model.ts'
const seq = 'A|B|C|D|E|F'
export const advanced = [
  p(
    'The Quadratic Bill',
    'When context grows from 4 to 8, how does the number of entries in a full square attention score matrix change?',
    '16 to 64|16 to 32|4 to 8',
    'Multiply queries by keys.',
    'Dense self-attention considers T × T pairs. Inclusive causal masking leaves T(T+1)/2 valid pairs, still quadratic. This counts attention interactions in a full pass, not the cost of a single cached decode step.',
    tune(
      'Sequence length',
      10,
      6,
      (x) =>
        bars('Full pairs|Causal pairs', [x * x, (x * (x + 1)) / 2], 'T × T versus T(T+1)/2', '', 100),
      3,
    ),
    'Choose the longest sequence with at most 21 valid causal pairs.',
    'Six positions need 1 + 2 + 3 + 4 + 5 + 6 = 21 pairs. A seventh pushes the count to 28.',
  ),
  p(
    'Tile the Attention Matrix',
    'What does FlashAttention primarily avoid writing out to high-bandwidth memory?',
    'The full intermediate attention matrix|Every key and value forever|The model weights',
    'Consider which large intermediate can be consumed in smaller pieces.',
    'FlashAttention computes exact dense attention up to floating-point rounding using tiles and online normalization. It reduces memory traffic and intermediate storage without eliminating the quadratic number of dense interactions.',
    swap('Full width|Three keys|Two keys', 2, (i) => {
      const w = [6, 3, 2][i]
      return heat(
        seq,
        seq,
        nums(6).map(() => nums(6).map((j) => (j < w ? 1 : null))),
        w * 6 + ' entries in this illustrative score tile · ' + 6 / w + (w === 6 ? ' pass' : ' passes'),
      )
    }),
    'For six queries, choose a key tile that keeps at most 12 scores live with the fewest available passes.',
    'Two keys times six queries gives 12 entries. Three such tiles cover all keys. The real algorithm also tiles queries and retains running statistics.',
  ),
  p(
    'Online Softmax',
    'A running softmax used maximum 2. A new tile raises it to 4. What factor rescales the old exponential sum?',
    'exp(−2)|exp(2)|No change',
    'Compare exp(s−4) with exp(s−2).',
    'Store a running maximum m and a denominator measured relative to it. When a higher maximum arrives, multiply the old denominator and weighted numerator by exp(old m − new m) before adding new contributions.',
    tune(
      'New score',
      6,
      4,
      (x) => {
        const m = Math.max(x, 2)
        return bars(
          'Old mass|New mass',
          [Math.exp(2 - m), Math.exp(x - m)],
          'New maximum · ' + m + '   /   denominator · ' + fmt(Math.exp(2 - m) + Math.exp(x - m)),
          '',
          1,
        )
      },
      1,
    ),
    'Starting with one score of 2, choose the new score that reduces the old mass to about 0.135.',
    'A score of four makes the old mass e⁻² and the new mass one. Dividing by their sum recovers the same probabilities as a two-score softmax.',
  ),
  p(
    'Local and Global Links',
    'Which position can a final query F no longer read directly under a width-two local mask?',
    'A|E|F',
    'Keep only the current and previous positions.',
    'Sparse attention removes selected edges. An always-visible earlier anchor can give later queries direct access to a prefix. In a causal decoder the prefix anchor itself cannot absorb later information.',
    swap('Dense|Local|Local + anchor', 2, (x) =>
      heat(
        seq,
        seq,
        nums(6).map((i) =>
          nums(6).map((j) => (j <= i && (x === 0 || i - j < 2 || (x === 2 && j === 0)) ? 1 : null)),
        ),
        'Rows read columns · anchor A',
      ),
    ),
    'Keep F connected to A, E and F while excluding B, C and D.',
    'The anchor preserves A alongside the width-two band. This pattern processes fewer edges than dense causal attention but changes which direct interactions are possible.',
  ),
  p(
    'Route to Experts',
    'A mixture-of-experts layer has eight equal feed-forward experts and activates two per token. What fraction of expert weights participates for that token?',
    'One quarter|One eighth|All eight',
    'Count active experts separately from shared layers.',
    'A router scores experts for each token. Top-k routing sends a token to selected experts and combines their results. The full parameter set must still be stored somewhere. Shared attention and routing add work.',
    tune(
      'Experts per token',
      4,
      2,
      (x) => {
        const v = [0.42, 0.33, 0.17, 0.08]
        return probs(
          'E1|E2|E3|E4',
          x ? truncate(v, x) : [0, 0, 0, 0],
          'Four-expert example · ' + x + ' active, retained scores renormalized',
        )
      },
      1,
    ),
    'Keep the two highest-scoring experts active and split their normalized weights 56% to 44%.',
    'The top two have raw mass 0.75. Dividing 0.42 and 0.33 by 0.75 produces 0.56 and 0.44.',
  ),
  p(
    'One Overloaded Expert',
    'A router sends [7,1,2,2] tokens to four experts with capacity four each. How many assignments exceed capacity?',
    '3|0|1',
    'Spare slots elsewhere cannot help without rerouting.',
    'An uneven load can slow a distributed layer or trigger overflow handling. Some systems reroute, drop excess expert work or add balancing terms to training. The exact policy matters.',
    tune('Move from E1 to E2', 7, 3, (x) =>
      bars(
        'E1|E2|E3|E4',
        [7 - x, 1 + x, 2, 2],
        'Capacity 4 each · overflow ' + (Math.max(0, 3 - x) + Math.max(0, x - 3)),
        '',
        8,
      ),
    ),
    'Move as few assignments as possible to eliminate overflow at both experts.',
    'Moving three yields [4,4,2,2]. One more would overload E2. Balanced load need not mean the router chose the best expert for every token.',
  ),
  p(
    'Verify a Draft',
    'Why can a large decoder check several proposed tokens in one pass?',
    'All proposed input tokens are already known|Drafts are always correct|It ignores the causal mask',
    'Recall how prefill processes a known prefix.',
    'Speculative decoding uses a cheaper proposer and a target verifier. In a greedy variant, keep the matching prefix, emit the target choice at the first mismatch and discard later proposals. Exact sampling requires a probability correction.',
    tune('Matching prefix length', 5, 2, (x) =>
      ribbon('Greedy draft · target begins A B X', 'A|B|C|D|E', 'Tentatively accepted · ' + x, nums(x)),
    ),
    'Mark exactly the reusable prefix of the draft before the first mismatch with A B X.',
    'Only A and B match. Emit X from the verifier. The old D and E were conditioned on C and cannot be accepted without further verification.',
  ),
  p(
    'Challenge · Select an Optimization',
    'A system must preserve dense attention but runs out of space for its temporary score matrix. Which intervention directly fits?',
    'Tiled exact attention|Shorter local window|Fewer training documents',
    'Separate storage changes from changes in connectivity.',
    'Tiling can remove the full temporary matrix while preserving dense attention. Local windows change connectivity. KV sharing reduces cache storage but changes how projections are parameterized.',
    pick(
      'Tiled exact attention|Remove distant edges|Reuse fixed-prefix KV|Replace weights with 2-bit codes',
      '02',
      flow(
        'Prefix|KV|Attention|Output',
        2,
        'Goal · preserve the original dense computation up to rounding',
      ),
    ),
    'Select the two techniques that preserve the original mathematical computation for an unchanged causal prefix.',
    'Exact tiling changes the evaluation order. Reusing compatible cached keys and values avoids recomputing identical states. Removing edges or quantizing weights generally changes the result.',
  ),
]
const docs = 'Guide|Archive|Notice|Map'
const ranks = [0.92, 0.85, 0.81, 0.37]
export const retrieval = [
  p(
    'When Knowledge Is Missing',
    'An answer requires a policy published after training. What gives the model fresh evidence without changing its weights?',
    'Add a retrieved passage to the prompt|Increase the model temperature|Remove the question',
    'Think about what the next forward pass can read.',
    'Retrieval-augmented generation, or RAG, selects external material and conditions generation on it. The source must be current, accessible and relevant. Retrieval does not force faithful use.',
    order(
      'Generate answer|Retrieve passages|Build context|Read question',
      '3120',
      flow('Question|Search|Context|Answer', 1, 'A simple retrieval pipeline'),
    ),
    'Order a single retrieval pass from question to answer.',
    'The system searches with the question, inserts the resulting evidence into context and asks the decoder to produce an answer. Source verification is a further step.',
  ),
  p(
    'Preserve a Boundary Fact',
    'A rule starts at word 5 and ends at word 7. With chunks [1–5] and [6–10], what is lost?',
    'No chunk contains the whole rule|Every word disappears|The rule is duplicated',
    'Check whether any one passage spans both ends.',
    'Chunk boundaries can split the condition from its exception. Overlap or structure-aware splitting can help, at the cost of extra storage and repeated context.',
    tune('Overlap in words', 4, 1, (x) =>
      ribbon(
        'Second chunk extends left from word 6',
        nums(10).map((i) => String(i + 1)),
        'Second chunk · ' + (6 - x) + '–10',
        nums(5 + x).map((i) => 5 - x + i),
      ),
    ),
    'Use the smallest overlap that puts words 5 through 7 together in the second chunk.',
    'Extending the start to word 5 needs one extra word. Fixed-size sliding chunks would also shift the end boundary.',
  ),
  p(
    'Rank by Meaning',
    'Two unit-length embedding vectors point in the same direction. What is their cosine similarity?',
    '1|0|−1',
    'Take their dot product.',
    'A dense retriever maps a query and passages into a comparable space. Dot products equal cosine similarities for unit vectors. Semantic proximity can retrieve paraphrases but cannot establish factual support.',
    swap('North|East|South', 1, (x) => {
      const q = [
        [0, 1],
        [1, 0],
        [0, -1],
      ][x]
      return bars(
        'A · east|B · north|C · southwest',
        [
          [1, 0],
          [0, 1],
          [-0.6, -0.8],
        ].map((k) => dot(q, k)),
        'Unit query · [' + q.join(', ') + ']',
        '',
        1,
      )
    }),
    'Turn the query so A scores 1 and B scores 0.',
    'The eastward query aligns with A and is orthogonal to B. C scores −0.6. These vectors illustrate ranking, not the representations of a trained search system.',
  ),
  p(
    'Lexical and Dense Signals',
    'A question names part ZX-41. Why might an exact term match help a semantic retriever?',
    'Rare identifiers can distinguish similar passages|Cosine always identifies exact strings|Every document has the same length',
    'Compare the evidence in the identifier.',
    'Lexical retrieval rewards matching terms. Dense retrieval can recover paraphrases. Hybrid systems often combine ranks or normalized scores because raw scales can differ.',
    tune(
      'Lexical weight · tenths',
      10,
      6,
      (x) => {
        const w = x / 10
        return bars(
          'Exact part|Similar part',
          [0.9 * w + 0.3 * (1 - w), 0.4 * w + 0.8 * (1 - w)],
          'Illustrative normalized scores · ties at 0.5',
          '',
          1,
        )
      },
      2,
    ),
    'Find the first whole tenth where the exact part outranks the similar one.',
    'At 0.5 both score 0.6. At 0.6 the exact match scores 0.66 while the other falls to 0.56. Validate fusion weights on representative queries.',
  ),
  p(
    'Recover a Missing Source',
    'A relevant notice ranks third. If the generator receives only the top two results, can it cite that notice from the supplied passages?',
    'No, it was excluded|Yes, if temperature is zero|Yes, because rank three is close',
    'Look at the retrieval cutoff.',
    'Candidate recall is an upper bound on which sources a reranker can surface from that candidate set. Increasing k may restore evidence but also bring irrelevant text and extra work.',
    tune(
      'Candidate count',
      4,
      3,
      (x) => ribbon('Ranked results', docs, 'Notice ' + (x >= 3 ? 'is included' : 'is missing'), nums(x)),
      1,
    ),
    'Bring the notice into the candidate set using the smallest k.',
    'Rank three enters at k = 3. To isolate a retrieval failure, test what happens when the correct passage is supplied directly.',
  ),
  p(
    'Rerank for Relevance',
    'Why apply a slower joint query-document model only after a first retrieval stage?',
    'It can score a small candidate set more carefully|It searches documents that were never retrieved|It removes the context limit',
    'Think about the cost of joint encoding per pair.',
    'A cross-encoder can compare query and document tokens together, often at higher per-pair cost. A reranker may improve the ordering of candidates while remaining unable to restore missing ones.',
    swap('Retriever|Reranker', 1, (x) =>
      bars(docs, x ? [0.48, 0.12, 0.96, 0.2] : ranks, 'Scores in original document order', '', 1),
    ),
    'Use the scoring stage that places Notice above Guide.',
    'The reranker assigns Notice 0.96. With all four items available it can promote the relevant passage. If k had been two, the reranker could not see it.',
  ),
  p(
    'A Tool Call Is a Proposal',
    'A decoder emits structured arguments for a calculator. What actually computes the result?',
    'An application running the tool|The bracket characters|The sampling temperature',
    'Separate generating an action description from execution.',
    'An application can validate a proposed tool name and arguments, check permissions, execute the allowed operation and send its result back to the model. Valid syntax alone does not establish valid intent.',
    order(
      'Return result|Validate inputs|Generate reply|Propose call|Execute calculator',
      '31402',
      ribbon('Illustrative calculation', 'sum|19|23|42', 'The tool returns a value to the conversation'),
    ),
    'Arrange the calculator workflow, validating before execution and responding after the result.',
    'The model suggests a call. Application logic validates and executes it. The result becomes new input for the final answer. This simulation never calls an external service.',
  ),
  p(
    'Challenge · Support Each Claim',
    'A passage says “The museum opens at 10 on Saturdays.” Does it establish free Saturday admission?',
    'No|Yes|Only if it ranks first',
    'Check the exact claim against the words.',
    'A relevant citation is useful only if it supports the associated claim. Separate retrieval relevance from entailment. When evidence is absent, qualify the answer or seek another source.',
    pick(
      'Saturday opens at 10|Saturday is free|Sunday is closed|Weekdays open at 8',
      '02',
      ribbon(
        'Visitor notice',
        'Saturday · 10–5|Sunday · closed|Weekdays · 9–5',
        'No price information is supplied',
      ),
    ),
    'Select only claims supported by the notice.',
    'The notice gives Saturday opening and Sunday closure. It says nothing about admission prices and contradicts an 8 o’clock weekday opening.',
  ),
]
