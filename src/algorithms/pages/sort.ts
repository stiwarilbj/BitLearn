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
  lengths,
  lesson,
  page,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, curve, row, shape, web } from '../../structures/draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')
const poles = (a: number[], tone: (i: number) => string, top = 17) =>
  shape(bars(a.map((v, i) => `${i + 1}:${v}${tone(i)}`).join(' '), undefined, top))

export default {
  3007: lesson(
    [
      page(
        'Who goes on first?',
        `Vesna has asked around. Fire wants to go on before Doves, because doves calm people down. Doves want to go on before Cards, and Cards before Fire.

“So there’s an answer for every pair,” says Timo. “Then there’s an order.” But there isn’t. Put any of the three first, and there’s one that should have been before it. It’s rock, paper, scissors with costumes.`,
        shape(
          web('Fire:5:0! Doves:10:8! Cards:0:8!', 'Fire>Doves Doves>Cards Cards>Fire', '', 150),
          'Each arrow says “I go before you”. Nobody is first',
        ),
      ),
      page(
        'By which rule?',
        `“In order” means nothing until you’ve said by what. Some rules are fine, and some only look like it until you try them out.`,
        choose('their height|their last name|who wins at rock, paper, scissors|how funny they are', [
          'People sorted by {}? Works. If two are equally tall, either one may come first.',
          'People sorted by {}? Works as well, once you’ve decided what happens to “de Vries” and “Öztürk”.',
          'People sorted by {}? No. A beats B, B beats C, and C beats A. There’s no first place.',
          'People sorted by {}? Only if the judge says the same thing every time. Otherwise, the sort may never agree with itself.',
        ]),
      ),
    ],
    [
      page(
        'What every sort relies on',
        `A sorting algorithm never sees the whole picture. It asks “who of these two comes first?” again and again, and builds everything on the answers. Three promises have to hold. If they do, it’s called a [[total order]].`,
        labels(
          'stack',
          ':scale: Always an answer=For any two, one comes first, or they’re equal.|:link: It carries over=If A comes before B, and B before C, then A comes before C.|:loop: No moods=Ask again, and you get the same answer.',
        ),
      ),
    ],
    [
      page(
        'Same cards, two orders',
        `What you sort by is called the [[sort key]]. The cards stay the same, and only the question that you ask them changes.`,
        flip(
          'By number=The key is the number. Nobody has said anything about the suits, so the two sevens may come in either order.',
          'By suit, then number=Now the key has two parts. The number only matters if the suits are equal, like the first name in a phone book.',
          shape(cards('3♠ 5♥ 7♥ 7♣ 9♠ J♣', '', { from: false })),
          shape(cards('7♣ J♣ 5♥ 7♥ 3♠ 9♠', '', { from: false })),
        ),
      ),
      page(
        'Why photo 10 comes before photo 9',
        `You’ve seen it in some folder: photo1, photo10, photo11, photo2. The computer isn’t confused. It compares *text*, letter by letter, as in a dictionary. And the letter “1” comes before the letter “9”. What follows doesn’t matter anymore.

With numbers, 10 is larger than 9. It’s the same pile of files, with a different key.`,
        compare(
          ':letters: As text=Letter by letter from the left. The first difference decides.',
          ':hash: As numbers=The whole value counts. That’s what people expect.',
          shape(row('1 10 100 2 30 9', '', { from: false })),
          shape(row('1 2 9 10 30 100', '', { from: false })),
        ),
      ),
    ],
  ),
  3008: lesson(
    [
      page(
        'The way every child does it',
        `Give a child a pile of sticks and ask for a nice row. They’ll look for the shortest one and put it down. Then they look for the shortest one of the rest. Nobody has told them how.

This is [[selection sort]]. What’s on the left is done for good, and it grows by one card per round.`,
        shape(
          [
            cards('5 2 7 1 4', '3:smallest'),
            cards('1= 2 7 5 4', '1:smallest'),
            cards('1= 2= 7 5 4', '4:smallest'),
            cards('1= 2= 4= 5 7', ''),
          ],
          'Round by round. The green ones never move again',
        ),
      ),
      page(
        'Add up the looks',
        `The first round looks at all the other cards, and each round after that looks at one card less than the one before.`,
        dial(
          'Cards',
          '4|*8|16|52|1000',
          (n) =>
            `With {} cards, that’s ${n - 1} + ${n - 2} + … + 1 = **${say((n * (n - 1)) / 2)}** looks. ${
              n === 1000
                ? 'Half a million, and that’s always the same number.'
                : n === 16
                  ? 'Twice as many cards as before, and about four times the looks.'
                  : 'It doesn’t matter which cards they are.'
            }`,
          (n) => columns(`Cards:${n}|Looks:${(n * (n - 1)) / 2}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'Half of a square',
        `Draw a square for each look, and the rounds become a staircase. Two of these staircases put together make a full square, n wide and nearly n high. So it’s about half of n · n.

That’s the n² family from the last unit. The half doesn’t save it. Ten times the cards still means a hundred times the work.`,
        shape(
          cells('■* ■* ■* ■* ■* ■* ■*/■* ■* ■* ■* ■* ■*/■* ■* ■* ■* ■*/■* ■* ■* ■*/■* ■* ■*/■* ■*/■*'),
          'Eight cards: 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 looks',
        ),
      ),
    ],
    [
      page(
        'Many looks, few moves',
        `There’s one thing it’s really good at. In each round, at most *one* swap happens. Whether that helps depends on what you’re sorting.`,
        flip(
          'Cards=A look takes about as long as a swap. So the 500,000 looks decide, and the few swaps don’t help.',
          'Stone slabs=To see which one is smaller, you just look. To move one, you need a forklift. With 1,000 slabs, at most 999 swaps is a fine number.',
          columns('Time for a look:1|Time for a swap:1', '', ''),
          columns('Time for a look:1|Time for a swap:600', '', ''),
        ),
      ),
      page(
        'You may stop early',
        `Here’s the sentence that stays true: *after k rounds, the first k cards are the k smallest ones, in order*. They’re final.

So if you only want the three cheapest flights out of a million, do three rounds and go home. That’s three million looks instead of sorting everything. For the top three thousand, though, it would be a bad idea.`,
        lengths(
          'Three rounds of looking:3000000|Sort a million first:20000000',
          'looks',
          'The second number is a good sort from the next units. This one alone would need 500 billion.',
        ),
      ),
    ],
  ),
  3009: lesson(
    [
      page(
        'The way you hold your cards',
        `You’re dealt one card after the other. Each new one slides into your hand where it fits, and the larger ones move over a little. Nobody thinks about it.

This is [[insertion sort]]. At any moment, the cards in your hand are in order. They just aren’t final yet, because a smaller one may still come.`,
        shape(
          [cards('2= 5= 7= 9= 4*', '4:new'), cards('2= 4* 5= 7= 9=', '')],
          'The 4 passes three cards and stays behind the 2',
        ),
      ),
      page(
        'One card, step by step',
        `The new card only ever asks its neighbor on the left: are you larger than me? If so, the two of them trade places.`,
        walk(
          'The 9 is larger=The 4 and the 9 trade places.|The 7 is larger=So the 4 goes on.|The 5 is larger=And on.|The 2 isn’t=Stop. Everything further left is even smaller than the 2, so nobody has to look at it.',
          (i) =>
            shape(
              cards(
                ['2 5 7 9* 4*', '2 5 7* 4* 9', '2 5* 4* 7 9', '2= 4= 5= 7= 9='][i],
                ['4:here', '3:here', '2:here', '1:here'][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'It notices when there’s little to do',
        `The looking stops at the first card that fits. In a deck that’s already in order, every card stops right away. That’s n looks for n cards, and you’re done.

In a deck that’s backward, every card has to pass all the others. Then it’s as slow as picking the smallest. On average, it’s about half of that. A sort that gets quicker when the deck is better is called [[adaptive]].`,
        shape(
          curve(
            {
              'nearly in order': (n) => 2 * n,
              mixed: (n) => (n * n) / 4,
              backward: (n) => (n * n) / 2,
            },
            [0, 40],
            'cards',
            'looks',
          ),
        ),
      ),
    ],
    [
      page(
        'How far from home?',
        `Say a thousand cards are nearly in order, and no card is more than a few places away from where it belongs.`,
        dial(
          'Places away at most',
          '1|2|*5|50|500',
          (d) => {
            const steps = 1000 * d
            return `If that’s {}, each card passes at most ${d} ${d === 1 ? 'other' : 'others'}. So it’s about **${say(steps)}** steps or fewer. ${
              steps < 9000
                ? 'The best sorts need about 10,000, so this simple one wins.'
                : 'The best sorts need about 10,000, so that’s too much.'
            }`
          },
          (d) => columns(`Slide into the gap:${1000 * d}|One of the best sorts:10000`, '', ''),
        ),
      ),
      page(
        'It’s still out there',
        `Of the simple sorts, this is the one that’s really in use. Not for a million cards, but for the small jobs that come up all the time.`,
        tiles(
          ':box: Small pieces=Large sorts cut a list into pieces. Once a piece has about 16 to 64 items, many of them hand it over to this one.|:list: A new entry=A list is in order, and one more comes in. Slide it in, and the list is in order again.|:clock: One at a time=It doesn’t need to know all the cards in advance. It can sort while they’re still arriving.',
        ),
      ),
    ],
  ),
  3010: lesson(
    [
      page(
        'A rule for shy people',
        `A row of people wants to stand by height, but everybody may only talk to a direct neighbor. If the one on your left is taller, you two switch places. Go along the row again and again until nobody moves.

It works, and it’s called [[bubble sort]]. The tallest one of all never loses a comparison, so the first round carries them all the way to the end.`,
        shape(
          [
            cards('7* 3 9 1 5', ''),
            cards('3 7 1 5 9=', ''),
            cards('3 1 5 7= 9=', ''),
            cards('1 3 5= 7= 9=', ''),
          ],
          'At the start, and after each round',
        ),
      ),
      page(
        'One round in slow motion',
        `The yellow pair moves from left to right. Keep an eye on who gets carried along, and where they end up.`,
        walk(
          '7 and 3=The wrong way around, so they switch.|7 and 9=Fine. From here on, the 9 is the one that gets carried.|9 and 1=Switch.|9 and 5=Switch. The 9 is at the end, and it’ll stay there.',
          (i) =>
            shape(
              cards(['3* 7* 9 1 5', '3 7* 9* 1 5', '3 7 1* 9* 5', '3 7 1 5* 9*'][i], '', {
                from: false,
              }),
            ),
        ),
      ),
    ],
    [
      page(
        'The turtle at the end',
        `Large cards rush to the right. But look at a small card that starts at the end. In each round, it gets swapped exactly once, and so it moves *one* place. People call it a turtle.

A single turtle ruins the whole thing. The deck below is nearly in order, and it still takes round after round.`,
        shape(
          [
            cards('2 3 4 5 6 1!', ''),
            cards('2 3 4 5 1! 6', ''),
            cards('2 3 4 1! 5 6', ''),
            cards('2 3 1! 4 5 6', ''),
          ],
          'After three rounds, the 1 still has two places to go',
        ),
      ),
    ],
    [
      page(
        'Everybody at once',
        `There’s one place where this rule shines: on a real stage, where many pairs can switch *at the same time*. First pairs 1–2, 3–4, 5–6, then pairs 2–3, 4–5, and so on.`,
        dial(
          'People',
          '8|20|*50|100',
          (n) =>
            `With {} people, one pair after the other takes up to ${say((n * (n - 1)) / 2)} comparisons. If all pairs act at once, it’s over after **${n}** rounds at the latest.`,
          (n) => columns(`One after the other:${(n * (n - 1)) / 2}|All at once:${n}`, '', ''),
        ),
      ),
      page(
        'Famous for the wrong reason',
        `Nearly every course begins with this sort, and nearly no program uses it. It does as many swaps as sliding into the gap, and more looks.

Still, it’s worth knowing. It shows what you can do if you’re only allowed to touch neighbors. And it’s the shortest way to check a deck: one round without a swap, and it’s in order.`,
        code(
          `def in_order(cards):
    for i in range(len(cards) - 1):
        if cards[i] > cards[i + 1]:
            return False
    return True`,
          [2],
          'The useful part: one round, and no swaps',
        ),
      ),
    ],
  ),
  3011: lesson(
    [
      page(
        'A number for the mess',
        `“Pretty mixed up” isn’t a number. Here’s one. Look at every pair of cards, and count those that are the wrong way around: the larger one comes first. Each of these pairs is an [[inversion]].

A deck in order has none. And the more there are, the more there’s to do.`,
        shape(
          cells('_ x! _ x! x!/_ _ _ x! _/_ _ _ x! x!/_ _ _ _ _/_ _ _ _ _', '5 2 7 1 4', '5 2 7 1 4'),
          'The deck 5 2 7 1 4. Each x is a pair in which the card on the left side is larger and comes first',
        ),
      ),
      page(
        'From tidy to terrible',
        `Ten cards make 45 pairs. So the number of inversions is somewhere between 0 and 45, and it tells you a lot.`,
        choose(
          'in order|one swap away|well mixed|exactly backward',
          [
            'If the deck is {}, it’s **0**. That’s the only deck with this number.',
            'If the deck is {} from being in order, and the two are neighbors, it’s **1**.',
            'If the deck is {}, it’s about **22**. For each pair, it’s like a coin: half of them are wrong.',
            'If the deck is {}, it’s **45**. Every single pair is wrong, and it can’t get any worse.',
          ],
          (i) => shape(bars(`Inversions:${[0, 1, 22.5, 45][i]}${['=', '=', '*', '!'][i]}`, 45, 45)),
        ),
      ),
    ],
    [
      page(
        'One swap, one less',
        `Swap two neighbors, and only *their* order changes. For every other card, both of them are still on the same side as before. So the number goes up or down by exactly one.

That settles it for every sort that only swaps neighbors. It needs as many swaps as there are inversions. You can’t be clever here. In a mixed deck, that’s about a quarter of n².`,
        formula('swaps|=|inversions|≈|n²/4:in a mixed deck'),
      ),
    ],
    [
      page(
        'The way out',
        `If one swap could fix more than one wrong pair, you’d be faster. And it can, if the two cards are far apart.`,
        flip(
          'Neighbors=The 9 and the 4 trade places. One wrong pair less: from 7 down to 6.',
          'Far apart=The 9 and the 1 trade places. The 9 was larger than all the others, and the 1 was smaller. All 7 wrong pairs are gone at once.',
          shape([cards('9* 4* 5 6 1', ''), cards('4* 9* 5 6 1', '')]),
          shape([cards('9* 4 5 6 1*', ''), cards('1= 4= 5= 6= 9=', '')]),
        ),
      ),
      page(
        'The same number, for taste',
        `Ana and Ben have both ranked five songs. How similar is their taste? Write down Ana’s order as 1 to 5, and look at the order in which Ben puts those numbers. Then count the inversions.

With two people, ten pairs are possible. Two of them differ here, so they agree on eight. Services that suggest music or films compare people in this way.`,
        shape(
          [
            row('1/Night_Bus 2/Paper_Moon 3/Red_Coat 4/Harbor 5/Last_Row', '', {
              from: false,
              name: 'Ana, from best to worst',
            }),
            row('2/Paper_Moon* 1/Night_Bus* 3/Red_Coat 5/Last_Row! 4/Harbor!', '', {
              from: false,
              name: 'Ben, from best to worst',
            }),
          ],
          'Two pairs are the other way around',
        ),
      ),
    ],
  ),
  3012: lesson(
    [
      page(
        'Too many small steps',
        `Sixteen poles for the set lean against the wall, all mixed up. Sliding each one past its neighbors takes forever, because the short ones at the end have such a long way.

In 1959, Donald Shell had an idea: first compare poles that are *far apart*. One swap, and a pole has jumped over several others. This is called [[Shellsort]], after its inventor.`,
        poles([14, 9, 16, 11, 6, 13, 3, 15, 8, 1, 12, 5, 10, 2, 7, 4], (i) => (i % 4 ? '' : '*')),
      ),
      page(
        'Four small decks in one',
        `With distance 4, every fourth pole belongs to the same little deck. Each of the four gets sorted by itself, with the slide that you know.`,
        walk(
          'Poles 1, 5, 9 and 13=14, 6, 8 and 10 become 6, 8, 10 and 14.|Poles 2, 6, 10 and 14=9, 13, 1 and 2 become 1, 2, 9 and 13.|Poles 3, 7, 11 and 15=16, 3, 12 and 7 become 3, 7, 12 and 16.|Poles 4, 8, 12 and 16=11, 15, 5 and 4 become 4, 5, 11 and 15. Only a few moves each, because each deck is so small.',
          (i) => {
            const before = [14, 9, 16, 11, 6, 13, 3, 15, 8, 1, 12, 5, 10, 2, 7, 4],
              after = [6, 1, 3, 4, 8, 2, 7, 5, 10, 9, 12, 11, 14, 13, 16, 15]
            return poles(
              before.map((v, k) => (k % 4 <= i ? after[k] : v)),
              (k) => (k % 4 === i ? '*' : ''),
            )
          },
        ),
      ),
    ],
    [
      page(
        'Nearly there already',
        `After the round with distance 4, nothing’s finished. But look at the staircase. The short poles are on the left, the long ones on the right, and nobody is more than a few places away from home.

Now comes the round with distance 1, the plain slide. And you know what it likes best: a deck that’s nearly in order.`,
        poles([6, 1, 3, 4, 8, 2, 7, 5, 10, 9, 12, 11, 14, 13, 16, 15], () => '='),
      ),
    ],
    [
      page(
        'Which distances are good?',
        `The last one has to be 1, or nothing’s guaranteed. Everything before that is up to you. It makes a surprising difference.`,
        choose('1|…, 8, 4, 2, 1|…, 15, 7, 3, 1|…, 57, 23, 10, 4, 1', [
          'With only {}, it’s the plain slide. For 1,000 cards, about 250,000 looks.',
          'With {}, cards in even and odd places don’t meet until the very last round. About 25,000 looks on average, but there are decks for which it’s terrible.',
          'With {}, the numbers have no common factor, so the cards get mixed well. Even in the worst case, it’s better than n².',
          'With {}, you get the best results that anybody has measured for such decks. About 13,000 looks. Marcin Ciura found these numbers in 2001 by trying.',
        ]),
      ),
      page(
        'Ten lines that nobody understands fully',
        `It’s short enough to fit on a postcard, and people have been thinking about it for more than sixty years. Still, nobody knows the best distances, or exactly how fast it is on average.

It’s used in small devices, where every line of code counts. It needs no extra memory, no recursion, and it’s quick enough for a few thousand items.`,
        columns(
          'Plain slide:251000|Halved distances:25500|Ciura’s distances:13100',
          'looks',
          'Measured with 1,000 mixed cards, average of ten decks',
        ),
      ),
    ],
  ),
  3013: lesson(
    [
      page(
        'Two sevens are not the same',
        `The seven of hearts lay in front of the seven of clubs. You sort by number. Which seven comes first now?

For the order, it doesn’t matter, since both are sevens. But some sorts promise a bit more: *equal cards stay in the order they had before*. Such a sort is called [[stable]].`,
        shape(
          [cards('9♠ 7♥* 3♦ 7♣* 5♠', ''), cards('3♦ 5♠ 7♥* 7♣* 9♠', '')],
          'Before and after. Hearts was first, and hearts is still first',
        ),
      ),
      page(
        'When does anybody notice?',
        `Your mail is sorted by date, and now you sort it by sender. What happens to the three from Pia?`,
        flip(
          'Stable=They’re next to each other now, and still by date: Monday, Tuesday, Friday. That’s what you’d expect.',
          'Not stable=They’re next to each other, but in any order. Nobody made a mistake. Nobody promised anything either.',
          table('Sender|Day\nInes|Tuesday\nPia|Monday\nPia|Tuesday\nPia|Friday'),
          table('Sender|Day\nInes|Tuesday\nPia|Friday\nPia|Monday\nPia|Tuesday'),
        ),
      ),
    ],
    [
      page(
        'Sort twice, the small one first',
        `You want guests by row, and within each row by name. In a spreadsheet, click on *name* first and on *row* after that. It feels like the wrong way around.

But the last sort has the last word, so it has to be the most important one. And because it’s stable, it leaves the names within each row exactly as the first one put them.`,
        shape(
          [
            row('Pia/row_2 Cleo/row_1 Timo/row_2 Ana/row_1', '', { from: false }),
            row('Ana/row_1 Cleo/row_1 Pia/row_2 Timo/row_2', '', { from: false }),
            row('Ana/row_1= Cleo/row_1= Pia/row_2= Timo/row_2=', '', { from: false }),
          ],
          'As they came, sorted by name, and then sorted by row',
        ),
      ),
    ],
    [
      page(
        'How a swap ruins it',
        `Sliding into the gap is stable: a card stops behind an equal one. Picking the smallest isn’t. Here’s how it happens.`,
        walk(
          'Two sevens and a 3=Hearts is in front of clubs.|The smallest is the 3=It trades places with the first card, and that’s the 7♥.|The 7♥ flies to the end=Right over the 7♣. Nobody compared the two.|Done=The numbers are in order, and the sevens have traded places.',
          (i) =>
            shape(
              cards(['7♥ 7♣ 3♠', '7♥* 7♣ 3♠*', '3♠= 7♣ 7♥!', '3♠= 7♣! 7♥!'][i], '', { from: false }),
            ),
        ),
      ),
      page(
        'Who promises what?',
        `It’s one line in the manual of your language, and worth looking up. If there’s no promise and you need one, add the old place number as the last part of the key. Then no two items are equal anymore.`,
        table(
          'Language|Stable\nPython: sorted, sort|yes\nJavaScript: sort|yes, since 2019\nJava: lists of objects|yes\nC++: std::stable_sort|yes\nC++: std::sort|no\nC: qsort|no',
        ),
      ),
    ],
  ),
  3014: lesson(
    [
      page(
        'Every swap hurts',
        `Eight trunks full of props stand backstage, each with the number of the place where it belongs. Looking is free. Moving them isn’t.

Draw an arrow from each place to the home of the trunk that’s standing there. Something nice happens: the arrows always close to circles. Every place has one trunk leaving and one arriving.`,
        shape(
          web(
            '1:3:0* 4:7:0* 8:9:5* 5:5:9* 3:1:5* 2:12:2+ 7:12:8+ 6:16:5=',
            '1>4 4>8 8>5 5>3 3>1 2>7 7>2',
            '',
            170,
          ),
          'A circle of five, a circle of two, and trunk 6 is at home already',
        ),
      ),
      page(
        'Empty one circle',
        `Trunk 4 stands in place 1. Send it home, and see what comes back. Then send that one home, too.`,
        walk(
          'At the start=In place 1 is trunk 4. Its home is place 4, and trunk 8 is standing there.|First swap=Trunk 4 is home. Trunk 8 is in place 1 now.|Second swap=Trunk 8 is home. In place 1, there’s trunk 5.|Third swap=Trunk 5 is home. In place 1, there’s trunk 3.|Fourth swap=Trunk 3 is home, and the one that came back is trunk 1. Four swaps for five trunks.',
          (i) =>
            shape(
              row(
                [
                  '4* 7 1 8 3 6 2 5',
                  '8* 7 1 4= 3 6 2 5',
                  '5* 7 1 4= 3 6 2 8=',
                  '3* 7 1 4= 5= 6 2 8=',
                  '1= 7 3= 4= 5= 6 2 8=',
                ][i],
                '',
                { from: 1 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why not fewer?',
        `One swap can cut *one* circle into two. Never more than that. In the end, every trunk is at home, so there are as many circles as places.

You start with a few circles, and need n of them. That takes at least n minus the number of circles you have. And sending trunks home needs exactly that many. So nobody can do better, and you don’t have to search.`,
        formula('8:places|−|3:circles|=|5:swaps'),
      ),
    ],
    [
      page(
        'What costs you the most?',
        `There’s no best simple sort. There’s only one that fits what’s expensive in your case. So start with that question.`,
        choose(
          'moving|nothing, it’s nearly in order|waiting for cards|talking to anyone but a neighbor',
          [
            'If it’s {}, follow the circles, or pick the smallest each time. Both need fewer than n swaps.',
            'If it’s {}, slide each card into its gap. It’ll be done after about one round.',
            'If it’s {}, slide as well. It sorts while the cards are still coming in.',
            'If it’s {}, swap neighbors. Slow alone, but many pairs can do it at the same time.',
          ],
        ),
      ),
      page(
        'The simple ones on one page',
        `Short, easy to check, and fine for a few dozen items. For a million, they’d take days. In the next units, you’ll get around that, and it begins with a trick that uses itself.`,
        table(
          'Sort|Looks|Swaps|Stable\nsmallest first|n²/2|under n|no\ninto the gap|n to n²/2|inversions|yes\nneighbors|n to n²/2|inversions|yes\njump first|far below n²|few|no',
        ),
      ),
    ],
  ),
}
