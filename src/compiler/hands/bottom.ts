import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, minnow, python } from '../../run/model.ts'

export default {
  1732: [
    hands(
      'Build a tree by hand',
      'You’re the parser. There are two moves: take the next word, or fold what’s on top of the pile into something bigger. A fold is only offered if it fits, but not every fold that fits is wise.',
      sim(
        'waitdecide',
        {},
        'Get into a *dead end* once on purpose. Then step back and turn the whole sentence into a single sum.',
        'done=1 traps>=1 long>=5',
      ),
    ),
    hands(
      'Too eager',
      'This program folds whenever it can. It works for many sentences, and it fails for `2 + 3 * 4`, because it turns `2 + 3` into a sum too early.',
      python(
        `def fold(coming):
    for name, way in rules:
        size = len(way.split())
        wait = False     # try name == "sum" and coming == "*"
        if not wait and pile[-size:] == way.split():
            pile[-size:] = [name]
            print("  fold  ", " ".join(pile))
            return True
    return False

pile = []
for word in "number + number * number end".split():
    while fold(word):
        pass
    pile.append(word)
    print("take    ", " ".join(pile))
print("One sum?", pile == ["sum", "end"])`,
        'Let it wait: don’t make a sum if a times is coming. Replace `False` with the condition in the comment.',
        'wait = False     # try name == "sum" and coming == "*" ~> wait = name == "sum" and coming == "*"',
        'One sum? True',
        `rules = [("part", "part * number"), ("part", "number"),
         ("sum", "sum + part"), ("sum", "part")]
`,
      ),
      'One look at the next word is enough to decide. The question is only how a program can know for *every* grammar when to wait. That’s what the next lessons are about.',
    ),
  ],
  1733: [
    hands(
      'Move the dot',
      'Each line is a rule with a dot in it. The dot says how much of it has been seen. Choose what comes next, and see which rules survive.',
      sim(
        'dotmoves',
        {},
        'Visit all *eight* different situations. In two of them, one rule is complete while another could still go on.',
        'places>=8 mixed=1',
      ),
    ),
    hands(
      'What could it be?',
      'The same bookkeeping in Python. `over` keeps the rules that expect this word and moves their dot. `grow` adds the rules that could begin at the new place.',
      python(
        `rules = {"sum": ["sum + part", "part"],
         "part": ["number", "( sum )"]}

def over(places, word):
    moved = [(name, way, dot + 1) for name, way, dot in places
             if way.split()[dot:dot + 1] == [word]]
    return grow(moved)

places = grow([("text", "sum", 0)])
for word in ["sum"]:              # try ["sum", "+"]
    places = over(places, word)

for place in places:
    print(show(place))`,
        'Read one word more: `["sum", "+"]`. Now a part has to come, and you’ll see everything a part can start with.',
        'for word in ["sum"]:              # try ["sum", "+"] ~> for word in ["sum", "+"]:',
        'part → • ( sum )',
        `def grow(places):
    for name, way, dot in places:
        word = (way.split() + [""])[dot]
        for start in rules.get(word, []):
            if (word, start, 0) not in places:
                places.append((word, start, 0))
    return places

def show(place):
    name, way, dot = place
    words = way.split()
    return name + " → " + " ".join(words[:dot] + ["•"] + words[dot:])
`,
      ),
    ),
  ],
  1734: [
    hands(
      'Draw the whole map',
      'Every situation becomes a circle, and every word an arrow. When a step leads to a situation that’s already there, the arrow goes back to it. Tap a circle to see what it knows.',
      sim(
        'wholemap',
        {},
        'Change the rules so that brackets are possible too, as in *( 2 + 3 ) + 4*, and draw the whole map. It’ll have at least nine circles.',
        'circles>=9',
      ),
    ),
    hands(
      'A list that grows while you walk it',
      'Six lines draw the map. The loop goes through a list of circles and adds new ones at the end. It stops when there’s nothing new to add.',
      js(
        `const rules = {
  sum: ['sum + number', 'number'],    // try adding 'sum - number'
}
const circles = [firstCircle(rules)]
for (const circle of circles)
  for (const word of nextWords(circle)) {
    const there = move(rules, circle, word)
    if (!circles.includes(there)) circles.push(there)
  }

circles.forEach((circle, i) => console.log(i, circle))
console.log(circles.length, 'circles, however long the text is')`,
        "Teach it the minus: add `'sum - number'` to the list. Two circles are new. Which ones?",
        "'number'],    // try adding 'sum - number' ~> 'number', 'sum - number'],",
        '7 circles',
        `const grow = (rules, places) => {
  for (const p of places) {
    const word = p.split('• ')[1]?.split(' ')[0]
    for (const way of rules[word] ?? [])
      if (!places.includes(word + ' → • ' + way)) places.push(word + ' → • ' + way)
  }
  return places.sort().join('   ')
}
const firstCircle = (rules) => grow(rules, ['text → • sum'])
const nextWords = (circle) =>
  [...new Set(circle.split('   ').map((p) => p.split('• ')[1]?.split(' ')[0]).filter(Boolean))]
const move = (rules, circle, word) => grow(rules, circle.split('   ')
  .filter((p) => p.split('• ')[1]?.split(' ')[0] === word)
  .map((p) => p.replace('• ' + word, word + ' •')))
`,
      ),
      'The text can be as long as it likes, and the parser will always stand on one of these few circles.',
    ),
  ],
  1735: [
    hands(
      'Follow both grids',
      'The left grid says what to do with the next word: take it, or fold. The right grid says where to go after a fold. On the pile, each word comes with the number of its circle.',
      sim(
        'twogrids',
        {},
        'Write a sentence that piles up at least *nine* words before they’re folded, and run it to the end.',
        'high>=9 done=1',
      ),
    ),
    hands(
      'What Yacc writes for you',
      'Parser tools often produce C code that looks like this: a grid of numbers, and a loop that nobody ever has to change. A positive number means “take it and go there”. A negative one means “fold that many”.',
      c(
        `int main() {
  char *text = "((x))";            // try "((x)"
  int pile[20] = {0}, top = 0, at = 0;

  while (1) {
    int what = grid[pile[top]][column(text[at])];
    if (what == DONE) { printf("Fits.\\n"); break; }
    if (what == 0) { printf("Wrong at place %d.\\n", at + 1); break; }
    if (what > 0) {
      pile[++top] = what;
      at++;
    } else {
      top += what + 1;
      pile[top] = pile[top - 1] == 0 ? 1 : 4;
    }
    printf("now on circle %d\\n", pile[top]);
  }
  return 0;
}`,
        'Leave out the last bracket: `"((x)"`. At which place does it notice?',
        'char *text = "((x))";            // try "((x)" ~> char *text = "((x)";',
        'Wrong at place 5',
        `#include <stdio.h>
#define DONE 99
int grid[6][4] = {
  /*  (   )   x   end */
  {   2,  0,  3,  0 },
  {   0,  0,  0, 99 },
  {   2,  0,  3,  0 },
  {   0, -1,  0, -1 },
  {   0,  5,  0,  0 },
  {   0, -3,  0, -3 },
};
int column(char sign) {
  if (sign == '(') return 0;
  if (sign == ')') return 1;
  if (sign == 'x') return 2;
  return 3;
}
`,
      ),
      'Place 5 is where the text ends. Until then, everything was fine, and a longer text could still have fit.',
    ),
  ],
  1736: [
    hands(
      'Settle the argument',
      'Five small languages, four methods. The number in each cell counts the places where the parser wouldn’t know what to do. Tap a cell to see them.',
      sim(
        'twomoves',
        {},
        'Choose the *sums without levels*. No method can save them, so give the signs a strength until nothing is open and `2 + 3 * 4` is 14.',
        'sums=0 result=14 same=1',
      ),
    ),
    hands(
      'Wait or fold?',
      'This is what the strength of a sign is used for. On the pile lies `2 + 3`, and a new sign is coming. Is it stronger? Then wait. If not, fold.',
      js(
        `const strength = { '+': 1, '-': 1, '*': 1 }      // try '*': 2

const decide = (onPile, coming) =>
  strength[coming] > strength[onPile] ? 'wait' : 'fold'

for (const [onPile, coming] of ['+*', '*+', '--', '**'])
  console.log(onPile, 'then', coming, '→', decide(onPile, coming))

console.log('2 + 3 * 4 =', calculate('2 + 3 * 4', decide))
console.log('9 - 4 - 3 =', calculate('9 - 4 - 3', decide))`,
        'Give the times a strength of 2, and compare the first line and the first result.',
        "'*': 1 }      // try '*': 2 ~> '*': 2 }",
        '2 + 3 * 4 = 14',
        `const calculate = (text, decide) => {
  const numbers = [], signs = []
  const fold = () => {
    const right = numbers.pop(), left = numbers.pop(), sign = signs.pop()
    numbers.push(sign === '+' ? left + right : sign === '-' ? left - right : left * right)
  }
  for (const word of text.split(' '))
    if (/\\d/.test(word)) numbers.push(+word)
    else {
      while (signs.length && decide(signs.at(-1), word) === 'fold') fold()
      signs.push(word)
    }
  while (signs.length) fold()
  return numbers[0]
}
`,
      ),
      'If two signs are equally strong, it folds, and so the left one goes first. A single `>` decides that. With `>=`, nine minus four minus three would be eight.',
    ),
  ],
  1737: [
    hands(
      'Find them all',
      'There are eight real mistakes in these three programs. Three habits decide how the compiler goes on after the first one. Messages about real mistakes are green, and noise is red.',
      sim(
        'keepgoing',
        {},
        'Find all *eight* mistakes in the three programs, without a single false alarm.',
        'found>=8 noise=0',
      ),
    ),
    hands(
      'Two mistakes in one go',
      'Minnow doesn’t give up after the first mistake. It skips to a place where it knows its way again. Run this, and you’ll get both messages at once.',
      minnow(
        `// try the program as it is, and then repair it
let fog 3
flash(fog)

repeat 2 {
  dark(1
  flash(2)
}`,
        'Repair both: put the missing `=` into the first line, and close the bracket after `dark(1`.',
        `let fog 3 ~> let fog = 3
  dark(1 ~>   dark(1)`,
        'Lamp: light 3',
      ),
      'Without the second message, you’d have fixed one bracket, run it again, and found out that there’s more. With twenty mistakes, that’s twenty rounds.',
    ),
  ],
  1738: [
    hands(
      'Change as little as you can',
      'The tree on the page belongs to the program above it. Edit the program, and the parts that had to be built anew light up. Everything else is taken over from the old tree.',
      sim(
        'onlychanged',
        {},
        'First, make a change that costs no more than *three* parts. Then find a single key press that costs *half* of the tree.',
        'small=1 big=1',
      ),
    ),
    hands(
      'Two thousand lines, one change',
      'An editor reads your file after every key you press. This one reads all lines each time. Give it a memory, and see what’s left to do.',
      js(
        `let work = 0
const known = new Map()
const remember = false             // try true

const read = (line) => {
  if (remember && known.has(line)) return known.get(line)
  work++
  known.set(line, line.split(' '))
  return known.get(line)
}

const lines = makeFile(2000)
lines.forEach(read)
console.log('Opened the file:', work, 'lines read')

work = 0
lines[1200] = 'flash ( 9 )'
lines.forEach(read)
console.log('Changed one line:', work, 'lines read')`,
        'Set `remember` to `true`.',
        'const remember = false             // try true ~> const remember = true',
        'Changed one line: 1 lines read',
        `const makeFile = (count) =>
  Array.from({ length: count }, (_, i) => 'let value' + i + ' = ' + i)
`,
      ),
      'It still looks at every line, but only to ask “do I know you?”. A real parser keeps a tree in place of a list, and doesn’t even have to do that.',
    ),
  ],
} as Record<number, [Page, Page]>
