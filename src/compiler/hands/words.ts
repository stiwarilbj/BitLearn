import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  1710: [
    hands(
      'Cut it yourself',
      'Tap between two characters to make a cut. Each piece shows what kind of word it is, if it’s one at all.',
      sim(
        'cutmarks',
        {},
        'Cut the *third* line so that every piece is a word, and use as few pieces as possible.',
        'line=3 fine=1',
      ),
    ),
    hands(
      'Two ways to cut a line',
      'First at the spaces, which is one short command. Then with a pattern that says “letters and digits, or any single sign”.',
      js(
        `const line = 'let long=2*beats'

const pieces = line.split(' ')  // try line.match(/\\w+|\\S/g)

console.log(pieces.length, 'pieces')
pieces.forEach((piece) => {
  const kind = /^\\d/.test(piece) ? 'number'
    : /^\\w/.test(piece) ? 'name or word' : 'sign'
  console.log(piece, '→', kind)
})`,
        'Cut with the pattern `/\\w+|\\S/g` instead.',
        "line.split(' ')  // try line.match(/\\w+|\\S/g) ~> line.match(/\\w+|\\S/g)",
        '6 pieces',
      ),
      'Splitting at spaces depends on how tidy somebody typed. The pattern doesn’t care. Remove every space from the line except the first, and the result is the same.',
    ),
  ],
  1711: [
    hands(
      'Build a pattern',
      'The buttons add a piece to the end of the pattern, and you can also type. Each sample below tells you whether it fits.',
      sim(
        'patternkit',
        {},
        'Describe *numbers with or without a point*. All ten samples have to be right. A hint: brackets make a group, and a group can be “maybe”.',
        'point=1 right=10',
      ),
    ),
    hands(
      'Add up the shopping',
      'Nel’s shopping list is plain text. One pattern finds all the prices, and then the program can add them.',
      js(
        `const list = 'rope 12.50, tea 3, lamp oil 8.25'

const price = /\\d+/g        // try /\\d+(\\.\\d+)?/g

const found = list.match(price)
const total = found.reduce((sum, p) => sum + Number(p), 0)
console.log('found:', found.join(' and '))
console.log('total:', total)`,
        'That’s far too much for a rope. Allow a point with more digits behind it.',
        'const price = /\\d+/g        // try /\\d+(\\.\\d+)?/g ~> const price = /\\d+(\\.\\d+)?/g',
        'total: 23.75',
      ),
      'The first pattern isn’t broken. It found every whole number, exactly as it was told. In 12.50, there happen to be two of them.',
    ),
  ],
  1712: [
    hands(
      'Repair the map',
      'Somebody drew a map for numbers and made two mistakes. Walk a few texts through it. You can tap a circle to make it an end or not, and tap an arrow in the list to send it somewhere else.',
      sim('wordwalk', {}, 'Get all *eight* texts right.', 'right=8'),
    ),
    hands(
      'The map as a table',
      'Here’s the same map in Python. `roads` says where each kind of character leads. The walk itself is three lines long.',
      python(
        `roads = {("start", "digit"): "whole",
         ("whole", "digit"): "whole",
         ("whole", "point"): "point",
         ("point", "digit"): "part",
         ("part", "digit"): "part"}
ends = ["whole", "part"]        # try adding "point"

def is_number(text):
    place = "start"
    for letter in text:
        place = roads.get((place, kind(letter)), "stuck")
    return place in ends

for text in ["7", "3.14", "3.", "1.2.3"]:
    print(text, is_number(text))`,
        'Python itself accepts `3.` as a number. Allow the walk to end at `"point"` too.',
        'ends = ["whole", "part"]        # try adding "point" ~> ends = ["whole", "part", "point"]',
        '3. True',
        `def kind(letter):
    return "digit" if letter.isdigit() else "point" if letter == "." else "other"
`,
      ),
      'You changed the language without touching the program. That’s the charm of a table.',
    ),
  ],
  1713: [
    hands(
      'Switch on every light',
      'Pick a pattern, type a text of a’s and b’s, and read it letter by letter. The two bars below compare taking all roads at once with trying them one by one.',
      sim(
        'twolights',
        {},
        'Find a pattern and a text where one road at a time needs over *1,000* visits, while all at once needs fewer than 40.',
        'tries>1000 looks<40',
      ),
    ),
    hands(
      'A set of places',
      'In a program, “several lights” is just a set. For every letter, collect all places you can reach from the ones you have.',
      python(
        `roads = {"start": {"a": ["start", "saw a"], "b": ["start"]},
         "saw a": {"b": ["saw ab"]},
         "saw ab": {"b": ["end"]},
         "end": {}}

here = {"start"}
for letter in "aabb":       # try "abba"
    here = {goal for place in here
            for goal in roads[place].get(letter, [])}
    print(letter, "→", ", ".join(sorted(here)))

print("does it fit?", "end" in here)`,
        'Read `"abba"` instead.',
        'for letter in "aabb":       # try "abba" ~> for letter in "abba":',
        'does it fit? False',
      ),
      'After three letters, “abba” looked perfect. The last a put out the light at the end, and only a new beginning was left.',
    ),
  ],
  1714: [
    hands(
      'Name the crowds',
      'Each step answers one question: if this whole crowd reads this letter, who’s lit afterward? New crowds get a name and a line of their own.',
      sim(
        'crowdname',
        {},
        'Finish the map for `(a|b)*abb`. Then write a pattern whose finished map has at least *four more* circles than the first one.',
        'done=1 more>=4',
      ),
    ),
    hands(
      'Watch it explode',
      'The pattern says: an a, and after it exactly `letters_after` more letters. The loop collects crowds until no new one turns up.',
      python(
        `letters_after = 2      # try 7
roads = build_map(letters_after)

crowds = [frozenset(["start"])]
for crowd in crowds:   # the list grows while we walk along it
    for letter in "ab":
        goal = after(crowd, letter)
        if goal not in crowds:
            crowds.append(goal)

print("circles on the first map:", len(roads))
print("circles on the new map:  ", len(crowds))`,
        'Ask for `7` letters after the a.',
        'letters_after = 2      # try 7 ~> letters_after = 7',
        'circles on the new map:   256',
        `def build_map(n):
    roads = {"start": {"a": ["start", 0], "b": ["start"]}}
    for i in range(n):
        roads[i] = {"a": [i + 1], "b": [i + 1]}
    roads[n] = {}
    return roads

def after(crowd, letter):
    return frozenset(g for p in crowd for g in roads[p].get(letter, []))
`,
      ),
      'One more letter doubles the map each time. That’s why clever search tools only build the circles that a text really visits.',
    ),
  ],
  1715: [
    hands(
      'Merge what’s the same',
      'Tap two circles. If there’s a text that tells them apart, you’ll see it. If there isn’t, they become one.',
      sim('samecircles', {}, 'Get the map down to *three* circles.', 'circles=3'),
    ),
    hands(
      'Compare the futures',
      'For each circle, the program writes down its answers to all short texts. Circles with the same answers go into one group.',
      js(
        `const roads = { A: 'BC', B: 'DE', C: 'BC',
                D: 'DE', E: 'FB', F: 'FB' }  // with a, with b
const ends = ['E', 'F']
const longest = 0            // try 1

const groups = {}
for (const circle in roads) {
  const answers = textsUpTo(longest).map((text) => {
    let at = circle
    for (const letter of text) at = roads[at]['ab'.indexOf(letter)]
    return ends.includes(at) ? 'yes' : 'no'
  })
  ;(groups[answers.join(' ')] ??= []).push(circle)
}
console.table(Object.entries(groups).map(([answers, circles]) =>
  ({ circles: circles.join(' '), answers })))`,
        'With no letters at all, you only see who’s an end. Allow texts with up to `1` letter.',
        'const longest = 0            // try 1 ~> const longest = 1',
        'A C',
        `const textsUpTo = (n) => n ? [...textsUpTo(n - 1), ...textsUpTo(n - 1)
  .filter((t) => t.length === n - 1).flatMap((t) => [t + 'a', t + 'b'])] : ['']
`,
      ),
      'Three groups. Now try longer texts, up to 4 letters. The answers get longer, but nobody splits anymore, and so nobody ever will.',
    ),
  ],
  1716: [
    hands(
      'Who gets the next letters?',
      'Every rule would like to cut the next piece. You decide who wins: the first rule that fits, or the one that can take the most. The order of the rules is yours, too.',
      sim(
        'munch',
        {},
        'Read `if iffy <= if2` as it was meant: a word, a name, one sign, and a name.',
        'right=1',
      ),
    ),
    hands(
      'A lexer you can read',
      'Five rules and a short loop. In JavaScript, a pattern with a `y` at the end only looks at one spot, the one in `lastIndex`. That makes it perfect for cutting.',
      js(
        `const rules = [
  ['word', /if|let/y],       // try /(if|let)\\b/y
  ['name', /[a-z]\\w*/y],
  ['number', /\\d+/y],
  ['sign', /<=|<|=/y],
  ['space', /\\s+/y],
]
const text = 'let letters = 3'

let at = 0
while (at < text.length) {
  const [kind, rule] = rules.find(([, rule]) => {
    rule.lastIndex = at
    return rule.test(text)   // moves lastIndex to the end
  })
  if (kind !== 'space')
    console.log(kind + ':', text.slice(at, rule.lastIndex))
  at = rule.lastIndex
}`,
        'The first rule that fits wins, so “letters” falls apart. Add `\\b`, the edge of a word, to the first rule.',
        '/if|let/y],       // try /(if|let)\\b/y ~> /(if|let)\\b/y],',
        'name: letters',
      ),
      'The other cure would be to try all rules and keep the longest. Both give the same words here.',
    ),
  ],
  1717: [
    hands(
      'Push lines around',
      'Move the lines in and out, and see what the lexer tells the next desk. The pile remembers all depths that are still open.',
      sim(
        'indents',
        {},
        'Let the last line close *two* blocks at once. Then find a depth for it that makes no sense to anybody.',
        'wrong=1',
      ),
    ),
    hands(
      'Python’s trick, in Python',
      'This is close to what Python does with your files. For each line, the depth is compared with the top of the pile.',
      python(
        `depths = [0]
for line in program:
    spaces = len(line) - len(line.lstrip())
    if spaces > depths[-1]:
        depths.append(spaces)
        print("INDENT")
    if spaces < depths[-1]:      # try while
        depths.pop()
        print("DEDENT")
    print("    ", line.strip())

print("still open:", len(depths) - 1)`,
        'The last line ends two blocks, but only one DEDENT comes out. Turn the second `if` into a `while`.',
        'if spaces < depths[-1]:      # try while ~> while spaces < depths[-1]:',
        'still open: 0',
        `program = ["while fog:",
           "    if ship_near:",
           "        flash(3)",
           "ring(bell)"]
`,
      ),
      'One word, and the block that never closed is closed. Mistakes like this one are hard to find, because the program that goes wrong is always somebody else’s.',
    ),
  ],
} as Record<number, [Page, Page]>
