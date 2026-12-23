import { python } from '../../run/model.ts'
import { sum } from '../../llm/model.ts'
import { row, tall } from './boards.ts'
import {
  choose,
  code,
  compare,
  dial,
  lengths,
  lesson,
  lines,
  loop,
  page,
  ruler,
  sim,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
} from '../../read/model.ts'

export const searching = [
  lesson(
    [
      page(
        'Guess my number',
        `“I’m thinking of a number between 1 and 100.” Nobody who’s played this before starts with 1. You say 50. *Higher.* You say 75.

Every answer removes half of what’s left. That’s [[binary search]], and children discover it on their own. The only condition is that *higher* and *lower* mean something, so the data has to be sorted.`,
        talk('you: Is it 50?|friend: Higher.|you: 75?|friend: Lower.'),
      ),
      page(
        'How many guesses?',
        `Now make the range larger. Add a zero, and see how little changes.

A list with a billion entries, and you look at thirty of them. Few ideas in computing give you so much for so little.`,
        dial(
          'Items',
          '10|100|*1000|10000|100000|1000000|10000000|100000000|1000000000',
          (n) =>
            'Among {} items, you find any one with at most **' +
            (Math.floor(Math.log2(n)) + 1) +
            ' looks**.',
        ),
      ),
    ],
    [
      page(
        'The code, and its two traps',
        `It’s short, and it’s famous for being written wrong. Look at the two marked lines. The middle has been checked, so it must not stay in the range. That’s where the + 1 and − 1 come from.

And the loop runs while left is *less than or equal* to right. With only \`<\`, you’d never look at the last remaining item.`,
        code(
          'while left <= right:\n    mid = (left + right) // 2\n    if a[mid] == x: return mid\n    if a[mid] < x: left = mid + 1\n    else: right = mid - 1\nreturn -1',
          [3, 4],
          'The middle is out, either way',
        ),
      ),
      page(
        'Follow the range',
        `We're looking for 42 in seven sorted numbers. The arrows show the range that's still in the race, and \`mid\` is the next guess.

Three looks for seven items. After the first one, four of them were already out. If the value isn't there, the range shrinks to nothing, and \`left\` stands exactly where the missing value would belong.`,
        sim(
          'code',
          {
            code: `nums = [4, 8, 15, 23, 42, 51, 60]
target = 42
left, right = 0, len(nums) - 1
while left <= right:
    mid = (left + right) // 2
    if nums[mid] == target:
        break
    if nums[mid] < target:
        left = mid + 1
    else:
        right = mid - 1
print("left stopped at", left)`,
          },
          "Look for a number that isn't in the list and would belong at the very end, at position 7.",
          'edited=1 ended=1 answer=7',
        ),
      ),
    ],
    [
      page(
        'When it isn’t there',
        `Half of all searches look for something that doesn’t exist. How does the loop find out?

It’s a pleasant side effect that \`left\` now stands exactly where the missing value would belong. The next lessons make use of that.`,
        python(
          `numbers = [3, 6, 9, 12]
target = 8  # try 9

left, right = 0, len(numbers) - 1
while left <= right:
    middle = (left + right) // 2
    if numbers[middle] == target:
        print("found at", middle)
        break
    if numbers[middle] < target:
        left = middle + 1
    else:
        right = middle - 1
else:
    # The two edges have crossed, so nothing is left.
    print("not here, it would belong at", left)`,
          'Look for `9`, which is there.',
          'target = 8 ~> target = 9',
          'found at 2',
        ),
      ),
    ],
    [
      '',
      'Take the middle of what’s left and round down. After each look, one half is gone, including the middle itself.',
    ],
    [
      'Halving is so fast that even a huge list is finished after a few steps.',
      'Every look at the middle rules out the middle and everything on one side of it.',
    ],
  ),
  lesson(
    [
      page(
        'Which version broke it?',
        `Your app worked last month, and today it doesn’t. There were eight versions in between. Which one brought the bug?

Every version before it works, and every one from there on is broken. You don’t want *a* broken version, you want the *first* one. That’s a different search.`,
        strip('ok|ok|ok|bad|bad|bad', [3]),
      ),
      page(
        'Test three, not eight',
        `Versions 1 to 8, and we know that 8 is broken. Always test the one in the middle.

Look at the second step. Version 6 is broken, and it may be the culprit. If you threw it out, you’d never find the answer.`,
        story(
          'Test 4=It works. So the bug came later: 5 to 8.|Test 6=Broken. It could be 6 itself. Keep 5 and 6.|Test 5=It works. So it’s version 6.',
          (i) =>
            strip(
              '1|2|3|4|5|6|7|8',
              [[3], [5], [4]][i],
              ['|||ok||||', '|||ok||bad||', '|||ok|ok|bad||'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two small changes',
        `Compare this with the ordinary search. The loop runs while left is *less than* right. And if the middle fits, right moves to \`mid\`, not past it.

When both meet, you’re standing on the answer. There’s no *found* in the middle of the loop, because you can’t know yet whether it’s the first. The result is called the [[lower bound]].`,
        code(
          'while left < right:\n    mid = (left + right) // 2\n    if a[mid] >= x: right = mid\n    else: left = mid + 1\nreturn left',
          [2],
          'A middle that fits stays in',
        ),
      ),
      page(
        'One character matters',
        `Let’s break it on purpose. The first broken version is number 6, and the middle lands right on it.

It isn’t about memorizing \`mid\` and \`mid − 1\`. Ask yourself one question: *could the middle be the answer?*`,
        choose('right = mid|right = mid − 1', [
          'With {}, version 6 stays in the range. **You find it.**',
          'With {}, version 6 is thrown out. **You end up at the wrong one.**',
        ]),
      ),
    ],
    [
      page(
        'What if nothing fits?',
        `Suppose you search for the first number of at least 90 and the largest one is 60. Then left walks all the way to the end of the list, one past the last item.

That’s not an error. It’s an honest answer: *it would go here, at the end.* Just check before you read the value at that position.`,
        strip('4|9|15|60|-', [4], '0|1|2|3|here'),
      ),
    ],
    [
      '',
      'You’re looking for a position, not for a value. Where would you insert the 4 so that everything stays sorted?',
    ],
    [
      'If the middle fits, it might be the first one that does, so it has to stay in the range.',
      'The first position that fits is where you’d insert the value, even if the value isn’t there.',
    ],
    'It fits, so nothing after it can be first.|It fits, and another 3 may stand before it.|Too small, and so is everything before it.',
  ),
  lesson(
    [
      page(
        'At the end of the group',
        `People stand in line, sorted by height. You’re as tall as three of them. Where do you go? You can join in front of your group, or behind it.

In front is the lower bound. Behind is the [[upper bound]]: the first position with somebody *taller* than you. If nobody has your height, both are the same place.`,
        strip('1|3|3|6|8', [1, 3], '|lower||upper|'),
      ),
      page(
        'Two borders for every value',
        `Here’s the sorted list 1, 3, 3, 6, 8, 9. Ask for any value, whether it’s in the list or not.

The space between the borders contains exactly the equal values. No space, no such value.`,
        dial('Value', [0, 10, 3], (n) => {
          const a = [1, 3, 3, 6, 8, 9],
            lo = a.filter((x) => x < n).length,
            hi = a.filter((x) => x <= n).length
          return (
            'For {}, the lower border is at ' +
            lo +
            ' and the upper one at ' +
            hi +
            '. It’s in the list **' +
            (hi - lo === 0 ? 'zero times' : hi - lo === 1 ? 'once' : 'twice') +
            '**.'
          )
        }),
      ),
    ],
    [
      page(
        'The same code, one symbol apart',
        `The two searches are twins. The only difference is who gets the equal ones. With \`<\`, an equal value counts as *fits*, and the search goes left. With \`<=\`, it counts as *not yet*, and the search goes right.

Python has both ready to use, called \`bisect_left\` and \`bisect_right\`.`,
        versus(
          'a[mid] < x: go right; Stops at the first equal one',
          'a[mid] <= x: go right; Stops behind the last equal one',
        ),
      ),
      page(
        'The last one that’s equal',
        `Sometimes you need the last equal item itself, not the place behind it. That’s one step back, if it exists.

Every boundary search can end outside the list or next to something else. A look at the actual value settles it.`,
        python(
          `from bisect import bisect_right
numbers = [2, 4, 6, 9]
value = 7  # try 6

last = bisect_right(numbers, value) - 1
# The place exists either way, so look at what's there.
if last >= 0 and numbers[last] == value:
    print("last one at", last)
else:
    print("there is no", value, "- found", numbers[last])`,
          'Look for `6`, which exists.',
          'value = 7 ~> value = 6',
          'last one at 2',
        ),
      ),
    ],
    [],
    [
      'This time you want to get *past* all the equal values. A 4 in the middle isn’t the end yet, so which side does it belong to?',
      'The upper bound of 6 is the first position with something larger. Everything in front of it counts, including the sixes themselves.',
    ],
    [
      'Counting equal values as “too small” pushes the search to the position right after them.',
      'Everything before the upper bound is at most as large as the value you asked for.',
    ],
  ),
  lesson(
    [
      page(
        'Born in May',
        `A list of a thousand people is sorted by birthday. How many were born in May? You could walk to May and count.

Or you look up two positions: the first person born in May, at 338, and the first one born in June, at 421. Everyone in between is a May baby. That’s 421 − 338 = 83 people.`,
        ruler('338:First in May|421:First in June', ''),
      ),
      page(
        'And if there’s nobody?',
        `The nice thing is that empty groups need no special treatment.

Compare that with the search that finds *some* match and then walks left and right. It has to handle *not found* separately, and it can be terribly slow.`,
        python(
          `from bisect import bisect_left, bisect_right
months = [2, 4, 5, 5, 5, 9]
month = 6  # try 5

start = bisect_left(months, month)
end = bisect_right(months, month)
print("both searches:", start, "and", end)
# No special case: an empty group simply has the size 0.
print("people:", end - start)`,
          'Ask for `5`, which exists.',
          'month = 6 ~> month = 5',
          'people: 3',
        ),
      ),
    ],
    [
      page(
        'Not just one value',
        `The same method counts a whole range. Here are eight people, sorted by age: 18, 18, 21, 21, 21, 30, 30, 45.

Lower bound for the start, upper bound for the end. Whether 20 or 34 are actually in the list doesn’t matter.`,
        dial(
          'Oldest age that counts',
          [20, 45, 25, 5],
          (n) => {
            const c = [18, 18, 21, 21, 21, 30, 30, 45].filter((x) => x >= 20 && x <= n).length
            return 'From 20 to {} years: **' + (c === 1 ? '1 person' : c + ' people') + '**.'
          },
          (n) =>
            row(
              '18 18 21 21 21 30 30 45',
              [0, 1, 2, 3, 4, 5, 6, 7].filter(
                (i) =>
                  [18, 18, 21, 21, 21, 30, 30, 45][i] >= 20 && [18, 18, 21, 21, 21, 30, 30, 45][i] <= n,
              ),
            ),
        ),
      ),
      page(
        'The group is huge',
        `Now suppose the list has a million entries, and nearly all of them are equal.

Walking is fine as long as groups are small. The searches don’t care, and that’s what makes them reliable.`,
        lengths(
          'Walk the group:1000000|Two searches:40',
          'comparisons',
          'The result is the same, down to the last item.',
        ),
      ),
    ],
    [
      page(
        'In Python, one line',
        `You’ll rarely write these searches yourself at work. The library has them, and they’re well tested.

In an interview, ask whether you may use it. Sometimes they’ll say yes, and you’ve saved ten minutes. Sometimes they want to see the loop, and now you know how to write it.`,
        code(
          'from bisect import bisect_left\nfrom bisect import bisect_right\n\ncount = (bisect_right(a, x)\n         - bisect_left(a, x))',
          [3, 4],
          'How often does x occur?',
        ),
      ),
    ],
    [
      '',
      'Lower points at the first 7, and upper points behind the last one. Mark everything in between.',
    ],
    [
      'Two boundary searches replace a walk through the group, however large it is.',
      'The group begins at the lower bound and ends one position before the upper one.',
    ],
  ),
  lesson(
    [
      page(
        'Cut the deck',
        `Take a sorted deck of cards and cut it. The lower half goes on top of the upper half. The deck isn’t sorted anymore, but it isn’t chaos either. There’s *one* place where it drops.

A list like that is called [[rotated]]. You could look for the drop by walking. With what you know by now, you can do better.`,
        tall('5 6 8 9 1 3', [4]),
      ),
      page(
        'Before and after the cut',
        `Look at both versions. What’s still true after the cut?

Each half is still sorted. And every number in the first part is larger than every number in the second. Those two facts are enough to search.`,
        compare(
          'Before=Sorted. The smallest one is in front.',
          'After=Two sorted parts. The smallest one starts the second part.',
          tall('1 3 5 6 8 9', [0]),
          tall('5 6 8 9 1 3', [4]),
        ),
      ),
    ],
    [
      page(
        'Which side of the drop?',
        `Look at the middle and compare it with the right end. If it’s larger, there must be a drop between them.

Three looks for six items. If the middle is smaller, it might be the minimum itself, so it stays.`,
        story(
          'Middle is 8=Larger than 3 at the end. The drop is to the right: positions 3 to 5.|Middle is 1=Smaller than 3. It may be the one. Keep positions 3 and 4.|Middle is 9=Larger than 1. So it’s position 4.',
          (i) =>
            tall(
              '5 6 8 9 1 3',
              [
                [2, 5],
                [4, 5],
                [3, 4],
              ][i],
            ),
        ),
      ),
      page(
        'Why the right end?',
        `It would seem just as good to compare with the *left* end. Try that on a list that hasn’t been rotated at all.

It’s a good example of why the boring case belongs in your tests. A rotation by zero is still a rotation.`,
        python(
          `against = 0  # 0 is the left end, try -1 for the right end
numbers = [2, 4, 6, 8]  # not rotated at all

left, right = 0, len(numbers) - 1
while left < right:
    middle = (left + right) // 2
    end = numbers[left] if against == 0 else numbers[right]
    # A larger middle means: the drop is on the right.
    if numbers[middle] > end or (against == 0 and middle == left):
        left = middle + 1
    else:
        right = middle
print("smallest:", numbers[left])`,
          'Compare with the right end: set `against` to `-1`.',
          'against = 0 ~> against = -1',
          'smallest: 2',
        ),
      ),
    ],
    [
      page(
        'When many are equal',
        `Duplicates spoil the fun. In 3, 3, 3, 1, 3, the middle is 3 and the right end is 3. Is the drop on the left or on the right? You can’t tell.

All you can do is drop the last item and go on. In the worst case, that’s a walk after all. *Are the values distinct?* is a question worth asking here.`,
        row('3 3 3 1 3', [2, 4]),
      ),
    ],
    [
      '',
      'Compare the middle with the last item of the current range. If the middle is larger, the drop lies to its right.',
    ],
    [
      'The smallest value stands right after the drop, where the second sorted part begins.',
      'One comparison with the right end tells you which half contains the drop.',
    ],
    'Part of the first half.|Higher than the 6, so no drop yet.|The last one before the drop.|The order breaks here, so this is the smallest.|Already going up again.|The end of the second half.',
  ),
  lesson(
    [
      page(
        'Fog on the mountain',
        `You’re on a mountain in thick fog, and you’d like to reach *a* summit. Any summit. What do you do? You walk uphill.

You don’t see the landscape, but you know this much: if you keep going up, you’ll arrive at a place where it doesn’t go up any further. That’s a [[peak]].`,
        lines('Height:1 3 4 2 5 7 6', 'Step', 'Height'),
      ),
      page(
        'One look at the neighbor',
        `Now jump right into the middle of the list and look at the neighbor on the right.

Half of the list is gone, although it isn’t sorted at all. Binary search needs a *guarantee* about one side. Sorting is only the most common way to get it.`,
        choose('higher|lower', [
          'If the right neighbor is {}, go right. **A peak must be there.**',
          'If the right neighbor is {}, go left and keep the middle. **It could be the peak itself.**',
        ]),
      ),
    ],
    [
      page(
        'What if it climbs forever?',
        `Then you’ll reach the edge, and the edge counts. Imagine that the ground drops into nothing on both sides, like a minus infinity before the first and after the last item.

So there’s always at least one peak in every range you keep. It’s this promise that carries the search, from the first step to the last.`,
        strip('−∞|3|5|4|−∞', [2], 'edge||peak||edge'),
      ),
      page(
        'Going uphill by halves',
        `Here’s a longer mountain range: 2, 5, 3, 4, 6, 8, 7.

Did you notice the 5 near the beginning? It’s a peak as well, and the search never saw it.`,
        story(
          'Middle is 4=The right neighbor is 6. Go right: positions 4 to 6.|Middle is 8=The right neighbor is 7. Keep the 8: positions 4 and 5.|Middle is 6=The right neighbor is 8. So it’s position 5.',
          (i) => tall('2 5 3 4 6 8 7', [[3], [5], [4]][i]),
        ),
      ),
    ],
    [
      page(
        'A peak or the peak?',
        `Be careful with what you promise.

Read the task twice. *Find a peak* and *find the maximum* differ by one word and by a factor of thousands.`,
        python(
          `look_at_all = False  # try True
heights = [1, 20, 3, 4, 9, 2, 1]

left, right = 0, len(heights) - 1
while left < right:
    middle = (left + right) // 2
    if heights[middle] < heights[middle + 1]:
        left = middle + 1  # up is good enough
    else:
        right = middle
print("found:", max(heights) if look_at_all else heights[left])`,
          'Search every item: set `look_at_all` to `True`.',
          'look_at_all = False ~> look_at_all = True',
          'found: 20',
        ),
      ),
    ],
    [
      'You’re standing on a slope, and it goes up to the right. Either it keeps climbing until the edge, or it turns around somewhere.',
      'Compare every item with its direct neighbors. The ones at the edges have only one neighbor to beat.',
    ],
    [
      'If you walk uphill, you’re certain to reach some top, even without seeing the rest.',
      'A list can have several peaks, and an edge can be one of them.',
    ],
  ),
  lesson(
    [
      page(
        'The door that never closes',
        `An elevator door closes, touches something, opens, closes, touches it again. Nothing changes between two attempts, so it will go on all night.

Loops do that, too. A binary search is only allowed to run if every round makes the range *smaller*. Not usually. Every time.`,
        loop('Pick the middle|Compare|Range is the same|Try again'),
      ),
      page(
        'The middle leans left',
        `The danger is at the very end, when two positions are left. Rounding down means the middle falls on the left one. Set left to 6 and move the right end.

When the middle *is* the left end, an update that sets left to the middle does nothing at all.`,
        dial('Right end', [7, 14, 10], (n) => {
          const m = Math.floor((6 + n) / 2)
          return (
            'Between 6 and {}, the middle is **' + m + '**' + (m === 6 ? ', the left end itself.' : '.')
          )
        }),
      ),
    ],
    [
      page(
        'Round toward the side that moves',
        `There are two clean combinations. If you keep the middle on the right side, round down. If you keep it on the left side, round *up*, by adding one before dividing.

Then the middle never lands on the end that’s supposed to move. Pick one of the two, learn it well, and use it everywhere.`,
        table('You write,So you round/right = mid,Down/left = mid,Up'),
      ),
      page(
        'Find it in ten seconds',
        `You don't need a long test to discover this. Two items are enough. Press Play and watch the range: the middle is the left end, so *set left to the middle* changes nothing, and it goes around forever.

If your search survives a list with two items, it'll survive a million. Longer ranges always pass through these small ones on their way.`,
        sim(
          'code',
          {
            code: `nums = [2, 3]
target = 3
left, right = 0, len(nums) - 1
while left < right:
    mid = (left + right) // 2
    if nums[mid] > target:
        right = mid - 1
    else:
        left = mid
print("last fit at", left)`,
          },
          'Make the loop end with the right position, which is 1. Round the middle *up*.',
          'edited=1 ended=1 answer=1',
        ),
      ),
    ],
    [
      page(
        'Three questions for every search',
        `Before you run it, go through these. They catch nearly everything.

You’ll write faster with these three than with any template you’ve learned by heart.`,
        tiles(
          'Can the middle be the answer?=Then it has to stay in the range. If not, throw it out.|Does the range always shrink?=Check it with two items.|What if nothing fits?=Look at where left ends up, and whether you may read there.',
        ),
      ),
    ],
    [
      'Write down left and right, do one round, and write them down again. If nothing has changed, the next round won’t change anything either.',
      'A search for the first *true* needs a clean switch: only false, then only true. All false or all true is fine as well.',
    ],
    [
      'A loop that doesn’t shrink its range will do the same thing forever.',
      'The search works on any row that switches at most once, from false to true.',
    ],
  ),
  lesson(
    [
      page(
        'How fast do you have to go?',
        `You have three hours to get to a wedding. At 30 miles an hour, you’re late. At 50, you make it, and at 60, you certainly do.

Somewhere there’s a turning point: too slow below it, fast enough above it. Nobody gave you a list, and still it looks like one: no, no, yes, yes. A function that answers yes or no is called a [[predicate]].`,
        strip('30|40|50|60|70', [2], 'no|no|yes|yes|yes'),
      ),
      page(
        'Three books in eight days',
        `You want to read books of 120, 80 and 200 pages in eight days. You read a fixed number of pages a day, and you never start two books on the same day.

More pages a day never takes *longer*. A relationship that moves in only one direction is called [[monotonic]], and it’s what binary search really needs.`,
        dial('Pages per day', [20, 100, 40, 10], (n) => {
          const d = [120, 80, 200].map((p) => Math.ceil(p / n))
          return (
            'With {} pages a day, it takes ' +
            d.join(' + ') +
            ' = ' +
            sum(d) +
            ' days. **' +
            (sum(d) > 8 ? 'Too slow.' : 'In time.') +
            '**'
          )
        }),
      ),
    ],
    [
      page(
        'Search the answers',
        `The usual search looks for a *position*. This one looks for a *speed*, between 1 and the thickest book. For each candidate, a small function checks whether it’s good enough.

So you need two things: a range that certainly contains the answer, and a check that switches once. The loop is the same as before.`,
        code(
          'def in_time(k):\n    days = sum(ceil(p / k) for p in books)\n    return days <= 8\n\nleft, right = 1, max(books)',
          [0, 2],
          'Can we make it with k pages?',
        ),
      ),
      page(
        'Closing in on the speed',
        `The range goes from 1 to 200 pages a day.

Seven tries out of two hundred. And you know that 60 is right because 59 isn’t enough.`,
        story(
          'Try 100=2 + 1 + 2 = 5 days. In time. Look lower: 1 to 100.|Try 50=3 + 2 + 4 = 9 days. Too slow: 51 to 100.|Try 75=2 + 2 + 3 = 7 days. In time: 51 to 75.|And so on=63 works, 57 doesn’t, 60 works, 59 doesn’t. It’s 60.',
          (i) =>
            ruler(
              [
                '1:Low|100:Try|200:High',
                '1:Low|50:Try|100:High',
                '51:Low|75:Try|100:High',
                '59:Too slow|60:Answer',
              ][i],
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Does it switch only once?',
        `Before you search an answer this way, make sure that there’s a single turning point.

Phrases like *the smallest … that still* or *the largest … that fits* are a strong hint. Then look for the check that answers yes or no.`,
        python(
          `ask = "fits"  # try "profit"
sizes = [1, 2, 3, 4, 5, 6]

if ask == "fits":
    row = [size >= 4 for size in sizes]  # is the bag big enough?
else:
    row = [size * (7 - size) >= 12 for size in sizes]
print(row)

switches = sum(a != b for a, b in zip(row, row[1:]))
print("one switch" if switches == 1 else "can't search this")`,
          'Look at the profit: set `ask` to `"profit"`.',
          'ask = "fits" ~> ask = "profit"',
          "can't search this",
        ),
      ),
    ],
    [
      '',
      'Try a capacity, and add up the hours for every pile, rounded up. If it’s fast enough, see whether one less would do as well.',
    ],
    [
      'If one speed is fast enough, every higher speed is too, so there’s a single turning point.',
      'The right answer is the one that works while the next smaller one doesn’t.',
    ],
    'The pile of 3 alone takes 2 hours, and it’s 9 in total.|1 + 2 + 3 = 6 hours.|1 + 2 + 2 = 5 hours.|One hour per pile, 3 in total.',
  ),
]
