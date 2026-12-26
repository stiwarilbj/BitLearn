import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1589: [
    hands(
      'Drop in a photo and count the helpers',
      'Each new file in the first bucket wakes a helper, and the helper makes three previews. Right now, it puts them back into the same bucket. Let them work a few rounds.',
      sim(
        'perphoto',
        {},
        'Get 36 previews of 12 photos, and then everybody goes home again.',
        'out>=36 busy=0',
      ),
    ),
    hands(
      'A helper that wakes itself',
      'Saving a file calls the helper, and the helper saves a file. The program stops at 20 so that nothing bad happens. In a real cloud, only the bill stops you.',
      js(
        `const files = []
const skip = "tiny/"             // try "small/"

function save(name) {
  files.push(name)
  if (files.length < 20) helper(name)
}
function helper(name) {
  if (name.startsWith(skip)) return
  save("small/" + name)
}
save("owl.jpg")
console.log(files.length, "files, last one:", files.at(-1).slice(0, 30))`,
        'Let the helper skip its own work, which begins with `"small/"`.',
        'const skip = "tiny/" ~> const skip = "small/"',
        '2 files, last one: small/owl.jpg',
      ),
      'A check like this is the second-best solution. The best one is a second bucket, because then nobody can get it wrong.',
    ),
  ],
  1590: [
    hands(
      'Turn the memory up',
      'With functions, you only choose the memory. A share of a core comes along with it. Turn it up and compare the time with the cost, for all three jobs.',
      sim(
        'memdial',
        {},
        'Shrink the photo in less than 1.5 seconds, and pay at most $37 for a million of them.',
        'image=1 fits=1 ms<1500 cost<=37',
      ),
    ),
    hands(
      'When does more memory pay off?',
      'The program tries five sizes and prints the time and the cost of a million runs. Compare the first line with the last one.',
      python(
        `work = 1200    # milliseconds of computing with one full core
wait = 80      # milliseconds of waiting for others

for memory in [128, 512, 1024, 1769, 3008]:
    core = min(1, memory / 1769)
    ms = wait + work / core
    dollars = memory / 1024 * ms * 0.0167
    print(memory, "MB:", round(ms), "ms, $" + str(round(dollars)))`,
        'Now it only sends a mail: `25` milliseconds of `work` and `400` of `wait`.',
        'work = 1200 ~> work = 25\nwait = 80 ~> wait = 400',
        '/128 MB: 746 ms, \\$2[^]*1769 MB: 425 ms, \\$12/',
      ),
      'Those who compute get time as a present. Those who wait pay six times as much and hardly notice a difference.',
    ),
  ],
  1591: [
    hands(
      'Three thousand orders at 8 pm',
      'Up to 1,000 helpers can wake up at the same moment. The database behind them accepts 100 connections, and each helper wants one. Look at what becomes of the orders.',
      sim(
        'helperflood',
        {},
        'Take all 3,000 orders within 10 seconds, without a single helper running in vain.',
        'burst>=3000 failed=0 again=0 secs<=10',
      ),
    ),
    hands(
      'More helpers, not a second faster',
      'Twelve orders, and a database with three lines. Those who don’t get through hang up and try again a second later. That’s a run you pay for, too.',
      js(
        `const lines = 3
const helpers = 10           // try 3
let orders = 12, seconds = 0, inVain = 0

while (orders > 0) {
  const calling = Math.min(helpers, orders)
  const through = Math.min(calling, lines)
  inVain += calling - through
  orders -= through
  seconds++
}
console.log("done after", seconds, "seconds")
console.log(inVain, "calls in vain")`,
        'Let only as many helpers work as there are lines: `3`.',
        'const helpers = 10 ~> const helpers = 3',
        'done after 4 seconds\n0 calls in vain',
      ),
      'The narrowest point sets the pace. More people in front of it only make the line louder.',
    ),
  ],
  1592: [
    hands(
      'Who has the letter?',
      'A helper takes a letter from the queue, and it becomes invisible to the others. If nobody confirms it in time, it turns up again. Change both times and watch the bars.',
      sim(
        'visible',
        {},
        'The first helper crashes. Even so, print exactly one book, within three minutes.',
        'crash=1 printed=1 secs<=180 work>=45',
      ),
    ),
    hands(
      'The database remembers for you',
      'The queue has delivered order 7 twice. The program doesn’t check anything. But the table could, if you tell it that each number may only appear once.',
      sql(
        `CREATE TABLE books (
  order_id INTEGER,          -- try INTEGER UNIQUE
  reader   TEXT
);
INSERT OR IGNORE INTO books VALUES (7, 'Eva');
INSERT OR IGNORE INTO books VALUES (8, 'Ben');
INSERT OR IGNORE INTO books VALUES (7, 'Eva');

SELECT COUNT(*) AS books_to_print FROM books;`,
        'Make the order number `UNIQUE`, and the second letter 7 is ignored.',
        'order_id INTEGER, ~> order_id INTEGER UNIQUE,',
        'books_to_print\n2',
      ),
      'That’s stronger than looking first and then writing. Two helpers might look at the same moment, but the table lets only one of them in.',
    ),
  ],
  1593: [
    hands(
      'Two broken letters among thirty',
      'Letters 7 and 20 are unreadable. The helpers take ten at a time, and if one goes wrong, the whole bundle goes back. Try the switches one at a time.',
      sim(
        'badletters',
        {},
        'Get all 28 healthy letters done in at most 6 rounds, with none of them set aside.',
        'done=28 innocent=0 rounds<=6',
      ),
    ),
    hands(
      'One bad line, and then?',
      'Four letters, and the third one was cut off. The program gives up there, and nobody ever reads the fourth.',
      python(
        `import json
letters = ['{"pages": 24}', '{"pages": 36}', '{"pag', '{"pages": 48}']
pages, aside = 0, []

for letter in letters:
    try:
        pages += json.loads(letter)["pages"]
    except ValueError:
        break                    # try aside.append(letter)

print(pages, "pages are ready to print")
print("to look at tomorrow:", aside)`,
        'Put the broken letter aside with `aside.append(letter)`, and go on.',
        'break                    # ~> aside.append(letter)     #',
        "108 pages are ready to print\nto look at tomorrow: ['{\"pag']",
      ),
      'Setting it aside isn’t the same as throwing it away. The letter’s still there, with everything you need to find the mistake.',
    ),
  ],
  1594: [
    hands(
      'Three listeners, three rules',
      'The shop calls out what has happened, and whoever is interested listens. Each listener has a rule. Red numbers are heard for nothing, and dashed ones are missed.',
      sim('eventbus', {}, 'Correct the rules until all three hear exactly what they need.', 'right=3'),
    ),
    hands(
      'One more listener, same shop',
      'Two programs react as soon as somebody has paid. The third one is listening, too, but to something that nobody calls out.',
      js(
        `const listeners = []
const on = (kind, run) => listeners.push({ kind, run })
const tell = (kind, data) =>
  listeners.filter((l) => l.kind === kind).forEach((l) => l.run(data))

on("order.paid", (order) => console.log("Printer: book for", order.name))
on("order.paid", (order) => console.log("Mail: thank you,", order.name))
// The points program listens, too. Try "order.paid"
on("paid", (order) => console.log("Points: +" + order.total))

tell("order.paid", { name: "Eva", total: 45 })`,
        'Let the points program listen to `"order.paid"`.',
        'on("paid" ~> on("order.paid"',
        'Printer: book for Eva\nMail: thank you, Eva\nPoints: +45',
      ),
      'The last line, the one that tells everybody, has stayed the same. And there was no error before, only silence. So count what your listeners receive.',
    ),
  ],
  1595: [
    hands(
      'Four steps and three bad days',
      'An order goes through four steps. Choose what goes wrong, and read what happens to the money. Then prepare the recipe for all three.',
      sim(
        'stepflow',
        {},
        'Let all three bad days end well: with one book for one payment, or with nothing left behind.',
        'well=3',
      ),
    ),
    hands(
      'Back the way you came',
      'For each step, the program writes down how it can be undone. Then the printer fails. So far, nobody reads the notes.',
      python(
        `steps = [("reserve paper", "give the paper back"),
         ("take $45", "pay $45 back"),
         ("print", "")]
notes = []

for step, undo in steps:
    if step == "print":
        print("the printer is broken")
        break
    print(step)
    notes.append(undo)

for undo in []:                # try reversed(notes)
    print(undo)`,
        'Go back through the notes, the last one first: `reversed(notes)`.',
        'for undo in []: ~> for undo in reversed(notes):',
        'the printer is broken\npay $45 back\ngive the paper back',
      ),
      'Why the last one first? Later steps build on earlier ones. You also take your shoes off before your socks.',
    ),
  ],
  1596: [
    hands(
      'Build the way of an order',
      'Four hundred orders arrive within one minute. Press the stations to rebuild them, and move the clock forward to see the queue.',
      sim(
        'bookline',
        {},
        'One book for each readable order, and never more than 100 connections to the database.',
        'lost=0 twice=0 stuck=0 links<=100',
      ),
    ),
    hands(
      'Where did it get stuck?',
      'Each station writes down the number of every order that passes. There are four stations. So whoever has fewer than four notes is still on the way.',
      sql(
        `-- Which orders haven't arrived yet?
SELECT order_id,
       COUNT(*)     AS notes,
       MAX(minute)  AS last_seen
FROM trail
GROUP BY order_id
HAVING COUNT(*) < 1          -- try 4
ORDER BY last_seen;`,
        'Ask for all orders with fewer than `4` notes.',
        'COUNT(*) < 1 ~> COUNT(*) < 4',
        '/^order_id \\| notes \\| last_seen\\n103 \\| 1 \\| 2\\n102 \\| 3 \\| 9$/',
        'trail(order_id, station, minute): 101, upload, 1; 101, queue, 1; 101, pages, 4; 101, print, 6; 102, upload, 2; 102, queue, 2; 102, pages, 9; 103, upload, 2; 104, upload, 3; 104, queue, 3; 104, pages, 5; 104, print, 8',
      ),
      'Order 103 never made it into the queue. That’s a different mistake from 102, which is waiting for the printer. One number on every note, and you can tell them apart.',
    ),
  ],
} as Record<number, [Page, Page]>
