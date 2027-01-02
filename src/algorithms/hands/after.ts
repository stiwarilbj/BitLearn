import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3046: [
    hands(
      'Whole rows at once',
      'Two cards should add up to 25. Move one finger at a time, and watch the table with all pairs.',
      sim('alEnds', {}, 'Find the pair that adds up to *25*.', 'found=1'),
      'Each move rules out a whole row or a whole column. So you never have to look at most of the 28 pairs.',
    ),
    hands(
      'One finger never moves',
      'The sum should be 30. This program only ever moves the left finger, so it walks right past the answer.',
      steps(
        `def pair(cards, wanted):
    left, right = 0, len(cards) - 1
    while left < right:
        total = cards[left] + cards[right]
        lay(cards, total, left=left, right=right)
        if total == wanted:
            return cards[left], cards[right]
        if total < wanted:
            left = left + 1
        else:
            left = left + 1  # try: right = right - 1
    return "no pair"

print(pair([2, 5, 8, 11, 14, 19, 23, 27], 30))`,
        'If the sum is too large, the right finger has to move.',
        'left = left + 1  # try: right = right - 1 ~> right = right - 1',
        '(11, 19)',
      ),
      'Too little: a larger left card. Too much: a smaller right card. Each step has exactly one sensible direction.',
    ),
  ],
  3047: [
    hands(
      'Ask everybody, or ask a neighbor',
      'Which two numbers are closest to each other? Yellow is the one that asks, and green ones get asked.',
      sim('alNear', {}, 'Find the closest two with at most *11* looks.', 'over=1 looks<=11'),
      'In order, the closest partner is always right next to you. Nobody further away can be closer.',
    ),
    hands(
      'The closest two flights',
      'Minutes after noon when planes want to land. Anything under four minutes is too close. The program only compares neighbors.',
      python(
        `landings = [94, 12, 55, 140, 31, 77, 128, 52, 110]

flights = landings  # try: sorted(landings)
smallest = 999
for i in range(1, len(flights)):
    gap = abs(flights[i] - flights[i - 1])
    if gap < smallest:
        smallest = gap
        pair = flights[i - 1], flights[i]

print("closest:", pair, "gap:", smallest)`,
        'Neighbors in the list aren’t neighbors in time. Put them in order first.',
        'flights = landings  # try: sorted(landings) ~> flights = sorted(landings)',
        'closest: (52, 55) gap: 3',
      ),
      'Three minutes! The first version said 43 and would have let both of them land.',
    ),
  ],
  3048: [
    hands(
      'The fullest moment',
      'Eight acts in one evening. Move the red line through the evening, and count who’s on stage.',
      sim('alStage', {}, 'Find a moment with *five* people on stage.', 'on>=5'),
      'The number only changes when somebody comes or goes. So 16 moments are enough, and everything in between is the same.',
    ),
    hands(
      'Out the door, in the door',
      'Ana’s act ends at 20, and Ben’s begins at 20. Do they need the stage at the same time? This program thinks so.',
      steps(
        `acts = [("Ana", 18, 20), ("Ben", 20, 22), ("Pia", 22, 23)]
LEAVES = 1  # try: -1
events = []
for name, start, end in acts:
    events.append((start, 0, 1))
    events.append((end, LEAVES, -1))

on_stage, most = 0, 0
for time, _, change in sorted(events):
    on_stage = on_stage + change
    most = max(most, on_stage)
    print(time, "o'clock:", on_stage, "on stage")
print("at most:", most)`,
        'At the same time, let the one who leaves go first.',
        'LEAVES = 1  # try: -1 ~> LEAVES = -1',
        'at most: 1',
      ),
      'Look at 20 o’clock. Now it goes down to 0 and up again, instead of up to 2. Ties are where such programs go wrong.',
    ),
  ],
  3049: [
    hands(
      'When is anybody there?',
      'Seven visits to a museum. Overlapping ones become one busy piece.',
      sim('alMelt', {}, 'Play it until the visits have become *four* clean pieces.', 'over=1 pieces<=4'),
      'With the visits sorted by start, a finished piece stays finished. Without that, you’d have to check all pieces again and again.',
    ),
    hands(
      'The short visit inside the long one',
      'The guard should be there from 9 to 17. Look at what the program says.',
      steps(
        `visits = [(9, 17), (10, 11), (18, 20), (19, 21)]

busy = []
for start, end in sorted(visits):
    if busy and start <= busy[-1][1]:
        old_start, old_end = busy.pop()
        end = end  # try: max(end, old_end)
        busy.append((old_start, end))
    else:
        busy.append((start, end))
    print("after", (start, end), "->", busy)`,
        'The visit from 10 to 11 mustn’t make the piece shorter.',
        'end = end  # try: max(end, old_end) ~> end = max(end, old_end)',
        '[(9, 17), (18, 21)]',
      ),
      'A visit can start later and still end earlier. It’s the one case that almost everybody forgets.',
    ),
  ],
  3050: [
    hands(
      'Stretch, then shrink',
      'The right edge lets a day in, and the left edge lets one out. Green means that there’s enough in the window.',
      sim('alWindow', {}, 'Find a stretch of only *three* days with 24 or more.', 'best<=3'),
      'Both edges only ever move to the right. So after at most 23 moves, you’ve seen everything that matters.',
    ),
    hands(
      'One comes in, and who goes out?',
      'Visitors per day. The program should find the best three days in a row, without adding up each window again.',
      js(
        `const visitors = [12, 30, 7, 25, 41, 9, 18, 33, 5, 27]

let sum = visitors[0] + visitors[1] + visitors[2]
let best = sum
for (let day = 3; day < visitors.length; day++) {
  const comes = visitors[day]
  const goes = 0 // try: visitors[day - 3]
  sum = sum + comes - goes
  best = Math.max(best, sum)
  console.log('days ' + (day - 1) + ' to ' + (day + 1) + ': ' + sum)
}
console.log('best: ' + best)`,
        'The window has three days. When a new one comes in, the oldest has to go.',
        'const goes = 0 // try: visitors[day - 3] ~> const goes = visitors[day - 3]',
        'best: 75',
      ),
      'One plus and one minus per day, whether the window has three days or three hundred.',
    ),
  ],
  3051: [
    hands(
      'Which lamps hold the rope?',
      'The rope goes from lamp to lamp. If it bends inward, the last lamp comes off again.',
      sim(
        'alRubber',
        {},
        'Find the yard where *every* lamp holds the rope, and play it to the end.',
        'over=1 inside=0',
      ),
      'Each lamp goes on the rope once and comes off at most once. After the sorting, that’s just a walk.',
    ),
    hands(
      'It lets go too early',
      'This program goes along the bottom. When the rope bends the wrong way, it takes off *one* lamp. Is that enough?',
      python(
        `def bend(a, b, c):  # above 0: the rope turns left at b
    return (b[0]-a[0]) * (c[1]-a[1]) - (b[1]-a[1]) * (c[0]-a[0])

lamps = [(0, 4), (2, 3), (3, 3), (4, 3), (6, 0), (9, 5)]
rope = []
for lamp in sorted(lamps):
    tries = 1  # try: len(rope)
    for _ in range(tries):
        if len(rope) > 1 and bend(rope[-2], rope[-1], lamp) <= 0:
            rope.pop()
    rope.append(lamp)
    print(lamp, "->", rope)

print("lamps on the rope:", len(rope))`,
        'Once a lamp is off, the one before it may be wrong, too. Keep going.',
        'tries = 1  # try: len(rope) ~> tries = len(rope)',
        'lamps on the rope: 3',
      ),
      'The lamp at (6, 0) is so low that two others have to come off, one after the other. In real code, you’d write `while` here.',
    ),
  ],
  3052: [
    hands(
      'Five houses and one table',
      'Everybody walks along the same street to the table. Pia lives far away from the others.',
      sim(
        'alMiddle',
        {},
        'Put the table where everybody *together* walks the least.',
        'far=1 walk<=109',
      ),
      'It’s at the house in the middle, and not at the average. Now let Pia move closer. The best place stays the same!',
    ),
    hands(
      'The average walks too much',
      'The same question for a longer street. The program puts the table at the average house number.',
      python(
        `houses = [12, 3, 7, 95, 20, 9, 14]

average = sum(houses) // len(houses)
middle = sorted(houses)[len(houses) // 2]
table = average  # try: middle

walk = 0
for house in houses:
    walk = walk + abs(house - table)
print("table at", table)
print("all together walk", walk)`,
        'Put it at the house in the middle.',
        'table = average  # try: middle ~> table = middle',
        'all together walk 110',
      ),
      'House 95 pulls the average far to the right. The middle doesn’t care how far away it is, only on which side.',
    ),
  ],
  3053: [
    hands(
      'Twelve bookings',
      'Each booking takes the first room that’s free for it. All that you can change is who gets to choose first.',
      sim('alRooms', {}, 'Place all twelve with only *three* rooms.', 'over=1 rooms<=3'),
      'Three at the same time is a limit that nobody can beat. And with the right order, you never need more than that.',
    ),
    hands(
      'Who’s free first?',
      '`free` holds the time when each room is free again, with the earliest in front. But the bookings come in as people called.',
      python(
        `from heapq import heappush, heappop

calls = [(14, 16), (9, 12), (11, 13), (10, 11), (12, 15), (15, 17)]
bookings = calls  # try: sorted(calls)

free = []
for start, end in bookings:
    if free and free[0] <= start:
        gone = heappop(free)
        print(start, "to", end, "gets the room free since", gone)
    else:
        print(start, "to", end, "needs a new room")
    heappush(free, end)
print("rooms:", len(free))`,
        'Go through them by their start.',
        'bookings = calls  # try: sorted(calls) ~> bookings = sorted(calls)',
        'rooms: 2',
      ),
      'In the order of time, the heap always knows the truth about right now. Otherwise, it mixes up today’s morning and evening.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
