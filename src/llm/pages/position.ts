import { python } from '../../run/model.ts'
import { fmt, heat, nums, plane, ribbon, rotate, swap, tune } from '../model.ts'
import { place, sketch, sort, spot } from '../../play/model.ts'
import {
  arcs,
  chips,
  choose,
  compare,
  dial,
  formula,
  labels,
  lines,
  machine,
  page,
  ruler,
  sim,
  steps,
  story,
  talk,
  teach,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

const letters = 'A|B|C|D|E'
const turn = (deg: number, r = 1) => rotate(r, 0, (deg * Math.PI) / 180)

export const position = [
  teach(
    [
      page(
        'Order is half the meaning',
        `*Dogs chase cats* and *cats chase dogs* use the same three words. One describes an ordinary afternoon. The other would make the news.

You read them in order without a second thought. A network that simply adds its word vectors together can't do that, because 1 + 2 + 3 and 3 + 2 + 1 come to the same total.`,
        chips('dogs|chase|cats'),
      ),
      page(
        'A bag of words',
        `Adding up the words and ignoring their order is known as a [[bag of words]]. Picture tipping a sentence into a bag and shaking it. You can still tell what it is about, which is enough for sorting email into folders.

It is hopeless for working out who did what to whom. A language model needs to know where each word stood.`,
        swap('dogs chase cats|cats chase dogs|chase cats dogs', 0, (i) => {
          const w = ['dogs chase cats', 'cats chase dogs', 'chase cats dogs'][i].split(' ')
          return ribbon('dogs = 1, chase = 2, cats = 3', w, 'Total 6, whatever the order')
        }),
      ),
    ],
    [
      page(
        'Attention has the same blind spot',
        `This matters more than it may seem. The attention step you will meet in the next unit compares every word with every other word, and those comparisons don't include *where* a word is. Shuffle the earlier words and each one gets the same score as before.

So position has to be added on purpose. This unit covers the main ways of doing it.`,
        python(
          `positions = False  # try True
match = {"dog": 6, "bit": 1, "man": 4}  # with "the", as question

def score(text, word):
    place = text.split().index(word)
    # Without a place, only the word itself counts.
    return match[word] + (place if positions else 0)

print("score for dog:", score("dog bit the man", "dog"),
      "and", score("man bit the dog", "dog"))`,
          'Give each word its place: set `positions` to `True`.',
          'positions = False ~> positions = True',
          'score for dog: 6 and 9',
        ),
      ),
      page(
        'Where a bag is good enough',
        `Don't throw the bag away just yet. A filter that sorts mail into *invoices* and *newsletters* barely needs word order. The words themselves give it away.

Bags are also tiny and quick, and it's easy to see why they chose what they chose. A good habit is to try the simple method first. If it already gets 97 out of 100 right, you know how much a language model has to add to be worth it.`,
        waffle('Sorted correctly:97|Wrong pile:3'),
      ),
    ],
    [
      page(
        'What we want from a position',
        `Before looking at solutions, write the wish list. Each place in the text should look different from the others. Places close together should look similar. And it would be nice if text longer than anything seen in training didn't break it.

The three methods in this unit each do well on some of these and less well on others. Keep the list in mind as you meet them.`,
        tiles(
          'Different=Position 3 and position 7 must not look the same.|Smooth=Position 3 should resemble position 4 more than position 90.|Open-ended=Position 10,000 should still mean something.',
        ),
      ),
    ],
    [
      'A sum throws order away, so sentences with the same words become identical.',
      'Two sentences can share an average and still mean opposite things.',
    ],
    sort(
      'A model only adds up its word vectors. Can it tell the two sentences in each pair apart?',
      'Looks identical|Can tell apart',
      'dogs chase cats / cats chase dogs>0|only I love you / I love only you>0|dogs chase cats / dogs chase birds>1|not bad / bad>1',
      'Check whether both sentences use exactly the same words.',
      'If the words match, the sums match, however different the meaning. A sum only changes when a word is added, removed or swapped for a different one.',
    ),
  ),
  teach(
    [
      page(
        'Give each seat a number tag',
        `The most direct fix is a second table. The first table has a row for each token. This one has a row for each *position*: a vector for "first", another for "second", and so on.

Add the two rows together. Now *cat* in third place starts from a different point than *cat* in seventh place.`,
        formula('[1, 1]:the token “cat”|+|[3, 1]:position 3|=|[4, 2]:cat, in place 3'),
      ),
      page(
        'Adding, not attaching',
        `It may bother you that the two vectors are added, since the sum seems to blur them. With only two numbers it would. With hundreds of coordinates, there is enough room for the network to learn to keep the two signals mostly apart.

Adding has a practical bonus as well. The vector stays the same width, so nothing later in the network has to change.`,
        tune('Position', 4, 0, (x) => {
          const at = [
            [0, 0],
            [0, 1],
            [1, 0],
            [3, 1],
            [2, 2],
          ][x]
          return plane(
            'cat|cat at position ' + x,
            [
              [1, 1],
              [1 + at[0], 1 + at[1]],
            ],
            'Position ' + x + ' adds [' + at.join(', ') + ']',
          )
        }),
      ),
    ],
    [
      page(
        'Where the table ends',
        `A learned position table has a last row. Train with 1,024 positions and there is no row for number 1,025. You could add one, but it would hold random numbers, because training never touched it.

That limit is a good reason to look for something smoother: a rule that gives *any* position a sensible vector, including positions the model has rarely seen.`,
        ribbon('Rows in the table', '1022|1023|1024|?', 'Nothing was learned past the end', [3]),
        story(
          'Position 1,022=Seen in many training texts. The row is well tuned.|Position 1,024=The last row. Few texts were this long, so it got less practice.|Position 1,025=There is no row. The program stops with an error, or uses random numbers.',
        ),
      ),
      page(
        'Tags that turn out similar',
        `Nothing tells the table that seat 5 is next to seat 6. Each row starts out random and is trained on its own.

Look at a trained one, though, and neighbors resemble each other. Texts can start with an extra word or lose one, so the job of seat 5 and the job of seat 6 are nearly the same. The table discovered the order of the seats from the text alone.`,
        heat(
          '5|6|50',
          '5|6|50',
          [
            [1, 0.9, 0.1],
            [0.9, 1, 0.1],
            [0.1, 0.1, 1],
          ],
          'How alike the rows are. Example values.',
        ),
      ),
    ],
    [],
    [
      'Adding a position vector changes where a token starts, but not how many numbers describe it.',
      'Each position shifts the same token to a different place.',
    ],
  ),
  teach(
    [
      page(
        'One hand is not enough',
        `Look at a clock with only a second hand. It tells you the time within a minute, then starts over. At any moment you can't say whether one minute has passed, or ten.

Add a minute hand and an hour hand and the confusion clears up. Slow hands say roughly where you are, and fast hands fill in the detail.`,
        versus(
          'Fast hand: Changes at every step; Repeats soon; Good for close neighbors',
          'Slow hand: Barely moves; Takes ages to repeat; Good for long distances',
        ),
      ),
      page(
        'Positions as clock hands',
        `The original transformer used this trick. Each position gets a set of hands turning at different speeds, written as pairs of sines and cosines. Such vectors are called [[sinusoidal positions|sinusoidal position]].

Step along and watch two hands. The fast one makes a quarter turn each time, the slow one half as much. Look at where each has got to by step 4.`,
        tune('Position', 8, 0, (x) =>
          plane(
            'Fast|Slow',
            [turn(90 * x), turn(45 * x, 0.8)],
            'Fast ' + ((90 * x) % 360) + '° · slow ' + ((45 * x) % 360) + '°',
          ),
        ),
      ),
    ],
    [
      page(
        'A rule never runs out',
        `Because the hands follow a formula, position 5,000 is as easy to compute as position 5. No table, no last row.

There is a catch. Being able to *compute* a vector does not mean that the model has learned what to do with it. A model trained on short texts can still lose its way in long ones, even though its position vectors look perfectly fine.`,
        dial(
          'Position',
          [0, 12, 5],
          (n) =>
            `At position {}, the fast hand points at **${(n * 90) % 360}°**, the slow one at **${(n * 45) % 360}°** and a very slow one at **${Math.round(n * 4.5)}°**.`,
        ),
      ),
      page(
        'Why speeds spread so widely',
        `The original recipe uses hands that range from a turn every six positions or so to one every sixty thousand. Each hand is slower than the last by the same factor.

The fast hands separate neighbors: word 12 from word 13. The slow ones separate the beginning of a long document from its end. With only fast hands, position 12 and position 1,212 could look alike. With only slow ones, 12 and 13 would.`,
        ruler('6:Fast hand|600:Middle|60000:Slow hand', 'positions', true),
      ),
    ],
    [
      page(
        'Three questions to ask a method',
        `Position tables and clock hands both do the job, and both end up *added* to the word. That leaves a question open. Is adding the best thing to do with a position?

The next lesson says no, or at least not always. It keeps the clock hands and changes what they are for: they stop being numbers you add and become an angle you turn by.`,
        versus('Table: Learned; Has a last row', 'Clock hands: Computed; Never runs out'),
      ),
    ],
    [
      'A single fast hand gives the same reading again and again, so it cannot tell far-apart positions apart.',
      'Two positions that match on one hand usually differ on another.',
    ],
    spot(
      'A hand makes a full turn every four positions. Which of these positions look the same as position 1 on that hand?',
      '2|3|4|5|6|7|8|9',
      '37',
      4,
      'Start at 1 and keep adding a full turn.',
      'Positions 5 and 9 are one and two full turns after position 1, so this hand can’t separate them. A slower hand could.',
    ),
  ),
  teach(
    [
      page(
        'Turn it instead of moving it',
        `So far, position has been something you *add*. A newer idea is to use it as a *turn*. Take the vector for a word and rotate it by an angle that depends on where the word stands: a little for position 1, twice as much for position 2.

This is called [[RoPE]], short for rotary position embedding, and many current models use it.`,
        plane(
          'Position 0|Position 1|Position 2',
          [turn(0), turn(40), turn(80)],
          'The same vector, turned a bit further each time',
        ),
      ),
      page(
        'What a turn leaves alone',
        `Spin a pencil on a table and it stays as long as it was. Rotating a vector is no different: its direction changes and its length does not.

What does change is how well it lines up with others. Slide the turn and watch the match score against a fixed vector. Facing the same way it is 1, at a right angle it is 0, and facing backward it is −1.`,
        tune('Turn (× 30°)', 12, 0, (x) =>
          plane(
            'Fixed|Turned',
            [turn(0), turn(30 * x)],
            'Match ' + fmt(Math.cos((30 * x * Math.PI) / 180)) + ' · length still 1',
          ),
        ),
      ),
    ],
    [
      page(
        'Why length is worth protecting',
        `Recall that a dot product rises when a vector gets longer. If position changed the lengths, then words late in a text could score higher just for being late.

Turning avoids that. The strength of a word's signal stays exactly as the model set it, and position only affects the angle. In practice, the numbers in a vector are paired up, and each pair turns at its own speed, like the clock hands you just saw.`,
        choose('add|turn', [
          'If you {} the position, the vector gets longer or shorter as a side effect, and so do its scores.',
          'If you {} by the position, the length stays put. Only the direction says where the word stood.',
        ]),
      ),
      page(
        'Many small clocks in one vector',
        `A real vector has far more than two numbers. RoPE splits it into pairs, and every pair becomes a little dial of its own.

The first pairs spin quickly, so they notice whether two words are one or two places apart. The last pairs barely move, so they notice whether two words are in the same chapter. The comparison adds up the votes from all of them.`,
        labels(
          'grid',
          'Pair 1=A large turn for every word. It tells neighbors apart.|Pair 2=A smaller turn. Good for distances within a sentence.|Pair 16=Slower again. It follows paragraphs.|Pair 32=Almost still. It only changes over thousands of words.',
        ),
      ),
    ],
    [
      page(
        'Only queries and keys turn',
        `RoPE doesn't rotate everything. It turns the queries and the keys, the two vectors that decide *where to look*. The values, which hold the actual content, are left alone.

It's a neat division of labor. Position helps to choose what to read, and it leaves no mark on what you take away from it.`,
        machine('Query|Key', 'Turn by position', 'Score'),
      ),
    ],
    [
      'Rotation changes how well two vectors line up while leaving their lengths alone.',
      'A half turn flips the match from its best to its worst without stretching anything.',
    ],
    sketch(
      'Two arrows start out facing the same way. One makes a full turn. Sketch their match score along the way.',
      '0°|90°|180°|270°|360°',
      '95059',
      ['Angle turned', 'Match score'],
      'Best when they face the same way, worst when they face opposite ways.',
      'The score falls from 1 to 0 to −1, then climbs back. That smooth wave is a cosine.',
      1,
    ),
  ),
  teach(
    [
      page(
        'What matters is the gap',
        `"The word two places back" is a more useful idea than "word number 4,017". Grammar works on gaps. An adjective sits just before its noun, whether that happens on page one or page ninety.

RoPE has this built in. If both words move ten places later, both turn by the same extra angle, and the angle *between* them does not change.`,
        ribbon(
          'Two places apart, wherever they are',
          'red|→|car|…|red|→|car',
          'Same gap, same relationship',
          [0, 4],
        ),
      ),
      page(
        'Turn both together',
        `Move the slider to push both words further into the text. The arrows swing around the circle, but always side by side, 60° apart. Their match stays at 0.5 throughout.

That is why RoPE is described as giving [[relative position]]. The model turns each word by its *absolute* place, yet the comparison only ever sees the difference.`,
        tune('Push both along by', 6, 0, (x) =>
          plane(
            'Query|Key',
            [turn(60 + 30 * x), turn(30 * x)],
            'Positions ' + (2 + x) + ' and ' + x + ' · match 0.5',
          ),
        ),
      ),
    ],
    [
      page(
        'Not a complete escape',
        `This does not make a model indifferent to position. It still learns from texts of certain lengths, and gaps far larger than any it trained on can confuse it.

People stretch models to longer texts by slowing the rotation down, so that new positions land on familiar angles, and then training a little more. You will see long contexts again in unit 13.`,
        lines(
          'Trained range:1 1 1 1 1|Beyond it:1 0.95 0.8 0.55 0.3',
          'Gap between words',
          'Reliability',
        ),
      ),
      page(
        'Test it on your own text',
        `Copy a paragraph, put ten blank lines in front of it, and ask a model the same question about it. With relative positions, very little should change. Every word moved by the same amount, so every gap is what it was.

Now move only one of the two words. The gap grows, and that's a real change. This kind of quick test tells you more about a model than its list of features.`,
        sim(
          'vectors',
          { mode: 'turn' },
          'The words stand at 2 and 5, which is 60 degrees apart. Move the blue one to 9 and get the same angle back.',
          'angle=60 place=9',
        ),
      ),
    ],
    [
      page(
        'Slow the clocks, read further',
        `Here's the trick for stretching a model to longer text. Suppose it trained on 4,000 positions and you want 16,000. Turn every hand four times more slowly, and position 16,000 lands on an angle that the model already knows.

The price is that neighbors are now closer together on the dial, so fine detail gets blurry. A little extra training usually brings most of it back.`,
        dial(
          'Slow down by',
          '1|2|*4|8',
          (n) =>
            `With {}× slower hands, position ${(4000 * n).toLocaleString('en-US')} points where position 4,000 used to. Neighbors sit **${fmt(100 / n)}%** as far apart.`,
        ),
      ),
    ],
    [
      'Under rotation, the match between two words depends on the distance between them, not on where they are.',
      'Moving both words by the same amount turns both arrows equally, so their score survives.',
    ],
    place(
      'With RoPE, a word at position 5 scores 0.5 against the same word at position 2. Now the first word moves to position 105. Where must the other be to score 0.5 the same way?',
      [95, 105, 102],
      '',
      'Keep the gap the same.',
      'The gap was 3, so 105 − 3 = 102. A hundred extra positions turned both arrows by the same amount.',
    ),
  ),
  teach(
    [
      page(
        'Cover the answers',
        `Think of a quiz sheet with the answers printed on the right-hand side. You would cover them with your hand and slide it along as you go.

A [[causal mask]] is that hand. In training, the entire sentence is in front of the model, so each position must be kept from seeing what comes after it.`,
        ribbon('Working on “jumps”', 'A|fox|jumps|▒▒|▒▒', 'Everything to the right is covered', [2]),
      ),
      page(
        'Read the grid by rows',
        `The mask is usually drawn as a grid. Choose a row to say who is looking, then read across to see what it may look at. A 1 means yes and × means covered.

Look at the diagonal. A position may see itself, because its own word is part of the question. The staircase shape is the whole rule: the present and the past, never the future.`,
        heat(
          'A|B|C|D',
          'A|B|C|D',
          nums(4).map((i) => nums(4).map((j) => (j > i ? null : 1))),
          'Row C can read A, B and C',
        ),
      ),
    ],
    [
      page(
        'What a leak looks like',
        `Here, *sat* asks its question, and one of the words after it gets a share as well. That's a leak. Training looks wonderful with one of these. The loss drops faster than anyone expected, because the model has learned to copy the answer.

Then you ask it to write, there is no future to copy from, and it produces nonsense. Results that seem too good are the classic sign of a leak, and the mask is the first place to check.`,
        sim(
          'attend',
          {
            words: 'the cat sat on the mat',
            keys: [
              [0.4, -0.6],
              [2.4, 1.6],
              [-1.6, 1.8],
              [-1.4, -1.2],
              [0.8, -1.4],
              [2.8, 0.4],
            ],
            at: 2,
            query: [2, 0.6],
            mask: false,
          },
          'Stop the leak, so that *mat* gets nothing at all.',
          'last=0',
        ),
      ),
      page(
        'Not every model covers its eyes',
        `Hiding the future is a choice, and it's the right one if you want to write. If the job is to *understand* a finished text, such as deciding whether a review is positive, you may as well read the whole thing.

Models of that kind drop the mask and look both ways. They are good at judging and poor at writing, because they've never practiced with the future hidden.`,
        compare(
          'Masked=Each word sees only what came before it. The model can write.',
          "Open=Each word sees the whole sentence. The model understands well, and it can't write one word at a time.",
          heat(
            'A|B|C',
            'A|B|C',
            [
              [1, null, null],
              [1, 1, null],
              [1, 1, 1],
            ],
            'A cross means hidden.',
          ),
          heat(
            'A|B|C',
            'A|B|C',
            [
              [1, 1, 1],
              [1, 1, 1],
              [1, 1, 1],
            ],
            'Nothing is hidden.',
          ),
        ),
      ),
    ],
    [],
    [
      'Row by row, a causal mask allows the past and the present and blocks everything later.',
      'Leaving even one future column open would hand the model its answer.',
    ],
    spot(
      'Rows look, columns are looked at. Tap every cell a causal mask must block.',
      'A → A|A → B|A → C|B → A|B → B|B → C|C → A|C → B|C → C',
      '125',
      3,
      'Which pairs have an arrow pointing to a later letter?',
      'A may not see B or C, and B may not see C. Everything else is the past or the position itself.',
    ),
  ),
  teach(
    [
      page(
        'Reading through a slot',
        `Looking back at everything gets expensive in a long text. One way to save effort is to give each word a short view: itself and a few words before it. As you move along the text, the view slides with you.

This is a [[sliding window]]. The work for each word stops growing, however long the document gets.`,
        ribbon('E looks through a window of three', letters, 'A and B are out of view', [2, 3, 4]),
      ),
      page(
        'Set the width',
        `Widen the window and more of the grid fills in. Narrow it and only a thin diagonal band is left. With a width of 3, a text of 1,000 words needs about 3,000 comparisons. Looking back at everything would take about 500,000.

The saving is plain. The cost is that some words are simply out of sight.`,
        tune(
          'Window',
          5,
          1,
          (w) =>
            heat(
              letters,
              letters,
              nums(5).map((i) => nums(5).map((j) => (j > i || j <= i - w ? null : 1))),
              'Each row reads ' + w + (w === 1 ? ' position' : ' positions') + ' at most',
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'The price of a narrow slot',
        `Imagine reading a mystery novel through a slot three words wide. You'd follow each sentence and forget the butler by page two.

A short window is fine for grammar, where most clues are close by. It's a poor fit for a name that was introduced ten pages ago. So designers rarely use short windows everywhere, and mix them with a few layers that can see the whole text.`,
        dial(
          'Words in the text',
          '100|*1000|10000',
          (n) =>
            `For a text of {} words, a window of 3 needs about **${(3 * n).toLocaleString('en-US')}** comparisons. Looking back at everything needs about **${((n * n) / 2).toLocaleString('en-US')}**.`,
        ),
      ),
    ],
    [
      page(
        'Out of sight, not out of reach',
        `If E can only see back to C, is A lost? Not entirely. C could see A in the layer below, and its vector may have picked up something about A along the way. When E reads C, some of that comes with it.

The next lesson follows this idea, because it decides how many layers a clue needs to travel.`,
        arcs('A|B|C|D|E', 4, [2, 3]),
      ),
    ],
    [
      'A window counts the current position too, so a width of three reaches back two places.',
      'A window has to be wide enough to include a word before that word can be read directly.',
    ],
  ),
  teach(
    [
      page(
        'Pass it down the line',
        `In the game of telephone, nobody hears the whole room. Each person whispers to the next, and the message still gets across.

Layers with short windows work like this. In the first layer, a word gathers from its near neighbors. In the second, it gathers from neighbors who have already gathered from *theirs*. The reach grows with every layer.`,
        talk('G: I heard about E and F.|I: And I heard about G, so I know a bit about E too.'),
      ),
      page(
        'Reach adds up',
        `Each layer moves information back by at most the window width minus one. With a width of 3, that is 2 places a layer. Three layers reach 6 places and ten reach 20.

Drag the slider and count how many layers it takes before I can hear anything at all from A.`,
        tune('Layers', 5, 0, (l) => {
          const w = 'A|B|C|D|E|F|G|H|I'.split('|')
          return ribbon(
            'What I can hear about',
            w,
            l ? 'Up to ' + Math.min(8, 2 * l) + ' places back' : 'Only itself',
            nums(9).filter((i) => i >= 8 - 2 * l),
          )
        }),
      ),
    ],
    [
      page(
        'Possible is not the same as clear',
        `Telephone has a well-known flaw, of course. By the time the message reaches the end of the line, it can be about something else entirely.

The same goes for layers. The sums tell you that a clue *could* arrive, not that it will arrive in good shape. At each step it competes for space with everything else. That is why many designs mix in some layers that can look all the way back.`,
        story(
          'Layer 1=C picks up a trace of A.|Layer 2=E reads C, and gets some of that trace along with everything else.|Layer 3=G reads E. A is now a trace of a trace.|Layer 4=I hears about A at last, faintly.',
        ),
      ),
    ],
    [
      page(
        'Where position leaves us',
        `Words carry a vector, and now they carry a place as well. You have seen three ways to supply it: a table of positions, a set of clock hands, and a turn. You have also seen two limits on looking: never ahead, and sometimes not too far back.

One question is left. Out of everything a word is *allowed* to see, how does it decide what is worth looking at?`,
        steps('Give each word a place|Hide the future|Perhaps limit how far back|Decide what matters'),
      ),
    ],
    [
      'Stacked layers extend the reach by a fixed amount each time.',
      'A clue needs enough layers to cover the distance, one hop at a time.',
    ],
    place(
      'Every layer has a window of 5, counting the word itself. How far back can information travel through 3 layers?',
      [0, 20, 12],
      ' places',
      'One layer reaches back by the width minus one.',
      'Each layer moves information back by 4 places, and three of them cover 12. Using 5 per layer would count the word itself as a step.',
    ),
  ),
]
