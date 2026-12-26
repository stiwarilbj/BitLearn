import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1674: [
    hands(
      'Three small changes',
      'The Stock team owns this table, and would like to change three of its columns. Five programs read it directly. Tap a column to change it. Tap a program, and it asks Stock instead.',
      sim(
        'onepantry',
        {},
        'Make all three changes without breaking anybody, and don’t move more programs than you have to.',
        'changes=3 broken=0 moved<=4',
      ),
    ),
    hands(
      'A window with the old name',
      'Prices are in cents now. The shop doesn’t know that yet, and still asks for `price`. A view is a small window in the wall: it looks like the old table, and what’s behind it can change.',
      sql(
        `-- The shop sees this window, and not the table.
CREATE VIEW flowers AS
SELECT name, cents AS price      -- try cents / 100.0
FROM stock;

-- The shop’s old question, not changed at all
SELECT name, price FROM flowers;`,
        'Turn cents back into dollars: `cents / 100.0`.',
        'SELECT name, cents AS price      -- try cents / 100.0 ~> SELECT name, cents / 100.0 AS price',
        'Red Naomi | 4.9',
        `CREATE TABLE stock (name TEXT, cents INTEGER);
INSERT INTO stock VALUES ('Red Naomi',490),('Sarah Bernhardt',620),('White tulip',180);`,
      ),
      'The shop gets time to move, and Stock can carry on. A view buys you weeks, though, and not freedom.',
    ),
  ],
  1675: [
    hands(
      'Four facts for one page',
      'The page for peonies needs four things that belong to four other teams. For each one, you can ask every time, or keep a copy of your own.',
      sim(
        'askorcopy',
        {},
        'Prices is down. Show the page anyway, within 60 ms and almost never out of date. Keep the address in one place, and listen to two kinds of news at most.',
        'ms<=60 wrong<=1 loose=0 ears<=2 down=1 dead=0',
      ),
    ),
    hands(
      'Yesterday’s news arrives late',
      'The shop keeps its own copy of the price and listens for changes. Now and then, two pieces of news overtake each other on the way. The version tells you which one is newer.',
      js(
        `const copy = { price: 49, version: 1 }

function hear(news) {
  const tooOld = false   // try news.version <= copy.version
  if (tooOld) return console.log('ignored', news)
  copy.price = news.price
  copy.version = news.version
  console.log('new price', copy.price)
}

hear({ price: 59, version: 3 })
hear({ price: 55, version: 2 })   // got stuck in traffic
console.log('the shop shows $' + copy.price)`,
        'Ignore what’s older than the copy: `news.version <= copy.version`.',
        'const tooOld = false   // try news.version <= copy.version ~> const tooOld = news.version <= copy.version',
        'the shop shows $59',
      ),
      'One line, and the copy can no longer travel back in time. Hearing the same news twice does no harm either.',
    ),
  ],
  1676: [
    hands(
      'Who gets a notebook?',
      'Four kinds of questions go to the book where the orders are written. The thicker the line, the more rows it has to read. Tap a question to give it a notebook of its own.',
      sim(
        'questionbook',
        {},
        'Write an order in 20 ms or less with at most two notebooks, and Ana must see it right away.',
        'ms<=20 books<=2 gone=0',
      ),
    ),
    hands(
      'The same news, another notebook',
      'This program reads the orders and keeps a notebook. Right now, it has a page for each customer. The florists have another question: how many stems of what do we need today?',
      python(
        `news = [("ordered", "Ana", "rose", 12),
        ("ordered", "Ben", "tulip", 20),
        ("ordered", "Cleo", "rose", 7),
        ("canceled", "Ben", "tulip", 20)]

notebook = {}
for what, name, flower, stems in news:
    page = name            # try flower
    change = stems if what == "ordered" else -stems
    notebook[page] = notebook.get(page, 0) + change

for page, stems in notebook.items():
    print(page, stems)`,
        'Keep one page per `flower`.',
        'page = name            # try flower ~> page = flower',
        'rose 19',
      ),
      'You can throw a notebook like this away at any time. The news is still there, so you can write a new one.',
    ),
  ],
  1677: [
    hands(
      'Find the typo',
      'This is the book of the cold room: 37 pages, each with one thing that happened. Added up, they should give the number of roses on the shelf. They don’t.',
      sim(
        'everyrose',
        {},
        'Make the sum right without tearing anything out, and get by with reading ten pages or fewer.',
        'off=0 erased=0 reads<=10',
      ),
    ),
    hands(
      'Two pens, one book',
      'Ana and Ben look at the book at the same moment, and both see 20 roses. Both want twelve. Whoever writes says how many pages they’d seen.',
      js(
        `const book = [20]                 // delivered
const left = () => book.reduce((sum, n) => sum + n, 0)
const careful = false             // try true

function sell(name, roses, pagesSeen) {
  if (careful && book.length > pagesSeen)
    return console.log(name, '-> look again first')
  book.push(-roses)
  console.log(name, 'takes', roses, '-> left', left())
}

const seen = book.length          // the same for both
sell('Ana', 12, seen)
sell('Ben', 12, seen)`,
        'Be `careful`: set it to `true`.',
        'const careful = false             // try true ~> const careful = true',
        'Ben -> look again first',
      ),
      'Nobody had to lock anything. Ben looks again, sees eight roses, and decides anew.',
    ),
  ],
  1678: [
    hands(
      'Copy a moving target',
      'Twelve prices get copied in three parts. Meanwhile, people keep changing them. Every change also goes into a log. Play it, and tap a price yourself if you like.',
      sim(
        'shoulder',
        {},
        'Finish a copy without a single wrong price, and don’t make anybody wait.',
        'done=1 wrong=0 waits=0 how=1',
      ),
    ),
    hands(
      'Read what the database notes down',
      'A database writes every change into its own log anyway. This reader follows it and keeps a copy. The tulips were deleted, but they won’t leave the copy. The reader is waiting for the wrong word.',
      python(
        `log = [("insert", "rose", 40),
       ("insert", "tulip", 90),
       ("update", "rose", 28),
       ("delete", "tulip", 0)]
copy = {}

for what, flower, stems in log:
    if what == "remove":      # try "delete"
        copy.pop(flower)
    else:
        copy[flower] = stems
    print(what, flower, "->", copy)`,
        'Listen for the right word: `"delete"`.',
        'if what == "remove":      # try "delete" ~> if what == "delete":',
        "delete tulip -> {'rose': 28}",
      ),
      'Whoever only asks “what’s new?” every minute would never see a deleted row. It just isn’t there. The log knows.',
    ),
  ],
  1679: [
    hands(
      'Eleven places, one address',
      'Customer 208 wants to be forgotten. The shop has deleted the address and is happy. Tap a place, and it listens for “forget me” from now on.',
      sim(
        'forgetme',
        {},
        'After 30 days at the latest, the address must be gone from everywhere but the place where the law wants it.',
        'left=0 law=0 day<=30',
      ),
    ),
    hands(
      'Throw the key away',
      'The diary never tears out a page. So each address is written in a secret script, with a key that belongs to one customer. (Real programs use proper encryption, and not a shifted alphabet.)',
      js(
        `const keys = { 'C-208': 7, 'C-311': 12 }
const shift = (text, by) => [...text]
  .map((c) => String.fromCharCode(c.charCodeAt(0) + by)).join('')

const diary = [
  { who: 'C-208', where: shift('8 Mill Lane', 7) },
  { who: 'C-311', where: shift('2 Elm Road', 12) },
]
// try delete keys['C-208']

for (const { who, where } of diary)
  console.log(who, keys[who]
    ? 'lives at ' + shift(where, -keys[who])
    : 'cannot be read anymore: ' + where)`,
        "Forget one customer: `delete keys['C-208']`.",
        "// try delete keys['C-208'] ~> delete keys['C-208']",
        'C-208 cannot be read anymore',
      ),
      'The page is still in the diary, and in every backup of it. Nobody can read it, not even you.',
    ),
  ],
  1680: [
    hands(
      'Forty roses, three hundred clicks',
      'It’s the last night before the holiday. Three hundred people click within one minute, and a third of them will never pay. Decide when a rose belongs to somebody.',
      sim(
        'lastforty',
        {},
        'Sell all forty, none of them twice, and at most five people may lose theirs while paying.',
        'sold=40 double=0 angry<=5',
      ),
    ),
    hands(
      'Ask and take in one breath',
      'Forty roses are left. Ana wants thirty, and so does Ben. Ana’s line only takes them if there are enough. Ben’s isn’t as careful.',
      sql(
        `-- Ana
UPDATE roses SET stems = stems - 30
WHERE stems >= 30;

-- Ben
UPDATE roses SET stems = stems - 30
WHERE stems > 0;                 -- try stems >= 30

SELECT stems AS roses_left FROM roses;`,
        'Let Ben be careful, too: `stems >= 30`.',
        'WHERE stems > 0;                 -- try stems >= 30 ~> WHERE stems >= 30;',
        '/roses_left\\n10/',
        `CREATE TABLE roses (stems INTEGER);
INSERT INTO roses VALUES (40);`,
      ),
      'Looking and taking happen in a single step. Between two steps, there’s always room for somebody else.',
    ),
  ],
} as Record<number, [Page, Page]>
