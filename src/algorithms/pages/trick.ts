import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  loop,
  machine,
  page,
  parts,
  story,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, plane, row, shape } from '../../structures/draw.ts'

const sure = (n: number) => n.toLocaleString('en-US')
// 27 goes up to 9,232 before it comes down.
const hail = (n: number) => {
  const all = [n]
  while (n !== 1) all.push((n = n % 2 ? 3 * n + 1 : n / 2))
  return all
}

export default {
  2983: lesson(
    [
      page(
        'Forty years without luck',
        `Vesna has been doing magic at the Lantern, a theater with 96 seats, for forty years. “And not once have I been lucky,” Vesna likes to say. Timo, who’s new here, takes that for a joke.

Then comes the trick with the 21 cards. Somebody in the audience thinks of one. Three times, Vesna deals three piles and asks: “Which pile?” After that, it’s always the card in the middle.`,
        shape(
          [
            cards('2♠ 6♥ 4♦ 8♠ 3♥ 7♦ 5♠', '', { name: 'Pile 1', from: false }),
            cards('3♦ 5♥* 7♠ 2♥ 6♦ 4♠ 8♥', '', { name: 'Pile 2', from: false }),
            cards('4♥ 8♦ 2♦ 6♠ 5♦ 3♠ 7♥', '', { name: 'Pile 3', from: false }),
          ],
          'Somebody thinks of the yellow card, and only says: “Pile 2”',
        ),
      ),
      page(
        'Follow one card',
        `It looks as if Vesna could read minds. In truth, every answer throws cards away. Watch how many could still be the right one.`,
        walk(
          'The first answer=Seven cards are in that pile. The other fourteen are out. Vesna puts the pile between the other two, and deals again.|The second answer=The seven have spread over all three piles, two or three in each. So at most three are left.|The third answer=Three cards, and each one lies in a different pile now. Only one is left.|The middle=With the right pile in between each time, it has moved to place 11 of 21. Ten cards above it, ten below.',
          (i) =>
            shape(
              [
                row(
                  Array.from({ length: 21 }, (_, k) =>
                    Math.abs(k - 10) <= [3, 1, 0, 0][i] ? '●*' : '·-',
                  ).join(' '),
                  i > 1 ? '10:place_11' : '',
                  { from: false, wide: 21 },
                ),
              ],
              ['7 cards are left', '3 cards at most', '1 card', 'Always in the middle'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A trick, written down',
        `“So anyone could do it?” Timo asks. Anyone who can count to three and follow a list. And that’s the whole point.

A list of moves that leads from a question to its answer, no matter who follows it, is called an [[algorithm]]. The word comes from the name of al-Khwarizmi, a scholar in Baghdad who wrote a book about calculating with the digits from India, 1,200 years ago.`,
        labels(
          'stack',
          'It takes something=Any deck of 21 cards, and a card that somebody thinks of.|The moves are clear=“Deal three piles” leaves nothing open. “Feel the right card” would.|It ends=After three rounds. Not when it feels right.|It keeps a promise=The card in the middle is the right one. With every deck, and for everybody.',
        ),
      ),
    ],
    [
      page(
        'Is there a promise?',
        `Lists of instructions are everywhere. Some of them are algorithms, and some are only good advice. What makes the difference?`,
        choose('a shopping list|“salt to taste”|a knitting pattern|“keep trying”|long division', [
          'With {}, you know what to get, but not what to do. There are no moves in it.',
          'The cook knows what {} means. A machine would have to ask: how much is that?',
          'In {}, every stitch is written down. Two people with the same wool get the same sweater, so yes.',
          'The advice to {} has no end. It might work tomorrow, or in a hundred years.',
          'You’ve learned {} in school without calling it an algorithm. It works for any two numbers, except for dividing by zero.',
        ]),
      ),
      page(
        'What this course is about',
        `In this theater, every trick is an algorithm. For each one, you’ll ask the same three things.

Does it *always* work? What does it *cost*? And how would *you* have come up with it? The last one takes the longest, and Timo will need the whole season for it.`,
        cheat(
          'Three questions for any trick',
          'Is it right?: Find the reason, and not only an example|What does it cost?: Count the steps, and watch how they grow|How do I find it?: About six ideas are behind nearly all of them|Where do I need it?: In maps, schedules, feeds, games and every database',
        ),
      ),
    ],
  ),
  2984: lesson(
    [
      page(
        'The second highest card',
        `“Bring me the second highest card,” Vesna says, and holds out a deck with a 9, a 7, and another 9. Timo looks at it for a long time.

Is it the other 9? It’s the second card from the top. Or is it the 7, since that’s the second highest *number*? Both make sense. And with both in your head at the same time, no trick will ever be right.`,
        shape(
          [
            cards('9♠ 9♥* 7♦', '1:the_second_card', { from: false }),
            cards('9♠ 9♥ 7♦*', '2:the_second_number', { from: false }),
          ],
          'One deck, one sentence, two answers',
        ),
      ),
      page(
        'Three parts of a promise',
        `Before you think about *how*, write down *what*. That’s called a [[specification]]. It has three parts, and each one answers a question before somebody has to ask it.`,
        parts(
          'row',
          ':1: What comes in=A list of whole numbers. Can it be empty? Can numbers appear twice? Say so.|:2: What comes out=The highest number in the list, and not its place.|:3: What about the odd cases=For an empty list, the answer is “nothing”. Not zero, because zero could be a real answer.',
        ),
      ),
    ],
    [
      page(
        'The corners of the stage',
        `Most decks are ordinary, and nearly every trick works with those. Mistakes live in the corners: with no cards, with one card, with only equal cards, with the highest card right at the front.

These are called [[edge cases|edge case]]. Write down a handful of them *before* you begin. Afterward, you’ll only think of the decks that your idea can handle.`,
        shape(
          [
            cards('_', '', { name: 'None', from: false }),
            cards('7', '', { name: 'Only one', from: false }),
            cards('5 5 5 5', '', { name: 'All the same', from: false }),
            cards('9* 4 2 6', '', { name: 'The best one is first', from: false }),
            cards('4 2 6 9*', '', { name: 'The best one is last', from: false }),
          ],
          'Five decks to try with anything you write',
        ),
      ),
    ],
    [
      page(
        'Who has to do what?',
        `A promise has two sides. Vesna promises the right card, *if* the guest names the right pile. Whoever lies gets a wrong card, and that’s not Vesna’s fault.`,
        flip(
          'You rely on the other side=“The list is in order.” Then you can be quick. But if it isn’t in order, your answer may be wrong, and nobody gets a warning.',
          'You check it yourself=“Any list is fine.” Then you have to look at each number first. That costs time, but nobody can hand you a broken deck.',
          {
            art: 'note',
            head: 'Needs',
            rows: [
              ['a sorted list', 'yes'],
              ['a warning', 'never'],
            ],
          },
          {
            art: 'note',
            head: 'Needs',
            rows: [
              ['a sorted list', 'no'],
              ['one look at each', 'always'],
            ],
          },
        ),
      ),
      page(
        'Unclear promises, expensive mistakes',
        `In 1999, NASA lost a spacecraft on its way into orbit around Mars. One team’s software gave an impulse in pound-seconds, and the other team’s software expected newton-seconds. Both programs calculated correctly.

It was the sentence between them that was missing.`,
        talk(
          'Timo: What does “sort the guests” mean? By name?|Vesna: By name. First the last name.|Timo: And two guests with the same name?|Vesna: The one who came first. See? Now you can start.',
        ),
      ),
    ],
  ),
  2985: lesson(
    [
      page(
        'Nine cards, face down',
        `Nine cards lie on the table, and Timo’s allowed to turn over one at a time. Which one is the highest?

With nine, you might just look at all of them. But there could be nine million, and then there’s no “at a glance”. A program never sees the whole table. It sees one card, and what it has kept.`,
        shape(
          [
            cards('? ? 63* ? ? ? ? ? ?', '', { from: 1 }),
            cards('41=', '', { name: 'In your hand', from: false }),
          ],
          'All that a program sees at one moment',
        ),
      ),
      page(
        'King of the hill',
        `Hold on to the best card so far. If a new one is higher, swap. That’s the whole idea, and it’s as good as it gets.`,
        walk(
          'The first card: 41=It’s the highest so far. There hasn’t been another one.|17=Lower than 41. Leave it where it is.|63=Higher! Put down the 41, and take the 63. You’ll never need the 41 again.|28=Lower than 63, so nothing happens. That’s what most steps look like.|88=Swap again. When the last card is over, the one in your hand is the answer.',
          (i) => {
            const all = ['41', '17', '63', '28', '88'],
              best = ['41', '41', '63', '63', '88'][i]
            return shape([
              cards(all.map((c, k) => (k === i ? c + '*' : k < i ? c + '-' : '?')).join(' '), '', {
                from: 1,
              }),
              cards(best + '=', '', { name: 'In your hand', from: false }),
            ])
          },
        ),
      ),
    ],
    [
      page(
        'Four lines you’ll write all your life',
        `This pattern comes back again and again: start with something, go through everything once, and keep what’s better.

Change a single line, and it finds the lowest card, the longest word, or the cheapest flight.`,
        code(
          `best = cards[0]
for card in cards:
    if card > best:
        best = card`,
          [2, 3],
          'In Python, max(cards) does the same. Now you know what’s inside.',
        ),
      ),
    ],
    [
      page(
        'Could it be quicker?',
        `With nine cards, the last card in your hand has beaten all others, directly or through somebody else. Each comparison makes *one* card lose. Eight of them have to lose, so there have to be eight comparisons.`,
        dial(
          'Cards',
          '2|*9|100|1000000',
          (n) =>
            `With {} cards, ${sure(n - 1)} have to lose at least once. So nobody can do it with fewer than **${sure(n - 1)}** comparisons, and our trick needs exactly that many.`,
          (n) => columns(`Cards:${n}|Comparisons:${n - 1}`, '', ''),
        ),
      ),
      page(
        'Records become rare',
        `The first card is always a new best. The second one is with a chance of one half, the third with one third, and so on, if the deck’s well mixed.

Add that up, and for 1,000 cards it’s about seven and a half changes. For a million, it’s fourteen. That’s why records in sports become so rare: nothing’s wrong with the athletes.`,
        lengths(
          '10 cards:2.9|1,000 cards:7.5|1,000,000 cards:14.4',
          'changes',
          'A million times as many looks would only bring a few more records.',
        ),
      ),
    ],
  ),
  2986: lesson(
    [
      page(
        'How can you be so sure?',
        `“It worked with nine cards,” says Timo. “It worked with twenty. But will it work with *every* deck?” You can’t try them all. There are more ways to lay out 52 cards than there are atoms in the Earth.

Vesna doesn’t try. Vesna looks for one sentence that’s true after each step: *the card in my hand is the highest of those I’ve seen*.`,
        shape(
          [cards('41= 17= 63= ? ? ?', '', { from: 1 }), cards('63=', '', { name: 'Best', from: false })],
          'True for the first three. That’s all it says, and that’s enough',
        ),
      ),
      page(
        'Like climbing a ladder',
        `A sentence like that is called an [[invariant]]. You prove it the way you climb a ladder: get onto the first rung, and know how to get from any rung to the next.`,
        walk(
          'The first rung=You’ve seen one card, and it’s in your hand. Of course it’s the highest of *one*.|From one rung to the next=Say it’s true after some cards. Now comes a new one. If it’s higher, you take it. If not, you don’t. Either way, it’s true again.|The top=You’ve seen all the cards. So the sentence says: the card in my hand is the highest of *all* of them. Done.',
        ),
      ),
    ],
    [
      page(
        'Three things to check',
        `It always has the same three parts, for any loop you’ll ever write. Timo has copied them onto a card and keeps it in the top hat.`,
        table(
          'Ask|For “find the highest”\nIs it true before the loop?|One card seen, and it’s the best\nDoes one round keep it true?|Higher: take it. Lower: leave it\nWhat does it say at the end?|The best of all cards',
        ),
      ),
    ],
    [
      page(
        'The sentence finds the mistake',
        `Where would you start? Many programs begin with zero. Put the sentence next to it, and you’ll see whether that’s a good idea.`,
        choose('zero|the first card|minus infinity|the last card', [
          'Start with {}, and the sentence is false as soon as all numbers are below zero. Zero wasn’t even in the deck.',
          'Start with {}, and it’s true right away. That’s the safest beginning, if there’s at least one card.',
          'Start with {}, and anything beats it. That works, and for an empty deck you’ll get a strange answer.',
          'Start with {}, and the sentence is false in between. Strangely, the result is right anyway: that card comes up again at the end.',
        ]),
      ),
      page(
        'Not only for loops',
        `Whoever fixes a program usually looks at what it *does*. Try asking what’s always *true* instead. That’s shorter, and it doesn’t change with every step.

You’ll meet this kind of sentence in every unit of this course. Each trick has one, and it’s the trick’s whole secret.`,
        cheat(
          'Secrets that are coming up',
          'Searching: If the card is here, it’s between these two fingers|Sorting: Everything on the left is in order|Finding the way: For these rooms, I know the quickest way for sure|Coins: This is the best way to pay any smaller amount',
        ),
      ),
    ],
  ),
  2987: lesson(
    [
      page(
        'Will it ever end?',
        `A trick that’s always right is no use if it never ends. In a program, that’s the spinning wheel, the fan that gets louder, and finally somebody who pulls the plug.

So besides the sentence that stays true, you need a second one: what gets *smaller* each time? It has to be a whole number, and it has to stop at zero. Nothing can go down such stairs forever.`,
        shape(
          bars('before:12 round_1:7 round_2:5 round_3:2 round_4:1 round_5:0', undefined, 12),
          'Steps may have any height. But each one goes down',
        ),
      ),
      page(
        'The oldest trick in the book',
        `A cloth for the stage, 18 by 12 feet, should be made of equal squares, as large as possible. Around 300 BC, Euclid wrote down how to find them: cut off the largest square, and go on with what’s left.`,
        walk(
          'The cloth=18 by 12 feet. The largest square that fits has sides of 12 feet.|Cut it off=What’s left is 6 by 12. A square that fits into both parts also fits into the whole.|The rest=Two squares of 6 feet, and nothing’s left. So 6 feet is the answer.',
          (i) =>
            shape(
              plane('', ['', '0:0:12*', '0:0:12* 12:0:6= 12:6:6='][i], 150, '', { size: 12, wide: 18 }),
            ),
        ),
      ),
    ],
    [
      page(
        'In three short lines',
        `You don’t have to cut square by square. The rest of a division says at once what’s left at the end. That’s how the [[greatest common divisor]] is found in every computer, billions of times a day: whenever a browser opens a secure page, for example.

And it ends, because the rest of a division is always *smaller* than the number you divide by.`,
        code(
          `def largest_square(a, b):
    while b > 0:
        a, b = b, a % b
    return a`,
          [2],
          '18, 12 → 12, 6 → 6, 0. The answer is 6.',
        ),
      ),
    ],
    [
      page(
        'The loop that nobody understands',
        `Take a number. If it’s even, halve it. If it’s odd, triple it and add one. Do you always end up at 1? It’s been tested up to more than 100,000,000,000,000,000,000 numbers. But nobody has found what gets smaller, so nobody can *prove* it.`,
        dial(
          'Start',
          '6|*7|12|27',
          (n) => {
            const all = hail(n)
            return `Start with {}, and you’re at 1 after **${all.length - 1}** steps. On the way, it climbs up to ${sure(Math.max(...all))}.`
          },
          (n) => {
            const all = hail(n),
              few = all.filter((_, i) => i % Math.ceil(all.length / 20) === 0 || i === all.length - 1)
            return shape(
              bars(
                few
                  .map((v, i) => i + ':' + v)
                  .join(' ')
                  .replace(/(^| )\d+:/g, '$1_:'),
              ),
            )
          },
        ),
      ),
      page(
        'What gets smaller?',
        `Most loops are friendlier than that one. Ask this for any loop you write, and you’ll know right away whether it can get stuck.`,
        tiles(
          ':list: Go through a list=The number of cards you haven’t seen yet.|:search: Halve the range=The distance between the two ends. It has to shrink, even if it’s only 1.|:link: Follow a path=The number of rooms you’ve never been to. So you have to mark them.|:repeat: Try again=The number of tries that are left. Without one, it never ends.',
        ),
      ),
    ],
  ),
  2988: lesson(
    [
      page(
        'It worked a thousand times',
        `Proudly, Timo shows a new trick: “Are there two equal cards in the deck? I only look at neighbors. If two of them are the same, yes.” It works with 4 4 7. It works with 2 6 9. In front of an audience, it works a hundred times.

Then a child hands over 3, 8, 3.`,
        shape(
          [
            cards('4* 4* 7', '', { name: '“Yes.” Right.', from: false }),
            cards('2 6 9', '', { name: '“No.” Right.', from: false }),
            cards('3! 8 3!', '', { name: '“No.” Wrong!', from: false }),
          ],
          'Two successes, and one deck that ends it all',
        ),
      ),
      page(
        'One is enough',
        `A promise that says “always” is destroyed by a single case. That case is called a [[counterexample]], and it’s the most valuable thing somebody can give you.`,
        flip(
          'A thousand successes=They tell you about a thousand decks. There are more decks than you could ever try, and the next one may be different.',
          'One failure=It tells you about *all* decks: the promise isn’t kept. And if it’s a small deck, it even shows you why.',
          shape(cards('✓= ✓= ✓= ✓= ✓= ✓= ✓= ?', '', { from: false })),
          shape(cards('✓= ✓= ✓= ✗!', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Where to aim',
        `You could try random decks and hope. Or you could think like somebody who wants the trick to fail. Read each line, and ask: when would *that* go wrong?

Here’s what testers have in their pockets.`,
        labels(
          'stack',
          ':1: Keep it tiny=Three cards are enough for nearly every mistake. And you can check them by hand.|:2: Use equal cards=Nearly everybody forgets them.|:3: Turn it around=Sorted, sorted backward, and everything in between.|:4: Go to the limit=Empty, one card, the largest number that’s allowed.',
        ),
      ),
    ],
    [
      page(
        'Let two tricks argue',
        `Who tells you the right answer when you throw random decks at a program? A second program does. It may be as slow as it wants, because it only has to be obviously right.`,
        walk(
          'Make a deck=Random cards, but only a few of them. Small numbers, so that equal ones turn up.|Ask both=The quick trick you’d like to use, and the slow one that you trust.|Compare=Same answer? Then take the next deck. A few thousand take less than a second.|They disagree=You have a counterexample, and it’s small. Put it in your tests, so the mistake never comes back.',
          (i) =>
            [
              shape(cards('3 8 3', '', { from: false })),
              machine('3 8 3', 'both tricks', 'quick: no|slow: yes'),
              shape(cards('✓= ✓= ✓= ✓=', '', { from: false })),
              shape(cards('3! 8 3!', '', { from: false }), 'Keep this deck forever'),
            ][i],
        ),
      ),
      page(
        'Tests and proofs are friends',
        `“So why prove anything?” asks Timo. Because tests can show that a mistake is *there*, but never that it *isn’t*. That sentence is from Edsger Dijkstra, whom you’ll meet again in unit 11.

And why test, then? Because a proof is about the idea, and you can still make a typing mistake.`,
        compare(
          'A test=Checks this program, with these cards, today. Quick to write, and it finds typing mistakes.',
          'A proof=Covers every deck there is. It checks the idea, but not what you’ve typed.',
          shape(cards('4= 9= 1=', '', { from: false })),
          shape(cards('∞=', '', { from: false })),
        ),
      ),
    ],
  ),
  2989: lesson(
    [
      page(
        'Which two acts fill an hour?',
        `Eight acts are ready for Friday, between 9 and 46 minutes long. Two of them should fill exactly one hour. Which ones?

Maybe you start to shuffle numbers in your head. Vesna takes a sheet of paper and draws a table instead. Every act is next to every other one, and nobody has to be clever. This way is called [[brute force]].`,
        shape(
          cells('· 41 23/41 · 36/23 36 ·', '14 27 9', '14_min 27_min 9_min'),
          'Three acts, and every pair of them',
        ),
      ),
      page(
        'How much is everything?',
        `For two acts, trying everything is no problem. For three, four, or *any* number of them, it gets out of hand.`,
        dial(
          'Acts',
          '8|*20|40',
          (n) =>
            `With {} acts, there are ${sure((n * (n - 1)) / 2)} pairs, ${sure((n * (n - 1) * (n - 2)) / 6)} groups of three, and **${sure(2 ** n)}** ways to pick any of them. Each new act doubles the last number.`,
          (n) =>
            columns(
              `Pairs:${(n * (n - 1)) / 2}|Threes:${(n * (n - 1) * (n - 2)) / 6}|Any group:${2 ** n}`,
              '',
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Why the slow way comes first',
        `Timo’s a little ashamed of it. Shouldn’t an algorithm be *clever*? Vesna shakes their head. Whoever starts with the clever one doesn’t know what to compare it with.

You’ll often find the better idea while you’re watching the slow one. What does it do twice? What could you have known before?`,
        tiles(
          ':check: It’s easy to believe=It looks at everything, so it can’t miss anything.|:clock: It’s written quickly=Two loops, five minutes. Maybe that’s all you’ll ever need.|:scale: It’s the judge=Any clever trick has to give the same answer.|:search: It shows the waste=Every step that it does twice is an idea for you.',
        ),
      ),
    ],
    [
      page(
        'Cut away what you know',
        `“Everything” doesn’t have to be *everything*. Some cases are mirror images of others, and some can’t work at all. Leave them out, and the answer’s still safe.`,
        choose('nothing|the mirror images|acts over 60 minutes|pairs after a perfect one', [
          'Leave out {}, and eight acts need 64 looks. Eight of them compare an act with itself.',
          'Leave out {}, and 28 looks remain. Magic then hats is as long as hats then magic.',
          'Leave out {}, and you save whole rows. What’s too long alone is also too long with company.',
          'Leave out {}, and you might be done after a few looks. But don’t count on it: maybe there’s no perfect pair.',
        ]),
      ),
      page(
        'When brute force is the right answer',
        `A modern computer checks around a hundred million simple cases in a second. So count first. If there are ten thousand, take the slow way, and go home early.

The rest of this course is for the other days.`,
        table(
          'Cases to check|Time|Worth a better idea?\n1,000|nothing|No\n1,000,000|0.01 s|Only if it runs all day\n10 billion|100 s|Maybe\n2⁶⁰|365 years|Yes!',
        ),
      ),
    ],
  ),
  2990: lesson(
    [
      page(
        'Somebody has taken a card',
        `Ten minutes before the show, the deck has only 51 cards. Timo spreads them out on the floor and starts: “Is the ace of spades here? Yes. Is the two of spades here?”

To keep it simple, think of cards with the numbers 1 to *n*, and one of them is gone. Here are three ways to find out which.`,
        shape(
          cards('4 7 1 8 2 5 3', '', { from: false }),
          'The cards 1 to 8, and one is missing. Which one?',
        ),
      ),
      page(
        'Three ways to the same answer',
        `All three are right. What’s different is what they ask of you: many looks, a lot of space, or a good idea.`,
        walk(
          'Look for each card=“Is the 1 here? Is the 2 here?” Each question can mean going through the whole deck.|Make tick marks=One box for each card. Go through the deck once, and tick. Then look for the empty box.|Add them up=1 + 2 + … + 8 is 36. These cards add up to 30. So the 6 is missing.',
          (i) =>
            [
              shape(cards('4* 7* 1* 8 2 5 3', '', { from: false }), 'Three looks, just for the 1'),
              shape(row('✓= ✓= ✓= ✓= ✓= _! ✓= ✓=', '', { from: 1 })),
              shape(cards('30 6=', '', { from: false }), '36 − 30 = 6'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The same promise, different bills',
        `Compare them with a deck of 1,000 cards. The first way makes around half a million looks if it’s unlucky. The other two need 999.

Between those two, it’s about memory: a thousand boxes, or a single number. If you have the space, take the boxes. They can do something that the sum can’t.`,
        table(
          'Way|Looks, 1,000 cards|To remember|If two are missing\nLook for each|up to 500,000|1 number|finds both\nTick marks|999|1,000 boxes|finds both\nAdd them up|999|1 number|only knows their sum',
        ),
      ),
    ],
    [
      page(
        'Why the sum is right',
        `Is there a sentence that stays true here, too? Yes: *what’s still in the pot is the sum of all cards that I haven’t seen.* In the end, there’s only one card that you haven’t seen.`,
        dial(
          'Cards seen',
          [0, 7, 0],
          (n) => {
            const deck = [4, 7, 1, 8, 2, 5, 3],
              left = 36 - deck.slice(0, n).reduce((a, b) => a + b, 0)
            return n === 7
              ? `After {} cards, **${left}** is left in the pot. That’s the missing card.`
              : `After {} cards, **${left}** is left in the pot. That’s the sum of the ${7 - n} other cards, plus the missing one.`
          },
          (n) => {
            const deck = [4, 7, 1, 8, 2, 5, 3],
              left = 36 - deck.slice(0, n).reduce((a, b) => a + b, 0)
            return shape([
              cards(deck.map((c, i) => c + (i < n ? '-' : '')).join(' '), '', { from: false }),
              cards(left + '=', '', { name: 'In the pot', from: false }),
            ])
          },
        ),
      ),
      page(
        'The way to a good trick',
        `That was the first unit in one example. You’ve asked what’s promised, tried the slow way, found a sentence that stays true, and compared what it costs.

Timo finds the card, by the way. It was in the rabbit’s basket.`,
        loop(
          'What’s promised?|Try the slow way|What stays true?|What does it cost?|What does it do twice?',
        ),
      ),
    ],
  ),
}
