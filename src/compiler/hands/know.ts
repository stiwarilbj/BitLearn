import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python } from '../../run/model.ts'

export default {
  1763: [
    hands(
      'Read it backwards',
      'For each line, we’d like to know whose value is still needed afterwards. That’s easiest from the end. Step from the bottom up: a dot appears where a value is read, and it stays until the line that made it.',
      sim(
        'stillneeded',
        {},
        'Write a program with at least *four* names that never needs more than *two* values at once, and makes none for nobody.',
        'names>=4 width<=2 dead=0',
      ),
    ),
    hands(
      'Four lines are enough',
      'Each line says which name it writes and which ones it reads. Going backwards, the written name is taken off the list, and the ones that are read go on it.',
      python(
        `lines = [("fog", []), ("gap", []), ("spare", ["fog"]),
         ("light", ["fog", "gap"]),
         ("out", ["light"])]            # try ["light", "spare"]

needed = {"out"}
for written, read in reversed(lines):
    if written not in needed:
        print(written, "is for nobody")
    needed.discard(written)
    needed.update(read)
    print("before", written + ":", sorted(needed))`,
        'Let the last line read `spare` as well. Who is for nobody now?',
        '("out", ["light"])]            # try ["light", "spare"] ~> ("out", ["light", "spare"])]',
        "before light: ['fog', 'gap', 'spare']",
      ),
    ),
  ],
  1764: [
    hands(
      'Where does it come from?',
      'The lamp shines with the value of light. But which line has written it? Tap a line, and arrows show you every place its values may come from.',
      sim(
        'whicharrives',
        {},
        'Write a program with a line whose value may come from at least *three* different places.',
        'from>=3',
      ),
    ),
    hands(
      'May isn’t must',
      'The compiler looks at the roads and says: the light may come from place A, B or C. So we let it run ten times and write down what really happens. C never shows up.',
      python(
        `def night(fog):
    light, place = 1, "A"
    if fog > 2:
        light, place = 5, "B"
    if fog > 20:                    # try 6
        light, place = 9, "C"
    return place

seen = set()
for fog in range(10):
    seen.add(night(fog))
print("The compiler says: A, B or C")
print("We have seen:", sorted(seen))`,
        'There’s never that much fog. Lower the limit to 6, and C shows up.',
        'if fog > 20:                    # try 6 ~> if fog > 6:',
        "['A', 'B', 'C']",
      ),
      'The compiler was right to warn about C. It’s about what *can* happen, on any day, and not about what has happened so far.',
    ),
  ],
  1765: [
    hands(
      'Ask around until it’s calm',
      'Every block needs what it reads itself, plus what the blocks below it need. So each visit is based on the answers of others, and those can still change. Tap the blocks in an order that you like.',
      sim(
        'roundandround',
        {},
        'Get to the point where nothing changes anymore, with at most *ten* visits.',
        'calm=1 visits<=10',
      ),
    ),
    hands(
      'The order makes the difference',
      'Five blocks in a row. Each one needs what the next one needs, and only the last one knows something. How many rounds does it take until the news has reached the first?',
      python(
        `below = {"B1": "B2", "B2": "B3", "B3": "B4", "B4": "B5"}
needed = {"B1": 0, "B2": 0, "B3": 0, "B4": 0, "B5": 1}
order = ["B1", "B2", "B3", "B4"]      # try .reverse() below

rounds, moved = 0, True
while moved:
    moved = False
    rounds += 1
    for block in order:
        news = needed[below[block]]
        if news != needed[block]:
            needed[block] = news
            moved = True
print("calm after", rounds, "rounds")`,
        'Add the line `order.reverse()` behind the list, so that we start at the bottom.',
        'order = ["B1", "B2", "B3", "B4"]      # try .reverse() below ~> order = ["B1", "B2", "B3", "B4"]; order.reverse()',
        'calm after 2 rounds',
      ),
      'The second round only finds out that nothing has changed. The result is always the same. Only the way there gets shorter.',
    ),
  ],
  1766: [
    hands(
      'May it be used again?',
      'Two roads lead to B3, and B3 needs fog * 2. If the result is there already, it could save the work. Decide what the other blocks do. The table shows what would arrive on each road.',
      sim(
        'everyroad',
        {},
        'Find a case where the result arrives on *some* road, but not on every one. Then make it safe *without* calculating in B0.',
        'risky=1 sure=1',
      ),
    ),
    hands(
      'Every, not some',
      'Each road brings along a list of results. The question is only which word stands in the middle: `every` or `some`. One of them is right, and the other one would be a bug.',
      js(
        `const roads = [
  ['fog * 2', 'gap + 1'],
  ['gap + 1'],               // try adding 'fog * 2'
]
const ready = (value) => roads.every((road) => road.includes(value))

for (const value of ['fog * 2', 'gap + 1']) {
  console.log(value, '→', ready(value) ? 'use it again' : 'calculate it')
}`,
        "Let the second road calculate `'fog * 2'` as well.",
        "['gap + 1'],               // try adding 'fog * 2' ~> ['gap + 1', 'fog * 2'],",
        'fog * 2 → use it again',
      ),
    ),
  ],
  1767: [
    hands(
      'Only plus, minus and zero',
      'Forget all numbers. We only know whether fog and gap are above zero, below, or exactly zero. That’s enough to say something about the result, sometimes a lot.',
      sim(
        'maybesign',
        {},
        'Find a value where it says “anything”, although it always comes out *the same*. Then one where it’s *sure* of something, although it knows nothing about fog.',
        'vague=1 sharp=1',
      ),
    ),
    hands(
      'From here to there',
      'Instead of a sign, you can also keep the smallest and the largest possible number. For a multiplication, it’s tempting to just multiply the ends. We check that against all real results.',
      python(
        `def times(a, b):
    ends = [x * y for x in a for y in b]
    return (a[0] * b[0], a[1] * b[1])      # try min(ends), max(ends)

fog, gap = (-3, 2), (4, 5)
low, high = times(fog, gap)

real = [x * y for x in range(-3, 3) for y in range(4, 6)]
print("promised:", low, "to", high)
print("real:    ", min(real), "to", max(real))
print("a lie!" if min(real) < low else "true")`,
        'Look at all four corners: `(min(ends), max(ends))`.',
        'return (a[0] * b[0], a[1] * b[1])      # try min(ends), max(ends) ~> return (min(ends), max(ends))',
        'promised: -15 to 10',
      ),
      'Too wide is allowed, too narrow isn’t. If somebody relied on “never below −12”, a −15 would crash the program one day.',
    ),
  ],
  1768: [
    hands(
      'Who points where?',
      'The three pointers p, q and r each stand for a box. The careful program looks into the boxes every time. The hasty one has calculated in advance, and trusts that all three are different.',
      sim(
        'samebox',
        {},
        'Let two pointers share a box so that the hasty program is *wrong*. Then find two that share one, and it’s *right* by luck.',
        'wrong=1 luck=1',
      ),
    ),
    hands(
      'Adding twice',
      'Adding a step twice, or adding two steps at once: that’s the same, isn’t it? Here, both functions get the same address twice. Look at what comes out.',
      c(
        `#include <stdio.h>

void twice(int *light, int *step) {
  *light += *step;
  *light += *step;
}
void at_once(int *light, int *step) {
  *light += 2 * *step;
}
int main() {
  int a = 5, b = 5, step = 5;
  twice(&a, &a);                 // try &step as the second one
  at_once(&b, &b);
  printf("%d and %d\\n", a, b);
  return 0;
}`,
        'Give `twice` the address of `step` as its second value.',
        'twice(&a, &a);                 // try &step as the second one ~> twice(&a, &step);',
        '15 and 15',
      ),
      'A C compiler may not turn the first function into the second, although it would be faster. It can’t be sure that nobody calls it with the same address twice.',
    ),
  ],
  1769: [
    hands(
      'Collect warnings',
      'This program is fine, and that’s your problem. Ruin it: dead values, questions with only one answer, loops that never end. It still has to run without an error.',
      sim(
        'sevenwarnings',
        {},
        'Write one program that gets at least *four* different kinds of warnings.',
        'kinds>=4',
      ),
    ),
    hands(
      'Your own warning machine',
      'Simple checkers look for patterns in the text. Each rule here has a pattern and a hint. The second line of the test is suspicious as well, but there’s no rule for it yet.',
      js(
        `const rules = [
  [/if \\((\\w+) = /, 'Did you mean == ?'],
  // try adding: [/\\b(\\w+) == \\1\\b/, 'This is always true'],
]
const program = \`if (fog = 3) flash(1)
if (gap == gap) flash(2)
if (fog == gap) flash(3)\`

program.split('\\n').forEach((line, i) => {
  for (const [pattern, hint] of rules) {
    if (pattern.test(line)) console.log('Line ' + (i + 1) + ':', hint)
  }
})`,
        'Add the second rule. The `\\1` in it means: the same word again.',
        "// try adding: [/\\b(\\w+) == \\1\\b/, 'This is always true'], ~> [/\\b(\\w+) == \\1\\b/, 'This is always true'],",
        'Line 2: This is always true',
      ),
      'With patterns, you’ll catch slips. For a sentence such as “this value is never read”, you need the map, and that’s what this unit was about.',
    ),
  ],
} as Record<number, [Page, Page]>
