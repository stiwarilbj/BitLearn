import {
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
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { cards, cells, curve, plane, row, shape, spans } from '../../structures/draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')
const yard = '12:60 24:22 34:48 42:80 52:36 62:62 74:14 80:78 90:44'

export default {
  3046: lesson(
    [
      page(
        'The trick with the two cards',
        `“Think of a number up to forty,” says Vesna, “and I’ll find two cards that add up to it.” The cards lie on the table, in order. Vesna puts one finger on the smallest, and one on the largest.

Too little? The left finger moves on. Too much? The right finger moves back. After a few seconds, both stop. It looks like magic, and it’s called the [[two pointers]] method. But why can’t Vesna walk past the right pair?`,
        shape(
          cards('2* 5 8 11 14 19 23 27*', '0:left 7:right', { from: false }),
          '2 + 27 is 29. If you want 30, that’s too little',
        ),
      ),
      page(
        'What one look tells you',
        `The sum is 29, and we want 30. Who can still find a partner? One of the two fingers has to move, and it’s always clear which one.`,
        flip(
          'Too little=The 2 is already next to the largest card there is. With any other partner, it’d be even less. So the 2 is out, *with all of its pairs*.',
          'Too much=Say 5 + 27 is 32. The 27 has the smallest partner that’s left. With any other, it’d be even more. So the 27 is out.',
          shape(cards('2! 5 8 11 14 19 23 27', '1:left 7:right', { from: false })),
          shape(cards('2~ 5 8 11 14 19 23 27!', '1:left 6:right', { from: false })),
        ),
      ),
    ],
    [
      page(
        'A staircase through a table',
        `Draw all pairs as a table. Each row goes up to the right, and each column goes up as you walk down. You start in the corner at the top right.

One look at that corner rules out a *whole row* or a *whole column*. So you walk down like on a staircase, and you need at most n steps. All pairs would be n · n/2. For a thousand cards, that’s a thousand looks instead of half a million.`,
        shape(
          cells('7~ 10~ 13~ 29*/·- 13 16 32/·- ·- 19 35/·- ·- ·- 38', '5 8 11 27', '2 5 8 11'),
          '29 is less than 30. So the whole first row is out, with one look',
        ),
      ),
    ],
    [
      page(
        'Sort first, or keep a list?',
        `You could also put all cards into a hash table and ask for each partner. Which one is better depends on what you have.`,
        choose('in order already|a mess, and huge|a mess, and the places matter', [
          'If the cards are {}, take two fingers. n steps, and no extra memory at all.',
          'If the cards are {}, a hash table needs n steps, but also a lot of memory. Sorting needs more steps and nearly no memory.',
          'If the cards are {}, sorting would mix up the places. So the hash table is the better choice.',
        ]),
      ),
      page(
        'Where two fingers help',
        `Two markers that only ever move in one direction: that’s the pattern behind many fast loops. You’ve met a few of them.`,
        tiles(
          ':link: Merging=One finger on each list, and the smaller one moves on.|:swap: Partitioning=One finger walks, and one marks the edge.|:scale: Three that add up to zero=Fix one card, and use two fingers for the other two. That’s n² instead of n³.',
        ),
      ),
    ],
  ),
  3047: lesson(
    [
      page(
        'Everything close is side by side',
        `Is there a guest who booked twice? Which two bids are closest to each other? Which number is missing? In a mess, each of these questions means: compare everybody with everybody.

Sort the list, and the answers sit *next to each other*. Twins are neighbors. Close numbers are neighbors. And where a number is missing, two neighbors have a gap between them. One walk, and you’re done.`,
        shape(
          [
            row('47 12! 83 30 12! 65', '', { from: false, name: 'Before' }),
            row('12! 12! 30 47 65 83', '', { from: false, name: 'After' }),
          ],
          'The twins can’t hide from each other anymore',
        ),
      ),
      page(
        'Four questions, one walk',
        `Here’s 3 5 5 6 9 10 10 10 14, in order. Each question looks at neighbors, and only what it looks for is different.`,
        walk(
          'Twins?=Are two neighbors equal? The 5s and the 10s are.|How many different?=Count every place where a neighbor changes: 3, 5, 6, 9, 10, 14. Six.|Most frequent?=Count how long a group gets. The 10 comes up three times.|Largest gap?=Subtract neighbors. From 10 to 14, it’s 4.',
          (i) =>
            shape(
              row(
                [
                  '3 5* 5* 6 9 10* 10* 10* 14',
                  '3* 5* 5 6* 9* 10* 10 10 14*',
                  '3 5 5 6 9 10* 10* 10* 14',
                  '3 5 5 6 9 10 10 10* 14*',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Pay once, ask many times',
        `Sorting isn’t free: n · log n steps. For one simple question, a hash table might be faster. But sorting answers *all* of these questions, and the next ones, too.

That’s how to think about it: sorting is an investment. You pay at the beginning, and after that, everything’s cheaper. So when a problem seems to need all pairs, ask yourself first: would it get easier if this were in order?`,
        shape(
          curve(
            { 'ask everybody, each time': (q) => q * 50, 'sort first': (q) => 20 + q * 1.5 },
            [0, 4],
            'questions',
            'work',
          ),
          'After the first question, the sorting has paid for itself',
        ),
      ),
    ],
    [
      page(
        'In order of what?',
        `The art is to find the right order. It isn’t always the obvious one. Ask yourself which things should end up side by side.`,
        choose(
          'words that are anagrams|people who were born close together|files with the same content',
          [
            'To find {}, sort the *letters* of each word first. “Listen” and “silent” both become “eilnst”, and then they’re twins.',
            'To find {}, sort by birthday and only compare neighbors. Sorting by name wouldn’t help at all.',
            'To find {}, sort by size. Files with different sizes can’t be equal, so you only compare those with the same size.',
          ],
        ),
      ),
      page(
        'When neighbors aren’t enough',
        `It works because numbers stand in a line. If something has two numbers, like a place on a map, being neighbors in one direction doesn’t mean being close.`,
        compare(
          ':check: Works=Times, prices, sizes, names, dates: anything with a single order. The closest one is always next to it.',
          ':x: Doesn’t work=Cities, colors, faces. Two stars can be neighbors from left to right, and still be far apart from top to bottom.',
        ),
      ),
    ],
  ),
  3048: lesson(
    [
      page(
        'The evening, from left to right',
        `How many people are on stage at the same time, at most? Somebody has to order the microphones. You have a list with the start and the end of every act.

You could check every minute of the evening. Or every pair of acts. But think of a red line that moves from left to right. Most of the time, *nothing happens*. Only when somebody comes or goes does the number change. So jump from one event to the next. This is a [[sweep line]].`,
        shape(
          spans('Ana:0-5*|Ben:3-9*|Ines:7-12|Oskar:4-8*', 12, 'quarter hours', { line: 4 }),
          'At this moment, three people are on stage',
        ),
      ),
      page(
        'Plus one, minus one',
        `Write down two events for every act, and sort all of them by time. After that, it’s only adding and subtracting.`,
        walk(
          '18:00=Ana comes. +1, so that’s **1**.|18:45=Ben comes. +1, and there are **2**.|19:00=Oskar comes. +1, and there are **3**. That’s the most so far.|19:15=Ana goes. −1, back to **2**.|And so on=Each event is one plus or one minus. At the end, it’s 0 again, and that’s a good test.',
          (i) =>
            shape(
              row(
                [
                  '0:00/+1* 0:45/+1 1:00/+1 1:15/−1 1:45/+1',
                  '0:00/+1- 0:45/+1* 1:00/+1 1:15/−1 1:45/+1',
                  '0:00/+1- 0:45/+1- 1:00/+1* 1:15/−1 1:45/+1',
                  '0:00/+1- 0:45/+1- 1:00/+1- 1:15/−1* 1:45/+1',
                  '0:00/+1- 0:45/+1- 1:00/+1- 1:15/−1- 1:45/+1*',
                ][i],
                '',
                { from: false },
              ),
              'Hours after six, and what changes',
            ),
        ),
      ),
    ],
    [
      page(
        'Eight lines for any evening',
        `It doesn’t matter how long the evening is. Ten acts have twenty events, whether it lasts two hours or two hundred years. So it takes n · log n steps to sort them, and one walk.

The rest of the work is thinking about *ties*. If one act ends at 20:00 and the next begins at 20:00, do they meet? For a microphone, no. So let the one who goes be first. For a contagious illness, you might decide differently.`,
        code(
          'events = []\nfor start, end in acts:\n    events.append((start, +1))\n    events.append((end, -1))\n\nnow = most = 0\nfor time, change in sorted(events):\n    now += change\n    most = max(most, now)',
          [6, 7, 8],
          'With equal times, −1 comes before +1',
        ),
      ),
    ],
    [
      page(
        'How much do you save?',
        `Say you have a thousand acts in a year. What you choose to look at makes all the difference here.`,
        choose(
          'every second|every pair|every event',
          [
            'If you look at {} of a whole year, it’s 31 million moments. And for each, you’d ask all acts.',
            'If you look at {}, it’s half a million. That’s fine once. But it doesn’t tell you how many meet *at the same time*.',
            'If you look at {}, it’s two thousand, after sorting them. And you get the answer for every moment of the year.',
          ],
          (i) => columns(`Looks:${['31000000', '500000', '2000'][i]}`, '', ''),
        ),
      ),
      page(
        'The line can sweep anything',
        `Time is only one example. Whenever things have a beginning and an end, you can turn them into events and let the line find them.`,
        tiles(
          ':server: Calls=How many lines does a call center need at the busiest moment?|:globe: Houses=The line moves across a map, from west to east. What does the skyline look like?|:bolt: Power=Who switches what on, and when? The highest point decides about the cable.',
        ),
      ),
    ],
  ),
  3049: lesson(
    [
      page(
        'When is the guard needed?',
        `Visits to the museum, all over the day, and some of them overlap. The guard only wants to know: from when to when is *anybody* there?

Take the visits in order of their start, and keep one piece open. Does the next visit begin before the piece ends? Then it melts into it. Does it begin later? Then the piece is finished, and a new one opens. That’s all there is to [[merging intervals]].`,
        shape(
          spans(
            'Visits:1-4* 11-14* 17-19*|:3-7* 13-16* 20-23*|Busy:1-7= 11-16= 17-19= 20-23=',
            24,
            'o’clock',
          ),
          'Six visits become four pieces',
        ),
      ),
      page(
        'Three cases, and no fourth',
        `Compare a visit with the piece that’s open. Since it starts later, only three things can happen, and two of them are easy.`,
        walk(
          'It sticks out=It begins inside and ends later. The piece gets longer.|It’s inside=It begins inside and ends inside. Nothing changes. And be careful: the end must *not* jump back.|It comes later=There’s a gap. The old piece is done, and a new one begins.',
          (i) =>
            shape(
              spans(
                [
                  'Open:2-8=|Next:6-11*|After:2-11+',
                  'Open:2-8=|Next:4-6*|After:2-8+',
                  'Open:2-8=|Next:10-13*|After:2-8= 10-13+',
                ][i],
                14,
                'o’clock',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why the start decides',
        `Why by start, and not by end, or by length? Because of a promise: *everything that’s left starts later*.

So once there’s a gap, it stays a gap. No later visit can reach back and fill it. You can close the piece and forget about it. That’s what sorting often gives you: a moment from which you never have to look back. Without that promise, every new visit could connect two old pieces.`,
        shape(
          spans('Closed:1-7= 9-12=|Open:14-17*|Still to come:15-18 19-21 22-24', 24, 'o’clock', {
            line: 14,
          }),
          'Left of the line, nothing can change anymore',
        ),
      ),
    ],
    [
      page(
        'The gaps are just as good',
        `Turn the picture around. What’s left over between the pieces? Quite often, that’s what people really want to know in the end.`,
        flip(
          'Busy=Merge all meetings of five people, and you get the times when at least one of them is busy.',
          'Free=The gaps between the pieces are the times when *all five* have time. This is how a calendar finds a slot for a meeting.',
          shape(
            spans('Ana:9-10* 13-15*|Ben:9-11* 16-17*|Busy:9-11! 13-15! 16-17!', 18, 'o’clock', {
              from: 8,
            }),
          ),
          shape(
            spans('Ana:9-10 13-15|Ben:9-11 16-17|Free:8-9= 11-13= 15-16= 17-18=', 18, 'o’clock', {
              from: 8,
            }),
          ),
        ),
      ),
      page(
        'The same melting elsewhere',
        `Once you know it, you see it in many places. Whenever something consists of stretches, they can overlap, touch or leave a gap.`,
        tiles(
          ':search: Marked words=Search for “art” and “arts”. Both hits overlap, so they get one yellow mark.|:clock: Working hours=Two overlapping shifts shouldn’t get paid twice.|:database: Files=Free stretches on a disk that touch each other become one large stretch.',
        ),
      ),
    ],
  ),
  3050: lesson(
    [
      page(
        'A frame on a long list',
        `Which seven days in a row were the best ones of the year? You could add up seven numbers for each of the 359 possible weeks. But look at two weeks that follow each other. *Six of their seven days are the same.*

So keep the sum. When the frame moves on by one day, add the new day, and take away the one that drops out. Two steps, no matter how wide the frame is. It’s called a [[sliding window]].`,
        shape(
          [
            row('12! 30* 7* 25* 41 9', '', { from: false }),
            row('12 30* 7* 25* 41+ 9', '', { from: false }),
          ],
          'The red one goes out, the green one comes in, and the yellow ones stay',
        ),
      ),
      page(
        'The wider, the better it gets',
        `Adding up again each time depends on the width of the window. Sliding hardly does. Try it with a wide one.`,
        dial(
          'Days in the window',
          '3|7|*30|100',
          (n) =>
            `With a window of {} days, adding up every window of a year takes ${say((366 - n) * n)} steps. Sliding takes **${say(n + 2 * (365 - n))}**.`,
          (n) => columns(`Add up again:${(366 - n) * n}|Slide:${n + 2 * (365 - n)}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'A window that breathes',
        `Sometimes, you don’t know how wide it should be. What’s the shortest stretch of days with at least a thousand visitors? Then both edges move on their own.

Is it too little? The right edge lets one in. Is it enough? Write the width down, and the left edge lets one out. It moves like a caterpillar. And since no edge ever goes back, that’s at most 2n moves in total, even though there’s a loop *inside* a loop.`,
        code(
          'left = total = 0\nfor right in range(len(days)):\n    total += days[right]\n    while total >= wanted:\n        width = right - left + 1\n        best = min(best, width)\n        total -= days[left]\n        left += 1',
          [3, 4, 5, 6, 7],
          'The inner loop can only run n times altogether',
        ),
      ),
    ],
    [
      page(
        'What has to be true?',
        `The caterpillar relies on something: if it’s enough, then *more* days are still enough. When does that hold? Not for everything you could add up.`,
        choose('visitors per day|money that comes and goes|different letters', [
          'With {}, it holds. No day has fewer than zero visitors, so a longer stretch never has less.',
          'With {}, it doesn’t. A longer stretch can have less, because of the bills. You need another trick for that.',
          'With {}, it works as well. A longer piece of text never has fewer different letters.',
        ]),
      ),
      page(
        'Windows all around you',
        `As long as the next answer is close to the last one, don’t start from zero. Change what’s different, and keep the rest.`,
        tiles(
          ':sun: Weather=The average of the last seven days, new every morning.|:shield: Limits=At most 100 requests in the last minute. Old ones drop out, new ones come in.|:lock: Passwords=The longest part of a text without any letter twice. Another caterpillar.',
        ),
      ),
    ],
  ),
  3051: lesson(
    [
      page(
        'Hold it, stretch it, let go',
        `Nine lamps stand in the yard behind the theater. Somebody stretches a huge rubber band around all of them and lets go. *Snap.* It lies tight around the outer lamps, and those inside don’t touch it.

This shape is the [[convex hull]]. A physical rubber band finds it all at once. A program has to do it one lamp at a time. So how does it know whether a lamp is on the outside, without seeing the picture?`,
        shape(
          plane(yard, '', 210, '0-1* 1-6* 6-8* 8-7* 7-3* 3-0*'),
          'Six lamps hold the band, and three are inside',
        ),
      ),
      page(
        'Always turn the same way',
        `If you walk around the outside, you only ever turn in one direction. So at every lamp, look at which way the next one is.`,
        flip(
          'A right turn=The rope goes along the top, from left to right. At a lamp on the outside, it bends down a little. Fine, keep it.',
          'A left turn=The rope bends inward. So the lamp in the middle is too low, and the rope wouldn’t touch it. Take it off.',
          shape(plane('15:60 45:25= 85:50', '', 150, '0-1* 1-2*')),
          shape(plane('15:45 45:70! 85:25', '', 150, '0-1! 1-2! 0-2*')),
        ),
      ),
    ],
    [
      page(
        'One walk along the top, one along the bottom',
        `Sort the lamps from left to right. Put them on the rope, one after the other. Each time, check the last bend. If it goes the wrong way, take the middle lamp off, *and check again*, because now there’s a new last bend.

Ronald Graham had the idea to do it with a sorted order and a stack, in 1972. Sorting takes n · log n steps, and the walk only 2n. So the hard part was, once more, just putting things in order.`,
        shape(
          plane(yard.replace('34:48', '34:48!'), '', 210, '0-1* 1-2! 2-6! 1-6*'),
          'On the way to the lamp at the top right, the red one comes off again',
        ),
      ),
    ],
    [
      page(
        'Which way does it turn?',
        `No angles needed, and no square roots. Two multiplications and a minus tell you, and only the *sign* of the result matters.`,
        choose(
          'above zero|below zero|exactly zero',
          [
            'If (b−a) × (c−a) is {}, the way turns to the one side.',
            'If (b−a) × (c−a) is {}, it turns to the other side. Which one is left depends on whether your y goes up or down.',
            'If (b−a) × (c−a) is {}, all three are in one line. Decide if the one in the middle should count as a corner.',
          ],
          (i) =>
            shape(
              plane(
                ['15:60 45:25 85:50', '15:45 45:70 85:25', '15:65 45:50 85:30'][i],
                '',
                140,
                '0-1* 1-2*',
              ),
              'From a to b to c',
            ),
        ),
      ),
      page(
        'Who needs a rubber band?',
        `It gives you the outline of a cloud of points. That’s a rough shape, and often, it’s all you need.`,
        labels(
          'stack',
          ':globe: Animals=A collar sends a position every hour. The hull shows how large the area is where the animal lives.|:target: Games=Before checking two complicated figures for a crash, check their simple outlines.|:flag: Extremes=The two points that are furthest apart are always on the hull. So you can forget all others.',
        ),
      ),
    ],
  ),
  3052: lesson(
    [
      page(
        'A table for the whole street',
        `Five friends live on the same street. Where should they meet, so that *all together* they walk as little as possible? At the average of the house numbers? It feels fair. Let’s check.

Put the table somewhere, with two houses on its left and three on its right. Now move it one meter to the right. Two people walk one meter more, and three walk one meter *less*. That’s a win. Keep going until there are as many on each side.`,
        shape(
          spans('Ana:4-18*|Ben:10-18*|Ines:18-19=|Oskar:18-26+|Pia:18-42+', 45, 'meters', { line: 18 }),
          'The table at Ines’s house, with two people on each side',
        ),
      ),
      page(
        'How far doesn’t matter',
        `So the best place is the [[median]], the house in the middle. Now one of them moves away. Move Pia’s house further and further, and look at both numbers.`,
        dial(
          'Pia’s house',
          '42|*97|500|10000',
          (n) =>
            `Pia lives at meter {}. The average of all five moves to ${say((4 + 10 + 18 + 26 + n) / 5)}. And the median? It’s still **18**, because Pia is still just one person on the right.`,
          (n) => columns(`Average:${Math.round((58 + n) / 5)}|Median:18`, 'm', ''),
        ),
      ),
    ],
    [
      page(
        'The proof is a tug of war',
        `Why is that certain, and not just likely? Every person pulls the table one step toward their house, and everyone pulls *equally hard*. Nobody gets extra strength for living far away.

If more people are on the right, the table moves right. It stops where both sides are equally strong. No formula, no adding up distances. You only have to *count*. And counting is easy once the houses are in order.`,
        shape(
          row('Ana/← Ben/← Ines/stays* Oskar/→ Pia/→', '', { from: false }),
          'Two pull to the left, two to the right, and the table doesn’t move',
        ),
      ),
    ],
    [
      page(
        'Which middle do you want?',
        `Average and median answer different questions. Neither is wrong. But people mix them up all the time, and then they’re surprised.`,
        flip(
          'Median=Least walking in total. One strange value hardly matters. Good for incomes, prices of houses, and how long a website takes.',
          'Average=Shares everything equally. One strange value pulls it along. Good if only the total counts, such as water per day.',
          shape(row('3 7 9 12* 14 20 95', '3:median', { from: false })),
          shape(row('3 7 9 12 14 20* 95!', '5:average', { from: false })),
        ),
      ),
      page(
        'And with streets in both directions?',
        `In a city with streets like a grid, you walk left or right, and up or down. The two don’t influence each other. So find the middle from left to right, and then the middle from top to bottom. Two small problems instead of one large one.

If everybody could fly in a straight line, it would be much harder. There’s no simple formula for the best place then, only ways to get closer and closer.`,
        shape(
          plane('20:30 30:70 50:20 70:60 84:44 50:44=', '', 190, '', { size: 100 }),
          'The green spot is in the middle of both directions. It doesn’t have to be at anybody’s house',
        ),
      ),
    ],
  ),
  3053: lesson(
    [
      page(
        'Forty calls before noon',
        `The rehearsal rooms are popular. Forty bookings came in today, each with a start and an end. How many rooms does the theater need, and who gets which one?

Two different questions! The first one is about a *number*. You know how to get that: sweep through the day and count how many bookings run at the same time. The second is about a *plan*. Is there always a plan that gets by with that number?`,
        shape(
          spans(
            'Bookings:0-3* 4-6* 7-11* 12-16*|:1-4* 5-9* 9-12* 14-19*|:3-7* 11-15* 16-20*',
            20,
            'quarter hours',
          ),
          'At no moment are there more than three. But do three rooms really suffice?',
        ),
      ),
      page(
        'Who’s free again first?',
        `Go through the bookings by their start. Keep a small list of when each room will be free, with the earliest in front.`,
        walk(
          '9 to 12=No room yet. Open room 1. It’s free at 12.|10 to 11=The earliest free room is free at 12. Too late. Open room 2, free at 11.|11 to 13=Room 2 is free at 11. Just in time! Now it’s free at 13.|12 to 15=Room 1 is free at 12. Take it. Still two rooms.',
          (i) =>
            shape(
              spans(
                [
                  'Room 1:9-12*',
                  'Room 1:9-12|Room 2:10-11*',
                  'Room 1:9-12|Room 2:10-11 11-13*',
                  'Room 1:9-12 12-15*|Room 2:10-11 11-13',
                ][i],
                16,
                'o’clock',
                { from: 8 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'A plan that proves itself',
        `When does this plan open a new room? Only if all the others are taken *at that very moment*. So if it opens room 7, seven bookings are running at the same time.

Think about what that means. It’s impossible to do it with six, for anybody. The plan hasn’t just found an answer. It brings its own proof that there’s no better one. Whenever you can build an answer and a limit that *meet*, you’re done, and you know it.`,
        formula('3:rooms in the plan|=|3:at the same time'),
      ),
    ],
    [
      page(
        'The heap does the remembering',
        `The list of free times should always show the smallest one first. That’s a job for a heap, which always keeps the smallest one on top.`,
        race(
          'Ask every room:1000|Ask the heap:12',
          'seconds',
          'For a million bookings and ten thousand rooms. The heap only has to compare about fourteen times per booking, and not ten thousand times.',
        ),
      ),
      page(
        'Things that order gives you',
        `This unit had one idea in eight costumes: *put it in order first, and then walk through it once*. Here they are, side by side.`,
        table(
          'You want|Sort by|Then\nTwo with a sum|value|two fingers\nTwins, gaps|value|ask neighbors\nMost at once|events|plus and minus\nBusy pieces|start|melt\nAn outline|left to right|check bends\nLeast walking|place|take the middle\nA plan for rooms|start|first free room',
        ),
      ),
    ],
  ),
}
