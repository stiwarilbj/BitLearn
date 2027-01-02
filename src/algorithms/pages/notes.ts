import {
  branch,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  labels,
  lesson,
  page,
  steps,
  story,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cells, row, shape, slots, web } from '../../structures/draw.ts'

const big = (n: number) => Math.round(n).toLocaleString('en-US')
// Ways up n steps, one or two at a time
const climb = (n: number) => {
  let a = 1,
    b = 1
  for (let i = 1; i < n; i++) [a, b] = [b, a + b]
  return b
}
// Ways through a square grid, only right and down
const routes = (n: number) => {
  let w = 1
  for (let i = 1; i < n; i++) w = (w * (n - 1 + i)) / i
  return w
}

export default {
  3086: lesson(
    [
      page(
        'Ten steps to the stage',
        `Behind the curtain, ten steps lead up to the stage. Timo sometimes takes one step at a time, and sometimes two. In how many different ways can you get up there?

You could try to list them all. 1, 1, 1 … or 2, 1, 1 … After a few minutes, you’ll be lost. But look at it from the top. How did Timo get to step 10? The last move came either from step 9 or from step 8. There’s nothing else. So the ways to 10 are the ways to 9 *plus* the ways to 8.`,
        shape(bars('1:1 2:2 3:3 4:5 5:8*'), 'Ways to each step. Eight is five plus three'),
      ),
      page(
        'From small to large',
        `So to know the last number, you need the two before it. And for those, the ones before them. Then why not simply begin at the bottom?`,
        walk(
          'Step 0=You’re standing at the bottom. There’s one way to do that: do nothing.|Step 1=Only one way: one step.|Step 2=From step 0 or from step 1. 1 + 1 is 2.|Step 3=From step 1 or from step 2. 1 + 2 is 3.|Step 10=Seven more additions, and you’re there: 89.',
          (i) =>
            shape(
              row(
                ['1* _ _ _ _', '1= 1* _ _ _', '1= 1= 2* _ _', '1 1= 2= 3* _', '13 21 34= 55= 89*'][i],
                '',
                { from: i < 4 ? 0 : 6 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Write it down, and never ask again',
        `That’s all there is to a method with an impressive name: [[dynamic programming]]. Richard Bellman came up with it in the 1950s, and he picked the name mostly because it sounded good.

It works when a large question is made of smaller ones, and when the *same* small ones come up again and again. In that case, answer each of them once, write it down, and look it up from then on. When you sort by halves, the two halves have nothing in common, so there’s nothing to look up. Here, everything overlaps.`,
        steps(
          'What’s the small question?|How does its answer follow from smaller ones?|What are the very first answers?|In which order do I fill the list?',
        ),
      ),
    ],
    [
      page(
        'What does a list save?',
        `Without the list, the program asks for step 8 twice, for step 7 three times, and for the first steps thousands of times.`,
        dial(
          'How many steps are there?',
          [2, 50, 10, 1],
          (n) =>
            `With {} steps, there are **${big(climb(n))}** ways. Without a list, a program asks **${big(2 * climb(n) - 1)}** questions. With a list, it’s ${n + 1}.`,
          (n) => shape(bars(`No_list:${2 * climb(n) - 1}! List:${n + 1}=`)),
        ),
      ),
      page(
        'Two ways to do it',
        `Both are right, and both answer every question only once. Take the one that feels easier to you. You can still change it later.`,
        compare(
          ':ask: From the top=Ask the large question, and keep notes. You already know this one: it’s memoization.',
          ':up: From the bottom=Fill a list from the first answer to the last. There are no calls, and you see all of it.',
        ),
      ),
    ],
  ),
  3087: lesson(
    [
      page(
        'The coins greedy couldn’t pay',
        `In unit 12, there was a country with coins of 1, 3 and 4. Largest coin first failed there. Trying all combinations works, but for large amounts, it takes forever. Now you have a third option.

Ask the same question as on the stairs: what was the *last* step? If you pay 6 cents, the last coin was a 1, a 3 or a 4. So before that, you had paid 5, 3 or 2 cents. Look up how many coins those need, take the smallest number, and add one.`,
        shape(
          row('0 1 2* 1* 2 2* ?+', '', { from: 0 }),
          'For 6 cents, look at 5, 3 and 2. The best one has 1 coin, so the answer is 2',
        ),
      ),
      page(
        'Which coin was the last one?',
        `You don’t have to know. That’s the beauty of it. You try all three, and it’s only a few additions.`,
        choose('a 1|a 3|a 4', [
          'If it was {}, there were 5 cents before. They need 2 coins, so it’d be 3.',
          'If it was {}, there were 3 cents before. They need 1 coin, so it’d be **2**. That’s the best one.',
          'If it was {}, there were 2 cents before. They need 2 coins, so it’d be 3. Here, greedy walked into the trap.',
        ]),
      ),
    ],
    [
      page(
        'Why may you trust the list?',
        `Say the best way to pay 10 ends with a 3. Then the coins before it pay 7, and they have to be the best way to pay *7*. If there were a better one, you could swap it in, and 10 would get better, too.

So the best answer is made of best answers. That’s called [[optimal substructure]], and it’s what you have to check before you fill a list. It isn’t always true. For the *longest* way through a maze without visiting a place twice, it fails, because the two halves get in each other’s way.`,
        code(
          'best = [0]\nfor n in range(1, pay + 1):\n  before = []\n  for c in coins:\n    if c <= n:\n      before.append(best[n - c])\n  best.append(1 + min(before))',
          [6],
          'Three coins, three looks, one minimum',
        ),
      ),
    ],
    [
      page(
        'Nearly the same program',
        `Two different questions about the same coins. Look at how little changes between them: the list, the order and the looks are all the same.`,
        flip(
          'How few?=For each amount: 1 plus the *smallest* of the numbers before it.',
          'How many ways?=For each amount: the *sum* of the numbers before it. Then 4 + 1 and 1 + 4 count as two ways.',
          shape(row('0 1 2 1 1 2 2 2 2 3 3*', '', { from: 0, wide: 6 })),
          shape(row('1 1 1 2 4 6 9 15 25 40 64*', '', { from: 0, wide: 6 })),
        ),
      ),
      page(
        'How long is the list?',
        `As long as the amount. That’s usually fine, but the unit matters a lot: in cents, every amount is a hundred times as long as in dollars.`,
        tiles(
          ':check: $20 in cents=2,000 places with three looks each. Done before you can blink.|:clock: A million dollars in cents=100 million places. That takes a minute and a lot of memory.|:zap: Large and simple=Pay most of it with the largest coin, and use the list only for the rest.',
        ),
      ),
    ],
  ),
  3088: lesson(
    [
      page(
        'Streets like a chessboard',
        `The Lantern is at the top left, and the train station is at the bottom right. All streets run straight, and you only go right or down. How many ways are there?

Put your finger on any corner. You came either from above or from the left. So the number of ways is the sum of those two. Along the edges, there’s only one way: straight ahead. Fill in the rest row by row, and the corner at the bottom right tells you the answer. It’s the stairs again, but in two directions.`,
        shape(
          cells('1 1 1 1/1 2 3* 4/1 3* 6+ 10/1 4 10 20', '', ''),
          'Six is three plus three. And for the whole map, it’s 20',
        ),
      ),
      page(
        'Ways and squares',
        `Make the grid larger, and the number of ways explodes, while the number of squares hardly grows. That’s the whole secret of this method.`,
        dial(
          'How large is the grid?',
          [2, 20, 5, 1],
          (n) =>
            `A grid of {} × ${n} has **${big(routes(n))}** ways. The table has only ${n * n} squares.`,
          (n) => shape(bars(`Ways:${Math.round(routes(n))}! Squares:${n * n}=`)),
        ),
      ),
    ],
    [
      page(
        'The cheapest instead of all',
        `Now every square costs something, and you want the cheapest way. What changes? Not the order, and not the two neighbors. Only what you *do* with them: instead of adding the two numbers, take the smaller one, and add what this square costs.

Notice what the table doesn’t do. It never decides early. It doesn’t say “going right looks good.” It keeps the best total for *every* square, and the decision is made at the very end. That’s the difference from greedy.`,
        shape(
          cells('0 2 9/3 11* ./9* 11+ .', '', ''),
          'This square costs 2. From the left, it’s 9 + 2, and from above, it’s 11 + 2',
        ),
      ),
    ],
    [
      page(
        'In which order do you fill it?',
        `There’s only one rule: when it’s a square’s turn, both numbers it needs have to be there already. Several orders manage that.`,
        choose('row by row|column by column|diagonal by diagonal|from the bottom right', [
          'Going {} works. Above and left are always done.',
          'Going {} works just as well. Above and left are done here, too.',
          'Going {} works, and all squares of one diagonal can be filled at the same time. Graphics cards like that.',
          'Going {} doesn’t work like this. You could turn the question around, though: how much is it *from* here to the end?',
        ]),
      ),
      page(
        'Cheap ways in other places',
        `The grid doesn’t have to be made of streets. Anything with rows and columns will do, as long as each step goes forward.`,
        labels(
          'stack',
          ':camera: Smaller pictures=Find the line of pixels from top to bottom that nobody will miss, and cut it out.|:globe: Stopovers=Each column is a day, and each row is a city.|:phone: Speech=Each column is a moment, and each row is a sound. The cheapest way is the most likely word.',
        ),
      ),
    ],
  ),
  3089: lesson(
    [
      page(
        'Back to the trunk',
        `Do you remember the bag from unit 12? Best value per kilo first, and it was wrong. And trying everything takes forever with 50 things. So let’s write it down.

But what’s the small question here? One number isn’t enough. You need two: *which things* may I use, and *how many kilos* are free? Together, they’re the [[state]]. So you get a table with a row for each thing and a column for each kilo. Each square holds the best value for exactly this case.`,
        shape(
          cells('0 0 0 0 0 0/0 0 6 6 6 6/0 0 6 7 7 13*', '0 1 2 3 4 5', '– Lamp Books'),
          'With lamp and books and 5 free kilos, the best is $13',
        ),
      ),
      page(
        'Take it, or leave it',
        `The coat weighs 5 kilos and is worth $13. There are 8 kilos free. Only two things can happen, and you look up both of them.`,
        flip(
          'Leave it=Then it’s as if there were no coat. Look in the row above, in the same column: $18.',
          'Take it=You get $13, and 3 kilos are left for the other things. In the row above, at 3 kilos, it says $7. Together: *$20*.',
          shape(cells('0 0 6 7 11 13 17 18 18*/_ _ _ _ _ _ _ _ 18=', '0 1 2 3 4 5 6 7 8', 'Drum Coat')),
          shape(cells('0 0 6 7* 11 13 17 18 18/_ _ _ _ _ _ _ _ 20=', '0 1 2 3 4 5 6 7 8', 'Drum Coat')),
        ),
      ),
    ],
    [
      page(
        'From a quadrillion to five thousand',
        `With 50 things, there are more than a quadrillion possible trunks. With 100 kilos, the table has 50 · 100 squares. That’s 5,000. Each of them takes two looks.

Where did all those possibilities go? Most of them were the same in the end. Say you’ve decided about 30 things and you have 12 kilos left. Then it doesn’t matter *how* you got there. Lamp and books, or just the coat: for what’s still to come, only the 12 kilos count. So thousands of ways end in the same square.`,
        shape(
          web(
            'Lamp,_books:0:0 Coat:0:2 12_kg_left:2:1*',
            'Lamp,_books>12_kg_left Coat>12_kg_left',
            '',
            150,
          ),
          'Two different beginnings, one and the same square',
        ),
      ),
    ],
    [
      page(
        'Kilos or grams?',
        `The table needs a column for each unit. So how exactly do you want to weigh? 50 things, and a trunk for 100 kilos.`,
        choose('whole kilos|grams|milligrams', [
          'With {}, there are 5,000 squares. No time at all.',
          'With {}, there are 5 million squares. Still fine, maybe a second.',
          'With {}, there are 5 billion squares. The same trunk, and suddenly it doesn’t work anymore.',
        ]),
      ),
      page(
        'One table, many questions',
        `Small changes in the loop answer very different questions. Here’s what to change, and when. The rest of the program stays as it is.`,
        cheat(
          'The trunk',
          'Each thing once: fill from the right to the left|As often as you like: fill from the left to the right|Exactly full: begin with “impossible” instead of 0|How many ways: add instead of taking the larger one|Just yes or no: one bit per column',
        ),
      ),
    ],
  ),
  3090: lesson(
    [
      page(
        'Did you mean “lantern”?',
        `Somebody searches for “latern.” A person sees at once what’s meant. How would a program? It needs a number that says how far apart two words are.

Count the changes. You may change a letter, take one out, or put one in. From “latern” to “lantern,” it takes one: put in an n. From “pattern” to “lantern,” it takes two. The smallest number of changes is called the [[edit distance]]. Vladimir Levenshtein described it in 1965, when it was about repairing signals that got damaged on the way.`,
        shape(
          row('l a _/n* t e r n', '', { from: false }),
          'One letter is missing. So the distance is 1',
        ),
      ),
      page(
        'Look at the last letters',
        `As always: what was the last step? If the last letters are the same, there’s nothing to do. If not, there are three options.`,
        choose(
          'change it|take it out|put it in',
          [
            'You {}. Then both words without their last letter are left. That’s the square diagonally above.',
            'You {}. Then the first word is one letter shorter. That’s the square right above.',
            'You {}. Then the second word is one letter shorter. That’s the square on the left.',
          ],
          (i) => shape(cells(['3* ·/· ?+', '· 4*/· ?+', '· ·/2* ?+'][i], '', '')),
        ),
      ),
    ],
    [
      page(
        'A table for two words',
        `One word runs along the top, and the other one down the side. Each square answers a small question: how far is it from the *beginning* of one word to the beginning of the other?

The first row is easy. From nothing to “cap,” you put in three letters. Then you go on row by row, and each square asks three neighbors. For two words with seven letters, that’s 64 squares. For two texts with a thousand letters each, it’s a million, and that still takes less than a second.`,
        shape(
          cells('0* 1 2 3/1 0* 1 2/2 1 1* 2/3 2 2 1*', '– c a p', '– c u p'),
          'From “cup” to “cap”: change one letter in the middle',
        ),
      ),
    ],
    [
      page(
        'The same table elsewhere',
        `What counts as a change, and how much does it cost? That depends on what you compare. The table itself is always the same.`,
        choose('a spell checker|genes|two versions of a file|a phone keyboard', [
          'For {}, every change costs 1. Then it suggests the words with the smallest distance.',
          'For {}, some changes are more likely than others, so they’re cheaper. Biologists find related genes like that.',
          'For {}, whole lines are compared, and changing a line counts as taking one out and putting one in.',
          'For {}, hitting the key next to the right one costs less than hitting one far away.',
        ]),
      ),
      page(
        'Before you build it',
        `A few things people often find out too late. They’re all easy to do if you know about them from the start.`,
        table(
          'Do this|Because\nKeep only two rows|you just want the number\nCompare lengths first|5 and 12 letters are at least 7 apart\nStop early|beyond 2 changes, nobody looks\nAllow swaps|“teh” is one slip, not two',
        ),
      ),
    ],
  ),
  3091: lesson(
    [
      page(
        'Only upward',
        `Ten cards lie in a row: 5, 8, 2, 7, 9, 3, 6, 1, 4, 10. Pick some of them from left to right, so that each one is larger than the one before. They don’t have to be neighbors. How many can you get?

5, 8, 9, 10 makes four. So does 2, 3, 6, 10. Is five possible? You could try all selections, and there are 1,024. For a hundred cards, that’s hopeless. A selection like this is called a [[subsequence]], and you’re looking for the longest one that goes up.`,
        shape(row('5* 8 2 7* 9* 3 6 1 4 10*', '', { from: false }), 'One climb with four cards'),
      ),
      page(
        'The best climb that ends here',
        `What’s the small question? Not “the best climb up to here,” but “the best climb that *ends* with this card.” Then the next card knows if it may go on top.`,
        walk(
          '5=The first card. A climb of 1.|8=Larger than the 5. So 1 + 1 makes 2.|2=Nothing before it is smaller. So it starts again with 1.|7=It can follow the 5 or the 2. That makes 2.|9=It can follow the 8 or the 7, and both have a 2. So 3.|10=Larger than everything. The best one before it has 3, so it’s 4.',
          (i) => {
            const c = ['5/1', '8/2', '2/1', '7/2', '9/3', '3/2', '6/3', '1/1', '4/3', '10/4'],
              at = [0, 1, 2, 3, 4, 9][i]
            return shape(
              row(
                c.map((x, k) => (k === at ? x + '*' : k < at ? x : x.split('/')[0] + '-')).join(' '),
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
        'The trick with the piles',
        `It gets faster, and the way to do it looks like a card game. Put each card on the first pile whose top card is larger. If there isn’t any, begin a new pile on the right.

The cards on one pile go *down*. So a climb can take at most one card from each pile, and it can’t be longer than the number of piles. And there really is one that long: each card had a smaller one on the pile to its left when it was dealt. The method is called [[patience sorting]].`,
        shape(
          slots('1=5- 2- 1=|2=8- 7- 3=|3=9- 6- 4=|4=10=', true, 'Four piles'),
          'The newest card of each pile is on the right. They always go up from pile to pile',
        ),
      ),
    ],
    [
      page(
        'What do the piles save?',
        `The simple version compares each card with all the cards before it. With the piles, you only cut the row of top cards in half a few times.`,
        dial(
          'How many cards?',
          '100|*1000|10000|1000000',
          (n) =>
            `For {} cards, the simple version compares about **${big((n * n) / 2)}** times. With the piles, it’s at most ${big(n * Math.ceil(Math.log2(n)))}.`,
        ),
      ),
      page(
        'Who needs a longest climb?',
        `It sounds like a puzzle, but it turns up whenever you want to keep as much as possible the way it is.`,
        story(
          'A list on a screen=Somebody reorders it. Which rows can stay, so that as few as possible have to move?|Books on a shelf=The ones in the longest climb stay. All the others get taken out and put back.|Boxes in boxes=Sort them by width, and look for the longest climb in the heights.',
          (i) => shape(row(['1= 2= 5 3= 4=', '3 1= 4= 2 6=', '2= 5 3= 4= 6='][i], '', { from: false })),
        ),
      ),
    ],
  ),
  3092: lesson(
    [
      page(
        'Nice number, but what do I pack?',
        `The table says that the best trunk is worth $20. Ines looks at it and isn’t happy.

That’s a typical moment with this method. You filled everything in, and the answer is a *number*. But people want to know what to do: which coins, which way, which things. The good news is that you don’t need to calculate anything again. Everything’s in the table already. You just have to read it from the end to the beginning.`,
        talk(
          'Ines: Twenty dollars! Great. And what do I put in?|Timo: No idea. The table only says 20.|Vesna: Then ask it where the 20 came from.',
        ),
      ),
      page(
        'Two questions per row',
        `Start in the corner at the bottom right. Is the number the same as the one above it? Then this thing isn’t in the trunk.`,
        walk(
          'Coat: 20=Above it, there’s 18. So the coat *is* in. Go 5 kilos to the left: 3 kilos remain.|Drum: 7=Above it, there’s a 7 as well. So no drum. Go straight up.|Books: 7=Above it, there’s a 6. So the books are in. Go 3 kilos to the left: nothing remains.|Lamp: 0=Above it, there’s a 0. No lamp. Done: coat and books.',
          (i) =>
            shape(
              cells(
                [
                  '0 6 7 13 13/0 6 7 18 18*/0 6 7 19 20+',
                  '0 6 7* 13 13/0 6 7+ 18 18/0 6 7 19 20=',
                  '0 6* 6 6/0 7+ 7 13/0 7= 11 13',
                  '0* 0 0 0/0+ 6 6 6/0= 6 7 13',
                ][i],
                ['0 2 3 7 8', '0 2 3 7 8', '0 3 4 5', '0 2 3 5'][i],
                ['Books Drum Coat', 'Books Drum Coat', 'Lamp Books Drum', '– Lamp Books'][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Read it, or write it down?',
        `There are two ways to get the solution out. You can look at the finished table and work out each step again, like you just did. Or you write down your decision at the moment you make it: next to each number, a small arrow to where it came from.

The arrows take more memory, but the way back is as simple as following signs. It’s the same idea as the breadcrumbs in the yard, and as the note “came from” on the quickest way.`,
        compare(
          ':undo: Work it out=No extra memory. You need the whole table, and the same rules once more.',
          ':flag: Keep arrows=One small note per square. Then you only follow them, and there’s less to get wrong.',
        ),
      ),
    ],
    [
      page(
        'What if it isn’t that simple?',
        `On the way back through the table, three things can surprise you. None of them is bad if you know what to do.`,
        choose('two ways are equal|there’s only one row left|you need all solutions', [
          'If {}, take either one. Both are perfect. But decide on a rule, so that you get the same answer each time.',
          'If {}, you can’t read the way back. You saved memory, and that’s the price.',
          'If {}, go both ways wherever they’re equal. Careful: there may be millions of them.',
        ]),
      ),
      page(
        'Always check the answer',
        `A solution that you can touch has one more advantage: you can test it. Add everything up again, and compare.`,
        table(
          'Ask|In our example\nIs it allowed?|5 + 3 is 8 kilos. Fits\nIs it worth that much?|13 + 7 is 20. Right\nWas anything used twice?|one coat, one pile of books',
        ),
      ),
    ],
  ),
  3093: lesson(
    [
      page(
        'Nobody tells you the trick',
        `In every lesson of this course, you knew which trick was coming. Out there, you don’t. Somebody says: “The program is slow,” or “We need a plan for Saturday.” So how do you find the right idea?

Ask about the problem first, and not about the solution. How many are there? Is something in order already, or could you sort it? Do you need any answer, or the best one? With only these three questions, you can rule out most of the methods. Often, there’s just one left.`,
        branch(
          'How many?{up to 20~try them all;more~Any answer, or the best?{any~sort, search, halve;best~greedy, or a table}}',
        ),
      ),
      page(
        'Listen for the key word',
        `Most problems give themselves away, if you know what to listen for. Pick a sentence, and see what it points to.`,
        choose('it’s sorted|the nearest|how many are bigger|the best|fits together', [
          'You hear {}. Think of cutting in half, or of two fingers from both ends.',
          'You hear {}. Think of rings on the water, or of the nearest place first.',
          'You hear {}. Think of merging, and of counting along the way.',
          'You hear {}. Try greedy, and look for a counterexample. If you find one, fill a table.',
          'You hear {}. Think of trying and taking back, with the hardest place first.',
        ]),
      ),
    ],
    [
      page(
        'The size tells you a lot',
        `A computer does about a hundred million simple steps per second. So as soon as you know how many things there are, you also know what you can afford. This table is worth remembering, because it works in both directions.

If there are only 15 things, somebody expects you to try everything. If there are 200,000, then comparing all pairs is out, and you’ll probably have to sort. People who solve such problems a lot look at this number before they’ve even read the rest.`,
        table(
          'How many|You can afford\n10|all orders\n20|all selections\n500|three loops\n10,000|all pairs\n1,000,000|sorting\n100,000,000|one look at each',
        ),
      ),
    ],
    [
      page(
        'One problem, from start to finish',
        `Acts want to be on stage, and each one pays a different price. One stage, and as much money as possible. What do you do?`,
        walk(
          'Start simple=Try everything for four acts on paper. Now you have a right answer to compare with.|Try greedy=Whoever pays the most? One long expensive act blocks three good ones. Counterexample found.|The last step=Sort by the end. The last act is either in the program or not. Take it or leave it!|Write it down=One number per act: the most money up to here. If it’s in, look up the last act that still fits before it.|Check=Compare with trying everything, for a few hundred small evenings.',
          (i) =>
            shape(
              row(
                ['4/acts*', '9/long! 5 5 5', '12/leave 14/take*', '5 7 12 12 14*', '14/table= 14/all='][
                  i
                ],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'The whole course on one card',
        `You came in to learn a few tricks. These are the sentences that stay. Everything else, you can look up.`,
        cheat(
          'Lantern rules',
          'Trust it: find the sentence that stays true|Count: how does it grow, and not how fast is it today|Sorted: half of the work is done|Halves: split, solve, put together|Ways: nearest first, and never the same place twice|Greedy: only with a proof|Stuck: take it back, and stop early|Again and again: write it down once',
        ),
      ),
    ],
  ),
}
