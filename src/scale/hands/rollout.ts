import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1495: [
    hands(
      'Sixty changes, three mistakes',
      'Each dot is a change, and the red ones are broken. The boxes show how many go out together.',
      sim(
        'batches',
        {},
        'Bring the total down to 25 minutes or less, with no outage longer than 10 minutes.',
        'down<=25 longest<=10',
      ),
      'You haven’t written better code. The three mistakes are still in there. They just can’t hide any more.',
    ),
    hands(
      'Find the bad one by halving',
      'If a large bundle is broken, you can at least look for the culprit cleverly: test half, then half of the half.',
      python(
        `changes = 60          # try 1, 8 or 1000
broken_one = 37       # don't tell the program!

if broken_one > changes:
    broken_one = changes

low, high, tests = 1, changes, 0
while low < high:
    middle = (low + high) // 2
    tests += 1
    if broken_one <= middle:       # is it in the first half?
        high = middle
    else:
        low = middle + 1
    print("test", tests, "-> it's between", low, "and", high)

print("it was number", low, "after", tests, "tests")`,
        'Sixty changes take several tests. What if only a single one went out?',
        'changes = 60          # try 1, 8 or 1000 ~> changes = 1',
        '/it was number 1 after 0 tests/',
      ),
      'Git can do this for you, with `git bisect`. It’s handy, and with releases of one, you never need it.',
    ),
  ],
  1496: [
    hands(
      'Watch the bird',
      'Three versions are waiting. One is fine, two are broken. Choose how many people get them first, and for how long.',
      sim(
        'canary',
        {},
        'Catch both broken versions, with no more than 60 failed orders each.',
        'seen>=1 hurt<=60',
      ),
      'Too few people, and you don’t notice. Too many, and everyone does. In between, there’s plenty of room.',
    ),
    hands(
      'Always the same people',
      'The program puts customers into the canary group by a number calculated from their name.',
      js(
        `const percent = 0        // how many get the new version? try 30

function bucket(name) {          // always the same for a name
  let n = 7
  for (const letter of name) n = (n * 31 + letter.charCodeAt()) % 1009
  return n % 100
}

for (const name of ['Ana', 'Ben', 'Cleo', 'Dev', 'Kim', 'Lou', 'Sam']) {
  const version = bucket(name) < percent ? 'NEW' : 'old'
  console.log(name.padEnd(5), String(bucket(name)).padStart(2), version)
}`,
        'Nobody sees the new version yet. Let 30 percent in.',
        'const percent = 0        // how many get the new version? try 30 ~> const percent = 30',
        '/ NEW/',
      ),
      'Raise it to 60: everyone who was in stays in, and others join them. Nobody jumps back and forth.',
    ),
  ],
  1497: [
    hands(
      'Turn the sign',
      'Ten servers get a new version, and it turns out to be broken. Try three ways, and move through the steps.',
      sim(
        'bluegreen',
        {},
        'Find a way in which a broken version causes no more than 5 minutes of trouble.',
        'trouble<=5',
      ),
      'The way there was about equally good twice. It was the way back that made the difference.',
    ),
    hands(
      'The sign is a link',
      'On a server, the sign can be a tiny file that says which folder is live. The shop always reads that one.',
      shell(
        `cat live
cat $(cat live)/version.txt

# Turn the sign: change blue to green in the next line
echo blue > live

cat live
cat $(cat live)/version.txt`,
        'Both folders are ready. Turn the sign to green.',
        'echo blue > live ~> echo green > live',
        '/green\\nversion 213/',
        `live=blue
blue/version.txt=version 212
green/version.txt=version 213`,
      ),
      'It’s a single word. Turn it back, and you’re on 212 again, without copying a single file.',
    ),
  ],
  1498: [
    hands(
      'Who gets to see it?',
      'Two hundred people. Dark rings are your team, purple ones are volunteers. The new plan crashes on old phones.',
      sim(
        'flags',
        {},
        'Show the new plan to your whole team and to 30 to 60 people in all, without a single crash.',
        'on>=1 team>=6 count>=30 count<=60 angry<=0',
      ),
      'You changed your mind five times, and there wasn’t a single new release. That’s what the switch is for.',
    ),
    hands(
      'Build a switch',
      'A flag is a small set of rules. The function asks them one by one for each person.',
      python(
        `flag = {
    "on": True,
    "team": ["Kim", "Lou"],
    "not_for": ["old phone"],
    "percent": 0,           # try 100
}

def sees_it(name, phone, bucket):
    if not flag["on"]:
        return False
    if phone in flag["not_for"]:
        return False
    return name in flag["team"] or bucket < flag["percent"]

for person in [("Kim", "new phone", 71), ("Ana", "new phone", 12),
               ("Ben", "old phone", 33), ("Sam", "new phone", 90)]:
    print(person[0], "->", "new" if sees_it(*person) else "old")`,
        'Only Kim sees it so far. Open it to everyone: 100 percent.',
        '"percent": 0,           # try 100 ~> "percent": 100,',
        '/Ana -> new\\nBen -> old\\nSam -> new/',
      ),
      'Ben still sees the old one, since the new plan crashes there. Now set `on` to `False`, and it’s gone for all.',
    ),
  ],
  1499: [
    hands(
      'Rename a column, live',
      'Six moves, and people are ordering all the time. Put them in an order in which nothing ever breaks.',
      sim('expand', {}, 'Do all six steps without a single mishap.', 'done>=6 slips<=0'),
      'After every single step, you could have gone on vacation. That’s how you recognize a good plan.',
    ),
    hands(
      'Has everything been copied?',
      'Before the code switches over, count the rows whose new column is still empty.',
      sql(
        `-- UPDATE orders SET guest = name WHERE guest IS NULL;

SELECT COUNT(*) AS all_orders,
       SUM(guest IS NULL) AS still_missing
FROM orders`,
        'Two rows are still missing. Run the copy by removing the dashes in the first line.',
        '-- UPDATE orders ~> UPDATE orders',
        '/still_missing[^\\n]*\\n5[^\\n]*0\\s*$/',
        'orders(id, name, guest): 1, Ana, NULL; 2, Ben, NULL; 3, Kim, Kim; 4, Lou, Lou; 5, Sam, Sam',
      ),
      '`WHERE guest IS NULL` makes it safe to run twice. The second time, there’s simply nothing left to do.',
    ),
  ],
  1500: [
    hands(
      'Five releases, five mistakes',
      'Each of the five turns out to be a mistake after an hour. Which can be undone? Prepare for the others.',
      sim(
        'wayback',
        {},
        'Make every release undoable within 5 minutes, and leave no more than 100 things beyond repair.',
        'worst<=5 lost<=100',
      ),
      'None of the three measures prevents a mistake. They only make sure that you can take it back.',
    ),
    hands(
      'Read both, write old',
      'The old version has to cope with orders that the new one has written. Here’s what it does at the moment.',
      python(
        `orders = ["2026-12-24", "24.12.2026", "2026-12-25"]

def read(date):
    if "." in date:
        return "can't read " + date     # try the line below
        # d, m, y = date.split("."); return m + "/" + d
    y, m, d = date.split("-")
    return m + "/" + d

for date in orders:
    print(read(date))`,
        'Remove the line with “can’t read”, and the `#` in front of the line below.',
        `        return "can't read " + date     # try the line below
        # d, m, y ~>         d, m, y`,
        '/^12\\/24\\n12\\/24\\n12\\/25/',
      ),
      'Release this one first, and wait for a week. After that, writing the new format can’t trap you any more.',
    ),
  ],
  1501: [
    hands(
      'Five slips are waiting',
      'Five settings are about to go live, and each of them has a mistake. Choose what stands in their way.',
      sim('settings', {}, 'Get all five slips together below one minute of outage.', 'minutes<=1'),
      'No single check found them all. The one server that went first was the last net, and it caught the strangest one.',
    ),
    hands(
      'A gatekeeper for settings',
      'The settings come as text. The program checks the form first, then the sense.',
      js(
        `// The line may hold 0 people. Try 200
const text = '{ "line": 0, "door": "open", "hamlet": 40 }'

const rules = {
  line: (n) => n >= 50 || 'the line must hold at least 50 people',
  door: (s) => ['open', 'closed'].includes(s) || 'open or closed?',
  hamlet: (n) => n > 1 || 'who sells tickets that cheap?',
}
try {
  const settings = JSON.parse(text)
  const problems = Object.entries(rules)
    .map(([name, ok]) => [name, ok(settings[name])])
    .filter(([, answer]) => answer !== true)
  for (const [name, why] of problems) console.log('STOP', name + ':', why)
  if (!problems.length) console.log('fine, on to the first server')
} catch (mistake) {
  console.log('STOP, wrong form:', mistake.message)
}`,
        'A line for 0 people would close the shop. Make it 200.',
        '"line": 0, ~> "line": 200,',
        '/fine, on to the first server/',
      ),
      'Now remove a comma. The gatekeeper notices, too. Only the $4 instead of $40 still gets past it.',
    ),
  ],
  1502: [
    hands(
      'Your Friday, your buttons',
      'Decide for each of the four when it goes out, and to whom. The table shows how many people get hit on average.',
      sim('friday', {}, 'Bring the number of people hit down to 100 or less.', 'sum<=100'),
      'Waiting isn’t always the careful choice. And with a quick way back, a Friday loses most of its terror.',
    ),
    hands(
      'Weigh it up in numbers',
      'For each release, the program compares two damages: releasing now, and waiting until Monday.',
      python(
        `minutes_to_go_back = 600     # try 5
chance_it_breaks = 0.10
people_a_minute = 20
hours_until_monday = 66

now = chance_it_breaks * minutes_to_go_back * people_a_minute

for name, hit_per_hour in [("button", 0), ("double charge", 5),
                           ("the hole", 30)]:
    wait = hit_per_hour * hours_until_monday
    better = "release now" if now < wait else "wait"
    print(name, "| now:", round(now), "| wait:", wait, "->", better)`,
        'Without a way back, even the double charge has to wait. Make it 5 minutes.',
        'minutes_to_go_back = 600     # try 5 ~> minutes_to_go_back = 5',
        '/double charge \\| now: 10 \\| wait: 330 -> release now/',
      ),
      'The way back decides what you may dare. Not the day of the week.',
    ),
  ],
} as Record<number, [Page, Page]>
