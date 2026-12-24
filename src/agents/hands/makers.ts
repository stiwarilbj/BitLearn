import { hands, sim, type Page } from '../../read/model.ts'
import { python, js, sql, html, shell } from '../../run/model.ts'

export default {
  1041: [
    hands(
      'Read the last line first',
      'An error report can be long. The last line says what happened, and the one before it says where. This little helper picks out both, so the agent doesn’t have to read everything.',
      js(
        `const report = \`Traceback (most recent call last):
  File "shop.py", line 88, in main
  File "price.py", line 12, in price
KeyError: 'total'\`
const lines = report.split('\\n')
const show = lines.length // try 2

// The last lines hold nearly everything that matters.
console.log(lines.slice(-show).join('\\n'))
console.log('---', show, 'of', lines.length, 'lines')`,
        'Show only the last two lines: set `show` to `2`.',
        'show = lines.length // try 2 ~> show = 2',
        '--- 2 of 4 lines',
      ),
    ),
    hands(
      'The agent’s own loop',
      'Here’s the whole cycle in a few lines: try a version, run it, look at the result, and take the next one. Give it enough tries, and it gets there.',
      python(
        `versions = [
    "def double(n): return n + n + n",
    "def double(n): return n ** 2",
    "def double(n): return n * 2",
]
max_tries = 2  # try 3

for number, version in enumerate(versions[:max_tries], 1):
    exec(version)
    result = double(5)  # run it and look
    print("try", number, "gives", result)
    if result == 10:
        print("WORKS, done")
        break`,
        'Allow one more try: set `max_tries` to `3`.',
        'max_tries = 2  # try 3 ~> max_tries = 3',
        'WORKS, done',
      ),
    ),
  ],
  1042: [
    hands(
      'Names with a surprise',
      'The agent should turn names into initials. With the test it has now, it’s satisfied far too soon. Not everyone has two names, and not everybody uses capital letters.',
      sim(
        'repair',
        { project: 'initials', tests: [0] },
        'Choose tests so that the agent’s solution passes all four hidden ones, too.',
        'hidden=4 accepted=1',
      ),
    ),
    hands(
      'Test the edge',
      'Shipping is free from $50 on. This function gets it wrong at exactly one number. The three tests from the middle don’t notice anything.',
      python(
        `def shipping(total):
    return 0 if total > 50 else 5  # free from 50 on

tests = [(10, 5), (30, 5), (90, 0)]  # try adding (50, 0)
for total, expected in tests:
    got = shipping(total)
    print(total, "ok" if got == expected else "WRONG: got " + str(got))`,
        'Add a test right at the edge: `(50, 0)`.',
        'tests = [(10, 5), (30, 5), (90, 0)]  # try adding (50, 0) ~> tests = [(10, 5), (30, 5), (90, 0), (50, 0)]',
        '50 WRONG: got 5',
      ),
    ),
  ],
  1043: [
    hands(
      'Follow the name',
      'You know that the bug is in `price`. Who else uses it? Search for the name with an opening parenthesis, and you’ll find every place where it’s called.',
      shell(
        `printf 'def price(mugs):\\n  return mugs * 10\\n' > price.py
printf 'total = price(5)\\n' > cart.py
printf 'print(price(1))\\n' > sign.py
printf '# the best price in town\\n' > ads.py

grep -n "price" *.py  # try "price("`,
        'Skip the ad: search for `"price("`.',
        'grep -n "price" *.py  # try "price(" ~> grep -n "price(" *.py',
        '/(?<![^])cart[^]*sign/',
      ),
    ),
    hands(
      'Which files belong together?',
      'Files that were often changed at the same time usually have something to do with each other. The history of a project knows this, even if nobody has ever written it down.',
      sql(
        `-- Who was changed together with price.py?
SELECT b.file, COUNT(*) AS times
FROM changes a JOIN changes b ON a.day = b.day
WHERE a.file = 'price' AND b.file <> 'price'
GROUP BY b.file
HAVING times >= 1 -- try 2
ORDER BY times DESC;`,
        'Leave out coincidences: change `1` to `2`.',
        'HAVING times >= 1 -- try 2 ~> HAVING times >= 2',
        '/cart \\| 3(?!\\n)/',
        'changes(day, file): 1, price; 1, cart; 2, price; 2, cart; 3, price; 3, cart; 3, logo; 4, login',
      ),
    ),
  ],
  1044: [
    hands(
      'What did you change?',
      'Before a person looks at it, the agent compares old and new. Only the lines that differ matter. Make a change of your own and watch it show up.',
      python(
        `old = ["def price(n):", "    if n > 5:", "        return n * 8",
       "    return n * 10"]
new = list(old)
new[1] = "    if n > 5:"  # try "    if n >= 5:"

changed = 0
for before, after in zip(old, new):
    if before != after:
        changed += 1
        print("-", before)
        print("+", after)
print(changed, "of", len(old), "lines changed")`,
        'Fix the bug in the second line: `"    if n >= 5:"`.',
        'new[1] = "    if n > 5:"  # try "    if n >= 5:" ~> new[1] = "    if n >= 5:"',
        '1 of 4 lines changed',
      ),
    ),
    hands(
      'One job, one change',
      'This check runs before every hand-over. It looks at which files were touched and complains if some of them had nothing to do with the job.',
      js(
        `const job = { title: 'Fix the discount', about: ['price', 'cart'] }
const touched = ['price.py', 'price_test.py', 'logo.svg', 'login.py']
const kept = touched // try touched.slice(0, 2)

const strangers = kept.filter((file) => {
  // Does the name have anything to do with the job?
  return !job.about.some((word) => file.startsWith(word))
})
console.log(kept.length, 'files for:', job.title)
console.log(strangers.length ? 'WHY? ' + strangers : 'fits the job')`,
        'Hand over only the first two files: `touched.slice(0, 2)`.',
        'kept = touched // try touched.slice(0, 2) ~> kept = touched.slice(0, 2)',
        'fits the job',
      ),
    ),
  ],
  1045: [
    hands(
      'Only the click counts',
      'This time, nothing pops up. Both ways lead to the goal. Compare how long they take when the agent looks again before every action, and when it doesn’t.',
      sim(
        'web',
        { how: 'names', look: true, banner: false },
        'Book the room in at most five seconds, without a wrong click.',
        'booked=1 wrong=0 seconds<=5',
      ),
    ),
    hands(
      'What a program sees',
      'Two buttons that look exactly the same. One is a real button, and the other one only pretends to be. In the list that agents and screen readers use, only one of them exists.',
      html(
        `<style>
  .btn { padding: 10px 18px; border: 2px solid; border-radius: 8px;
    font: 18px sans-serif; background: white; color: black; }
</style>
<button class="btn">Search</button>
<div class="btn" style="display: inline-block">Book</div>
<pre id="list"></pre>
<script>
  // Things a program can recognize as buttons
  const found = [...document.querySelectorAll('button, [role=button]')]
  const names = found.map((b) => b.textContent)
  list.textContent = 'Found: ' + names.join(', ')
  console.log(list.textContent)
</script>`,
        'Tell everyone it’s a button: add `role="button"` to the `<div>`.',
        '<div class="btn" ~> <div role="button" class="btn"',
        'Found: Search, Book',
      ),
    ),
  ],
  1046: [
    hands(
      'The button has a new name',
      'The site has been redesigned, and “Book” is now called “Reserve now”. By its old name, the agent finds nothing. What does it have to do before it clicks?',
      sim(
        'web',
        { how: 'names', look: false, renamed: true },
        'Book the room although the button has a new name.',
        'booked=1 wrong=0 lost=0',
      ),
    ),
    hands(
      'Did it really happen?',
      'The click went through, but the server was busy. An agent that only looks at the click reports a success. One that looks at the page afterward knows better.',
      python(
        `page = {"message": ""}

def click_book():
    page["message"] = "Sorry, please try again"
    return "clicked"

check_after = False  # try True

result = click_book()
if check_after:
    # The page says what the click can't know.
    worked = "booked" in page["message"].lower()
    print("BOOKED" if worked else "NOT BOOKED: " + page["message"])
else:
    print("reports:", result, "so it must be booked")`,
        'Look at the page afterward: set `check_after` to `True`.',
        'check_after = False  # try True ~> check_after = True',
        'NOT BOOKED',
      ),
    ),
  ],
  1047: [
    hands(
      'Who does what?',
      'Every step of a booking goes through this function. It decides whether the agent may go on alone. Add the step that’s missing on the list for people.',
      js(
        `const steps = ['search', 'fill in name', 'accept terms', 'pay $90']
const needsPerson = ['pay', 'password'] // try adding 'accept'

for (const step of steps) {
  // A contract or money is always up to the person.
  const stop = needsPerson.some((word) => step.includes(word))
  console.log(stop ? 'YOU:  ' : 'agent:', step)
}`,
        'Accepting terms is a contract. Add `’accept’` to the list.',
        "['pay', 'password'] // try adding 'accept' ~> ['pay', 'password', 'accept']",
        'YOU:   accept terms',
      ),
    ),
    hands(
      'Eyes closed, please',
      'The agent saves a picture after every step, so somebody can check its work later. While you’re typing your password, it shouldn’t.',
      python(
        `steps = [("agent", "opens the page"),
         ("person", "types hunter2"),
         ("agent", "chooses Friday")]
pause_for_person = False  # try True

album = []
for who, what in steps:
    if who == "person" and pause_for_person:
        album.append("(pause)")  # no picture, no text
    else:
        album.append(what)
print(album)
print("password saved!" if "hunter2" in str(album) else "safe")`,
        'Close its eyes in the meantime: set `pause_for_person` to `True`.',
        'pause_for_person = False  # try True ~> pause_for_person = True',
        'safe',
      ),
    ),
  ],
  1048: [
    hands(
      'Is this report worth a try?',
      'A good sorter saves more money than a better model. These reports are waiting. Only pass on the ones that say how to make the bug appear.',
      sql(
        `-- steps: does it say how to make it happen?
SELECT title
FROM reports
WHERE open = 1;`,
        'Add the condition: `AND steps = ’yes’`.',
        "WHERE open = 1; ~> WHERE open = 1 AND steps = 'yes';",
        '/^title\\nno discount at 5\\nwrong date in May$/',
        'reports(title, open, steps): no discount at 5, 1, yes; it is broken, 1, no; wrong date in May, 1, yes; logo is ugly, 1, no; old bug, 0, yes',
      ),
    ),
    hands(
      'Be the agent',
      'Now it’s your turn. The code is right there in the box, and all three tests are switched on. Change it by hand, run your version, and see whether it survives the hidden tests.',
      sim(
        'repair',
        { project: 'discount', tests: [0, 1, 2] },
        'Get a version accepted, your own or the agent’s, that passes all four hidden tests.',
        'accepted=1 hidden=4',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
