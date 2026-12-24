import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  969: [
    hands(
      'Five guests, three answers',
      'COUNT with a little star counts rows. `COUNT(stars)` only counts the rows that have an answer in them. Both are right, just for different questions.',
      sql(
        `-- How many guests have rated us?
SELECT COUNT(*) AS answers, -- try COUNT(stars)
       SUM(stars) AS stars
FROM reviews;`,
        'Count the answers: `COUNT(stars)`.',
        'COUNT(*) AS answers ~> COUNT(stars) AS answers',
        '3 | 12',
        'reviews(guest, stars): Ada, 5; Bo, null; Cy, 3; Dee, null; Eve, 4',
      ),
    ),
    hands(
      'Only what’s known',
      'There are six receipts, and one of them has no amount. So how many amounts are there?',
      lab('Count the known amounts for the whole shop, paid or not.'),
    ),
  ],
  970: [
    hands(
      'One pile for each value',
      'GROUP BY makes piles: every row goes to the others with the same value. Then you add up each pile. What’s unknown gets a pile of its own.',
      python(
        `by = "buyer"  # try "city"
orders = [
    {"buyer": "Ada", "city": "Lima", "total": 80},
    {"buyer": "Bo", "city": "Oslo", "total": 20},
    {"buyer": "Cy", "city": "Lima", "total": 80},
    {"buyer": None, "city": None, "total": 10},
    {"buyer": "Bo", "city": "Oslo", "total": 45},
]

piles = {}
for order in orders:
    piles.setdefault(order[by], []).append(order["total"])

sums = {str(value): sum(pile) for value, pile in piles.items()}
chart(sums, "Dollars by " + by)
for value in sums:
    print(value + ":", sums[value])`,
        'Group by `"city"`.',
        'by = "buyer" ~> by = "city"',
        'Lima: 160',
      ),
    ),
    hands(
      'A sum for each buyer',
      'There are three buyers with orders and one guest. That makes four piles.',
      lab('Add up the amounts for each buyer, paid or not, in four groups.'),
    ),
  ],
  971: [
    hands(
      'Before the pile, or after it?',
      'WHERE sorts out rows before they’re put on a pile. HAVING sorts out whole piles afterward. Cy has two orders, but only one of them is paid.',
      sql(
        `-- A gift for everyone with two paid orders
SELECT buyer, COUNT(*) AS orders
FROM orders
-- try WHERE status = 'paid'
GROUP BY buyer
HAVING COUNT(*) >= 2;`,
        "Only count paid ones: `WHERE status = 'paid'`.",
        "-- try WHERE status = 'paid' ~> WHERE status = 'paid'",
        '/(?<![\\s\\S])(?![\\s\\S]*Cy)/',
        'orders(buyer, status): Ada, paid; Ada, paid; Cy, paid; Cy, open; Bo, paid',
      ),
    ),
    hands(
      'Two filters in a row',
      'First, everything goes that isn’t paid. Then you only keep the piles that are large enough.',
      lab('Count only paid rows, and keep the buyers with at least two.'),
    ),
  ],
  972: [
    hands(
      'Don’t average the averages',
      'Oslo has two orders, Rome has eight. If you take the middle of both averages, the two orders count as much as the eight.',
      python(
        `fair = False  # try True
shops = {"Oslo": [10, 20], "Rome": [50] * 8}  # dollars

for name, orders in shops.items():
    average = sum(orders) / len(orders)
    print(name, "average:", average, "from", len(orders))

if fair:
    # Add up everything first, then divide once.
    total = sum(sum(orders) for orders in shops.values())
    count = sum(len(orders) for orders in shops.values())
    result = total / count
else:
    result = sum(sum(o) / len(o) for o in shops.values()) / 2

print("overall average:", result)`,
        'Count every order the same: set `fair` to `True`.',
        'fair = False ~> fair = True',
        'average: 43.0',
      ),
    ),
    hands(
      'Known amounts on both sides',
      'There are paid and open receipts. One of the open ones doesn’t have an amount.',
      lab('Count the known amounts by status, paid and open, in groups of at least two.'),
    ),
  ],
  973: [
    hands(
      'Every row, plus the whole',
      'GROUP BY turns many rows into one. A window keeps them all and writes the sum next to each. That’s how you get shares.',
      sql(
        `-- How many percent of the buyer's total is this order?
SELECT id, buyer, total,
       100 * total / SUM(total)
         OVER (PARTITION BY buyer) AS percent -- try OVER ()
FROM orders;`,
        'Compare with the whole shop: `OVER ()`.',
        'OVER (PARTITION BY buyer) ~> OVER ()',
        '100 | 50',
        'orders(id, buyer, total): 1, Ada, 30; 2, Ada, 70; 3, Bo, 100',
      ),
    ),
    hands(
      'All six rows stay',
      'You want to see how the sum grows for each buyer, without losing a single receipt.',
      lab('Show a running sum for each buyer, paid or not, and keep all six rows.'),
    ),
  ],
  974: [
    hands(
      'Two on the same day',
      'A running balance adds up row by row. But if you only sort by day, all rows from one day count as the same step.',
      sql(
        `-- The balance after each payment
SELECT id, day, amount,
       SUM(amount) OVER (ORDER BY day) AS balance
       -- try ORDER BY day, id
FROM account;`,
        'Sort by the ID as well: `ORDER BY day, id`.',
        '(ORDER BY day) ~> (ORDER BY day, id)',
        '1 | 1 | 30 | 30',
        'account(id, day, amount): 1, 1, 30; 2, 1, 20; 3, 2, 50',
      ),
    ),
    hands(
      'One long sum',
      'Add up the whole shop, one receipt after the other, no matter who bought it.',
      lab('Add up all six receipts one by one, paid or not, until you reach 160.'),
    ),
  ],
  975: [
    hands(
      'Two in first place',
      'Bo and Cy were equally fast. ROW_NUMBER still makes one of them second. RANK gives the same place to both, and then skips one.',
      sql(
        `SELECT runner, seconds,
       ROW_NUMBER() OVER (ORDER BY seconds) AS place
       -- try RANK()
FROM race;`,
        'Be fair: `RANK()`.',
        'ROW_NUMBER() OVER ~> RANK() OVER',
        'Cy | 58 | 1',
        'race(runner, seconds): Ada, 61; Bo, 58; Cy, 58; Dee, 64',
      ),
    ),
    hands(
      'How many are in the race?',
      'Before you hand out places, you should know how many rows take part.',
      lab('Count the paid rows by status, in a group of at least four.'),
    ),
  ],
  976: [
    hands(
      'Step by step, with names',
      'A long query is easier to read if each step has a name. First only the paid ones, then the regulars, and then the running sum.',
      sql(
        `WITH paid AS (
  SELECT * FROM orders WHERE status = 'paid'
), regulars AS (
  SELECT buyer FROM paid
  GROUP BY buyer HAVING COUNT(*) >= 2 -- try 1
)
SELECT id, buyer, total,
       SUM(total) OVER (PARTITION BY buyer ORDER BY id) AS so_far
FROM paid
WHERE buyer IN (SELECT buyer FROM regulars);`,
        'Take everyone who has bought at least once: `>= 1`.',
        'COUNT(*) >= 2 ~> COUNT(*) >= 1',
        'Cy',
        'orders(id, buyer, status, total): 101, Ada, paid, 30; 102, Ada, paid, 50; 104, Cy, paid, 50; 105, Cy, open, 20',
      ),
    ),
    hands(
      'The regulars’ balance',
      'Only paid receipts count, and only buyers who have come back. For them, you want to see the sum grow.',
      lab('Show a running sum of paid rows, only for buyers with at least two.'),
    ),
  ],
} as Record<number, [Page, Page]>
