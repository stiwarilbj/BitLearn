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
  page,
  race,
  steps,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, curve, plane, row, shape, spans, tree } from '../../structures/draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')
const log = Math.log2
// A few stars with two that are really close
const sky = '10:30 18:72 24:14 30:52 37:80 42:28 47:58 53:61 60:18 66:82 71:40 80:64 87:24 92:78'

export default {
  3023: lesson(
    [
      page(
        'Two people, one pile',
        `Ines and Oskar have each sorted half of the tickets. Now it should be one pile. Do they have to start all over again?

No. They hold their piles next to each other and only look at the top ones. The smaller one goes down, and the next ticket appears. This is called [[merging|merge]], and it’s the friendliest step in all of sorting: nobody ever has to search for anything.`,
        shape(
          [
            cards('5* 6 9', '', { from: false, name: 'Ines' }),
            cards('4* 7 8', '', { from: false, name: 'Oskar' }),
            cards('1= 2= 3=', '', { from: false, name: 'Together' }),
          ],
          'The next one is either the 5 or the 4. Nothing else is possible',
        ),
      ),
      page(
        'Card by card',
        `Two little piles, 2 6 and 3 4. Watch which one gets to put down its card, and when it ends.`,
        walk(
          '2 or 3?=The 2 is smaller. It goes down.|6 or 3?=Now the 3.|6 or 4?=Then the 4, from the same pile.|Only the 6 is left=No question anymore. Whatever is left is in order and larger than everything on the table. Put it down in one go.',
          (i) =>
            shape([
              cards(['2* 6', '6*', '6*', '6*'][i], '', { from: false }),
              cards(['3* 4', '3* 4', '4*', '_'][i], '', { from: false }),
              cards(['_', '2=', '2= 3=', '2= 3= 4='][i], '', { from: false }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Every look puts a card down',
        `With each comparison, one card finds its place for good. So nine cards need at most eight comparisons, because the last one doesn’t need any.

That’s n steps for n cards. For two sorted piles with half a million cards each, it’s a million steps. If you just threw them together and sorted again, it would be about twenty times as much. There’s one price: you need a free table to put the result on.`,
        columns('Merge them:1000000|Sort them again:20000000', 'steps', ''),
      ),
    ],
    [
      page(
        'What if both are equal?',
        `Both piles show a seven. It doesn’t matter for the order. But it matters for the promise that equal cards stay in the order they had.`,
        flip(
          'The left one first=The left pile lay in front of the right one. So its seven was first before, and it’s first now. The sort is stable.',
          'The right one first=The numbers are in order, but the two sevens have traded places. It’s one sign in the code: `<` instead of `<=`.',
          shape([
            cards('7♥* 9♠', '', { from: false }),
            cards('7♣ 8♦', '', { from: false }),
            cards('3♣ 7♥=', '', { from: false }),
          ]),
          shape([
            cards('7♥ 9♠', '', { from: false }),
            cards('7♣* 8♦', '', { from: false }),
            cards('3♣ 7♣!', '', { from: false }),
          ]),
        ),
      ),
      page(
        'Where two lists meet',
        `Merging is useful on its own, without any sorting around it. Whenever two lists are in order already, one walk through both is enough.`,
        tiles(
          ':clock: Logs=Each of twenty servers writes down what happened and when. Merge them by time, and you can read the whole story.|:database: Joins=Customers by number, orders by number. Walk through both, and each order finds its customer.|:mail: Feeds=The latest from everybody you follow, newest first. Each of those lists was in order already.',
        ),
      ),
    ],
  ),
  3024: lesson(
    [
      page(
        'Let somebody else sort the halves',
        `Vesna has to sort 52 cards. Vesna gives one half to Ines, and the other one to Oskar. “Call me when they’re in order.” Then Vesna merges them.

And how does Ines sort 26 cards? By giving 13 to Pia, and 13 to Timo. At some point, somebody gets a single card and says: “Done.” That’s [[merge sort]]. John von Neumann wrote it down in 1945, before there was a computer that could run it.`,
        shape(
          tree('(52 (26 (13 … …) (13 … …)) (26 (13 … …) (13 … …)))', '', { calls: true }),
          'Nobody in this picture sorts anything. They split, they wait, and they merge',
        ),
      ),
      page(
        'Down and up again',
        `Four cards, from the first cut to the last merge. The cutting does nothing useful. All the work happens on the way back.`,
        walk(
          'Cut=7 2 and 9 4. Nobody has compared anything yet.|Cut again=Four single cards. Each of them is in order, whatever it is.|Merge pairs=7 and 2 become 2 7. 9 and 4 become 4 9. Two comparisons.|Merge again=2 7 and 4 9 become 2 4 7 9. Three more comparisons, and it’s over.',
          (i) =>
            shape(
              tree(
                [
                  '(7_2_9_4* (7_2 · ·) (9_4 · ·))',
                  '(7_2_9_4 (7_2* 7= 2=) (9_4* 9= 4=))',
                  '(7_2_9_4 (2_7= 7 2) (4_9= 9 4))',
                  '(2_4_7_9= (2_7 7 2) (4_9 9 4))',
                ][i],
                '',
                { calls: true },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Split, trust, combine',
        `This plan works for far more than sorting. It’s called [[divide and conquer]], and nearly everything in this unit is made of these three steps.`,
        labels(
          'stack',
          ':scissors: Split=Cut the problem into smaller ones of the same kind. Here, two halves.|:users: Trust=Each of them gets solved in the same way. Don’t follow them down.|:link: Combine=Build the answer out of the smaller answers. This is where the idea is. Here, it’s merging.',
        ),
      ),
    ],
    [
      page(
        'From days to seconds',
        `Cutting in half can be done log n times, and each time, all n cards get merged once. That makes n · log n.`,
        dial(
          'Cards',
          '8|64|*1000|1000000',
          (n) =>
            `For {} cards, it’s about ${say(n * log(n))} steps. Picking the smallest each time takes ${say((n * (n - 1)) / 2)}, so that’s **${say((n - 1) / 2 / log(n))} times** as many.`,
          (n) =>
            columns(`In halves:${Math.round(n * log(n))}|Smallest first:${(n * (n - 1)) / 2}`, '', ''),
        ),
      ),
      page(
        'What you pay for it',
        `It’s quick on every deck, it’s stable, and it’s easy to believe. So why isn’t this the end of the course? Because of a few small things that add up.`,
        compare(
          ':check: Good=No unlucky decks. Equal cards stay in order. It only walks through lists, so it also works for chains and for files.',
          ':x: Not so good=It needs a second table as large as the first one. And for ten cards, all that splitting isn’t worth it.',
        ),
      ),
    ],
  ),
  3025: lesson(
    [
      page(
        'Cut the building into floors',
        `How do you add up the work of a function that calls itself all over the place? Not call by call. That way, you’d get lost.

Go *floor by floor*. At the top, there’s one pile with 64 cards. Below it, two with 32, and then four with 16. Draw each pile as wide as it is, and something becomes obvious. Every floor is exactly as wide as the one above. This picture is called a [[recursion tree]].`,
        shape(
          spans(
            'Floor 1:0-64*|Floor 2:0-32* 32-64*|Floor 3:0-16* 16-32* 32-48* 48-64*|Floor 4:0-8* 8-16* 16-24* 24-32* 32-40* 40-48* 48-56* 56-64*',
            64,
            'cards',
          ),
          'More and smaller piles, but always 64 cards',
        ),
      ),
      page(
        'Width times height',
        `Each floor costs n. So all you need is the number of floors, and you know how to count halvings.`,
        dial(
          'Cards',
          '16|*64|1024|1000000',
          (n) =>
            `{} cards can be halved ${Math.round(log(n))} times, so there are ${Math.round(log(n))} floors with work on them. ${say(n)} · ${Math.round(log(n))} = **${say(n * Math.round(log(n)))}** steps.`,
          (n) => columns(`Width:${n}|Floors:${Math.round(log(n))}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'It doesn’t have to be the middle',
        `Say one side always gets three quarters, and the other one only a quarter. It looks bad. But still, no floor can have more than n cards on it.

Only the height changes. Three quarters of three quarters of three quarters: even the largest pile shrinks quickly. For a million cards, that’s 48 floors instead of 20, and the lower ones are nearly empty. All in all, it’s about a quarter more work.`,
        shape(
          spans(
            'Floor 1:0-64*|Floor 2:0-48* 48-64*|Floor 3:0-36* 36-48* 48-60* 60-64*|Floor 4:0-27* 27-36* 36-45* 45-48* 48-57* 57-60* 60-63* 63-64',
            64,
            'cards',
          ),
          'Three quarters and one quarter, four times in a row',
        ),
      ),
    ],
    [
      page(
        'A share or a single card?',
        `There’s one way to cut that really ruins it. It’s easy to confuse with an uneven cut, so compare the two.`,
        flip(
          'A tenth=However large the pile is, a tenth of it goes. After seven cuts, more than half is gone. So the number of floors is still some multiple of log n.',
          'One card=The pile shrinks by 1 on every floor. Then there are n floors, and the sum is n + (n − 1) + … That’s n² again.',
          shape(curve({ 'cards left': (n) => 64 * 0.9 ** n }, [0, 40], 'floors', 'cards')),
          shape(curve({ 'cards left': (n) => 64 - n }, [0, 40], 'floors', 'cards')),
        ),
      ),
      page(
        'The same thing as a formula',
        `In books, you’ll see it like this. T(n) is the time for n cards: two times the time for half of them, plus n steps for the merging. T stands on both sides, just like the function that calls itself.

A formula like this is a [[recurrence]]. Don’t let it scare you. It’s the recursion tree, written down in one line.`,
        formula('T(n):n cards|=|2 · T(n/2):two halves|+|n:merging'),
      ),
    ],
  ),
  3026: lesson(
    [
      page(
        'Nobody really needs the saw',
        `All that cutting in merge sort ends in the same place every time: with single cards. So why not start there?

Take neighbors and merge them. Then merge pairs, then fours, then eights. It’s a plain loop that doubles, with the same comparisons as before, and no function ever calls itself. This is merge sort from the bottom, or [[bottom-up]].`,
        shape(
          [
            cards('7* 2* 9+ 4+ 1* 8* 5+ 3+', '', { from: false }),
            cards('2* 7* 4* 9* 1+ 8+ 3+ 5+', '', { from: false }),
            cards('2* 4* 7* 9* 1* 3* 5* 8*', '', { from: false }),
            cards('1= 2= 3= 4= 5= 7= 8= 9=', '', { from: false }),
          ],
          'Cards with the same color get merged in the next round',
        ),
      ),
      page(
        'How many pieces to begin with?',
        `Each round halves the number of pieces. So it pays to begin with fewer of them, and real lists often help you with that.`,
        choose(
          'in a complete mess|three old lists, one after the other|in order, with ten new entries|in order already',
          [
            'A list that’s {} falls into pieces of about two. For a million entries, that’s 19 rounds.',
            'A list that’s {} has three pieces. Two rounds, and it’s done.',
            'A list that’s {} at the end has one huge piece, and a few tiny ones. That’s hardly any work.',
            'A list that’s {} is a single piece. One walk through it, and you know that there’s nothing to do.',
          ],
        ),
      ),
    ],
    [
      page(
        'The sort inside Python',
        `In 2002, Tim Peters built a sort for Python that looks for such pieces first. Each is called a [[run]]. If a run goes down instead of up, it simply gets turned around. If it’s too short, the next few cards slide in until it has at least 32 or so. Then the runs get merged.

It’s known as Timsort. Java and Android took it over for lists of objects, and newer versions of Python still use its runs.`,
        shape(
          spans(
            'In the list:0-9_up* 9-14_down! 14-16+ 16-27_up*|After:0-9_up* 9-14_up= 14-16+ 16-27_up*',
            27,
            'places',
          ),
          'The run that goes down gets turned around',
        ),
      ),
    ],
    [
      page(
        'One new name in the phone book',
        `A list with a million names, in order, and one new name at the end. Two ways to get it back in order.`,
        race(
          'Look for runs first:2000000|From single cards:10500000',
          'steps',
          'Finding the runs takes one walk through the list, and merging takes another one. The plain version merges twenty times, although nearly everything was fine from the start.',
        ),
      ),
      page(
        'From the top or from the bottom?',
        `Both do the same merges, more or less. The recursion is easier to write without a mistake. The loop needs no pile of calls, and it can start with whatever pieces are there.`,
        table(
          'Question|From the top|From the bottom\nWritten as|recursion|loop\nStarts with|the whole deck|single cards or runs\nCalls waiting|log n|none\nNearly in order?|same work|far less, with runs\nVery large files|awkward|natural',
        ),
      ),
    ],
  ),
  3027: lesson(
    [
      page(
        'One jump, four answers',
        `How many pairs of cards are the wrong way around? You could look at all of them. For a million cards, that’s half a trillion pairs.

Now look at a merge. The 2 from the right pile goes first. It jumps over *everything* that’s still on the left: 5, 6, 8 and 9. That’s four wrong pairs, found with a single comparison.`,
        shape(
          [
            row('5! 6! 8! 9!', '', { from: false, name: 'Still in the left pile' }),
            row('2* 7', '', { from: false, name: 'Right pile' }),
          ],
          'Each red one is larger than the 2, and it came before the 2',
        ),
      ),
      page(
        'Count while you merge',
        `Left pile 3 7, right pile 2 4. Every time a card comes from the right, add the number of cards that are still on the left.`,
        walk(
          'The 2 from the right=Two cards are still on the left, the 3 and the 7. **+2**|The 3 from the left=It jumps over nobody. +0|The 4 from the right=Only the 7 is still on the left. **+1**|The 7 is left=Done. Three pairs were the wrong way around: 3 and 2, 7 and 2, 7 and 4.',
          (i) =>
            shape([
              cards(['3! 7!', '3* 7', '7!', '7*'][i], '', { from: false }),
              cards(['2* 4', '4', '4*', '_'][i], '', { from: false }),
              cards(['_', '2=', '2= 3=', '2= 3= 4='][i], '', { from: false }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Left, right, and across',
        `Why isn’t any pair forgotten? Every pair of cards is in one of three places. Both are in the left half, or both in the right half, or there’s one on each side.

The two recursive calls count the first two kinds. The merge counts the third. No pair is in two places, so nothing’s counted twice. Ask for these three kinds whenever you cut something in half.`,
        formula('2:both left|+|1:both right|+|3:across|=|6:in total'),
      ),
    ],
    [
      page(
        'Worth the trouble?',
        `For a short list, just look at all pairs. It’s two loops, and nobody can get it wrong. Then the list grows.`,
        dial(
          'Entries',
          '10|*1000|100000|1000000',
          (n) =>
            `With {} entries, there are ${say((n * (n - 1)) / 2)} pairs. Counting while you merge takes about **${say(n * log(n))}** steps. ${
              n === 10
                ? 'So leave it.'
                : n === 1000
                  ? 'Fifty times less.'
                  : 'The pairs would take minutes or hours, and this takes a second.'
            }`,
          (n) =>
            columns(`All pairs:${(n * (n - 1)) / 2}|While merging:${Math.round(n * log(n))}`, '', ''),
        ),
      ),
      page(
        'Other questions for the same trick',
        `Whenever a question is about pairs, and about what came first, think of this. You get the answer for free while you’re sorting anyway.`,
        tiles(
          ':users: Two tastes=How many pairs of songs do two people see differently? Few means similar.|:star: Good results?=Compare the order of a search engine with the order that people prefer.|:flag: The race=How many times did somebody overtake? Each pair that changed its order is at least once.',
        ),
      ),
    ],
  ),
  3028: lesson(
    [
      page(
        'The way you learned it in school',
        `47 times 32. You multiply every digit with every digit, and then you add up. Two digits times two digits makes four small multiplications.

As a picture, it’s a rectangle, cut into four parts. Each of them is easy, and together, they’re 1,504. So far, so good. But with a thousand digits each, it’s a million small multiplications.`,
        shape(cells('1,200* 80/210 14*', '30 2', '40 7'), '1,200 + 80 + 210 + 14 = 1,504'),
      ),
      page(
        'Every digit with every digit',
        `Nobody needs a thousand digits? Many secure connections on the web begin with numbers that have hundreds of them. So every bit of speed helps.`,
        dial(
          'Digits',
          '2|10|100|*600|10000',
          (n) =>
            `With {} digits, it’s ${say(n * n)} small multiplications. Twice the digits would be **four times** as many.`,
          (n) => columns(`Digits:${n}|Multiplications:${n * n}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'One week in 1960',
        `In Moscow, the famous Andrey Kolmogorov told his audience that there’s surely no faster way. People had multiplied like this for thousands of years. Anatoly Karatsuba, 23 years old, sat in the room. A week later, Karatsuba had one.

You don’t need 80 and 210 separately. You only need their *sum*. And that one comes for free, if you multiply (4 + 7) by (3 + 2) and take away what you already have.`,
        formula('11 · 5:one product|−|12:4 · 3|−|14:7 · 2|=|29:the middle'),
      ),
    ],
    [
      page(
        '47 times 32, with three',
        `Three small multiplications instead of the four from school. The price is a few additions and subtractions, and those are easy.`,
        walk(
          'The left digits=4 · 3 = **12**. That counts hundreds, so 1,200.|The right digits=7 · 2 = **14**. That counts ones.|The sums=4 + 7 is 11, and 3 + 2 is 5. 11 · 5 = **55**. This has all four parts in it.|Take away=55 − 12 − 14 = 29. That counts tens, so 290. And 1,200 + 290 + 14 = **1,504**.',
          (i) =>
            shape(
              cells(['12* ?/? ?', '12= ?/? 14*', '12* 8*/21* 14*', '12= 8*/21* 14='][i], '3 2', '4 7'),
            ),
        ),
      ),
      page(
        'Small savings, all the way down',
        `One multiplication less is nothing. But the halves are numbers too, so the trick works for them as well, and for their halves. On each floor, you save a quarter *of what’s left*.

Instead of n², it’s about n to the power of 1.58. Python switches to this way by itself once numbers get really long. And since 2019, we know a way with n · log n steps. It only pays off for numbers that nobody will ever need.`,
        shape(
          curve(
            { 'four halves': (n) => n * n, 'three halves': (n) => n ** 1.585 },
            [1, 64],
            'digits',
            'multiplications',
          ),
        ),
      ),
    ],
  ),
  3029: lesson(
    [
      page(
        'Three kinds of buildings',
        `Every recursion that cuts its problem into equal parts is a building with floors. What matters is where the people work.

In some, it’s all at the top, and the lower floors are nearly empty. In others, the top is quiet, and the ground floor is packed. And now and then, every floor has the same number of people. To find out how fast an algorithm is, find out which building you’re in.`,
        shape(
          [
            bars('1:64* 2:32 3:16 4:8 5:4 6:2', undefined, 64),
            bars('1:30* 2:30* 3:30* 4:30* 5:30* 6:30*', undefined, 64),
            bars('1:2 2:4 3:8 4:16 5:32 6:64*', undefined, 64),
          ],
          'Work on floors 1 to 6: heavy at the top, the same everywhere, heavy at the bottom',
        ),
      ),
      page(
        'Four you already know',
        `Look at the number of calls and at the own work, and you know right away which building it is.`,
        choose(
          'looking in the middle|merge sort|counting a tree|multiplying in four parts',
          [
            'For {}: one half, and one step of work. Every floor has one step, so it’s log n.',
            'For {}: two halves, and n steps of work. Every floor has n, so it’s n · log n.',
            'For {}: two halves, and one step of work. 1, 2, 4, 8 … The bottom floor wins, and it’s n.',
            'For {}: four halves, and n steps of work. Each floor has twice the work of the one above. It’s n².',
          ],
          (i) =>
            shape(
              bars(
                [
                  '1:1* 2:1* 3:1* 4:1* 5:1*',
                  '1:16* 2:16* 3:16* 4:16* 5:16*',
                  '1:1 2:2 3:4 4:8 5:16*',
                  '1:16 2:32 3:64 4:128 5:256*',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'One number decides',
        `How much work does a floor have, compared with the one above? More calls make it more. Smaller pieces make it less. With half the size, a piece needs half the time if the own work is n, and a quarter if it’s n².

Multiply the two. If it’s less than 1, the top wins. At exactly 1, all floors are equal. Above 1, the bottom wins. In books, this is the [[master theorem]].`,
        formula('4:calls|×|½:work per piece|=|2:next floor'),
      ),
    ],
    [
      page(
        'Forget everything but one floor',
        `Say the top floor has 100 steps, and there are ten floors in total. How much is it altogether? It depends on how one floor compares with the next.`,
        choose(
          'half of|the same as|twice',
          [
            'If each floor has {} the one above, it’s 100 + 50 + 25 + … and that never gets past **200**. You can forget everything but the top.',
            'If each floor has {} the one above, it’s ten times 100, so **1,000**. This is where the log n comes from.',
            'If each floor has {} the one above, the last one alone has 51,200, and all of them have about **102,000**. So you can forget everything but the bottom.',
          ],
          (i) =>
            shape(
              bars(
                Array.from(
                  { length: 10 },
                  (_, f) =>
                    `${f + 1}:${Math.round(100 * [0.5, 1, 2][i] ** f)}${(i === 0 && !f) || i === 1 || (i === 2 && f === 9) ? '*' : ''}`,
                ).join(' '),
              ),
            ),
        ),
      ),
      page(
        'Your quick reference',
        `You don’t have to remember the theorem. Write down the work of the first two floors, and compare. That takes ten seconds, and it even works if the pieces aren’t halves.`,
        cheat(
          'Compare two floors',
          'Gets less: The top floor is the answer. Example: two halves and n² of own work give n²|Stays the same: One floor times log n. Example: merge sort|Gets more: Count the pieces at the bottom. Two calls give n, three give n^1.58, four give n²|One less each time: Not this building. Add up n + (n − 1) + … instead',
        ),
      ),
    ],
  ),
  3030: lesson(
    [
      page(
        'Which two are too close?',
        `On a radar screen, there are a thousand planes, and somebody has to find the two that are closest to each other. Every second.

With all pairs, that’s half a million distances each time. Sorting doesn’t help right away, because a plane has two numbers. Two of them can be next to each other from left to right, and still be far apart from top to bottom.`,
        shape(
          plane(sky.replace('47:58', '47:58*').replace('53:61', '53:61*'), '', 200),
          'With fourteen dots, your eyes need half a second. A program has to check 91 pairs',
        ),
      ),
      page(
        'Cut the sky in two',
        `Sort them from left to right, cut in the middle, and trust that both halves get solved. What’s still missing after that?`,
        walk(
          'The left half=The closest two on this side are 18 apart.|The right half=Here, they’re a bit more than 18 apart. So 18 is the best so far.|The strip=A pair across the cut only matters if it’s closer than 18. So both have to be within 18 of the cut. The others can’t win anymore.|Across=In the strip, there’s a pair with a distance of 6.7. It wins. You’d have missed it if you’d only looked at the halves.',
          (i) =>
            shape(
              plane(
                sky
                  .split(' ')
                  .map((p) => {
                    const x = parseInt(p)
                    return (
                      p +
                      (i === 0
                        ? x < 50
                          ? '*'
                          : ''
                        : i === 1
                          ? x > 50
                            ? '*'
                            : ''
                          : i === 2
                            ? x > 32 && x < 68
                              ? '*'
                              : ''
                            : x === 47 || x === 53
                              ? '='
                              : '')
                    )
                  })
                  .join(' '),
                '',
                190,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why the strip is cheap',
        `There could be many dots in the strip. Do you have to compare all of them with each other? No, and the reason is lovely.

Say the best distance so far is 20. Then on each side, no two dots are closer than that, so they can’t be crowded. In a small box around a dot, there’s only room for a handful of others. Sort the strip from top to bottom, and compare each dot with the next seven. More can’t fit.`,
        shape(
          plane('40:14* 18:28 38:36 22:50 57:21! 61:42 44:57', '', 190, '', { size: 70 }),
          'Only the red one is close enough to matter. The others keep their distance',
        ),
      ),
    ],
    [
      page(
        'What does it add up to?',
        `Two halves, and about n steps for the strip. You know this building: every floor has the same amount of work.`,
        dial(
          'Planes',
          '14|100|*1000|1000000',
          (n) =>
            `For {} planes, all pairs are ${say((n * (n - 1)) / 2)} distances. With the cut, it’s about **${say(n * log(n))}** steps, and sorting them first takes about as many.`,
          (n) =>
            columns(`All pairs:${(n * (n - 1)) / 2}|With the cut:${Math.round(n * log(n))}`, '', ''),
        ),
      ),
      page(
        'The unit as a recipe',
        `Five different problems, and the same plan each time. The splitting is easy, and the recursion takes care of itself. So put your thoughts into the last step: what can you find out about the whole if you have both halves?`,
        steps(
          'Cut it in half|Trust both answers|Ask what’s missing: what goes across the cut?|Find that with about n steps|Write the base case: one card, or two',
        ),
      ),
    ],
  ),
}
