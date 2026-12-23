import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  449: [
    hands(
      'Follow the arrows',
      'A waits for B, B waits for C, and C waits for A. Follow the arrows, and if you come back to the start, nobody will ever move.',
      python(
        `waits_for = {"A": "B", "B": "C", "C": "A"}  # try None for C

who, seen = "A", []
while who and who not in seen:
    seen.append(who)
    who = waits_for[who]

print(" -> ".join(seen + ([who] if who else [])))
if who:
    # We've been here before: it's a circle.
    print("deadlock")
else:
    print("no circle, so the last one can go on")`,
        'Let C wait for nobody: `"C": None`.',
        '"C": "A" ~> "C": None',
        'the last one can go on',
      ),
    ),
    hands(
      'Draw the circle',
      'Three ways in which A, B and C can wait. Not every one of them ends badly.',
      lab('Make A and B wait for each other.'),
    ),
  ],
  450: [
    hands(
      'Four things have to come together',
      'A deadlock needs all four at the same time. Take away any one of them, and it can’t happen anymore.',
      python(
        `conditions = {
    "only one at a time": True,
    "hold and wait": True,  # try False
    "nothing is taken away": True,
    "a circle": True,
}

missing = [name for name in conditions if not conditions[name]]
# One missing piece is enough, and it doesn't matter which.
if missing:
    print("it can't happen, because this is missing:", missing[0])
else:
    print("deadlock is possible")`,
        'Cross out one: set `"hold and wait"` to `False`.',
        '"hold and wait": True ~> "hold and wait": False',
        "can't happen",
      ),
    ),
    hands(
      'All or nothing',
      'Two people cook, and both need the knife and the board. If you only ever take both together, you never hold one while waiting for the other.',
      js(
        `const allOrNothing = false // try true
const table = new Set(['knife', 'board'])
const cooks = [
  { name: 'Ann', needs: ['knife', 'board'], has: [] },
  { name: 'Ben', needs: ['board', 'knife'], has: [] },
]
let done = 0
for (let round = 0; round < 6; round++) {
  const cook = cooks[round % 2]
  const left = cook.needs.filter((t) => !cook.has.includes(t))
  const take = allOrNothing ? left : left.slice(0, 1)
  if (!left.length || !take.every((t) => table.has(t))) continue
  take.forEach((t) => table.delete(t))
  cook.has.push(...take)
  if (cook.has.length < 2) continue
  cook.has.splice(0).forEach((t) => table.add(t)) // clean up
  cook.needs = []
  console.log(cook.name, 'is done')
  done++
}
console.log(done === 2 ? 'both are done' : 'stuck, each holds one thing')`,
        'Take both or none: set `allOrNothing` to `true`.',
        'const allOrNothing = false ~> const allOrNothing = true',
        'both are done',
      ),
    ),
  ],
  451: [
    hands(
      'The same order for everyone',
      'Two people move money between the accounts X and Y at the same time. Each needs both locks. They take turns, one step at a time, and each step locks one account.',
      python(
        `wants = {
    "Ann": ["X", "Y"],
    "Bo":  ["Y", "X"],  # try the same order as Ann
}
holder = {}  # lock → who holds it
done = []

for turn in range(8):
    who = "Ann" if turn % 2 == 0 else "Bo"
    if who in done:
        continue
    lock = [x for x in wants[who] if holder.get(x) != who][0]
    if lock in holder:
        print(who, "waits for", lock)
        continue
    holder[lock] = who
    print(who, "locks", lock)
    if list(holder.values()) == [who, who]:
        done.append(who)
        holder = {}  # done, so let go of both
print("finished:", done)`,
        'Let Bo take `X` first, too.',
        '["Y", "X"],  # try the same order as Ann ~> ["X", "Y"],',
        "finished: ['Ann', 'Bo']",
      ),
    ),
    hands(
      'Sort the locks first',
      'Two transfers, in opposite directions. Each needs both accounts. A single sorted list decides which lock comes first.',
      python(
        `transfers = {"Ann": (7, 3), "Ben": (3, 7)}  # from, to

held, wants = {}, {}
for name, pair in transfers.items():
    # The smaller number first, whatever the direction
    first, second = sorted(pair)
    if first in held:
        print(name, "waits for", first, "and holds nothing")
    else:
        held[first] = name
        wants[name] = second
        print(name, "has", first, "and wants", second)

stuck = len(wants) == 2 and all(w in held for w in wants.values())
print("deadlock" if stuck else "no circle possible")`,
        'Take them as they come: leave out `sorted`.',
        'first, second = sorted(pair) ~> first, second = pair',
        'deadlock',
      ),
    ),
  ],
  452: [
    hands(
      'Will everyone get done?',
      'Everyone has already borrowed something and may ask for more. As long as one of them can finish, they give everything back, and that helps the next.',
      python(
        `free = 2  # try 1
people = {"Ann": (3, 4), "Ben": (2, 2), "Cy": (4, 6)}
# (has already, may still need)

order = []
while people:
    can = [n for n in people if people[n][1] <= free]
    if not can:
        print("not safe, these may get stuck:", *people)
        break
    # This one can finish and gives everything back.
    free += people.pop(can[0])[0]
    order.append(can[0])
else:
    print("safe, for example:", " -> ".join(order))`,
        'Leave only `1` free.',
        'free = 2 ~> free = 1',
        'not safe',
      ),
    ),
    hands(
      'What if you say yes?',
      'A bank checks every loan before it hands out the money. It pretends to say yes, then tests if everyone could still get done.',
      js(
        `const asks = 1 // try 3
const free = 3
const customers = [
  { name: 'Ann', has: 2, needs: 6 },
  { name: 'Ben', has: 3, needs: 2 },
]
function safe(free, list) {
  if (!list.length) return true
  const next = list.find((c) => c.needs <= free)
  if (!next) return false
  return safe(
    free + next.has,
    list.filter((c) => c !== next),
  )
}
// Pretend that we said yes.
const [ann, ben] = customers
const after = { ...ann, has: ann.has + asks, needs: ann.needs - asks }
const ok = safe(free - asks, [after, ben])
console.log(ok ? 'yes, here you are' : 'no, please wait')`,
        'Ann asks for `3`.',
        'const asks = 1 ~> const asks = 3',
        'no, please wait',
      ),
    ),
  ],
  453: [
    hands(
      'The longer you wait, the closer you get',
      'New jobs with priority 5 keep arriving. The old one starts at 1, and without help, it will never get a turn.',
      python(
        `aging = 0  # added for each minute of waiting, try 0.5
fresh = 5  # new jobs always arrive with this priority

mine = 1
line = [mine]
for minute in range(1, 31):
    mine += aging
    line.append(mine)
    if mine > fresh:
        print("it runs after", minute, "minutes")
        break
else:
    # Nobody is stuck. It's only always someone else's turn.
    print("still waiting after 30 minutes")
chart(line, "Priority of the old job")`,
        'Let it age: `0.5` for every minute.',
        'aging = 0 ~> aging = 0.5',
        'it runs after',
      ),
    ),
    hands(
      'When is it your turn?',
      'The waiting job moves up a little with every tick. Fresh ones always start at the same level.',
      lab('Find the first tick at which the old job wins.'),
    ),
  ],
  454: [
    hands(
      'After you. No, after you!',
      'Two polite people meet in a corridor. Both step aside, again and again, always to the same side. Both are busy, and nobody gets through.',
      python(
        `ann_pause = 1
ben_pause = 1  # try 2
ann, ben = "left", "left"

def other(side):
    return "right" if side == "left" else "left"

for moment in range(1, 9):
    if moment % ann_pause == 0:
        ann = other(ann)
    if moment % ben_pause == 0:
        ben = other(ben)
    print(moment, ann, ben)
    if ann != ben:
        print("they get past each other")
        break
else:
    # Both moved all the time, and still nothing got done.
    print("still dancing")`,
        'Let Ben wait a bit longer: `2`.',
        'ben_pause = 1 ~> ben_pause = 2',
        'they get past',
      ),
    ),
    hands(
      'Step out of the rhythm',
      'Both workers let go and try again. If they do it at the same moment, they’re in each other’s way again.',
      lab('Choose the plan in which both of them finish.'),
    ),
  ],
  455: [
    hands(
      'The unimportant one in the way',
      'High needs a lock that Low is holding. Medium doesn’t need it at all, but keeps Low from working, and so High waits for Medium.',
      python(
        `inherit = False  # try True
needs = {"low": 2, "medium": 6}  # ticks left
priority = {"low": 1, "medium": 5, "high": 9}

if inherit:
    # Whoever blocks High is as important as High.
    priority["low"] = priority["high"]

waited, line = 0, []
while needs["low"]:  # until the lock is free
    ready = [n for n in needs if needs[n]]
    who = max(ready, key=priority.get)
    needs[who] -= 1
    waited += 1
    line.append(who)
print(*line)
print("high waits:", waited)`,
        'Lend Low the priority: set `inherit` to `True`.',
        'inherit = False ~> inherit = True',
        'high waits: 2',
      ),
    ),
    hands(
      'Just enough priority',
      'Low has the lock, and Medium keeps pushing in front. Give Low a little more weight.',
      lab('Find the smallest priority with which Low gets ahead of Medium.'),
    ),
  ],
  456: [
    hands(
      'One link too many',
      'Waiting in a line is fine, because the first one is still working. It’s only over when the last link closes the circle.',
      python(
        `links = [("A", "B"), ("B", "C")]  # add ("C", "A")

waits_for = {}
for number, (who, whom) in enumerate(links, 1):
    waits_for[who] = whom
    # Walk on from the new link. Do we come back?
    at = whom
    while at in waits_for and at != who:
        at = waits_for[at]
    if at == who:
        print("deadlock after link", number)
        break
    print("link", number, "is fine,", at, "is still working")`,
        'Close the circle: add `("C", "A")`.',
        '[("A", "B"), ("B", "C")] ~> [("A", "B"), ("B", "C"), ("C", "A")]',
        'deadlock after link 3',
      ),
    ),
    hands(
      'Add one arrow at a time',
      'The older arrows stay where they are. Watch closely: at some point, there’s no way out.',
      lab('Stop at the first arrow that causes the deadlock.'),
    ),
  ],
} as Record<number, [Page, Page]>
