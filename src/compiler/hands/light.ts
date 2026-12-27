import { hands, sim, type Page } from '../../read/model.ts'
import { js, minnow, python } from '../../run/model.ts'

export default {
  1703: [
    hands(
      'Speak Lantern’s language',
      'Lantern starts at line 1 and works its way down. A cup called `count` can hold a number, and a line can send the machine back up. That’s all you need.',
      sim(
        'lampwords',
        {},
        'Make the lamp blink six times: two beats on, one beat off. You could write twelve lines. Can you do it with *five*?',
        'same=1 lines<=5',
      ),
    ),
    hands(
      'Let a compiler do it',
      'The same rhythm in Minnow. Behind this editor sits a real compiler. It writes Lantern’s words, a small Lantern in your browser runs them, and you see both.',
      minnow(
        `let beats = 2   // try 5

repeat 6 {
  flash(beats)
  dark(1)
}`,
        'Make every light `5` beats long, and watch which of the machine’s lines change.',
        'let beats = 2   // try 5 ~> let beats = 5',
        'light 5, dark 1, light 5',
        '@see machine',
      ),
      'You changed one number, and so did the compiler. All the counting and jumping stayed as it was. Try `repeat 60` next: the machine code doesn’t grow at all.',
    ),
  ],
  1704: [
    hands(
      'When is it worth translating?',
      'Lantern needs 9 beats to read and understand one piece of a program. Translating takes 40 beats for every word, but only once.',
      sim(
        'readorwrite',
        {},
        'Nel changes the blinking program every night, so it has to be translated again each time. How many runs a night does it take until that’s worth it anyway?',
        'win=1 fresh=1 fog=0',
      ),
    ),
    hands(
      'Count the looks',
      'Here’s the same formula, once read out and once written down as a new function. `looks` counts how often somebody has to work out what a piece of it means.',
      python(
        `formula = ("+", 2, ("*", 3, "x"))
nights = 3          # try 1000

for x in range(nights):
    read_out(formula, x)
print("read out:", count["looks"], "looks")

count["looks"] = 0
shortcut = write_down(formula)
for x in range(nights):
    shortcut(x)
print("written down:", count["looks"], "looks")`,
        'Use the formula on `1000` nights.',
        'nights = 3          # try 1000 ~> nights = 1000',
        'read out: 5000 looks',
        `count = {"looks": 0}

def read_out(part, x):
    count["looks"] += 1
    if part == "x":
        return x
    if type(part) == int:
        return part
    sign, left, right = part
    a, b = read_out(left, x), read_out(right, x)
    return a + b if sign == "+" else a * b

def spell(part):
    count["looks"] += 1
    if type(part) != tuple:
        return str(part)
    return "(" + spell(part[1]) + " " + part[0] + " " + spell(part[2]) + ")"

def write_down(part):
    text = spell(part)
    print("The translation: ", text)
    return eval("lambda x: " + text)
`,
      ),
      'The formula has five pieces. Written down, they’re looked at five times, no matter how many nights there are.',
    ),
  ],
  1705: [
    hands(
      'Walk from desk to desk',
      'The program is yours to change. Pick a desk to see the paper that lies on it, and choose a line to follow it through the office.',
      sim(
        'sixdesks',
        {},
        'Follow line *1* to the last desk, where nothing is left of it. Then add a line of your own that doesn’t leave a trace there either.',
        'words>=27 machine<=11 desk=6',
      ),
    ),
    hands(
      'Hire one more',
      'Each desk is a function here. It takes the paper from the one before and returns a new one. So a compiler is just a list of desks and a loop.',
      python(
        `desks = [cut_words, build_tree, write_code]   # try improve

paper = "2 + 3 * 4"
print("the text:", paper)
for desk in desks:
    paper = desk(paper)
    print(desk.__name__ + ":", paper)`,
        'Put the desk `improve` between the tree and the code.',
        'build_tree, write_code]   # try improve ~> build_tree, improve, write_code]',
        "write_code: ['push 14']",
        `def cut_words(text):
    return [int(w) if w.isdigit() else w for w in text.split()]

pull = {"+": 1, "-": 1, "*": 2}

def build_tree(words):
    words = list(words)
    def grow(least):
        left = words.pop(0)
        while words and pull[words[0]] > least:
            sign = words.pop(0)
            left = (sign, left, grow(pull[sign]))
        return left
    return grow(0)

def improve(tree):
    if type(tree) == int:
        return tree
    sign, a, b = tree[0], improve(tree[1]), improve(tree[2])
    return a + b if sign == "+" else a - b if sign == "-" else a * b

def write_code(tree):
    if type(tree) == int:
        return ["push " + str(tree)]
    word = {"+": "add", "-": "sub", "*": "mul"}[tree[0]]
    return write_code(tree[1]) + write_code(tree[2]) + [word]
`,
      ),
      'Nobody else had to change. `write_code` doesn’t even know that the tree it gets has become a single leaf.',
    ),
  ],
  1706: [
    hands(
      'Would anybody notice?',
      'Nel’s program adds 2 for every turn. Rewrite it in any way you like. It’s compared with the original for nine different numbers, some of them silly.',
      sim(
        'samelight',
        {},
        'Get rid of the loop. All nine have to agree, and 20 turns should take fewer than 20 steps.',
        'same=9 steps<20',
      ),
    ),
    hands(
      'A sum that isn’t the same sum',
      'You learned in school that it doesn’t matter where the brackets go when you add. Computers calculate with a limited number of digits, and there it does.',
      js(
        `const prices = [0.1, 0.2, 0.3]   // try [1, 2, 3]

const [first, second, third] = prices
const leftFirst = (first + second) + third
const rightFirst = first + (second + third)

console.log('left first: ', leftFirst)
console.log('right first:', rightFirst)
console.log('may the compiler swap them?', leftFirst === rightFirst)`,
        'Use the whole numbers `[1, 2, 3]` instead.',
        'const prices = [0.1, 0.2, 0.3]   // try [1, 2, 3] ~> const prices = [1, 2, 3]',
        'may the compiler swap them? true',
      ),
      'For whole numbers, a compiler may move the brackets around. For numbers with decimals, it has to keep its hands off, unless you explicitly allow it.',
    ),
  ],
  1707: [
    hands(
      'Draw the lines yourself',
      'Every line in the drawing is a piece of software that somebody has to write. A direct compiler takes 6 weeks here. With a shared draft, a front takes 3, a back takes 4, and the draft itself takes 2.',
      sim(
        'meetmiddle',
        {},
        'Start with one language and one machine. Then grow until the shared draft saves at least *50 weeks*.',
        'saved>=50 shared=1',
      ),
    ),
    hands(
      'One draft, two islands',
      'The draft below came from Minnow, but you couldn’t tell. Two short functions turn it into words for Lantern or for Beacon.',
      python(
        `draft = [("beats", "2", "+", "4"),
         ("pause", "beats", "-", "1")]

def lantern(result, a, sign, b):
    word = {"+": "add", "-": "sub"}[sign]
    return [word + " " + result + ", " + a + ", " + b]

def beacon(result, a, sign, b):
    word = {"+": "ADD", "-": "SUB"}[sign]
    return ["LOAD " + a, word + " " + b, "STORE " + result]

machine = lantern   # try beacon
for step in draft:
    for line in machine(*step):
        print(line)`,
        'Send the same draft to `beacon`.',
        'machine = lantern   # try beacon ~> machine = beacon',
        'STORE pause',
      ),
      'Beacon has only one place to calculate in, so everything is loaded, changed and stored. The draft never mentioned cups, and that’s why both could use it.',
    ),
  ],
  1708: [
    hands(
      'Climb the ladder',
      'You have one compiler that was written by hand, and two texts. Pick a text and a compiler to translate it with. Each result is a new compiler that you can use right away.',
      sim(
        'climbladder',
        {},
        'Build with version 1 until two compilers in a row are the same. Then do it with *version 2*, which uses a word that C0 doesn’t know.',
        'fancy=1',
      ),
    ),
    hands(
      'It translates itself',
      'In this tiny language, `fn` means `function`. Its compiler is a single short function, written in the tiny language too. The first translation is done by hand.',
      js(
        `const source = \`
fn translate(text) {
  // In halves, so that this line isn’t translated as well
  const word = 'f' + 'n '
  return text.replaceAll(word, 'function ')
    // try .replaceAll('sa' + 'y ', 'return ')
}\`

const byHand = source.split('fn ').join('function ')
const first = build(byHand)
const second = build(first(source))
const third = build(second(source))

console.log('second and third are the same:',
  second(source) === third(source))
console.log(third('fn wave() { say "hello" }'))`,
        'Teach it a second word: `say` should become `return`. Remove the `// try` in the source, and the new word travels all the way into the third generation.',
        "// try .replaceAll('sa' + 'y ', 'return ') ~> .replaceAll('sa' + 'y ', 'return ')",
        '{ return "hello" }',
        `const build = (text) => new Function(text + '\\nreturn translate')()
`,
      ),
      'You only touched the source. The compiler that was made by hand did the first step, and every later one is made by its own kind.',
    ),
  ],
  1709: [
    hands(
      'Take a wheel out',
      'Type any sum with whole numbers, `+`, `-`, `*`, `/` and brackets. All four stages follow along. The switches below each break one of them.',
      sim(
        'tinycompiler',
        {},
        'Break exactly one wheel so that `2 + 3 * 4` gives *20*, and run it to the end.',
        'result=20 broken=1 done=1 first=1',
      ),
    ),
    hands(
      'A compiler in twenty lines',
      'It reads a sum and writes code for a machine with a pile. The first line of the function cuts words, `pull` says how strong each sign is, and `sum` does the rest by calling itself.',
      js(
        `function compile(text) {
  const words = text.match(/\\d+|[-+*%()]/g), code = []
  const pull = { '+': 1, '-': 1, '*': 2 }   // try '%': 2

  const sum = (least) => {
    const word = words.shift()
    if (word === '(') { sum(0); words.shift() }
    else code.push('push ' + word)
    while (pull[words[0]] > least) {
      const sign = words.shift()
      sum(pull[sign])       // first the right side,
      code.push(sign)       // then what to do with both
    }
  }
  sum(0)
  return code
}
const code = compile('2 * (20 % 7)')
console.log(code.join('  '))
console.log('result:', run(code))`,
        'It has never heard of `%`, the rest of a division. Add it to the strengths.',
        "'*': 2 }   // try '%': 2 ~> '*': 2, '%': 2 }",
        'result: 12',
        `const run = (code) => {
  const pile = []
  for (const step of code) {
    if (step.startsWith('push')) { pile.push(+step.slice(5)); continue }
    const b = pile.pop(), a = pile.pop()
    pile.push(step === '+' ? a + b : step === '-' ? a - b : step === '*' ? a * b : a % b)
  }
  return pile[0]
}
`,
      ),
      'Without the entry, the loop stopped at the strange sign, and the compiler left out half of your sum without a word. Good compilers make a lot of noise in that case. We’ll get to that.',
    ),
  ],
} as Record<number, [Page, Page]>
