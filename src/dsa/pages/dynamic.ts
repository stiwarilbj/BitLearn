import { python } from '../../run/model.ts'
import { row, squares, tall } from './boards.ts'
import {
  branch,
  choose,
  code,
  dial,
  lengths,
  lesson,
  page,
  shelf,
  sim,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const dynamic = [
  lesson(
    [
      page(
        'The same question, over and over',
        `Say you want to know the ways to stair 5. You ask for 4 and 3. The 4 asks for 3 and 2. So the 3 has been asked twice already, and it starts from scratch both times.

The picture shows it. The tree isn’t large because the problem is hard. It’s large because nobody writes anything down.`,
        branch('5{4{3{2;1};2};3{2;1}}'),
      ),
      page(
        'Write it down',
        `This is what happens when you compute the ways to stair 9 by asking again and again. Every circle is a call, and the same questions come up all over the place.

[[Dynamic programming]] is a grand name for a simple habit: solve each small problem *once* and save the result. For 40 stairs, that's the difference between two hundred million calls and about eighty. No new hardware, only a list.`,
        sim(
          'calls',
          { kind: 'stairs', n: 9 },
          'Get by with fewer than 20 calls, for the same 9 stairs.',
          'n=9 calls<20',
        ),
      ),
    ],
    [
      page(
        'From small to large',
        `You can go down from the top and save what you find. Or you begin at the bottom and work your way up, as here.

And since each result needs only the two before it, you don’t even need a list. Two variables are enough. Always write the version with the list first, and then see what you can leave out.`,
        code(
          'one_below, here = 1, 1\nfor stair in range(2, n + 1):\n    one_below, here = (\n        here, one_below + here)\nreturn here',
          [2, 3],
          'Two numbers move along',
        ),
      ),
      page(
        'Longer legs',
        `Now suppose you may also take three stairs at once.

The rule changes with the question: *where could I have come from?* If you can answer that, you’ve found the formula.`,
        choose('1 or 2|1, 2 or 3', [
          'With steps of {}, there are 3 + 2 = **5 ways** to stair 4.',
          'With steps of {}, there are 4 + 2 + 1 = **7 ways** to stair 4.',
        ]),
      ),
    ],
    [
      page(
        'Four questions for every table',
        `All the problems in this unit follow the same recipe. Here’s how it looks for the staircase.

Say these four aloud in an interview, and the code nearly writes itself. The first one is the hardest, and it’s worth taking your time.`,
        tiles(
          'What does an entry mean?=The number of ways to reach stair i. This is the [[state]].|How do I get it from others?=Add the ways to the two stairs below.|What do I know already?=One way to stand at the bottom, and one way to stair 1.|In which order?=From bottom to top, so the smaller ones are ready.',
        ),
      ),
    ],
    [
      '',
      'The last step onto stair 6 came from one stair below or from two. Which two saved results do you need?',
    ],
    [
      'Each result is the sum of the two before it, so the whole row builds itself.',
      'Two saved numbers are all you need for the next one.',
    ],
  ),
  lesson(
    [
      page(
        'No two days in a row',
        `You can work extra shifts this week, but never on two days in a row. The pay is different every day: 3, 7, 4 and 6. Which days do you take?

With four days, you can see it. With forty, you’d have to try billions of combinations. Unless you ask only about *the last day* and trust the rest.`,
        tall('3 7 4 6', [1, 3]),
      ),
      page(
        'Take it or leave it',
        `For every day, there are two possibilities. Leave it, and yesterday’s best stays. Take it, and you add its pay to the best from *two* days ago.

You never decided which days to take. You only kept the best total for every day.`,
        story(
          'Day 1=Pay 3. Best so far: 3.|Day 2=Leave it: 3. Take it: 7. Best: 7.|Day 3=Leave it: 7. Take it: 3 + 4 = 7. Best: 7.|Day 4=Leave it: 7. Take it: 7 + 6 = 13. Best: 13.',
          (i) => strip(['3|-|-|-', '3|7|-|-', '3|7|7|-', '3|7|7|13'][i], [i], '1|2|3|4'),
        ),
      ),
    ],
    [
      page(
        'The rule in one line',
        `So here’s the formula: the best up to today is the larger of two numbers. It’s the kind of sentence you’re looking for in every problem of this unit.

You need yesterday’s best and the one from the day before. Everything older is contained in them. That’s why two variables are enough here, too.`,
        versus('Leave it: Yesterday’s best', 'Take it: Today’s pay; + the best 2 days ago'),
      ),
      page(
        'Every other day?',
        `Maybe there's a shortcut. Take either all the odd days or all the even ones, whichever pays more. For these four days, that gives the same result as the table: 13.

A quick idea like that isn't a bad start. Just try to break it before you rely on it. Sometimes, it's worth leaving two days in a row, because the best ones are at both ends.`,
        sim(
          'code',
          {
            code: `pay = [3, 7, 4, 6]
before = best = 0
for p in pay:
    before, best = best, max(best, before + p)
odd = pay[0] + pay[2]
even = pay[1] + pay[3]
print("table:", best)
print("every other day:", max(odd, even))
print("you lose:", best - max(odd, even))`,
          },
          'Change the pay of the four days so that the shortcut loses money.',
          'edited=1 ended=1 answer>=1',
        ),
      ),
    ],
    [],
    [
      '',
      'Compare a few combinations without neighbors. The most valuable single prize may cost you two others.',
    ],
    [
      'The largest prize isn’t always part of the best selection, because it blocks both of its neighbors.',
      'The best selection weighs each prize against what it rules out.',
    ],
  ),
  lesson(
    [
      page(
        'The cashier’s habit',
        `A cashier gives you 41 cents: a quarter, a dime, a nickel, a penny. Always the largest coin that fits. With American coins, that habit is always right.

It’s a [[greedy]] method, and it works because of the way the coins were chosen. With other coins, it can fail. An algorithm shouldn’t depend on the taste of a mint.`,
        shelf('25¢:1|10¢:1|5¢:1|1¢:1'),
      ),
      page(
        'Coins of 1, 5 and 6',
        `In a foreign country, there are coins of 1, 5 and 6. You need to pay 10. If you always grab the largest coin, you get 6 and four times 1. That's five coins, and 5 + 5 would have been enough.

To be sure, you have to consider each coin for each amount. That's what this program does. It fills its list from 0 up to 10, and every entry looks back at the smaller ones.`,
        sim(
          'code',
          {
            code: `coins = [1, 5, 6]
need = [0]
for n in range(1, 11):
    fits = [c for c in coins if c <= n]
    best = min(need[n - c] for c in fits)
    need.append(best + 1)
print(need)
print("coins for 10:", need[10])`,
          },
          'Take one coin out of the list so that paying 10 really takes five coins.',
          'edited=1 ended=1 answer=5',
        ),
      ),
    ],
    [
      page(
        'One answer for each amount',
        `So let’s write down the fewest coins for *every* amount, starting at zero. For each one, look at what you’d have before the last coin, and add one.

The numbers go up and down in a strange way: 4 cents need four coins, 5 need one, 9 need four again. No simple rule could have told you that.`,
        strip('0|1|2|3|4|1|1|2|3|4|2', [10], '0|1|2|3|4|5|6|7|8|9|10'),
      ),
      page(
        'Ask the smaller amounts',
        `Here’s how each entry gets its number.

Three lookups for each amount, one per coin. For 10,000 cents, that’s 30,000 small steps, and you’re certain.`,
        dial('Amount', [6, 10, 8], (n) => {
          const f = [0, 1, 2, 3, 4, 1, 1, 2, 3, 4, 2]
          return (
            'For {}, look at ' +
            (n - 1) +
            ', ' +
            (n - 5) +
            ' and ' +
            (n - 6) +
            '. They need ' +
            f[n - 1] +
            ', ' +
            f[n - 5] +
            ' and ' +
            f[n - 6] +
            ' coins. One more makes **' +
            f[n] +
            '**.'
          )
        }),
      ),
    ],
    [
      page(
        'When it can’t be paid',
        `With coins of 2 and 4, you can’t pay 3. The table needs a way to say so.

Then *one more coin than impossible* stays impossible, and no special case is needed.`,
        python(
          `mark = 0  # what impossible amounts get, try 99
coins = [2, 4]

need = [0]
for n in range(1, 8):
    options = [need[n - c] + 1 for c in coins if c <= n]
    # With no option at all, only the mark is left.
    need.append(min(options + [99]) if options else mark)
print("pay 7:", need[7] if need[7] < 99 else "not possible")`,
          'Mark impossible amounts with a huge number: set `mark` to `99`.',
          'mark = 0 ~> mark = 99',
          'pay 7: not possible',
        ),
      ),
    ],
    [
      'Taking the biggest coin first feels right, and with some sets of coins, it isn’t. Try a few combinations before you decide.',
      'For each coin, ask: if this were the last one, what amount was there before it? Subtract each coin from 7.',
    ],
    [
      'Paying with the largest coin first can lead to more coins than necessary.',
      'The best way to pay an amount is one coin more than the best way to pay a smaller one.',
    ],
  ),
  lesson(
    [
      page(
        'The way to school',
        `You live in the upper left corner of town, and the school is in the lower right. You only walk right or down, never back. How many different ways are there?

Don’t list them. Ask at each corner: *how could I have gotten here?* From above or from the left. So add up those two numbers. At the edges, there’s only one way.`,
        squares(3, '1 1 1 1 2 3 1 3 6', [8]),
      ),
      page(
        'Fill it in',
        `Let’s do it for two rows and three columns.

The order matters. If you go through the rows from left to right, the two numbers you need are always there already.`,
        walk(
          'The top row=You can only come from the left: 1, 1, 1.|The left column=You can only come from above: 1.|The middle=1 from above and 1 from the left: 2.|The corner=1 from above and 2 from the left: 3.',
          (i) =>
            squares(
              3,
              ['1 1 1 · · ·', '1 1 1 1 · ·', '1 1 1 1 2 ·', '1 1 1 1 2 3'][i],
              [[0, 1, 2], [3], [4], [5]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A street is closed',
        `Nobody walks through a closed corner, so it gets a 0. The rest of the rule stays as it is.

Look at the upper right corner. It gets a 0 as well, although it isn’t closed. The only way there would have been through the closed one. You didn’t need a special rule for that.`,
        squares(4, '1 1 × 0 1 2 2 2 1 3 5 7', [2, 3]),
      ),
      page(
        'Large towns',
        `The numbers get big quickly, and the work doesn’t.

That’s the pattern in all of these problems. You count an enormous number of possibilities without looking at them one by one.`,
        dial('Rows and columns', '3|5|*8|10|12', (n) => {
          let v = 1
          for (let i = 1; i < n; i++) v = (v * (n - 1 + i)) / i
          return (
            'A town with {} rows and columns has **' +
            Math.round(v).toLocaleString('en-US') +
            ' ways**, and you fill in ' +
            n * n +
            ' numbers.'
          )
        }),
      ),
    ],
    [
      page(
        'One row is enough',
        `To fill in a row, you only need the one above it. So you can use a single list and overwrite it. Before you change an entry, it still holds the number from above. The one to its left has already been updated.

The numbers get big quickly, and the work doesn't. You count an enormous number of ways without walking a single one of them.`,
        sim(
          'code',
          {
            code: `rows, cols = 3, 4
ways = [1] * cols
for r in range(1, rows):
    for c in range(1, cols):
        ways[c] += ways[c - 1]
print("ways:", ways[-1])`,
          },
          'Find a town with exactly 70 ways from one corner to the other.',
          'edited=1 ended=1 answer=70',
        ),
      ),
    ],
    [
      'You can only come from above or from the left. The blocked square in the middle sends nobody.',
      'How can you enter the middle square? You only move right or down, so just two of its neighbors lead there.',
    ],
    [
      'The number of ways to a square is the sum of the ways to the squares you can come from.',
      'If you only move right and down, each square depends on just two others.',
    ],
  ),
  lesson(
    [
      page(
        'The rising days',
        `A stock closes at 3, 1, 4, 2 and 5. Cross out some days so that the rest rises, and keep as many as you can. You could keep 1, 2 and 5. Or 3, 4 and 5.

What’s left after crossing out is called a [[subsequence]]. It may have gaps, but the order stays. If it had to be without gaps, it would be a window, and that’s a different problem.`,
        row('3 1 4 2 5', [1, 3, 4]),
      ),
      page(
        'Keep only the best endings',
        `Read the numbers 5, 2, 8, 6, 3, 9 from left to right. For each length, remember the smallest ending you’ve seen.

Each number either makes the list longer or improves one entry. At the end, the list has three entries, so the longest rise has length 3.`,
        story(
          '5=The best single number is 5.|2=Smaller, so better: 2.|8=It can follow the 2. A rise of length 2 ends in 8.|6, then 3=Both improve the second entry. Now it’s 3.|9=It can follow the 3. Length 3.',
          (i) => strip(['5', '2', '2|8', '2|3', '2|3|9'][i], [[0], [0], [1], [1], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'The list isn’t the answer',
        `There’s a trap here. The list of endings *looks* like a rising sequence, and sometimes it’s even a real one. But it doesn’t have to be.

Take 4, 7, 1. The endings are 1 and 7. That’s not a subsequence, because the 1 comes after the 7. The *length* is right, though: 4 and 7 make two.`,
        strip('1|7', [0], 'length 1|length 2'),
      ),
      page(
        'How do you find the place?',
        `The endings are always sorted. So you can look for the right place with binary search and don’t have to walk along.

It’s a nice reunion. The [[lower bound]] from an earlier unit turns up inside a completely different problem.`,
        lengths(
          'Check them all:50000000|Search endings:140000',
          'steps',
          'For ten thousand numbers, roughly.',
        ),
      ),
    ],
    [
      page(
        'Is equal allowed?',
        `Does 2, 2, 3 count as a rise of three, or only of two?

One word in the task, *strictly* or *not strictly*, decides between two library functions.`,
        python(
          `from bisect import bisect_left, bisect_right
equal_ok = False  # try True

find = bisect_right if equal_ok else bisect_left
endings = []
for n in [2, 2, 3]:
    # Behind the old 2, or in its place?
    endings[find(endings, n):find(endings, n) + 1] = [n]
print("longest:", len(endings))`,
          'Allow equal neighbors: set `equal_ok` to `True`.',
          'equal_ok = False ~> equal_ok = True',
          'longest: 3',
        ),
      ),
    ],
    [
      '',
      'You may skip numbers but never go back. Look for four of them that keep rising from left to right.',
    ],
    [
      'For sequences of equal length, the one with the smallest ending leaves the most room.',
      'The longest rising sequence can have gaps, but it has to follow the order of the list.',
    ],
    'Ends in 4, so a 5 could follow.|Ends in 7.|Ends in 9.|After 20, there’s hardly anything left.',
  ),
  lesson(
    [
      page(
        'What changed?',
        `You compare two versions of a to-do list. *Buy milk* and *Pay rent* are in both. *Call Ana* is gone, and *Fix bike* is new. How does a program find that out?

It looks for the longest [[subsequence]] the two have in common. That’s what stayed. Everything else was added or removed.`,
        versus('Old: Buy milk; Call Ana; Pay rent', 'New: Buy milk; Fix bike; Pay rent'),
      ),
      page(
        'Look at the last letters',
        `Comparing two whole words is hard. Comparing their last letters is easy, and it splits the problem into smaller ones.

Two cases, and that’s the entire method. Every pair of beginnings of the two words needs to be solved only once.`,
        choose('are equal|are different', [
          'If the last letters {}, **keep them**, and go on with both words one letter shorter.',
          'If the last letters {}, one of them has to go. **Try both** and take the better result.',
        ]),
      ),
    ],
    [
      page(
        'A table for CAT and ACT',
        `Each square holds the longest match between a beginning of CAT and a beginning of ACT. The rows are C, CA, CAT, and the columns are A, AC, ACT.

In the last square, both words end in T. So take the number diagonally above, 1, and add one. The result is 2: AT or CT.`,
        squares(3, '0 1 1 1 1 1 1 1 2', [4, 8], true),
      ),
      page(
        'A small table for a huge number',
        `How many subsequences would you have to compare without the table?

It’s the same bargain as with the stairs and the streets. You trade an endless number of repetitions for a table.`,
        dial(
          'Length of the words',
          '5|10|*20|30',
          (n) =>
            'A word with {} letters has ' +
            (2 ** n).toLocaleString('en-US') +
            ' subsequences. The table has **' +
            n * n +
            '** squares.',
        ),
      ),
    ],
    [
      page(
        'Used every day',
        `You probably used this today without noticing. It sits behind the comparison of two files, two spellings and even two living things.

Not bad for a table with two rules.`,
        tiles(
          'Git=The green and red lines in a diff are what’s left after finding the longest common part.|Spell checkers=A close relative counts how many edits separate two words.|Biology=How similar are two strands of DNA? Gaps are allowed there, too.',
        ),
      ),
    ],
    [
      'A common subsequence keeps the order and may skip letters. Go through ABCD and check what BAD offers in the same order.',
      'Go through the letters in order and look for A, C and E. You may skip letters, but you may not turn back.',
    ],
    [
      'A common subsequence has to appear in the same order in both words.',
      'Gaps are allowed, so letters in between don’t disturb a match.',
    ],
    'It’s in BAD, and D follows it in both.|B, D would be just as long, but here A is used.|There’s no C in BAD at all.|The last letter in both words.',
  ),
  lesson(
    [
      page(
        'One suitcase, 10 kilos',
        `You’re allowed 10 kilos of luggage, and you have more than that. Each item has a weight and a value to you. What do you pack?

This is the [[knapsack]] problem. It shows up wherever something is limited: money, time, space on a truck. For every item, there are only two possibilities, *take it* or *leave it*.`,
        table('Item,Kilos,Value/Camera,6,30/Boots,5,24/Coat,5,24'),
      ),
      page(
        'The best deal first?',
        `The camera gives you 5 points per kilo, and the others only 4.8. So the camera goes in first, right?

A good ratio doesn’t help if it leaves a gap that nothing fits into. If you could cut items into pieces, the rule would work. With whole items, it doesn’t.`,
        python(
          `rule = "try everything"  # try "points per kilo"
things = {"camera": (6, 30), "boots": (5, 24), "coat": (5, 24)}
limit = 10

if rule == "points per kilo":
    # The camera gives 5 per kilo, but leaves 4 kilos empty.
    best = things["camera"][1]
else:
    pairs = [(things[a], things[b]) for a in things for b in things
             if a < b]
    best = max(a[1] + b[1] for a, b in pairs if a[0] + b[0] <= limit)
print("points:", best)`,
          'Take the best deal first: set `rule` to `"points per kilo"`.',
          'rule = "try everything" ~> rule = "points per kilo"',
          'points: 30',
        ),
      ),
    ],
    [
      page(
        'The best value for each limit',
        `Imagine smaller suitcases, from 0 to 4 kilos, and write down the best value for each. Then add one item at a time: 1 kilo worth 2, and 3 kilos worth 5.

The last entry is 5 for the new item, plus 2 for the best use of the remaining kilo.`,
        story(
          'No items=All suitcases are worth 0.|Item of 1 kilo=Every suitcase from 1 kilo on is worth 2.|Item of 3 kilos=3 kilos: 5. And 4 kilos: 5 + 2 = 7.',
          (i) =>
            strip(
              ['0|0|0|0|0', '0|2|2|2|2', '0|2|2|5|7'][i],
              [[], [1, 2, 3, 4], [3, 4]][i],
              '0 kg|1 kg|2 kg|3 kg|4 kg',
            ),
        ),
      ),
      page(
        'From which end?',
        `You overwrite the same list again and again, and the direction decides what you find when you look back. This suitcase holds 4 kilos. The program goes from low to high and claims a value of 8. It has packed the small item four times.

From high to low, the smaller entries are still old, so each item counts once. Both directions are useful. The other one solves the version with an unlimited supply of every item, like coins.`,
        sim(
          'code',
          {
            code: `items = [(1, 2), (3, 5)]  # weight, value
best = [0] * 5
for weight, value in items:
    for room in range(weight, 5):
        packed = best[room - weight] + value
        best[room] = max(best[room], packed)
print("best value:", best[4])`,
          },
          'Go from high to low with `range(4, weight - 1, -1)`. The right answer is 7.',
          'edited=1 ended=1 answer=7',
        ),
      ),
    ],
    [],
    [
      'You’re updating the table in place. When you compute an entry, the smaller one it needs should still be from *before* this item.',
      'Try the pairs that fit into the limit, and compare their values. The most valuable single item may waste space.',
    ],
    [
      'Going from high to low means that every item is still unused in the numbers it builds on.',
      'The best pack uses the limit well, and that’s not always the pack with the most valuable item.',
    ],
  ),
  lesson(
    [
      page(
        'The total isn’t the plan',
        `You’ve computed that you can earn 13 this week. Great. And on *which days* do you work? The table doesn’t say. It only knows amounts.

It’s like a receipt with nothing but the final sum. Luckily, you have all the subtotals as well, and they give the choices away.`,
        strip('3|7|7|13', [3], 'day 1|day 2|day 3|day 4'),
      ),
      page(
        'Read it backward',
        `The pay was 3, 7, 4 and 6, and the best totals are 3, 7, 7, 13. Start at the end and ask each time: *did this day change anything?*

Backward, there’s no guessing. Each comparison has only one possible explanation, or two that are equally good.`,
        story(
          'Day 4=13 is more than 7. So you worked, for 6. Jump over day 3.|Day 2=7 is more than 3. So you worked, for 7. Jump over day 1.|Done=Days 2 and 4: 7 + 6 = 13.',
          (i) => strip('3|7|7|13', [[3], [3, 1], [1, 3]][i], 'day 1|day 2|day 3|day 4'),
        ),
      ),
    ],
    [
      page(
        'Or leave a note',
        `There’s a second way. While you fill in the table, write down next to each number *how* you got it: taken or left.

It costs a second list and makes reading back trivial. For complicated rules, that’s often clearer. For simple ones, comparing the totals is enough.`,
        versus(
          'Compare totals: No extra list; A little thinking',
          'Leave a note: One more list; No thinking',
        ),
      ),
      page(
        'When both are equal',
        `Look at day 3 again. Leaving it gives 7, and taking it gives 3 + 4 = 7.

If the task asks for *any* best plan, it doesn’t matter. If it wants the shortest one, or the first in some order, your choice at a tie decides.`,
        choose('leave it|take it', [
          'If you {} at a tie, the plan up to day 3 is **day 2**.',
          'If you {} at a tie, the plan up to day 3 is **days 1 and 3**. Both earn 7.',
        ]),
      ),
    ],
    [
      page(
        'You threw away the evidence',
        `You’ve been praised for saving memory by keeping only the last two totals.

So ask early: *do you need just the value, or the choices as well?* It decides how much you may throw away.`,
        python(
          `keep = 2  # how many totals you keep, try 99
totals = [0, 5, 5, 9][-keep:]
print("still there:", totals)

if len(totals) == 4:
    # A change in the totals means: this day was taken.
    days = [i for i in range(1, 4) if totals[i] != totals[i - 1]]
    print("days", " and ".join(str(d) for d in days))
else:
    print("nobody knows which days they were")`,
          'Keep the whole row: set `keep` to `99`.',
          'keep = 2 ~> keep = 99',
          'days 1 and 3',
        ),
      ),
    ],
    [
      'Compare the last total with the one before it. If they were equal, you could have done without the last item. Are they?',
      'At each position, compare *skip* and *take*. If the total went up, the prize was taken, so jump over its neighbor.',
    ],
    [
      'If the total rises at an item, that item must have been taken.',
      'Walking backward through the totals tells you which choices led to the best one.',
    ],
  ),
]
