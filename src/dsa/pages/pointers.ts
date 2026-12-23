import { python } from '../../run/model.ts'
import { sum } from '../../llm/model.ts'
import { row, tall } from './boards.ts'
import {
  choose,
  code,
  compare,
  dial,
  formula,
  lengths,
  lesson,
  lines,
  page,
  sim,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const pointers = [
  lesson(
    [
      page(
        'Two gift cards',
        `You have gift cards worth 2, 4, 7, 9, 13 and 18 dollars. You’d like to use exactly two of them to pay for something that costs $16.

They’re sorted, and that’s a present. Put one finger on the smallest and one on the largest. Now each sum tells you *which way* to move.`,
        row('2 4 7 9 13 18', [0, 5]),
      ),
      page(
        'Watch the fingers',
        `If the sum is too high, the right card has to go. If it's too low, the left one does. The two arrows under the list are your fingers.

Five looks for six cards. Each one got rid of a card that nobody could use. Watch what happens with a target that no pair can reach: the fingers meet, and the loop ends.`,
        sim(
          'code',
          {
            code: `nums = [2, 4, 7, 9, 13, 18]
target = 16
left, right = 0, len(nums) - 1
while left < right:
    total = nums[left] + nums[right]
    if total == target:
        print(nums[left], "+", nums[right])
        break
    if total > target:
        right -= 1
    else:
        left += 1`,
          },
          'Change the target so that the program ends at 4 + 18.',
          'edited=1 ended=1 answer=18',
        ),
      ),
    ],
    [
      page(
        'Why no pair gets lost',
        `It feels risky to drop a number after a single comparison. But look at what you know. You didn’t compare the 18 with *some* card. You compared it with the smallest one there is, and the sum was still too high.

So one comparison answers a whole row of questions. That only works because the list is sorted.`,
        versus('18 with 2: Too much', '18 with 4, 7, 9, 13: Even more; No need to look'),
      ),
      page(
        'How much that saves',
        `Trying all pairs works for short lists. Watch what happens as they get longer.

A position that remembers where you are in a list is called a [[pointer]]. Two of them, walking toward each other, turn n² into n.`,
        dial(
          'Items',
          '10|100|*1000|10000|100000',
          (n) =>
            'With {} items, there are ' +
            ((n * (n - 1)) / 2).toLocaleString('en-US') +
            ' pairs. Two fingers need at most **' +
            (n - 1).toLocaleString('en-US') +
            ' steps**.',
        ),
      ),
    ],
    [
      page(
        'And if it isn’t sorted?',
        `You won’t always be handed a sorted list. Then you have a decision to make.

There’s a catch: sorting moves the numbers around. If they want the original *positions*, you have to carry those along.`,
        python(
          `numbers = [9, 1, 7, 3]
target = 12
row = numbers  # try sorted(numbers)

left, right = 0, len(row) - 1
while left < right and row[left] + row[right] != target:
    # Moving a finger only makes sense in a sorted list.
    if row[left] + row[right] < target:
        left += 1
    else:
        right -= 1
print("pair:", row[left], "and", row[right] if left < right else "nobody")`,
          'Sort first: use `sorted(numbers)` instead of `numbers`.',
          'row = numbers ~> row = sorted(numbers)',
          'pair: 3 and 9',
        ),
      ),
    ],
    [
      'In a sorted list, one comparison can rule out a number for good. Which one of the two has already been given its best chance?',
      'Begin at both ends. If the sum is too small, the small one has no chance left, and if it’s too large, the large one hasn’t.',
    ],
    [
      'If a number is too small even with the largest partner, no other partner can save it.',
      'Every comparison removes one number for good, so the two ends meet after a single pass.',
    ],
    'Even the largest partner wasn’t enough.|It hasn’t been tested yet.|It still has partners to try.|Nothing has ruled it out so far.|Only its smallest partner has failed.',
  ),
  lesson(
    [
      page(
        'Madam, I’m Adam',
        `Some words read the same in both directions: *madam*, *level*, *noon*. They’re called [[palindromes|palindrome]].

You could reverse the word and compare. That’s one line of code and perfectly fine. It just makes a copy, and it looks at every letter although half of them would do.`,
        row('m a d a m', [0, 4]),
      ),
      page(
        'Half the letters do the work',
        `Each comparison settles two letters at once. The one in the middle has no partner and doesn’t need one.

And if the first pair is already different, you’re finished after one look.`,
        dial(
          'Letters',
          [1, 12, 5],
          (n) =>
            'A word with {} letter' +
            (n > 1 ? 's' : '') +
            ' needs at most **' +
            Math.floor(n / 2) +
            '** comparison' +
            (Math.floor(n / 2) === 1 ? '' : 's') +
            '.',
        ),
      ),
    ],
    [
      page(
        'Does the comma count?',
        `*No lemon, no melon.* Is that a palindrome? People would say yes. A program that compares every character says no.

So ask what counts: spaces, punctuation, capital letters? It’s not a detail. It changes the answer.`,
        choose('every character|letters only', [
          'Comparing {}, N meets the period at the end. **Not a palindrome.**',
          'Comparing {} and ignoring case, nolemonnomelon reads the same both ways. **A palindrome.**',
        ]),
      ),
      page(
        'Skip what doesn’t count',
        `You don’t need a cleaned copy of the text. If a finger points at a comma, move it on until it finds a letter.

One small trap: a text with nothing but commas. The inner loops need to stop when the fingers meet, or they’ll run off the end.`,
        code(
          'while i < j:\n    if not s[i].isalnum(): i += 1\n    elif not s[j].isalnum(): j -= 1\n    elif s[i].lower() != s[j].lower():\n        return False\n    else: i += 1; j -= 1',
          [1, 2],
          'Commas are stepped over',
        ),
      ),
    ],
    [
      page(
        'One letter too many',
        `A popular follow-up: may the word become a palindrome if you *delete one letter*?

Try both, and you’re done. After that one repair, the rest has to match without any help.`,
        python(
          `word = "abcda"  # try "abxcba"

for i, letter in enumerate(word):
    rest = word[:i] + word[i + 1:]  # leave this one out
    if list(rest) == list(reversed(rest)):
        print("yes, without", letter)
        break
else:
    print("no single letter saves it")`,
          'Try a word that can be saved: `"abcba"` with an extra letter, `"abxcba"`.',
          'word = "abcda" ~> word = "abxcba"',
          'yes, without x',
        ),
      ),
    ],
    [
      '',
      'Compare the outermost letters, then move both fingers one step inward. Stop at the first pair that doesn’t match.',
    ],
    [
      'A palindrome needs every mirrored pair to match, not only the outer one.',
      'The first mismatch settles it, and nothing further inside can repair it.',
    ],
    'e and e, l and l, and v in the middle.|Both pairs match: n and n, o and o.|One letter mirrors itself.|h and o don’t match.|a and a match, but b and c don’t.',
  ),
  lesson(
    [
      page(
        'Tidy up without a second shelf',
        `Your bookshelf is sorted, and some books are there twice. You’d like to keep one of each, neatly at the left. There’s no second shelf to put them on.

So you work [[in place]]. One hand moves along the shelf and looks at every book. The other hand points at the spot where the next *good* book goes.`,
        strip('Emma|Emma|Dune|Ulysses|Ulysses', [0, 2, 3], 'keep||keep|keep|'),
      ),
      page(
        'Two hands at work',
        `Here they are with the numbers 3, 3, 5, 8, 8. The green frame shows what has been written so far.

The reading hand always moves. The writing hand moves only when something is worth keeping.`,
        story(
          'First 3=Keep it. The next free slot is 1.|Second 3=The same as before. Skip it.|Then 5=New. Write it into slot 1.|Then 8=New. Write it into slot 2.|Last 8=Skip it. Three values are left.',
          (i) =>
            strip(
              ['3|3|5|8|8', '3|3|5|8|8', '3|5|5|8|8', '3|5|8|8|8', '3|5|8|8|8'][i],
              [[0], [0], [0, 1], [0, 1, 2], [0, 1, 2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What about the rest?',
        `After the work, the list is 3, 5, 8, 8, 8. The last two are leftovers. They’re old values that nobody has cleaned up.

That’s normal. The function returns the number 3, which means: *look at the first three and ignore the others.* If you print the whole list and wonder about the end, this is why.`,
        strip('3|5|8|8|8', [0, 1, 2], 'result|result|result|old|old'),
      ),
      page(
        'Is that safe?',
        `You’re writing into the same list that you’re still reading. It sounds dangerous.

If you ever fill a list from the *back*, the same question comes up again with the roles reversed. Always check who’s ahead.`,
        python(
          `ahead = 0  # how far the writer is in front, try 2
values = [1, 2, 3, 4, 5, 6]

for read in range(len(values) - ahead):
    # Behind or level is safe. In front, it overwrites the future.
    values[read + ahead] = values[read]
print(values)`,
          'Let the writer run ahead: set `ahead` to `2`.',
          'ahead = 0 ~> ahead = 2',
          '[1, 2, 1, 2, 1, 2]',
        ),
      ),
    ],
    [
      page(
        'Two of each, please',
        `A small change makes this more interesting: up to two copies of each value may stay. The question *is it new?* becomes *is it different from what I wrote two places ago?*

One line solves it for every limit. Notice that the reading arrow is always at or ahead of the writing one. That's why it's safe to write into the list you're still reading.`,
        sim(
          'code',
          {
            code: `nums = [1, 1, 1, 2, 2, 2, 3]
keep = 1
write = 0
for read in range(len(nums)):
    n = nums[read]
    if write < keep or n != nums[write - keep]:
        nums[write] = n
        write += 1
print(nums[:write])
print("kept:", write)`,
          },
          'Let up to two copies of each number stay. How many numbers are left?',
          'edited=1 ended=1 answer=5',
        ),
      ),
    ],
    [
      'One finger reads every value, and another one marks the next free slot. Slots before that second finger are finished. Count how many are filled.',
      'A run is a group of equal neighbors. You keep one of each, so look for the places where a new value begins.',
    ],
    [
      'The writing finger stands right behind the values you’ve kept, so it always knows where the next one goes.',
      'In a sorted list, a value is new exactly when it differs from the one before it.',
    ],
  ),
  lesson(
    [
      page(
        'Close the gaps',
        `A row at the movies has empty seats between the people. They move together, and the empty seats end up at the end. Nobody climbs over anybody else.

An arrangement that keeps the original order is called [[stable]]. It’s a common requirement, and quick solutions break it easily.`,
        row('0 7 0 4 9', [1, 3, 4]),
      ),
      page(
        'Same people, different order',
        `Both of these put the zeros at the back. Only one of them is what was asked for.

When a task says *keep the order*, test with numbers that aren’t sorted. With 1, 2, 3, you might not notice the mistake.`,
        compare(
          'Everyone moves up=7, 4, 9. The order is the same as before.',
          'The last one jumps in=9 takes the first empty seat. Now it’s ahead of the 7.',
          row('7 4 9 0 0', [0, 1, 2]),
          row('9 7 4 0 0', [0]),
        ),
      ),
    ],
    [
      page(
        'One swap at a time',
        `It’s the reader and the writer again. The reader looks for numbers, and the writer waits at the first free seat.

Each number moves at most once, and never past another number.`,
        walk(
          'Read 0=Empty seat. The writer waits here.|Read 7=Swap it into the first free seat.|Read 0=Another empty seat. Move on.|Read 4=Swap it into the next free seat. Done.',
          (i) => row(['0 7 0 4', '7 0 0 4', '7 0 0 4', '7 4 0 0'][i], [[0], [0], [2], [1]][i]),
        ),
      ),
      page(
        'What’s always true in the middle',
        `Stop the loop at any moment and look. On the left, there are finished numbers in the right order. Behind them, there are only zeros, up to the reader. After that, it’s unexplored.

That’s the [[invariant]]. It explains why the swap is harmless: the seat you’re swapping into contains a zero, always.`,
        strip('7|4|0|0|9|0', [2, 3], 'done|done|zero|zero|next|?'),
      ),
    ],
    [],
    [
      'The zeros should end up at the back, and the other numbers must keep their order. Check what a swap with the far end does to that order.',
      'The numbers keep the order in which they already stand. Read from left to right and ignore every zero.',
    ],
    [
      'A swap over a long distance moves a number past its neighbors, and the order is lost.',
      'Moving zeros to the back is a matter of skipping, and nothing gets sorted.',
    ],
  ),
  lesson(
    [
      page(
        'The average of the last seven days',
        `A weather app shows the average of the last seven days. Every morning, a new day comes in, and the oldest one drops out. The other six haven’t changed at all.

A stretch that moves along a list like this is called a [[window]]. Adding up all seven days every morning works, but most of it was already done yesterday.`,
        strip('Mon|Tue|Wed|Thu|Fri|Sat|Sun|Mon', [1, 2, 3, 4, 5, 6, 7], 'out|||||||in'),
      ),
      page(
        'Slide it yourself',
        `Here are your steps for six days, in thousands: 3, 5, 2, 8, 6, 4. The window covers three days.

From one position to the next, look at what’s new and what’s gone. The two in the middle just stay.`,
        dial(
          'Start of the window',
          [0, 3, 0],
          (n) =>
            'Starting at day {}, the window adds up to **' +
            sum([3, 5, 2, 8, 6, 4].slice(n, n + 3)) +
            '**.',
          (n) => row('3 5 2 8 6 4', [n, n + 1, n + 2]),
        ),
      ),
    ],
    [
      page(
        'In and out',
        `So the new sum is the old sum, plus the one that comes in, minus the one that goes out. That’s two steps for a window of three, and two steps for a window of a million.

You need one real sum to begin with. Add up the first window properly, and from there on you only make corrections.`,
        formula('new|=|old|+|comes in|−|goes out'),
      ),
      page(
        'A wide window',
        `How much work is a single slide? Let’s say the window covers a thousand items.

The same idea works for other things you can take back: counts of letters, for example. For a *maximum*, it’s harder. If the largest one leaves, who’s next? We’ll get to that.`,
        lengths(
          'Add it all up again:1000|Correct the edges:2',
          'additions',
          'And you save that at every single step along the list.',
        ),
      ),
    ],
    [
      page(
        'The first window counts',
        `A typical slip hides in the start value, and you’ve met it before.

Also check the width. If the window is wider than the list, there’s no window at all, and you should have agreed on what happens then.`,
        python(
          `numbers = [-5, -3, -1, -8]
best = 0  # try sum(numbers[:2])

for start in range(len(numbers) - 1):
    best = max(best, sum(numbers[start:start + 2]))
# Zero isn't the sum of any window here.
print("best:", best)`,
          'Start with a real window: set `best` to `sum(numbers[:2])`.',
          'best = 0 ~> best = sum(numbers[:2])',
          'best: -4',
        ),
      ),
    ],
    [
      '',
      'Work out the first sum of three. For every step after that, add the number that comes in and subtract the one that leaves.',
    ],
    [
      'When a window moves by one, only its two edges change, so you never have to add the middle again.',
      'You find the best window by comparing sums that differ in just two numbers.',
    ],
  ),
  lesson(
    [
      page(
        'A playlist without repeats',
        `You’re looking for the longest stretch of a playlist in which no song comes twice. Not a selection: a real stretch, one song after the other.

In *R O S E S*, the first four letters are all different. Then comes a second S, and the stretch is over. But that doesn’t mean starting from scratch.`,
        row('R O S E S', [0, 1, 2, 3]),
      ),
      page(
        'Where does the next one start?',
        `When S comes back, the first S has to leave. Everything before it leaves, too, since a stretch has no holes.

A [[dictionary]] with the last position of each letter tells you how far to jump. You don’t have to move one step at a time.`,
        story(
          'R O S E=All different. Length 4.|S again=The last S was at position 2, so the new start is 3.|E S=The stretch goes on from here. The best is still 4.',
          (i) =>
            row(
              'R O S E S',
              [
                [0, 1, 2, 3],
                [2, 4],
                [3, 4],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'An old address',
        `Here’s the trap. The dictionary also remembers letters that dropped out long ago. If one of those comes back, its old position lies *behind* the left edge.

Jump there, and you’d go backward. So the left edge takes the larger of two values: where it is, and where the letter would send it.`,
        code(
          'for right, c in enumerate(s):\n    if c in last:\n        left = max(left, last[c] + 1)\n    last[c] = right\n    best = max(best, right - left + 1)',
          [2],
          'max keeps it from going back',
        ),
      ),
      page(
        'With and without',
        `This program looks for the longest stretch without a repeated letter. For T M M Z T, the answer is 3: M Z T. It says 4. At the second M, the left edge has moved to position 2. Then the last T pulls it back to 1.

An edge that has moved forward must never go back. The repair is one word, \`max\`. Three letters in the right order decide whether the program works, and tests with only one repeated letter won't notice.`,
        sim(
          'code',
          {
            code: `word = list("TMMZT")
last = {}
left = best = 0
for right in range(len(word)):
    c = word[right]
    if c in last:
        left = last[c] + 1
    last[c] = right
    best = max(best, right - left + 1)
print("longest:", best)`,
          },
          'Repair the line that moves `left`, so that the program finds 3.',
          'edited=1 ended=1 answer=3',
        ),
      ),
    ],
    [
      page(
        'Both edges walk one way',
        `Is it slow because two edges are moving? No. The right one goes from start to end once. The left one follows and never turns around. Together, they take at most 2n steps.

Remember this picture. Whenever two pointers only move forward, the whole thing is [[linear]], however the loops are nested.`,
        lines('Right edge:0 1 2 3 4 5 6|Left edge:0 0 0 2 2 4 4', 'Time', 'Position'),
      ),
    ],
    [
      'The left edge has already moved past an old problem. Ask whether going back would let that problem in again.',
      'Let the right edge move forward. When a letter comes up again, the left edge jumps to just after its previous place.',
    ],
    [
      'The left edge only moves forward, because everything behind it has already been ruled out.',
      'The longest block ends just before a repeat, or at the end of the list.',
    ],
  ),
  lesson(
    [
      page(
        'Three good evenings',
        `You read 8, 3, 10, 9 and 2 pages on five evenings. What’s the shortest run of evenings with at least 19 pages?

The first three make 21, so that’s enough. But is it the shortest run? Once you’ve reached the goal, the interesting question is what you can leave out.`,
        tall('8 3 10 9 2', [0, 1, 2]),
      ),
      page(
        'Grow, then shrink',
        `Extend the window on the right until it’s enough. Then remove evenings on the left for as long as it still is.

The answer is two evenings, 10 and 9. The window found it on the way, without ever going back.`,
        story(
          '8, 3, 10=21 pages. Enough, with 3 evenings.|Without 8=13 pages. Too few, so grow again.|Add 9=22 pages. Enough, still 3 evenings.|Without 3=19 pages. Exactly enough, with 2 evenings.|Without 10=9 pages. Too few. Adding 2 doesn’t help.',
          (i) => tall('8 3 10 9 2', [[0, 1, 2], [1, 2], [1, 2, 3], [2, 3], [3]][i]),
        ),
      ),
    ],
    [
      page(
        'The silent assumption',
        `Why may you be so sure when you shrink? Because of a rule you’ve been using without saying it: adding an evening raises the sum, and removing one lowers it.

That’s true as long as no number is negative. With a −4 in the list, the sum goes up and down, and *too few* no longer means *keep growing*.`,
        lines('Only positive:0 3 5 9 12|With a −4:0 3 5 1 4', 'Items', 'Sum'),
      ),
      page(
        'Count the steps',
        `The code has a \`while\` inside a \`for\`. By now, you know what to ask.

If the numbers can be negative, this problem gets much harder, and the solution uses running totals. In an interview, it’s enough to notice it and say so.`,
        python(
          `size = 10  # try 1000
numbers = [1 + i % 4 for i in range(size)]

left = total = steps = 0
for n in numbers:
    total += n
    steps += 1  # the right edge moves
    while total >= 7:
        total -= numbers[left]
        left += 1
        steps += 1  # the left edge moves, never back
print("numbers:", size)
print("steps:", steps, "- never more than", 2 * size)`,
          'Use a longer list: set `size` to `1000`.',
          'size = 10 ~> size = 1000',
          'numbers: 1000',
        ),
      ),
    ],
    [],
    [
      '',
      'A window that starts with a negative number would get *better* without it. Look for lists where a single item is already enough.',
    ],
    [
      'The first window that’s good enough isn’t the shortest, so keep shrinking until it fails.',
      'Shrinking works only if removing an item always lowers the sum, and a negative number breaks that.',
    ],
  ),
  lesson(
    [
      page(
        'The shortest board',
        `A wooden barrel holds water only up to its shortest board. You can make all the others as tall as you like, and it won’t help.

Two walls and the ground between them work the same way. The water stands as high as the *lower* wall, and it’s as wide as the gap.`,
        tall('3 6 2 5', [0, 3]),
      ),
      page(
        'Wide or high?',
        `The walls are 3, 6, 2 and 5, and they’re one step apart. Which pair holds more?

So you can’t simply take the widest pair, and you can’t take the two highest ones blindly either. You need to compare, but not all of them.`,
        choose('the outer two|the two highest', [
          'With {}, the water is 3 high and 3 wide: **9**.',
          'With {}, it’s 5 high and only 2 wide: **10**.',
        ]),
      ),
    ],
    [
      page(
        'Give up the lower one',
        `The walls are 4, 8, 3, 7, 5. Begin with the widest pair, and at every step, let go of the lower wall.

The very first pair won. You can’t know that in advance, so you keep the best and go on to the end.`,
        story(
          '4 and 5=4 high, 4 wide: 16. Give up the 4.|8 and 5=5 high, 3 wide: 15. Give up the 5.|8 and 7=7 high, 2 wide: 14. Give up the 7.|8 and 3=3 high, 1 wide: 3. The best was 16.',
          (i) =>
            tall(
              '4 8 3 7 5',
              [
                [0, 4],
                [1, 4],
                [1, 3],
                [1, 2],
              ][i],
            ),
        ),
      ),
      page(
        'The argument in two lines',
        `Why is it safe to drop the lower wall? Take any partner that’s closer. The gap is smaller, and the water can’t rise above the lower wall itself. So this wall has already seen its best day.

You can’t say that about the higher wall. A closer partner might be taller than the current one.`,
        versus(
          'Lower wall: Best partner was the farthest; Let it go',
          'Higher wall: Could still find a better one; Keep it',
        ),
      ),
    ],
    [
      page(
        'Three shapes of two pointers',
        `You’ve now seen three ways for two positions to move through a list. Many problems turn out to be one of them.

When you read a new task, ask which of these movements would let you *never look at something again*.`,
        tiles(
          'From both ends=For sorted lists and for pairs. Each step rules out one end.|Reader and writer=For cleaning up in place. The writer never overtakes the reader.|A sliding window=For the best stretch. Both edges only move forward.',
        ),
      ),
    ],
    [
      '',
      'Work inward from both ends, and always give up the lower wall. Keep the best area you’ve seen on the way.',
    ],
    [
      'The lower wall has already had its widest partner, so it can’t do any better.',
      'Height matters only up to the lower wall, so two high walls can beat a wide gap.',
    ],
    'Its area is limited by itself, so a higher wall may help.|The gap shrinks, and the 2 still decides the height.',
  ),
]
