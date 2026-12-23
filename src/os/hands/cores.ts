import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  425: [
    hands(
      'Two cooks or one busy cook?',
      'One core that jumps between two jobs doesn’t get them done sooner. Two cores do.',
      python(
        `cores = 1  # try 2
left = {"A": 4, "B": 4}

rows = [[] for _ in range(cores)]
tick = 0
while any(left.values()):
    ready = [n for n in left if left[n]]
    for c in range(cores):
        # With one core, the two jobs take turns.
        who = ready[(tick + c) % len(ready)]
        left[who] = max(0, left[who] - 1)
        rows[c].append(who)
    tick += 1

grid(rows, "One row for each core")
print("done after", tick)`,
        'Use `2` cores.',
        'cores = 1 ~> cores = 2',
        'done after 4',
      ),
    ),
    hands(
      'Start together, finish together',
      'Two jobs, four ticks each. Look at what each core is doing in the meantime.',
      lab('Get both jobs done by time 4.'),
    ),
  ],
  426: [
    hands(
      'Sharing has a limit',
      'Three quarters of the work can be split up. The rest has to be done by one core, however many you buy.',
      python(
        `alone = 0.25  # the part that can't be split, try 0.05

speed = {}
for cores in [1, 2, 4, 8, 16, 32]:
    # The lonely part takes the same time every time.
    time = alone + (1 - alone) / cores
    speed[cores] = round(1 / time, 1)

chart(speed, "How many times faster")
print("with 32 cores:", speed[32])
print("never more than:", round(1 / alone))`,
        'Shrink the lonely part to `0.05`.',
        'alone = 0.25 ~> alone = 0.05',
        'with 32 cores: 12.5',
      ),
    ),
    hands(
      'Three more helpers',
      'Part of the job runs alone, and the rest is shared. Add cores and watch which bar gets shorter.',
      lab('Add as few cores as possible to finish in seven ticks.'),
    ),
  ],
  427: [
    hands(
      'Your desk is still warm',
      'All your papers lie on your old desk. Another one is free, but you’d have to fetch everything again.',
      python(
        `line_at_home = 3  # wait for your old core, try 9
fetch = 5  # get all your data to the new one

stay = line_at_home
move = fetch
# Moving is only worth it if the line is long enough.
print("stay:", stay, " move:", move)
print("better:", "stay" if stay <= move else "move")`,
        'Make the line at the old desk longer: `9`.',
        'line_at_home = 3 ~> line_at_home = 9',
        'better: move',
      ),
    ),
    hands(
      'Near or far',
      'Three places to go on. Each has its own wait and its own way to get the data.',
      lab('Find the place where the work starts earliest.'),
    ),
  ],
  428: [
    hands(
      'Eight here, none there',
      'One core has a long line, and the other one is bored. Move jobs until both are done at the same time.',
      python(
        `move = 0  # try 4
lines = {"core 0": 8, "core 1": 0}

lines["core 0"] -= move
lines["core 1"] += move
chart(lines, "Jobs in each line")

# It's only over when the longer line is empty.
print("done after", max(lines.values()))`,
        'Move `4` of them.',
        'move = 0 ~> move = 4',
        'done after 4',
      ),
    ),
    hands(
      'Find the balance',
      'Every job takes one tick. Moving too few or too many leaves one core waiting for the other.',
      lab('Move jobs until both lines are done as early as possible.'),
    ),
  ],
  429: [
    hands(
      'Memory on the other side of the house',
      'Each processor has memory of its own. It can read from the other one as well, but that’s a longer walk.',
      python(
        `remote = 40  # percent of the reads that go far, try 0
near, far = 80, 140  # nanoseconds

# Mix the two by how often they happen.
average = (remote * far + (100 - remote) * near) / 100
print("average:", round(average), "ns")

chart({str(r) + " %": (r * far + (100 - r) * near) / 100
       for r in range(0, 101, 20)}, "Average for each share")`,
        'Keep everything close: set `remote` to `0`.',
        'remote = 40 ~> remote = 0',
        'average: 80',
      ),
    ),
    hands(
      'How many can you afford?',
      'Ten reads, one after another, and a limit of 980 nanoseconds. Far ones cost more.',
      lab('Allow as many far reads as the limit takes.'),
    ),
  ],
  430: [
    hands(
      'The next deadline goes first',
      'Three jobs, three deadlines. Don’t ask how long they take. Ask which one has to be ready soonest.',
      python(
        `jobs = [("report", 2, 9), ("video", 3, 4), ("mail", 1, 6)]
# (name, how long it takes, when it has to be ready)

late, time = 0, 0
for name, takes, due in sorted(jobs, key=lambda j: j[2]):
    # j[2] is the deadline, j[1] the length.
    time += takes
    late += time > due
    print(name, "done at", time, "due at", due,
          "- too late" if time > due else "")
print("too late:", late)`,
        'Sort by length instead: use `j[1]`.',
        'key=lambda j: j[2] ~> key=lambda j: j[1]',
        'too late: 1',
      ),
    ),
    hands(
      'Just in time',
      'The same rule with four jobs. Nobody new arrives, so sorting once is enough.',
      js(
        `const jobs = [
  { name: 'A', takes: 2, due: 8 },
  { name: 'B', takes: 1, due: 4 },
  { name: 'C', takes: 3, due: 10 },
  { name: 'D', takes: 2, due: 12 }, // try 3
]
jobs.sort((a, b) => a.due - b.due) // the earliest deadline first

let time = 0
for (const job of jobs) {
  time += job.takes
  const spare = job.due - time
  console.log(job.name, 'done at', time, 'with', spare, 'to spare')
}
console.log(jobs.map((job) => job.name).join(' '))`,
        'Give D less time: `due: 3`.',
        "{ name: 'D', takes: 2, due: 12 } ~> { name: 'D', takes: 2, due: 3 }",
        'D B A C',
      ),
    ),
  ],
  431: [
    hands(
      'Say no in time',
      'Each job says how much of the core it needs. As long as the sum stays below 100%, everyone can be served.',
      python(
        `jobs = [(2, 5), (3, 10)]  # needs 2 out of every 5 ms, and so on

load = 0
for needs, every in jobs:
    share = 100 * needs / every
    if load + share > 100:
        # Better a clear no than three late jobs
        print("sorry, no room for", (needs, every))
        continue
    load += share
    print("welcome", (needs, every), "with", round(share), "%")
print("load:", round(load), "%")`,
        'A third job wants in: add `(3, 10)`.',
        '[(2, 5), (3, 10)] ~> [(2, 5), (3, 10), (3, 10)]',
        'load: 100 %',
      ),
    ),
    hands(
      'The last free share',
      'The core is busy 60% of the time. The new job asks for some milliseconds out of every ten.',
      lab('Let in the largest job that still fits.'),
    ),
  ],
  432: [
    hands(
      'Three plus three doesn’t fit into four',
      'Two jobs, three ticks each, both due at four. Good planning doesn’t help on one core. Do the math first.',
      python(
        `cores = 1  # try 2
jobs = [3, 3]
due = 4

work = sum(jobs)
time = cores * due  # all the ticks you have until then
print("work:", work, " time you have:", time)

# No order can create more time than there is.
fits = work <= time and max(jobs) <= due
print("possible" if fits else "impossible, whatever the order")`,
        'Use `2` cores.',
        'cores = 1 ~> cores = 2',
        '/^possible/',
      ),
    ),
    hands(
      'Split them right away',
      'Two cores, but it still depends on how you use them. Three plans to choose from.',
      lab('Get both jobs done by time 4.'),
    ),
  ],
} as Record<number, [Page, Page]>
