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
  fan,
  curve,
  nums,
  sum,
  softmax,
} from './model.ts'
export const evaluation = [
  p(
    'Separate Training and Testing',
    'A held-out question is a close paraphrase of a training example. What could an unusually high score reflect?',
    'Benchmark contamination can inflate estimates of generalization. Split related examples by source, time or semantic group and audit near duplicates. A string match alone may miss paraphrases.',
    pick(
      'A|B|C|D',
      '13',
      bars(
        'A|B|C|D',
        [0.21, 0.98, 0.44, 0.93],
        'Nearest training similarity · audit at 0.90 or above',
        '',
        1,
      ),
    ),
    'Flag every test item that crosses the audit threshold.',
    'B and D merit review. High similarity is a screening signal, not proof of copying. Review the examples before excluding them.',
  ),
  p(
    'Exact Match Can Miss Meaning',
    'Reference “New York City” and answer “NYC” differ as strings. What does strict exact match return?',
    'Automatic metrics encode a definition of success. Exact matching suits canonical outputs but may reject correct alternatives. Define normalization and permitted aliases before comparing systems.',
    swap('Strict|Lowercase|Approved aliases', 2, (x) =>
      ribbon(
        'Reference · New York City',
        ['NYC', 'nyc', 'New York City'][x],
        x === 2 ? 'Match · 1' : 'Match · 0',
      ),
    ),
    'Choose the least permissive available rule that accepts this abbreviation.',
    'Lowercasing alone cannot expand an acronym. An approved alias table handles the specified equivalence while retaining a checkable standard.',
  ),
  p(
    'Calibration Buckets',
    'A group of answers each has 80% reported confidence. What observed accuracy would be perfectly calibrated in this group?',
    'Calibration compares reported confidence with observed correctness among comparable predictions. A next-token probability is not automatically an answer-level confidence estimate. Small buckets have sampling noise.',
    tune(
      'Correct out of 10',
      10,
      8,
      (x) =>
        probs(
          'Forecast|Observed',
          [0.8, x / 10],
          'Absolute gap · ' + Math.abs(80 - 10 * x) + ' percentage points',
        ),
      4,
    ),
    'Close the calibration gap for this ten-answer bucket.',
    'Eight correct out of ten matches the forecast. One small bucket cannot establish calibration for the full system.',
  ),
  p(
    'Coverage Versus Accuracy',
    'A model answers six questions correctly, answers two incorrectly and abstains on two. What is its accuracy among answered questions?',
    'Selective accuracy conditions on attempted answers. Coverage reports how often the system answers. Report both so a model cannot appear perfect merely by declining most questions.',
    tune(
      'Cases answered · highest confidence first',
      10,
      7,
      (x) => {
        const c = sum([1, 1, 1, 1, 1, 1, 0, 0, 1, 0].slice(0, x))
        return probs(
          'Coverage|Selective accuracy',
          [x / 10, x ? c / x : 0],
          x ? c + ' correct out of ' + x : 'Accuracy undefined with no answers',
        )
      },
      4,
    ),
    'Maximize coverage while keeping selective accuracy at least 85% on these ranked cases.',
    'Six of the first seven are correct, about 85.7%. No longer prefix reaches 85%. A threshold should be chosen on validation data and then tested separately.',
  ),
  p(
    'Robust to Rewording?',
    'Two equivalent instructions yield different answers. Which test best isolates wording sensitivity?',
    'Construct paired paraphrases that preserve intent. Hold sampling settings and other inputs fixed or repeat across matched random seeds. Measure both correctness and consistency, since consistently wrong outputs can agree.',
    pick(
      'Item 1|Item 2|Item 3|Item 4',
      '12',
      heat(
        '1|2|3|4',
        'Original|Reworded',
        [
          [1, 1],
          [1, 0],
          [0, 1],
          [0, 0],
        ],
        '1 correct · 0 incorrect',
      ),
    ),
    'Select the items whose correctness changes after rewording.',
    'Items two and three flip in opposite directions. Overall accuracy remains 50% on both versions, hiding the instability.',
  ),
  p(
    'Lost in a Long Context',
    'A system accepts 50,000 tokens. Does this guarantee equal recall at every position?',
    'Long-context tests can place the same fact at different depths among matched distractors. A position effect is an empirical result. It may depend on task, prompt, model and training.',
    tune('Evidence slot', 6, 3, (x) =>
      curve(
        [0.96, 0.88, 0.7, 0.52, 0.65, 0.82, 0.94],
        x,
        'Illustrative retrieval accuracy · ' + [96, 88, 70, 52, 65, 82, 94][x] + '%',
        'Position',
      ),
    ),
    'Locate the weakest evidence position in this measured example.',
    'The middle slot reaches 52%. Keep the fact and total length fixed when testing whether relocation improves use of context.',
  ),
  p(
    'What Sampling Hides',
    'A model succeeds independently on each attempt with probability 0.5. What is the chance that at least one of two attempts succeeds?',
    'With independent draws at success rate p, the chance of at least one success in k trials is 1 − (1 − p)ᵏ. This assumes you can recognize success. A real selector may choose a poor candidate.',
    tune(
      'Independent attempts',
      8,
      4,
      (x) => probs('At least one pass|All fail', [1 - 0.5 ** x, 0.5 ** x], 'Single-draw success · 50%'),
      1,
    ),
    'Find the smallest attempt count with more than 90% chance of at least one success.',
    'Four attempts give 93.75%. This increases sampling cost and measures a different capability from getting the first response right.',
  ),
  p(
    'Put it together · Compare Fairly',
    'Model B gets 81 of 100 items right while A gets 80. Is the one-point gap alone convincing proof that B is better?',
    'Evaluate on matched prompts under comparable budgets. A paired analysis focuses on disagreements. Report uncertainty, slices, latency and cost alongside any average. Avoid tuning repeatedly on the final test set.',
    pick(
      'Use paired prompts|Give B all the easier items|Match decoding budgets|Report slice results|Tune on final test',
      '023',
      heat(
        'Easy|Hard',
        'A|B',
        [
          [0.96, 0.99],
          [0.64, 0.63],
        ],
        'Equal-sized slices · higher is better',
      ),
    ),
    'Select every practice that makes this comparison more informative and fair.',
    'B gains on easy items but loses on hard ones. Matched prompts and budgets isolate model differences. Slices show where the average hides regressions.',
  ),
]
export const cases = [
  p(
    'A Tokenization Regression',
    'A formerly short prompt doubles in length before its first embedding lookup. Which component should you compare first?',
    'A model expects a specific vocabulary and serialization. Compare exact rendered input bytes, token IDs, roles and delimiters before trusting differences in later layers.',
    swap('Training template|Repeated header|Split vocabulary', 2, (x) =>
      ribbon(
        'Same content · sunrise',
        ['USER|sunrise|END', 'USER|USER|sunrise|END', 'USER|s|u|n|rise|END'][x],
        ['3 IDs', '4 IDs', '6 IDs'][x],
      ),
    ),
    'Reproduce a six-ID input with one user header and one end marker.',
    'The third configuration splits the content into four pieces. A repeated role marker would create a different signature. Restore matching preprocessing before comparing model quality.',
  ),
  p(
    'Find the Leaking Layer',
    'A decoder’s early logits change when you edit only a later token, with positions fixed and randomness off. Which invariant is violated?',
    'Run two forward passes with identical prefixes and different suffixes. Compare intermediate prefix states with a numerical tolerance. The first significant divergence narrows the investigation to that operation.',
    tune('Layer', 5, 2, (x) => {
      const v = [0, 0, 0.24, 0.41, 0.4, 0.7]
      return curve(v, x, 'Maximum prefix difference · ' + v[x], 'Layer')
    }),
    'Find the first layer whose prefix difference exceeds 0.01.',
    'Layer two is the first suspect. Inspect its attention mask and position handling. A larger difference deeper in the stack could be propagated from this earlier fault.',
  ),
  p(
    'A Repeated Pattern',
    'The context reads “red fox blue red …”. A head matches earlier red and attends to the token that followed it. What continuation does this support?',
    'An induction-like circuit can use an earlier layer to carry information about preceding tokens into keys. A later head can match the current token to those keys and copy a likely continuation. A single attention plot does not establish the whole circuit.',
    swap('Repeat current|Copy successor|Nearest token', 1, (x) =>
      fan(
        'red|fox|blue|red',
        3,
        softmax(
          [
            [0, 0, 0, 4],
            [0, 4, 0, 0],
            [0, 0, 4, 0],
          ][x],
        ),
        'Attention from the final red',
      ),
    ),
    'Choose the attention pattern that retrieves the earlier successor of red.',
    'The strongest link should land on fox. Test the hypothesis by changing that earlier successor and measuring how the output distribution changes.',
  ),
  p(
    'Test a Causal Hypothesis',
    'A head gives 90% attention to a city name. What would better test whether it contributes to predicting the country?',
    'Ablation removes a component and compares behavior with a baseline. A drop can suggest a contribution under this intervention. Redundancy and out-of-distribution activations complicate strong conclusions.',
    swap('Baseline|Remove head A|Remove head B|Remove head C', 2, (i) =>
      probs(
        'Correct country|Other',
        [
          [0.9, 0.1],
          [0.86, 0.14],
          [0.33, 0.67],
          [0.9, 0.1],
        ][i],
        'Illustrative intervention · same test prompt',
      ),
    ),
    'Find the single removal that reduces target probability by more than 50 percentage points.',
    'Removing B drops probability from 90% to 33%. Follow up with matched controls and multiple prompts before generalizing the finding.',
  ),
  p(
    'A Cache That Remembers Too Much',
    'A cached response differs from full recomputation only after changing a system prompt. What must be checked first?',
    'Cache reuse requires compatible model weights, positions, attention settings and preceding tokens. A changed token can alter all later contextual representations. A shared text suffix alone cannot justify reuse.',
    tune(
      'Reusable positions',
      6,
      2,
      (x) =>
        ribbon(
          'Old · A B C D E F   /   New · A B X D E F',
          'A|B|X|D|E|F',
          'Proposed reused prefix · ' + x,
          nums(x),
        ),
      5,
    ),
    'Keep the longest safe common prefix under otherwise identical inference settings.',
    'Only A and B precede the edit. X and everything following it should be recomputed. Compare the repaired run with an uncached baseline.',
  ),
  p(
    'Diagnose an Unsupported Answer',
    'The correct source was retrieved but removed while fitting the prompt. Which measurement reveals the failure?',
    'Log or inspect the selected passages and their final placement using a controlled example. Retrieval recall can be perfect while the generator never sees the decisive sentence. Fix the earliest failed stage.',
    swap('Search results|After packing|Verified answer', 1, (x) =>
      ribbon(
        'Evidence trace',
        ['Guide|Notice|Map', 'Guide|Map', 'No supporting notice'][x],
        ['Notice ranked second', 'Notice was truncated', 'Abstain or fetch again'][x],
      ),
    ),
    'Locate the first stage where Notice is absent.',
    'Packing discarded the evidence. Reserve space for the notice or rerank before truncation. A decoding change cannot recover the missing passage from this context.',
  ),
  p(
    'A Confident Wrong Answer',
    'The incorrect token has the largest logit. What does lowering temperature do to its probability?',
    'Temperature controls concentration, not factual verification. Improving evidence or correcting the learned preference can change rankings. A more decisive distribution can make an existing error more consistent.',
    swap('T = 2|T = 1|T = 0.5|Add evidence', 3, (x) =>
      probs(
        'Wrong|Correct',
        x === 3 ? softmax([1, 3]) : softmax([3, 1], [2, 1, 0.5][x]),
        x === 3 ? 'New illustrative logits · 1, 3' : 'Original logits · 3, 1',
      ),
    ),
    'Choose the only setting where the correct token becomes the most likely one.',
    'Only the evidence intervention changes the example logits. In practice, verify the source and measure whether the new context actually changes accuracy.',
  ),
  p(
    'Put it together · Trace the Whole Answer',
    'A decoder is asked for a fact from a supplied notice. Which comparison separates a missing-evidence failure from failure to use present evidence?',
    'A controlled run with the relevant source injected bypasses retrieval. If it succeeds where normal retrieval fails, inspect selection and packing. If both fail, test formatting, reasoning, decoding and grading before drawing conclusions.',
    order(
      'Check evidence support|Compute vocabulary logits|Retrieve the notice|Sample and append|Tokenize packed prompt|Run causal blocks',
      '245130',
      flow(
        'Evidence|IDs|States|Scores|Output|Check',
        5,
        'One generated token · embeddings included in the model stage',
      ),
    ),
    'Reconstruct the pipeline for a retrieval-grounded answer from search through verification.',
    'Retrieve and pack evidence, encode it, run the decoder, project to scores and sample. Repeat generation as needed, then compare claims with the evidence. Each boundary offers a place to test a failure hypothesis.',
  ),
]
