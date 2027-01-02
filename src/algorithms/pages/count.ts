import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  lesson,
  note,
  page,
  parts,
  race,
  story,
  table,
  talk,
  tiles,
  trio,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, curve, row, shape, tree, web } from '../../structures/draw.ts'
import { big, lasts } from '../kit.ts'

const say = (n: number) => n.toLocaleString('en-US')
// People in a circle who have all greeted each other
const crowd = (n: number) => {
  const names = ['Vesna', 'Timo', 'Ines', 'Oskar', 'Pia'].slice(0, n),
    at = ['5:0', '10:4', '8:10', '2:10', '0:4']
  const ways = names.flatMap((a, i) =>
    names.slice(0, i).map((b) => `${b}-${a}${i === n - 1 ? '*' : ''}`),
  )
  return web(
    names.map((a, i) => `${a}:${at[i]}${i === n - 1 ? '*' : ''}`).join(' '),
    ways.join(' '),
    '',
    210,
  )
}
// n, n/2, n/4 … 1
const halves = (n: number) => {
  const all = [n]
  while (n > 1) all.push((n = Math.floor(n / 2)))
  return all
}

export default {
  2991: lesson(
    [
      page(
        'The phone says 24',
        `Timo has written two tricks that find the highest card, and wants to know which one is quicker. So Timo takes out a phone and stops the time: 24 milliseconds. Once more, to be sure: 31. And again: 26.

“Which one is it now?” The program hasn’t changed, and the cards haven’t, either. Everything around them has.`,
        shape(
          bars('run_1:24 run_2:31* run_3:26 run_4:25 run_5:38*', undefined, 42),
          'One program, one deck, five times in milliseconds',
        ),
      ),
      page(
        'What the clock really measures',
        `A computer does a hundred things at the same time, and your program only gets its share. Change one thing, and watch what happens to the number.`,
        choose('nothing|the laptop|the open programs|the language', [
          'Change {}, and it’s still a different time. Somewhere, the laptop has checked the mail.',
          'Change {}, and the time can be a quarter or four times as long.',
          'Change {}, and your program has to wait more often until it’s its turn.',
          'Change {}, and the same idea may run 50 times faster in C than in Python.',
        ]),
      ),
    ],
    [
      page(
        'Count something else',
        `There’s one thing that stays the same in every run: how often each line is carried out. That’s a property of the *algorithm*, and not of the laptop.

So we count steps. One step is anything small that takes about the same time, however large the deck is.`,
        labels(
          'stack',
          ':check: Is one step=Look at one card. Compare two numbers. Add, move, or remember something.|:x: Isn’t one step=Sort the deck. Look for a name in a list. Copy everything. There are loops hiding inside.|:eye: In the editor=Each line counts as one step, and you’ll see the count next to it.',
        ),
      ),
    ],
    [
      page(
        'Count along once',
        `Four lines, five cards. With a finger on the paper, you’d get the same result as the editor. Each number on the right says how often a line ran.`,
        walk(
          'The first line=It runs once. It doesn’t care how many cards there are.|The loop=One turn for each card, so five times.|The comparison=Also five times, because it’s inside the loop.|The swap=Only when a better card shows up. With 41, 17, 63, 28, 88, that’s two times.',
          (i) =>
            code(
              `best = cards[0]       # ${i >= 0 ? '1' : ''}
for card in cards:    # ${i >= 1 ? '5' : ''}
    if card > best:   # ${i >= 2 ? '5' : ''}
        best = card   # ${i >= 3 ? '2, so 13 steps' : ''}`,
              [i],
            ),
        ),
      ),
      page(
        'Two numbers, two questions',
        `Is the clock useless, then? Not at all. When a program is finished and too slow, you’ll want real milliseconds, on the real machine.

But if you’re choosing between two *ideas*, count first. You’ll know the answer before anything has been written.`,
        compare(
          ':clock: The clock=“Is this good enough for tonight, on this laptop?”',
          ':list: The steps=“Which idea is better, here and everywhere, also with ten times the cards?”',
          note('Same program', 'Monday: 24 ms|Tuesday: 38 ms'),
          note('Same program ', 'Monday: 13 steps|Tuesday: 13 steps'),
        ),
      ),
    ],
  ),
  2992: lesson(
    [
      page(
        'Candles first',
        `Before each card trick, Ines unfolds the cloth, lights eight candles, and turns up the music. That takes the same time whether there are five cards or five hundred.

Then it’s one card after the other. So there are two kinds of work in a trick: what happens *once*, and what happens for *every card*.`,
        shape(
          bars('5_cards:210 50_cards:300 500_cards:1200*', 200, 1250),
          'Below the line are the 200 steps for the candles',
        ),
      ),
      page(
        'The candles disappear',
        `The preparation costs 200 steps, and each card costs 2. How much of the whole evening is preparation? It depends on the deck.`,
        dial(
          'Cards',
          '5|50|*500|5000|1000000',
          (n) =>
            `With {} cards, **${(20000 / (200 + 2 * n)).toFixed(n > 99999 ? 2 : 0)}%** of all steps go into the preparation. ${
              n < 100
                ? 'With such a small deck, it’s most of the work.'
                : n < 1000
                  ? 'It’s still there, but it isn’t the main thing anymore.'
                  : 'You could forget it, and nobody would notice.'
            }`,
          (n) => columns(`Preparation:200|Cards:${2 * n}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'The largest part wins',
        `Say a trick takes 3n² + 200n + 5,000 steps for *n* cards. That looks like three things to worry about. Put in a few numbers, and only one is left.

With a large deck, the part that grows fastest is nearly everything. So you keep n², and drop the rest.`,
        table(
          'Cards|3n²|200n|5,000|Share of n²\n10|300|2,000|5,000|4%\n100|30,000|20,000|5,000|55%\n1,000|3 million|200,000|5,000|94%\n100,000|30 billion|20 million|5,000|99.9%',
        ),
      ),
    ],
    [
      page(
        'Even the number in front goes',
        `And what about the 3 in front of the n²? It’s dropped as well. A laptop that’s three times as fast makes up for it, but no laptop makes up for the square.`,
        walk(
          'n² against 5n=Up to five cards, the square is ahead. That’s a tiny head start.|n² against 50n=Make the other one ten times as slow. The square is ahead up to 50 cards now, and then it’s over.|n² against 500n=Ten times slower again. All it buys is a later crossing, at 500 cards.',
          (i) => {
            const k = [5, 50, 500][i]
            return shape(
              curve({ 'n²': (n) => n * n, [k + 'n']: (n) => k * n }, [0, k * 1.6], 'cards', 'steps', {
                at: k,
                high: 190,
              }),
            )
          },
        ),
      ),
      page(
        'Don’t throw it away too early',
        `All of this is true for *large* decks. If you know that there will never be more than 20 cards, the candles matter and the square doesn’t.

Good sorting programs make use of that. They switch to a simpler algorithm as soon as a piece has fewer than about 20 or 30 cards.`,
        cheat(
          'Reading a long formula',
          'Keep: The part that grows fastest|Drop: Everything else that’s added|Drop, too: The number in front|Be careful: With small decks, and when two ideas grow at the same speed',
        ),
      ),
    ],
  ),
  2993: lesson(
    [
      page(
        'Steep, steeper, hopeless',
        `If you only look at what’s growing fastest, all those formulas fall into a handful of families. Each of them has its own shape.

Flat, straight, slightly bent, or straight up to the ceiling: you can tell them apart from across the room.`,
        shape(
          curve(
            {
              'log n': (n) => Math.log2(Math.max(1, n)),
              n: (n) => n,
              'n log n': (n) => n * Math.log2(Math.max(1, n)),
              'n²': (n) => n * n,
            },
            [0, 40],
            'cards',
            'steps',
            { top: 260, high: 230 },
          ),
          'The same 40 cards, and four kinds of evenings',
        ),
      ),
      page(
        'The family album',
        `People write these families with a large O, as in “order”. You say “O of n”, and it means: *the steps grow at most like n*. That’s called [[big O]].`,
        parts(
          'stack',
          'O(1)=Always the same, such as taking the top card. The deck doesn’t matter.|O(log n)=Half of what’s left disappears each time. A million cards take 20 steps.|O(n)=One look at each card. You can’t find the highest one with less.|O(n log n)=Good sorting. A little more than one look each, and it feels almost the same.|O(n²)=Each card with each other card. It’s fine for a thousand, and painful for a million.|O(2ⁿ)=All groups of cards. Each new card doubles the work.',
        ),
      ),
    ],
    [
      page(
        'The same names as times',
        `With a hundred million steps per second, the families turn into something that you can feel. The interesting column is the last one.

Nothing in the first column takes long. That’s why slow programs pass every test with ten cards, and then meet their audience.`,
        table(
          'Family|10 cards|1,000 cards|1 million cards\nlog n|no time|no time|no time\nn|no time|no time|0.01 s\nn log n|no time|0.0001 s|0.2 s\nn²|no time|0.01 s|2.8 hours\n2ⁿ|0.00001 s|never|never',
        ),
      ),
    ],
    [
      page(
        'Four families on the track',
        `A hundred cards, and everybody starts at the same time. Each step takes equally long, so the one with the fewest steps wins.`,
        race(
          'log n:7|n:100|n log n:664|n²:10000',
          'steps',
          'The first three are close together compared with the last one. With a million cards, n² wouldn’t even have left the start.',
        ),
      ),
      page(
        'What the O keeps quiet about',
        `O says *at most*. “I’ll be there in at most a year” is also true if you’re there in ten minutes. So finding the highest card is O(n), and strictly speaking, it’s O(n²) as well.

If you want to say exactly how fast something grows, there’s another letter. In everyday life, most people write O and mean Θ.`,
        cheat(
          'Three letters',
          'O(n): Grows at most like n|Ω(n): Grows at least like n. You say “omega”|Θ(n): Both, so exactly like n. You say “theta”|None of them: Tells you milliseconds, or what happens with five cards',
        ),
      ),
    ],
  ),
  2994: lesson(
    [
      page(
        'Ask the program itself',
        `Somebody has left a program at the theater, without a note and without comments. Is it going to work on New Year’s Eve, with eight times as many cards?

You don’t have to read it. Give it 100 cards, then 200, then 400, and count the steps each time. The pattern is hard to miss.`,
        shape(
          [
            bars('100:10 200:20 400:40*', undefined, 170),
            bars('100:10 200:40 400:160*', undefined, 170),
          ],
          'Twice the cards: one program doubles, and the other one doesn’t stop there',
        ),
      ),
      page(
        'Read the factor',
        `Divide each number of steps by the one before it. This factor gives away the family, and the number in front doesn’t disturb it, because it cancels out.`,
        parts(
          'row',
          '× 1=Nearly nothing has happened. It’s O(1), or O(log n), where each doubling only adds a few steps.|× 2=Twice the cards, twice the steps: O(n). A little over 2, such as 2.2, is O(n log n).|× 4=Two times two, so O(n²).|× 8=Two times two times two, so O(n³). Three loops inside each other look like that.',
        ),
      ),
    ],
    [
      page(
        'Why four?',
        `Think of a tile floor. Make it twice as long, and you need twice the tiles. Make it twice as long *and* twice as wide, and you need four times as many.

A loop in a loop is a floor like that. One side is the outer loop, the other side is the inner one, and both have grown.`,
        shape(
          cells('■* ■* _ _/■* ■* _ _/_ _ _ _/_ _ _ _'),
          'Yellow: before. Everything: after doubling both sides',
        ),
      ),
    ],
    [
      page(
        'Look into the future',
        `With 1,000 cards, a program takes 2 seconds. Now there’ll be a *million*. If you know the family, you know how long to wait.`,
        choose(
          'n|n log n|n²|n³',
          [1000, 2000, 1e6, 1e9].map(
            (f, i) =>
              `With {}, that’s ${big(f)} times as long: **${lasts(2 * f)}**. ${
                [
                  'Time for a coffee.',
                  'Two coffees.',
                  'You’ll miss the show, and the next ten.',
                  'Nobody will remember the question.',
                ][i]
              }`,
          ),
        ),
      ),
      page(
        'When the factor lies',
        `One doubling proves nothing. At the beginning, the start-up work covers everything, and sometimes the laptop is just having a bad moment.

So double several times, and only believe a factor that stays.`,
        tiles(
          ':up: Go far enough=Double until the factor hardly changes anymore.|:equal: Keep the kind=Use the same kind of deck each time: mixed, sorted, or full of equal cards.|:clock: With a clock, repeat=Measure a few times, and take the shortest time. The others were disturbed.|:eye: Look at the memory, too=It grows in the same families, and it can end a program much earlier.',
        ),
      ),
    ],
  ),
  2995: lesson(
    [
      page(
        'Everybody greets everybody',
        `Five people are on stage before the show, and each one shakes hands with each other one. It takes a minute. At the premiere party, there are a hundred people, and it takes the whole evening.

Nothing about a handshake has become slower. There are just so many *pairs*.`,
        shape(crowd(5), 'Five people, ten handshakes. Yellow are the four that Pia adds'),
      ),
      page(
        'One after the other comes in',
        `How many handshakes are there? Don’t look at the finished picture. Let people come in one by one, and count what each of them adds.`,
        walk(
          'Vesna=Nobody else is here yet. 0 handshakes.|Timo=Greets one person. 1 in total.|Ines=Greets two. 1 + 2 = 3.|Oskar=Greets three. That makes 6.|Pia=Greets four. That makes 10. The next one would add five.',
          (i) => shape(crowd(i + 1)),
        ),
      ),
    ],
    [
      page(
        'The staircase',
        `The handshakes are a staircase: 0, 1, 2, 3, 4. Put a second staircase upside down on top of it, and you get a full rectangle, 5 long and 4 wide. Half of it is 10.

For *n* people, that’s n × (n − 1) / 2. So “each pair once” is half as much work as “everybody with everybody”. It’s still O(n²), because half a square grows like a square.`,
        shape(
          cells('■* _ _ _/■* ■* _ _/■* ■* ■* _/■* ■* ■* ■*', '', 'Timo Ines Oskar Pia'),
          'Half of a rectangle with 5 × 4 squares',
        ),
      ),
    ],
    [
      page(
        'How to read two loops',
        `Two loops in a program don’t always mean n². Look at where the second one is, and how often it turns.`,
        choose(
          'after the first one|inside, n times|inside, ten times|inside, and it halves',
          [
            'If the second loop comes {}, the steps are added: n + n. That’s O(n).',
            'If it’s {}, the steps are multiplied: n × n. That’s O(n²).',
            'If it’s {}, that’s 10 × n. The number in front goes, and O(n) is left.',
            'If it’s {}, each card costs log n steps. Together, that’s O(n log n).',
          ],
          (i) =>
            code(
              [
                `for a in cards:
    look(a)
for b in cards:
    look(b)`,
                `for a in cards:
    for b in cards:
        compare(a, b)`,
                `for a in cards:
    for turn in range(10):
        polish(a)`,
                `for a in cards:
    k = len(cards)
    while k > 1:
        k = k // 2`,
              ][i],
              [[2], [1], [1], [2]][i],
            ),
        ),
      ),
      page(
        'The hidden loop',
        `The most expensive loops are the ones that you can’t see. \`if card in cards\` looks like one step. But behind \`in\`, Python goes through the list from the front, card by card.

Inside another loop, that’s O(n²) in a single innocent line. With a set instead of a list, the same \`in\` takes one step on average.`,
        code(
          `for card in hand:
    if card in cards:   # a loop
        print(card)

known = set(cards)
for card in hand:
    if card in known:   # one step
        print(card)`,
          [1, 6],
          'Two lines that look the same, and a world between them',
        ),
      ),
    ],
  ),
  2996: lesson(
    [
      page(
        'Fold a sheet of paper',
        `Take a sheet of paper, and fold it in the middle. Again, and again. In practice, you’ll give up after about seven folds. On paper, so to speak, you can go on.

Doubling feels slow in the beginning. Then it gets away from you.`,
        story(
          '10 folds=As thick as a hand is wide: 4 inches.|20 folds=As high as a building with 30 floors: 344 feet.|30 folds=Out in space: 67 miles.|42 folds=273,000 miles. You’d be past the Moon.',
        ),
      ),
      page(
        'The same film, backward',
        `Now play that backward. If 42 folds get you to the Moon, 42 *cuts* get you from the Moon back to a sheet of paper. Cutting in half makes huge things small in no time.`,
        dial(
          'Cards',
          '16|1000|*1000000|8000000000',
          (n) =>
            `{} cards take **${halves(n).length - 1}** cuts until one is left. ${
              [
                'You can do that on your fingers.',
                'Ten is already too many.',
                'A thousand times as many cards, and ten cuts more.',
                'That’s one card for every person on Earth.',
              ][[16, 1000, 1000000, 8000000000].indexOf(n)]
            }`,
          (n) =>
            shape(
              row(
                halves(n)
                  .map((v, i, all) => big(v).replaceAll(' ', '_') + (i === all.length - 1 ? '*' : ''))
                  .join(' '),
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The logarithm in plain words',
        `How often can you halve it until 1 is left? This number has a name: it’s the [[logarithm]] of n, and people write log n.

You don’t have to calculate it. Remember one line, 2¹⁰ is about 1,000, and count the groups of zeros. A thousand is 10, a million is 20, a billion is 30.`,
        formula('1,024:cards|→|log:halve it until 1 is left|→|10:cuts'),
      ),
    ],
    [
      page(
        'Throw half away, or keep both?',
        `Halving appears in two kinds of algorithms, and they aren’t equally quick. It depends on what you do with the other half.`,
        flip(
          'You throw it away=There’s only one piece left to look at. Each round is one step, so it’s O(log n).',
          'You work on both=There are more and more small pieces. Each *level* goes through all the cards again, and there are log n levels. Together, O(n log n).',
          shape(tree('(8* (4* (2* 1* 1-) 2-) 4-)')),
          shape(tree('(8* (4* (2* 1* 1*) (2* 1* 1*)) (4* (2* 1* 1*) (2* 1* 1*)))')),
        ),
      ),
      page(
        'You know it already',
        `Once you’ve got an eye for it, log n turns up in places that have nothing to do with computers.`,
        tiles(
          ':letters: A dictionary=Open it in the middle. Before or after? A word among 100,000 takes 17 looks at most.|:crown: A tournament=Half of the teams go home after each round. 64 teams need 6 rounds.|:hash: Digits=A number with one more digit is ten times as large. So its length is a logarithm, too.|:scissors: Slices of cake=Each cut through a pile of slices doubles them. Sixteen guests need four cuts.',
        ),
      ),
    ],
  ),
  2997: lesson(
    [
      page(
        'Monday was so easy',
        `On Monday, somebody asks for the queen of hearts, and it’s right on top. One look! On Tuesday, it’s the very last card.

Same trick, same number of cards. “So how long does it take?” asks Timo. It’s a fair question, and there are three honest answers.`,
        shape([
          cards('Q♥* ? ? ? ? ? ? ?', '', { name: 'Monday: 1 look', from: false }),
          cards('4♣- 9♠- 2♦- 7♣- K♠- 3♥- 8♦- Q♥*', '', { name: 'Tuesday: 8 looks', from: false }),
        ]),
      ),
      page(
        'What do you promise?',
        `The same search, described in three ways. Which one you want depends on who’s asking, and on what happens if you’re late.`,
        choose(
          'the best case|the average|the worst case',
          [
            'Talk about {}, and it’s always one look. That’s advertising, and not a promise.',
            'Talk about {}, and it’s right over a whole season: 4.5 looks for 8 cards. Good for planning.',
            'Talk about {}, and nobody can ever be disappointed: never more than 8 looks. The brakes of a car need this one.',
          ],
          (i) =>
            shape(
              bars(
                [1, 2, 3, 4, 5, 6, 7, 8]
                  .map((n) => `${n}:${n}${(i === 0 && n === 1) || (i === 2 && n === 8) ? '*' : ''}`)
                  .join(' '),
                i === 1 ? 4.5 : undefined,
                8,
              ),
              'Looks, if the card is in place 1, 2, 3 …',
            ),
        ),
      ),
    ],
    [
      page(
        'The average takes one line',
        `Every place is equally likely. So add up all the cases, and divide by their number: (1 + 2 + 3 + … + 8) / 8 = 4.5. In general, it’s (n + 1) / 2.

About half the deck, then. Since the one half is dropped like any other number in front, the average case is O(n), just like the worst one.`,
        shape(
          cells('1 2 3 4/8 7 6 5/9* 9* 9* 9*', '', 'looks looks together'),
          'Four pairs of 9 make 36, and 36 / 8 = 4.5',
        ),
      ),
    ],
    [
      page(
        'An average needs an audience',
        `“On average” always means: on average over certain decks. Change the decks, and the number changes, even if the algorithm stays as it is.`,
        flip(
          'Well-mixed decks=Each place is equally likely. This is what the formula is about, and it’s what you’ll read in books.',
          'Decks from real life=Lists are often nearly sorted, or the same few things are wanted all the time. Then the real average can be far better, or much worse.',
          shape(bars('1:10 2:10 3:10 4:10 5:10 6:10 7:10 8:10', undefined, 40)),
          shape(bars('1:38* 2:20 3:10 4:5 5:3 6:2 7:1 8:1', undefined, 40)),
        ),
      ),
      page(
        'What people usually mean',
        `If somebody says “this is O(n²)” and nothing else, they nearly always mean the worst case. It’s the number that you can rely on, and it’s often the easiest one to find.

When the average is much better than the worst case, they’ll tell you. That’s the reason why a certain sorting algorithm in unit 7 is famous.`,
        talk(
          'Timo: And if the worst case never happens?|Vesna: How many shows have we played?|Timo: Four thousand?|Vesna: Then a thing that happens once in a thousand evenings has happened four times.',
        ),
      ),
    ],
  ),
  2998: lesson(
    [
      page(
        'Friday, twenty past seven',
        `The show begins at eight. On the desk backstage are a laptop from another decade and a list in Vesna’s handwriting. All three things have to be done before the curtain.

Timo opens the editor and starts typing. “Wait,” says Vesna. “Count first.”`,
        note(
          'Before eight, please!',
          '2 million tickets: one sold twice?|40 acts: which fill 3 hours?|13 acts tonight: the best order?',
        ),
      ),
      page(
        'The size tells you the family',
        `You have one second, which is about a hundred million steps. Turn the size up, and watch which families have to leave.`,
        dial(
          'Cards',
          '10|20|*400|8000|1000000|50000000',
          (n) => {
            const i = [10, 20, 400, 8000, 1000000, 50000000].indexOf(n)
            return `With {} cards, ${
              [
                'even *all orders* are possible. 10! is only 3.6 million.',
                'all orders are out, and *all groups* still work: 2²⁰ is a million.',
                'you may compare *three* cards with each other each time. n³ is 64 million.',
                'all *pairs* still work, and nothing above that.',
                'you can *sort*, but not look at all pairs anymore.',
                'you have time for *one look* at each, maybe two.',
              ][i]
            }`
          },
          (n) => {
            const fine: [string, number][] = [
              ['n!', 10],
              ['2ⁿ', 20],
              ['n³', 400],
              ['n²', 8000],
              ['n log n', 1000000],
              ['n', 50000000],
            ]
            return shape(
              row(
                fine.map(([name, to]) => name.replaceAll(' ', '_') + (to >= n ? '=' : '~')).join(' '),
                '',
                { from: false },
              ),
            )
          },
        ),
      ),
    ],
    [
      page(
        'From the size to the idea',
        `This table works backward, and it’s surprisingly useful. You don’t ask how quick your idea is. You ask which ideas you’re *allowed* to have.

In interviews and puzzles, the size in the question is hardly ever an accident. “Up to 20 items” is almost a hint with a bow on it.`,
        table(
          'If n is at most|This will do|Think of\n10|n!|try all orders\n25|2ⁿ|try all groups\n400|n³|three loops\n10,000|n²|all pairs\n1,000,000|n log n|sort, halve\nmore|n, log n|one look, a formula',
        ),
      ),
    ],
    [
      page(
        'The tickets, out loud',
        `Two million ticket numbers, each with ten digits. Here’s how somebody thinks who counts first, and only then starts to write.`,
        walk(
          'The plain way=Compare all pairs. 2 million times 2 million, divided by 2: two trillion steps. At a hundred million per second, that’s over five hours.|A box for each number=Ten billion possible numbers, so ten billion boxes. Quick enough. But at one byte each, that’s 10 GB, and the laptop has 8.|Sort first=2 million times 21 is 42 million steps. Equal numbers are neighbors afterward. Half a second, and no extra memory.|Decide=Sorting it is. Two sentences of thinking have saved five hours.',
          (i) =>
            shape(
              row(
                [
                  'pairs*/5.5_hours boxes sort',
                  'pairs~/5.5_hours boxes*/10_GB sort',
                  'pairs~/5.5_hours boxes~/10_GB sort*/0.4_s',
                  'pairs~/5.5_hours boxes~/10_GB sort=/0.4_s',
                ][i]
                  .split(' ')
                  // The sign has to be at the end.
                  .map((w) => w.replace(/([*~=])(\/.+)$/, '$2$1'))
                  .join(' '),
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'Steps aren’t the only price',
        `An algorithm can be quick and still be the wrong one. It may need more memory than there is. Or it takes you half an hour to write, and the slow one would have been done after twelve minutes.

So look at all three. The best algorithm is the simplest one that’s good enough, and for that, you have to know what “enough” is.`,
        trio('Steps|Memory|Your own time', 'A good choice'),
      ),
    ],
  ),
}
