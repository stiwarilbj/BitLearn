import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1619: [
    hands(
      'The main database goes dark',
      'At second 0, the database with all the orders stops answering. Decide who steps in, and how quickly the shop notices that somebody else is on stage now.',
      sim(
        'flipover',
        {},
        'The shop is back within 90 seconds, and not a single paid order is lost.',
        'back<=90 lost=0',
      ),
    ),
    hands(
      'The shop calls the old number',
      'The understudy takes over, and the name “database” now points to a new address. The shop looked it up once in the morning and wrote it down.',
      js(
        `const phoneBook = { database: "10.0.1.5" }
const written = phoneBook.database     // looked up at 9 am

phoneBook.database = "10.0.2.9"        // the understudy
const alive = "10.0.2.9"

function order(book) {
  const address = written              // try phoneBook.database
  return address === alive ? "saved" : "no answer"
}
console.log("Eva's order:", order("Vienna"))
console.log("Ben's order:", order("Oslo"))`,
        'Look the address up again for each order: `phoneBook.database`.',
        'const address = written              // ~> const address = phoneBook.database  //',
        "Eva's order: saved\nBen's order: saved",
      ),
      'The database had been running again for a long time. This mistake only shows up during a rehearsal, or on the night when it matters.',
    ),
  ],
  1620: [
    hands(
      'Newsletter at six',
      'The green columns show how many machines are cooking for the visitors. In the evening, a newsletter goes out, and suddenly nine are needed. Where does the data have to be so that they’re ready in time?',
      sim(
        'apart',
        {},
        'With at least 2,000 GB of data, nobody waits, and the day costs at most $45.',
        'data>=2000 waiting=0 cost<=45',
      ),
    ),
    hands(
      'Six copies, and how many to wait for?',
      'A shared pantry writes everything six times, spread over three houses. Each copy answers after a few milliseconds. Today, one of them is having a bad day.',
      python(
        `answers = [2, 3, 3, 4, 9, 800]     # milliseconds
wait_for = 6                       # try 4

answers.sort()
print("saved after", answers[wait_for - 1], "ms")

copies_lost = 2                    # one whole house
left = len(answers) - copies_lost
print("with a house down:", end=" ")
print("still works" if left >= wait_for else "stands still")`,
        'Wait for only `4` of the six answers.',
        'wait_for = 6                       # ~> wait_for = 4                       #',
        'saved after 4 ms\nwith a house down: still works',
      ),
      'If you wait for everybody, the slowest one sets the pace. With four of six, a slow disk goes unnoticed, and so does a whole house.',
    ),
  ],
  1621: [
    hands(
      'Six terabytes for one number',
      'Ida asks how much Vienna bought in March. The answer is one number. You pay for everything that’s read to get it, $5 for each terabyte. Yellow is what’s read, green is what’s needed.',
      sim('scanned', {}, 'Get the same answer for less than 50 cents.', 'cost<0.5'),
    ),
    hands(
      'Only open the right folder',
      'There’s one folder for each month, with the sales in it. The command first counts how many lines it has to read, then adds up what Vienna paid in March.',
      shell(
        `month="*"                 # try 2026-03

echo "lines read:"
cat sales/$month.csv | wc -l

echo "Vienna in March, in dollars:"
cat sales/$month.csv | grep "2026-03.*Vienna" |
  awk -F, '{ sum += $3 } END { print sum }'`,
        'Instead of all months (`*`), only open `2026-03`.',
        'month="*"                 # ~> month="2026-03"           #',
        'lines read:\n3\nVienna in March, in dollars:\n62',
        'sales/2026-01.csv=2026-01-04,Vienna,30\\n2026-01-09,Oslo,18\\n2026-01-20,Rome,44\nsales/2026-02.csv=2026-02-02,Vienna,25\\n2026-02-11,Vienna,12\\n2026-02-19,Oslo,31\\n2026-02-25,Rome,20\nsales/2026-03.csv=2026-03-01,Vienna,38\\n2026-03-13,Oslo,19\\n2026-03-28,Vienna,24',
      ),
      'The answer is the same, 62 dollars. With three small files, nobody cares. With ten years of diaries, that’s the difference between seconds and an hour.',
    ),
  ],
  1622: [
    hands(
      'What do you write on the drawers?',
      'There are 48 orders in four drawers. A letter and a number stand for the customer and the day. Two things should work: finding Eva’s last three orders quickly, and not letting everybody crowd around one drawer today.',
      sim(
        'tablekeys',
        {},
        'Eva’s last three orders come from one drawer and need only three cards. No drawer gets more than 40% of today’s work.',
        'open=1 read<=3 hottest<=40',
      ),
    ),
    hands(
      'Who gets the crowd?',
      'Six orders come in within the same second. The program puts them into drawers and shows how full each one gets.',
      js(
        `const orders = [
  { name: "Eva", day: "Monday" }, { name: "Ben", day: "Monday" },
  { name: "Noor", day: "Monday" }, { name: "Mina", day: "Monday" },
  { name: "Eva", day: "Monday" }, { name: "Theo", day: "Monday" },
]
const drawers = {}
for (const order of orders) {
  const label = order.day            // try order.name
  drawers[label] = (drawers[label] ?? 0) + 1
}
for (const [label, count] of Object.entries(drawers))
  console.log(label.padEnd(7), "#".repeat(count))`,
        'Sort by customer: `order.name`.',
        'const label = order.day            // ~> const label = order.name           //',
        'Eva     ##\nBen     #\nNoor    #\nMina    #\nTheo    #',
      ),
      'The day sounds tidy, but it’s the same one for everybody. A good label has many different values, and it’s what you’ll ask for later.',
    ),
  ],
  1623: [
    hands(
      'Eight times as many visitors',
      'Next week, there’s a sale. Each bar shows how much will be needed, and the line is the limit in the contract. Turn up the visitors and see what breaks first.',
      sim(
        'quota',
        {},
        'With 8 times as many visitors, nothing hits a limit. Ask for three increases at most, no more than 7 days ahead.',
        'times>=8 blocked=0 asked<=3 before<=7',
      ),
    ),
    hands(
      'An alarm before it gets tight',
      'The program goes through all limits and warns you when more than 80% has been used. On a normal day, it has nothing to say.',
      python(
        `rush = 1                  # try 5
limits = {
    "machines":  (4, 20),     # in use, allowed
    "helpers":   (180, 1000),
    "addresses": (2, 5),
    "db lines":  (90, 500),
}
for name, (used, allowed) in limits.items():
    share = used * rush / allowed
    if share > 1:
        print("STOP ", name, f"{share:.0%}")
    elif share > 0.8:
        print("ask  ", name, f"{share:.0%}")
print("checked", len(limits), "limits")`,
        'Pretend `5` times as many visitors are coming.',
        'rush = 1                  # ~> rush = 5                  #',
        'ask   machines 100%\nask   helpers 90%\nSTOP  addresses 200%\nask   db lines 90%\nchecked 4 limits',
      ),
      'You can run it with tomorrow’s numbers, long before tomorrow comes. That’s the whole trick with limits: do the math before the visitors do it for you.',
    ),
  ],
  1624: [
    hands(
      'An afternoon without a control room',
      'At 2 pm, the place where you start machines and change addresses goes dark. What’s running keeps running. At 3 pm, a house fails as well. Set everything up so that visitors don’t notice.',
      sim(
        'control',
        {},
        'No visitor goes without an answer, and at most nine machines are running.',
        'lost=0 total<=9 ok=1',
      ),
    ),
    hands(
      'Who’s left if A goes dark?',
      'Three houses, and in each there are a few machines. The program turns off house A. Then it wants to start new ones, but the control room isn’t answering.',
      js(
        `const inEachHouse = 2          // try 3
const needed = 6
const controlRoom = () => { throw Error("control room is dark") }

let running = { A: inEachHouse, B: inEachHouse, C: inEachHouse }
delete running.A
let left = running.B + running.C
console.log("running:", left, "needed:", needed)

try {
  while (left < needed) left += controlRoom()
  console.log("nobody noticed anything")
} catch (error) {
  console.log(needed - left, "missing,", error.message)
}`,
        'Keep `3` machines ready in each house.',
        'const inEachHouse = 2          // ~> const inEachHouse = 3          //',
        'running: 6 needed: 6\nnobody noticed anything',
      ),
      'With three in each house, the program doesn’t even ask the control room. The safest call is the one you don’t have to make.',
    ),
  ],
  1625: [
    hands(
      'Where do ten years belong?',
      'All orders since the first book are in the main database: 1,000 GB for $400 a month. Four people need something from them. Press a field to put years somewhere, in two places if you like.',
      sim('oldorders', {}, 'All four can work, for at most $150 a month.', 'ok=4 cost<=150'),
    ),
    hands(
      'Two places, one answer',
      'This year is in the shop’s database, and the older years are in the archive. The query puts both together, and it looks as if it had always been one table.',
      sql(
        `WITH all_years AS (
  SELECT year, dollars FROM shop      -- small and fast
  UNION ALL
  SELECT year, dollars FROM archive   -- large and cheap
  WHERE year >= 2025                  -- try 2023
)
SELECT year, COUNT(*) AS books, SUM(dollars) AS dollars
FROM all_years
GROUP BY year
ORDER BY year;`,
        'Go back as far as `2023`.',
        'year >= 2025                  -- ~> year >= 2023                  --',
        '2023 | 2 | 47\n2024 | 1 | 33\n2025 | 3 | 81\n2026 | 2 | 57',
        'shop(year, dollars): 2026, 38; 2026, 19\narchive(year, dollars): 2023, 28; 2023, 19; 2024, 33; 2025, 24; 2025, 21; 2025, 36',
      ),
      'Ida gets a chart, and the shop doesn’t even notice. Nobody has to know where a year is kept, except for the person who pays for it.',
    ),
  ],
} as Record<number, [Page, Page]>
