import { hands, type Page } from '../../read/model.ts'
import { python, js, c } from '../../run/model.ts'

export default {
  217: [
    hands(
      'Check a text for matching brackets',
      'An opening bracket goes on the pile. A closing one has to match the top. If the pile is empty at the end, everything was closed.',
      python(
        `partner = {")": "(", "]": "[", "}": "{"}

def check(text):
    pile = []
    for sign in text:
        if sign in partner:
            # The last one opened has to be closed first.
            if not pile or pile.pop() != partner[sign]:
                return "wrong at " + sign
        else:
            pile.append(sign)
    return "still open" if pile else "fine"

for text in ("()[]", "{[()]}", "([)]", "(("):  # repair the third
    print(text, check(text))`,
        'Repair the third text: use `"([])"`.',
        '"([)]" ~> "([])"',
        '([]) fine',
      ),
    ),
    hands(
      'How deep does it go?',
      'The height of the pile shows how deeply the brackets are nested. It climbs with every opening one and falls with every closing one.',
      js(
        `const text = '(()(()))' // try '(((())))'
const pile = []
const heights = [0]

for (const sign of text) {
  if (sign === '(') pile.push(sign)
  else pile.pop()
  heights.push(pile.length)
}
// The curve has to come back to zero, or something is open.
chart(heights, 'Height of the pile')
console.log('deepest:', Math.max(...heights))`,
        "Go deeper: try `'(((())))'`.",
        "'(()(()))' ~> '(((())))'",
        'deepest: 4',
      ),
    ),
  ],
  218: [
    hands(
      'Undo, undo, undo',
      'The keyboard puts every letter on a pile. Undo takes the top one off again, so the last letter you typed is always the first to disappear.',
      js(
        `const keys = ['c', 'a', 't', 's', 'undo'] // add more 'undo'

const pile = []
for (const key of keys) {
  if (key === 'undo') {
    if (pile.length > 0) pile.pop() // nothing left? do nothing
  } else {
    pile.push(key)
  }
  console.log(key.padEnd(5), '→', pile.join('') || '(empty)')
}
console.log('text: "' + pile.join('') + '"')`,
        'Three letters have to go. One undo is there, so add two more.',
        "'undo'] // add ~> 'undo', 'undo', 'undo'] // add",
        'text: "c"',
      ),
    ),
    hands(
      'Type with a backspace key',
      'In this text, `#` means backspace. The pile holds what’s left on the screen. Every `#` takes the last letter away.',
      python(
        `typed = "cart#s"  # try "cart##"

screen = []
for key in typed:
    if key == "#":
        if screen:  # there may be nothing to delete
            screen.pop()
    else:
        screen.append(key)
    print(key, "->", "".join(screen))
print("screen:", "".join(screen))`,
        'Delete more: use `"cart##"`.',
        'typed = "cart#s" ~> typed = "cart##"',
        '/screen: ca$/',
      ),
    ),
  ],
  219: [
    hands(
      'Who gets an answer today?',
      'Cold days wait on a pile. When a warmer day comes, it answers everyone who is colder and lies on top. The others keep waiting.',
      python(
        `days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
temps = [25, 18, 20, 16, 22]  # try 30 on Friday

waiting = []  # positions of the days, not their temperatures
for today, temp in enumerate(temps):
    answered = []
    while waiting and temps[waiting[-1]] < temp:
        answered.append(days[waiting.pop()])
    if answered:
        print(days[today], "answers", *answered)
    waiting.append(today)
print("still waiting:", *[days[d] for d in waiting])`,
        'Make Friday hot: change the last `22` to `30`.',
        '25, 18, 20, 16, 22] ~> 25, 18, 20, 16, 30]',
        'Fri answers Thu Wed Mon',
      ),
    ),
    hands(
      'How long is the wait?',
      'Because the pile remembers positions, one subtraction gives the number of days. Whoever never finds a warmer day keeps the zero.',
      js(
        `const temps = [9, 5, 5, 3, 8] // try 4 in front
const wait = temps.map(() => 0)
const pile = []

temps.forEach((temp, today) => {
  while (pile.length && temps[pile.at(-1)] < temp) {
    const day = pile.pop()
    wait[day] = today - day // the distance in days
  }
  pile.push(today)
})
chart(temps, 'Temperatures')
console.log('days to wait:')
console.log(wait)`,
        'Start with a hot day: change the first `9` to `4`.',
        '[9, 5, 5, 3, 8] ~> [4, 5, 5, 3, 8]',
        '[ 1, 3, 2, 1, 0 ]',
      ),
    ),
  ],
  220: [
    hands(
      'Turn the pile over',
      'New people go on the first pile. When someone has to be served, the whole pile is turned over, and suddenly the first one is on top.',
      python(
        `serve = 1  # try 2
inbox, outbox = [], []

for person in ["A", "B", "C"]:
    inbox.append(person)
print("inbox: ", inbox)

for _ in range(serve):
    if not outbox:  # turn over only when it's empty
        while inbox:
            outbox.append(inbox.pop())
        print("outbox:", outbox)
    print("serve:", outbox.pop())`,
        'Serve one more: set `serve` to `2`.',
        'serve = 1 ~> serve = 2',
        'serve: B',
      ),
    ),
    hands(
      'Newcomers have to wait',
      'B is still on the second pile when C and D arrive. They go on the first pile and stay there until the second one is empty.',
      python(
        `inbox, outbox, order = [], [], []

def serve():
    if not outbox:  # try: if inbox
        while inbox:
            outbox.append(inbox.pop())
    order.append(outbox.pop())

inbox += ["A", "B"]
serve()  # A
inbox += ["C", "D"]
for _ in range(3):
    serve()
print("order:", *order)`,
        'Break the rule: change `if not outbox` to `if inbox`.',
        'if not outbox: ~> if inbox:',
        'order: A C D B',
      ),
    ),
  ],
  221: [
    hands(
      'Throw out who can’t win',
      'A smaller number that came earlier will never be the largest again. It’s smaller, and it leaves first. So it can go right away.',
      python(
        `line = [7, 3]  # still in the running, largest first
new = 4  # try 2

while line and line[-1] <= new:
    print(line.pop(), "leaves, since", new, "is newer and not smaller")
line.append(new)

print("line:", line)
print("largest:", line[0])`,
        'Send a small number instead: set `new` to `2`.',
        'new = 4 ~> new = 2',
        'line: [7, 3, 2]',
      ),
    ),
    hands(
      'The tallest in every window',
      'Each window of three has one tallest number. The program moves a line of candidates along and paints the winner.',
      python(
        `numbers = [2, 6, 3, 1, 5, 4]
width = 3  # try 4

line, winners, rows = [], [], []  # line holds positions
for i, n in enumerate(numbers):
    while line and numbers[line[-1]] <= n:
        line.pop()
    line.append(i)
    if line[0] <= i - width:
        line.pop(0)  # it has left the window
    if i >= width - 1:
        winners.append(numbers[line[0]])
        rows.append(["." if j <= i - width or j > i
                     else "green" if j == line[0] else str(numbers[j])
                     for j in range(len(numbers))])
grid(rows, "The winner of each window is green")
print("winners:", winners)`,
        'Use wider windows: set `width` to `4`.',
        'width = 3 ~> width = 4',
        'winners: [6, 6, 5]',
      ),
    ),
  ],
  222: [
    hands(
      'Turn one arrow at a time',
      'Save the rest, turn the arrow, move both fingers. Four small lines, and the chain runs the other way.',
      python(
        `names = ["A", "B", "C"]  # add "D"
after = {a: b for a, b in zip(names, names[1:] + [None])}

previous, here = None, names[0]
while here:
    rest = after[here]  # save the rest, or it's lost
    after[here] = previous  # turn the arrow around
    print("at", here, "- arrow now points to", previous)
    previous, here = here, rest

chain = []
while previous:
    chain.append(previous)
    previous = after[previous]
print(" -> ".join(chain))`,
        'Make the chain longer: add `"D"` to the list.',
        '["A", "B", "C"] ~> ["A", "B", "C", "D"]',
        'D -> C -> B -> A',
      ),
    ),
    hands(
      'Pointers in C',
      'In C, a node holds a value and an address. The same four lines turn the chain around, and nothing is copied.',
      c(
        `#include <stdio.h>
struct node { int value; struct node *next; };

int main() {
  struct node c = {3, NULL}, b = {2, &c}, a = {1, &b};
  struct node *previous = NULL, *here;
  here = &a; // try &b
  while (here) {
    struct node *rest = here->next; // save the rest
    here->next = previous; // turn the arrow
    previous = here;
    here = rest;
  }
  for (here = previous; here; here = here->next)
    printf("%d ", here->value);
  printf("\\n");
}`,
        'Skip the first node: start with `here = &b`.',
        'here = &a; ~> here = &b;',
        '/^3 2 $/',
      ),
    ),
  ],
  223: [
    hands(
      'Half as fast, half as far',
      'Two walkers start together. One takes a single step, the other takes two. When the fast one arrives, where’s the slow one?',
      python(
        `nodes = 7  # try 9
slow = fast = 1

rows = []
while fast + 2 <= nodes:
    slow += 1
    fast += 2
    rows.append(["blue" if n == slow else "orange" if n == fast
                 else "." for n in range(1, nodes + 1)])
grid(rows, "Slow is blue, fast is orange")
print("slow is at", slow, "of", nodes)`,
        'Walk along `9` nodes instead of 7.',
        'nodes = 7 ~> nodes = 9',
        'slow is at 5',
      ),
    ),
    hands(
      'Two middles, one rule',
      'With an even number of nodes, there are two in the middle. The condition of the loop decides which one you get.',
      js(
        `const wantFirst = false // try true
const names = ['A', 'B', 'C', 'D', 'E', 'F']
let slow = 0
let fast = 0

// The fast one needs two free steps in front of it.
const room = wantFirst ? 2 : 1
while (fast + room < names.length) {
  slow += 1
  fast += 2
}
console.log('middle:', names[slow])`,
        'Stop earlier to get the first one: set `wantFirst` to `true`.',
        'const wantFirst = false ~> const wantFirst = true',
        'middle: C',
      ),
    ),
  ],
  224: [
    hands(
      'Where they meet isn’t the entrance',
      'Slow and fast walk into the loop and meet somewhere. That place depends on how long the way in is. The entrance is a different question.',
      python(
        `after = {"A": "B", "B": "C", "C": "D", "D": "E", "E": "C"}
start = "A"  # try "B"

slow = fast = start
while True:
    slow = after[slow]
    fast = after[after[fast]]
    print("slow", slow, " fast", fast)
    if slow == fast:
        break
print("they meet at", slow)
print("but the loop begins at C")`,
        'Shorten the way in: start at `"B"` instead of A.',
        'start = "A" ~> start = "B"',
        'they meet at E',
      ),
    ),
    hands(
      'Walk again to find the door',
      'One walker goes back to the start, the other stays where they met. Now both take single steps, and they meet at the entrance.',
      js(
        `const after = { A: 'B', B: 'C', C: 'D', D: 'E', E: 'C' }
let slow = 'A'
let fast = 'A'
do {
  slow = after[slow]
  fast = after[after[fast]]
} while (slow !== fast)
console.log('they met at', slow)

let walker = 'A' // back to the start
while (walker !== slow) {
  walker = after[walker]
  slow = after[slow] // now both go at the same speed
  console.log(walker, slow)
}
console.log('entrance:', walker)`,
        "Let the loop begin later: change `E: 'C'` to `E: 'D'`.",
        "E: 'C' ~> E: 'D'",
        'entrance: D',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
