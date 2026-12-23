import { python } from '../../run/model.ts'
import { row, spans, tree } from './boards.ts'
import {
  choose,
  code,
  compare,
  dial,
  lengths,
  lesson,
  lines,
  page,
  sim,
  story,
  strip,
  versus,
  walk,
} from '../../read/model.ts'

export const greedy = [
  lesson(
    [
      page(
        'The emergency room',
        `In an emergency room, nobody is served in the order of arrival. The most urgent case goes first. When it’s gone, you need the next most urgent one. Who’s in 37th place? Nobody cares.

A [[heap]] does exactly that much and no more. Every parent is at most as large as its children, so the smallest is always on top.`,
        tree('2 5 3 9 6 4 8', [0]),
      ),
      page(
        'A tree in a list',
        `A heap is drawn as a tree and stored as an ordinary list, row by row, without gaps.

The children of position i are at 2i + 1 and 2i + 2. So you don’t need any arrows, just a bit of arithmetic.`,
        compare(
          'As a tree=3 is a child of 2. Its own children are 4 and 8.',
          'As a list=3 is at position 2. Its children are at positions 5 and 6.',
          tree('2 5 3 9 6 4 8', [2, 5, 6]),
          row('2 5 3 9 6 4 8', [2, 5, 6]),
        ),
      ),
    ],
    [
      page(
        'A newcomer climbs up',
        `Taking the top away makes something sink. Adding works the other way around: put the new item at the end and let it climb, as long as it's smaller than its parent.

A newcomer only ever swaps with its own ancestors. Nothing else has to move. Under the tree, you can see the same heap as a list, and that's how a computer stores it.`,
        sim(
          'tree',
          { kind: 'heap', keys: [2, 5, 3, 9, 6, 4, 8] },
          'Insert a number that climbs all the way to the top.',
          'steps>=4',
        ),
      ),
      page(
        'How far is it to the top?',
        `A heap is always filled row by row, so it can’t tip over like a search tree.

A million items, and at most nineteen swaps. That’s why heaps are used wherever *who’s next?* is asked all the time.`,
        dial(
          'Items',
          '7|127|*1023|1048575',
          (n) =>
            'With {} items, there are ' +
            Math.log2(n + 1) +
            ' levels, so at most **' +
            (Math.log2(n + 1) - 1) +
            ' swaps**.',
        ),
      ),
    ],
    [
      page(
        'It isn’t sorted',
        `Be careful with what a heap promises. It’s easy to read more into it than there is.

If you need everything in order, take the top away again and again. That’s called heapsort.`,
        python(
          `heap = [1, 2, 7]  # try 1, 7, 2

ok = heap[0] <= heap[1] and heap[0] <= heap[2]
print("a valid heap:", ok)
# Parents before children, but children in any order
print("second item:", heap[1])
print("second smallest:", sorted(heap)[1])`,
          'Swap the two small ones: use `[1, 7, 2]`.',
          'heap = [1, 2, 7] ~> heap = [1, 7, 2]',
          'second item: 7',
        ),
      ),
    ],
    [
      '',
      'Compare the large number with both children and swap it with the smaller one. Continue until neither child is smaller.',
    ],
    [
      'The smaller child has to move up, because it’s the only one that can sit above the other.',
      'A number that’s too large sinks along a single path, and the rest of the heap stays untouched.',
    ],
    'If the 5 went up, it would sit above the 4.|The smaller of the two may sit above both.',
  ),
  lesson(
    [
      page(
        'Three places on the podium',
        `A long race is going on, and the podium shows the three best times so far. A new runner arrives. Whom do you compare them with? Not with the winner. Only with the one in third place.

If they’re worse than that, they’re out. If they’re better, the third one leaves. A million runners, and you never look at more than three.`,
        strip('8|6|3', [2], '1st|2nd|3rd'),
      ),
      page(
        'The podium at work',
        `The scores 4, 9, 1, 7 and 6 come in, and we keep the best three.

The 9 was never touched. Everything happens at the weak end.`,
        walk(
          'First three=4, 9 and 1 get in. The weakest is 1.|7 arrives=Better than 1. The 1 leaves, and the weakest is now 4.|6 arrives=Better than 4. The 4 leaves: 6, 7, 9.',
          (i) => strip(['1|4|9', '4|7|9', '6|7|9'][i], [0], ['weakest||', 'weakest||', 'weakest||'][i]),
        ),
      ),
    ],
    [
      page(
        'Smallest on top, really?',
        `You’re looking for the *largest* values, and the solution uses a heap with the *smallest* on top. That confuses nearly everyone at first.

Think of the podium. The question you ask again and again is *who has to leave?* It’s always the weakest, so the weakest should be the easiest to reach.`,
        tree('6 9 7', [0]),
      ),
      page(
        'Or sort everything?',
        `Sorting all the scores and taking the first ten works, too. It just does a lot more than you asked for.

There’s another reason. If the numbers keep coming, you can’t sort them at the end, because there is no end.`,
        lengths(
          'Sort a million:20000000|Keep the best 10:4000000',
          'comparisons',
          'Rough numbers for the worst case. The second one also needs memory for ten items only.',
        ),
      ),
    ],
    [
      page(
        'In Python',
        `The library has a [[heap]] ready for you, and it always has the smallest on top. That suits us well here.

The last line does two things at once: it puts the newcomer in and takes the smallest out. If the newcomer is the smallest, it goes straight out again.`,
        code(
          'import heapq\ntop = scores[:3]\nheapq.heapify(top)\nfor s in scores[3:]:\n    heapq.heappushpop(top, s)',
          [4],
          'In, and the weakest out',
        ),
      ),
    ],
    [
      '',
      'Go through the numbers one by one with only three places. A newcomer gets in only by pushing out the weakest.',
    ],
    [
      'Only the weakest of the current winners decides whether a newcomer gets in.',
      'At the end, the three places hold the three largest numbers, whatever order they came in.',
    ],
    'It beats the weakest, the 3.|It beats the 3 as well, and even the rest.|Smaller than the weakest.|It has no chance either.',
  ),
  lesson(
    [
      page(
        'Two gold medals',
        `Two swimmers touch the wall at exactly the same moment. Both get gold. Then nobody gets silver, and the next one gets bronze.

That’s one way to count. A school might say that the next one is *second*, because there are only two different times. Before you look for the third largest value, find out which world you’re in.`,
        strip('52.1|52.1|52.4|53.0', [0, 1], 'gold|gold|bronze|'),
      ),
      page(
        'Third place, two answers',
        `The scores are 90, 90, 80 and 70.

Neither is more correct. The task usually hides it in a word like *distinct*, or in an example with a repeated number.`,
        choose('every score|different scores', [
          'If you count {}, the third largest is **80**.',
          'If you count {}, the third largest is **70**.',
        ]),
      ),
    ],
    [
      page(
        'Without sorting it all',
        `If you need just one ranked value, sorting is more than necessary. Pick any number and split the list: larger ones to the left, smaller ones to the right.

Now count. If exactly two are on the left, your number is the third largest, and you’re done. Otherwise, you know which side to continue on. It’s called [[quickselect]].`,
        row('9 8 7 5 2', [2]),
      ),
      page(
        'Splitting twice',
        `We’re looking for the second largest of 5, 9, 2, 8, 7.

On average, the work is linear, because the part you continue with keeps getting smaller. With bad luck, it’s n². Picking the number at random makes bad luck very unlikely.`,
        story(
          'Split at 7=Larger: 9, 8. Smaller: 5, 2. So 7 is third.|Go left=We want the second, so it must be 9 or 8.|Split at 8=Larger: only 9. So 8 is the second largest.',
          (i) => row(['9 8 7 5 2', '9 8', '9 8'][i], [[2], [0, 1], [1]][i]),
        ),
      ),
    ],
    [
      page(
        'When there’s no fourth',
        `Finally, the edge case for this one.

You’ll have noticed the pattern by now. Half of the interview is code, and the other half is asking what should happen when things get odd.`,
        python(
          `k = 2  # try 1
values = sorted(set([7, 7, 7]), reverse=True)

if k <= len(values):
    print("number", k, "is", values[k - 1])
else:
    # Say so. An invented number would go unnoticed.
    print("there are only", len(values), "different values")`,
          'Ask for the largest one: set `k` to `1`.',
          'k = 2 ~> k = 1',
          'number 1 is 7',
        ),
      ),
    ],
    [
      'The two nines share the value, but do they share a rank? Count along the list the way the question defines it.',
      'Write the numbers from largest to smallest, and write repeated ones as often as they occur. Then count to four.',
    ],
    [
      'With every copy counted, two equal values take up two ranks.',
      'Whether you count copies or distinct values can change the answer, so the rule must be clear.',
    ],
  ),
  lesson(
    [
      page(
        'Two lines become one',
        `Two sorted lines of children, smallest first, should become one. You don’t need to look at everybody. The smallest child of all is at the front of one of the lines, so compare those two.

Take the smaller one, and that line moves up. Then compare the fronts again.`,
        versus('Line A: 2; 7; 9', 'Line B: 3; 4; 8'),
      ),
      page(
        'Zip them together',
        `Two sorted lists become one. Compare the two fronts, take the smaller one and move that finger on. The arrows under the lists show where you are.

Each comparison places one number for good. As soon as one list is empty, the rest of the other can simply be added, since it's sorted already. So for two lists with a thousand items each, you need at most 1,999 comparisons.`,
        sim(
          'code',
          {
            code: `a = [2, 7]
b = [3, 4, 8]
i = j = looks = 0
out = []
while i < len(a) and j < len(b):
    looks += 1
    if a[i] <= b[j]:
        out.append(a[i])
        i += 1
    else:
        out.append(b[j])
        j += 1
out += a[i:] + b[j:]
print(out)
print("comparisons:", looks)`,
          },
          'Five numbers took 4 comparisons. Change the numbers so that 2 are enough.',
          'edited=1 ended=1 answer=2',
        ),
      ),
    ],
    [
      page(
        'A hundred lines',
        `With two lines, one comparison is enough. With a hundred, you’d have to look at a hundred fronts each time. That sounds like a job you’ve seen: *who’s the smallest right now?*

So put the fronts into a [[heap]]. Take the top, and put the next one from the same line in its place. The heap never holds more than one item per line.`,
        tree('1 2 4', [0]),
      ),
      page(
        'How much it helps',
        `Compare looking at every front with asking the heap.

Search engines and databases do this all the time. Each part of the data is sorted on its own, and then the parts are merged.`,
        dial(
          'Number of lines',
          '2|8|*64|1024',
          (n) =>
            'With {} lines, checking all fronts takes ' +
            (n - 1).toLocaleString('en-US') +
            ' comparison' +
            (n > 2 ? 's' : '') +
            ' per item. The heap has only **' +
            Math.log2(n) +
            ' level' +
            (n > 2 ? 's' : '') +
            '** below the top.',
        ),
      ),
    ],
    [
      page(
        'When two fronts are equal',
        `There’s a trap in Python that has cost many people their nerves.

Put the number of the line between the two: value, line, node. The line numbers differ, so nobody ever compares the nodes.`,
        python(
          `with_row = False  # try True
class Node:
    pass

a, b = (5, Node()), (5, Node())
if with_row:
    a, b = (5, 0, Node()), (5, 1, Node())
try:
    # Equal numbers? Then Python compares the next part.
    print("a first:", a < b)
    print("no problem")
except TypeError as problem:
    print("crash:", problem)`,
          'Put the row number in between: set `with_row` to `True`.',
          'with_row = False ~> with_row = True',
          'no problem',
        ),
      ),
    ],
    [
      'When a value leaves, only its own line moves forward. Who was standing behind the 1?',
      'At any moment, the next value is the smallest of the three fronts. After taking it, look at who moves up.',
    ],
    [
      'The next smallest value is always at the front of one of the lines.',
      'Because each line is sorted, looking at the fronts is enough to merge all of them.',
    ],
  ),
  lesson(
    [
      page(
        'When was somebody home?',
        `Ana was home from 0 to 3 and Ben from 2 to 5. Later, Cleo was there from 7 to 9. When was *anybody* home? From 0 to 5, and from 7 to 9.

You’ve just merged overlapping ranges. Calendars do it when they show you as *busy*, no matter how many meetings are the reason.`,
        spans('0-3 2-5 7-9'),
      ),
      page(
        'Sort them first',
        `Unsorted, any range could overlap with any other. Then you’d have to compare them all.

Once they’re sorted by their start, a range can only touch the block you’re currently building. If it doesn’t, no later one will either, and the block is finished.`,
        compare(
          'As they came in=You’d have to look back and forth.',
          'Sorted by start=One pass from top to bottom is enough.',
          spans('7-9 0-3 2-5'),
          spans('0-3 2-5 7-9'),
        ),
      ),
    ],
    [
      page(
        'Build the blocks',
        `Keep one block open, and remember where it ends. That’s the only thing you need to know about the past.

The third range is the interesting one. It’s hidden inside the block and changes nothing.`,
        story(
          '0–3=The first block: 0 to 3.|2–5=Starts before 3. The block now ends at 5.|3–4=Starts before 5 and ends before 5. No change.|7–9=Starts after 5. Close the block, and open a new one.',
          (i) => spans('0-3 2-5 3-4 7-9', [[0], [0, 1], [0, 1, 2], [3]][i]),
        ),
      ),
      page(
        'Which end wins?',
        `When a range joins the block, you have to update the end. This program takes the end of the newest range. It says that 0–9 and 2–4 make a block from 0 to 4, and five busy hours disappear.

A range can be swallowed completely by an earlier one. So the *larger* end wins. A test in which that happens finds this mistake at once. Without such a test, it stays hidden for months.`,
        sim(
          'code',
          {
            code: `ranges = [[0, 9], [2, 4], [11, 12]]
blocks = [ranges[0]]
for start, end in ranges[1:]:
    last = blocks[-1]
    if start <= last[1]:
        last[1] = end
    else:
        blocks.append([start, end])
print(blocks)
print("busy:", sum(b - a for a, b in blocks))`,
          },
          'Repair the line that updates the end. The day has 10 busy hours.',
          'edited=1 ended=1 answer=10',
        ),
      ),
    ],
    [
      page(
        'Do they touch?',
        `One meeting ends at 3, and the next one begins at 3.

In code, the whole difference is one character: \`<=\` or \`<\`. In a calendar, it’s the difference between a free moment and none.`,
        python(
          `last_end = 3  # the first meeting ends at 3
start = 3  # and the next one begins

if start <= last_end:  # try <
    print("one block, I'm busy all the time")
else:
    print("two blocks, they don't collide")`,
          'Ask for collisions: change `<=` to `<`.',
          'start <= last_end ~> start < last_end',
          'two blocks',
        ),
      ),
    ],
    [
      '',
      'Follow the first block and keep its end in mind. A range that starts before or exactly at that end still belongs to it.',
    ],
    [
      'After sorting by start, you only need to compare each range with the current block.',
      'Ranges can be connected through others, even if they don’t touch each other directly.',
    ],
  ),
  lesson(
    [
      page(
        'How many coat hooks?',
        `You’re giving a party. Fifty people will drop by over the evening, but they come and go. How many coat hooks do you need? Not fifty. As many as there are guests at the busiest moment.

You don’t even need to know *who* is there. Coming in is plus one, and leaving is minus one.`,
        lines('Guests:0 1 2 3 2 3 1 0', 'Time', 'Coats'),
      ),
      page(
        'Only arrivals and departures',
        `Three meetings: 0–3, 1–2 and 2–5. Nothing interesting happens between the times when somebody comes or goes.

So you sort the *moments*, not the meetings. Six moments, one counter.`,
        story(
          'At 0=One begins. 1 room.|At 1=Another begins. 2 rooms.|At 2=One ends, one begins. Still 2 rooms.|At 3 and 5=One ends, then the last one. The peak was 2.',
          (i) => spans('0-3 1-2 2-5', [[0], [0, 1], [0, 2], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'Two at the same time',
        `At 2, one meeting ends and another one begins. Which do you count first? If the room is free from 2 on, the ending comes first.

You don’t need a special case for that. Sort the moments by time, and for equal times, by the change: −1 comes before +1 all by itself.`,
        strip('+1|+1|−1|+1|−1|−1', [2, 3], '0|1|2|2|3|5'),
      ),
      page(
        'If you get it wrong',
        `One meeting ends at 2, and another one starts at 2. This program counts the start first, so it goes up to 3 before it comes down. You'd rent a room that nobody ever uses.

Python sorts pairs by the first number and then by the second. Since −1 is smaller than 1, plain sorting puts the ends first, and the problem disappears. It's not a disaster, but it's the kind of mistake an interviewer is waiting for.`,
        sim(
          'code',
          {
            code: `meetings = [(0, 3), (1, 2), (2, 5)]
moments = []
for start, end in meetings:
    moments.append((start, 1))
    moments.append((end, -1))
moments.sort(key=lambda m: (m[0], -m[1]))
rooms = most = 0
for time, change in moments:
    rooms += change
    most = max(most, rooms)
print("rooms:", most)`,
          },
          'Two rooms are enough. Change how the moments are sorted.',
          'edited=1 ended=1 answer=2',
        ),
      ),
    ],
    [
      page(
        'A second solution',
        `You can also think from the rooms’ point of view. Sort the meetings by their start and keep a [[heap]] with the times when rooms become free.

If the earliest one is free by now, use it. If not, open another room. This version also tells you *which* room each meeting gets, and the counter can’t do that.`,
        code(
          'for start, end in sorted(meetings):\n    if free and free[0] <= start:\n        heapq.heappop(free)\n    heapq.heappush(free, end)\nreturn len(free)',
          [1, 2],
          'Reuse the earliest free room',
        ),
      ),
    ],
    [
      '',
      'For each meeting, check whether it started at 5 or earlier and ends later than 5. The one that ends at 5 is already gone.',
    ],
    [
      'The number of rooms you need is the highest number of meetings running at once.',
      'If an ending meeting leaves first, its room is free for the one that starts at the same time.',
    ],
  ),
  lesson(
    [
      page(
        'A day at the festival',
        `There are more concerts than you can see, and some overlap. You’d like to see as *many* as possible. Which one do you pick first?

It’s tempting to take what looks best at the moment and never look back. A method like that is called [[greedy]]. It’s fast and simple. And it’s right only if you pick by the right rule.`,
        spans('0-6 1-3 4-5 5-8 7-9'),
      ),
      page(
        'Three rules that sound good',
        `Take the concert that starts first. Or the shortest one. Or the one that ends first. All three sound sensible. This program sorts the concerts by a rule and then takes every one that still fits.

With \`s[0]\`, it goes to the concert that starts first and lasts all day. To kill a rule, you need just one example like this. To trust one, you need an argument. That's next.`,
        sim(
          'code',
          {
            code: `shows = [(0, 9), (1, 3), (2, 4), (3, 6), (7, 9)]
shows.sort(key=lambda s: s[0])
free = 0
seen = []
for start, end in shows:
    if start >= free:
        seen.append((start, end))
        free = end
print(seen)
print("concerts:", len(seen))`,
          },
          'Change the rule after `lambda s:` until you get to see three concerts.',
          'edited=1 ended=1 answer=3',
        ),
      ),
    ],
    [
      page(
        'Why the earliest end is safe',
        `Imagine that somebody has found a perfect plan, and it starts with another concert. Swap that first one for yours, the one that ends earliest.

Does anything break? No. Yours is over at least as early, so everything after it still fits. The plan is as long as before. So there’s always a perfect plan that starts with your choice. This is an [[exchange argument]].`,
        versus('Their plan: Ends at 5; then B; then C', 'Yours: Ends at 3; then B; then C'),
      ),
      page(
        'Run through it',
        `Six concerts, sorted by their end: 1–4, 3–5, 0–6, 5–7, 6–10, 8–11.

One pass, and only one number to remember: when you’re free again. Nobody had to compare whole schedules.`,
        story(
          '1–4=Take it. You’re free at 4.|3–5 and 0–6=Both start before 4. Skip them.|5–7=Starts after 4. Take it. You’re free at 7.|6–10=Starts before 7. Skip it.|8–11=Take it. Three concerts.',
          (i) => spans('1-4 3-5 0-6 5-7 6-10 8-11', [[0], [0], [0, 3], [0, 3], [0, 3, 5]][i]),
        ),
      ),
    ],
    [
      page(
        'Now your favorite band plays',
        `Change one detail: some concerts are worth more to you than others.

A small change in the task can destroy a beautiful solution. You’ll see how to handle this one in the last lesson of the course.`,
        python(
          `joy = {"headliner": 1, "opener": 1, "duo": 1}  # try 10

# The headliner plays all evening, the others fit one after another.
both = joy["opener"] + joy["duo"]
print("two short ones:", both, " headliner:", joy["headliner"])
print("better:", "two short ones" if both > joy["headliner"]
      else "only the headliner")`,
          'You love the headliner: set its `joy` to `10`.',
          'joy = {"headliner": 1, ~> joy = {"headliner": 10,',
          'better: only the headliner',
        ),
      ),
    ],
    [
      '',
      'Sort by the end. Take the first talk, and then always the next one that starts after you’re free again.',
    ],
    [
      'The talk that ends first leaves the most time for everything after it.',
      'Repeating that choice gives you the largest possible number of talks.',
    ],
    'It’s over at 4, and the rest of the day is free.|It lets you go at 6.|You’re stuck until 7.|It blocks the entire day.',
  ),
  lesson(
    [
      page(
        'Stepping stones',
        `You cross a river on stones. A number on each stone says how far you can jump from it, at most. On the 3, you can take one, two or three steps forward. On the 0, you’re stuck.

Can you get to the last stone? There are many ways to jump, and trying them all would take forever. Fortunately, you don’t have to.`,
        row('3 1 0 2 1', [0, 3, 4], true),
      ),
      page(
        'How far could I get?',
        `Ask only one question at each stone: what’s the farthest one I could reach by now?

You didn’t choose a route. You only pushed a border forward. Everything up to the border is reachable.`,
        story(
          'Stone 0=0 + 3. The border is at 3.|Stone 1=1 + 1 = 2. Not farther than 3.|Stone 2=2 + 0 = 2. Still 3.|Stone 3=3 + 2 = 5. That’s past the end.',
          (i) =>
            row(
              '3 1 0 2 1',
              [
                [0, 1, 2, 3],
                [0, 1, 2, 3],
                [0, 1, 2, 3],
                [0, 1, 2, 3, 4],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two lines that matter',
        `If you arrive at a stone beyond the border, there’s a gap that nobody can cross. Then stop.

Otherwise, let the stone push the border. It’s a [[greedy]] method, and it’s safe, because a farther border never takes anything away from you. You can always jump shorter.`,
        code(
          'reach = 0\nfor i, jump in enumerate(stones):\n    if i > reach: return False\n    reach = max(reach, i + jump)\nreturn True',
          [2, 3],
          'Check the gap, then push the border',
        ),
      ),
      page(
        'A strong stone too far away',
        `The stones are 2, 1, 0, 9, 1. Many people see the 9 and feel hopeful. The border doesn't care about hope. It stops at stone 2, where the number is 0, and nobody ever gets to use the 9.

One small change in the right place is enough, though. Follow \`border\` in the picture. It always shows the farthest stone you could stand on, and it's the only thing the program needs to know.`,
        sim(
          'code',
          {
            code: `stones = [2, 1, 0, 9, 1]
border = 0
for i in range(len(stones)):
    if i > border:
        break
    border = max(border, i + stones[i])
last = len(stones) - 1
print("you get to stone", min(border, last))`,
          },
          'Change a single number so that you can reach the last stone, number 4.',
          'edited=1 ended=1 answer=4',
        ),
      ),
    ],
    [
      page(
        'And with as few jumps as possible?',
        `The follow-up question asks for the smallest number of jumps. Think in waves. With one jump, you reach stones 1 to 3. With two jumps, everything those can reach, and so on.

When you leave the current wave, you need another jump. It’s the same border, plus a counter.`,
        strip('3|1|0|2|1', [1, 2, 3], 'start|1 jump|1 jump|1 jump|2 jumps'),
      ),
    ],
    [
      'Every stone tells you how far you *may* jump, not how far you must. Compare what the two possible landings offer you.',
      'Go from left to right and keep the farthest point you could reach so far. A stone beyond that point is useless, however strong it is.',
    ],
    [
      'A longer jump isn’t automatically better, because what counts is where you can go from there.',
      'As long as the farthest reachable point moves on, everything before it can be reached.',
    ],
  ),
]
