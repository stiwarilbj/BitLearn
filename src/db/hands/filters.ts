import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  953: [
    hands(
      'Build your own SELECT',
      'A SELECT does two things: it picks rows, and it picks columns. In Python, that’s one line. Watch what happens to rows that look the same afterward.',
      python(
        `columns = ["id", "total"]  # try ["total"]
orders = [
    {"id": 101, "total": 50, "status": "paid"},
    {"id": 102, "total": 50, "status": "paid"},
    {"id": 103, "total": 20, "status": "open"},
]

def select(columns, rows, where):
    return [tuple(row[c] for c in columns)
            for row in rows if where(row)]

result = select(columns, orders, lambda r: r["status"] == "paid")
for row in result:
    print(row)

# SQL keeps both, unless you ask for DISTINCT.
print("rows:", len(result), "- different:", len(set(result)))`,
        'Only pick the total: `["total"]`.',
        'columns = ["id", "total"] ~> columns = ["total"]',
        'different: 1',
      ),
    ),
    hands(
      'Only the paid ones',
      'You want a simple list of everything that has been paid, in the order of the IDs.',
      lab('Show all paid receipts by ID, without another filter or a limit.'),
    ),
  ],
  954: [
    hands(
      'The last evening of May',
      '“Until May 31” sounds right. But for the computer, a day starts at midnight, and the order from 6 p.m. is already later than that.',
      sql(
        `-- All orders in May
SELECT id, placed
FROM orders
WHERE placed >= '2026-05-01'
  AND placed <= '2026-05-31'; -- try < '2026-06-01'`,
        "Better say “before June 1”: `< '2026-06-01'`.",
        "placed <= '2026-05-31' ~> placed < '2026-06-01'",
        '2026-05-31 18:00',
        'orders(id, placed): 1, 2026-05-01 08:00; 2, 2026-05-17 12:30; 3, 2026-05-31 18:00; 4, 2026-06-01 00:00',
      ),
    ),
    hands(
      'Exactly 20 counts as well',
      '“At least 20” includes the 20. A receipt without an amount, on the other hand, isn’t included.',
      lab('Show every receipt of at least 20, paid or not, starting with 101.'),
    ),
  ],
  955: [
    hands(
      'Unknown isn’t equal to anything',
      'NULL means that you don’t know the value. Is something unknown equal to 20? Unknown. Is it equal to another unknown? Also unknown.',
      sql(
        `-- Look at the last row: neither equal nor different
SELECT id, total,
       total = 20 AS is_20,
       total <> 20 AS is_not_20
FROM orders;

-- How many don't have a total yet?
SELECT COUNT(*) AS found
FROM orders
WHERE total = NULL; -- try IS NULL`,
        'Ask the right way: `IS NULL`.',
        'total = NULL ~> total IS NULL',
        '/^1$/',
        'orders(id, total): 1, 20; 2, 35; 3, null',
      ),
    ),
    hands(
      'Find what’s missing',
      'One open order doesn’t have an amount yet. You can’t find it by comparing, only by asking for NULL.',
      lab('Find the open receipt without an amount, without a limit.'),
    ),
  ],
  956: [
    hands(
      'AND goes first',
      'In math, you multiply before you add. In SQL, AND comes before OR. Without parentheses, the limit of 40 only applies to one half.',
      sql(
        `-- Paid or sent, and at least 40 dollars
SELECT id, status, total
FROM orders
-- try (status = 'paid' OR status = 'sent')
WHERE status = 'paid' OR status = 'sent'
  AND total >= 40;`,
        'Put parentheses around the OR.',
        "WHERE status = 'paid' OR status = 'sent' ~> WHERE (status = 'paid' OR status = 'sent')",
        '/(?<![\\s\\S])(?![\\s\\S]*paid \\| 10)/',
        'orders(id, status, total): 1, paid, 10; 2, sent, 15; 3, sent, 60; 4, paid, 80; 5, open, 90',
      ),
    ),
    hands(
      'Both have to be true',
      'Paid alone isn’t enough, and neither is the amount alone. A receipt has to pass both tests.',
      lab('Find all paid receipts of at least 40, by ID and without a limit.'),
    ),
  ],
  957: [
    hands(
      'Three in first place',
      'Three orders have the highest amount. Without a second rule, a different one can be on top each time you reload the page.',
      python(
        `import random
random.seed(5)
second_rule = False  # try True
orders = [(101, 50), (102, 30), (103, 50), (104, 50)]

winners = []
for reload in range(6):
    # A database may return the rows in any order.
    orders.sort(key=lambda o: random.random())
    if second_rule:
        best = min(orders, key=lambda o: (-o[1], o[0]))
    else:
        best = max(orders, key=lambda o: o[1])
    winners.append(best[0])

print("on top each time:", winners)
print("always the same:", len(set(winners)) == 1)`,
        'Let the smaller number decide: set `second_rule` to `True`.',
        'second_rule = False ~> second_rule = True',
        'always the same: True',
      ),
    ),
    hands(
      'There can be only one',
      'Two receipts are at 50. The order ID decides which of them you see.',
      lab('From all receipts, show only the highest one. 102 should win.'),
    ),
  ],
  958: [
    hands(
      'Page two repeats itself',
      'You’ve seen page one, and then a big order comes in. Everything moves down by one, and “skip two” shows you order 2 again.',
      sql(
        `-- Page one showed the orders 1 and 2. Now this one comes in:
INSERT INTO orders VALUES (9, 90);

-- Page two
SELECT id, total
FROM orders -- try WHERE total < 40
ORDER BY total DESC
LIMIT 2 OFFSET 2;`,
        'Go on after the last amount you saw: `WHERE total < 40`.',
        `FROM orders -- try WHERE total < 40 ~> FROM orders WHERE total < 40
LIMIT 2 OFFSET 2 ~> LIMIT 2`,
        '5 | 20',
        'orders(id, total): 1, 50; 2, 40; 3, 30; 5, 20',
      ),
    ),
    hands(
      'The first page',
      'A page is nothing more than an order and a limit. Take the two highest receipts.',
      lab('Show the two highest of all receipts.'),
    ),
  ],
  959: [
    hands(
      'First sort out, then cut',
      'You want the three cheapest prices. Without DISTINCT, the same price takes up two of the three places.',
      js(
        `const different = false // try true
const prices = [10, 30, 10, 20, 50, 20]

let list = [...prices].sort((a, b) => a - b) // like ORDER BY
if (different) list = [...new Set(list)] // like DISTINCT
const cheapest = list.slice(0, 3) // like LIMIT 3

console.log('all of them:', list.join(', '))
console.log('the three cheapest:', cheapest.join(', '))
// DISTINCT comes before LIMIT. The other way around,
// you'd be left with fewer than three.`,
        'Count every price only once: set `different` to `true`.',
        'const different = false ~> const different = true',
        'the three cheapest: 10, 20, 30',
      ),
    ),
    hands(
      'Every receipt counts',
      'This time, two receipts with the same amount should both be on the list.',
      lab('Show the three cheapest paid receipts, starting with 106.'),
    ),
  ],
  960: [
    hands(
      'A search that gives away everything',
      'Some apps glue what you type straight into the query. Then a clever “name” changes the question itself. That’s why you should always hand over input separately.',
      sql(
        `-- The app writes whatever you type into this query.
SELECT id, buyer, total
FROM receipts
WHERE buyer = 'Ada'; -- try 'Ada' OR '1' = '1'

-- With a placeholder, it stays a name and nothing more:
-- WHERE buyer = ?`,
        "Type something nasty: `'Ada' OR '1' = '1'`.",
        "WHERE buyer = 'Ada'; ~> WHERE buyer = 'Ada' OR '1' = '1';",
        'Cy',
        'receipts(id, buyer, total): 1, Ada, 30; 2, Bo, 20; 3, Cy, 50',
      ),
    ),
    hands(
      'The most expensive open one',
      'Open receipts may not have an amount yet. Leave those out before you look for the highest.',
      lab('Find the highest open receipt of at least 20, and show only that one.'),
    ),
  ],
} as Record<number, [Page, Page]>
