import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  617: [
    hands(
      'Five people on an assembly line',
      'Each instruction goes through five stations. While one is at the second station, the next one can already start at the first.',
      python(
        `count = 2  # try 5
stations = ["F", "D", "X", "M", "W"]

rows = []
for n in range(count):
    # Each one starts one tick after the last.
    rows.append(["."] * n + stations + ["."] * (count - 1 - n))

grid(rows, "One row for each instruction, one column for each tick")
print("one after another:", count * 5)
print("done after", count + 4)`,
        'Send `5` instructions.',
        'count = 2 ~> count = 5',
        'done after 9',
      ),
    ),
    hands(
      'The first result',
      'Counting starts at zero. The last station of the line writes the result back.',
      lab('Find the first tick in which something is written back.'),
    ),
  ],
  618: [
    hands(
      'A slow start, then one per tick',
      'At the beginning, the line is still empty, and nothing comes out. After that, another instruction is done in every tick.',
      python(
        `count = 5  # try 50
stations = 5

alone = count * stations
together = stations + count - 1
print("one at a time:", alone)
print("on the line:  ", together)
# The longer it runs, the less the start matters.
print("faster:", round(alone / together, 1), "times")`,
        'Send `50` of them.',
        'count = 5 ~> count = 50',
        '4.6 times',
      ),
    ),
    hands(
      'Done in thirteen',
      'The first four ticks fill the line. After that, one gets finished in each tick.',
      lab('Find out how many instructions are done after 13 ticks.'),
    ),
  ],
  619: [
    hands(
      'The slowest station sets the pace',
      'All stations pass things on at the same moment. If one of them needs longer, everybody else waits for it.',
      python(
        `stations = [2, 5, 3]  # ns, try [2, 2.5, 2.5, 3]
tick = max(stations)

rows = []
for ns in stations:
    work = int(ns * 2)
    rows.append(["green"] * work
                + ["orange"] * (int(tick * 2) - work))

grid(rows, "Green is work, orange is waiting")
print("tick:", tick, "ns")
# The total work is the same, only cut in another way.
print("one instruction:", len(stations) * tick, "ns")`,
        'Split the slow one in two: `[2, 2.5, 2.5, 3]`.',
        'stations = [2, 5, 3] ~> stations = [2, 2.5, 2.5, 3]',
        'tick: 3 ns',
      ),
    ),
    hands(
      'A better cut',
      'There are ten nanoseconds of work, and three ways to split them up.',
      lab('Find the split that allows a tick of 4.5 ns.'),
    ),
  ],
  620: [
    hands(
      'Two hands, one door',
      'One instruction wants to read its data while another one is being fetched. If memory has only one door, somebody has to wait.',
      python(
        `doors = 1  # try 2
program = ["load", "add", "add", "add"]

tick, waits, fetched_at = 0, 0, []
data_at = set()
for name in program:
    while doors == 1 and tick in data_at:
        tick += 1  # the door is taken by a load
        waits += 1
    fetched_at.append(tick)
    if name == "load":
        data_at.add(tick + 3)  # it reads three ticks later
    tick += 1

print("fetched at:", fetched_at, "waited:", waits)
print("done after", fetched_at[-1] + 5)`,
        'Build a second door: `doors = 2`.',
        'doors = 1 ~> doors = 2',
        'done after 8',
      ),
    ),
    hands(
      'Enough for both',
      'In one tick, there are two requests for memory: an instruction and a number.',
      lab('Build as few doors as needed so that nobody has to wait.'),
    ),
  ],
  621: [
    hands(
      'Not finished yet',
      'The second instruction needs the result of the first one. But that’s only written back at the very end, so it has to wait.',
      python(
        `writes = "R3"  # the first instruction
needs = "R3"  # the second one, try "R7"

waits = 2 if needs == writes else 0  # until it's written back
first = ["F", "D", "X", "M", "W"]
second = [".", "F"] + ["wait"] * waits + ["D", "X", "M", "W"]

width = max(len(first), len(second))
rows = [row + ["."] * (width - len(row)) for row in (first, second)]
grid(rows, "One row for each instruction")
# Different registers have nothing to do with each other.
print("waits:", waits)`,
        'Let it use another register: `"R7"`.',
        'needs = "R3" ~> needs = "R7"',
        'waits: 0',
      ),
    ),
    hands(
      'When can it finally read?',
      'SUB waits at the second station until the value is written. In the same tick, it may already read it.',
      lab('Find the tick in which SUB reads its registers.'),
    ),
  ],
  622: [
    hands(
      'Hand it over directly',
      'The result is there right after the calculation. Why wait until it’s been written down? A shortcut hands it to the next one.',
      python(
        `shortcut = True  # try False
result_ready = 3  # the tick after the calculation
written = 5  # after the last station

# Without waiting, the second one calculates at tick 3.
start = max(3, result_ready if shortcut else written)
lost = start - 3

print("second one starts at", start)
print("lost ticks:", lost)
print("for a million such pairs:", lost * 1_000_000)`,
        'Turn off the shortcut: set `shortcut` to `False`.',
        'shortcut = True ~> shortcut = False',
        'second one starts at 5',
      ),
    ),
    hands(
      'Right at tick three',
      'SUB wants to calculate at tick 3, and the ADD before it has just finished.',
      lab('Find the way that lets SUB start at tick 3.'),
    ),
  ],
  623: [
    hands(
      'Memory takes one tick longer',
      'With an addition, the shortcut is enough. A load only has its value one tick later, so even with the shortcut, one tick stays empty.',
      python(
        `first = "load"  # try "add"

# When does the value exist?
ready_after = {"add": 3, "load": 4}[first]
wanted_at = 3  # the next instruction would like it now

empty = max(0, ready_after - wanted_at)
row1 = ["F", "D", "X", "M", "W"] + ["."] * empty
row2 = ["F", "D"] + ["wait"] * empty + ["X", "M", "W"]
grid([row1 + ["."], ["."] + row2], first + " and the next one")

# Nobody can hand over a value before it exists.
print("empty ticks:", empty)`,
        'Take an addition instead: `"add"`.',
        'first = "load" ~> first = "add"',
        'empty ticks: 0',
      ),
    ),
    hands(
      'The moment of waiting',
      'The load is at memory, and SUB is standing still. This only happens in one single tick.',
      lab('Find that tick.'),
    ),
  ],
  624: [
    hands(
      'Fill the gap',
      'After a load, one tick stays empty, unless there’s an instruction that doesn’t need the value. A good compiler looks for one.',
      python(
        `program = ["load a", "use a", "count"]
# Try ["load a", "count", "use a"]

ticks = 0
for n, line in enumerate(program):
    ticks += 1
    before = program[n - 1] if n else ""
    if line.startswith("use") and before == "load " + line[-1]:
        ticks += 1  # one empty tick, the value isn't there yet
        print("  (empty)")
    print(line)

# The result is the same, whatever the order.
print("ticks:", ticks)`,
        'Move the `count` line: put it right after the load.',
        '["load a", "use a", "count"] ~> ["load a", "count", "use a"]',
        'ticks: 3',
      ),
    ),
    hands(
      'Let the program find it',
      'The program tries every order that gives the same result, and counts the empty ticks in each one.',
      js(
        `const needs = { load: [], use: ['a'], count: [] } // try ['a'] for count
const orders = [
  ['load', 'use', 'count'],
  ['load', 'count', 'use'],
  ['count', 'load', 'use'],
]
let best = 9
for (const order of orders) {
  const early = order.indexOf('load') > order.indexOf('count')
  if (early && needs.count.includes('a')) continue // wrong result
  const next = order[order.indexOf('load') + 1]
  const empty = needs[next].includes('a') ? 1 : 0
  best = Math.min(best, empty)
  console.log(order.join(', '), '->', empty)
}
console.log('best:', best, best === 1 ? 'empty tick' : 'empty ticks')`,
        "Let `count` use `a` as well: `count: ['a']`.",
        "count: [] ~> count: ['a']",
        'best: 1 empty tick',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
