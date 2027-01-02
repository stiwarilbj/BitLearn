import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, shapes, sql } from '../../run/model.ts'

const places = `places = {"Depot": (0, 1), "Zoo": (1, 0), "Market": (1, 1), "School": (1, 2),
          "Park": (2, 0), "Station": (2, 1), "Harbor": (2, 2), "Museum": (3, 1)}`

export default {
  2950: [
    hands(
      'Build your own network',
      'Tap two stops to build a line between them, or to remove it. The number in each stop says how many neighbors it has.',
      sim('dsMap', {}, 'Connect *all* eight stops with at most *seven* lines.', 'groups<=1 lines<=7'),
      'With one line less, a stop would be left out. With one more, there’d be a circle somewhere. And the small numbers always add up to twice the lines.',
    ),
    hands(
      'Can you cross each bridge once?',
      'Euler’s trick as a program: count how many bridges end at each piece of land. More than two odd numbers, and there’s no such walk.',
      shapes(
        `# change this list: remove any one of the bridges
bridges = ["North-Island", "North-Island", "South-Island",
           "South-Island", "North-East", "South-East", "Island-East"]

ends = {}
for bridge in bridges:
    for land in bridge.split("-"):
        ends[land] = ends.get(land, 0) + 1

show(ends, note="how many bridges end here")

odd = [land for land in ends if ends[land] % 2 == 1]
print("odd:", odd)
if len(odd) <= 2:
    print("There is such a walk")
else:
    print("No way, not even for Euler")`,
        'Königsberg had seven bridges. Tear one down, and try again.',
        '["North-Island", "North-Island", ~> ["North-Island",',
        'There is such a walk',
      ),
      'It works with any bridge you remove. Two pieces of land stay odd, and these are the two ends of your walk.',
    ),
  ],
  2951: [
    hands(
      'The table and the map',
      'Tap a square in the table, and watch the map. Then make the lines one-way, and compare the two halves of the table.',
      sim(
        'dsMatrix',
        {},
        'With lines both ways, build a *ring*: each stop has exactly *two* neighbors.',
        'least>=2 most<=2 groups<=1 both>=1',
      ),
      'In a ring, each row has exactly two ones. All the other squares are empty, and you pay for them anyway.',
    ),
    hands(
      'How many ways with one change?',
      'A table in C. This function goes through all stops in between. A way only exists if *both* lines exist.',
      c(
        `#include <stdio.h>

/* Zoo, Park, Dock, Hill, Mill */
int line[5][5] = {{0, 1, 0, 1, 0},
                  {1, 0, 1, 1, 0},
                  {0, 1, 0, 0, 1},
                  {1, 1, 0, 0, 1},
                  {0, 0, 1, 1, 0}};

int ways(int from, int to) {
    int sum = 0;
    for (int x = 0; x < 5; x++)
        sum += line[from][x] + line[x][to];   /* change + to * */
    return sum;
}

int main(void) {
    printf("Zoo to Mill: %d\\n", ways(0, 4));
    printf("Park to Mill: %d\\n", ways(1, 4));
    return 0;
}`,
        'One times one is one, and everything else is zero. So multiply the two squares.',
        'line[from][x] + line[x][to];   /* change + to * */ ~> line[from][x] * line[x][to];',
        'Park to Mill: 2',
      ),
      'From Park to Mill, you can go through Dock or through Hill. You’ve just multiplied the table by itself.',
    ),
  ],
  2952: [
    hands(
      'Two notes for each line',
      'The program reads five lines and writes the notes. But from some stops, there’s no way back.',
      shapes(
        `lines = ["Zoo-Park", "Zoo-Hill", "Park-Dock", "Park-Hill", "Dock-Mill"]

notes = {}

def write(stop, neighbor):
    if stop not in notes:
        notes[stop] = []
    notes[stop].append(neighbor)

for line in lines:
    a, b = line.split("-")
    write(a, b)
    # change this line to: write(b, a)

show(notes)
print("From Hill, you get to", notes.get("Hill", "nowhere"))`,
        'Each line goes both ways. So write it on both notes.',
        '# change this line to: write(b, a) ~> write(b, a)',
        "From Hill, you get to ['Zoo', 'Park']",
      ),
      'A forgotten way back is the most common mistake with maps. Now there are ten names on the notes, two for each line.',
    ),
    hands(
      'The neighbors of the neighbors',
      'In a database, all notes are in one table: here, and there. Join it with itself, and you’ve taken two steps.',
      sql(
        `-- Where do you get from the Zoo with exactly two lines?
SELECT second.there AS stop,
       count(*) AS ways
FROM lines first
JOIN lines second ON second.here = first.there
WHERE first.here = 'Zoo'
-- change this line to: AND second.there <> 'Zoo'
GROUP BY stop
ORDER BY ways DESC, stop;`,
        'Two steps can also take you back to where you started. Leave that out.',
        "-- change this line to: AND second.there <> 'Zoo' ~> AND second.there <> 'Zoo'",
        '/ways\\s[-+| \\s]*Dock/',
        `CREATE TABLE lines (here TEXT, there TEXT);
INSERT INTO lines VALUES ('Zoo','Park'),('Park','Zoo'),('Zoo','Hill'),('Hill','Zoo'),('Park','Dock'),('Dock','Park'),('Park','Hill'),('Hill','Park'),('Hill','Mill'),('Mill','Hill');
CREATE INDEX by_here ON lines (here);`,
      ),
      'With people instead of stops, this is “people you may know”. Whoever has the most ways to you comes first.',
    ),
  ],
  2953: [
    hands(
      'Three shelves for a whole city',
      'Choose a stop, and see where its neighbors are. Then build new lines, and watch how many others have to move over.',
      sim('dsPacked', {}, 'Build *three* lines without *anybody* having to move.', 'built>=3 moved<=0'),
      'Only the last stop has free space behind it. Everybody else has to squeeze in, and that’s why you build these lists in one go.',
    ),
    hands(
      'Where does Hill end?',
      'Two plain lists, and a function that reads the neighbors. At the moment, it thinks that everybody has exactly two.',
      js(
        `const names = ['Zoo', 'Park', 'Hill', 'Dock', 'Mill']
const begins = [0, 2, 3, 6, 7, 8]
const goesTo = [1, 2, 0, 0, 3, 4, 2, 2]

function neighbors(stop) {
  const found = []
  const end = begins[stop] + 2      // change to: begins[stop + 1]
  for (let i = begins[stop]; i < end; i++) {
    found.push(names[goesTo[i]])
  }
  return found.join(', ')
}

for (let stop = 0; stop < 5; stop++) {
  console.log(names[stop] + ': ' + neighbors(stop))
}`,
        'A stop ends where the next one begins.',
        'begins[stop] + 2      // change to: begins[stop + 1] ~> begins[stop + 1]',
        'Hill: Zoo, Dock, Mill',
      ),
      'That’s what the extra number at the end of the first list is for. Even the last stop has a “next one”.',
    ),
  ],
  2954: [
    hands(
      'Sixteen minutes to the museum',
      'You’re at the depot. Tap your way through the city. Arrows only go one way, and each one costs minutes.',
      sim('dsTrip', {}, 'Get to the museum in at most *16* minutes.', 'there>=1 minutes<=16'),
      'The first step is the long one, and that’s exactly why it’s easy to miss. You have to look at the sum of the whole way.',
    ),
    hands(
      'Who can get to School?',
      'The walk begins at School and follows the arrows. So it finds out where you get *from* there. The question was the other one.',
      shapes(
        `arrows = {"Depot": ["Zoo", "Market"], "Zoo": ["Park"],
          "Park": ["Station"], "Station": ["Market"],
          "Market": ["School"], "School": ["Harbor"], "Harbor": []}

turned = {stop: [] for stop in arrows}
for stop in arrows:
    for other in arrows[stop]:
        turned[other].append(stop)

chosen = arrows                  # change arrows to turned

found = ["School"]
for stop in found:               # the list grows while we walk
    for other in chosen[stop]:
        if other not in found:
            found.append(other)

show_map(chosen, at=places, hot=["School"], done=found, one_way=True)
print("found", len(found) - 1, "others:", found[1:])`,
        'Walk through the map in which all arrows are turned around.',
        'chosen = arrows                  # change arrows to turned ~> chosen = turned',
        'found 5 others',
        places,
      ),
      'One walk instead of seven. Turning the map around costs just one pass over all arrows.',
    ),
  ],
  2955: [
    hands(
      'Line, pile or heap?',
      'Let the walk run to the museum, once with each waiting room. Watch in which order the stops are visited.',
      sim(
        'dsWaiting',
        {},
        'Find the *quickest* way to the museum: *13* minutes.',
        'there>=1 minutes<=13',
      ),
      'The line found a way with three lines, but it takes 19 minutes. The pile took 24. Only the heap cares about minutes.',
    ),
    hands(
      'The wrong end of the list',
      'This program counts how many lines away each stop is. But it takes the newest one out of the waiting room, as if it were a pile.',
      shapes(
        `waiting = ["Depot"]
away = {"Depot": 0}
visited = []

while waiting:
    stop = waiting.pop()              # change pop() to pop(0)
    visited.append(stop)
    show_map(lines, at=places, hot=[stop], done=visited)
    for other in lines[stop]:
        if other not in away:
            away[other] = away[stop] + 1
            waiting.append(other)

print(away)
print("School is", away["School"], "lines away")`,
        'Take out the one that has waited the longest: the first one in the list.',
        'waiting.pop()              # change pop() to pop(0) ~> waiting.pop(0)',
        'School is 2 lines away',
        places +
          `
lines = {"Depot": ["Market", "Zoo"], "Zoo": ["Depot", "Park"], "Park": ["Zoo", "Station", "Museum"],
         "Station": ["Park", "Market", "Museum"], "Market": ["Depot", "Station", "School"],
         "School": ["Market", "Harbor"], "Harbor": ["School", "Museum"], "Museum": ["Park", "Station", "Harbor"]}`,
      ),
      'One character, and the whole journey is different. With `pop(0)`, the circles around the depot grow one after the other.',
    ),
  ],
  2956: [
    hands(
      'Build a maze',
      'Tap squares to build walls. The numbers say how many steps it takes to get there, and the green way is the shortest one to the bottom right.',
      sim(
        'dsMaze',
        {},
        'Make the shortest way at least *18* steps long, with at most *eight* walls.',
        'steps>=18 walls<=8',
      ),
      'You never drew a map of this maze. For each square, a rule said where you can go next, and the walk did the rest.',
    ),
    hands(
      'Two buckets, four liters',
      'Each state is a pair: what’s in the small bucket, and what’s in the large one. The program finds the shortest way to one liter.',
      shapes(
        `goal = 1                                # change 1 to 4

def moves(small, large):
    right = min(small, 5 - large)       # from small to large
    left = min(large, 3 - small)        # from large to small
    return [(3, large), (small, 5), (0, large), (small, 0),
            (small - right, large + right), (small + left, large - left)]

came_from = {(0, 0): None}
waiting = [(0, 0)]
for state in waiting:
    if goal in state:
        break
    for other in moves(*state):
        if other not in came_from:
            came_from[other] = state
            waiting.append(other)

show_way(came_from, state)
print("states seen:", len(came_from))`,
        'Bram needs four liters. Let the program look for them.',
        'goal = 1                                # change 1 to 4 ~> goal = 4',
        'steps: 6',
        `def show_way(came_from, state):
    way = []
    while state is not None:
        way.append(state)
        state = came_from[state]
    for state in reversed(way):
        show({"3 liters": ["~"] * state[0], "5 liters": ["~"] * state[1]})
    print("steps:", len(way) - 1)`,
      ),
      'Nobody told the program how to do it. It only knows which moves are allowed, and it has noted where it came from.',
    ),
  ],
  2957: [
    hands(
      'Start the day',
      'Each task says how many others it’s waiting for. Tap one that’s at zero. And what happens if nobody unlocks without coffee?',
      sim('dsFirst', {}, 'Get all *eight* tasks done.', 'done>=8 circle<=0'),
      'There isn’t just one right order. Any order is fine, as long as you only ever take somebody who’s at zero.',
    ),
    hands(
      'Find the circle',
      'The program counts and crosses off, just like you did. But this morning, nothing gets done at all.',
      shapes(
        `then = {"unlock": ["lights"], "lights": ["coffee", "sort"],
        "coffee": ["sort", "unlock"],     # change: delete "unlock"
        "sort": ["open"], "open": []}

waits = {task: 0 for task in then}
for task in then:
    for other in then[task]:
        waits[other] += 1

done = []
ready = [task for task in then if waits[task] == 0]
for task in ready:
    done.append(task)
    for other in then[task]:
        waits[other] -= 1
        if waits[other] == 0:
            ready.append(other)

show_map(then, done=done, one_way=True)
print("done:", done)
print("stuck:", [task for task in then if task not in done])`,
        'Somebody wrote that the coffee has to be ready before the door is unlocked. Take that out.',
        '"coffee": ["sort", "unlock"],     # change: delete "unlock" ~> "coffee": ["sort"],',
        'stuck: []',
      ),
      'What’s left over at the end shows you where the circle is. That’s how package managers find out that two packages need each other.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
