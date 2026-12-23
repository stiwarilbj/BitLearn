import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  865: [
    hands(
      'Where was the car just now?',
      'Every car reports its position every few seconds. An old position is worthless, because the car is long gone.',
      python(
        `max_age = 30  # seconds, try 5
cars = [  # name, meters away, last report in seconds
    ("Ann", 90, 24), ("Ben", 150, 55), ("Cy", 200, 3),
]

fresh = []
for name, meters, age in cars:
    drove = age * 14  # meters it may have gone since then
    print(name, meters, "m away, give or take", drove, "m")
    if age <= max_age:
        fresh.append((meters, name))

# Better one that's a bit further, but really there
print("offer:", min(fresh)[1] if fresh else "nobody")`,
        'Be stricter: `max_age = 5`.',
        'max_age = 30 ~> max_age = 5',
        'offer: Cy',
      ),
    ),
    hands(
      'How far has it gone since then?',
      'In the city, a car drives about 14 meters per second, so old reports are far off.',
      lab('Find the oldest report with at most 90 meters of uncertainty.'),
    ),
  ],
  866: [
    hands(
      'Only look in the squares nearby',
      'You don’t compare yourself with every car in the city. The map is cut into squares, and you only look at yours and the ones around it.',
      python(
        `around = 1  # squares in each direction, try 0
cars = {"A": (3.1, 2.9), "B": (2.4, 2.6), "C": (1.8, 2.2),
        "D": (0.2, 4.8)}
me = (2.9, 2.8)

square = lambda x, y: (int(x), int(y))
mx, my = square(*me)
near = {(mx + dx, my + dy) for dx in range(-around, around + 1)
        for dy in range(-around, around + 1)}

board = [["blue" if (x, y) in near else "." for x in range(5)]
         for y in range(5)]
board[my][mx] = "you"
grid(board, "Blue squares are searched")

found = sorted(c for c, at in cars.items() if square(*at) in near)
# A is right around the corner, but in another square.
print("found:", found)`,
        'Only look in your own square: `around = 0`.',
        'around = 1 ~> around = 0',
        "found: ['B']",
      ),
    ),
    hands(
      'As many squares as it takes',
      'Each square brings a few more cars, and every one of them has to be looked at.',
      lab('Find the most squares with at most 245 cars.'),
    ),
  ],
  867: [
    hands(
      'Over the line',
      'A car drives into the next square. If you cross it off the old list first, it’s on no list at all for a moment.',
      python(
        `order = ["remove", "add"]  # try it the other way around
squares = {"north": {"Ann"}, "south": set()}

lost = False
for step in order:
    if step == "remove":
        squares["north"].discard("Ann")
    else:
        squares["south"].add("Ann")
    # Somebody searches at exactly this moment.
    found = [s for s, cars in squares.items() if "Ann" in cars]
    print("after", step + ":", found or "nowhere!")
    lost = lost or not found

# Twice is fine, because the same name can be recognized.
print("lost for a moment" if lost else "always found")`,
        'Add it first: `["add", "remove"]`.',
        'order = ["remove", "add"] ~> order = ["add", "remove"]',
        'always found',
      ),
    ),
    hands(
      'Two entries for a few seconds',
      'During the change, a car is on both lists. That needs some extra room.',
      lab('Find the longest overlap with at most 1,100 extra entries.'),
    ),
  ],
  868: [
    hands(
      'Close isn’t the same as soon',
      'A car can be 200 meters away and still take ten minutes, because there’s a river in between. What counts is the time to get there.',
      python(
        `by = "meters"  # try "minutes"
cars = [
    {"name": "Ann", "meters": 200, "minutes": 11},  # the river!
    {"name": "Ben", "meters": 700, "minutes": 3},
    {"name": "Cy", "meters": 2500, "minutes": 8},
]

# Time is expensive to calculate, so only for the closest few.
closest = sorted(cars, key=lambda c: c["meters"])[:2]
print("calculated for:", [c["name"] for c in closest])

best = min(closest, key=lambda c: c[by])
print("offer:", best["name"], "in", best["minutes"], "minutes")`,
        'Go by the time: `by = "minutes"`.',
        'by = "meters" ~> by = "minutes"',
        'offer: Ben',
      ),
    ),
    hands(
      'Don’t calculate everything',
      'A route takes a while to calculate. Whoever is obviously too far away can be left out.',
      lab('Find the smallest share left out with at most 1,500 routes per second.'),
    ),
  ],
  869: [
    hands(
      'One car, two passengers',
      'Two people need a ride at the same moment, and Ann is the closest for both. Only one of them can get the car.',
      python(
        `in_one_step = False  # try True
state = {"Ann": "free", "Ben": "free"}
drives = {"Ann": [], "Ben": []}

looked = dict(state)  # both trips look at the same moment
for trip in ("trip 1", "trip 2"):
    for car in ("Ann", "Ben"):
        seen = state[car] if in_one_step else looked[car]
        if seen == "free":
            state[car] = trip
            drives[car].append(trip)
            break  # otherwise, on to the next one

print("Ann drives:", drives["Ann"])
print("Ben drives:", drives["Ben"])`,
        'Reserve in a single step: set `in_one_step` to `True`.',
        'in_one_step = False ~> in_one_step = True',
        "Ann drives: ['trip 1']",
      ),
    ),
    hands(
      'Try, and try the next one',
      'If a car was just taken, you try the next one. Each attempt is one more call.',
      lab('Find the most attempts with at most 1,800 calls per second.'),
    ),
  ],
  870: [
    hands(
      '“Accept”, but too late',
      'Ann taps on “accept” in a tunnel. By the time it arrives, the ride went to Ben. The number shows that this offer has run out.',
      python(
        `offer = 7  # the number in Ann's message, try 8
trip = {"current_offer": 8, "driver": None}

def accept(who, number):
    if number != trip["current_offer"]:
        # Not a mistake, just too late
        return "sorry, this offer has run out"
    if trip["driver"]:
        return "somebody was faster"
    trip["driver"] = who
    return "welcome aboard"

print("Ann:", accept("Ann", offer))
print("driver:", trip["driver"] or "still looking")`,
        'Send the current number: `offer = 8`.',
        'offer = 7 ~> offer = 8',
        'welcome aboard',
      ),
    ),
    hands(
      'One driver after the other',
      'Each one gets a few seconds to answer. In the meantime, the passenger is waiting in the rain.',
      lab('Find the most offers in a row with at most 36 seconds.'),
    ),
  ],
  871: [
    hands(
      'The game is over',
      'Forty thousand people want to go home at once. There aren’t more cars, so the line grows. It helps to say how long it takes.',
      python(
        `cars = 60  # rides per minute, try 120
wishes = [20, 180, 160, 90, 40, 20, 10, 10]  # each minute

line, history = 0, []
for minute, new in enumerate(wishes):
    line = max(0, line + new - cars)
    history.append(line)
    if minute == 2:
        # People can plan with an honest number.
        print("we tell them: about", round(line / cars, 1), "minutes")

chart(history, "People in line")
print("longest line:", max(history))`,
        'Send `60` more cars: `cars = 120`.',
        'cars = 60 ~> cars = 120',
        'longest line: 100',
      ),
    ),
    hands(
      'Work off the requests',
      'Thousands of requests are waiting to be assigned to a car. Helpers do that.',
      lab('Find the fewest helpers that leave at most 800.'),
    ),
  ],
  872: [
    hands(
      'The road to the airport is closed',
      'Suddenly, all the times are wrong. New ones have to be calculated, and people on the way come first.',
      python(
        `by_need = False  # try True
trips = [("later", 1), ("later", 2), ("on the way", 3),
         ("just asking", 4), ("on the way", 5), ("later", 6)]
need = {"on the way": 0, "later": 1, "just asking": 2}

if by_need:
    trips.sort(key=lambda t: need[t[0]])

done = 0
for minute, (kind, n) in enumerate(trips, 1):
    print("minute", minute, "- trip", n, "(" + kind + ")")
    if kind == "on the way":
        done = minute

# The same work, only in a better order
print("on the way, done after", done, "minutes")`,
        'Start with those on the way: set `by_need` to `True`.',
        'by_need = False ~> by_need = True',
        'on the way, done after 2',
      ),
    ),
    hands(
      'Enough of them for all the routes',
      'All the routes have to be checked again, and that’s a lot of work.',
      lab('Find the fewest helpers with at most 360 checks per second each.'),
    ),
  ],
} as Record<number, [Page, Page]>
