import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  417: [
    hands(
      'Three clocks for one job',
      'When did it start, when was it done, and how long did it only wait? Each number answers a different complaint.',
      python(
        `arrives = 2  # try 0
starts = 5
ends = 10

row = []
for t in range(ends):
    if t < arrives:
        row.append(".")
    else:
        row.append("orange" if t < starts else "green")
grid([row], "Orange is waiting, green is running")

print("until it starts:", starts - arrives)
print("until it's done:", ends - arrives)
print("only waiting:", ends - arrives - (ends - starts))`,
        'Let the job arrive earlier: at `0`.',
        'arrives = 2 ~> arrives = 0',
        "until it's done: 10",
      ),
    ),
    hands(
      'Move the start',
      'The job always needs the same time to run. You decide when it gets the core.',
      lab('Make it take seven ticks from arrival to the end.'),
    ),
  ],
  418: [
    hands(
      'The truck at the front',
      'One long job goes first, and two short ones wait behind it. Nobody’s work got longer. The waiting did.',
      python(
        `jobs = [6, 1, 1]  # try [1, 1, 6]

time, waiting = 0, 0
rows = []
for length in jobs:
    waiting += time  # everything before it was waiting
    rows.append(["orange"] * time + ["green"] * length
                + ["."] * (sum(jobs) - time - length))
    time += length

grid(rows, "Orange is waiting, green is running")
print("waiting together:", waiting)
print("all done at:", time)`,
        'Put the short ones first: `[1, 1, 6]`.',
        'jobs = [6, 1, 1] ~> jobs = [1, 1, 6]',
        'waiting together: 3',
      ),
    ),
    hands(
      'Another order',
      'The three jobs stay the same. Try the orders and look at the two short ones.',
      lab('Get both short jobs done by time 2.'),
    ),
  ],
  419: [
    hands(
      'Sort them by length',
      'If everybody arrives at the same time, the shortest one goes first. Then the fewest people wait for the longest job.',
      python(
        `jobs = [8, 2, 5, 3]

order = sorted(jobs)  # try sorted(jobs, reverse=True)
time, waits = 0, []
for length in order:
    waits.append(time)
    time += length

chart(waits, "How long each one waits")
print("order:", order)
# Every job is part of the wait of all those behind it.
print("average wait:", sum(waits) / len(waits))`,
        'Turn the order around: use `reverse=True`.',
        'sorted(jobs) ~> sorted(jobs, reverse=True)',
        'average wait: 9.25',
      ),
    ),
    hands(
      'Is there really nothing better?',
      'With four jobs, there are only 24 orders. The program tries all of them and shows the best and the worst.',
      js(
        `const jobs = [6, 1, 4, 2] // try [5, 5, 5, 5]

function orders(left) {
  if (left.length < 2) return [left]
  return left.flatMap((job, i) =>
    orders(left.filter((_, j) => j !== i)).map((rest) => [job, ...rest]),
  )
}
// Each job counts for itself and for everyone behind it.
const total = (order) => order.reduce((s, n, i) => s + n * (4 - i), 0)
const all = orders(jobs).sort((a, b) => total(a) - total(b))

console.log('best: ', all[0].join(' '), '->', total(all[0]) / 4)
console.log('worst:', all.at(-1).join(' '), '->', total(all.at(-1)) / 4)
if (total(all[0]) === total(all.at(-1)))
  console.log('best and worst are the same')`,
        'Make all jobs equally long: `[5, 5, 5, 5]`.',
        'const jobs = [6, 1, 4, 2] ~> const jobs = [5, 5, 5, 5]',
        'best and worst are the same',
      ),
    ),
  ],
  420: [
    hands(
      'Somebody shorter comes in',
      'A is running when B arrives. Whoever has less left goes first, even if that means stopping A in the middle.',
      python(
        `a_needs = 6
b_needs = 2  # try 5
b_arrives = 3

left = {"A": a_needs, "B": b_needs}
line = []
for t in range(a_needs + b_needs):
    here = [n for n in left if left[n] and (n == "A" or t >= b_arrives)]
    # The least work left wins, also in the middle of a job.
    who = min(here, key=lambda n: left[n])
    left[who] -= 1
    line.append(who)

print(*line)`,
        'Let B need more time: `5`.',
        'b_needs = 2 ~> b_needs = 5',
        'A A A A A A B',
      ),
    ),
    hands(
      'When is it too late?',
      'B needs two ticks. At some point, A is nearly done, and stopping it makes no sense anymore.',
      lab('Find the latest moment at which B still pushes A aside.'),
    ),
  ],
  421: [
    hands(
      'A turn for everybody',
      'Three programs share a core. Each one gets a slice, and whoever isn’t done goes to the back of the line. The slice decides how soon the last one gets to say something.',
      python(
        `slice = 4  # try 1

line = [("A", 5), ("B", 5), ("C", 5)]
clock = 0
first_turn = {}
order = ""
while line:
    name, left = line.pop(0)
    if name not in first_turn:
        first_turn[name] = clock
    work = min(slice, left)
    clock += work
    order += name * work
    if left > work:
        line.append((name, left - work))

print(order)
print("C first runs at minute", first_turn["C"])`,
        'C has to wait for two slices, A’s and B’s. Set `slice` to `1`.',
        'slice = 4  ~> slice = 1',
        'C first runs at minute 2',
      ),
    ),
    hands(
      'How long is a turn?',
      'Three programs in a circle. The longer each turn, the longer the last one waits for its first.',
      lab('Choose the longest turn that still lets C start by time 6.'),
    ),
  ],
  422: [
    hands(
      'Prove that you’re quick',
      'Everyone starts at the top. Whoever uses up the whole turn moves down a level, where the turns are longer and rarer.',
      python(
        `uses = 4  # ticks it wants each time, try 1
turns = [2, 4, 8]  # length of a turn on each level

level = 0
for visit in range(4):
    turn = turns[level]
    if uses >= turn and level < 2:
        # Used it all, so it's probably a long job.
        level += 1
        print("visit", visit + 1, "- moves down to", level)
    else:
        print("visit", visit + 1, "- stays on level", level)
print("ends on level:", level)`,
        'Let it stop early, like an editor: set `uses` to `1`.',
        'uses = 4 ~> uses = 1',
        'ends on level: 0',
      ),
    ),
    hands(
      'Until it drops',
      'The task keeps computing, sometimes with a short pause. Watch the moment when it loses its place at the top.',
      lab('Stop at the first drop to the low level.'),
    ),
  ],
  423: [
    hands(
      'One for you, three for me',
      'B is three times as important as A. So it gets three slices for each one that A gets, spread out evenly.',
      python(
        `weights = {"A": 1, "B": 3}  # try 3 for A

used = {name: 0 for name in weights}
line = []
for _ in range(12):
    # Whoever has had the least for their weight is next.
    who = min(weights, key=lambda n: used[n] / weights[n])
    used[who] += 1
    line.append(who)

print(*line)
print("B gets", round(100 * used["B"] / 12), "%")`,
        'Make A as important as B: set its weight to `3`.',
        '{"A": 1, "B": 3} ~> {"A": 3, "B": 3}',
        'B gets 50 %',
      ),
    ),
    hands(
      'Hand out tickets',
      'A keeps two tickets. For every draw, all tickets have the same chance.',
      lab('Give B so many that it wins three quarters of the time.'),
    ),
  ],
  424: [
    hands(
      'Which clock matters to you?',
      'An editor should react at once. A nightly backup should be done by morning. The same schedule can be good for one and bad for the other.',
      python(
        `turns = False  # try True
backup, editor = 10, 2

if turns:
    line = ["backup", "editor"] * editor
    line += ["backup"] * (backup - editor)
else:
    line = ["backup"] * backup + ["editor"] * editor

# The first slice is what the person at the keyboard feels.
print("editor reacts after", line.index("editor"))
print("everything is done after", len(line))`,
        'Take turns: set `turns` to `True`.',
        'turns = False ~> turns = True',
        '/after 1$/',
      ),
    ),
    hands(
      'Quick, but not too nervous',
      'Short turns make everyone start early. They also mean a lot of switching.',
      lab('Let C start by time 4 with no more than three switches.'),
    ),
  ],
} as Record<number, [Page, Page]>
