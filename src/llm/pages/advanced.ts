import { python } from '../../run/model.ts'
import { bars, curve, heat, nums, probs, ribbon, swap, tune } from '../model.ts'
import { build, fill, match, place, sketch, spot } from '../../play/model.ts'
import {
  arcs,
  balance,
  choose,
  compare,
  dial,
  formula,
  lengths,
  lines,
  machine,
  page,
  steps,
  story,
  talk,
  teach,
  tiles,
  versus,
} from '../../read/model.ts'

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
        choose('Reading a prompt|Writing one token', [
          '{} of 10,000 tokens compares about **50 million** pairs in one go.',
          '{} after a prompt of 10,000 tokens compares about **10,000** pairs, as long as you kept the notes.',
        ]),
      ),
      page(
        'When it starts to hurt',
        `At a few hundred tokens nobody notices. The comparisons are so fast that other work takes longer. At a few thousand, attention becomes a visible part of the bill. At a hundred thousand it *is* the bill.

This is typical of anything that grows with the square. It hides for a long time, and then it's everywhere.`,
        bars(
          '1K tokens|10K|100K',
          [5, 34, 84],
          "Attention's share of the time spent on reading. Example values.",
          '%',
        ),
      ),
    ],
    [
      page(
        'Two families of remedies',
        `Everything in this unit falls into one of two groups, and it's worth keeping them apart in your head.

The first group does *exactly* the same calculation, only arranged better. The second skips part of the work and accepts that the answer may change. You'll be asked which is which more than once.`,
        tiles(
          'Same answer, better arranged=Tiles, running totals, saved notes, checked drafts.|Less work, new answer=Short windows, fewer links, routing to a few experts.',
        ),
      ),
    ],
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
        python(
          `from math import exp
method = "tiles"  # try "skip"
scores = [0.5, 3, 1, 2]

exact = sum(exp(s) for s in scores)
if method == "tiles":
    fast = sum(exp(s) for s in scores[:2]) + sum(
        exp(s) for s in scores[2:])
else:
    # Leaves out what looks unimportant
    fast = sum(exp(s) for s in scores if s > 1)
print("exact:", round(exact, 2), "fast:", round(fast, 2))
print("same result:", abs(exact - fast) < 0.001)`,
          'Check the method that skips small scores: set `method` to `"skip"`.',
          'method = "tiles" ~> method = "skip"',
          'same result: False',
        ),
      ),
      page(
        'A kitchen with a tiny counter',
        `A chip has two kinds of memory. One is large and slow, like the pantry down the hall. The other is tiny and extremely fast, like the counter in front of you.

A cook who fetches one egg at a time from the pantry spends the evening walking. FlashAttention brings what it needs for one tile to the counter, does everything it can with it, and only then goes back.`,
        lengths(
          'Counter:1|Pantry:25',
          'ns',
          'Rough times for fetching a number. Most of the speedup comes from walking less.',
        ),
      ),
    ],
    [
      page(
        'Memory that grows more gently',
        `There's a second benefit, and for long texts it's the bigger one. The full score table grows with the *square* of the length. If you never store it, memory grows only in a straight line.

The sums still grow with the square, so long texts still take time. But they no longer fail with *out of memory* before they've even started.`,
        dial(
          'Tokens',
          '1000|*10000|100000',
          (n) =>
            `Storing the full table for {} tokens takes **${n === 1000 ? '4 MB' : n === 10000 ? '400 MB' : '40 GB'}** for every head. With tiles, you never store it.`,
        ),
      ),
    ],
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
    [
      page(
        'Why the correction is only one number',
        `It seems too good to be true. The old total was built from many scores, so why does a single factor repair it?

Because every one of those scores was measured against the same old maximum. They're all off by the same amount, so they can all be fixed by the same factor. Had each used its own yardstick, you'd have to start over.`,
        compare(
          'Measured against 2=Scores of 2 and 1 count as 1 and 0.37. Together, that makes 1.37.',
          'Measured against 4=Both shrink by the same factor, 0.135. Together, that makes 0.19.',
          bars('Score 2|Score 1', [1, 0.37], 'Old yardstick', '', 1),
          bars('Score 2|Score 1', [0.135, 0.05], 'New yardstick', '', 1),
        ),
      ),
      page(
        'Three numbers to remember',
        `Say you're tasting your way through a buffet, one table at a time, and want to share out points at the end. You don't need to remember each dish. You need the best score so far, the total so far, and the mixture so far.

That is the whole memory of the running version: a maximum, a sum and a blend of values. Each tile updates the three and is then forgotten.`,
        story(
          'Tile 1=Scores 2 and 1. The maximum is 2, and the total is 1 + 0.37 = 1.37.|Tile 2=A score of 4 arrives. The new maximum is 4, so the old total shrinks to 0.19.|Add=The new score counts as 1. The total is now 1.19.|End=Divide the blend by 1.19. It is the same result as looking at everything at once.',
        ),
      ),
    ],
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
        dial(
          'Look at everything every … layers',
          '2|*4|8',
          (n) =>
            `If one layer in {} looks at everything, a fact in the middle reaches the end within **${n}** ${n === 1 ? 'layer' : 'layers'}, and attention costs a little over **${Math.round(100 / n)}%** of the full price.`,
        ),
      ),
      page(
        'The counting gets much kinder',
        `With full attention, each new token has more to look at than the last. With a window and an anchor, every token looks at the same small number of places, no matter how long the text gets.

Then the total grows in a straight line. Twice the text, twice the work, which is what most people expected from the start.`,
        lines('Everything:1 4 9 16 25 36|Window and anchor:1 2 3 4 5 6', 'Length', 'Work'),
      ),
    ],
    [
      page(
        'Why the first token gets so much attention',
        `Researchers noticed something strange when they removed the beginning of a text. The models fell apart, even when nothing important had been there.

It turned out that heads with nothing to do tend to rest their attention on the first token. The shares have to add up to 100%, and they have to go *somewhere*. Take away that resting place and the surplus lands on words that don't deserve it. So keep the first token, even if it says nothing.`,
        arcs('BEGIN|and|then|she|left', 4, [0]),
      ),
    ],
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
        compare(
          'What people imagine=Expert 1 knows chemistry. Expert 2 writes poetry. Expert 3 does your taxes.',
          'What is usually found=Expert 1 likes commas. Expert 2 sees many verbs in the past tense. Expert 3 is hard to describe.',
        ),
      ),
      page(
        'Each token gets its own route',
        `The router doesn't decide once for the whole question. It decides again for every token, in every layer of this kind.

So a single sentence spreads out over many experts, and the next word may take a completely different path from the last one. With 30 layers and 2 experts out of 8 in each, there are more possible routes than there are atoms in your body.`,
        story(
          '"The"=Layer 1 sends it to experts 2 and 7.|"price"=The same layer picks 1 and 4.|"rose"=Now it is 4 and 6. Expert 4 has seen two of these words.|Next layer=New router, new experts, new choice for every word.',
        ),
      ),
    ],
    [
      page(
        'Reading the label',
        `Models like this come with two numbers, and people mix them up all the time. One is the *total* number of weights. The other is how many are *active* for each token.

The total tells you how much memory you need. The active number tells you roughly how fast it runs. An advertisement will mention whichever sounds better.`,
        choose('total|active', [
          'A model with 400 billion {} weights needs around **200 GB**, even at 4 bits each.',
          'With 17 billion {} weights, it runs about as fast as an ordinary **17 billion** model.',
        ]),
      ),
    ],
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
    [
      page(
        'What about the ones left over?',
        `If a token finds its expert full, there are several ways to handle it. You can send it to the second choice. You can let it skip the layer, since the residual road carries it through unchanged. Or you can give each expert a few spare seats.

Skipping sounds brutal, but it's only one layer of many. A few skipped tokens hardly show. If a lot of them are skipped, you'll see it in the quality.`,
        dial(
          'Spare seats, in %',
          '0|*25|100',
          (n) =>
            `With {}% spare seats, each expert has room for **${125 * (1 + n / 100)}** tokens in place of 125. ${n === 0 ? 'Any imbalance means skipped tokens.' : n === 25 ? 'Small bumps are absorbed.' : 'Almost nothing is skipped, and half of the seats stay empty.'}`,
        ),
      ),
      page(
        'One busy chip, seven idle ones',
        `Why is this such a problem? Because nobody can move on alone. The layer is finished only when its slowest expert is finished, and all the others wait.

If one expert gets half of all tokens, the layer takes about as long as if you had only two experts. You've paid for eight chips and you're getting the speed of two.`,
        lengths(
          'Even load:125|One gets half:500',
          'tokens',
          'What the busiest of eight experts has to process out of 1,000 tokens.',
        ),
      ),
    ],
    [
      page(
        'Fairness as part of the lesson',
        `Training can include a small penalty for uneven loads. It nudges the router to spread tokens around, which also gives every expert a chance to become good at something.

Too strong a penalty and tokens are sent to the wrong expert just to keep the numbers even. As with most knobs in this field, somewhere in the middle works best, and you find it by trying.`,
        tiles(
          'No penalty=Two experts do everything, and the rest never learn.|In the middle=Every expert gets enough work to become good at something.|Too strong=Tokens go to the wrong expert, just to keep the numbers even.',
        ),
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
        dial(
          'Draft tokens accepted, on average',
          '0|1|*3|5',
          (n) =>
            `With {} accepted, every pass of the big model produces **${n + 1}** ${n ? 'tokens' : 'token'}. ${n ? 'That can be close to **' + (n + 1) + '×** faster, less the time for drafting.' : 'You did the drafting for nothing.'}`,
        ),
      ),
      page(
        'Where do good drafts come from?',
        `The writer of the draft doesn't have to be a model. Some systems simply look back in the prompt for the last place where the current words appeared, and copy what came next.

That works wonders when you ask for small changes to a long document. Most of the answer is already in the prompt, word for word, and copying it costs nothing.`,
        tiles(
          'A small model=Good guesses for ordinary text. Needs its own memory.|Copying from the prompt=Free. Excellent for edits and code, useless for new ideas.|Extra heads=The big model guesses a few tokens ahead by itself. It needs some extra training.',
        ),
      ),
    ],
    [
      page(
        'How long should a draft be?',
        `A longer draft can save more, and it can waste more. If the small model is right 80% of the time, then a draft of 4 survives in full in about 4 cases out of 10. A draft of 12 does so about once in 15.

So the best length depends on how predictable the text is. Clever systems adjust it as they go: longer after a success, shorter after a failure.`,
        lines('Speedup:1 1.6 2.1 2.4 2.5 2.45 2.3', 'Draft length', 'Times faster'),
      ),
    ],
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
        story(
          'Start=100 seconds. Everything is plain.|Tiled attention=60 seconds. The answers are identical.|4-bit weights=35 seconds. Check the quality before you go on.|Checked drafts=15 seconds. The answers match the step before.',
        ),
      ),
      page(
        'Measure first, then choose',
        `Guessing at the bottleneck is popular and mostly wrong. Ten minutes of measuring will tell you whether your system waits for the first token, for the stream, or for free memory.

Each of those has its own shelf of tools. Take one from the wrong shelf and you'll do a week of careful work, and nobody will notice any difference.`,
        python(
          `prompt = 8000  # tokens, try 100
reply = 200

reading = prompt * 1.0  # milliseconds
writing = reply * 5.0
print("reading:", reading, "writing:", writing)
# Speed up the larger one. The other barely matters.
print("look at:", "the prompt" if reading > writing else "the stream")`,
          'The prompt is short now: set it to `100`.',
          'prompt = 8000 ~> prompt = 100',
          'look at: the stream',
        ),
      ),
    ],
    [
      page(
        'What you give away',
        `Every tool in the second family asks for something in return. A short window forgets the middle. Rounded weights blur fine distinctions. Fewer notebooks make the heads share.

None of that is a reason to avoid them. It's a reason to write the price down next to the benefit, so that six months later somebody still knows why the model misses the footnotes.`,
        balance('Speed and memory', 'What the model can see', 0),
      ),
    ],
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
