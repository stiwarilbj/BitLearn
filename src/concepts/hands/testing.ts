import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  801: [
    hands(
      'Test right at the edge',
      'Most mistakes sit exactly where a rule changes. So take three values: just below it, exactly on it, and just above.',
      python(
        `def free_shipping(price):
    """From 50 dollars on, shipping is free."""
    return price > 50  # try >=

# (price, what the rule promises)
tests = [(49, False), (50, True), (51, True)]

wrong = 0
for price, expected in tests:
    ok = free_shipping(price) == expected
    wrong += not ok
    print(price, "ok" if ok else "WRONG")

# With 20 and 80, nobody would have noticed.
print("all good" if not wrong else str(wrong) + " mistake")`,
        'Repair the rule: use `>=`.',
        'return price > 50 ~> return price >= 50',
        'all good',
      ),
    ),
    hands(
      'The smallest test that finds it',
      'A small test is quick and says exactly where it hurts. A large one tests more at once, but it’s slow and only says that something is wrong.',
      js(
        `const bug = 'wrong sum' // try 'broken wiring'

const add = (a, b) => (bug === 'wrong sum' ? a - b : a + b)
const page = (a, b) =>
  bug === 'broken wiring' ? 'nothing' : String(add(a, b))

// Only this one function, done in no time
const small = add(2, 3) === 5
// All the way through, like a visitor
const large = page(2, 3) === '5'

const say = (ok, hint) => (ok ? 'finds nothing' : 'finds it, ' + hint)
console.log('small test:', say(small, 'and it is in add()'))
console.log('large test:', say(large, 'somewhere'))`,
        "Look for a mistake in the connection: `'broken wiring'`.",
        "const bug = 'wrong sum' ~> const bug = 'broken wiring'",
        'small test: finds nothing',
      ),
    ),
  ],
  802: [
    hands(
      'The stand-in who always nods',
      'A mock plays the part of the database. It’s quick, but it only does what you taught it. The real one also says no sometimes.',
      python(
        `class Mock:
    def add(self, email):
        return "ok"  # always, whatever you do

class Real:
    def __init__(self):
        self.emails = set()
    def add(self, email):
        if email in self.emails:
            raise ValueError("this email exists already")
        self.emails.add(email)
        return "ok"

database = Mock()  # try Real()
try:
    database.add("ann@mail.org")
    database.add("ann@mail.org")  # a double click
    print("test passed")
except ValueError as error:
    # Better to hear it here than from a customer.
    print("test failed:", error)`,
        'Test with the real rules: `database = Real()`.',
        'database = Mock() ~> database = Real()',
        'test failed',
      ),
    ),
    hands(
      'A tiny real database',
      'Your test can start a fresh, real database, try it out and throw it away. Then the real rules apply.',
      sql(
        `-- 1. Start clean, so that no old test gets in the way.
DROP TABLE IF EXISTS people;
CREATE TABLE people (email TEXT UNIQUE);

-- 2. Do the same thing twice.
INSERT OR IGNORE INTO people VALUES ('ann@mail.org');
INSERT OR IGNORE INTO people VALUES ('ann@mail.org');

-- 3. How many are really in there?
SELECT 'people' AS what, COUNT(*) AS n FROM people;`,
        'Take away the rule: remove `UNIQUE`.',
        'email TEXT UNIQUE ~> email TEXT',
        'people | 2',
      ),
    ),
  ],
  803: [
    hands(
      'Let the computer look for it',
      'You don’t need to know the right answer to test a sort. A rule is enough: the result has to be in order and must contain as many items as before. The program tries random lists.',
      python(
        `import random

def my_sort(items):
    return sorted(set(items))  # try sorted(items)

for test in range(100):
    items = [random.randint(1, 9)
             for i in range(random.randint(0, 5))]
    result = my_sort(items)
    if len(result) != len(items):
        print("test", test, "broke the rule")
        print(items, "→", result)
        break
else:
    print("100 random tests, no problem found")`,
        'Look at the failing list: doubles disappear. Leave out the `set`.',
        'sorted(set(items))  # try sorted(items) ~> sorted(items)',
        'no problem found',
      ),
    ),
    hands(
      'What must always be true?',
      'For sorting, you don’t need any examples. Two rules are enough: the result goes up, and it contains the same things as before.',
      js(
        `const mySort = (list) => [...list].sort((a, b) => a - b)
// try [...new Set(list)] here ↑
let found = null
for (let n = 0; n < 200 && !found; n++) {
  const list = Array.from({ length: n % 6 }, (_, i) => (n * 7 + i) % 4)
  const out = mySort(list)
  // Rule 1: it never goes down. Rule 2: nothing is lost.
  const goesUp = out.every((x, i) => i === 0 || out[i - 1] <= x)
  const complete = out.length === list.length
  if (!goesUp) found = ['wrong order', list, out]
  if (!complete) found = ['something is missing', list, out]
}
console.log(found ? found.join(' | ') : '200 lists, both rules held')`,
        'Break it: throw out doubles with `new Set(list)`.',
        '[...list].sort ~> [...new Set(list)].sort',
        'something is missing',
      ),
    ),
  ],
  804: [
    hands(
      'Don’t wait, ask',
      'A fixed pause is sometimes too short and mostly too long. Ask again and again if it’s done, and you’re right every time.',
      python(
        `how = "sleep"  # try "ask"
takes = [40, 90, 60, 130, 80]  # ms, different each time
pause = 100

failed, waited = 0, 0
for ms in takes:
    if how == "sleep":
        waited += pause
        failed += ms > pause  # looked too early
    else:
        # Every 10 ms: are you done?
        checks = -(-ms // 10)
        waited += checks * 10

print("failed:", failed, "of", len(takes))
print("waited:", waited, "ms")
# A test that sometimes fails is soon ignored by everyone.`,
        'Ask instead of sleeping: `how = "ask"`.',
        'how = "sleep" ~> how = "ask"',
        'failed: 0',
      ),
    ),
    hands(
      'Every time, and without guessing',
      'Several runs of the same test, each one a bit slower or faster.',
      lab('Get through all the runs without looking too early.'),
    ),
  ],
  805: [
    hands(
      'Two seconds, but hardly any work',
      'A request takes two seconds. The processor only worked for 40 ms of it. So where did the rest go?',
      python(
        `total = 2000  # ms
known = {
    "calculating": 40,
    "network": 100,
    "database": 0,  # measured it: try 1800
}

unexplained = total - sum(known.values())
known["unexplained"] = unexplained
chart(known, "ms")

print("unexplained:", unexplained, "ms")
# A faster processor would save you 20 ms here, at best.
print("processor busy:", 100 * known["calculating"] // total, "%")`,
        'Add the missing part: `"database": 1800`.',
        '"database": 0 ~> "database": 1800',
        'unexplained: 60 ms',
      ),
    ),
    hands(
      'Close the gap',
      'The trace doesn’t explain all of the time yet. One wait is still missing.',
      lab('Set the wait for the database so that the whole time is explained.'),
    ),
  ],
  806: [
    hands(
      'Always in the middle',
      'One of 64 versions broke something. If you always test the one in the middle, half of them drop out each time.',
      python(
        `versions = 64  # try 1000
broken_since = 42  # nobody knows this yet

good, bad, tests = 0, versions, 0
while bad - good > 1:
    middle = (good + bad) // 2
    tests += 1
    if middle >= broken_since:
        bad = middle
    else:
        good = middle
    print("test", middle, "-> between", good, "and", bad)

print("it broke in version", bad)
# Trying one after another would take up to that many.
print("tests:", tests)`,
        'Take `1000` versions.',
        'versions = 64 ~> versions = 1000',
        'tests: 10',
      ),
    ),
    hands(
      'Where do you start?',
      'Between a good version and a bad one, there are a few others. Which one tells you the most?',
      lab('Choose the version that leaves two halves of the same size.'),
    ),
  ],
  807: [
    hands(
      'The average of the averages',
      'A server with 900 requests counts more than one with 100. If you simply take the middle of both numbers, you get something that isn’t true.',
      python(
        `weighted = False  # try True
servers = {"A": (900, 10), "B": (100, 110)}  # requests, ms

if weighted:
    # First add up everything, then divide.
    time = sum(n * ms for n, ms in servers.values())
    average = time / sum(n for n, ms in servers.values())
else:
    average = sum(ms for n, ms in servers.values()) / 2

print("average:", average, "ms")
print("really waited:", 900 * 10 + 100 * 110, "ms in total")
print("with this average:", round(average * 1000), "ms")`,
        'Count them right: set `weighted` to `True`.',
        'weighted = False ~> weighted = True',
        'average: 20.0 ms',
      ),
    ),
    hands(
      'Exactly 28',
      'There are a few slow requests. The more fast ones you add, the lower the average gets.',
      lab('Get the average to exactly 28 ms.'),
    ),
  ],
  808: [
    hands(
      'Was it really the new version?',
      'Since the update, everything’s been slower. But maybe there are just more visitors today. So compare old and new at the same moment.',
      python(
        `compare = "yesterday"  # try "now"
# ms, today is a busy day for everyone
old = {"yesterday": 100, "now": 180}
new = {"now": 200}

before = old[compare]
print("old version,", compare + ":", before, "ms")
print("new version, now:", new["now"], "ms")

# Only what differs at the same moment comes from the update.
print("caused by the update:", new["now"] - before, "ms")
print("caused by the busy day:",
      old["now"] - old["yesterday"], "ms")`,
        'Compare at the same time: `compare = "now"`.',
        'compare = "yesterday" ~> compare = "now"',
        'caused by the update: 20 ms',
      ),
    ),
    hands(
      'Which part got slower?',
      'The whole thing takes 140 ms longer. Look at each part, before and after.',
      lab('Find the part that explains the 140 ms.'),
    ),
  ],
} as Record<number, [Page, Page]>
