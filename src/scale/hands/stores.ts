import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1417: [
    hands(
      'Count the trips',
      'Each zigzag is one trip from the page to the database and back. Move them further apart, too.',
      sim(
        'trips',
        {},
        'Show 50 shows from a database that’s 20 ms away, in at most 30 ms.',
        'rows>=50 way>=20 ms<=30',
      ),
      'With 1 ms, all three ways look fine. The distance shows which one was a good idea.',
    ),
    hands(
      'Two trips instead of six',
      'The program prints every question it asks. It’s a loop that anybody could have written.',
      python(
        `ask_for_all = False      # try True
shows = ask("SELECT id, name FROM shows")

if ask_for_all:
    ids = ", ".join(str(show[0]) for show in shows)
    ask("SELECT * FROM prices WHERE show_id IN (" + ids + ")")
else:
    for show in shows:
        ask("SELECT * FROM prices WHERE show_id = " + str(show[0]))

print("trips:", len(asked))`,
        'Ask for all the prices at once.',
        'ask_for_all = False ~> ask_for_all = True',
        '/^trips: 2$/',
        'asked = []\ndef ask(question):\n    asked.append(question)\n    print("->", question)\n    if "FROM shows" in question:\n        return [(1, "Hamlet"), (2, "Swan Lake"), (3, "Jazz Night"), (4, "Magic Flute"), (5, "Stand-up")]\n    return []',
      ),
      'Turn on such a printout while you’re developing. The mistake is hard to see in the code, and easy to see here.',
    ),
  ],
  1418: [
    hands(
      'Add a few copies',
      'The main database is overloaded. Give the readers copies, and check who can’t find their own comment.',
      sim(
        'replicas',
        {},
        'Serve 12,000 reads per second with at most 4 copies, all machines at 90% or less, and nobody missing their comment.',
        'reads>=12000 copies<=4 top<=90 missing<=0',
      ),
      'Only a few people read right after writing. So it hardly costs anything to send them to the main one.',
    ),
    hands(
      'Read your own comment',
      'The copy is one step behind the main database. Ana writes something and looks right away.',
      js(
        `const wait = 0        // steps on the main one, try 2
const main = []
const copy = []
let lastWrite = -99

function write(step, text) {
  main.push(text)
  lastWrite = step
}
function read(step) {
  return step - lastWrite < wait ? main : copy
}
write(1, 'Great show!')
console.log('Ana sees', read(1).length, 'comments')
copy.push(...main)               // the copy catches up
console.log('later, she sees', read(5).length)`,
        'Let Ana read from the main one for `2` steps after writing.',
        'const wait = 0 ~> const wait = 2',
        'Ana sees 1 comments',
      ),
      'Everybody else goes on reading from the copy. That’s why it stays cheap.',
    ),
  ],
  1419: [
    hands(
      'Choose the cut',
      'Six machines, and three questions that people ask. The best cut is even, and most questions need one machine.',
      sim(
        'shards',
        {},
        'Keep every machine at 20% or less, and ask at most 1.6 machines per question on average.',
        'top<=20 mean<=1.6',
      ),
      'By customer, plus a hint inside each order number. Many big shops do exactly that.',
    ),
    hands(
      'Room to grow',
      'Orders are cut into pieces, and pieces are put on machines. See how many pieces have to be cut again if you add one machine.',
      python(
        `pieces = 4      # try 480
before = 4
after = 5

def machine(piece, machines):
    return piece * machines // pieces

load = [0] * after
for piece in range(pieces):
    load[machine(piece, after)] += 1

print("pieces per machine before:", pieces / before)
print("pieces per machine after:", load)
if min(load) == 0:
    print("one machine gets nothing. Cut everything again?")`,
        'Cut into `480` pieces from the start.',
        'pieces = 4 ~> pieces = 480',
        '/after: \\[96, 96, 96, 96, 96\\]/',
      ),
      'Pieces are free as long as they’re small. Cutting them again later would touch every single row.',
    ),
  ],
  1420: [
    hands(
      'You’re the mover',
      'Six chores, in any order you like. Twenty new orders come in every hour, whatever you do.',
      sim(
        'relocate',
        {},
        'Do all six chores without an error, a missing order or a lost row.',
        'done>=6 harm<=0',
      ),
      'There are 720 possible orders, and only seven of them do no harm.',
    ),
    hands(
      'Two homes, one gap',
      'Both tables should be the same. Find the orders that only the old one has.',
      sql(
        `-- Which orders are missing in the new home?
SELECT old_orders.id, old_orders.show
FROM old_orders
JOIN new_orders           -- try LEFT JOIN new_orders
  ON new_orders.id = old_orders.id
WHERE new_orders.id IS NULL;`,
        'Use `LEFT JOIN`, which also keeps the rows without a partner.',
        'JOIN new_orders           -- ~> LEFT JOIN new_orders      --',
        '/4 *\\|? *Jazz Night[^]*6 *\\|? *Hamlet|Jazz Night[^]*Hamlet/',
        'old_orders(id, show): 1, Hamlet; 2, Swan Lake; 3, Hamlet; 4, Jazz Night; 5, Swan Lake; 6, Hamlet\nnew_orders(id, show): 1, Hamlet; 2, Swan Lake; 3, Hamlet; 5, Swan Lake',
      ),
      'An ordinary join only shows pairs, so it can never show what’s missing. This one line has saved many moves.',
    ),
  ],
  1421: [
    hands(
      'Open or close the door',
      '400 requests want something from a database with 8 cores. Decide how many may talk to it at the same time.',
      sim('counter', {}, 'Bring the time until everybody has an answer down to 310 ms.', 'total<=310'),
      'The curve has a sharp left end and a long, slow right one. Most systems live too far on the right.',
    ),
    hands(
      'Borrow late, give back early',
      'Ten requests share two connections. Each one asks the database for 10 ms and the payment partner for 90 ms.',
      js(
        `const holdWhilePaying = true    // try false
const connections = 2
const database = 10, partner = 90
const free = Array(connections).fill(0)
let end = 0

for (let request = 1; request <= 10; request++) {
  free.sort((a, b) => a - b)
  const start = free[0]           // wait for a connection
  const held = database + (holdWhilePaying ? partner : 0)
  free[0] = start + held          // give it back
  end = Math.max(end, start + database + partner)
}
console.log('all done after', end, 'ms')`,
        'Give the connection back before paying.',
        'holdWhilePaying = true ~> holdWhilePaying = false',
        'all done after 140 ms',
      ),
      'The database had just as much to do in both cases. The difference is what it was waiting for.',
    ),
  ],
  1422: [
    hands(
      'When do you do the math?',
      'Set how often people look and how often something is sold. Then choose when to add it up.',
      sim(
        'feed',
        {},
        'With 20,000 looks and 20,000 sales an hour, get by with 15 seconds of work, and at most 1 minute old.',
        'looks>=20000 changes>=20000 cost<=15 old<=1',
      ),
      'If there’s a lot of both, the clock wins. One minute old is fine for nearly everything that’s only looked at.',
    ),
    hands(
      'A total that keeps itself',
      'Each sale adds to a running total. The database can do that by itself, with a trigger.',
      sql(
        `-- Each new sale also changes the total
CREATE TRIGGER add_up AFTER INSERT ON sales
BEGIN
  UPDATE totals SET amount = 0       -- try amount + NEW.price
  WHERE show = NEW.show;
END;

INSERT INTO sales VALUES ('Hamlet', 40), ('Hamlet', 60);

SELECT totals.show, totals.amount AS running,
       (SELECT SUM(price) FROM sales) AS checked
FROM totals;`,
        'Add the price of the new sale: `amount + NEW.price`.',
        'amount = 0       -- ~> amount = amount + NEW.price  --',
        '/Hamlet *\\|? *100 *\\|? *100|Hamlet[^0-9]*100[^0-9]*100/',
        'sales(show, price):\ntotals(show, amount): Hamlet, 0',
      ),
      'The second number adds up everything again. That’s the nightly check, in one line.',
    ),
  ],
  1423: [
    hands(
      'What may go upstairs?',
      'Yellow months are on fast disks. The bars show how often people ask about each one.',
      sim(
        'attic',
        {},
        'Pay at most $300 a month, answer 90% of questions quickly, and search in 6 ms.',
        'cost<=300 quick>=90 search<=6',
      ),
      'About a sixth of the months is enough for nine out of ten questions.',
    ),
    hands(
      'Pack the boxes',
      'One file per year. Look at what takes up all the space, then pack the oldest ones.',
      sql(
        `-- What would we save by moving old years away?
SELECT year,
       gigabytes,
       asked,
       ROUND(1.0 * asked / gigabytes, 1) AS asked_per_gb
FROM orders_by_year
WHERE asked >= 0           -- try: asked < 1000
ORDER BY year;`,
        'Show only the years with fewer than `1000` questions a month.',
        'WHERE asked >= 0 ~> WHERE asked < 1000',
        '/^(?![^]*2026)[^]*2023/',
        'orders_by_year(year, gigabytes, asked): 2022, 640, 90; 2023, 810, 240; 2024, 980, 830; 2025, 1200, 41000; 2026, 1400, 910000',
      ),
      'Almost half of all the space is for less than 0.2% of the questions. Decide with a list like this one, not with a feeling.',
    ),
  ],
  1424: [
    hands(
      'Build only what’s needed',
      'Choose how many reviews there are, and then what you’ve built. Too much counts against you, too.',
      sim(
        'reviews',
        {},
        'Get ready for a hundred million reviews, without a single thing that nobody needs yet.',
        'era>=3 ok>=1 extra<=0',
      ),
      'Now go up to a billion. The last step costs more days than all the others together.',
    ),
    hands(
      'The next ten, please',
      'Eight reviews, three on each page. The second page can skip rows, or continue after the last one that was shown.',
      sql(
        `-- Page 2 of the reviews. The last one shown was number 6.
SELECT id, stars, words
FROM reviews
WHERE id <= 99         -- try: id < 6
ORDER BY id DESC
LIMIT 3;`,
        'Continue after review 6: `id < 6`.',
        'WHERE id <= 99 ~> WHERE id < 6',
        '/^(?![^]*Goosebumps)[^]*Too loud/',
        'reviews(id, stars, words): 1, 5, First!; 2, 4, Lovely; 3, 2, Too long; 4, 5, Magic; 5, 3, Too loud; 6, 5, Again please; 7, 4, Great cast; 8, 5, Goosebumps',
      ),
      'With an index on `id`, the database goes straight to number 5. It doesn’t matter if there are eight reviews or a billion.',
    ),
  ],
} as Record<number, [Page, Page]>
