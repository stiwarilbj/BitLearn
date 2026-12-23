import { python } from '../../run/model.ts'
import { row, spans, squares, tree } from './boards.ts'
import {
  branch,
  choose,
  code,
  dial,
  labels,
  lesson,
  note,
  page,
  ruler,
  sim,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
} from '../../read/model.ts'

export const rounds = [
  lesson(
    [
      page(
        'Someone keeps ringing',
        `The doorbell rings. Two seconds later, it rings again. You know it’s the same person, and you don’t run to the door twice. If they ring again in the evening, you do.

Websites have the same problem. An impatient click sends an order twice. The server has to recognize *the same thing again, too soon*.`,
        ruler('0:Ring|2:Again|18:Later', 's'),
      ),
      page(
        'Listen for the hidden words',
        `In these last eight lessons, nobody tells you which method to use. But the task itself drops hints.

Collect such translations. With time, you’ll hear the solution while you’re still reading the question.`,
        tiles(
          '“Arrive one at a time”=You can’t sort or look ahead. You need something you can update.|“The same key”=Look something up by name: a dictionary.|“Within 10 seconds”=Old things stop mattering. You may forget them.',
        ),
      ),
    ],
    [
      page(
        'Does a blocked one count?',
        `Someone rings at 0, 6 and 12 seconds, and the limit is 10. The ring at 6 gets ignored. What about the one at 12?

The example in the task probably doesn’t show the difference. So bring it up. It’s a real product decision, and a good one to ask about.`,
        choose('every ring|only accepted rings', [
          'If {} restarts the clock, the ring at 12 comes 6 seconds after the last one: **ignored**.',
          'If {} restart the clock, the ring at 12 comes 12 seconds after the last one: **accepted**.',
        ]),
      ),
      page(
        'A memory that never forgets',
        `Your dictionary holds the last time of every visitor. After a year, it holds millions of people who’ll never come back.

Once a time is older than the limit, it’s useless. Keep the arrivals in a [[queue]] and remove the expired ones at the front. One check before you delete: if the person has been back since, the dictionary has a newer time, and it must stay.`,
        strip('Ana 3|Ben 9|Ana 14|Cleo 21', [0, 1], 'expired|expired|keep|keep'),
      ),
    ],
    [
      page(
        'Think aloud',
        `In a real interview, your first minute could sound like this. No code yet, and already you’ve shown most of what they want to see.

Then write it. It’ll be six lines, and you’ll know what each one is for.`,
        talk(
          'You: So I need the last time for each key.|You: Does an ignored request reset the clock?|Interviewer: No, it doesn’t.|You: Then a dictionary is enough, and I’ll clean it up later.',
        ),
      ),
    ],
    [
      '',
      'For each arrival, look back three places at most. Is the same key there? A match that’s further away doesn’t count.',
    ],
    [
      'The most recent time of a key is all you need, since every earlier one is even further away.',
      'An arrival is a repeat only if the same key came up within the allowed distance.',
    ],
    'Nothing came before it.|4 is less than the limit of 10.|The gap to 4 is 16 seconds.|The gap to 20 is only 5 seconds.',
  ),
  lesson(
    [
      page(
        'A scratch in the recording',
        `You’ve recorded an interview, and some seconds are damaged. You can repair a few of them. Now you want the longest stretch that’s clean from start to end.

It sounds like a question about *repairing*. But where you repair doesn’t matter in the end. What matters is how many damaged seconds are in the stretch.`,
        row('1 1 0 1 0 1', [0, 1, 2, 3]),
      ),
      page(
        'Say it differently',
        `Rewriting a task is half of the work. *The longest clean stretch after one repair* is the same as *the longest stretch with at most one zero*.

With the new sentence, it’s a [[window]]. You’ve done this before.`,
        story(
          'Grow=Four samples, and one zero inside. That’s allowed. Length 4.|Next sample=A second zero. Too many.|Shrink=Move the left edge past the first zero.|Grow again=Three samples, one zero. The best is still 4.',
          (i) =>
            row(
              '1 1 0 1 0 1',
              [
                [0, 1, 2, 3],
                [0, 1, 2, 3, 4],
                [3, 4],
                [3, 4, 5],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A small dictionary of disguises',
        `The same few problems come back in new clothes. When you read a task, try to find the plain sentence behind the story.

Don’t hurry to do it. It’s the part of the interview where silence is fine, as long as you say what you’re thinking about.`,
        table(
          'The story,The plain sentence/Repair 2 seconds,At most 2 zeros/2 kinds of fruit in a basket,At most 2 different values/Budget for a street,Sum below a limit',
        ),
      ),
      page(
        'No repairs at all',
        `Check whether your new sentence still works at the edges.

If a solution handles the extreme case without extra code, that’s a good sign. You’ve probably understood the problem.`,
        python(
          `repairs = 0  # try 1
samples = [1, 1, 0, 1, 1, 0]

left = bad = longest = 0
for right, sample in enumerate(samples):
    bad += sample == 0
    while bad > repairs:  # works for zero without any extra code
        bad -= samples[left] == 0
        left += 1
    longest = max(longest, right - left + 1)
print("longest:", longest)`,
          'Allow one repair: set `repairs` to `1`.',
          'repairs = 0 ~> repairs = 1',
          'longest: 5',
        ),
      ),
    ],
    [
      page(
        'How much does a repair bring?',
        `The recording is 1, 1, 0, 1, 1, 1, 0, 0, 0, 1.

The first repair joins two good stretches, so it helps the most. The next ones add a single sample each. If they ask you *what’s one more repair worth?*, you’ve got the tool for it.`,
        dial(
          'Repairs',
          [0, 4, 1],
          (n) => {
            const a = [1, 1, 0, 1, 1, 1, 0, 0, 0, 1]
            let l = 0,
              z = 0,
              best = 0
            a.forEach((x, r) => {
              if (!x) z++
              while (z > n) if (!a[l++]) z--
              best = Math.max(best, r - l + 1)
            })
            return (
              'With {} repair' +
              (n === 1 ? '' : 's') +
              ', the longest clean stretch has **' +
              best +
              ' samples**.'
            )
          },
          () => row('1 1 0 1 1 1 0 0 0 1'),
        ),
      ),
    ],
    [
      'Imagine a window that may contain a limited number of damaged samples. How does that number change when the window grows?',
      'Count the zeros inside the window. You may have two. When a third one comes in, the left edge has to move past the first.',
    ],
    [
      'Growing the window can only add damaged samples, so the edges never need to turn around.',
      'The best stretch contains no more damaged samples than you can repair.',
    ],
  ),
  lesson(
    [
      page(
        'A familiar sentence',
        `*What’s the smallest shuttle that still gets everyone there in two trips?* Read it again, slowly. The *smallest … that still*.

You’ve seen this before, with books and pages per day. Somewhere there’s a turning point between *too small* and *big enough*. And you can test any number you like.`,
        strip('5|6|7|8|9', [2], 'no|no|yes|yes|yes'),
      ),
      page(
        'Try some sizes',
        `Five groups wait in line: 3, 5, 2, 6 and 4 people. They board in this order, and no group is split up.

The number of trips never goes up when the shuttle gets bigger. That’s the one property your search needs.`,
        dial('Seats', [6, 20, 9], (n) => {
          let t = 1,
            s = 0
          for (const g of [3, 5, 2, 6, 4]) {
            if (s + g > n) {
              t++
              s = 0
            }
            s += g
          }
          return 'With {} seats, you need **' + t + ' trip' + (t > 1 ? 's' : '') + '**.'
        }),
      ),
    ],
    [
      page(
        'Where does the search begin?',
        `You could start at 0 and end at a million. It would work, but better limits show that you understand the problem.

The shuttle has to hold the largest group, so 6 is the lowest value that makes sense. With 20 seats, everyone fits into one trip, so you’ll never need more. The answer lies in between.`,
        ruler('6:Largest group|20:Everyone at once', ''),
      ),
      page(
        'In this order, please',
        `The groups have to stay in line. That sounds like a restriction. It’s actually a gift.

So never skip over a sentence like *in the given order*. It can be the difference between an easy problem and an impossible one.`,
        choose('in the given order|in any order', [
          'If they board {}, filling each trip as far as possible is **always best**.',
          'If they board {}, it becomes a packing puzzle, and **no fast method is known** for large cases.',
        ]),
      ),
    ],
    [
      page(
        'Two parts, one solution',
        `The search doesn’t know anything about shuttles. The check doesn’t know anything about searching. Each of them is easy to test on its own.

In an interview, write the check first, and try it on one or two numbers. Then put the search around it.`,
        code(
          'def enough(seats):\n    trips, used = 1, 0\n    for g in groups:\n        if used + g > seats:\n            trips, used = trips + 1, 0\n        used += g\n    return trips <= allowed',
          [3, 4],
          'Full? Then the next trip.',
        ),
      ),
    ],
    [
      '',
      'Test a capacity by filling the first trip as far as possible. If the second trip can’t hold the rest, it’s too small.',
    ],
    [
      'If a capacity works, every larger one works too, so you can search for the turning point.',
      'The answer is a capacity that works while the next smaller one fails.',
    ],
    'It can’t even hold the group of five.|4, then 3, then 5: that’s three trips already.|4 + 3, then 5 + 2: two trips.|7, then 7, with seats left over.',
  ),
  lesson(
    [
      page(
        'The host at the restaurant',
        `Every table is taken. A couple comes in and asks for a seat. The host doesn’t check all twenty tables. They look at the one that’ll be free first.

If that one isn’t free, none of them is. So a host needs only one fact at any moment: *who leaves next?* You know which structure answers that.`,
        tree('6 7 8', [0]),
      ),
      page(
        'An evening with two tables',
        `Four bookings, sorted by their start: 0–4, 1–3, 3–5 and 6–8.

At 3, table B had just become free. That’s allowed, because a booking ends *before* the next one begins.`,
        story(
          '0–4=Nothing is open yet. Take table A.|1–3=A is busy until 4. Open table B.|3–5=B is free at 3. Use it again.|6–8=A has been free since 4. Use it again.',
          (i) => note('Busy until', ['A: 4', 'B: 3|A: 4', 'A: 4|B: 5', 'B: 5|A: 8'][i]),
        ),
      ),
    ],
    [
      page(
        'Remember the name, too',
        `If you only need the *number* of rooms, the end times are enough. If somebody wants to know *which* room they’ve got, store the pair: end time and room.

The bookings have to be sorted by start, but the results should come back in the original order. So carry the original position along. It’s a detail that’s easy to forget and awkward to add later.`,
        code(
          'for i in sorted(range(n), key=start_of):\n    start, end = bookings[i]\n    if free and free[0][0] <= start:\n        _, room = heappop(free)\n    else: rooms += 1; room = rooms\n    result[i] = room\n    heappush(free, (end, room))',
          [5, 6],
          'Pairs in the heap, i for the result',
        ),
      ),
      page(
        'Now with cleaning',
        `A follow-up you should expect: after each booking, the room is cleaned for an hour.

Good solutions take changes like that in stride. If a small new wish forces you to start over, something was in the wrong place.`,
        python(
          `from heapq import heappop, heappush
cleaning = 0  # hours after each booking, try 1

free_at = []
for start, end in [(1, 3), (3, 5), (5, 7)]:
    if free_at and free_at[0] <= start:
        heappop(free_at)
    # The room isn't free before it's clean.
    heappush(free_at, end + cleaning)
print("rooms:", len(free_at))`,
          'Clean for an hour: set `cleaning` to `1`.',
          'cleaning = 0 ~> cleaning = 1',
          'rooms: 2',
        ),
      ),
    ],
    [],
    [
      '',
      'Look at each booking in turn. Which room is empty at that moment? Update its end time before you go on.',
    ],
    [
      'The room that becomes free first decides whether a booking needs a new one.',
      'Each assignment changes when a room is free again, so the order of the bookings matters.',
    ],
  ),
  lesson(
    [
      page(
        'Bread crumbs',
        `A robot has to get from S to G in a warehouse. *Seven steps* is a correct answer to the wrong question. The robot needs to know *which* seven.

So leave crumbs. When the search enters a square, it notes where it came from. One note per square is enough, since the first visit is the shortest one.`,
        squares(4, 'S · × G × · × · × · · ·', [0, 1, 5, 9, 10, 11, 7, 3], true),
      ),
      page(
        'Reading the crumbs',
        `The notes point backward. So you begin at the goal and ask: *who brought me here?* Here’s a smaller map, with only B and D on the way.

Turn the list around at the end. It’s one line, and people forget it all the time.`,
        story(
          'At G=The note says: from D.|At D=The note says: from B.|At B=The note says: from S.|At S=No note. This is the start. Turn it around: S, B, D, G.',
          (i) => strip(['G', 'G|D', 'G|D|B', 'S|B|D|G'][i], [i === 3 ? 0 : i]),
        ),
      ),
    ],
    [
      page(
        'Why not carry the route along?',
        `You could also store the complete route with every square in the queue. It’s easier to write, and for small maps, it’s fine.

But then thousands of nearly identical routes are waiting in memory, all with the same beginning. The notes share that beginning. Each square costs one entry, however long the route is.`,
        versus(
          'One note per square: Little memory; Read it backward',
          'A full route each: Lots of copies; Ready to use',
        ),
      ),
      page(
        'Slippery floors',
        `The next version of the task has areas where the robot moves more slowly.

The notes work in both cases. In the second one, a note may be replaced when a better way turns up.`,
        choose('the same|different', [
          'If all the steps cost {}, [[breadth-first search]] **is enough**. The first visit is the best one.',
          'If the steps cost {}, use [[Dijkstra’s algorithm]]. **The first visit may be improved later.**',
        ]),
      ),
    ],
    [
      page(
        'No way through',
        `And if walls block every way? The robot looks at every square it can reach, its list runs empty, and it never saw the goal. Try it out in this warehouse.

What should your program return then? An empty list, \`None\`, an error? Decide on it together before you write code, and test it. An unreachable goal is the first thing an interviewer will try.`,
        sim(
          'maze',
          { way: 'bfs', map: 0 },
          "Block the last gaps, so that there's no way to the goal at all. Then let it search.",
          'found=0 seen>=1',
        ),
      ),
    ],
    [
      'Knowing how far away the goal is doesn’t tell you where to walk. What would you have to note at each square to find the way back?',
      'Only move between squares that share a side, and avoid the walls. Look for the way through the middle.',
    ],
    [
      'If every square remembers where it was reached from, the route can be read off backward.',
      'The first route that reaches the goal in a layered search is a shortest one.',
    ],
  ),
  lesson(
    [
      page(
        'Dinner starts when everyone’s there',
        `Four friends meet for dinner. Three are on time, and one comes 40 minutes late. Dinner starts 40 minutes late. It doesn’t help at all if the others arrive even earlier.

Projects work like that. Several things can happen side by side, but whatever needs all of them has to wait for the *last* one.`,
        spans('0-3 0-6 6-8'),
      ),
      page(
        'Speed up the right task',
        `A and B run side by side. B takes 5 days, and C needs both and takes 4 more. How long does it all take if you change A?

Up to 5 days, A has no influence at all. This room to move is called [[slack]].`,
        dial(
          'Days for A',
          [1, 9, 3],
          (n) =>
            'If A takes {} day' +
            (n > 1 ? 's' : '') +
            ', everything is finished on **day ' +
            (Math.max(n, 5) + 4) +
            '**.',
          (n) => spans('0-' + n + ' 0-5 ' + Math.max(n, 5) + '-' + (Math.max(n, 5) + 4)),
        ),
      ),
    ],
    [
      page(
        'One task after another',
        `A flyer needs a plan (2 days), then a design (4) and a text (1), and finally printing (3).

Go through the tasks in [[topological order]]. Then everything a task needs has been computed before it’s that task’s turn.`,
        story(
          'Plan=Starts at 0, finished on day 2.|Design=Starts after the plan, finished on day 6.|Text=Starts after the plan, finished on day 3.|Print=Needs both, so it starts on day 6. Finished on day 9.',
          (i) => spans('0-2 2-6 2-3 6-9', [i]),
        ),
      ),
      page(
        'The chain that counts',
        `Plan, design, print: 2 + 4 + 3 = 9 days. That’s the [[critical path]]. Every delay on it delays the flyer, and only here does it pay to be faster.

The text has three days of slack. If the author gets sick for two days, nobody will notice.`,
        table('Task,Slack/Plan,none/Design,none/Text,3 days/Print,none'),
      ),
    ],
    [
      page(
        'If you’re on your own',
        `All of this assumes that several people work at the same time.

With two or three workers, it gets really hard. If an interviewer goes there, say that you know it’s a difficult problem, and ask what kind of answer is good enough.`,
        python(
          `workers = 2  # try 1
text, design, layout, printing = 2, 4, 1, 3

if workers == 1:
    first = text + design  # one after the other
else:
    first = max(text, design)  # side by side
print("finished after", first + layout + printing, "days")`,
          'Do it all yourself: set `workers` to `1`.',
          'workers = 2 ~> workers = 1',
          'finished after 10 days',
        ),
      ),
    ],
    [
      'A task starts when the last thing it’s waiting for has finished. So first find out which of the two takes longer.',
      'Add up the days along each chain of tasks. The longest chain decides when everything is finished.',
    ],
    [
      'A task can’t begin before the slowest of the things it needs is done.',
      'The longest chain of tasks sets the end date, even if everything else is faster.',
    ],
  ),
  lesson(
    [
      page(
        'Where do the cuts go?',
        `A message arrives as digits, without spaces: 111. If A is 1 and K is 11, then it could mean AAA, AK or KA. Three readings, one message.

You decide from left to right: cut after one digit or after two. Each decision leaves a shorter message, and you know what to do with those.`,
        branch('111{1~11{1~AAA;11~AK};11~KA}'),
      ),
      page(
        'Count the beginnings',
        `How many ways are there to read 121? Work your way through the beginnings of the message.

The last letter is either one digit or two. The ways to read what’s in front of it have already been counted.`,
        story(
          'Nothing yet=One way to read nothing.|1=A. One way.|12=1, 2 or 12. Two ways.|121=End with 1: two ways. End with 21: one way. Together, three.',
          (i) => strip(['1|-|-|-', '1|1|-|-', '1|1|2|-', '1|1|2|3'][i], [i], 'start|1|12|121'),
        ),
      ),
    ],
    [
      page(
        'You’ve climbed these stairs before',
        `One step or two steps, and add the ways: this is the staircase. The only difference is that some steps are broken. A 0 can’t be a letter, and a pair above 26 can’t be one either.

When a new problem reminds you of an old one, say so. *It’s like counting stairs, with conditions.* From there on, you’re not solving it anymore. You’re adapting.`,
        code(
          'ways = [1, 1]\nfor i in range(1, len(s)):\n    n = 0\n    if s[i] != "0": n += ways[-1]\n    if 10 <= int(s[i-1:i+1]) <= 26:\n        n += ways[-2]\n    ways.append(n)',
          [3, 4],
          'Two steps, each with a condition',
        ),
      ),
      page(
        'The trouble with zero',
        `Most wrong solutions fail because of the zero. It has no letter of its own and can only be the end of 10 or 20. This program handles that, and it counts how many ways there are to read a message.

Try 10, 101, 100 and 01, and predict the answer before you run each of them. If your own program gets all four right, it'll probably survive the interview.`,
        sim(
          'code',
          {
            code: `text = "121"
ways = [1] + [0] * len(text)
for i in range(1, len(text) + 1):
    if text[i - 1] != "0":
        ways[i] += ways[i - 1]
    if i > 1 and 10 <= int(text[i - 2:i]) <= 26:
        ways[i] += ways[i - 2]
print(ways)
print("ways to read it:", ways[-1])`,
          },
          "Find a message that can't be read at all.",
          'edited=1 ended=1 answer=0',
        ),
      ),
    ],
    [],
    ['', 'Try to place the cuts. A zero never stands alone, and a pair must be 26 at most.'],
    [
      'Each position can end a one-digit letter or a two-digit one, if both are allowed.',
      'A zero has to join the digit in front of it, and that removes some of the choices.',
    ],
    '27 is too large for a letter, so only 2, 7.|The zero needs the 2: 1, 20.|1, 2 or 12.|2, 6 or 26.|There’s no letter 30 and no letter 0.',
  ),
  lesson(
    [
      page(
        'The rule that used to work',
        `Earlier, you filled a festival day with as many concerts as possible, by always taking the one that ends first. It was simple, and it was proven.

Now you’re a freelancer, and jobs pay differently: the two short ones 30 each, the long one 100. The old rule takes the short ones and is proud of it.`,
        spans('0-2 2-4 1-5', [2]),
      ),
      page(
        'What are you counting?',
        `The jobs are the same, and the calendar is the same. Only the goal has changed.

Whenever a [[greedy]] rule fails, ask yourself what you’d have to know about the *rest*. This leads you to a table.`,
        choose('jobs|money', [
          'If you count {}, the two short ones win: **2 against 1**.',
          'If you count {}, the long one wins: **100 against 60**.',
        ]),
      ),
    ],
    [
      page(
        'Take it or leave it, once more',
        `Four jobs, sorted by their end: 0–3 for 5, 2–5 for 6, 4–7 for 5, and 5–8 for 7. For each one, compare the best without it to the best with it.

It’s the suitcase and the shifts again. The only new thing is that *the best before it* means: up to the last job that has ended by then.`,
        story(
          '0–3=Take it: 5. Best: 5.|2–5=Leave it: 5. Take it: 6. Best: 6.|4–7=Leave it: 6. Take it: 5 + 5 = 10. Best: 10.|5–8=Leave it: 10. Take it: 7 + 6 = 13. Best: 13.',
          (i) => spans('0-3 2-5 4-7 5-8', [[0], [1], [0, 2], [1, 3]][i]),
        ),
      ),
      page(
        'Everything comes together',
        `Look at what this one solution uses. You’ve met every piece of it in this course.

New problems are rarely entirely new. They’re old pieces in a new arrangement, and now you know a lot of pieces.`,
        labels(
          'stack',
          'Sort by end=From the unit on ranges. It gives the jobs a useful order.|Find the last one that fits=A binary search among the end times.|Take it or leave it=A table with the best result up to every job.|Which jobs were they?=Walk back through the table and collect them.',
        ),
      ),
    ],
    [
      page(
        'What you take with you',
        `You won’t remember every trick, and you don’t have to. What stays is a way of working.

Ask before you assume. Say the simple solution first, and say what it costs. Look for the work that’s done twice. Test the odd cases yourself, before somebody else does. And if you’re stuck, say what you see. That’s what the person across the table wants to know: how you think.`,
        steps('Ask|Say the simple version|Find the wasted work|Improve it|Test the odd cases'),
      ),
    ],
    [
      'The rule for *many* jobs ignores what each one pays. Look for an example in which one job is worth more than two others.',
      'Compare a few schedules without overlaps and add up what they pay. One job may start in the moment another one ends.',
    ],
    [
      'As soon as jobs pay differently, taking the most jobs is no longer the best plan.',
      'The best schedule weighs each job against everything it would block.',
    ],
  ),
]
