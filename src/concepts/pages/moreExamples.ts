import { html, js, python, shell, sql } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

const shop = `customers(id, name): 1, Ann; 2, Bo; 3, Cy
orders(id, customer_id, total): 10, 1, 40; 11, 1, 25; 12, 2, 90`

// Lessons 748 to 816. The first half of the course is in examples.ts.
export const more: Examples = {
  748: [
    between(
      'What counts as the same origin?',
      `Two addresses have the same origin only if the protocol, the host and the port all match. The path doesn't matter. The browser makes this comparison for you.`,
      js(
        `
const page = 'https://shop.com/cart'
const other = 'https://shop.com:8443/api' // remove :8443

const a = new URL(page)
const b = new URL(other)

console.log(a.origin)
console.log(b.origin)
console.log(a.origin === b.origin ? 'same origin' : 'a stranger')`,
        'Remove the port. Without one, https uses 443.',
        "'https://shop.com:8443/api' // remove :8443 ~> 'https://shop.com/api'",
        'same origin',
      ),
    ),
  ],
  750: [
    first(
      'While someone reads page 1, a new post arrives. Load page 2 without showing a post twice.',
      'Pages of three posts each, with the newest first. “Skip the first three” counts from the top. If something new comes in up there, everything moves down by one place.',
      js(
        `
const useCursor = false // try true
let posts = [9, 8, 7, 6, 5, 4, 3, 2, 1] // newest first

const page1 = posts.slice(0, 3)
posts = [10, ...posts] // someone writes a new post

const last = page1.at(-1)
const page2 = useCursor
  ? posts.filter((id) => id < last).slice(0, 3)
  : posts.slice(3, 6)

console.log('page 1:', page1.join(' '))
console.log('page 2:', page2.join(' '))
const twice = page2.filter((id) => page1.includes(id))
console.log(twice.length ? 'shown twice: ' + twice : 'no doubles')`,
        'Turn on `useCursor`. It asks for “everything older than the last post I saw”.',
        'useCursor = false // try true ~> useCursor = true',
        'no doubles',
      ),
      'The cursor remembers post 7, not position 3. New posts at the top no longer matter.',
      'Positions move when data changes. A cursor points to an item, so the next page always starts in the right place.',
    ),
  ],
  752: [
    between(
      'From text to pixels, live',
      `The browser turns your HTML into elements, applies the CSS and draws. A script can change the result afterward. Press the button, then change the text yourself.`,
      html(
        `
<style>
  h2 { color: teal; } /* try tomato */
  .big { font-size: 40px; }
</style>

<h2 id="title">Hello, browser!</h2>
<button id="grow">Make it big</button>

<script>
  grow.onclick = () => title.classList.toggle('big')

  const elements = document.body.children.length
  const color = getComputedStyle(title).color
  console.log(elements, 'elements, the title is', color)
</script>`,
        'Change the color to `tomato`. The browser reports what it really uses.',
        'teal; } /* try tomato */ ~> tomato; }',
        'the title is rgb(255, 99, 71)',
      ),
    ),
  ],
  753: [
    first(
      'Find the pets whose age nobody knows. The query below finds none.',
      'NULL means “unknown”. If you ask whether something unknown equals something unknown, the answer is unknown, too, and the row is left out. SQL has a special question for this case.',
      sql(
        `
SELECT name
FROM pets
WHERE age = NULL;  -- try IS NULL`,
        'Use `IS NULL` instead of the equals sign.',
        'age = NULL;  -- try IS NULL ~> age IS NULL;',
        'Kiki',
        'pets(name, age): Rex, 4; Tweety, 2; Kiki, NULL',
      ),
      '`IS NULL` asks whether the value is missing. That has a clear answer, so Kiki shows up.',
      'NULL is not a value but a gap. Comparing with it never gives “true”, not even with another NULL.',
    ),
  ],
  754: [
    between(
      'Who’s missing in the class photo?',
      `An inner join keeps only customers with an order. A left join keeps everyone from the left table and leaves the right side empty if there's nothing.`,
      sql(
        `
SELECT customers.name, orders.total
FROM customers
JOIN orders  -- try LEFT JOIN
  ON orders.customer_id = customers.id
ORDER BY customers.name;`,
        'Cy has never ordered anything. Bring Cy back with a `LEFT JOIN`.',
        'JOIN orders  -- try LEFT JOIN ~> LEFT JOIN orders',
        'Cy | NULL',
        shop,
      ),
    ),
  ],
  755: [
    between(
      'The payment that counts twice',
      `Order 1 has two items. After the join, its row appears twice, and so does its shipping fee. The sum looks fine and is wrong.`,
      sql(
        `
SELECT SUM(orders.shipping) AS total_shipping
FROM orders
JOIN items ON items.order_id = orders.id;

-- try it without the JOIN line`,
        'Two orders with 5 dollars of shipping each should make 10. Remove the join.',
        '\\nJOIN items ON items.order_id = orders.id; ~> ;',
        'total_shipping\n10',
        `orders(id, shipping): 1, 5; 2, 5
items(id, order_id, name): 1, 1, book; 2, 1, pen; 3, 2, lamp`,
      ),
    ),
  ],
  756: [
    between(
      'Sort the mail before or after counting',
      `\`WHERE\` throws out single rows before anything is grouped. \`HAVING\` looks at the finished groups. The question decides which one you need.`,
      sql(
        `
SELECT city, COUNT(*) AS people
FROM residents
WHERE age >= 18            -- before: only adults
GROUP BY city
HAVING COUNT(*) >= 1;      -- after: try >= 2`,
        'Show only cities with at least `2` adults.',
        '>= 1;      -- after: try >= 2 ~> >= 2;',
        '/^people|city \\| people\\nRome \\| 2$/',
        `residents(name, city, age): Ann, Rome, 34; Bo, Rome, 51; Cy, Oslo, 12; Di, Oslo, 29; Eve, Rome, 9`,
      ),
    ),
  ],
  757: [
    between(
      'Update one copy, forget the rest',
      `Every order carries its own copy of the address. Someone updates one row and forgets the others. From now on, the database has two truths.`,
      sql(
        `
UPDATE orders
SET city = 'Oslo'
WHERE id = 1;  -- try WHERE customer = 'Ann'

SELECT DISTINCT customer, city
FROM orders;`,
        'Update all of Ann’s rows. With a separate customer table, one row would be enough.',
        "WHERE id = 1;  -- try WHERE customer = 'Ann' ~> WHERE customer = 'Ann';",
        '/city\\nAnn \\| Oslo(?![^])/',
        'orders(id, customer, city): 1, Ann, Rome; 2, Ann, Rome; 3, Ann, Rome',
      ),
    ),
  ],
  758: [
    between(
      'Ask the database how it searches',
      `\`EXPLAIN QUERY PLAN\` shows the plan instead of the result. SCAN reads the whole table, and SEARCH jumps to the right place. The index is sorted by city first, then by name.`,
      sql(
        `
CREATE INDEX by_city ON people(city, name);

EXPLAIN QUERY PLAN
SELECT * FROM people
WHERE name = 'Ann';  -- try city = 'Rome'`,
        'Search by the first column of the index instead.',
        "name = 'Ann';  -- try city = 'Rome' ~> city = 'Rome';",
        'SEARCH people USING INDEX by_city',
        'people(id, name, city, age): 1, Ann, Rome, 34; 2, Bo, Oslo, 51; 3, Cy, Rome, 12',
      ),
    ),
  ],
  760: [
    between(
      'One trip instead of eleven',
      `For each of ten authors, the program goes to the database once more. With one query for all of them, it would be a single trip. Every trip takes time.`,
      js(
        `
const atOnce = false // try true
let trips = 0
const query = (text) => {
  trips += 1
  return text
}

const authors = Array.from({ length: 10 }, (_, i) => i + 1)
query('SELECT * FROM authors')

if (atOnce) {
  query('SELECT * FROM books WHERE author IN (' + authors + ')')
} else {
  for (const id of authors)
    query('SELECT * FROM books WHERE author = ' + id)
}
console.log('trips:', trips)
console.log('with 5 ms each:', trips * 5, 'ms')`,
        'Turn on `atOnce`.',
        'atOnce = false // try true ~> atOnce = true',
        'trips: 2',
      ),
    ),
  ],
  761: [
    first(
      'The transfer breaks off in the middle, and 30 dollars are gone. Undo the half-finished work.',
      'A transfer has two steps: take money from one account and add it to the other. Here, the program stops after the first one. A transaction holds both together, and you can take all of it back.',
      sql(
        `
BEGIN;
UPDATE accounts SET money = money - 30 WHERE name = 'Ann';
-- the power fails before Bo gets the money
COMMIT;  -- try ROLLBACK

SELECT name, money FROM accounts;
SELECT SUM(money) AS together FROM accounts;`,
        'Replace `COMMIT` with `ROLLBACK`.',
        'COMMIT;  -- try ROLLBACK ~> ROLLBACK;',
        'together\n150',
        'accounts(name, money): Ann, 100; Bo, 50',
      ),
      'ROLLBACK takes back everything since BEGIN. The accounts look as if nothing had happened.',
      'All or nothing: that’s what the A in ACID stands for. Half a transfer must never become visible.',
    ),
  ],
  765: [
    between(
      'Was somebody faster?',
      `Both opened version 1 of the document. Bo saved first. Ann's update only works if the version is still the one Ann has seen. \`changes()\` tells how many rows were updated.`,
      sql(
        `
-- Bo saves first
UPDATE docs SET text = 'Bo was here', version = 2
WHERE id = 1 AND version = 1;

-- Ann saves, too
UPDATE docs SET text = 'Ann was here', version = 3
WHERE id = 1 AND version = 1;  -- try version = 2

SELECT changes() AS rows_saved;
SELECT text, version FROM docs;`,
        'Ann reloads the page and now knows version `2`. The second attempt works.',
        'version = 1;  -- try version = 2 ~> version = 2;',
        'Ann was here | 3',
        `docs(id, text, version): 1, draft, 1`,
      ),
    ),
  ],
  768: [
    between(
      'Let the database refuse the double order',
      `The rule lives in the table: every order number exists only once. If the same request comes in twice, the second one simply does nothing.`,
      sql(
        `
CREATE TABLE orders (number TEXT, item TEXT);
-- try number TEXT PRIMARY KEY

INSERT OR IGNORE INTO orders VALUES ('A-7', 'lamp');
INSERT OR IGNORE INTO orders VALUES ('A-7', 'lamp'); -- again

SELECT COUNT(*) AS lamps_to_send FROM orders;`,
        'Make the number a `PRIMARY KEY`, which has to be unique.',
        '(number TEXT, item TEXT); ~> (number TEXT PRIMARY KEY, item TEXT);',
        'lamps_to_send\n1',
      ),
    ),
  ],
  769: [
    between(
      'From 90 to 99 percent',
      `Most requests find their answer in the cache. The rest go to the database. Look at how the load on the database changes with each percent.`,
      python(
        `
requests = 10000   # per second
hit_rate = 90      # percent, try 99

load = [requests * (100 - rate) // 100 for rate in range(80, 101)]
chart(load, "Queries for hit rates from 80 to 100 percent")

queries = requests * (100 - hit_rate) // 100
average = hit_rate / 100 * 1 + (100 - hit_rate) / 100 * 50
print("queries for the database:", queries)
print("average answer:", round(average, 2), "ms")`,
        'Raise the hit rate to `99`. How much does the database get to do now?',
        'hit_rate = 90      # percent, try 99 ~> hit_rate = 99',
        '/for the database: 100$/',
      ),
    ),
  ],
  770: [
    between(
      'A cache in front of the archive',
      `First look on the desk. If it isn't there, go to the archive and leave a copy on the desk. The second question for the same thing is quick.`,
      js(
        `
const archive = { ann: 'Rome', bo: 'Oslo' }
const desk = new Map()
let trips = 0

function cityOf(name) {
  if (desk.has(name)) return desk.get(name) + ' (from the desk)'
  trips += 1
  const city = archive[name] ?? 'unknown'
  desk.set(name, city) // keep a copy
  return city + ' (from the archive)'
}

const questions = ['ann', 'ann', 'bo'] // try adding 'zoe' twice
for (const name of questions) console.log(name, '→', cityOf(name))
console.log('trips to the archive:', trips)`,
        'Ask for `zoe` twice, who doesn’t exist. The desk remembers that as well.',
        "'bo'] // try adding 'zoe' twice ~> 'bo', 'zoe', 'zoe']",
        'zoe → unknown (from the desk)',
      ),
    ),
  ],
  773: [
    between(
      'One refill for everybody',
      `The cached value expires, and a hundred people ask at the same moment. All of them go to the database. If the first one says "I'm on it", the others can wait for that result.`,
      js(
        `
const shareTheTrip = false // try true
let queries = 0
let onTheWay = null

async function askDatabase() {
  queries += 1
  await new Promise((done) => setTimeout(done, 20))
  return 'fresh coffee'
}

function get() {
  if (!shareTheTrip) return askDatabase()
  onTheWay ??= askDatabase() // only the first one goes
  return onTheWay
}

const people = Array.from({ length: 100 }, get)
const cups = await Promise.all(people)
console.log(cups.length, 'people got', cups[0])
console.log('database queries:', queries)`,
        'Turn on `shareTheTrip`.',
        'shareTheTrip = false // try true ~> shareTheTrip = true',
        '/database queries: 1$/',
      ),
    ),
  ],
  774: [
    between(
      'A fingerprint for a file',
      `The browser sends the fingerprint of its copy. If it still matches, the server answers "304, nothing new" and saves itself the whole file.`,
      python(
        `
def fingerprint(text):
    number = 7
    for letter in text:
        number = (number * 31 + ord(letter)) % 1000003
    return number

saved = "Welcome to our shop! " * 50
now   = "Welcome to our shop! " * 50  # try "Welcome!"

print("browser asks: is it still", fingerprint(saved), "?")
if fingerprint(now) == fingerprint(saved):
    print("304 not modified, 0 bytes")
else:
    print("200 here's the new one,", len(now), "bytes")`,
        'Change the page on the server. Even one letter is enough.',
        'now   = "Welcome to our shop! " * 50  # try "Welcome!" ~> now   = "Welcome!"',
        "200 here's the new one, 8 bytes",
      ),
    ),
  ],
  776: [
    first(
      'Bo sees Ann’s bill. Repair the key of the cache.',
      'The server saves finished pages. The key decides who gets which copy. Here, the key contains only the address of the page, so the first visitor’s page goes to everyone.',
      js(
        `
const cache = new Map()

function bill(user) {
  const key = '/bill' // try '/bill?' + user
  if (!cache.has(key)) cache.set(key, 'the bill of ' + user)
  return cache.get(key)
}

console.log('Ann sees', bill('Ann'))
const seen = bill('Bo')
console.log('Bo sees', seen)
console.log(seen.includes('Bo') ? 'private' : 'A LEAK!')`,
        'Put the user into the key, too.',
        "'/bill' // try '/bill?' + user ~> '/bill?' + user",
        'Bo sees the bill of Bo',
      ),
      'Now each person has a key of their own, so nobody gets a page that was made for someone else.',
      'Everything that changes the answer belongs in the key. If the answer is private, it’s best not to share the cache at all.',
    ),
  ],
  779: [
    between(
      'Who has heard the news?',
      `You write to some of the copies and read from some. If both groups together are larger than the total, they have to share at least one copy. The program checks every combination.`,
      python(
        `
copies = 5
write_to = 2  # try 3
read_from = 3

def groups(size, start=0):
    if size == 0:
        return [[]]
    return [[i] + rest for i in range(start, copies)
            for rest in groups(size - 1, i + 1)]

missed = 0
for written in groups(write_to):
    for read in groups(read_from):
        if not set(written) & set(read):
            missed += 1  # nobody knows the news

print("write", write_to, "+ read", read_from, "of", copies)
print("reads that miss the news:", missed)`,
        'Write to `3` copies. Now 3 + 3 is more than 5.',
        'write_to = 2  # try 3 ~> write_to = 3',
        'reads that miss the news: 0',
      ),
    ),
  ],
  781: [
    between(
      'Handle a message that comes twice',
      `Messages can arrive more than once. The receiver keeps a list of the numbers it has already handled. A double is accepted politely and then ignored.`,
      python(
        `
messages = [(1, 50), (2, 20), (2, 20), (3, 5)]  # number, amount
remember = False  # try True

balance = 0
handled = set()
for number, amount in messages:
    if remember and number in handled:
        print("message", number, "again → ignored")
        continue
    handled.add(number)
    balance += amount
    print("message", number, "→ balance", balance)

print("right" if balance == 75 else "20 too much")`,
        'Turn on `remember`.',
        'remember = False  # try True ~> remember = True',
        'message 2 again → ignored',
      ),
    ),
  ],
  782: [
    between(
      'Which volume of the encyclopedia?',
      `Each user lives on one of several servers. A simple rule is "number modulo servers". Add one server, though, and see how many people have to move.`,
      python(
        `
users = 1000
before, after = 4, 5  # servers, try 4, 8

moved = 0
load = [0] * after
for user in range(users):
    old = user % before
    new = user % after
    load[new] += 1
    moved += old != new

chart({"server " + str(s): n for s, n in enumerate(load)},
      "Users per server afterward")
print("moved:", 100 * moved // users, "% of all users")`,
        'Double the number of servers instead: `4, 8`.',
        'before, after = 4, 5  # servers, try 4, 8 ~> before, after = 4, 8',
        'moved: 50 % of all users',
      ),
    ),
  ],
  785: [
    between(
      'How many chairs does the café need?',
      `Multiply how many guests come per minute by how long they stay. That's how many are there at the same time. The program lets them come and go and counts.`,
      python(
        `
per_minute = 2
stay = 15  # minutes, try 30

inside = []
seated = []
for minute in range(60):
    inside = [leaves for leaves in inside if leaves > minute]
    for guest in range(per_minute):
        inside.append(minute + stay)
    seated.append(len(inside))

chart(seated, "Guests in the café, minute by minute")
print("formula:", per_minute, "x", stay, "=", per_minute * stay)
print("counted:", seated[-1])`,
        'It’s raining, and everyone stays for `30` minutes.',
        'stay = 15  # minutes, try 30 ~> stay = 30',
        'counted: 60',
      ),
    ),
  ],
  786: [
    between(
      'The average hides someone',
      `Most answers are quick, and a few are terribly slow. The average looks fine. Sort the times and look near the end to find the people who are really waiting.`,
      python(
        `
times = [20] * 95 + [2000] * 5  # ms, try [20] * 99 + [2000]

def percentile(p):
    ordered = sorted(times)
    return ordered[len(ordered) * p // 100]

average = sum(times) / len(times)
chart({"average": average, "p50": percentile(50),
       "p95": percentile(95)}, "Milliseconds")
print("average:", average)
print("half wait at most", percentile(50))
print("5 of 100 wait at least", percentile(95))`,
        'Only one of 100 is slow now. What does p95 say about that person?',
        '[20] * 95 + [2000] * 5  # ms, try [20] * 99 + [2000] ~> [20] * 99 + [2000]',
        '/wait at least 20$/',
      ),
    ),
  ],
  787: [
    between(
      'Wait for everyone, or not',
      `A page asks many services and has to wait for the slowest. Each one is slow in only 1% of cases. For the whole page, that adds up.`,
      python(
        `
import random
services = 10  # try 100
slow_chance = 0.01

pages = 2000
slow_pages = 0
for page in range(pages):
    slow = [random.random() < slow_chance
            for service in range(services)]
    slow_pages += any(slow)

formula = 1 - (1 - slow_chance) ** services
print("counted:", round(100 * slow_pages / pages), "% slow pages")
print("formula:", round(100 * formula), "%")`,
        'Ask `100` services for a single page.',
        'services = 10  # try 100 ~> services = 100',
        'formula: 63 %',
      ),
    ),
  ],
  788: [
    between(
      'Limit the rush',
      `More comes in than goes out, so the line grows. If that ends soon, the line disappears again. If it doesn't, no line is long enough.`,
      python(
        `
arrive = 12   # per second during the rush
finish = 10   # per second
rush = 30     # seconds, try 120

line = 0
history = []
for second in range(120):
    incoming = arrive if second < rush else 5
    line = max(0, line + incoming - finish)
    history.append(line)

chart(history, "People waiting")
print("longest line:", max(history))
print("still waiting at the end:", line)`,
        'Let the rush go on for all `120` seconds.',
        'rush = 30     # seconds, try 120 ~> rush = 120',
        'at the end: 240',
      ),
    ),
  ],
  789: [
    between(
      'Everyone calls again at the same time',
      `The server was down for a moment, and 200 clients try again. If they all wait exactly one second, they arrive together once more. A bit of chance spreads them out.`,
      python(
        `
import random
jitter = False  # try True

arrivals = [0] * 20  # twenty slots of 100 ms
for client in range(200):
    wait = 1.0
    if jitter:
        wait = random.uniform(0, 2)
    arrivals[min(19, int(wait * 10))] += 1

chart(arrivals, "Requests in each 100 ms")
busiest = max(arrivals)
print("busiest moment:", busiest, "requests")
print("the server survives" if busiest < 50 else "down again")`,
        'Turn on `jitter`.',
        'jitter = False  # try True ~> jitter = True',
        'the server survives',
      ),
    ),
  ],
  790: [
    between(
      'A circuit breaker in a few lines',
      `The other service is dead. Asking it anyway costs ten seconds each time. After three failures, the fuse blows, and everyone gets a quick answer instead of a long wait.`,
      python(
        `
use_fuse = False  # try True
timeout = 10  # seconds of waiting for a dead service

failures = 0
waited = 0
for request in range(1, 21):
    if use_fuse and failures >= 3:
        answer = "sorry, try later"   # at once
        continue
    waited += timeout
    failures += 1                     # still dead

print("20 requests, waited", waited, "seconds")
print("asked the dead service", failures, "times")`,
        'Turn on `use_fuse`. What’s missing here is a careful test now and then.',
        'use_fuse = False  # try True ~> use_fuse = True',
        'waited 30 seconds',
      ),
    ),
  ],
  791: [
    between(
      'Turn nines into minutes',
      `99.9% sounds almost perfect. Turn it into minutes per month and you know how much may go wrong. If you depend on other services, their failures count as yours.`,
      python(
        `
availability = 0.999  # try 0.99999
services = 1          # try 5, all needed

together = availability ** services
minutes = 30 * 24 * 60
down = minutes * (1 - together)

print("available:", round(100 * together, 3), "%")
print("down per month:", round(down, 1), "minutes")`,
        'Depend on `5` services, each with 99.9%.',
        'services = 1          # try 5, all needed ~> services = 5',
        'down per month: 215.6 minutes',
      ),
    ),
  ],
  793: [
    first(
      'Bo is logged in and reads Ann’s message by changing the number in the address. Stop that.',
      'Knowing who somebody is and deciding what they may do are two different questions. The program checks the first and forgets the second. It’s one of the most common security holes.',
      js(
        `
const messages = {
  1: { owner: 'Ann', text: 'My PIN is 4711' },
  2: { owner: 'Bo', text: 'Lunch at noon?' },
}

function read(user, id) {
  if (!user) return 'please log in'
  const message = messages[id]
  // if (message.owner !== user) return 'not yours'
  return message.text
}

console.log('nobody asks for 1:', read(null, 1))
console.log('Bo asks for 2:', read('Bo', 2))
console.log('Bo asks for 1:', read('Bo', 1))`,
        'Remove the `//` in front of the check.',
        '// if (message.owner ~> if (message.owner',
        'Bo asks for 1: not yours',
      ),
      'The check compares the owner with the person asking. Being logged in is no longer enough.',
      'Check permissions for every single object, and do it on the server. An address that’s hard to guess isn’t protection.',
    ),
  ],
  796: [
    first(
      'Someone types a trick instead of a name and sees all accounts. Make the input harmless.',
      'The input is pasted into the query. The quote ends the text early, and what follows becomes part of the command. This is an SQL injection, and it’s real: run it.',
      sql(
        `
-- the program expected a name, such as Ann
-- and pasted this in: ' OR '1'='1

SELECT name, secret
FROM accounts
WHERE name = '' OR '1'='1';
-- try WHERE name = ''' OR ''1''=''1';`,
        'Treat the whole input as text. In SQL, a quote inside text is written twice, which is what a parameter does for you.',
        "WHERE name = '' OR '1'='1';\\n ~> WHERE name = ''' OR ''1''=''1';\\n",
        'no rows',
        'accounts(name, secret): Ann, likes jazz; Bo, hates jazz',
      ),
      'Now the database looks for someone whose name really is `’ OR ’1’=’1`. Nobody is called that.',
      'Never paste input into a query. With parameters, the command and the data travel separately, so text stays text.',
    ),
  ],
  797: [
    between(
      'A comment that runs as code',
      `The page shows a visitor's comment. If you insert it as HTML, the browser runs whatever is inside. Insert it as text, and it's only letters.`,
      html(
        `
<p>Latest comment:</p>
<div id="box"></div>

<script>
  let hacked = false
  const comment = 'Nice! <img src="x" onerror="hacked = true">'

  box.innerHTML = comment // try box.textContent

  setTimeout(() => {
    console.log(hacked ? 'the comment ran code!' : 'just text')
  }, 100)
</script>`,
        'Use `textContent`. Then look at the page: the trick is visible now and harmless.',
        'box.innerHTML = comment // try box.textContent ~> box.textContent = comment',
        'just text',
      ),
    ),
  ],
  799: [
    between(
      'Search a log without finding secrets',
      `Logs help you find errors, but passwords don't belong in there. This one leaks. \`sed\` can cover the secret before anything gets written.`,
      shell(
        `
grep login server.log  # try adding: | sed 's/pw=[^ ]*/pw=***/'

echo "---"
echo "passwords still in the file: $(grep -c 'pw=' server.log)"`,
        'Hide the passwords in the first command with `sed`.',
        "server.log  # try adding: | sed 's/pw=[^ ]*/pw=***/' ~> server.log | sed 's/pw=[^ ]*/pw=***/'",
        'login ann pw=***',
        `server.log=9:01 login ann pw=sunshine ok\\n9:02 load cart ann\\n9:05 login bo pw=dragon failed`,
      ),
    ),
  ],
  801: [
    between(
      'Your first unit test',
      `A test calls the function with an input whose answer you know. The mistake here is at the edge, where most of them hide. Read the failing test, then fix the function.`,
      js(
        `
function ticketPrice(age) {
  if (age < 6) return 0
  if (age > 65) return 5 // seniors: from 65 on, try >=
  return 10
}

const tests = [[5, 0], [6, 10], [64, 10], [65, 5]]

let failed = 0
for (const [age, expected] of tests) {
  const got = ticketPrice(age)
  if (got !== expected) failed += 1
  console.log(got === expected ? '✓' : '✗', 'age', age, '→', got)
}
console.log(failed ? failed + ' failed' : 'all tests pass')`,
        'Someone who’s exactly 65 pays too much. Use `>=`.',
        'age > 65) return 5 // seniors: from 65 on, try >= ~> age >= 65) return 5',
        'all tests pass',
      ),
    ),
  ],
  803: [
    first(
      'Let the computer invent a hundred tests, find the bug and fix it.',
      'You don’t need to know the right answer to test a sort. A rule is enough: the result has to be in order and must contain as many items as before. The program tries random lists.',
      python(
        `
import random

def my_sort(items):
    return sorted(set(items))  # try sorted(items)

for test in range(100):
    items = [random.randint(1, 9)
             for i in range(random.randint(0, 5))]
    result = my_sort(items)
    if len(result) != len(items):
        print("test", test, "broke the rule")
        print(items, "→", result)
        break
else:
    print("100 random tests, no problem found")`,
        'Look at the failing list: doubles disappear. Leave out the `set`.',
        'sorted(set(items))  # try sorted(items) ~> sorted(items)',
        'no problem found',
      ),
      'A set keeps each value only once. With `sorted(items)`, doubles survive and the rule holds.',
      'Rules find mistakes that you’d never think of. The computer has more patience with strange inputs than you do.',
    ),
  ],
  804: [
    between(
      'A test that fails now and then',
      `The timer promises "at least 20 ms". The test demands almost exactly 20. On a busy computer, that fails sometimes, and nobody knows why.`,
      js(
        `
const allowed = 0 // extra ms, try 200

let passed = 0
for (let run = 0; run < 10; run++) {
  const start = performance.now()
  await new Promise((done) => setTimeout(done, 20))
  const took = performance.now() - start
  if (took <= 20 + allowed) passed += 1
}

console.log('passed', passed, 'of 10')
console.log(passed === 10 ? 'reliable' : 'flaky')`,
        'Test what’s really promised, with some room: `200`.',
        'allowed = 0 // extra ms, try 200 ~> allowed = 200',
        'reliable',
      ),
    ),
  ],
  806: [
    between(
      'Find the bad commit',
      `One of 1,000 changes broke the program. Test the one in the middle: if it's fine, the bug came later. \`git bisect\` does exactly this for you.`,
      python(
        `
commits = 1000
broken_since = 637  # try your own number

good, bad = 0, commits
tests = 0
while bad - good > 1:
    middle = (good + bad) // 2
    tests += 1
    works = middle < broken_since
    print("test", middle, "→", "fine" if works else "broken")
    if works:
        good = middle
    else:
        bad = middle

print("commit", bad, "is to blame, found with", tests, "tests")`,
        'Hide the bug somewhere else, at `42` for example. Can you make it need more than 10 tests?',
        'broken_since = 637  # try your own number ~> broken_since = 42',
        'commit 42 is to blame',
      ),
    ),
  ],
  807: [
    between(
      'Everything gets better, and it looks worse',
      `Both pages got faster. Still, the average went up, because more people now visit the slow one. Compare group by group before you believe a total.`,
      sql(
        `
SELECT week, SUM(ms * visits) / SUM(visits) AS average_ms
FROM speed
GROUP BY week;  -- try GROUP BY page, week`,
        'Split it by page: use `page, week` in the last line and add `page` at the start.',
        'SELECT week, ~> SELECT page, week,\nGROUP BY week;  -- try GROUP BY page, week ~> GROUP BY page, week;',
        'search | 2 | 180',
        `speed(week, page, ms, visits): 1, home, 50, 900; 1, search, 200, 100; 2, home, 40, 500; 2, search, 180, 500`,
      ),
    ),
  ],
  812: [
    between(
      'One transaction for the order and the letter',
      `The order is saved, then the program crashes before it can send the message. With an outbox, the message is a row in the same transaction. A helper sends it later.`,
      sql(
        `
BEGIN;
INSERT INTO orders VALUES (1, 'lamp');
-- INSERT INTO outbox VALUES (1, 'order 1 is new', 'waiting');
COMMIT;
-- CRASH: the message was never sent

SELECT COUNT(*) AS orders FROM orders;
SELECT COUNT(*) AS letters_to_send FROM outbox;`,
        'Remove the `--` in front of the second INSERT.',
        '-- INSERT INTO outbox ~> INSERT INTO outbox',
        'letters_to_send\n1',
        `CREATE TABLE orders (id, item);
CREATE TABLE outbox (id, text, status);`,
      ),
    ),
  ],
  814: [
    between(
      'Take turns between customers',
      `One customer sends a thousand jobs, and another sends two. With a single line, the small one waits behind all of them. Taking turns between customers solves it.`,
      python(
        `
jobs = ["big"] * 1000 + ["small"] * 2
fair = False  # try True

if fair:
    lines = {name: jobs.count(name) for name in ["big", "small"]}
    order = []
    while sum(lines.values()):
        for customer in lines:        # one from each line
            if lines[customer]:
                lines[customer] -= 1
                order.append(customer)
else:
    order = jobs

last_small = max(i for i, c in enumerate(order) if c == "small")
print("the small customer is done after job", last_small + 1)`,
        'Turn on `fair`. How much longer does the big customer wait?',
        'fair = False  # try True ~> fair = True',
        'done after job 4',
      ),
    ),
  ],
  815: [
    between(
      'Rename a column without a break',
      `The old program still reads \`phone\`, and the new one wants \`mobile\`. If you rename the column, the old one breaks at once. Add the new one first and fill it.`,
      sql(
        `
ALTER TABLE users RENAME COLUMN phone TO mobile;
-- try these two instead:
-- ALTER TABLE users ADD COLUMN mobile;
-- UPDATE users SET mobile = phone;

-- the old version of the program is still running
SELECT name, phone FROM users;`,
        'Delete the first line and remove the `--` from the other two.',
        'ALTER TABLE users RENAME COLUMN phone TO mobile;\\n ~>\n-- ALTER TABLE ~> ALTER TABLE\n-- UPDATE ~> UPDATE',
        'Ann | 555-0101',
        'users(name, phone): Ann, 555-0101; Bo, 555-0102',
      ),
    ),
  ],
  816: [
    after(
      'The last ticket, for real',
      `Everything from this course meets in one line. The check and the change happen in the same statement, so two buyers can't both see the last ticket.`,
      sql(
        `
UPDATE tickets SET left_over = left_over - 1
WHERE left_over > 0;               -- Ann buys
SELECT changes() AS ann_got_one;

UPDATE tickets SET left_over = left_over - 1
WHERE left_over > 0;               -- Bo buys, try no WHERE
SELECT changes() AS bo_got_one;

SELECT left_over FROM tickets;`,
        'Remove the `WHERE` line for Bo and look at how many tickets are left.',
        '\\nWHERE left_over > 0;               -- Bo buys, try no WHERE ~> ;',
        'left_over\n-1',
        'tickets(id, left_over): 1, 1',
      ),
    ),
  ],
}
