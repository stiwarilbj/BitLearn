import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  1792: [
    hands(
      'Put it together',
      'Each file was compiled on its own. Where it calls a function from somewhere else, there’s a hole with four question marks. Choose the files, and watch the holes get filled.',
      sim(
        'puttogether',
        {},
        'Fill *all* holes without having anything twice, and stay within *24* words.',
        'missing=0 twice=0 size<=24',
      ),
    ),
    hands(
      'A linker in a few lines',
      'Two passes are enough. In the first one, each function gets a place. In the second one, all names are replaced with numbers.',
      python(
        `files = {
    "main": ["call blink", "call wait", "stop"],
    "lamp": ["blink:", "flash 5", "back"],
}
# Try it: remove the # in the next line.
# files["clock"] = ["wait:", "dark 2", "back"]

code, place = [], {}
for lines in files.values():
    for line in lines:
        if line.endswith(":"):
            place[line[:-1]] = len(code)
        else:
            code.append(line)

for line in code:
    word, _, name = line.partition(" ")
    if word == "call":
        name = place.get(name, "????")
    print(word, name)`,
        'Remove the # in front of `files["clock"]`, and the last hole is filled.',
        '# files["clock"] = ["wait:", "dark 2", "back"] ~> files["clock"] = ["wait:", "dark 2", "back"]',
        'call 5',
      ),
    ),
  ],
  1793: [
    hands(
      'Invent a word',
      'This is code for a machine that nobody has ever built. A program fetches one word after the other and does what it says. Fetching takes four beats, and the work only one. So fewer words would be nice.',
      sim(
        'gluewords',
        {},
        'With at most *three* new words, get to *2,300* beats or fewer.',
        'fresh<=3 beats<=2300',
      ),
    ),
    hands(
      'Build the machine yourself',
      'A loop, a pile, and a few cases: that’s a whole machine. It doesn’t know the last word of the program yet.',
      js(
        `const program = ['push 6', 'push 7', 'times', 'say']
const pile = []

for (const line of program) {
  const [word, number] = line.split(' ')
  if (word === 'push') pile.push(Number(number))
  else if (word === 'plus') pile.push(pile.pop() + pile.pop())
  // add: else if (word === 'times') pile.push(pile.pop() * pile.pop())
  else if (word === 'say') console.log('says', pile.pop())
  else console.log('What does "' + word + '" mean?')
}`,
        'Teach it to multiply: remove `// add:`.',
        '// add: else if ~> else if',
        'says 42',
      ),
      'You’ve just extended a machine by typing. With a real one, you’d have to wait for the next model.',
    ),
  ],
  1794: [
    hands(
      'Follow the strings',
      'Each box can hold others. Whatever hangs on the door, no matter through how many corners, is still needed. Cut a string with the ×, and then let the machine follow all the others.',
      sim(
        'stringpull',
        {},
        'With a *single* cut, get at least *16* places free, but keep the *plan*.',
        'room>=16 cuts=1 plan=1',
      ),
    ),
    hands(
      'Mark, then sweep',
      'The whole search needs only a list of boxes that are still to visit. `old` and `copy` point at each other.',
      python(
        `holds = {
    # Try it: take "old" away from the door.
    "door": ["lamp", "old"],
    "lamp": ["plan"],
    "plan": [],
    "old":  ["copy"],
    "copy": ["old"],
}
marked = set()
todo = ["door"]
while todo:
    box = todo.pop()
    if box not in marked:
        marked.add(box)
        todo += holds[box]

for box in holds:
    print(box, "stays" if box in marked else "goes")`,
        'Let the door only hold the lamp.',
        '"door": ["lamp", "old"], ~> "door": ["lamp"],',
        'copy goes',
      ),
    ),
  ],
  1795: [
    hands(
      'Build a nursery',
      'New boxes first go into a small room. If it’s full, only this room is cleaned: whoever’s still needed is carried out, and the rest is swept away. Green is still needed, and red isn’t.',
      sim(
        'nurserysize',
        {},
        'If *80%* are thrown away early: at most *600* beats, and no pause longer than *95*.',
        'beats<=600 longest<=95 young=80',
      ),
    ),
    hands(
      'Carry out or clean up?',
      'You can clean a room in two ways. Either you walk along all places and pick up the rubbish, or you carry out what’s still good and close the door. Which one is less work?',
      js(
        `const places = 1000
const stillNeeded = 0.9        // try 0.05

const good = places * stillNeeded
const pickUpRubbish = places          // look at every place
const carryOutGood = good * 3         // carrying is hard work

console.log('good ones:', good)
console.log('pick up the rubbish:', pickUpRubbish)
console.log('carry out the good:', carryOutGood)
console.log(carryOutGood < pickUpRubbish ? 'Carry!' : 'Pick up!')`,
        'In a nursery, hardly anything is still needed. Try 0.05.',
        'const stillNeeded = 0.9        // try 0.05 ~> const stillNeeded = 0.05',
        'Carry!',
      ),
      'So the nursery is emptied by carrying, and the large room by picking up. Many real systems do exactly that.',
    ),
  ],
  1796: [
    hands(
      'Hands on boxes',
      'The number in a box says how many hold on to it. If it gets to 0, the box is gone right away. You can write lines such as `a = box`, `a.next = b`, `a = none` and `a.back = weak b`.',
      sim(
        'holdingon',
        {},
        'Let two boxes hold *each other*, so that both are left over. Then use *weak* so that everything goes.',
        'leak>=2 rescued=1',
      ),
    ),
    hands(
      'Count in Python',
      'Python itself works like this, too: each value counts who’s holding on to it. Here, we do it by hand.',
      python(
        `count = {"lamp": 1, "plan": 1}
holds = {"lamp": ["plan"], "plan": []}
# Try it: remove the # in the next line.
# holds["plan"] = ["lamp"]; count["lamp"] += 1
count["plan"] += 1                 # the lamp holds the plan

def let_go(box):
    count[box] -= 1
    if count[box] == 0:
        print(box, "is gone")
        for other in holds[box]:
            let_go(other)

let_go("plan")
let_go("lamp")
print(count)`,
        'Let the plan hold on to the lamp as well, and see who’s still there at the end.',
        '# holds["plan"] = ["lamp"]; count["lamp"] += 1 ~> holds["plan"] = ["lamp"]; count["lamp"] += 1',
        "{'lamp': 1, 'plan': 1}",
      ),
      'Python has the same problem with rings. So from time to time, it also sends somebody around who follows the strings.',
    ),
  ],
  1797: [
    hands(
      'A note on the line',
      'One line, and it makes each animal speak. Each time, the program has to find out which function is meant. A note right there says what it was last time. The number at the bottom shows the beats.',
      sim(
        'barknote',
        {},
        'Remember only the *last* kind, and get by with *three* searches for three kinds. Then remember *four*, and overwhelm it with five.',
        'sorted=1 crowded=1',
      ),
    ),
    hands(
      'Remember the last one',
      'The search is slow, so this program remembers the last kind and its function. It counts how often it had to search anyway.',
      js(
        `const farm = {
  dog: () => 'woof', cat: () => 'meow',
}
const row = ['dog', 'cat', 'dog', 'cat', 'dog', 'cat']
// row.sort()                     try this

let known, speak
let searches = 0
for (const animal of row) {
  if (animal !== known) {         // the note is wrong
    known = animal
    speak = farm[animal]
    searches++
  }
  console.log(animal, speak())
}
console.log('searches:', searches)`,
        'Remove the // in front of `row.sort()`.',
        '// row.sort()                     try this ~> row.sort()',
        'searches: 2',
      ),
    ),
  ],
  1798: [
    hands(
      'Is it worth it?',
      'Six functions. Some are called all the time, others only once. You can read a function out word by word, compile it quickly or compile it thoroughly. When should what happen?',
      sim(
        'busyones',
        {},
        'Find settings that both like: at most *44,000* beats for the page and *1,900,000* for the game.',
        'page<=44000 game<=1900000',
      ),
    ),
    hands(
      'Watch your browser get faster',
      'Here, your browser itself is the test subject. The same function runs eight times, and each time is measured in microseconds.',
      js(
        `const rounds = 20000          // try 200000
function addUp(limit) {
  let sum = 0
  for (let i = 0; i < limit; i++) sum += i % 7
  return sum
}

for (let turn = 1; turn <= 8; turn++) {
  const start = performance.now()
  addUp(rounds)
  const time = Math.round((performance.now() - start) * 1000)
  console.log('turn', turn, '-', time, 'microseconds')
}
console.log('result', addUp(rounds))`,
        'Let it do ten times as many rounds, and compare the first turns with the last ones.',
        'const rounds = 20000          // try 200000 ~> const rounds = 200000',
        'result 599994',
      ),
      'Usually, the first turns are the slowest. After that, your browser has noticed that this function is worth the effort. Some browsers measure only roughly, to protect you.',
    ),
  ],
  1799: [
    hands(
      'What’s your bet?',
      '5,000 calls. At first, only whole numbers come. From call 3,000 on, there’s a decimal among them now and then, and at call 4,200, a single text. Bet on something, and see what it costs if you’re wrong.',
      sim(
        'bethouse',
        {},
        'With the old guests: at most *18,000* beats, and not a single wrong result.',
        'right=1 beats<=18000',
      ),
    ),
    hands(
      'A guard at the door',
      'The quick way only works for numbers. So there’s a guard in front of it. If something else comes, it’s sent to the slow way, which can deal with everything.',
      js(
        `let lost = 0
function slowAdd(a, b) {
  lost++
  return Number(a) + Number(b)
}
function add(a, b) {
  const fine = true            // try typeof a === 'number'
  if (!fine) return slowAdd(a, b)
  return a + b                 // quick, but only for numbers
}

const guests = [1, 2, '3', 4]
let sum = 0
for (const g of guests) sum = add(g, sum)
console.log('sum:', sum, '- lost bets:', lost)`,
        'Post a real guard: check whether `a` is a number.',
        "const fine = true            // try typeof a === 'number' ~> const fine = typeof a === 'number'",
        'sum: 10 - lost bets: 1',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
