import {
  p,
  swap,
  tune,
  pick,
  order,
  ribbon,
  flow,
  bars,
  heat,
  plane,
  curve,
  budget,
  nums,
  fmt,
} from './model.ts'
const val = [2.9, 2.2, 1.9, 1.8, 1.85, 2, 2.2]
const train = [3, 2.1, 1.6, 1.3, 1.1, 0.9, 0.8]
export const scale = [
  p(
    'Choose the Data Mixture',
    'A corpus contains 90% prose and 10% code by token count. If we sample uniformly over tokens, how much code should we expect in 1,000 draws?',
    'Training depends on the sampling distribution. Oversampling a small source can improve coverage of a domain while increasing repeated exposure to its examples. Expected counts vary across finite batches.',
    tune(
      'Code share · tenths',
      10,
      3,
      (x) => budget('Prose|Code', [1000 - 100 * x, 100 * x], 1000, 'Expected code tokens · ' + 100 * x),
      1,
    ),
    'Triple the expected code exposure from 100 to 300 while holding the total fixed.',
    'A 30% allocation yields 300 expected code tokens. It displaces 200 prose tokens, so evaluate both domains.',
  ),
  p(
    'Duplicate Documents',
    'One example is copied nine times alongside one other example. How much of uniform document sampling goes to the repeated one?',
    'Duplicate content changes the effective weight of an example. Deduplication reduces repeated gradients and helps avoid evaluating on near copies of training material. Similarity thresholds can also discard useful variants.',
    pick(
      'A|B|C|D',
      '02',
      ribbon(
        'Document signatures',
        'A · 17|B · 42|C · 17|D · 63',
        'These toy signatures identify exact content uniquely',
      ),
    ),
    'Select both copies of the same document.',
    'A and C share signature 17. Keeping one representative preserves that content while reducing its influence. Real pipelines may need additional checks for near duplicates.',
  ),
  p(
    'Pack a Batch',
    'Three independent sequences have lengths 6, 3 and 1. With padding to length 6, how many of 18 positions are wasted?',
    'Packing concatenates examples to reduce unused positions. When examples must remain independent, reset boundaries and mask cross-document attention and targets. Otherwise a neighbor can become an unintended clue.',
    swap('Padded|Packed together|Packed and isolated', 2, (x) =>
      heat(
        'A₁|A₂|B₁|B₂',
        'A₁|A₂|B₁|B₂',
        nums(4).map((i) => nums(4).map((j) => (j > i || (x !== 1 && i >= 2 && j < 2) ? null : 1))),
        ['Separate padded rows · 8 unused', 'Packed · cross-document reads', 'Packed · isolated reads'][
          x
        ],
      ),
    ),
    'Choose the packed configuration that blocks every B-to-A read. The mask shows two short example documents.',
    'A block-diagonal causal mask keeps the examples independent. Ordinary causal masking alone would allow the later document to read the earlier one.',
  ),
  p(
    'Global Batch Size',
    'Four data-parallel workers each process two sequences of 128 tokens. What is the global token count before accumulation?',
    'Data-parallel replicas process different examples and combine gradients. With equal-length, unpadded samples, the global batch is the product of workers, local batch, length and accumulation count.',
    tune(
      'Microbatches per update',
      8,
      4,
      (x) =>
        bars(
          'Per worker|Global',
          [256 * x, 1024 * x],
          'Tokens per optimizer update · ' + 1024 * x,
          '',
          8192,
        ),
      1,
    ),
    'Reach 4,096 tokens per optimizer update without changing the worker count.',
    'Four accumulation rounds give 4 × 2 × 128 × 4 tokens. Accumulation reduces peak activation needs relative to holding all examples simultaneously.',
  ),
  p(
    'Momentum Remembers',
    'Successive gradients are positive, positive, then slightly negative. Why might an optimizer still move in the old direction?',
    'Momentum smooths a gradient with previous estimates. Adam also tracks squared gradients to adapt the scale of each parameter update. Early moving averages starting at zero are biased toward zero.',
    tune(
      'History weight · tenths',
      9,
      6,
      (x) => {
        const m = (x / 10) * 2 + (1 - x / 10) * -3
        return bars(
          'Previous|Current|Smoothed',
          [2, -3, m],
          'm = β × 2 + (1 − β) × (−3) · ' + fmt(m),
          '',
          3,
        )
      },
      2,
    ),
    'Set the history weight so the old estimate +2 exactly cancels the new gradient −3.',
    'At β = 0.6 the two contributions are 1.2 and −1.2. Momentum is a stateful estimate, so identical gradients can yield different updates.',
  ),
  p(
    'Budget the Training Run',
    'A rough dense-transformer estimate is 6ND operations for N active parameters and D training tokens. What happens if both double?',
    'The 6ND rule approximates dense matrix work in forward and backward passes. It omits effects such as long-context attention, communication and hardware utilization. It does not predict wall-clock time directly.',
    tune(
      'Billions of parameters',
      8,
      4,
      (x) =>
        budget('Estimated work', [6 * x * 20], 480, '20B tokens · ' + 120 * x + ' × 10¹⁸ operations'),
      1,
    ),
    'Find the largest model fitting a budget of 480 × 10¹⁸ operations for 20 billion tokens.',
    'The estimate gives four billion parameters. A larger model under the same limit would require fewer tokens. The best allocation depends on empirical learning curves.',
  ),
  p(
    'When Validation Turns',
    'Which measurement most directly shows generalization to an unseen sample from the target distribution?',
    'A falling training loss can accompany a rising held-out loss. Inspect matched validation sets and uncertainty before interpreting a gap as overfitting. Keep a separate test set for the final estimate.',
    tune('Checkpoint', 6, 3, (i) =>
      curve(val, i, 'Validation · ' + val[i] + '   /   training · ' + train[i], 'Checkpoint'),
    ),
    'Choose the checkpoint with the lowest validation loss.',
    'Checkpoint three reaches 1.8. Training continues improving but validation worsens. Selecting solely by training loss would choose the final checkpoint.',
  ),
  p(
    'Put it together · Recover a Run',
    'Why can loading model weights alone change the trajectory of a resumed Adam training run?',
    'To reproduce training closely, save model and optimizer state, schedule position, random state and the data cursor. Hardware and nondeterministic kernels may still introduce differences.',
    pick(
      'Optimizer moments|Dashboard color|Data cursor|Random generator state|Schedule step',
      '0234',
      flow('Batch|Gradient|Moments|Update', 2, 'Weights are already saved'),
    ),
    'Select all additional state needed here to continue with the same batches, randomness and update schedule.',
    'Restore optimizer moments, the dataset cursor, random generators and schedule progress. Dashboard styling has no effect on the computation.',
  ),
]
export const adaptation = [
  p(
    'From Completion to Instruction',
    'Why can a base model continue a list of questions instead of answering one?',
    'Supervised fine-tuning, or SFT, trains on demonstrations of the desired response behavior. The next-token mechanism can stay the same while the distribution of training examples changes.',
    swap('Raw list|Instruction pair|Unrelated passage', 1, (x) =>
      ribbon(
        'Training sequence',
        ['Q1|Q2|Q3', 'USER|2 + 3?|ASSISTANT|5|END', 'The|sun|rose'][x],
        ['Continue questions', 'Demonstrate a reply', 'Continue prose'][x],
      ),
    ),
    'Choose a demonstration that teaches the system to answer a user request and stop.',
    'A role-formatted question followed by a correct answer and turn ending provides a direct signal about the response format.',
  ),
  p(
    'Mask the Prompt Loss',
    'When only assistant responses are supervised, can prompt tokens still affect the model update?',
    'Masking a target removes its direct loss term. Later response positions can still attend to prompt states, allowing gradients to flow through them. The following exercise marks target tokens, not the preceding prediction positions.',
    pick(
      'USER|Add|2+3|ASSISTANT|5|END',
      '45',
      ribbon(
        'Response-only targets · include the stop token',
        'USER|Add|2+3|ASSISTANT|5|END',
        'The assistant marker is supplied by the template',
      ),
    ),
    'Select every supervised target in this one-token answer, including its end.',
    'The response target 5 and END contribute to loss. Masking the user targets does not hide the question from attention.',
  ),
  p(
    'Prompting with Examples',
    'What changes when you add two demonstrations at inference time with learning disabled?',
    'Few-shot prompting illustrates a pattern in context. It can change the conditional distribution immediately, at the cost of more input tokens and sensitivity to the examples and order.',
    tune('Demonstrations', 6, 3, (x) =>
      budget('Task|Examples|Answer', [12, 8 * x, 12], 48, 'Total · ' + (24 + 8 * x) + ' tokens'),
    ),
    'Fit as many eight-token examples as possible while preserving the task and answer budgets.',
    'Three examples consume the remaining 24 positions. A fourth would exceed the limit. A few-shot prompt can be changed without updating any parameters.',
  ),
  p(
    'Full Fine-Tuning',
    'Why is updating every parameter more memory-intensive than freezing a backbone and training a small head?',
    'Frozen weights still occupy memory and take part in forward computation. Excluding them from updates can save parameter gradients and optimizer state. Activation savings depend on which gradients must flow through the model.',
    tune(
      'Trainable blocks',
      6,
      2,
      (x) =>
        budget(
          'Weights|Update state',
          [60, x * 15],
          90,
          'Simplified memory · ' + (60 + x * 15) + ' units',
        ),
      1,
    ),
    'Keep all weights resident and train the most blocks possible under 90 units.',
    'With two trainable blocks the example uses 60 + 30 units. This simplified budget excludes activations and temporary work buffers.',
  ),
  p(
    'Low-Rank Adapters',
    'A full 8 × 8 weight update takes 64 entries. How many entries do factors 8 × 2 and 2 × 8 require together?',
    'LoRA freezes a base matrix W and learns a low-rank change BA, often with a scale factor. The update rank cannot exceed the inner dimension r. Parameter savings are strongest when r is small.',
    tune(
      'Rank r',
      8,
      3,
      (x) =>
        bars(
          'Full update|Two factors',
          [64, 16 * x],
          'Factor shapes · 8 × ' + x + ' and ' + x + ' × 8',
          '',
          128,
        ),
      1,
    ),
    'Find the largest integer rank for which the factors use strictly fewer entries than the full update.',
    'Rank three uses 48 entries. At rank four the factors use 64. The base matrix remains present in either case.',
  ),
  p(
    'Trace an Adapter Update',
    'With W frozen, where does a LoRA branch enter a linear layer?',
    'For column input x, compute Wx + sB(Ax). The small branch first projects down, then back up. With an appropriate linear layer the learned change can be merged into W for deployment.',
    tune('Adapter strength', 4, 2, (x) =>
      plane(
        'Base|Adapted',
        [
          [1, 2],
          [1 + x, 2 - x],
        ],
        'Base [1, 2] + ' + x + ' × [1, −1]',
      ),
    ),
    'Move the adapted output to [3, 0] without changing the base output.',
    'A scale of two adds [2,−2]. Returning the scale to zero restores the base behavior in this example.',
  ),
  p(
    'Forgetting Old Skills',
    'A code adaptation improves coding scores but hurts general writing. What extra evidence would reveal this trade-off?',
    'Fine-tuning can reduce performance on earlier tasks. Mixing in representative examples and tracking separate evaluations can help manage the trade-off. A single aggregate may conceal a regression.',
    tune('General examples · tenths', 6, 3, (x) =>
      bars('Code|Writing', [94 - 3 * x, 64 + 5 * x], 'Illustrative validation scores', '%', 100),
    ),
    'Choose the smallest share that restores writing to at least 78% while keeping code at or above 85%.',
    'At 30% general examples, writing reaches 79% and code stays at 85%. More general data would violate the code threshold on this measured curve.',
  ),
  p(
    'Put it together · Choose an Intervention',
    'An assistant follows instructions well but needs a product price that changes daily. What should you try first?',
    'Retrieval supplies changing facts. Prompt demonstrations can specify local conventions. Fine-tuning can teach repeated behavior across inputs. Test which failure is actually present before choosing an intervention.',
    order(
      'Check held-out format accuracy|Train on formatted responses|Collect correct demonstrations|Measure baseline errors',
      '3210',
      flow('Measure|Collect|Adapt|Evaluate', 0, 'Persistent formatting failure across many inputs'),
    ),
    'The facts are correct but a repeated format error remains after prompting. Arrange a supervised adaptation experiment.',
    'Start with a baseline and a reserved evaluation set. Collect separate demonstrations, train on them and compare held-out behavior against the baseline.',
  ),
]
