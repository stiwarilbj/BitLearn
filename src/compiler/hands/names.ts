import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, shell } from '../../run/model.ts'

export default {
  1739: [
    hands(
      'Bring both trees together',
      'Two texts that mean the same, and two trees that look nothing alike. Three switches throw away what doesn’t matter. The texts can be edited, too.',
      sim(
        'bracketshome',
        {},
        'Get the *same tree* for both texts, with no more than *five* parts.',
        'same=1 most<=5',
      ),
    ),
    hands(
      'Cleaning up in ten lines',
      'A tree in Python is just lists inside lists. This function walks through it and skips every part that has only one child. The brackets are still in there, and they get in the way.',
      python(
        `drop = []              # try ["(", ")"]

def slim(part):
    if isinstance(part, str):
        return part
    name, *kids = part
    kids = [slim(kid) for kid in kids if kid not in drop]
    if len(kids) == 1:     # one child: nobody needs the parent
        return kids[0]
    return [name] + kids

print("Before:", tree)
print("After: ", slim(tree))`,
        'Drop the brackets, and compare the second line. Is the order of calculation still in there?',
        'drop = []              # try ["(", ")"] ~> drop = ["(", ")"]',
        "After:  ['part', ['sum'",
        `tree = ["part", ["part", ["piece", "(", ["sum", ["sum", ["part", "2"]],
        "+", ["part", "3"]], ")"]], "*", ["piece", "4"]]
`,
      ),
      'Yes, it is. The sum sits *inside* the part, so it has to be calculated first. The brackets have done their job, and that’s why they can go.',
    ),
  ],
  1740: [
    hands(
      'Calculate it with as few cups as you can',
      'Every value needs a cup until somebody uses it. Tap the numbers to fetch them, and tap a sign when both of its sides are ready. The order is up to you.',
      sim(
        'handwalk',
        {},
        'Calculate the whole tree with *two* cups. After that, send all three walks through it, and compare what they write down.',
        'walks>=3 cups<=2',
      ),
    ),
    hands(
      'One line, two places',
      'This function visits every part of a tree. The only question is when a parent says its name: before its children, or after them. A machine with a pile can calculate with one of the two.',
      js(
        `const when = 'before'                 // try 'after'

function walk(part) {
  if (when === 'before') line.push(part.name)
  for (const kid of part.kids) walk(kid)
  if (when === 'after') line.push(part.name)
}

walk(tree)                            // 1 + 2 * 3
console.log('Written down:', line.join(' '))
console.log('A pile machine gets:', calculate(line))`,
        "Let the parents wait: set `when` to `'after'`.",
        "const when = 'before'                 // try 'after' ~> const when = 'after'",
        'A pile machine gets: 7',
        `const line = []
const leaf = (name) => ({ name, kids: [] })
const tree = { name: '+', kids: [leaf('1'), { name: '*', kids: [leaf('2'), leaf('3')] }] }
const calculate = (words) => {
  const pile = []
  for (const word of words) {
    if (/\\d/.test(word)) pile.push(+word)
    else {
      if (pile.length < 2) return 'nothing. It read ' + word + ', but there were no two numbers yet.'
      const b = pile.pop(), a = pile.pop()
      pile.push(word === '+' ? a + b : a * b)
    }
  }
  return pile[0]
}
`,
      ),
    ),
  ],
  1741: [
    hands(
      'Make all three agree',
      'The function uses a name that it doesn’t know. Three languages, three opinions about where to look for it. The table shows which line each of them ends up with.',
      sim(
        'whichone',
        {},
        'Change the program so that all three rules give the *same light*. There’s more than one way.',
        'agree=1 lights>=1',
      ),
    ),
    hands(
      'One small word in C',
      'Inside the curly brackets, there’s a second `turns`. While it exists, it hides the first one. Then the block is over, and the old one is back, as if nothing had happened.',
      c(
        `#include <stdio.h>

int main() {
  int turns = 3;
  {
    int turns = 10;          // try it without int
    printf("inside:  %d\\n", turns);
  }
  printf("outside: %d\\n", turns);
  return 0;
}`,
        'Delete the `int` in front of the second one. Now it’s not a new name, but a new value for the old one.',
        'int turns = 10;          // try it without int ~> turns = 10;',
        'outside: 10',
      ),
      'Many a night has been lost to those three letters. Most compilers can warn you about it, if you ask them to with `-Wshadow`.',
    ),
  ],
  1742: [
    hands(
      'Search four drawers deep',
      'The compiler goes through the program once. A new block gets a new drawer, and a name goes into the top one. When a name is used, it looks from the top down.',
      sim(
        'drawers',
        {},
        'Write a program in which one name is found only in the *fourth* drawer, and run it to the end.',
        'deep>=4',
      ),
    ),
    hands(
      'The whole thing in Python',
      'Two lines make a drawer and throw it away. The rest is `find`, and it has a mistake in it: it starts with the oldest drawer.',
      python(
        `drawers = [{}]

def find(name):
    for drawer in drawers:            # try reversed(drawers)
        if name in drawer:
            return drawer[name]

drawers[-1]["fog"] = 3

drawers.append({})                    # a block begins
drawers[-1]["fog"] = 8
print("inside: ", find("fog"))

drawers.pop()                         # the block ends
print("outside:", find("fog"))`,
        'Let it start with the newest drawer: `reversed(drawers)`.',
        'for drawer in drawers:            # try reversed(drawers) ~> for drawer in reversed(drawers):',
        'inside:  8',
      ),
    ),
  ],
  1743: [
    hands(
      'Read it only once',
      'A compiler that reads the file once has to know every function before it’s called. Move the functions around. You can also announce one at the top of the file.',
      sim(
        'twopasses',
        {},
        'Let it read the file *once*, without a complaint, and with only *one* announcement.',
        'passes=1 wrong=0 notes=1',
      ),
    ),
    hands(
      'C still works like this',
      'Two functions that call each other. Whichever comes first, it calls one that C hasn’t seen yet. So this program doesn’t even start.',
      c(
        `#include <stdio.h>
// change this line to: void pong(int left);

void ping(int left) {
  printf("ping ");
  if (left > 0) pong(left - 1);
}
void pong(int left) {
  printf("pong ");
  if (left > 0) ping(left - 1);
}

int main() {
  ping(5);
  return 0;
}`,
        'Announce `pong` at the top. It’s the first line of the function with a semicolon in place of the body.',
        '// change this line to: void pong(int left); ~> void pong(int left);',
        'ping pong ping pong ping pong',
      ),
      'That’s also what the `.h` files are. `stdio.h` is a long list of announcements, and the functions themselves are somewhere else.',
    ),
  ],
  1744: [
    hands(
      'Fill three backpacks',
      'The loop makes three small functions. Each takes something along in its backpack, because it needs `i` later. What that is decides what they’ll say.',
      sim(
        'backpacks',
        {},
        'First, get three times the *same* number. Then find *two* ways in which they say 0, 1 and 2.',
        'threes=1 ways>=2',
      ),
    ),
    hands(
      'Counters that remember',
      'When `makeCounter` is done, its `count` should be gone. But the function it gave back still needs it, so it lives on. And each counter has its own.',
      js(
        `function makeCounter() {
  let count = 0
  return () => ++count
}
const boats = makeCounter()
const birds = makeCounter()
boats(); boats(); birds()
console.log('boats:', boats(), ' birds:', birds())

const lamps = []
for (var i = 1; i <= 3; i++)         // try let in place of var
  lamps.push(() => 'lamp ' + i)
console.log(lamps.map((lamp) => lamp()).join(', '))`,
        'The three lamps all say 4. Write `let` in place of `var`, so that each round gets its own `i`.',
        'for (var i = 1; i <= 3; i++)         // try let in place of var ~> for (let i = 1; i <= 3; i++)',
        'lamp 1, lamp 2, lamp 3',
      ),
    ),
  ],
  1745: [
    hands(
      'Tune the hint',
      'Eight words that somebody typed. Five are slips, and three have nothing to do with our names. The compiler looks for the nearest name, and you decide how near is near enough.',
      sim(
        'didyoumean',
        {},
        'Get all *eight* right: a hint for each slip, and none for the strangers.',
        'right>=8',
      ),
    ),
    hands(
      'How far apart are two words?',
      'It counts the letters that have to be added, removed or changed. If both words start alike, that letter costs nothing. Otherwise it tries all three and keeps the cheapest.',
      python(
        `def apart(a, b):
    if a == "" or b == "":
        return len(a) + len(b)
    if a[0] == b[0]:
        return apart(a[1:], b[1:])
    return 1 + min(apart(a[1:], b),       # remove one
                   apart(a, b[1:]),       # add one
                   apart(a[1:], b[1:]))   # change one

typed = "flsh"                            # try "dorck"
names = ["fog", "flash", "dark", "turns"]
for name in names:
    print(name, apart(typed, name))
print("Did you mean", min(names, key=lambda n: apart(typed, n)) + "?")`,
        'Type something worse: `"dorck"`. It needs two changes now, and it’s still nearest to one name.',
        'typed = "flsh"                            # try "dorck" ~> typed = "dorck"',
        'Did you mean dark?',
      ),
    ),
  ],
  1746: [
    hands(
      'Rename it by hand',
      'Nine times, there’s `fog` in this program. Tap the ones that belong to line 2. Or let a text editor do it, and see what happens.',
      sim(
        'renameall',
        {},
        'Rename the variable from line 2 without changing the light. Then find a new name that makes the program do something *else*, although every place was right.',
        'right=1 caught=1',
      ),
    ),
    hands(
      'The quick way, in the shell',
      'This is how many people rename things: search and replace over all files. It’s fast, and it doesn’t know what a name is. Look at line 2.',
      shell(
        `# change fog into \\bfog\\b, which means: only as a whole word
sed 's/fog/beam/g' lamp.mn`,
        'Put a `\\b` on both sides of `fog`. The horn is saved. Line 3 isn’t, because `sed` can’t tell a text from a name.',
        `sed 's/fog/beam/g' lamp.mn ~> sed 's/\\bfog\\b/beam/g' lamp.mn`,
        'let foghorn = beam + 2',
        'lamp.mn=let fog = 3\\nlet foghorn = fog + 2\\nshow("Beware of the fog!")\\nflash(foghorn)',
      ),
      'It would take one more trick for the text, and another for comments, and none of them would help with two variables of the same name. At some point, you’ve written half a compiler.',
    ),
  ],
} as Record<number, [Page, Page]>
