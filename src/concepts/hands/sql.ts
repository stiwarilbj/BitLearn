import { hands, lab, type Page } from '../../read/model.ts'
import { python, sql } from '../../run/model.ts'

export default {
  753: [
    hands(
      'Who knows nothing?',
      'NULL means “unknown”. If you ask whether something unknown equals something unknown, the answer is unknown, too, and the row is left out. SQL has a special question for this case.',
      sql(
        `SELECT name
FROM pets
WHERE age = NULL;  -- try IS NULL`,
        'Use `IS NULL` instead of the equals sign.',
        'age = NULL;  -- try IS NULL ~> age IS NULL;',
        'Kiki',
        'pets(name, age): Rex, 4; Tweety, 2; Kiki, NULL',
      ),
    ),
    hands(
      'What about those without an answer?',
      "`<> 'cat'` sounds like everyone except cats. But an empty field is neither equal nor unequal, so it drops out as well.",
      sql(
        `-- Everyone who isn't a cat
SELECT id, name, animal
FROM pets
WHERE animal <> 'cat' -- try OR animal IS NULL
;`,
        'Bring them in: add `OR animal IS NULL`.',
        "WHERE animal <> 'cat' ~> WHERE animal <> 'cat' OR animal IS NULL",
        '4 | Ziggy',
        'pets(id, name, animal): 1, Milo, cat; 2, Rex, dog; 3, Luna, cat; 4, Ziggy, null; 5, Coco, bird',
      ),
    ),
  ],
  754: [
    hands(
      'How many rows come out?',
      'Every order brings one row with its customer. With `LEFT JOIN`, those without an order get a row as well.',
      sql(
        `SELECT customers.name, orders.thing
FROM customers
LEFT JOIN orders -- try JOIN
  ON orders.customer = customers.id
ORDER BY customers.id;`,
        'Leave out those who bought nothing: use `JOIN`.',
        'LEFT JOIN orders ~> JOIN orders',
        '/Ben \\| cup$(?![\\s\\S]*Cy)/',
        `customers(id, name): 1, Ann; 2, Ben; 3, Cy; 4, Di
orders(id, customer, thing): 1, 1, lamp; 2, 1, book; 3, 2, cup`,
      ),
    ),
    hands(
      'Only the paid ones, but everybody',
      'You want to see all three customers, and next to them only orders that are paid.',
      lab('Show only paid orders and keep all three customers.'),
    ),
  ],
  755: [
    hands(
      'Two times three makes six',
      'An order has two items and three payments. If you join both to it, each item gets paired with each payment.',
      sql(
        `-- One order, two items, three payments
SELECT COUNT(*) AS lines
FROM orders
JOIN items ON items.order_id = orders.id
JOIN payments ON payments.order_id = orders.id
;`,
        'Leave out the payments: remove their `JOIN` line.',
        'JOIN payments ON payments.order_id = orders.id ~> -- no payments',
        '/^2$/',
        `orders(id, customer): 1, Ann
items(order_id, thing): 1, lamp; 1, book
payments(order_id, amount): 1, 10; 1, 20; 1, 5`,
      ),
    ),
    hands(
      'Eight rows from one order',
      'The items stay the same, and you change the number of payments.',
      lab('Produce exactly eight rows.'),
    ),
  ],
  756: [
    hands(
      'First filter, then group, then filter again',
      '`WHERE` looks at single rows, before anything gets counted. `HAVING` comes after counting and looks at whole groups.',
      sql(
        `SELECT city, COUNT(*) AS adults -- 4. what you see
FROM people
WHERE age >= 18                 -- 1. single rows
GROUP BY city                   -- 2. put together
HAVING COUNT(*) >= 2            -- 3. whole groups, try 3
ORDER BY city;                  -- 5. at the very end`,
        'Ask for more: `HAVING COUNT(*) >= 3`.',
        'COUNT(*) >= 2 ~> COUNT(*) >= 3',
        '/^Oslo \\| 3$(?![\\s\\S]*Rome)/',
        'people(name, age, city): Ann, 34, Oslo; Ben, 12, Oslo; Cy, 51, Oslo; Di, 28, Oslo; Eve, 19, Rome; Finn, 40, Rome; Gus, 9, Bonn',
      ),
    ),
    hands(
      'What is it worth, all together?',
      'The same order of steps with sums. Small orders are thrown out before anything is added up.',
      sql(
        `SELECT customer, SUM(price) AS total
FROM orders
WHERE price > 10 -- happens before adding up, try > 0
GROUP BY customer
ORDER BY total DESC;`,
        'Count the small ones as well: `price > 0`.',
        'WHERE price > 10 ~> WHERE price > 0',
        'Ann | 35',
        'orders(customer, price): Ann, 30; Ann, 5; Ben, 12; Ben, 12; Cy, 80; Cy, 4',
      ),
    ),
  ],
  757: [
    hands(
      'Change it in one place',
      'Ann’s email is in every one of Ann’s orders. If you only change one of them, the database says two different things.',
      sql(
        `UPDATE orders
SET email = 'ann@new.org'
WHERE id = 1; -- try name = 'Ann'

-- How many different emails does each person have?
SELECT name, COUNT(DISTINCT email) AS emails
FROM orders
GROUP BY name;`,
        "Change all of Ann’s rows: `WHERE name = 'Ann'`.",
        "WHERE id = 1; ~> WHERE name = 'Ann';",
        '/^Ann \\| 1$/',
        'orders(id, name, email): 1, Ann, ann@old.org; 2, Ann, ann@old.org; 3, Ben, ben@mail.org; 4, Ann, ann@old.org',
      ),
    ),
    hands(
      'Everything in its place',
      'Ann’s email is in the customer table once. An order only points to it. The price stays with the order, because it belongs to that day.',
      sql(
        `CREATE TABLE customers (id INT, name TEXT, email TEXT);
CREATE TABLE orders (id INT, customer_id INT, price INT);

-- Only one place to change
INSERT INTO customers VALUES (7, 'Ann', 'ann@old.org');
INSERT INTO orders VALUES (1, 7, 30), (2, 7, 45);

SELECT orders.id, email, price
FROM orders
JOIN customers ON customers.id = orders.customer_id;`,
        "Change the email in its one place: `'ann@new.org'`.",
        "'ann@old.org' ~> 'ann@new.org'",
        '2 | ann@new.org',
      ),
    ),
  ],
  758: [
    hands(
      'Sorted by last name, then by first name',
      'In a phone book, you quickly find all the Smiths, but not all the Annas. An index on two columns works the same way.',
      sql(
        `CREATE INDEX by_shop_and_day ON sales (shop, day);

-- How would you look for this?
EXPLAIN QUERY PLAN
SELECT amount
FROM sales
WHERE day = 3 -- try shop = 'B'
;`,
        "Search by the first column: `WHERE shop = 'B'`.",
        "WHERE day = 3 ~> WHERE shop = 'B'",
        'SEARCH',
        'sales(shop, day, amount): A, 1, 10; A, 3, 20; B, 2, 15; B, 3, 30; C, 3, 5',
      ),
    ),
    hands(
      'Side by side',
      'If you often look for one shop and several days, these entries should be next to each other in the index.',
      lab('Get B2 and B3 right next to each other.'),
    ),
  ],
  759: [
    hands(
      'Reading straight through is often faster',
      'With an index, each hit costs a jump to another place. If you need most of the book anyway, you’d better read it from the start.',
      python(
        `rows = 1000
hits = 800  # try 5
per_page = 20  # rows on one page

scan = rows // per_page * 1  # pages in a row are cheap
index = 3 + hits * 4  # find it, then jump for every single hit

chart({"read it all": scan, "index": index}, "Cost")
print("the database takes:",
      "the index" if index < scan else "reading it all")
# This is why your new index sometimes isn't used.
print("even at about", (scan - 3) // 4, "hits")`,
        'Look for fewer rows: `hits = 5`.',
        'hits = 800 ~> hits = 5',
        'the database takes: the index',
      ),
    ),
    hands(
      'At which point is it a tie?',
      'More hits make the index more expensive. Reading it all costs the same each time.',
      lab('Find the number of hits at which both cost the same.'),
    ),
  ],
  760: [
    hands(
      'One trip instead of many',
      'For 20 posts, the page asks for each author separately. The work is small, but the way there and back adds up.',
      python(
        `at_once = False  # try True
posts = [{"id": n, "author": n % 4} for n in range(20)]
trip = 5  # ms there and back

time = trip  # the posts themselves
if at_once:
    wanted = {p["author"] for p in posts}
    # WHERE id IN (0, 1, 2, 3)
    time += trip
    print("1 question for", len(wanted), "authors")
else:
    for p in posts:
        time += trip
    print(len(posts), "questions, one for each post")

print("time:", time, "ms")`,
        'Ask for all of them at once: set `at_once` to `True`.',
        'at_once = False ~> at_once = True',
        'time: 10 ms',
      ),
    ),
    hands(
      'At most three trips',
      'You can also ask in groups. The larger a group, the fewer trips it takes.',
      lab('Find the smallest group that gets by with three trips.'),
    ),
  ],
} as Record<number, [Page, Page]>
