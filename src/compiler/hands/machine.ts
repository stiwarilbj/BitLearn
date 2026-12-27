import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, minnow, python } from '../../run/model.ts'

export default {
  1784: [
    hands(
      'Tiles on a tree',
      'Each knot of the tree has to lie under a tile, and each tile is one word of the machine. Some cover two or three knots at once. Tap a sign, and choose which one goes there.',
      sim('treetiles', {}, 'Find the cheapest way for *all three* lines.', 'best>=3'),
    ),
    hands(
      'Ask the branches first',
      'The cheapest way for a tree is made of the cheapest ways for its branches. So this function calls itself. `both` can multiply and add in one go.',
      python(
        `def cheapest(tree):
    if isinstance(tree, str):
        return 0                         # it's in a cup already
    if isinstance(tree, int):
        return beats["set"]
    sign, left, right = tree
    ways = [beats[sign] + cheapest(left) + cheapest(right)]
    if sign == "+" and left[0] == "*":
        ways.append(beats["both"] + cheapest(left[1])
                    + cheapest(left[2]) + cheapest(right))
    return min(ways)

beats = {"set": 1, "+": 1, "*": 4, "both": 6}   # try both: 4
print(cheapest(("+", ("*", "near", 7), "far")), "beats")`,
        'Give the machine a better `both` that takes only 4 beats.',
        '"both": 6}   # try both: 4 ~> "both": 4}',
        '5 beats',
      ),
      'The program is the same. Only the price list has changed, and it finds another way on its own.',
    ),
  ],
  1785: [
    hands(
      'Nine lines, four cups',
      'Do the machine’s work for once. A value has to be in a cup before you can use it. If all four are taken, you decide which one is emptied. Each trip to the cellar costs three beats.',
      sim('cupjuggle', {}, 'Get through all nine lines with only *six* trips.', 'trips<=6'),
    ),
    hands(
      'Fewer cups on the table',
      'Below is what the compiler makes for a machine with only three cups. `[sp]` is the cellar. Two of the values are made much too early.',
      minnow(
        `let fog = 3
let wind = 4
let bright = fog + 9       // move these two down
let pause = wind - 2
let sum = fog * wind
flash(sum + wind)
dark(pause)
flash(bright)`,
        'Move `bright` and `pause` to where they’re needed: right above `dark(pause)`.',
        `let sum = fog * wind ~> let bright = fog + 9
let bright = fog + 9       // move these two down ~> let sum = fog * wind
flash(sum + wind) ~> let pause = wind - 2
let pause = wind - 2 ~> flash(sum + wind)`,
        '10 | 12',
        '@registers 3\n@passes none\n@see machine cost',
      ),
      'The same work, but nobody has to go to the cellar anymore: 12 beats and not 19.',
    ),
  ],
  1786: [
    hands(
      'Paint the names',
      'Two names with a line between them are needed at the same time, so they can’t share a cup. The dashed line is a copy: those two would love to share. Pick a color, and tap the names.',
      sim(
        'colormap',
        {},
        'Give everyone a cup without a quarrel, and make the *copy* disappear.',
        'right=1 gone=1',
      ),
    ),
    hands(
      'A map in ten lines',
      'Each name takes the first color that none of its neighbors has. Which one comes first makes a difference.',
      python(
        `near = {
    "fog":  ["sum"],
    "sum":  ["fog", "gap"],
    "gap":  ["sum", "mix"],
    "mix":  ["gap"],
}
order = ["fog", "mix", "sum", "gap"]   # try fog, sum, gap, mix

cup = {}
for name in order:
    taken = [cup[n] for n in near[name] if n in cup]
    cup[name] = min(c for c in range(9) if c not in taken)

print(cup)
print(len(set(cup.values())), "cups")`,
        'Go along the chain: fog, sum, gap, mix.',
        'order = ["fog", "mix", "sum", "gap"]   # try fog, sum, gap, mix ~> order = ["fog", "sum", "gap", "mix"]',
        '2 cups',
      ),
    ),
  ],
  1787: [
    hands(
      'Off to the cellar',
      'Five names and a few intermediate results are too much for four cups. Send somebody to the cellar for good. From then on, each use costs a trip. The program really runs, and the beats are counted.',
      sim('whogoes', {}, 'Make it fit, with at most *160* beats.', 'fits=1 beats<=160'),
    ),
    hands(
      'Who’s the cheapest?',
      'A rule of thumb: divide the trips that a name would cause by the number of neighbors it has. The smallest one goes. A use in a loop counts ten times.',
      js(
        `const names = [
  { name: 'list',   uses: 2, inLoop: 2, neighbors: 6 },
  { name: 'bright', uses: 2, inLoop: 0, neighbors: 6 },
  { name: 'i',      uses: 1, inLoop: 4, neighbors: 5 },
]
const loopCounts = 1        // try 10

for (const n of names) {
  n.price = (n.uses + n.inLoop * loopCounts) / n.neighbors
  console.log(n.name, n.price.toFixed(1))
}
names.sort((a, b) => a.price - b.price)
console.log('goes last:', names.at(-1).name)`,
        'Let a use in the loop count ten times, and see how far apart they are.',
        'const loopCounts = 1        // try 10 ~> const loopCounts = 10',
        'i 8.2',
      ),
    ),
  ],
  1788: [
    hands(
      'Walk through the bars',
      'The line moves from left to right. If a bar begins, it needs a cup. If one ends, its cup is free again. If all are taken, somebody has to go, and you make the rule. You can also change the bars themselves.',
      sim(
        'onewalk',
        {},
        'With the old bars: find the fewest cups where *nobody* has to go. Then get by with *three* and send only one away.',
        'free<=4 three<=1',
      ),
    ),
    hands(
      'One walk in Python',
      'The list is sorted by where the bars begin. `busy` holds the ones that have a cup at the moment. Nobody looks back, so it’s quick even with ten thousand names.',
      python(
        `bars = [("fog", 0, 4), ("wind", 1, 7), ("tide", 2, 9),
        ("sum", 3, 6), ("gap", 5, 9)]
cups = 3                          # try 4
busy = []

for name, start, end in bars:
    busy = [b for b in busy if b[2] > start]
    busy.append((name, start, end))
    if len(busy) > cups:
        last = max(busy, key=lambda b: b[2])
        busy.remove(last)
        print("line", start, "->", last[0], "to the cellar")
print("done with", cups, "cups")`,
        'Give the machine one more cup.',
        'cups = 3                          # try 4 ~> cups = 4',
        '/^done with 4/',
      ),
    ),
  ],
  1789: [
    hands(
      'Sort the lines',
      'If you load something, the answer comes four beats later. The machine goes on in the meantime, but whoever needs the answer has to wait. The green squares are work, and blue means it’s on its way.',
      sim('dontwait', {}, 'Get to *10* beats without breaking anything.', 'right=1 beats<=10'),
    ),
    hands(
      'Tea and toast',
      'Same idea, other kitchen. Each step begins as soon as the one before has been *started* and everything it needs is ready.',
      js(
        `const steps = {
  boil:   { needs: [], hands: 1, wait: 5 },
  tea:    { needs: ['boil'], hands: 1, wait: 0 },
  toast:  { needs: [], hands: 1, wait: 3 },
  butter: { needs: ['toast'], hands: 1, wait: 0 },
}
const order = ['boil', 'tea', 'toast', 'butter']   // toast before tea?

let now = 0
const ready = {}
for (const name of order) {
  const s = steps[name]
  const start = Math.max(now, ...s.needs.map((n) => ready[n]))
  now = start + s.hands
  ready[name] = now + s.wait
  console.log(name.padEnd(7), 'minute', start)
}
console.log('done after', now)`,
        'Put the toast in while the water is getting hot: boil, toast, butter, tea.',
        "['boil', 'tea', 'toast', 'butter']   // toast before tea? ~> ['boil', 'toast', 'butter', 'tea']",
        'done after 7',
      ),
    ),
  ],
  1790: [
    hands(
      'The pile grows',
      'Here, a function calls itself. For each call, a note goes on the pile: where to go on afterwards, and what was in the cups. Step through it, and watch the pile grow and shrink.',
      sim(
        'pileup',
        {},
        'Make the pile at least *five* calls high. Then don’t put the cups away, and go to the end.',
        'deep>=5 wrong=1',
      ),
    ),
    hands(
      'Where do they live?',
      'In C, you can ask where a variable is. Each call gets its own `mine`, a small list. The program shows how much further down it is than the first one.',
      c(
        `int *first;

void dive(int n) {
  int mine[1];                // try 20 instead of 1
  if (n == 1) first = mine;
  printf("call %d: %ld bytes down\\n", n, (long)(first - mine) * 4);
  if (n < 4) dive(n + 1);
}

int main() {
  dive(1);
  return 0;
}`,
        'Give each call a list of 20 numbers.',
        'int mine[1];                // try 20 instead of 1 ~> int mine[20];',
        'call 2: 112',
        '#include <stdio.h>',
      ),
      'If a function needs more room, its part of the pile is larger. So the pile is used up sooner.',
    ),
  ],
  1791: [
    hands(
      'Your turn, by hand',
      'This is real code for the Lantern. The red bars show where the beats go. You can write whatever you like with the machine’s words, as long as the lamp does exactly the same.',
      sim('beatit', {}, 'Be quicker than our compiler: at most *50* beats.', 'right=1 beats<=50'),
    ),
    hands(
      'Through a small window',
      'Many compilers finish by looking at the code through a tiny window that shows two lines at a time. If they see a pattern they know, they replace it.',
      python(
        `code = ["store [a], r0", "load r0, [a]", "add r0, r0, 0",
        "jump done", "done:", "flash r0"]

def useless(line, after):
    if line.startswith("jump") and after == line[5:] + ":":
        return True
    return False       # try line.endswith(", 0")

window = zip(code, code[1:] + [""])
short = [line for line, after in window if not useless(line, after)]
print("\\n".join(short))
print(len(code), "->", len(short), "lines")`,
        'Adding 0 does nothing. Let the window see that, too.',
        'return False       # try line.endswith(", 0") ~> return line.endswith(", 0")',
        '6 -> 4 lines',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
