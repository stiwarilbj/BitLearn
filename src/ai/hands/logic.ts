import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1105: [
    hands(
      'Which worlds are left?',
      'Each row is a possible world. On the left, write down what you know, one sentence per line. Every sentence crosses out some of the worlds. You can use *and*, *or*, *not* and `->` for “if … then”.',
      sim(
        'truth',
        { known: 'jacket or car', ask: 'car' },
        'Add one more sentence, so that it’s certain that the key is in the car.',
        'follows=1',
      ),
    ),
    hands(
      'Cross out worlds with a program',
      'Three friends and a party. The program goes through all eight worlds and keeps those in which every sentence holds. What’s the same in all of them is certain.',
      python(
        `known = [
    lambda ana, ben, cy: ana or ben,         # one of them comes
    lambda ana, ben, cy: not ana or cy,      # if Ana, then Cy
    # try adding: not ben
]

left = []
for ana in (True, False):
    for ben in (True, False):
        for cy in (True, False):
            if all(says(ana, ben, cy) for says in known):
                left.append((ana, ben, cy))

print("worlds left:", len(left))
for i, name in enumerate(["Ana", "Ben", "Cy"]):
    values = {world[i] for world in left}
    if len(values) == 2:
        print(name, "- can't tell")
    else:
        print(name, "- certain:", values.pop())`,
        'Add that Ben isn’t coming: `not ben`.',
        '# try adding: not ben ~> lambda ana, ben, cy: not ben,',
        'Cy - certain: True',
      ),
    ),
  ],
  1106: [
    hands(
      'A bike that won’t go',
      'Check off what you can see. Then let the rules work: each new fact can wake up the next one. You can also write rules of your own.',
      sim(
        'rules',
        { kit: 'bike', way: 'forward', goal: 'go to the shop' },
        'Find a combination in which the bike has to go to the shop.',
        'reached=1',
      ),
    ),
    hands(
      'The engine in twelve lines',
      'It goes through all the rules until nothing new comes up. Notice that it doesn’t know anything about coffee. All the knowledge is in the rules.',
      js(
        `const rules = [
  { when: ['no light', 'plugged in'], then: 'fuse is blown' },
  { when: ['no light', 'not plugged in'], then: 'plug it in' },
  { when: ['fuse is blown'], then: 'replace the fuse' },
  { when: ['light', 'no water'], then: 'fill the tank' },
]
const facts = ['light', 'no water'] // try 'no light', 'plugged in'

let news = true
while (news) {
  news = false
  for (const rule of rules) {
    const fits = rule.when.every((f) => facts.includes(f))
    if (!fits || facts.includes(rule.then)) continue
    facts.push(rule.then) // a new fact can wake up other rules
    console.log(rule.when.join(' and ') + ' -> ' + rule.then)
    news = true
  }
}`,
        "The machine is `'plugged in'`, but there’s `'no light'`.",
        "['light', 'no water'] // ~> ['no light', 'plugged in'] //",
        'fuse is blown -> replace the fuse',
      ),
    ),
  ],
  1107: [
    hands(
      'Is it a tiger?',
      'The program starts with the question and only asks you for what it needs. Answer it. If you say no early enough, it gives up quickly.',
      sim(
        'rules',
        { kit: 'animal', way: 'back', goal: 'tiger' },
        'Answer in such a way that it can prove: it’s a tiger.',
        'goal=1',
      ),
    ),
    hands(
      'A function that asks itself',
      'To prove something, prove everything the rule needs. That’s why the function calls itself. The indentation shows how deep it is.',
      python(
        `needs = {"tiger": ["hunter", "stripes"],
         "hunter": ["mammal", "eats meat"],
         "mammal": ["milk"]}
seen = ["milk", "eats meat"]  # try adding "stripes"

def prove(what, depth=0):
    space = "  " * depth
    if what in needs:
        print(space + what + "? I need", needs[what])
        # All parts have to be proven, one after another.
        ok = all(prove(part, depth + 1) for part in needs[what])
    else:
        ok = what in seen
    print(space + what, "- yes" if ok else "- no")
    return ok

prove("tiger")`,
        'You’ve also seen `"stripes"`.',
        '["milk", "eats meat"] ~> ["milk", "eats meat", "stripes"]',
        '/\\ntiger - yes/',
      ),
    ),
  ],
  1108: [
    hands(
      'Not a single guess',
      'A number tells you how many mines are next to it. “If there were a mine here, there’d be too many” is a proof by contradiction. This field can be solved like that from start to finish.',
      sim(
        'mines',
        { seed: 1 },
        'Open all safe squares. “Open one that’s safe” shows you what’s already certain.',
        'won=1',
      ),
    ),
    hands(
      'Is there a world for this?',
      'Each line is a wish for a dinner party. The program looks for a guest list that makes everyone happy. If there isn’t one, the wishes contradict each other.',
      python(
        `people = ["Ana", "Ben", "Cy", "Dee"]
# A wish is fulfilled if one part of it is true.
wishes = [["Ana", "Ben"],            # Ana or Ben comes
          ["not Ana", "Cy"],         # not Ana, or Cy, too
          ["not Cy", "not Dee"],
          ["Dee"]]                   # try adding ["not Ben"]

def true_in(part, guests):
    if part.startswith("not "):
        return part[4:] not in guests
    return part in guests

for number in range(2 ** len(people)):
    guests = [p for i, p in enumerate(people) if number >> i & 1]
    if all(any(true_in(part, guests) for part in wish)
           for wish in wishes):
        print("This works:", guests)
        break
else:
    print("Contradiction: nothing works")`,
        'Add the wish `["not Ben"]`.',
        '["Dee"]]  ~> ["Dee"], ["not Ben"]]  ',
        'Contradiction: nothing works',
      ),
    ),
  ],
  1109: [
    hands(
      'For each, and for some',
      'JavaScript knows both words. `every` means “for each”, and `some` means “there’s at least one”. The first line asks for everybody, the second one for somebody.',
      js(
        `const people = [
  { name: 'Ana', student: true, pays: 5 },
  { name: 'Ben', student: false, pays: 9 },
  { name: 'Cy', student: true, pays: 9 }, // try 5
]
// For each x: if x is a student, x pays less than 9
const holds = people.every((x) => !x.student || x.pays < 9)
console.log('All students pay less:', holds)

// There's an x: x isn't a student and pays 9
const someone = people.some((x) => !x.student && x.pays === 9)
console.log('Somebody pays full price:', someone)

if (!holds) {
  const x = people.find((x) => x.student && x.pays >= 9)
  console.log('Because of ' + x.name)
}`,
        'Give Cy the student price: `5`.',
        "{ name: 'Cy', student: true, pays: 9 } ~> { name: 'Cy', student: true, pays: 5 }",
        'All students pay less: true',
      ),
    ),
    hands(
      'Who’s a grandparent?',
      'The rule has three unknowns: x, y and z. The database looks for everything that fits. The same y has to turn up in both facts, and that’s the whole trick.',
      sql(
        `-- x is a parent of y, and y is a parent of z
SELECT a.parent AS x, a.child AS y, b.child AS z
FROM parents a
JOIN parents b ON b.parent = a.child
WHERE a.parent = 'Ana'   -- try 'Ben'`,
        "Ask for Ben’s grandchildren: `'Ben'`.",
        "WHERE a.parent = 'Ana' ~> WHERE a.parent = 'Ben'",
        'Ben | Dee | Gus',
        'parents(parent, child): Ana, Ben; Ana, Cy; Ben, Dee; Ben, Eli; Cy, Fay; Dee, Gus',
      ),
    ),
  ],
  1110: [
    hands(
      'Follow the arrows',
      'Only direct facts are in the table. The query follows “is in” from one to the next, for as long as there’s something to follow.',
      sql(
        `-- Everything the Eiffel Tower is in, step by step
WITH RECURSIVE inside(place, steps) AS (
  SELECT 'Eiffel Tower', 0
  UNION ALL
  SELECT facts.whom, steps + 1
  FROM inside
  JOIN facts ON facts.who = inside.place
            AND facts.what = 'is in'
)
SELECT * FROM inside WHERE steps > 0`,
        "Ask the same thing about `'Big Ben'`.",
        "'Eiffel Tower', 0 ~> 'Big Ben', 0",
        'England | 2',
        'facts(who, what, whom): Eiffel Tower, is in, Paris; Paris, is in, France; France, is in, Europe; Big Ben, is in, London; London, is in, England; England, is in, Europe; Paris, lies on, Seine',
      ),
    ),
    hands(
      'Ask the parent',
      'A robin has just one entry of its own. For everything else, it asks what it’s a kind of. Exceptions work, too: whoever has their own answer doesn’t ask any further.',
      python(
        `kind_of = {"robin": "bird", "penguin": "bird",
           "bird": "animal"}
facts = {"robin": {"color": "red"},
         "penguin": {"flies": "no"},
         "bird": {"flies": "yes", "legs": "2"},
         "animal": {"breathes": "yes"}}

def ask(thing, question):
    while thing:
        print("  look at", thing)
        if question in facts[thing]:
            return facts[thing][question]
        thing = kind_of.get(thing)   # one level up
    return "nobody knows"

print("breathes:", ask("robin", "breathes"))
print("flies:", ask("robin", "flies"))  # try "penguin"`,
        'Ask whether a `"penguin"` flies.',
        'ask("robin", "flies") ~> ask("penguin", "flies")',
        'flies: no',
      ),
    ),
  ],
  1111: [
    hands(
      'Rules and their exceptions',
      'Every rule says how specific it is, by the number of things it needs. The most specific one that fits makes the decision, no matter where it is in the list.',
      js(
        `const rules = [
  { when: ['bird'], says: 'flies' },
  { when: ['bird', 'penguin'], says: 'does not fly' },
  { when: ['bird', 'penguin', 'jetpack'], says: 'flies, fast' },
]
const tweety = ['bird'] // try adding 'penguin'

const fits = rules.filter((r) =>
  r.when.every((fact) => tweety.includes(fact)))

// The one that needs the most facts is the most specific
fits.sort((a, b) => b.when.length - a.when.length)

console.log('Tweety: ' + tweety.join(', '))
for (const r of fits) console.log('  could say: ' + r.says)
console.log('Decision: ' + fits[0].says)`,
        "Tweety turns out to be a `'penguin'`.",
        "const tweety = ['bird'] ~> const tweety = ['bird', 'penguin']",
        'Decision: does not fly',
      ),
    ),
    hands(
      'What does shipping cost?',
      'An exception to an exception to a rule. In CSS, by the way, it works the same way: the more specific selector wins. Here’s the shop’s version.',
      python(
        `order = {"total": 80, "item": "book", "member": False}
# try "item": "sofa"

def shipping(order):
    # From special to general: the first one that fits wins.
    if order["item"] == "sofa" and order["member"]:
        return 0, "furniture, but a member"
    if order["item"] == "sofa":
        return 79, "furniture"
    if order["total"] >= 50:
        return 0, "above 50 dollars"
    return 6, "the usual price"

dollars, reason = shipping(order)
print("shipping:", dollars)
print("because:", reason)`,
        'Order a `"sofa"`.',
        '"item": "book" ~> "item": "sofa"',
        'because: furniture',
      ),
    ),
  ],
  1112: [
    hands(
      'Help with the rent',
      'Here’s a small version of the city’s rules. The program works backward from the goal, asks you what it needs, and gives you its reasons at the end.',
      sim(
        'rules',
        { kit: 'benefit', way: 'back', goal: 'gets a bonus' },
        'Answer as somebody who gets the bonus, and read the reasons.',
        'goal=1',
      ),
    ),
    hands(
      'Which limit applied in June?',
      'Every rule has a date from which it applies. The program takes the one that was valid on the day of the application, not today’s.',
      js(
        `const limits = [ // income limit, valid from
  { from: '2026-01-01', limit: 2400 },
  { from: '2026-07-01', limit: 2700 },
]
const application = { date: '2026-06-20', income: 2550 }
// try '2026-07-02'

// The last rule that had already started on that day
const rule = limits
  .filter((r) => r.from <= application.date)
  .at(-1)
const ok = application.income <= rule.limit

console.log(ok ? 'approved' : 'refused')
console.log('Reason: the income is ' + application.income
  + ', and the limit since ' + rule.from + ' is ' + rule.limit)`,
        "Hand in the application on `'2026-07-02'`.",
        "date: '2026-06-20' ~> date: '2026-07-02'",
        'approved',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
