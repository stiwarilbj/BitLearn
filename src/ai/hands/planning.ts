import { hands, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  1113: [
    hands(
      'B on A, please',
      'You can only lift the top block, and only put it down on a place. That’s precondition and effect in wood. Tap a place to lift a block, and another one to put it down.',
      sim('blocks', { puzzle: 'swap' }, 'Build the tower shown on the right.', 'done=1'),
    ),
    hands(
      'Will this plan work?',
      'The program carries out a plan in its head. Before each action, it checks what’s needed. Then it removes and adds facts. Something’s been forgotten here.',
      python(
        `plan = ["go to door", "open door", "go in"]
# try adding "take key" at the start

needs = {"take key": ["at desk"],
         "go to door": ["at desk"],
         "open door": ["at door", "has key"],
         "go in": ["at door", "door open"]}
adds = {"take key": ["has key"], "go to door": ["at door"],
        "open door": ["door open"], "go in": ["inside"]}
removes = {"go to door": ["at desk"], "go in": ["at door"]}

facts = {"at desk"}
for step in plan:
    missing = [f for f in needs[step] if f not in facts]
    if missing:
        print("can't", step, "- missing:", missing)
        break
    facts -= set(removes.get(step, []))
    facts |= set(adds[step])
    print(step, "->", sorted(facts))`,
        'Put `"take key"` at the start of the plan.',
        'plan = ["go to door" ~> plan = ["take key", "go to door"',
        "/go in -> .*'inside'/",
      ),
    ),
  ],
  1114: [
    hands(
      'A planner you can feed',
      'It searches forward, ring by ring, through lists of facts. The topic doesn’t matter to it. Give it a different goal, and it finds a different plan.',
      python(
        `goal = "toast"  # try "breakfast"
actions = {  # name: (needs, adds)
    "buy bread": ({"money"}, {"bread"}),
    "make toast": ({"bread"}, {"toast"}),
    "make coffee": ({"beans"}, {"coffee"}),
    "call grandma": (set(), {"happy grandma"}),
    "serve": ({"toast", "coffee"}, {"breakfast"})}

start = frozenset(["money", "beans"])
line, seen = [(start, [])], {start}
for facts, plan in line:
    if goal in facts:
        print(" > ".join(plan))
        break
    for name, (needs, adds) in actions.items():
        new = frozenset(facts | adds)
        if needs <= facts and new not in seen:
            seen.add(new)
            line.append((new, plan + [name]))
print("states it looked at:", len(seen))`,
        'Ask for `"breakfast"`.',
        'goal = "toast" ~> goal = "breakfast"',
        '> serve',
      ),
    ),
    hands(
      'What do I need for that?',
      'This one goes backward. It starts with the goal and only ever asks for what’s missing. Grandma doesn’t come up at all.',
      js(
        `const goal = 'cake' // try 'party'
const makes = {
  party: { by: 'invite friends', needs: ['cake', 'music'] },
  cake: { by: 'bake', needs: ['batter', 'hot oven'] },
  batter: { by: 'stir', needs: ['eggs', 'flour'] },
  'hot oven': { by: 'turn on the oven', needs: [] },
  eggs: { by: 'go shopping', needs: [] },
}
const have = ['flour', 'music']

const plan = []
const get = (thing) => {
  if (have.includes(thing)) return // already there
  const { by, needs } = makes[thing]
  needs.forEach(get) // first everything it takes
  plan.push(by)
  have.push(thing)
}
get(goal)
console.log(plan.join(' > '))`,
        "Plan a whole `'party'`.",
        "const goal = 'cake' ~> const goal = 'party'",
        'bake > invite friends',
      ),
    ),
  ],
  1115: [
    hands(
      'Four towers of work',
      'Sort these blocks into one tower. Without a guess, the planner looks at dozens of states. The guess counts how many blocks stand on something wrong.',
      sim(
        'blocks',
        { puzzle: 'sort', hint: false },
        'Solve it, and let the planner get by with at most ten states.',
        'done=1 opened<=10',
      ),
    ),
    hands(
      'How far in the dream world?',
      'Nothing gets lost here, so facts only ever pile up. The program counts how many rounds pass before the goal shows up. That’s its guess.',
      python(
        `goal = "eggs"  # try "cake"
actions = [  # needs, adds
    (["home"], ["store"]),
    (["store"], ["eggs", "flour"]),
    (["eggs", "flour", "home"], ["batter"]),
    (["batter"], ["cake"]),
]
facts = ["home"]
rounds = 0
while goal not in facts:
    new = []
    for needs, adds in actions:
        if all(n in facts for n in needs):
            new += [a for a in adds if a not in facts]
    facts += new   # added, and nothing is taken away
    rounds += 1
    print("round", rounds, "adds", new)

print("guess for", goal + ":", rounds, "steps")`,
        'How far is it to the `"cake"`?',
        'goal = "eggs" ~> goal = "cake"',
        'guess for cake: 4 steps',
      ),
    ),
  ],
  1116: [
    hands(
      'A trap with three blocks',
      'C stands on A. You’d like a tower with A on top, B in the middle and C at the bottom. If you finish one goal first, you’ll have to take it apart again.',
      sim('blocks', { puzzle: 'trap' }, 'Do it in three moves.', 'done=1 moves<=3'),
    ),
    hands(
      'In which order?',
      'Four jobs in one room. Some of them ruin what’s been done before. The program goes through the list and tells you what you have to do again.',
      js(
        `const order = ['floor', 'cable', 'walls', 'ceiling']
// try 'cable', 'ceiling', 'walls', 'floor'

// Doing the first ruins the second, if it's already done
const ruins = {
  cable: ['walls', 'floor'],
  ceiling: ['walls', 'floor'],
  walls: ['floor'],
  floor: [],
}
const done = []
let again = 0
for (const job of order) {
  const broken = done.filter((d) => ruins[job].includes(d))
  if (broken.length) console.log(job + ' ruins: ' + broken.join(', '))
  again += broken.length
  done.push(job)
}
console.log('to be done again:', again)`,
        "Take the order `'cable', 'ceiling', 'walls', 'floor'`.",
        "['floor', 'cable', 'walls', 'ceiling'] ~> ['cable', 'ceiling', 'walls', 'floor']",
        'to be done again: 0',
      ),
    ),
  ],
  1117: [
    hands(
      'Take it apart',
      'Each big step has a recipe with smaller ones. The program keeps taking them apart until only simple things are left. What’s left at the end is the plan.',
      python(
        `recipes = {
    "trip to Rome": ["book", "pack", "to the airport", "fly"],
    "pack": ["find suitcase", "clothes in", "papers in"],
    "to the airport": ["buy ticket", "take train"],
    # try "to the airport": ["call taxi"]
}

simple = []
def take_apart(step, depth=0):
    print("   " * depth + step)
    if step in recipes:
        for part in recipes[step]:
            take_apart(part, depth + 1)
    else:
        simple.append(step)   # nothing left to take apart

take_apart("trip to Rome")
print("The plan has", len(simple), "simple steps")`,
        'Take a taxi: `["call taxi"]` instead of the train.',
        '["buy ticket", "take train"] ~> ["call taxi"]',
        'The plan has 6 simple steps',
      ),
    ),
    hands(
      'What can happen at the same time?',
      'The trip, one level deeper: jobs, arrows and people. If two parts don’t depend on each other, two people can do them side by side.',
      sim(
        'plan',
        { plan: 'dinner', workers: 1 },
        'Add a helper, and see how much sooner dinner’s ready.',
        'workers>=2 minutes<=19',
      ),
    ),
  ],
  1118: [
    hands(
      'One plan for all days',
      'The program tries the plan on every kind of day. A list without forks only works on some of them. Each `if` is a look at the world.',
      python(
        `def plan(world):
    if world["bridge"] == "open":
        return "across the bridge"
    # try: if world["ferry"] == "runs": return "by ferry"
    return "stuck"

days = [{"bridge": b, "ferry": f}
        for b in ("open", "closed")
        for f in ("runs", "canceled")]

arrived = 0
for day in days:
    result = plan(day)
    arrived += result != "stuck"
    print("bridge", day["bridge"] + ", ferry", day["ferry"],
          "->", result)
print("arrives on", arrived, "of", len(days), "kinds of days")`,
        'Add the fork with the ferry.',
        '# try: if world["ferry"] ~> if world["ferry"]',
        'arrives on 3 of 4 kinds of days',
      ),
    ),
    hands(
      'Works from everywhere',
      'A robot in a hallway doesn’t know where it stands, and it has no sensors. Even so, there’s a plan that always ends at the charger.',
      js(
        `const plan = ['right', 'right'] // try five times 'right'
const last = 5 // the charger is at the right end

// All the places where it could be
let maybe = [0, 1, 2, 3, 4, 5]
console.log('could be at', maybe.join(' '))

for (const move of plan) {
  const go = move === 'right' ? 1 : -1
  // At the wall, it simply stays where it is.
  maybe = maybe.map((p) => Math.min(last, Math.max(0, p + go)))
  maybe = [...new Set(maybe)]
  console.log(move + ':', maybe.join(' '))
}
console.log(maybe.length === 1
  ? 'certain: it stands at ' + maybe[0] : 'still unsure')`,
        'Let it go right five times.',
        "['right', 'right'] ~> ['right', 'right', 'right', 'right', 'right']",
        'certain: it stands at 5',
      ),
    ),
  ],
  1119: [
    hands(
      'Eyes on the road',
      'The robot has a plan for 12 meters of hallway. In the meantime, somebody puts a box in the way. If it doesn’t check, it keeps running into it.',
      python(
        `checks = False  # try True

plan = ["forward"] * 6
box_at = 3        # nobody told the planner about this
place, side, bumps = 0, "left", 0

while plan:
    step = plan.pop(0)
    blocked = side == "left" and place + 1 == box_at
    if checks and step == "forward" and blocked:
        print("box ahead at", place, "- plan again")
        plan = ["change side", step] + plan
        continue
    if step == "change side":
        side = "right"
    elif blocked:
        bumps += 1
    else:
        place += 1
print("ends at", place, "of 6, with", bumps, "bumps")`,
        'Let it check before each step: `True`.',
        'checks = False ~> checks = True',
        'ends at 6 of 6, with 0 bumps',
      ),
    ),
    hands(
      'Halfway there, a jam',
      'The plan from Hill to Pine is ready. Now something comes up. Put a traffic jam on a road that it wants to use, and let it plan again.',
      sim(
        'atlas',
        { from: 7, to: 13, way: 1, factor: 1, jams: [] },
        'Jam at least two roads and find the way that’s now the shortest.',
        'jams>=2 found=1 best=1',
      ),
    ),
  ],
  1120: [
    hands(
      'Book your square',
      'Two robots have to get through the same crossing. Each one plans its way and books the squares with the exact time. Without the calendar, they meet in the middle.',
      python(
        `calendar = False  # try True
ways = {"R1": ["A", "B", "X", "C"],
        "R2": ["D", "E", "X", "F"]}  # both use X

booked = {}
for robot, squares in ways.items():
    time, log = 0, []
    for square in squares:
        # Waiting is a move, too.
        while calendar and (square, time) in booked:
            log.append("wait")
            time += 1
        if (square, time) in booked:
            other = booked[(square, time)]
            print("CRASH at", square, "with", other)
        booked[(square, time)] = robot
        log.append(square)
        time += 1
    print(robot, " ".join(log))`,
        'Switch the calendar on.',
        'calendar = False ~> calendar = True',
        'R2 D E wait X F',
      ),
    ),
    hands(
      'Who fetches which shelf?',
      'Three robots, three shelves. “Everyone takes the nearest one” sounds sensible, but the last one gets a long way. The program can also compare all the options.',
      js(
        `// Meters from each robot to the shelves A, B, C
const meters = { R1: [10, 12, 40], R2: [11, 30, 60], R3: [15, 25, 20] }
const best = false // try true

const robots = Object.keys(meters)
let taken = []
if (best) {
  // Every order, and the one with the smallest total
  const all = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]]
  const sum = (o) => o.reduce((s, k, i) => s + meters[robots[i]][k], 0)
  taken = all.sort((a, b) => sum(a) - sum(b))[0]
} else {
  for (const r of robots) // one after another, always the nearest
    taken.push([0, 1, 2].filter((k) => !taken.includes(k))
      .sort((a, b) => meters[r][a] - meters[r][b])[0])
}
robots.forEach((r, i) => console.log(r, '->', 'ABC'[taken[i]]))
const total = robots.reduce((s, r, i) => s + meters[r][taken[i]], 0)
console.log('total:', total)`,
        'Let it compare all the options: `true`.',
        'const best = false ~> const best = true',
        'total: 43',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
