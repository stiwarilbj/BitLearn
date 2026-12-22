import { bars, curve, heat, nums, probs, ribbon, swap, tune } from '../model.ts'
import { build, fill, match, place, sketch, spot } from '../../play/model.ts'
import { formula, machine, page, steps, talk, teach, versus } from '../../read/model.ts'

const rows = 'A|B|C|D|E|F'
const mask = (see: (i: number, j: number) => boolean) =>
  nums(6).map((i) => nums(6).map((j) => (j <= i && see(i, j) ? 1 : null)))
export const advanced = [
  teach(
    [
      page(
        'Everyone shakes hands',
        `At a party of 4, there are few handshakes. At a party of 400, you'd be shaking hands until morning. The number of pairs grows much faster than the number of guests.

Attention is that party. Every token is compared with every earlier one, so twice the text means about *four* times the comparisons. This is the main obstacle to reading very long documents.`,
        bars(
          '1,000 tokens|2,000 tokens|4,000 tokens',
          [0.5, 2, 8],
          'Comparisons, in millions, looking back only',
          'M',
        ),
      ),
      page(
        'Half is still too many',
        `Since tokens only look back, nearly half of the pairs drop out. That helps, but it doesn't change how things grow. Half of a hundred million is still fifty million.

Drag the length and compare. The two bars keep roughly the same proportion, while both race upward.`,
        tune(
          'Tokens',
          10,
          1,
          (n) =>
            bars(
              'All pairs|Looking back only',
              [n * n, (n * (n + 1)) / 2],
              n + (n === 1 ? ' token' : ' tokens'),
              '',
              100,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Where the pain is felt',
        `This cost hits hardest when a whole text is processed in one go, as in training or when reading a prompt. While *writing* with a cache, one new token looks back at n others, so each step costs n and not n².

Even so, the total over a long reply adds up to the same shape. In this unit, you'll meet two families of remedies: do the same sums more cleverly, or do fewer of them.`,
        versus('Same sums, smarter: Tiles; Caches; Drafts', 'Fewer sums: Windows; Anchors; Experts'),
      ),
    ],
    [],
    [
      'The number of pairs grows with the square of the length, so long texts cost far more than their size suggests.',
      'Looking back only cuts the count about in half but still adds a longer row for every new token.',
    ],
    sketch(
      'Sketch how many pairs attention has to compare as a text gets longer.',
      '1K|2K|3K|4K|5K|6K',
      '012469',
      ['Tokens', 'Pairs compared'],
      'Going from 3K to 6K should make it four times as high, not twice.',
      'The curve bends upward: 1, 4, 9, 16, 25, 36 million pairs in the full table. A straight line would mean that doubling the text doubles the work, and here it takes four times as much.',
      1,
    ),
  ),
  teach(
    [
      page(
        'One plate at a time',
        `You have to wash dishes for a hundred guests, and your counter holds ten. You don't buy a bigger house. You wash ten, put them away, and take the next ten.

[[FlashAttention]] treats the score table this way. It never holds the whole table at once. It works out a small tile, adds that tile's contribution to the result, and discards it.`,
        machine('Tile of scores', 'Add to the result', 'Throw the tile away'),
      ),
      page(
        'Smaller tiles, more trips',
        `Choose a tile size. Small tiles need little space but take more trips. Large ones are quicker as long as they fit in the chip's small, very fast memory.

That memory is the point. Arithmetic is quick, and moving data is slow. Keeping each tile close to the processor saves far more time than you would expect from "doing the same sums in a different order".`,
        swap('6 keys at once|3 keys|2 keys', 0, (i) => {
          const k = [6, 3, 2][i]
          return heat(
            rows,
            rows,
            nums(6).map(() => nums(6).map((j) => (j < k ? 1 : null))),
            6 * k + ' scores held at once, ' + 6 / k + (k === 6 ? ' trip' : ' trips'),
          )
        }),
      ),
    ],
    [
      page(
        'Same answer, honestly',
        `Many speedups for attention give you an approximation. This one doesn't. Every pair is still compared, and the result matches the ordinary method apart from tiny rounding differences.

So there is hardly a reason not to use it, and today it is the default in most software. It doesn't cure the quadratic growth, though. Twice the text is still four times the sums. They are just much cheaper sums.`,
      ),
    ],
    [],
    [
      'Tiling saves memory and time without dropping a single comparison.',
      'The tile size trades the space needed at one time against the number of trips.',
    ],
    fill(
      'Sum up what FlashAttention does.',
      'It gives the [same] result while using less [memory]. The number of [comparisons] does not change.',
      'approximate|text',
      'It works in tiles, and it skips nothing.',
      'Working tile by tile changes where the numbers are kept, not what is computed. Only leaving pairs out would change the result.',
    ),
  ),
  teach(
    [
      page(
        'Sharing out before you’ve seen everyone',
        `There is a puzzle hiding in the last lesson. Softmax divides each score by the total of the row. But if you only see one tile at a time, how can you know the total?

You can keep a running tally. It is like working out an average as the numbers arrive: hold on to the sum so far and update it, without storing every number.`,
        steps(
          'See the first tile, note its total|See the next tile, add it on|Correct the earlier part|Repeat',
        ),
      ),
      page(
        'When a new champion appears',
        `One detail makes it interesting. You may recall that safe code subtracts the largest score before doing anything else. If a later tile has an even larger score, everything counted so far was measured against the wrong maximum.

No need to go back. Multiplying the old tally by one number puts it right. Raise the new score past 2 and watch the old total shrink.`,
        tune('New score', 6, 1, (x) =>
          bars(
            'Old total, corrected|New score’s part',
            [Math.exp(2 - Math.max(2, x)), Math.exp(x - Math.max(2, x))],
            'Old best score: 2 · best score now: ' + Math.max(2, x),
            '',
            1,
          ),
        ),
      ),
    ],
    [],
    [
      page(
        'A trick worth keeping',
        `The pattern shows up all over computing. When data is too big to hold, look for a small summary that you can *update* and, if need be, *correct*. A running count, a running total and a running maximum will take you a long way.

Attention seemed to need the entire row at once. It only needed the right few numbers about it.`,
        versus(
          'Seems necessary: The whole row of scores',
          'Is enough: The best score; The running total; The running result',
        ),
      ),
    ],
    [
      'A running total can be corrected with a single multiplication when a higher score turns up.',
      'A new score two points higher shrinks the old total to about 13.5%, or e to the power −2.',
    ],
  ),
  teach(
    [
      page(
        'Drop some handshakes',
        `Do you really need to greet everyone at the party? Perhaps the people near you and the host will do. [[Sparse attention]] makes this bargain: each token looks at a chosen few and skips the others.

This is where we leave the exact methods behind. The model now truly sees less, so it gives different answers, and it has to be trained this way.`,
        versus(
          'Dense: Looks at everything; Slow on long texts',
          'Sparse: Looks at a chosen few; Fast; Can miss things',
        ),
      ),
      page(
        'Neighbors plus an anchor',
        `A popular pattern combines two ideas. A sliding window covers the nearby words, and one or more [[anchors|anchor]] at the start stay visible to all.

Compare the grids. The window alone loses the beginning of the text. Adding an anchor brings it back, at the cost of just one extra column. System instructions usually sit at the start, so this column is worth having.`,
        swap('Everything|Window of 2|Window + anchor', 0, (i) =>
          heat(
            rows,
            rows,
            mask((a, b) => !i || a - b < 2 || (i === 2 && b === 0)),
            ['21 links', '11 links', '15 links'][i],
          ),
        ),
      ),
    ],
    [
      page(
        'What gets lost',
        `If a fact sits in the middle, outside the window and away from the anchor, the last word can't read it directly. It may still arrive by way of other words, layer by layer, as you saw in the game of telephone. It may also get lost.

Many models hedge by mixing the two. Most layers use a window, and every few layers one of them looks at everything.`,
      ),
    ],
    [],
    [
      'A window with an anchor keeps the neighborhood and the start of the text, and drops the middle.',
      'Adding an anchor restores a link that the window had cut, without bringing back all the others.',
    ],
    spot(
      'Attention uses a window of 2, counting the word itself, plus an anchor on the first word. Tap every word that F can read directly.',
      'A|B|C|D|E|F',
      '045',
      6,
      'The window covers F and one word before it. What does the anchor add?',
      'F reads itself and E through the window, and A through the anchor. B, C and D can reach it only through other words.',
    ),
  ),
  teach(
    [
      page(
        'Call in the specialists',
        `A hospital has dozens of doctors, but you don't see them all for a sore knee. Someone at the front desk sends you to one or two.

A [[mixture of experts]] is built like that. In place of one big feed-forward network, a layer has several smaller ones, and a [[router]] picks which of them should handle each token.`,
        machine('one token', 'Router', 'Expert 2|Expert 7'),
      ),
      page(
        'Big in memory, small in effort',
        `This separates two things that used to go together. The model can *know* a lot, since all experts add up, and still *work* quickly, since only a few run for any one token.

Change how many experts are consulted. The scores of those chosen are scaled up to total 100%, then their results are blended.`,
        tune(
          'Experts consulted',
          4,
          1,
          (k) => {
            const p = [0.42, 0.33, 0.15, 0.1],
              z = p.slice(0, k).reduce((s, x) => s + x, 0)
            return probs(
              'Expert 1|Expert 2|Expert 3|Expert 4',
              p.map((x, i) => (i < k ? x / z : 0)),
              k + ' of 4 do any work',
            )
          },
          1,
        ),
      ),
    ],
    [
      page(
        'What “expert” means here',
        `The name suggests one expert for chemistry and another for poetry. Reality is less tidy. Experts often specialize in things such as punctuation, certain word endings or numbers, and many are hard to describe at all.

One more thing to know: all experts must sit in memory, even if they are idle. So these models are fast for their size, but you still need room for the whole hospital.`,
        versus('Counts for memory: Every expert', 'Counts for speed: The chosen few'),
      ),
    ],
    [],
    [
      'Only the chosen experts compute, so the work per token is a small part of the total size.',
      'The chosen experts’ scores are rescaled to 100%, and everyone else contributes nothing.',
    ],
    place(
      'A layer has 8 experts of equal size, and the router picks 2 for each token. What share of the expert weights works on that token?',
      [0, 100, 25],
      '%',
      'Two out of eight.',
      'A quarter of the weights are used, though all eight experts have to be kept in memory. Attention and routing come on top of that.',
      5,
    ),
  ),
  teach(
    [
      page(
        'The popular doctor',
        `Suppose that the front desk discovers one excellent doctor and sends everyone there. The waiting room overflows, while the other doctors read magazines.

Routers do this too. An expert that starts out slightly better gets more tokens, so it learns more, so it gets even more tokens. Left alone, a few experts end up doing everything.`,
        bars('Expert 1|Expert 2|Expert 3|Expert 4', [7, 1, 2, 2], 'Tokens sent to each', '', 8),
      ),
      page(
        'Spread the load',
        `Each expert usually runs on its own chip with room for a fixed number of tokens. When one is over capacity, the extras must wait, go elsewhere, or be skipped. The entire layer finishes only when the busiest expert does.

Move tokens from the crowded expert to the idle one and find the point where nobody is over the limit of 4.`,
        tune('Tokens moved', 6, 0, (x) =>
          bars(
            'Expert 1|Expert 2|Expert 3|Expert 4',
            [7 - x, 1 + x, 2, 2],
            'Over capacity: ' + (Math.max(0, 3 - x) + Math.max(0, x - 3)),
            '',
            8,
          ),
        ),
      ),
    ],
    [],
    [
      page(
        'Fairness as part of the lesson',
        `Training can include a small penalty for uneven loads. It nudges the router to spread tokens around, which also gives every expert a chance to become good at something.

Too strong a penalty and tokens are sent to the wrong expert just to keep the numbers even. As with most knobs in this field, somewhere in the middle works best, and you find it by trying.`,
      ),
    ],
    [
      'A layer is as slow as its fullest expert, so the goal is to get everyone within capacity.',
      'Moving too few leaves the first expert overloaded, and moving too many overloads the second.',
    ],
    build(
      'Expert 1 has 7 tokens and room for 4. Choose groups to send elsewhere so that it is exactly full.',
      'A comma:1|Two numbers:2|Four names:4|A pair of verbs:2',
      3,
      ' tokens',
      'How many are over the limit?',
      'Three tokens have to go. Sending away more than that would leave expert 1 with idle capacity and add pressure somewhere else.',
    ),
  ),
  teach(
    [
      page(
        'Let the intern write the draft',
        `A senior editor could write every sentence personally. It is quicker to have an intern draft a paragraph and then look it over. Checking is faster than writing.

[[Speculative decoding]] pairs up two models in this way. A small, fast one guesses the next few tokens. The big one checks all of them in a single pass and keeps the part it agrees with.`,
        talk('Draft model: The cat sat on the sofa|Target model: Good up to “the”. Then I’d say “mat”.'),
      ),
      page(
        'Why checking is quick',
        `Remember that reading runs in parallel and writing doesn't. Once a draft exists, the big model can *read* it, all tokens together, and see at each place what it would have written.

At the first disagreement it uses its own word and throws away the rest of the draft. So every pass produces at least one good token, and often several.`,
        tune('Tokens that match', 5, 0, (x) =>
          ribbon(
            'Draft of five tokens',
            'The|cat|sat|on|the',
            x + ' accepted, plus one from the big model',
            nums(x),
          ),
        ),
      ),
    ],
    [
      page(
        'No loss of quality',
        `It sounds as if the small model could drag the quality down. It can't. Nothing gets through that the big model wouldn't have written itself. With sampling, a careful rule for accepting or rejecting keeps the chances exactly as they were.

A poor draft only costs time. That makes the method popular for predictable text such as code, where the draft is often right.`,
        curve(
          [1, 1.5, 1.75, 1.88, 1.94],
          2,
          'Average tokens gained per pass when half of all guesses are right',
          'Draft length',
        ),
      ),
    ],
    [],
    [
      'Everything before the first disagreement can be kept. Everything after it was built on a wrong word.',
      'Only the matching beginning of a draft is reusable, whatever comes later.',
    ],
    spot(
      'The big model checks this draft and would have written “The cat sat beside…”. Tap the draft words that are kept.',
      'The|cat|sat|on|the|mat',
      '012',
      6,
      'Read from the left and stop at the first difference.',
      'Three words are kept and “beside” is added, which makes four words from one pass of the big model. “the mat” was written to follow “on”, so it goes too.',
    ),
  ),
  teach(
    [
      page(
        'Name the bottleneck first',
        `You now have a drawer full of tools, and each fixes one particular thing. Used on the wrong problem, a tool does nothing at all. A faster way to fill the score table won't help when it is the cache that has outgrown the memory.

So the first question is never "which trick is best?" It is "what am I running out of?"`,
        steps(
          'What runs out: time or memory?|In which phase: reading or writing?|Which part: scores, cache or weights?|Then pick the tool',
        ),
      ),
      page(
        'Exact or approximate?',
        `The second question is whether the answers may change. Some tools give the same result by another route. Others change what the model computes, and you'll have to test whether the quality holds up.

Neither kind is better in principle. But if you've promised that nothing will change, only the first will do.`,
        versus(
          'Same answers: Tiled attention; Reusing a cache; Drafts, checked',
          'Different answers: Windows; Rounded weights; Shared key heads',
        ),
      ),
    ],
    [
      page(
        'Tools work together',
        `Real systems combine them. A typical setup might use tiled attention, shared key heads, weights rounded to a few bits, a cache for the common instructions and a small model that writes drafts.

Because each one touches a different cost, the savings multiply. Add them one at a time, though, and measure as you go. If three changes go in together and quality drops, you won't know which to blame.`,
        formula('2×:smaller cache|×|4×:smaller weights|×|1.5×:drafting|→|cheap:to run'),
      ),
    ],
    [],
    [
      'Every optimization targets one cost, so it only helps if that cost is the one holding you back.',
      'Exact methods change the order or reuse of the work, while others change the model’s answers.',
    ],
    match(
      'Match each complaint with the tool that addresses it.',
      'The table of scores doesn’t fit in memory=Compute it in tiles|The cache takes too much room=Share key and value heads|There are too many comparisons=Use a sliding window|The big model writes too slowly=Let a small model draft',
      'Ask what each complaint is running out of.',
      'Four complaints, four different costs. Swap any two of the tools and neither problem would be solved.',
    ),
  ),
]
