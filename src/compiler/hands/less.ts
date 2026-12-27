import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, minnow, python } from '../../run/model.ts'

export default {
  1770: [
    hands(
      'Do the math before the lamp does',
      'Below the program is its draft. A yellow line has only known numbers in it, so it can be calculated right now. Tap it, and see which other lines turn yellow because of that.',
      sim('foldnow', {}, 'Go on until *nothing* is left for the lamp to calculate.', 'left=0 all>=5'),
    ),
    hands(
      'Fold a tree',
      'A tree is folded from the bottom up. If both sides are numbers, the result takes their place. If one side is a name, the node has to stay.',
      python(
        `def fold(tree):
    if not isinstance(tree, tuple):
        return tree
    left, sign, right = fold(tree[0]), tree[1], fold(tree[2])
    if isinstance(left, int) and isinstance(right, int):
        return left * right if sign == "*" else left + right
    return (left, sign, right)

minutes = ((24, "*", 60), "+", "fog")   # try 30 instead of "fog"
print(fold(minutes))`,
        'Put the number 30 in place of `"fog"`. Now the whole tree fits into one number.',
        '"+", "fog")   # try 30 instead of "fog" ~> "+", 30)',
        '1470',
      ),
    ),
  ],
  1771: [
    hands(
      'Pull out one line',
      'Arrows lead from each value to those who read it. At the ends are the lines that do something you can see. Switch one of them off, and whoever has lost their last reader turns pale.',
      sim(
        'dominofall',
        {},
        'Change the program so that switching off *one* line makes at least *five* others fall.',
        'off=1 fell>=5',
      ),
    ),
    hands(
      'Shake the tree',
      'A website uses one small menu from a large library. The builder starts at the page and keeps everything that it can reach. The rest is never sent to your phone.',
      js(
        `const needs = {
  page: ['menu'],                     // try adding 'chart'
  menu: ['icon'], chart: ['axis', 'colors'], axis: ['font'],
  icon: [], colors: [], font: [],
}
const kept = new Set()
const keep = (part) => {
  if (kept.has(part)) return
  kept.add(part)
  needs[part].forEach(keep)
}
keep('page')
console.log('sent:', [...kept].join(', '))
const rest = Object.keys(needs).filter((part) => !kept.has(part))
console.log('left out:', rest.join(', '))`,
        "Let the page use `'chart'` as well. One word more, and look at what comes along.",
        "page: ['menu'],                     // try adding 'chart' ~> page: ['menu', 'chart'],",
        'chart, axis, font, colors',
      ),
    ),
  ],
  1772: [
    hands(
      'Every value gets a number',
      'Each sum goes into a table and gets a number. If the same sum turns up again, it’s there already. Step through it, and pay attention to the names: some lines look the same and aren’t.',
      sim(
        'numbertwice',
        {},
        'Write a program where at least *three* lines can be saved, and one that *looks* the same can’t.',
        'saved>=3 fake>=1',
      ),
    ),
    hands(
      'Two orders, one sum',
      'The table finds a sum only if it’s written in exactly the same way. For a plus, the order doesn’t matter. So we sort the two names before we look.',
      python(
        `lines = [("far", "fog", "+", "gap"),
         ("near", "gap", "+", "fog"),
         ("wide", "far", "+", "gap")]
seen = {}
for name, a, sign, b in lines:
    key = (a, sign, b)          # try (min(a, b), sign, max(a, b))
    if key in seen:
        print(name, "is the same as", seen[key])
    else:
        seen[key] = name
        print(name, "has to be calculated")`,
        'Sort the two names with `min` and `max`, so both orders get the same key.',
        'key = (a, sign, b)          # try (min(a, b), sign, max(a, b)) ~> key = (min(a, b), sign, max(a, b))',
        'near is the same as far',
      ),
    ),
  ],
  1773: [
    hands(
      'What can wait outside?',
      'Each line in the loop runs once per round. Some of them give the same result every time. Tap a line to carry it out, and compare the beats and the light.',
      sim(
        'carryout',
        {},
        'Save at least *half* of the beats without changing the light. Then find rounds and a gap where the same move *breaks* the program.',
        'saved=1 trap=1',
      ),
    ),
    hands(
      'Counting letters again and again',
      'In C, a text doesn’t know how long it is. Somebody has to walk along until the end. If the loop asks for the length in every round, that walk happens every time.',
      c(
        `int main() {
  char *log = "fog at seven, clear at nine";
  int spaces = 0;
  int end = length(log);
  for (int i = 0; i < length(log); i++) {   // try i < end
    if (log[i] == ' ') spaces++;
  }
  printf("%d spaces\\n", spaces);
  printf("%d letters looked at\\n", looks);
  return 0;
}`,
        'The length is already there, in `end`. Use it in the loop.',
        'i < length(log); i++) {   // try i < end ~> i < end; i++) {',
        '27 letters looked at',
        '#include <stdio.h>\nint looks = 0;\nint length(char *text) {\n  int n = 0;\n  while (text[n]) { n++; looks++; }\n  return n;\n}',
      ),
      'With 27 letters, it’s 28 walks instead of one. With 10 million letters, it’s a coffee break.',
    ),
  ],
  1774: [
    hands(
      'Four beats or fewer',
      'A multiplication takes four beats, a shift or a sum only one. Build a detour that’s shorter than the straight way. The number at each step shows where you are.',
      sim('cheapsteps', {}, 'Beat the multiplication for *four* different numbers.', 'won>=4'),
    ),
    hands(
      'Careful below zero',
      'A shift to the right halves a number. Or does it? This program puts both side by side, from −4 to 4. Look at the odd numbers below zero.',
      c(
        `#include <stdio.h>

int main() {
  printf("  x   x / 2   shift\\n");
  for (int x = -4; x <= 4; x++) {
    int half = x >> 1;            // try (x + (x < 0)) >> 1
    printf("%3d %6d %7d", x, x / 2, half);
    printf(x / 2 == half ? "\\n" : "   different!\\n");
  }
  return 0;
}`,
        'If x is below zero, add 1 before the shift: `(x + (x < 0)) >> 1`. That’s what real compilers do, too.',
        'int half = x >> 1;            // try (x + (x < 0)) >> 1 ~> int half = (x + (x < 0)) >> 1;',
        '-3     -1      -1\n',
      ),
    ),
  ],
  1775: [
    hands(
      'Who gets a guest?',
      'The function beam is called from four places. If it moves in somewhere, the trip is saved, but its steps need room there. The marks show how much time and room there is.',
      sim(
        'housecall',
        {},
        'Get below *300* beats and stay within *35* words. Somebody else uses beam as well, so it never disappears.',
        'cycles<=300 words<=35',
      ),
    ),
    hands(
      'What a visit costs',
      'Ten rounds, and in each one a tiny question for the function far. Below the light, you can see how many beats the machine needed for it all.',
      minnow(
        `fn far(fog) {
  return fog * 3 + 1
}

let left = 10
while left > 0 {
  flash(far(left))      // try left * 3 + 1
  left = left - 1
}`,
        'Let the calculation move in: write `left * 3 + 1` instead of the call.',
        'flash(far(left))      // try left * 3 + 1 ~> flash(left * 3 + 1)',
        '125',
        '@passes none\n@see cost',
      ),
    ),
  ],
  1776: [
    hands(
      'Five desks, five visits',
      'Calculate, share, throw away, carry out, make cheaper: each desk can only improve what it sees. And what it sees depends on who’s been there before.',
      sim(
        'cleaningorder',
        {},
        'Get the function down to *73* beats, with at most five visits.',
        'cycles<=73',
      ),
    ),
    hands(
      'Clean up, then calculate?',
      'Two desks work on a list of lines. `drop` throws away what nobody reads. `fold` puts numbers in place of names. At the moment, `drop` comes first, and there’s hardly anything to do for it.',
      python(
        `program = ["hours = 24",
           "night = hours * 60",
           "spare = night + 1",
           "flash(night)"]

for clean in [drop, fold]:          # try [fold, drop]
    program = clean(program)
    print("; ".join(program))`,
        'Swap the two desks, and compare the last line.',
        'for clean in [drop, fold]:          # try [fold, drop] ~> for clean in [fold, drop]:',
        '/\\nflash\\(1440\\)/',
        `def words(line):
    return line.replace("(", " ").replace(")", " ").split()
def fold(lines):
    known, out = {}, []
    for line in lines:
        name, sign, value = line.partition(" = ")
        text = value or name
        for word in words(text):
            if word in known:
                text = text.replace(word, known[word])
        if sign:
            if not any(w.isalpha() for w in words(text)):
                text = str(eval(text))
                known[name] = text
            text = name + " = " + text
        out.append(text)
    return out
def drop(lines):
    kept = []
    for line in reversed(lines):
        name, sign, value = line.partition(" = ")
        if not sign or any(name in words(k)[1:] for k in kept):
            kept.insert(0, line)
    return kept`,
      ),
    ),
  ],
  1777: [
    hands(
      'Prove Odo wrong',
      'Odo has seven ideas for making programs faster. An idea is only allowed if it never changes a result, for no number at all. So one pair of numbers is enough to sink it.',
      sim(
        'odosideas',
        {},
        'Four of the seven ideas are wrong. Find numbers that *prove* it, for each of them.',
        'bad>=4',
      ),
      'The robot is quick, but it only knows small numbers. For one idea, you had to think of the edge of the world.',
    ),
    hands(
      'May we change the order?',
      'With whole numbers, it doesn’t matter which two you add first. With decimals, each step is rounded. So we add the same five numbers once from the front and once from the back.',
      js(
        `const numbers = [1e16, 1, 1, 1, 1]      // try 16 instead of 1e16

const add = (list) => list.reduce((sum, n) => sum + n, 0)
const front = add(numbers)
const back = add([...numbers].reverse())

console.log('from the front:', front)
console.log('from the back: ', back)
console.log(front === back ? 'allowed' : 'not allowed')`,
        'Make the first number small: 16 in place of 1e16.',
        'const numbers = [1e16, 1, 1, 1, 1]      // try 16 instead of 1e16 ~> const numbers = [16, 1, 1, 1, 1]',
        '/\\nallowed/',
      ),
      'Here, it depends on the numbers. A compiler doesn’t know them, so it leaves the order alone.',
    ),
  ],
} as Record<number, [Page, Page]>
