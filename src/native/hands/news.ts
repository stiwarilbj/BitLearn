import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1667: [
    hands(
      'Ask, or just tell?',
      'An order comes in, and six programs have something to do with it. Right now, the shop asks all of them, one after the other, and waits each time. Tap one, and it listens to the news instead.',
      sim(
        'whohears',
        {},
        'Points is down today. Take orders anyway, answer within 320 ms, and never say “thank you” too early.',
        'ms<=320 lost=0 wrong=0 down=1',
      ),
    ),
    hands(
      'One more listener',
      'The last line tells the news. It doesn’t say who should do what. The teams decide that themselves, each with a line of its own.',
      js(
        `const listeners = {}
const on = (news, job) => (listeners[news] ??= []).push(job)
const tell = (news, facts) =>
  listeners[news].forEach((job) => job(facts))

on('ordered', (o) => console.log('Mail: thank you, ' + o.name))
on('ordered', (o) => console.log('Points: +' + o.dollars))
// try adding a line for the reviews

tell('ordered', { name: 'Ana', dollars: 49 })`,
        'Add a third listener that prints `Reviews: ask Ana`.',
        "// try adding a line for the reviews ~> on('ordered', (o) => console.log('Reviews: ask ' + o.name))",
        'Reviews: ask Ana',
      ),
      'You haven’t touched the line that tells the news. That’s what this is for.',
    ),
  ],
  1668: [
    hands(
      'Pack the envelope',
      'Every order sends one envelope to four programs. Whatever’s missing, they have to ask for. Whatever’s inside, all four can read.',
      sim(
        'inenvelope',
        {},
        'At most two of the four may have to call back, and no private fact may end up in the wrong hands.',
        'asks<=2 loose=0 bytes<=300 lost=0',
      ),
    ),
    hands(
      'Have I seen this one before?',
      'Letters can arrive twice. So the reader keeps a list of the numbers it has already dealt with. But shop and florists both number their letters, starting at 1.',
      js(
        `const seen = new Set()

function receive(letter) {
  const mark = letter.id  // try letter.source + letter.id
  const known = seen.has(mark)
  seen.add(mark)
  console.log(letter.source, letter.id, letter.type,
    known ? '-> again, ignored' : '-> done')
}

receive({ source: 'shop', id: 17, type: 'bouquet.ordered' })
receive({ source: 'shop', id: 17, type: 'bouquet.ordered' })
receive({ source: 'florists', id: 17, type: 'bouquet.bound' })`,
        'Tell the two apart: `letter.source + letter.id`.',
        'const mark = letter.id  // try letter.source + letter.id ~> const mark = letter.source + letter.id',
        'florists 17 bouquet.bound -> done',
      ),
      'The standard for such envelopes, CloudEvents, says the same thing: a letter is known by its source and its number together.',
    ),
  ],
  1669: [
    hands(
      'Read the diary again',
      'Ten orders, and the number on each page says how many roses. Statistics has a mistake in it and has already read everything. The pages are still there, though.',
      sim(
        'bookmarks',
        {},
        'Get Statistics to the right number, without sending anybody a second mail.',
        'right=1 twice=0',
      ),
    ),
    hands(
      'Start on any page',
      'A reader is just a number: the page it’ll read next. This one began when three pages had already been written.',
      python(
        `diary = [("ordered", 12), ("ordered", 5), ("returned", 5),
         ("ordered", 24), ("ordered", 7)]

bookmark = 3        # try 0
sold = 0

while bookmark < len(diary):
    what, stems = diary[bookmark]
    sold += stems if what == "ordered" else -stems
    bookmark += 1
    print("page", bookmark, what, stems, "-> sold", sold)`,
        'Start at the very beginning, with bookmark `0`.',
        'bookmark = 3        # try 0 ~> bookmark = 0',
        '-> sold 43',
      ),
      'A new program can join today and still know everything since the first page.',
    ),
  ],
  1670: [
    hands(
      'Sort the mail',
      'Ten orders write four letters each: ordered, changed, bound, sent. Several readers work at the same time, one for each lane.',
      sim(
        'keylanes',
        {},
        'Nothing may be read in the wrong order, and no letter may wait for more than 4 seconds.',
        'mixed=0 wait<=4',
      ),
    ),
    hands(
      'What the key does',
      'A small calculation turns the key into a lane. The same key always gives the same lane, and that’s the whole trick. Here, the key is the city.',
      python(
        `letters = [(4711, "Vienna"), (4712, "Vienna"), (4713, "Graz"),
           (4714, "Vienna"), (4715, "Linz"), (4716, "Vienna")]
lanes = {0: [], 1: [], 2: []}

def lane_for(key):       # same key, same lane, every time
    return sum(str(key).encode()) % 3

for order, city in letters:
    key = city           # try order
    lanes[lane_for(key)].append(order)

for lane, orders in lanes.items():
    print("lane", lane, "#" * len(orders), orders)`,
        'Use the `order` number as the key.',
        'key = city           # try order ~> key = order',
        '/lane 0 #{1,3} [^]*lane 1 #{1,3} [^]*lane 2 #{1,3} /',
      ),
      'A good key has many different values, and none of them is much more common than the others.',
    ),
  ],
  1671: [
    hands(
      'The fourth step fails',
      'Five programs take part in an order. They can pass it along like dancers, or follow a conductor who has the plan. Play it, and see what’s left behind.',
      sim(
        'conductor',
        {},
        'Let something go wrong, leave nothing behind, and get by with five links.',
        'left=0 failed=1 links<=5',
      ),
    ),
    hands(
      'Undo, back to front',
      'The conductor keeps a list of what’s done. If a step fails, it goes through the list backward. One of the steps has no way back yet.',
      js(
        `const plan = [
  { step: 'hold 12 roses', undo: 'give them back' },
  { step: 'charge $49', undo: '' },  // try 'pay $49 back'
  { step: 'plan the bouquet', undo: 'free the time' },
  { step: 'book a courier', fails: true },
]
const done = []
for (const { step, undo, fails } of plan) {
  console.log(fails ? 'FAILED' : 'ok', step)
  if (fails) break
  done.unshift({ step, undo })  // the latest one comes first
}
for (const { step, undo } of done)
  console.log(undo ? 'undo: ' + undo : 'STILL DONE: ' + step)`,
        "Write a way back for the charge: `'pay $49 back'`.",
        "undo: '' },  // try 'pay $49 back' ~> undo: 'pay $49 back' },",
        'undo: pay $49 back',
      ),
      'So every step needs its opposite, and you have to think of it on the day you write the step.',
    ),
  ],
  1672: [
    hands(
      'Pull the plug',
      'A program works through a recipe. If the power goes out, it starts again from the top, because it remembers nothing. Try to charge the card twice, and then make that impossible.',
      sim(
        'powercut',
        {},
        'Cut the power right after the card was charged, finish the order, and charge only once.',
        'risky>=1 charges=1 done=1',
      ),
    ),
    hands(
      'A notebook in four lines',
      'Every step goes through the function `step`. It could look into a notebook first, and skip what’s already done.',
      js(
        `const notebook = {}      // is still there after a power cut
const useIt = false      // try true
let charged = 0

function step(name, work) {
  if (notebook[name]) return
  work()
  notebook[name] = useIt
}
function order(powerCut) {
  step('hold', () => console.log('12 roses held'))
  step('charge', () => console.log('charge number', ++charged))
  if (powerCut) return console.log('*** power cut ***')
  step('mail', () => console.log('mail sent'))
}
order(true)
order(false)             // starts again from the top`,
        'Turn the notebook on: `true`.',
        'const useIt = false      // try true ~> const useIt = true',
        '/power cut \\*\\*\\*\\nmail sent/',
      ),
      'The function `order` reads like a normal program. It still runs from the top each time, only much faster.',
    ),
  ],
  1673: [
    hands(
      'Eighteen of two thousand',
      'Yesterday, 2,000 orders came in. Eighteen of them had some trouble on the way, for four different reasons. Every envelope below is one of those customers.',
      sim(
        'lostletter',
        {},
        'Know about all of them, find at most one too late, keep the lanes free, and ring at most five times.',
        'silent=0 late<=1 behind=0 calls<=5',
      ),
    ),
    hands(
      'Compare two lists',
      'No bell rang for these. The query puts orders next to deliveries, and shows what’s missing. But an order from an hour ago isn’t missing, it’s just new.',
      sql(
        `-- Which orders never arrived?
SELECT orders.number, orders.name, orders.hours_ago
FROM orders
LEFT JOIN deliveries
  ON deliveries.number = orders.number
WHERE deliveries.number IS NULL
  AND orders.hours_ago > 0      -- try 24
ORDER BY orders.hours_ago DESC;`,
        'Only look at orders that are older than `24` hours.',
        'AND orders.hours_ago > 0      -- try 24 ~> AND orders.hours_ago > 24',
        '/hours_ago\\n4698 \\| Ida \\| 31(?!\\n)/',
        `CREATE TABLE orders (number INTEGER, name TEXT, hours_ago INTEGER);
CREATE TABLE deliveries (number INTEGER, day TEXT);
INSERT INTO orders VALUES (4695,'Ana',33),(4696,'Ben',32),(4698,'Ida',31),(4702,'Cleo',26),(4709,'Noor',9),(4710,'Emil',3),(4711,'Yuki',1);
INSERT INTO deliveries VALUES (4695,'Tuesday'),(4696,'Tuesday'),(4702,'Tuesday');`,
      ),
      'One line. It’s Ida, and yesterday was the birthday. Next time, let this run every hour.',
    ),
  ],
} as Record<number, [Page, Page]>
