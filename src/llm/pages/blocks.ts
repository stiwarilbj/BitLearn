import { python } from '../../run/model.ts'
import { bars, fan, fmt, norm, pct, plane, swap, tune } from '../model.ts'
import { fill, match, place, sort, spot } from '../../play/model.ts'
import {
  arcs,
  code,
  compare,
  dial,
  formula,
  labels,
  lines,
  loop,
  machine,
  page,
  sim,
  stack,
  steps,
  story,
  teach,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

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
    [
      page(
        'Heads that work as a team',
        `Some of the most interesting heads work in pairs across layers. One notes, for every word, which word came before it. A later one uses those notes to find an earlier spot that looks like this one, and copies what came next.

Together they can continue a pattern the model has never met. Give it *A B C A B* and they suggest *C*. This pair is called an induction head, and it explains part of how models pick things up from a prompt.`,
        story(
          'Read the text=Mr Dursley went home. Then Mr …|Look back=An earlier *Mr* was followed by *Dursley*.|Copy forward=So *Dursley* gets a boost as the next word.',
        ),
      ),
    ],
    [
      page(
        'Nobody assigns the jobs',
        `It would be tidy if an engineer decided that head 3 does pronouns. Nobody does. The heads start out random, and training pushes each toward whatever lowers the loss.

They sometimes overlap. You can often remove a fair number of heads from a trained model and see little damage, which suggests that part of the crowd was repeating what others already did.`,
        labels(
          'row',
          'Start=All heads are random.|Training=Each one drifts toward whatever lowers the loss.|Result=Some look for nouns, some for the previous word, and a few do the same job twice.',
        ),
      ),
      page(
        'How many is enough?',
        `Models use anywhere from a handful of heads per layer to over a hundred. More heads means more separate questions, but each one gets a thinner slice of the vector to work with.

At some point the slices are too thin to say anything useful. Most designs settle around 64 to 128 numbers per head and let the count follow from the width.`,
        dial(
          'Heads',
          '4|*8|16|32|64',
          (n) => `Split a width of 1,024 over {} heads and each one works with **${1024 / n}** numbers.`,
        ),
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

Slide the heads up and down, and the number of weights doesn't move. It is a bit like splitting a team into small groups. The number of people is unchanged, and you get several conversations in place of one.`,
        sim(
          'build',
          { width: 512, layers: 6, heads: 1 },
          'Go from 1 head to 16 and keep an eye on *Numbers to learn*.',
          'heads>=16',
        ),
      ),
      page(
        'Without the last mix',
        `What if you skipped the output projection and passed the stapled notes straight on? The next layer could still read them, but head 2 would always own the same slice of the vector.

The mix lets a finding go wherever it's useful. It also lets the model turn a head down if what it says is mostly noise, simply by giving its slice small weights.`,
        machine('Head 1|Head 2|Head 3', 'Output mix', 'One vector'),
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
        dial(
          'Layers',
          '1|10|*50|100',
          (n) =>
            `If each of {} layers passed on only 90% of the learning signal, **${pct(0.9 ** n)}** would reach the first one. Along the addition, all of it does.`,
        ),
      ),
      page(
        'The road and the side streets',
        `It helps to picture the vector as a road that runs through the whole model, with layers as side streets. Each side street reads what's on the road, works something out and adds a note.

Nothing is ever erased, only added to. A layer that wants to undo an earlier note has to add its opposite. Researchers call this road the residual stream, and much of the work on understanding models consists of reading the notes on it.`,
        loop('Read the road|Work it out|Add a note'),
      ),
    ],
    [
      page(
        'Why depth became possible',
        `Before this trick, making a network deeper often made it worse, even on the examples it was trained on. That's strange, since the extra layers could simply have done nothing.

Doing nothing turns out to be hard to learn if you have to rebuild your input from scratch. With a residual connection it's free: output zero, and the input passes through untouched.`,
        lines('With shortcut:9 6 4 2.8 2|Without:9 6.4 5.4 5 5.2', 'Layers', 'Training error'),
      ),
    ],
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
        python(
          `word = [1, 3]
neighbor = [2, 4]  # try [900, 100]

def center(numbers, around):
    m = sum(around) / len(around)
    return [round(x - m, 1) for x in numbers]

# LayerNorm only looks at the word itself.
print("layer:", center(word, word))
print("batch:", center(word, word + neighbor))`,
          'Put a very loud neighbor into the batch: `[900, 100]`.',
          'neighbor = [2, 4] ~> neighbor = [900, 100]',
          'batch: [-250.0',
        ),
      ),
      page(
        'Two small numbers it learns',
        `Forcing every vector to the same scale may be a bit strict. So the layer gets two adjustable numbers per coordinate, one to stretch and one to shift.

If the model finds that some coordinate works better at double the size, it can learn that. The reset comes first, and then the model decides how loud each part should be. RMSNorm keeps the stretch and usually drops the shift.`,
        formula('x:one feature|−|average:center it|÷|spread:shrink it|×|stretch:learned'),
      ),
    ],
    [
      page(
        'A knob nobody notices',
        `Normalization never shows up in a demo, and no one has ever praised a chatbot for it. Take it out and training usually falls apart within a few hundred steps.

It is one of those parts that let you use bigger learning steps and deeper stacks without watching every number. The next question is where in the block to put it, and that turns out to matter as well.`,
        lines('With norm:9 5 3.4 2.6 2.1|Without:9 6 5 9 9', 'Training steps', 'Loss'),
      ),
    ],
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
      page(
        'A unit that wakes up',
        `Think of each neuron as a tiny detector. The small square on it shows where on the map it wakes up. One reacts to the left side, another to the bottom, and the last neuron puts their opinions together.

A few thousand detectors per layer, over dozens of layers, make up a large part of what a language model seems to know. And as you've just seen, some of them do hardly anything. People really do cut those out to make models smaller.`,
        sim(
          'net',
          { data: 'circle', layers: [4], act: 'tanh', trained: 200 },
          'One of these four is nearly useless. Cut its line to the output and stay at 98% or better.',
          'cuts>=1 accuracy>=98',
        ),
      ),
    ],
    [
      page(
        'The wide part in the middle',
        `The usual recipe spreads the vector to about four times its width and then squeezes it back. Both steps are plain matrices, and together they hold a lot of weights.

It looks wasteful to widen something only to narrow it again. But the kink needs room. With more numbers in the middle, each detector can be pickier about when it wakes up.`,
        dial(
          'Width of the model',
          '256|*1024|4096',
          (n) =>
            `At width {}, spreading to ${(4 * n).toLocaleString('en-US')} and back takes about **${((8 * n * n) / 1e6).toFixed(1)} million** weights in every block.`,
        ),
      ),
    ],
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
    [
      page(
        'Two copies, two jobs',
        `To build a gate, the network makes two versions of the widened vector. One carries the content. The other goes through the curve and says how much of each number to let through.

That costs a third matrix, so designers make the middle a bit narrower to keep the total about the same. With an equal number of weights, the gated version tends to win by a small margin.`,
        labels(
          'stack',
          "Multiply=Content times gate, number by number.|Gate=A learned recipe followed by the SiLU curve.|Content=Another learned recipe, with no curve at all.|Input=One word's vector, tidied up.",
        ),
      ),
    ],
    [
      page(
        'Why everyone switched',
        `Gated versions tend to give slightly better models for the same number of weights. Slightly better, multiplied by the cost of training a large model, is worth a lot.

The honest explanation for *why* they do better is thin. The paper that made them popular says so openly, putting it down to "divine benevolence". Quite a lot in this field is known to work before anyone knows the reason.`,
        tiles(
          'It works=Measured again and again.|It’s worth it=A small gain on an expensive training run is a lot of money.|We know why=Not really.',
        ),
      ),
      page(
        'Known to work',
        `Here is the state of the evidence. Several teams tried gated versions, kept the budget equal, and saw a small improvement again and again.

That's enough to adopt it, and not enough to explain it. When you read that a design is "standard", it's fair to ask which of the two you are being told.`,
        python(
          `old = 100  # millions of weights
new = 130  # try 100

score_old = 60 + 0.1 * old
score_new = 60 + 0.1 * new  # the larger one wins anyway
print("old:", score_old, "new:", score_new)
print("gain that's left:", score_new - score_old)`,
          'Compare fairly: give the new one `100` million weights as well.',
          'new = 130 ~> new = 100',
          "gain that's left: 0.0",
        ),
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
    [
      page(
        'Reading it in code',
        `Two lines are enough to tell which design you're looking at. Find the plus sign, then look at where the norm sits.

If the norm wraps the whole sum, it's post-norm. If it's tucked inside the call to the layer, it's pre-norm. Once you know this, you can recognize the family of a model within seconds of opening its code.`,
        code('# post-norm\nx = norm(x + attend(x))\n\n# pre-norm\nx = x + attend(norm(x))', [1, 4]),
      ),
      page(
        'Look at the road itself',
        `Trace the path of x in each design. In post-norm, it passes through a norm after every single step, so the original is rescaled again and again. In pre-norm it goes straight from the first layer to the last, with nothing but additions on the way.

Signals in training travel the same road in reverse, and they benefit from the same clear run.`,
        compare(
          'Post-norm=x → add → norm → add → norm. The road itself is squeezed at every step.',
          'Pre-norm=x → add → add → add. The norm sits on the side street, just before the work.',
        ),
      ),
    ],
    [
      page(
        'Small change, big effect',
        `On paper the two versions differ by a pair of brackets. In practice, pre-norm lets you train deeper models with less fuss, while post-norm often needs a gentle start with tiny learning steps.

Pre-norm has a loose end: since the main road is never normalized, the values on it can grow. That is why these models add one last normalization right before the final scores.`,
        dial(
          'Blocks',
          '1|12|*48',
          (n) =>
            `After {} ${n === 1 ? 'block' : 'blocks'}, the road has collected **${2 * n}** additions and not one reset. That's why a last norm waits at the end.`,
        ),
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
      page(
        'One block, step by step',
        `Try to say what happens in a block without looking back. If you can explain it to somebody, you understand it.

Two halves, the same pattern in each: tidy up, do the work, add the result to the road.`,
        walk(
          'Tidy up=Normalize a copy of each vector.|Gather=Attention lets each word read the ones before it.|Add=The result joins the road.|Tidy up again=Normalize the new sum.|Think=The feed-forward network works on each word alone.|Add again=The block is done, and the next one starts.',
        ),
      ),
    ],
    [
      page(
        'Half the course in one breath',
        `Text becomes tokens, tokens become vectors, and vectors learn their place. Blocks let them gather and think, over and over. What comes out of the last block is one vector per word, packed with context.

The next step is short but full of choices. That last vector has to be turned into a single, actual word.`,
        steps('Text|Tokens|Vectors|Blocks|One word'),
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
