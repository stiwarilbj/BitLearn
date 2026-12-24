import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  961: [
    hands(
      'Try every pair',
      'A join is nothing mysterious: it goes through every pair and keeps the ones that fit. Ada has two orders, so that name shows up twice.',
      python(
        `customers = [(1, "Ada"), (2, "Bo"), (4, "Dee")]
# Number of the order, and who bought it
orders = [(101, 1), (102, 1), (103, 2), (106, None)]  # try 4

pairs, tried = [], 0
for customer_id, name in customers:
    for number, buyer in orders:
        tried += 1
        if customer_id == buyer:  # this is the ON part
            pairs.append((name, number))

for name, number in pairs:
    print(name, number)
print("tried:", tried, "- kept:", len(pairs))`,
        'Give the guest order to Dee: `(106, 4)`.',
        '(106, None) ~> (106, 4)',
        'Dee 106',
      ),
    ),
    hands(
      'Five that fit together',
      'Four customers and six orders, but not everyone has ordered, and one order belongs to nobody.',
      lab('Get five pairs for all customers, without a payment test and with repeated names.'),
    ),
  ],
  962: [
    hands(
      'Don’t lose anyone',
      'Dee hasn’t ordered anything, so a normal join leaves that name out. A LEFT JOIN keeps everybody from the left table.',
      sql(
        `SELECT c.name, o.id AS order_id
FROM customers AS c
JOIN orders AS o ON o.customer = c.id -- try LEFT JOIN
ORDER BY c.id;`,
        'Keep them all: `LEFT JOIN`.',
        'JOIN orders AS o ON o.customer = c.id -- ~> LEFT JOIN orders AS o ON o.customer = c.id --',
        'Dee | NULL',
        `customers(id, name): 1, Ada; 2, Bo; 4, Dee
orders(id, customer): 101, 1; 102, 1; 103, 2`,
      ),
    ),
    hands(
      'Dee is on the list, too',
      'You want to see all four customers. For Dee, the order next to the name stays empty.',
      lab('Show all customers in six rows, without a payment test.'),
    ),
  ],
  963: [
    hands(
      'The same test in another place',
      'Bo hasn’t paid yet. After WHERE, the test throws out the whole row. After ON, it only decides which orders get attached.',
      sql(
        `-- All customers, with their paid orders
SELECT c.name, o.id, o.status
FROM customers AS c
LEFT JOIN orders AS o ON o.customer = c.id
WHERE o.status = 'paid'; -- try AND instead of WHERE`,
        'Move the test into the ON part: `AND` instead of `WHERE`.',
        "WHERE o.status = 'paid' ~> AND o.status = 'paid'",
        'Bo | NULL',
        `customers(id, name): 1, Ada; 2, Bo; 4, Dee
orders(id, customer, status): 101, 1, paid; 103, 2, open`,
      ),
    ),
    hands(
      'Two stay empty',
      'Everyone should be on the list. But only paid orders may stand next to the names.',
      lab('Keep all customers and attach only paid orders. Two of them stay empty.'),
    ),
  ],
  964: [
    hands(
      'A single NULL ruins the answer',
      'Who has never ordered? One order has no customer. Could that be Dee? The database can’t rule it out, so it returns nobody at all.',
      sql(
        `-- Who has never ordered anything?
SELECT name
FROM customers
WHERE id NOT IN (
  SELECT customer FROM orders
  -- try WHERE customer IS NOT NULL
);`,
        'Leave out the unknown one: `WHERE customer IS NOT NULL`.',
        '-- try WHERE customer IS NOT NULL ~> WHERE customer IS NOT NULL',
        'Dee',
        `customers(id, name): 1, Ada; 2, Bo; 4, Dee
orders(id, customer): 101, 1; 103, 2; 106, null`,
      ),
    ),
    hands(
      'Who’s missing?',
      'If nothing fits on the right side, there’s an empty order next to the name. That’s how you find Dee.',
      lab('Show only Dee, with an empty order and without a payment test.'),
    ),
  ],
  965: [
    hands(
      'One is enough',
      'Each buyer should get one email. If you go through all orders, Ada gets three. You only need to know whether there is one, and then you can stop.',
      python(
        `stop_early = False  # like EXISTS, try True
orders = [("Ada", "paid"), ("Ada", "paid"), ("Bo", "open"),
          ("Ada", "paid"), ("Cy", "paid")]

emails, looked_at = [], 0
for name in ("Ada", "Bo", "Cy"):
    for buyer, status in orders:
        looked_at += 1
        if buyer == name and status == "paid":
            emails.append(name)
            if stop_early:
                break  # one is enough to know it

print("emails to:", emails)
print("orders looked at:", looked_at)`,
        'Stop at the first one: set `stop_early` to `True`.',
        'stop_early = False ~> stop_early = True',
        "emails to: ['Ada', 'Cy']",
      ),
    ),
    hands(
      'Each name only once',
      'Ada has paid twice, but is still one person. So each name should appear once.',
      lab('With an inner join and the test in WHERE, list everyone who has paid, each name once.'),
    ),
  ],
  966: [
    hands(
      'Sixty dollars for a thirty-dollar order',
      'The first order has two products, so it appears twice after the join. If you add up the totals now, you count it twice as well.',
      sql(
        `-- Two orders: 30 and 50 dollars
SELECT SUM(o.total) AS income
FROM orders AS o
-- try JOIN (SELECT DISTINCT order_id FROM items) AS i
JOIN items AS i
  ON i.order_id = o.id;`,
        'Attach each order only once, with `SELECT DISTINCT order_id`.',
        'JOIN items AS i ~> JOIN (SELECT DISTINCT order_id FROM items) AS i',
        '/^80$/',
        `orders(id, total): 1, 30; 2, 50
items(order_id, product): 1, tea; 1, cup; 2, tea`,
      ),
    ),
    hands(
      'Ada, and Ada again',
      'Ada has two orders. In the result, there’s one row for each of them.',
      lab('With an inner join, show Ada twice, without a payment test.'),
    ),
  ],
  967: [
    hands(
      'Everyone with everything',
      'Forget the condition, and each customer is paired with each order. With small tables, you’ll hardly notice. With large ones, it’s half a billion rows.',
      python(
        `forgotten = True  # the ON part, try False
customers = ["Ada", "Bo", "Cy", "Dee"]
buyers = ["Ada", "Ada", "Bo", "Cy", "Cy"]  # of the five orders

board, rows = [], 0
for name in customers:
    line = []
    for buyer in buyers:
        fits = forgotten or name == buyer
        line.append("green" if fits else "gray")
        rows += fits
    board.append(line)

grid(board, "Customers down, orders across")
print("rows:", rows)
# In a real shop, with 10,000 customers and 50,000 orders
print("real shop:", 10_000 * 50_000 if forgotten else 50_000)`,
        'Put the condition back: `forgotten = False`.',
        'forgotten = True ~> forgotten = False',
        'rows: 5',
      ),
    ),
    hands(
      'All the possible pairs',
      'Sometimes you do want every combination, for a table of sizes and colors, for example.',
      lab('Produce all 24 possible pairs.'),
    ),
  ],
  968: [
    hands(
      'What’s missing on which side?',
      'Dee has no order, and one order has no customer. A LEFT JOIN only finds the first gap. A FULL JOIN finds both.',
      sql(
        `-- Who or what doesn't have a partner?
SELECT c.name, o.id AS order_id
FROM customers AS c
LEFT JOIN orders AS o ON o.customer = c.id -- try FULL JOIN
WHERE c.id IS NULL OR o.id IS NULL;`,
        'Look at both sides: `FULL JOIN`.',
        'LEFT JOIN orders AS o ON o.customer = c.id -- ~> FULL JOIN orders AS o ON o.customer = c.id --',
        'NULL | 106',
        `customers(id, name): 1, Ada; 2, Bo; 4, Dee
orders(id, customer): 101, 1; 103, 2; 106, null`,
      ),
    ),
    hands(
      'Nobody gets lost',
      'Seven rows: five pairs, one customer without an order and one order without a customer.',
      lab('Get all seven rows from both sides, without a payment test.'),
    ),
  ],
} as Record<number, [Page, Page]>
