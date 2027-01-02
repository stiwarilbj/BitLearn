import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3054: [
    hands(
      'Exactly four liters',
      'You have a jug for 3 liters, a jug for 5, and a tap. There are no marks on them.',
      sim('alJugs', {}, 'Get exactly *four* liters in at most 6 moves.', 'four=1 moves<=6'),
      'Look at the grid. You walked through rooms, and every move was a door. This puzzle is a maze that nobody has drawn.',
    ),
    hands(
      'Let the computer walk',
      'The same puzzle as a program. `doors` lists where you can go from a room. With these two jugs, there’s no way to get 4 liters.',
      python(
        `SMALL, LARGE = 3, 6  # try: 3, 5

def doors(room):
    a, b = room
    into_b, into_a = min(a, LARGE - b), min(b, SMALL - a)
    return [(SMALL, b), (a, LARGE), (0, b), (a, 0),
            (a - into_b, b + into_b), (a + into_a, b - into_a)]

moves = {(0, 0): 0}
rooms = [(0, 0)]
for room in rooms:
    for other in doors(room):
        if other not in moves:
            moves[other] = moves[room] + 1
            rooms.append(other)

print(len(rooms), "rooms can be reached")
answers = [moves[r] for r in rooms if 4 in r]
print("4 liters:", min(answers) if answers else "never")`,
        'Take a jug for 5 liters instead of 6.',
        'SMALL, LARGE = 3, 6  # try: 3, 5 ~> SMALL, LARGE = 3, 5',
        '4 liters: 6',
      ),
      'With 3 and 6, you only ever get multiples of 3. “Never” is a real answer here, because the program has seen every room there is.',
    ),
  ],
  3055: [
    hands(
      'The room in the middle',
      'Each number says how many doors away a room is. Tap a room to start from there.',
      sim(
        'alRipple',
        {},
        'Find a room from which *nothing* is more than 15 doors away, and play it.',
        'over=1 rings<=15',
      ),
      'The rings find the distance to all rooms at once. So for the best place for a first-aid kit, you’d start once in each room.',
    ),
    hands(
      'First come, first served',
      'How many doors is it to each room? This program always takes the *newest* room from its list, and gets the stage wrong.',
      steps(
        `house = {"door": ["hall", "stairs"], "hall": ["door", "stage"],
         "stairs": ["door", "attic"], "stage": ["hall", "loft"],
         "loft": ["stage", "attic"], "attic": ["stairs", "loft"]}

far = {"door": 0}
waiting = ["door"]
while waiting:
    room = waiting.pop()  # try: waiting.pop(0)
    for other in house[room]:
        if other not in far:
            far[other] = far[room] + 1
            waiting.append(other)
    print("from", room, "->", waiting)

print("stage:", far["stage"])`,
        'Take the room that has waited the longest.',
        'room = waiting.pop()  # try: waiting.pop(0) ~> room = waiting.pop(0)',
        'stage: 2',
      ),
      'A queue keeps the rings apart: everything one door away comes before anything that’s two doors away.',
    ),
  ],
  3056: [
    hands(
      'The room furthest away',
      'You start at the top left. Tap any room to see the shortest way to it.',
      sim(
        'alCrumbs',
        {},
        'Switch to arrows, and find the room that’s *18* doors away.',
        'arrows=1 doors>=18',
      ),
      'One arrow per room is enough to know the shortest way to *every* room. You don’t have to store a single complete way.',
    ),
    hands(
      'From cold to warm',
      'Change one letter at a time, and every step has to be a word. The program finds the shortest way, but prints it the wrong way around.',
      python(
        `words = "cold cord card ward warm word wood fold gold ford".split()

def close(a, b):
    return sum(x != y for x, y in zip(a, b)) == 1

came_from = {"cold": None}
waiting = ["cold"]
for word in waiting:
    for other in words:
        if close(word, other) and other not in came_from:
            came_from[other] = word
            waiting.append(other)

way, word = [], "warm"
while word:
    way.append(word)
    word = came_from[word]
print(" > ".join(way))  # try: reversed(way)`,
        'The crumbs lead from the end to the start. Turn the list around.',
        'print(" > ".join(way))  # try: reversed(way) ~> print(" > ".join(reversed(way)))',
        'cold > cord > card > ward > warm',
      ),
      'Nobody drew this map. Two words are neighbors if they differ in one letter, and that’s all a search needs to know.',
    ),
  ],
  3057: [
    hands(
      'Lucky or unlucky',
      'The exit is at the bottom right. Search in rings, or go as deep as you can and turn around at dead ends.',
      sim('alDeep', {}, 'Find the exit after entering at most *22* rooms.', 'over=1 entered<=22'),
      'Going deep can be quick or slow, and the way it finds can be long. Rings look at more rooms, but their way is always a shortest one.',
    ),
    hands(
      'Walking in circles',
      'This program goes deep by calling itself. But hall, stage and loft form a circle, and it never notices.',
      steps(
        `house = {"door": ["hall"], "hall": ["stage", "office"],
         "stage": ["loft"], "loft": ["hall"], "office": []}
seen = []

def walk(room, deep):
    print("  " * deep + room)
    seen.append(room)
    for other in house[room]:
        if True:  # try: if other not in seen:
            walk(other, deep + 1)

walk("door", 0)
print(len(seen), "rooms")`,
        'Only walk into rooms you haven’t seen.',
        'if True:  # try: if other not in seen: ~> if other not in seen:',
        '5 rooms',
      ),
      'The office comes last. The program remembered that there was another door in the hall, because the call for the hall was still waiting.',
    ),
  ],
  3058: [
    hands(
      'A door back to the start',
      'Each bar begins when you enter a room, and ends when everything behind it is done.',
      sim(
        'alTimes',
        {},
        'Add the secret door, and play until the *circle* has been found.',
        'over=1 cycle=1',
      ),
      'A door to a finished room is harmless. A door to a room that’s still open leads back to where you came from.',
    ),
    hands(
      'Is it inside?',
      'Once each folder has two times, “is this inside that?” takes two comparisons. But this program only looks at one of them.',
      steps(
        `inside = {"home": ["photos", "songs"], "photos": ["2025", "2026"],
          "songs": ["live"], "2025": [], "2026": [], "live": []}
enter, leave, clock = {}, {}, 0

def visit(folder):
    global clock
    clock = clock + 1
    enter[folder] = clock
    for other in inside[folder]:
        visit(other)
    clock = clock + 1
    leave[folder] = clock

def contains(a, b):
    return enter[a] < enter[b]  # try: enter[a] < enter[b] < leave[a]

visit("home")
print("photos contains 2026:", contains("photos", "2026"))
print("photos contains live:", contains("photos", "live"))`,
        '“live” comes later than “photos,” but it isn’t inside. Check that it came before “photos” was finished.',
        'return enter[a] < enter[b]  # try: enter[a] < enter[b] < leave[a] ~> return enter[a] < enter[b] < leave[a]',
        'photos contains live: False',
      ),
      'One walk through all folders, and after that, every question takes the same tiny amount of time, no matter how deep they are.',
    ),
  ],
  3059: [
    hands(
      'One line too many',
      'People who stand side by side should wear different costumes. There are only two kinds.',
      sim('alTwo', {}, 'Make it work by changing only *one* line.', 'clash=0 changes<=1'),
      'Ana and Ben were in a circle of three and a circle of five. Without their line, there’s one circle of six, and that works.',
    ),
    hands(
      'Somebody was forgotten',
      'The program dresses everyone it can reach from Ana, and says that two costumes are enough. Really?',
      python(
        `friends = {"Ana": ["Ben"], "Ben": ["Ana"],
           "Ines": ["Oskar", "Pia"], "Oskar": ["Ines", "Pia"],
           "Pia": ["Ines", "Oskar"]}

color = {}
fine = True
for first in ["Ana"]:  # try: in sorted(friends)
    if first in color:
        continue
    color[first] = 0
    waiting = [first]
    for person in waiting:
        for other in friends[person]:
            if other not in color:
                color[other] = 1 - color[person]
                waiting.append(other)
            elif color[other] == color[person]:
                fine = False

print(len(color), "people dressed")
print("two are enough:", fine)`,
        'Start at everybody who has no costume yet, and not only at Ana.',
        'for first in ["Ana"]:  # try: in sorted(friends) ~> for first in sorted(friends):',
        'two are enough: False',
      ),
      'Ines, Oskar and Pia all know each other, so they’d need three. A map can have several parts, and one start only reaches one of them.',
    ),
  ],
  3060: [
    hands(
      'Dressed in four rounds',
      'An arrow means “this one first.” Many helpers can put on several things at the same time.',
      sim('alDress', {}, 'Get dressed in at most *four* rounds.', 'done=1 rounds<=4'),
      'The longest chain of arrows decides, not the number of things. And with a circle in it, nobody can ever begin.',
    ),
    hands(
      'The evening before the premiere',
      'Each job may only start when everything before it is done. This program lets a job go as soon as *one* thing is left.',
      js(
        `const before = {
  'hang lamps': [], 'build stage': [], 'test lamps': ['hang lamps'],
  'rehearse': ['build stage', 'test lamps'],
  'open doors': ['rehearse', 'build stage'],
}
const waits = {}
for (const job in before) waits[job] = before[job].length

const ready = Object.keys(before).filter((job) => waits[job] === 0)
for (const job of ready) {
  console.log(job)
  for (const next in before) {
    if (!before[next].includes(job)) continue
    waits[next] = waits[next] - 1
    if (waits[next] === 1) ready.push(next) // try: === 0
  }
}
console.log('last:', ready[ready.length - 1])`,
        'A job is ready when it waits for nothing anymore.',
        'if (waits[next] === 1) ready.push(next) // try: === 0 ~> if (waits[next] === 0) ready.push(next)',
        '/test lamps\\nrehearse/',
      ),
      'In the first version, nobody tested the lamps. Now every arrow gets crossed off once, so a plan takes as many steps as there are jobs and arrows.',
    ),
  ],
  3061: [
    hands(
      'Meet me halfway',
      'You’re at A, and you’re looking for B. The yard is large, and nobody knows the direction.',
      sim('alBoth', {}, 'Find each other with at most *121* places seen.', 'over=1 seen<=121'),
      'Two small circles cover less ground than one large circle. On an open yard, it’s about half.',
    ),
    hands(
      'Ten thousand people',
      'How are person 7 and person 9000 connected, through friends of friends? On a map of friendships, rings explode.',
      python(
        `PEOPLE = 10000
knows = [set() for _ in range(PEOPLE)]
for a in range(PEOPLE):
    for k in range(4):
        b = (a * a * 31 + k * 2477 + a * k * 53) % PEOPLE
        knows[a].add(b)
        knows[b].add(a)

BOTH = False  # try: True
ring = [{7}, {9000}]
seen = [{7}, {9000}]
steps = 0
while not seen[0] & seen[1]:
    side = steps % 2 if BOTH else 0
    ring[side] = {b for a in ring[side] for b in knows[a]} - seen[side]
    seen[side] |= ring[side]
    steps += 1

print("connected in", steps, "steps")
print("people asked:", len(seen[0]) + len(seen[1]))`,
        'Let both of them ask around at the same time.',
        'BOTH = False  # try: True ~> BOTH = True',
        '/people asked: \\d{2,3}$/',
      ),
      'Same answer, with far fewer people asked. Each ring is several times larger than the one before, so it pays to never need the largest one.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
