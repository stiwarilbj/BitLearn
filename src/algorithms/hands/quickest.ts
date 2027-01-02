import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3062: [
    hands(
      'Nine minutes to the gate',
      'You’re on the stage. Some corridors are short, and others take forever.',
      sim('alPrice', {}, 'Get to the gate in at most *9* minutes.', 'there=1 minutes<=9'),
      'The quickest way has five doors. Searching in rings would have stopped at three, and wasted at least three minutes.',
    ),
    hands(
      'Cut the corridors into pieces',
      'Rings only work if every step takes the same time. So this program adds a tiny landing after every single minute.',
      python(
        `corridors = [("stage", "gate", 7), ("stage", "hall", 2),
             ("hall", "yard", 1), ("yard", "gate", 2)]
CUT = False  # try: True

doors = {}
for a, b, minutes in corridors:
    here = a
    for i in range(1, minutes if CUT else 1):
        landing = a + ">" + b + str(i)
        doors.setdefault(here, []).append(landing)
        here = landing
    doors.setdefault(here, []).append(b)

far = {"stage": 0}
line = ["stage"]
for room in line:
    for other in doors.get(room, []):
        if other not in far:
            far[other] = far[room] + 1
            line.append(other)
print("gate:", far["gate"], "| places visited:", len(line))`,
        'Cut every corridor into pieces of one minute.',
        'CUT = False  # try: True ~> CUT = True',
        'gate: 5',
      ),
      'Now it finds 5 minutes instead of 1 door. But a corridor of an hour would need 59 landings. There has to be a better way.',
    ),
  ],
  3063: [
    hands(
      'You are the algorithm',
      'Settle one room after the other. You may only settle a room if nothing could make its number smaller anymore.',
      sim('alNearest', {}, 'Settle all seven rooms *without* being too early.', 'settled=7 wrong=0'),
      'Always the yellow room with the smallest number. That’s the whole method, and the quick ones in navigation systems are built on it.',
    ),
    hands(
      'The heap that isn’t used',
      'The list `waiting` holds minutes and rooms. The program should take the nearest one, but it just takes the last one in the list.',
      steps(
        `import heapq
doors = {"stage": {"hall": 7, "office": 2},
         "office": {"hall": 3, "cellar": 6},
         "hall": {"yard": 1}, "yard": {"gate": 4},
         "cellar": {"gate": 6}, "gate": {}}

settled = {}
waiting = [(0, "stage")]
while waiting:
    minutes, room = waiting.pop()  # try: heapq.heappop(waiting)
    if room in settled:
        continue
    settled[room] = minutes
    print(room, "after", minutes)
    for other, more in doors[room].items():
        heapq.heappush(waiting, (minutes + more, other))`,
        'Let the heap hand out the smallest one.',
        'minutes, room = waiting.pop()  # try: heapq.heappop(waiting) ~> minutes, room = heapq.heappop(waiting)',
        'gate after 10',
      ),
      'Look at the order now: 0, 2, 5, 6, 8, 10. The minutes never go down, like a wave that spreads through the building.',
    ),
  ],
  3064: [
    hands(
      'Break the promise',
      'A was settled after 4 minutes, before anybody looked at B. Change what the door from B to A costs.',
      sim('alSettled', {}, 'Find a price that makes the program *wrong*.', 'wrong=1'),
      'With a price of 0 or more, you can’t break it. A way that’s already longer never gets shorter by going on.',
    ),
    hands(
      'Settled too early',
      'This program writes down a number for a room, and never changes it again. Too soon!',
      python(
        `import heapq
doors = {"stage": {"hall": 7, "office": 2}, "office": {"hall": 3},
         "hall": {"gate": 4}, "gate": {}}

best = {"stage": 0}
waiting = [(0, "stage")]
while waiting:
    minutes, room = heapq.heappop(waiting)
    for other, more in doors[room].items():
        new = minutes + more
        # try: if new < best.get(other, 999):
        if other not in best:
            best[other] = new
            heapq.heappush(waiting, (new, other))

print("hall:", best["hall"])
print("gate:", best["gate"])`,
        'Allow a better number, as long as there is one.',
        'if other not in best: ~> if new < best.get(other, 999):',
        'gate: 9',
      ),
      'The hall was *seen* at 7, but it’s only *settled* when it leaves the heap. Until then, every number means “at most.”',
    ),
  ],
  3065: [
    hands(
      'The circle that pays',
      'One arrow gives 5 back. Play it, and watch how the numbers still get better in later rounds.',
      sim(
        'alRounds',
        {},
        'Add the arrow from C to B, and play until the *circle* is found.',
        'over=1 circle=1',
      ),
      'From B to D to C and back to B costs −1. So there’s no shortest way at all. You could always walk around once more.',
    ),
    hands(
      'Money out of nothing',
      'You have 100 crowns, and three offices that change money. Each round looks at all offers once.',
      python(
        `offers = [("yen", "crowns", 0.07), ("euros", "yen", 165),
          ("crowns", "euros", 0.088)]
ROUNDS = 1  # try: 4

most = {"crowns": 100}
for turn in range(ROUNDS):
    for a, b, rate in offers:
        if a in most and most[a] * rate > most.get(b, 0):
            most[b] = most[a] * rate
            print("round", turn + 1, "|", int(most[b]), b)

print("crowns:", int(most["crowns"]))`,
        'Give the numbers time to travel. There are three places, so four rounds show if there’s a circle.',
        'ROUNDS = 1  # try: 4 ~> ROUNDS = 4',
        'crowns: 101',
      ),
      '100 crowns became 101, without doing anything. Banks run programs like this one all day long, and such a gap is gone within seconds.',
    ),
  ],
  3066: [
    hands(
      'Four places to change',
      'At first, the table only knows single doors. Each room you open may be used for changing.',
      sim(
        'alChange',
        {},
        'Open only *four* rooms, so that it takes 9 minutes from the stage to the gate.',
        'best<=9 opened<=4',
      ),
      'The order of the four doesn’t matter. But for one room, all pairs have to be checked before the next one opens.',
    ),
    hands(
      'The order of three loops',
      'Everything’s in there: a start, an end, and a place to change. But the place changes too quickly.',
      python(
        `FAR = 99
way = [[0, 3, FAR, FAR], [FAR, 0, FAR, 1],
       [1, FAR, 0, FAR], [FAR, FAR, 2, 0]]

rooms = range(4)
every = [(x, y, z) for x in rooms for y in rooms for z in rooms]

for a, b, change in every:  # try: for change, a, b in every:
    through = way[a][change] + way[change][b]
    if through < way[a][b]:
        way[a][b] = through

for row in way:
    print(row)
print("from 0 to 2:", way[0][2])`,
        'The place to change has to be the outer loop, so it moves the slowest.',
        'for a, b, change in every:  # try: for change, a, b in every: ~> for change, a, b in every:',
        'from 0 to 2: 6',
      ),
      'Same 64 steps, only in another order. First everything by way of room 0, then everything by way of room 1, and so on.',
    ),
  ],
  3067: [
    hands(
      'Follow your nose',
      'Yellow places have been entered. The search can look at the steps so far, at the distance that’s left, or at both.',
      sim('alNose', {}, 'Find a *shortest* way, and enter at most 26 places.', 'long<=14 entered<=26'),
      'Only looking at what’s left is quick too, but it runs into the corner, and its way has 18 steps. You need both halves.',
    ),
    hands(
      'Switch the nose on',
      'The same search on a yard of 30 by 30. `left` is the distance to the goal if there were no walls.',
      python(
        `import heapq
SIZE, NOSE = 30, 0  # try: 30, 1
start, goal = (15, 3), (15, 26)
wall = {(row, 14) for row in range(8, 20)}

def left(r, c):
    return abs(r - goal[0]) + abs(c - goal[1])

waiting, settled = [(0, 0, start)], {}
while goal not in settled:
    _, minus, (r, c) = heapq.heappop(waiting)
    if (r, c) in settled:
        continue
    steps = settled[r, c] = -minus
    for a, b in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
        if 0 <= a < SIZE and 0 <= b < SIZE and (a, b) not in wall:
            guess = steps + 1 + NOSE * left(a, b)
            heapq.heappush(waiting, (guess, -steps - 1, (a, b)))

print("steps:", settled[goal])
print("places entered:", len(settled))`,
        'Turn the nose on.',
        'SIZE, NOSE = 30, 0  # try: 30, 1 ~> SIZE, NOSE = 30, 1',
        '/places entered: [1-3]?\\d\\d$/',
      ),
      'The same number of steps, and far fewer places. The guess was never too high, so no shortest way could be missed.',
    ),
  ],
  3068: [
    hands(
      'One street for everybody',
      'All streets are one-way. In each colored group, you can get from everywhere to everywhere.',
      sim('alBack', {}, 'Turn it into *one* group by changing a single street.', 'groups=1 changes<=1'),
      'The groups were in a row, with no way back from the last to the first. One arrow closes the large circle.',
    ),
    hands(
      'There, but not back',
      'Which squares belong together with the market? This program only checks who can be reached.',
      js(
        `const streets = {
  market: ['church'], church: ['bridge'], bridge: ['market', 'station'],
  station: ['harbor'], harbor: ['station'],
}
const backward = {}
for (const a in streets)
  for (const b of streets[a]) (backward[b] ??= []).push(a)

function reach(map, start) {
  const line = [start]
  for (const at of line)
    for (const next of map[at] ?? [])
      if (!line.includes(next)) line.push(next)
  return line
}

const there = reach(streets, 'market')
const back = reach(backward, 'market')
const group = there // try: there.filter((x) => back.includes(x))
console.log(group.length + ' together: ' + group.join(', '))`,
        'Keep only those that also lead back.',
        'const group = there // try: there.filter((x) => back.includes(x)) ~> const group = there.filter((x) => back.includes(x))',
        '3 together: market, church, bridge',
      ),
      'Walking backward along the arrows finds everybody who can get *to* the market. Whoever’s on both lists belongs to the group.',
    ),
  ],
  3069: [
    hands(
      'How wide may it be?',
      'Each number is the width of a door. The piano only fits through doors that are at least as wide.',
      sim('alWide', {}, 'Find the widest piano that still gets *out*.', 'out=1 wide>=115'),
      'Wider only ever gets harder. So you could find the limit by cutting the range in half, as in unit 3.',
    ),
    hands(
      'Change one word',
      'A program for the quickest way, with one change: it takes the *widest* door first. But it still adds up, which makes no sense for widths.',
      python(
        `import heapq
width = {"stage": {"hall": 130, "office": 150},
         "office": {"hall": 120, "cellar": 125},
         "hall": {"yard": 140}, "yard": {"gate": 95},
         "cellar": {"gate": 115}, "gate": {}}

settled = {}
waiting = [(-999, "stage")]
while waiting:
    minus, room = heapq.heappop(waiting)
    if room in settled:
        continue
    settled[room] = -minus
    for other, door in width[room].items():
        fits = -minus + door  # try: min(-minus, door)
        heapq.heappush(waiting, (-fits, other))

print("piano:", settled["gate"], "cm")`,
        'What fits through a whole way? Only what fits through its narrowest door.',
        'fits = -minus + door  # try: min(-minus, door) ~> fits = min(-minus, door)',
        'piano: 115 cm',
      ),
      'The method stays the same, and only the meaning of “better” changes. It works for everything that can’t improve by walking further.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
