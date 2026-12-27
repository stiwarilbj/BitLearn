import { hands, sim, type Page } from '../../read/model.ts'
import { js, minnow, python } from '../../run/model.ts'

export default {
  1725: [
    hands(
      'Watch the functions wait',
      'Three functions, one for each rule. On the left you see which line is running, and on the right who’s waiting for whom. A function can only go on once the one above it has handed back its tree.',
      sim(
        'descent',
        {},
        'Write a sentence that makes at least *nine* functions wait at the same time, and run it to the end.',
        'deep>=9 done=1',
      ),
    ),
    hands(
      'Two rules, two functions',
      'This parser reads sums and gives back a tree made of lists. `total` is the rule for plus signs, and it asks `part` for everything in between.',
      python(
        `def part():
    return words.pop(0)

def total():
    left = part()
    while words and words[0] == "+":    # try in "+-"
        sign = words.pop(0)
        left = [left, sign, part()]
    return left

words = "9 + 2 - 5 + 1".split()
print("tree:", total())
print("left over:", words)`,
        'It stops at the minus, since it has never heard of it. Let the loop take a plus *or* a minus: `in "+-"`.',
        'words[0] == "+":    # try in "+-" ~> words[0] in "+-":',
        'left over: []',
      ),
      'The rule says “a part, then as many + part as you like”, and so does the code. If you can write the grammar, you’ve nearly written the parser.',
    ),
  ],
  1726: [
    hands(
      'Peek as little as you can',
      'Three of these four kinds of lines begin with a name. Give some of them a word of their own, or let the parser read the shared beginning first. Then uncover a line word by word.',
      sim(
        'peekwords',
        {},
        'Get down to *one* word in two ways: once with new words in the language, and once without any.',
        'both=1',
      ),
    ),
    hands(
      'The line break that ate the answer',
      'JavaScript looks at the next word after `return`. If it’s on a new line, it decides that the sentence is over. Here, that’s not what the author had in mind.',
      js(
        `const signal = () => {
  return            // try moving the [ up here: return [
    ['flash', 'dark', 'flash']
}

const answer = signal()
console.log('Got:', answer ?? 'nothing at all')
console.log('Beats:', answer?.length ?? 0)`,
        'Move the list up, so that it starts on the same line as `return`.',
        `  return            // try moving the [ up here: return [ ~>   return [
    ['flash', 'dark', 'flash'] ~>     'flash', 'dark', 'flash']`,
        'Beats: 3',
      ),
      'One peek, one decision, and it’s final. The list on the next line was read as a sentence of its own that does nothing.',
    ),
  ],
  1727: [
    hands(
      'Fill the two lists',
      'For every name in the rules, there are two questions: what can it start with, and what can come after it? Each round passes on what the round before found out. Change the rules, and start again.',
      sim(
        'firstafter',
        {},
        'Let a `part` also be something like *- 3*, with a minus in front. Then run all rounds, and check that a `sum` can start with a minus too.',
        'minus=1 done=1',
      ),
    ),
    hands(
      'Rumors in the harbor',
      'The same thing in a few lines of Python. Every name asks what its first parts can start with. As long as somebody learns something new, there’s another round.',
      python(
        `rules = {
    "line": ["repeat number line", "call"],   # try adding "let name"
    "call": ["name ( value )"],
    "value": ["number", "name"],
}
starts = {name: set() for name in rules}

news = True
while news:
    news = False
    for name in rules:
        for way in rules[name]:
            word = way.split()[0]
            found = starts.get(word, {word})
            if not found <= starts[name]:
                starts[name] |= found
                news = True
    print({name: sorted(starts[name]) for name in rules})`,
        'Give `line` another way: `"let name"`. Then see in which round the word turns up.',
        '"call"],   # try adding "let name" ~> "call", "let name"],',
        "'let'",
      ),
      'In the first round, `line` doesn’t know yet what a call starts with. One round later, the news has arrived. The last round finds nothing, and that’s how the program knows it’s done.',
    ),
  ],
  1728: [
    hands(
      'Follow the table',
      'The row is the open name on top of the pile, and the column is the next word. The cell says what to put in its place. If the cell is empty, the sentence is wrong.',
      sim(
        'tablewalk',
        {},
        'With the rules for sums, find a wrong sentence that the machine only notices at the *sixth* word or later.',
        'stuck=1 late>=5 sums=1',
      ),
    ),
    hands(
      'No functions at all',
      'Here, the whole language is in a table, and the program below it never changes. It takes the top of the pile, looks at the next word, and does what the table says.',
      js(
        `const table = {
  'show flash': 'line show',
  'show end': '',
  'line flash': 'flash number',
  // try adding: 'show dark': 'line show', 'line dark': 'dark number'
}
const pile = ['end', 'show']
const words = 'flash number dark number end'.split(' ')

while (pile.length) {
  const top = pile.pop(), next = words[0]
  console.log(top.padEnd(8), '| next:', next)
  if (top === next) words.shift()
  else pile.push(...look(table, top, next))
}
console.log('That was a sentence.')`,
        'The table doesn’t know the word `dark`. Take the `//` away and keep the two entries.',
        "// try adding: 'show dark': 'line show', 'line dark': 'dark number' ~> 'show dark': 'line show', 'line dark': 'dark number'",
        'That was a sentence.',
        `const look = (table, top, next) => {
  const way = table[top + ' ' + next]
  if (way === undefined) throw 'There’s no entry for ' + top + ' and ' + next
  return way.split(' ').filter(Boolean).reverse()
}
`,
      ),
      'You taught it a new word without touching the loop. That’s why tools can make parsers: they only have to print a table.',
    ),
  ],
  1729: [
    hands(
      'Break both circles',
      'The arrows show which function would be called first by which other one. A red circle never ends, because nobody reads a word on the way. There are two of them in these rules.',
      sim(
        'whofirst',
        {},
        'Rewrite the rules so that *nobody* goes in circles, and all eight sentences are still judged correctly. A new name for what comes after can help.',
        'loops=0 right=8',
      ),
    ),
    hands(
      'Until the memory is full',
      'The first function follows the rule `sum → sum - number` to the letter. The second says the same thing in another way: a number, and then as many `- number` as there are.',
      js(
        `const asWritten = (words) => {
  const left = asWritten(words)     // a sum starts with a sum …
  words.shift()
  return left - words.shift()
}
const asLoop = (words) => {
  let left = words.shift()
  while (words.shift() === '-') left = left - words.shift()
  return left
}

const read = asWritten              // try asLoop
try {
  console.log('10 - 4 - 3 =', read([10, '-', 4, '-', 3]))
} catch (problem) {
  console.log('Crashed:', problem.message)
}`,
        'Use `asLoop` instead.',
        'const read = asWritten              // try asLoop ~> const read = asLoop',
        '10 - 4 - 3 = 3',
      ),
      'The first one never took a single word. It asked itself, and then itself again. And look at the result of the second: it’s 3, not 9. The loop groups from the left, just as the rule wanted.',
    ),
  ],
  1730: [
    hands(
      'Pull a new sign into place',
      'Nel wants a new sign, @, for “the bigger of the two”. Every sign has two numbers, one for each side. If a number stands between two signs, the higher pull gets it.',
      sim(
        'tugofwar',
        {},
        'As it is, `4 @ 1 * 3 + 2` gives 14. Change the pull of the @ until the result is *5*.',
        'result=5 same=1',
      ),
    ),
    hands(
      'Twelve lines for all signs',
      'This is the heart of a real expression parser. `read` takes a number, and then keeps going as long as the next sign pulls harder than the one it was called from.',
      python(
        `pull = {"+": 1, "-": 1, "*": 2, "^": 3}    # try "+": 3, "*": 1

def read(least):
    left = words.pop(0)
    while words and pull[words[0]] > least:
        sign = words.pop(0)
        right = read(pull[sign])
        left = "(" + left + " " + sign + " " + right + ")"
    return left

for line in ["2 + 3 * 4", "2 * 3 + 4", "9 - 4 - 3"]:
    words = line.split()
    print(line, " is read as ", read(0))`,
        'Turn the world around: give the plus a 3, and the times a 1.',
        '{"+": 1, "-": 1, "*": 2, "^": 3}    # try "+": 3, "*": 1 ~> {"+": 3, "-": 1, "*": 1, "^": 3}',
        '((2 + 3) * 4)',
      ),
      'No new function, no new rule, only two numbers. JavaScript engines and many small languages read their expressions like this.',
    ),
  ],
  1731: [
    hands(
      'Try less often',
      'These rules are tried in order, and the parser goes back when something doesn’t fit. The table counts how often each rule was tried at each word. First of all, `f ( 2 )` isn’t even read to the end.',
      sim(
        'trynotes',
        {},
        'Read a sentence with at least *five* brackets inside each other to the end, with no more than *120* tries.',
        'fits=1 deep>=5 tries<=120',
      ),
    ),
    hands(
      'What Minnow makes of it',
      'Now a parser that’s finished. Minnow reads its lines with one function per rule, and its expressions with pulling numbers. Look at the tree it hands to the next desk.',
      minnow(
        `let fog = 4
let gap = 2

flash(fog + 2 * gap)    // try (fog + 2) * gap
if fog > 3 && gap < 3 {
  dark(gap)
}`,
        'Put brackets around `fog + 2`, and find the place in the tree that has changed.',
        'flash(fog + 2 * gap)    // try (fog + 2) * gap ~> flash((fog + 2) * gap)',
        'light 12',
        '@see tree\n',
      ),
      'The brackets themselves are gone from the tree. They’ve done their job: they moved the `+` below the `*`.',
    ),
  ],
} as Record<number, [Page, Page]>
