import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1345: [
    hands(
      'Turn the signs',
      'Each yellow arrow is a router’s sign. Right now, two of them send the packet in a circle. Turn them until it arrives, then look at the way back.',
      sim(
        'signposts',
        {},
        'Close the street from B to D, and make both directions work anyway.',
        'there=1 back=1 cut>=1',
      ),
      'One closed street, and signs on both sides had to change. By hand, that’s a phone call at night.',
    ),
    hands(
      'Follow the signs',
      'Each router looks into its own line and passes the packet on. The program follows it until it arrives or runs out of lives.',
      python(
        `# The sign at each router: where to go for the library
sign = {
    "A": "B",
    "B": "A",  # try "D"
    "D": "Library",
}
place = "A"
lives = 8
path = [place]

while place != "Library" and lives > 0:
    if place not in sign:
        print("no sign at", place)
        break
    place = sign[place]
    path.append(place)
    lives -= 1  # every router takes one life

print(" -> ".join(path))
print("arrived" if place == "Library" else "lost")`,
        'Turn the sign at B toward `"D"`.',
        '"B": "A", ~> "B": "D",',
        '\narrived',
      ),
      'Without the lives, this loop would never end. Real packets have them for exactly this reason.',
    ),
  ],
  1346: [
    hands(
      'Six towns, no map',
      'Let the towns talk, round by round, and watch the table fill. Tap a town to see its own list. Then tap a road to close it.',
      sim(
        'gossip',
        {},
        'Close a road and let them talk until every list is right again.',
        'right=1 cut>=1 rounds>=1',
      ),
      'Nobody announced a new map. The towns only talked to their neighbors, and that was enough.',
    ),
    hands(
      'One round of listening',
      'Lyon gets the lists of its two neighbors. For each destination, it takes the best offer and adds one hop.',
      python(
        `neighbors = {
    "Bern": {"Bern": 0, "Ulm": 1, "Graz": 1, "Rome": 2},
    "Nice": {"Nice": 0, "Rome": 1, "Graz": 2, "Ulm": 3},
}
closed = "none"  # try "Bern"

my_list = {}
for neighbor, their_list in neighbors.items():
    if neighbor == closed:
        continue
    for town, hops in their_list.items():
        offer = hops + 1  # one more hop to the neighbor
        if town not in my_list or offer < my_list[town][0]:
            my_list[town] = (offer, neighbor)

for town in sorted(my_list):
    hops, through = my_list[town]
    print(f"{town:5} {hops} hops through {through}")`,
        'Close the road to `"Bern"`.',
        'closed = "none" ~> closed = "Bern"',
        'Ulm   4 hops through Nice',
      ),
      'Ulm is still reachable, by the long way around. Lyon doesn’t know what that way looks like, and it doesn’t need to.',
    ),
  ],
  1347: [
    hands(
      'Watch a rumor grow',
      'Cut the cable to the library and go on round by round. The numbers show how far away each router believes it is.',
      sim(
        'infinity',
        {},
        'Cut the cable, and have everybody know the truth within 3 rounds.',
        'gone=1 rounds<=4',
      ),
      'One rule was enough: don’t send news back to where it came from.',
    ),
    hands(
      'Look for your own name',
      'Offers that contain the whole way are easy to check. Router A throws out each one that leads through itself.',
      python(
        `offers = {
    "B": ["B", "A", "library"],
    "C": ["C", "B", "A", "library"],
    "D": ["D", "E", "F", "G", "library"],
}
check_for_myself = False  # try True

best = None
for neighbor, way in offers.items():
    if check_for_myself and "A" in way:
        print("ignoring", neighbor, "because I'm in it")
        continue
    if best is None or len(way) < len(best):
        best = way

print("A goes", " > ".join(best))
print("a circle!" if "A" in best else "a real way")`,
        'Set `check_for_myself` to `True`.',
        'check_for_myself = False ~> check_for_myself = True',
        '\na real way',
      ),
      'The real way is longer than the two false ones. If you only compare lengths, you pick the circle.',
    ),
  ],
  1348: [
    hands(
      'Hand out the map',
      'The small maps show what each town knows. Pass on the news until all six are the same. Then find the shortest ways, one certain place at a time.',
      sim('flood', {}, 'Give everybody the map, and calculate all ways from one town.', 'maps=6 tree=1'),
      'Pick another town and calculate again. The map is the same, and the tree is a different one.',
    ),
    hands(
      'The method from the café',
      'The program keeps a list of places that it can reach, and always takes the nearest. Each place is certain the moment it’s taken.',
      python(
        `roads = {
    "Ulm": {"Bern": 3, "Graz": 5},
    "Bern": {"Ulm": 3, "Lyon": 4, "Graz": 1},
    "Graz": {"Ulm": 5, "Bern": 1, "Rome": 3},
    "Lyon": {"Bern": 4, "Nice": 6},
    "Rome": {"Graz": 3, "Nice": 2},
    "Nice": {"Lyon": 6, "Rome": 2},
}
start = "Ulm"  # try "Nice"

reachable, certain = {start: 0}, {}
while reachable:
    # No detour can beat the nearest one.
    town = min(reachable, key=reachable.get)
    certain[town] = reachable.pop(town)
    for other, km in roads[town].items():
        total = certain[town] + km
        if other not in certain and total < reachable.get(other, 999):
            reachable[other] = total

for town, km in certain.items():
    print(f"{town:5} {km} km")`,
        'Start in `"Nice"`.',
        'start = "Ulm" ~> start = "Nice"',
        'Ulm   9 km',
      ),
      'The towns come out in the order of their distance. That’s how you can tell that the method works.',
    ),
  ],
  1349: [
    hands(
      'Steer without a steering wheel',
      'The thickness of a road shows its load. One of them is overloaded. Tap roads to change their cost, and watch the traffic move.',
      sim(
        'weights',
        {},
        'Bring the busiest road down to 80%, with a single change.',
        'peak<=80 changed<=1',
      ),
      'More than one road does the trick, and others make it worse. That’s why people calculate it first.',
    ),
    hands(
      'What if a road closes?',
      'Three lines share the traffic. The program closes them one by one and checks whether the others can take it.',
      python(
        `# Load of each line, in percent of what it can carry
load = {"north": 70, "middle": 60, "south": 65}
# Try half of that: {"north": 35, "middle": 30, "south": 33}

for closed in load:
    left = [line for line in load if line != closed]
    extra = load[closed] / len(left)
    # The traffic of the closed line moves to the others.
    worst = max(load[line] + extra for line in left)
    result = "ok" if worst <= 100 else "overloaded"
    print(f"without {closed:6}: {worst:5.1f}% {result}")`,
        'Halve the load, using the numbers from the comment.',
        'load = {"north": 70, "middle": 60, "south": 65} ~> load = {"north": 35, "middle": 30, "south": 33}',
        'without south :  51.5% ok',
      ),
      'With three lines, each may be about two thirds full. With two, it’s only half.',
    ),
  ],
  1350: [
    hands(
      'Deal out the connections',
      'Each dot is a connection, and it stays on its road. With only five of them, chance isn’t fair. Give it more to work with.',
      sim(
        'flows',
        {},
        'With four roads, get the fullest one below 1.2 times its share, and keep every connection in order.',
        'uneven<=1.2 mixed=0 roads>=4',
      ),
      'Now make one connection huge. Neither luck nor more dots can save its road.',
    ),
    hands(
      'The same answer every time',
      'A hash turns the addresses and ports of a connection into a road number. It’s a simple one here, so that you can follow it.',
      python(
        `roads = 4
connections = 8  # try 800

def road_for(connection):
    number = 7
    for letter in connection:
        number = (number * 31 + ord(letter)) % 1_000_003
    return number % roads

count = [0] * roads
for port in range(50000, 50000 + connections):
    count[road_for(f"10.0.0.5:{port}>10.0.9.1:443")] += 1

fair = connections / roads
print("per road:", count)
print("fullest:", round(max(count) / fair, 2), "times its share")
# The same connection never changes its road.
print(road_for("a"), road_for("a"), road_for("a"))`,
        'Let `800` connections come in, and compare the fullest road.',
        'connections = 8 ~> connections = 800',
        'fullest: 1.2 times its share',
      ),
      'Set `roads` to 5, and nearly every connection gets a new road. That’s why nobody likes to do this at noon.',
    ),
  ],
  1351: [
    hands(
      'Decide who hears what',
      'At the start, you tell everybody everything, and strangers’ traffic pours through your cables. Turn the yeses into noes where they cost you money.',
      sim(
        'deals',
        {},
        'Your customer reaches all three networks, and no stranger travels through you.',
        'reach=3 leak=0',
      ),
      'The rule that’s left is simple: routes from customers go to everybody, and all others go only to customers.',
    ),
    hands(
      'A filter for a customer',
      'The customer announces four blocks. Two of them don’t belong there. The program compares them with a list of what the customer owns.',
      python(
        `owned = ["198.51.100.0/24"]
filter_on = False  # try True
most_routes = 3

announced = ["198.51.100.0/24", "192.0.2.0/24",
             "203.0.113.0/25", "203.0.113.128/25"]

accepted = [block for block in announced
            if not filter_on or block in owned]

# A customer with far too many routes has made a mistake.
if len(accepted) > most_routes:
    print("too many routes, hanging up")
else:
    for block in accepted:
        print("telling the world about", block)`,
        'Turn the filter on.',
        'filter_on = False ~> filter_on = True',
        'telling the world about 198.51.100.0/24',
      ),
      'Without the filter, the limit at least pulled the plug. It’s the coarser tool: now even the right block is offline.',
    ),
  ],
  1352: [
    hands(
      'Keep the call alive',
      'The cable next to the hospital has failed. Look at the bar to see where the time goes. Then make the ring faster, but not jumpy.',
      sim(
        'ringroad',
        {},
        'Stay under 100 ms in both failures, without a single false alarm.',
        'worst<=100 alarms=0',
      ),
      'The light only helps with cuts. For a frozen device, everything depends on the greetings.',
    ),
    hands(
      'How long is it silent?',
      'The program adds up the steps for two rings and compares them with what a phone call can bear.',
      python(
        `rings = {
    "as delivered": {"hello": 1000, "missed": 3, "prepared": False},
    "tuned": {"hello": 200, "missed": 3, "prepared": False},
    # try "hello": 30 and "prepared": True in the line above
}
for name, ring in rings.items():
    notice = ring["hello"] * ring["missed"]
    # A prepared detour skips telling and thinking.
    react = 5 if ring["prepared"] else 115
    silence = notice + react

    words_lost = silence / 400  # people say 2 to 3 words a second
    print(f"{name}: {silence} ms, {words_lost:.1f} words lost")
    print("  fine" if silence <= 100 else "  callers notice")`,
        'Tune the second ring as the comment says.',
        '"tuned": {"hello": 200, "missed": 3, "prepared": False}, ~> "tuned": {"hello": 30, "missed": 3, "prepared": True},',
        '\n  fine',
      ),
      'As delivered, the ring needs more than three seconds. Nobody would find out until the day it matters.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
