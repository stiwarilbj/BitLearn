import { bars, fan, fmt, plane, swap, tune } from '../model.ts'
import { fill, match, place, sort, spot } from '../../play/model.ts'
import { arcs, formula, machine, page, stack, steps, teach, versus } from '../../read/model.ts'

const words = 'The|fox|ran|because|it'
export const blocks = [
  teach(
    [
      page(
        'More than one question',
        `A single head asks one question per word. But *it* might want to know several things at once: who it refers to, what just happened, and whether the sentence is about to end.

So models run many heads side by side. Each has its own query, key and value matrices, which means that each can look for something different in the same text. This is [[multi-head attention]].`,
        arcs('The|fox|ran|because|it', 4, [1, 2, 3]),
      ),
      page(
        'Same sentence, three gazes',
        `Switch between the heads. All of them start from the word *it* and read the same five words, yet they spread their attention quite differently.

Researchers have found heads that look at the previous word, heads that link pronouns to nouns, and heads that spot repeats. Many others do nothing you could put a neat name to.`,
        swap('Head A|Head B|Head C', 0, (i) =>
          fan(
            words,
            4,
            [
              [0.04, 0.06, 0.12, 0.7, 0.08],
              [0.04, 0.78, 0.05, 0.03, 0.1],
              [0.2, 0.2, 0.2, 0.2, 0.2],
            ][i],
            ['Mostly the previous word', 'Mostly the noun', 'Spread evenly'][i] + ' · example weights',
          ),
        ),
      ),
    ],
    [],
    [
      page(
        'Nobody assigns the jobs',
        `It would be tidy if an engineer decided that head 3 does pronouns. Nobody does. The heads start out random, and training pushes each toward whatever lowers the loss.

They sometimes overlap. You can often remove a fair number of heads from a trained model and see little damage, which suggests that part of the crowd was repeating what others already did.`,
      ),
    ],
    [
      'Heads differ because each one has its own learned projections, not because they read different text.',
      'One head can follow a distant noun while another watches the word next door.',
    ],
  ),
  teach(
    [
      page(
        'Put the notes together',
        `Each head hands back a short vector for every word. Eight heads give you eight short vectors, and the next step needs just one.

First, they are laid end to end, which is called [[concatenation]]. No information is lost and nothing is mixed yet. It is like stapling together the notes of eight people who watched the same meeting.`,
        formula('3:head 1|+|3:head 2|+|3:head 3|+|3:head 4|=|12:joined'),
      ),
      page(
        'Then let them talk',
        `Stapled notes are still separate notes. One more learned matrix, usually called the output projection, blends them into a single vector. Here, a finding from head 2 can finally be combined with one from head 7.

It also sets the width, so the result fits back into the main stream of the model.`,
        tune(
          'Heads',
          6,
          1,
          (h) =>
            bars(
              'Joined width|Model width',
              [3 * h, 12],
              h + ' × 3 = ' + 3 * h + ' numbers, then projected to 12',
              '',
              18,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Many heads, same bill',
        `You might expect eight heads to cost eight times as much as one. Usually they don't, because the width is divided among them. A model of width 512 with 8 heads gives each head 64 numbers.

It is a bit like splitting a team into small groups. The number of people is unchanged, and you get several conversations in place of one.`,
        versus('1 head: One view; 512 numbers wide', '8 heads: Eight views; 64 numbers each'),
      ),
    ],
    [],
    [
      'Joining heads adds their widths together and loses nothing.',
      'The joined width is the number of heads times the width of each one.',
    ],
    place(
      'A layer has 8 heads, and each one returns 64 numbers per word. How wide is the vector once they are joined?',
      [0, 1024, 512],
      '',
      'They are placed end to end.',
      '8 × 64 = 512. Joining puts them side by side, so the widths add up. The output projection then mixes them.',
      32,
    ),
  ),
  teach(
    [
      page(
        'Edit, don’t rewrite',
        `Suppose you pass a document through fifty editors. If each one retypes it from scratch, mistakes pile up and good sentences disappear. It works better if each one gets the original and just adds a few changes.

Models do the second. A layer's output is *added* to what came in, and the layer never replaces it. This is a [[residual connection]].`,
        formula('x:what came in|+|change:what the layer adds|=|new x:what goes on'),
      ),
      page(
        'A small push at a time',
        `The arrow shows a word's vector. Turn up the strength of the update and it moves, starting from where it already was. With a strength of 0, the layer changes nothing and the vector goes straight through.

That gives every layer a safe default. If it has nothing useful to add, it can stay quiet.`,
        tune('Update strength', 4, 0, (x) =>
          plane(
            'Before|After',
            [
              [2, 1],
              [2 - x, 1 + x],
            ],
            '[2, 1] + ' + x + ' × [−1, 1]',
          ),
        ),
      ),
    ],
    [
      page(
        'A highway for learning',
        `The shortcut helps in the other direction too. During training, the error signal travels from the last layer back to the first. If it had to pass through every layer's arithmetic, it could fade to nothing on the way, or blow up.

Along the addition, it passes straight through. This is a big part of why networks with a hundred layers can be trained at all.`,
        stack(
          'Later layers|Layer 3 adds a change|Layer 2 adds a change|Layer 1 adds a change|The word’s vector',
        ),
      ),
    ],
    [],
    [
      'Each layer contributes a change, so doing nothing means passing the input on untouched.',
      'Repeating the same update moves the vector further along the same direction.',
    ],
    fill(
      'Complete the rule for a residual connection.',
      'New state = [x] + [change]. If the change is zero, the layer simply passes on [x].',
      'weights|average',
      'Which part was there before the layer ran?',
      'The input travels along the shortcut whatever the layer does. The layer can only add to it.',
    ),
  ),
  teach(
    [
      page(
        'Numbers drift',
        `After dozens of additions, some vectors grow large and others stay small. Later layers then have a hard time, because a setting that suits one is hopeless for the other. Imagine a volume knob that somebody turns at random before each song.

[[Normalization]] resets the volume. Just before each step, it brings the vector's numbers back to a standard scale.`,
        bars('Before|After', [48, 1], 'Typical size of the numbers in one vector'),
      ),
      page(
        'Two common recipes',
        `LayerNorm subtracts the average, then divides by the spread. The numbers end up centered on zero. RMSNorm skips the first part and only divides by the typical size. It is a little cheaper, and many recent models use it.

Compare them on [1, 2, 3]. One centers the values and the other keeps them all positive.`,
        swap('Original|LayerNorm|RMSNorm', 0, (i) => {
          const r = Math.sqrt(14 / 3),
            s = Math.sqrt(2 / 3)
          return bars(
            'x|y|z',
            [
              [1, 2, 3],
              [-1 / s, 0, 1 / s],
              [1 / r, 2 / r, 3 / r],
            ][i],
            ['As they came', 'Average 0, spread 1', 'Typical size 1, no centering'][i],
            '',
            3,
          )
        }),
      ),
    ],
    [
      page(
        'One word at a time',
        `An important detail: the average is taken over the numbers of *one word*. The other words in the sentence are not involved, and neither are the other texts in the batch.

That is handy. A word is normalized the same way whether it is processed alone or alongside a thousand others, so the model behaves alike in training and in use.`,
      ),
    ],
    [],
    [
      'The statistics come from a single word’s own numbers and from nowhere else.',
      'Subtracting the average centers the numbers. Dividing by the spread sets their scale.',
    ],
    spot(
      'Rows are words and columns are features. Tap every number LayerNorm uses when it normalizes “cat”.',
      'the 1|the 4|the 2|cat 3|cat 0|cat 6|sat 5|sat 2|sat 1',
      '345',
      3,
      'It works on one word at a time.',
      'Only the row for “cat” is involved. Changing the numbers for “the” or “sat” would make no difference to it.',
      'x|y|z',
    ),
  ),
  teach(
    [
      page(
        'Gather, then think',
        `Attention lets words collect information from each other. After that, each word needs a moment alone to work out what it all means.

That is the job of the [[feed-forward network]]. It takes one word's vector, spreads it out over many more numbers, keeps the ones that light up, and squeezes the result back to the original size.`,
        machine('8 numbers', '32 numbers', '8 numbers'),
      ),
      page(
        'The kink in the middle',
        `Between spreading out and squeezing back sits a simple rule. The classic one is [[ReLU]]: if a number is negative, make it zero, otherwise leave it.

Raise the threshold and see small signals go silent while strong ones get through. Without a kink like this, stacking layers would be pointless, since a chain of plain multiplications can always be collapsed into one.`,
        tune('Threshold', 5, 0, (t) =>
          bars(
            'A: −1|B: 1|C: 3|D: 5',
            [-1, 1, 3, 5].map((v) => Math.max(0, v - t)),
            'What is left after subtracting ' + t + ' and dropping negatives',
            '',
            5,
          ),
        ),
      ),
    ],
    [
      page(
        'Where the facts live',
        `These networks are bigger than they look. In a typical model they hold more of the weights than attention does. Studies suggest that much of a model's factual knowledge sits here: a certain pattern lights up a unit, and the unit adds something related.

A rough way to remember the split is that attention moves information around, and the feed-forward network works on it.`,
        bars(
          'Feed-forward|Attention',
          [66, 34],
          'A common split of the weights within one block',
          '%',
          100,
        ),
      ),
    ],
    [],
    [
      'Attention is the only part where words exchange information. The feed-forward part treats each word alone.',
      'The kink lets a unit ignore weak signals and respond to strong ones.',
    ],
    sort(
      'Which part of the block does each job?',
      'Attention|Feed-forward network',
      'Lets “it” find “the ball”>0|Copies a name from earlier>0|Works on one word at a time>1|Spreads a vector over many more numbers>1|Sets negative signals to zero>1',
      'Does the job need to look at another word?',
      'If two words are involved, it is attention. If it can be done with one word’s vector alone, it is the feed-forward network.',
    ),
  ),
  teach(
    [
      page(
        'A dimmer, not a switch',
        `ReLU works like a light switch: a signal is either blocked or let through. Many current models use a dimmer. One part of the network produces the signal, another produces a [[gate]], and the two are multiplied.

A gate of 0 shuts the signal off, a gate of 1 lets it through, and anything in between turns it down.`,
        formula('signal:what could pass|×|gate:how much passes|=|output:what does pass'),
      ),
      page(
        'The gate reads the room',
        `What makes this useful is that the gate depends on the input. The same signal may be let through in one sentence and blocked in another.

Slide the gate's input. This kind, called SiLU, is close to zero on the left, dips slightly below zero, then rises. It has no sharp corner. The combination of this curve with a gate is known as SwiGLU.`,
        tune('Gate input, plus 4', 8, 4, (x) => {
          const v = x - 4
          return bars(
            'Gate input|Gate|Signal of 2, gated',
            [v, v / (1 + Math.exp(-v)), (2 * v) / (1 + Math.exp(-v))],
            'Gate input ' + v + ' gives a gate of ' + fmt(v / (1 + Math.exp(-v))),
            '',
            8,
          )
        }),
      ),
    ],
    [],
    [
      page(
        'Why everyone switched',
        `Gated versions tend to give slightly better models for the same number of weights. Slightly better, multiplied by the cost of training a large model, is worth a lot.

The honest explanation for *why* they do better is thin. The paper that made them popular says so openly, putting it down to "divine benevolence". Quite a lot in this field is known to work before anyone knows the reason.`,
      ),
    ],
    [
      'A gate multiplies the signal, so it can block it, pass it or do anything in between.',
      'With a smooth gate, zero input shuts the signal off and nearby inputs let a little through.',
    ],
    match(
      'A signal of 8 meets different gates. Match each gate with what comes out.',
      'Gate 0=0|Gate 0.25=2|Gate 0.5=4|Gate 1=8',
      'Multiply the signal by the gate.',
      'The gate scales the signal. Nothing about the signal itself has to change for the output to go from full strength to silence.',
    ),
  ),
  teach(
    [
      page(
        'Where to reset the volume',
        `You have two ingredients: the shortcut that carries x along, and normalization that tames its size. The order in which they meet turns out to matter a great deal.

In the original design, the sum was normalized *after* each step. This is called post-norm. It works, but very deep versions were touchy to train.`,
        steps('Take x|Run attention on it|Add x back|Normalize the sum'),
      ),
      page(
        'Leave the main road clear',
        `Most current models normalize *before* the step, and only on the side branch. The copy that goes into attention is tidied up, while the x on the main road is left alone.

That is pre-norm. The shortcut now runs from the first layer to the last without anything in its way, so signals travel freely in both directions.`,
        steps(
          'Take x from the main road|Normalize a copy|Run attention on the copy|Add the result back to x',
        ),
      ),
    ],
    [],
    [
      page(
        'Small change, big effect',
        `On paper the two versions differ by a pair of brackets. In practice, pre-norm lets you train deeper models with less fuss, while post-norm often needs a gentle start with tiny learning steps.

Pre-norm has a loose end: since the main road is never normalized, the values on it can grow. That is why these models add one last normalization right before the final scores.`,
      ),
    ],
    [
      'In pre-norm, only the copy on the side branch is normalized. The main road keeps the original x.',
      'The order is normalize, attend, then add, and the thing added back to is the untouched input.',
    ],
  ),
  teach(
    [
      page(
        'One block, start to finish',
        `Everything in this unit fits together into a single [[transformer block]]. Words gather information, then each one thinks it over. Both steps tidy up their input first, and both add their result to the main road.

A large model is this same block stacked dozens of times. The design repeats, but the weights differ from block to block.`,
        stack('Scores|Final normalization|Feed-forward, added on|Attention, added on|Word vectors'),
      ),
      page(
        'Same shape in, same shape out',
        `A block receives a table with one row per word and returns a table of the same size. That is why you can stack as many as you like. Going from 12 to 24 blocks needs no redesign at all.

Early blocks tend to handle nearby, concrete patterns. Later ones deal with broader meaning. That is a tendency and not a rule, and there is no clean border between them.`,
        formula('T × d:in|→|block:mix, then think|→|T × d:out'),
      ),
    ],
    [
      page(
        'Relatives in the family',
        `The block you have built is a [[decoder]]: it hides the future, so it can write. Leave out the mask and every word can see the whole sentence. You then have an encoder, which can't write text one word at a time but is very good at understanding it. Search and classification often use one.

Translation systems sometimes join the two, with a decoder that also looks across at what the encoder read.`,
        versus(
          'Decoder: Sees only the past; Writes text',
          'Encoder: Sees everything; Reads and labels text',
        ),
      ),
    ],
    [
      page(
        'Half the course in one breath',
        `Text becomes tokens, tokens become vectors, and vectors learn their place. Blocks let them gather and think, over and over. What comes out of the last block is one vector per word, packed with context.

The next step is short but full of choices. That last vector has to be turned into a single, actual word.`,
      ),
    ],
    [
      'Attention mixes across words, the feed-forward part mixes within a word, and the shortcut keeps the original.',
      'The path from IDs to scores is fixed, with the attention and feed-forward pair repeated in the middle.',
    ],
    fill(
      'Describe a transformer block in one go.',
      'Attention mixes information between [words]. The feed-forward network mixes [features] within one word. The shortcut adds back the [input].',
      'batches|loss',
      'Which part looks sideways, and which part looks inward?',
      'Two kinds of mixing take turns, and the shortcut makes sure that neither of them can wipe out what was already known.',
    ),
  ),
]
