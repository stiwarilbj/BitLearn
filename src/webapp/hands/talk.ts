import { hands, sim, type Page } from '../../read/model.ts'
import { js, sql } from '../../run/model.ts'
import { online } from '../../net/web.ts'

// Ten dishes and their cooks, 200 milliseconds away
const potluck = `const cooks = ["Noor", "Ben", "Mina", "Theo", "Ada"]
server("table.example", 200, (ask) => {
  const cook = ask.path.match(/^\\/cooks\\/(\\d+)$/)
  if (cook) return { name: cooks[cook[1]] }
  const rows = ["soup", "bread", "salad", "pie", "rice"].map((name, i) => ({ name, cook: i }))
  return ask.query.get("with") === "cook" ? rows.map((r) => ({ ...r, cook: cooks[r.cook] })) : rows
})`
// A server that needs longer for short words, and a page with a field and a place for results
const race = `const field = { value: "" }, takes = { so: 60, sou: 40, soup: 15 }
const ask = (text) => new Promise((go) => setTimeout(() => go("results for " + text), takes[text]))
const page = { results: "" }
const show = (answer) => { page.results = answer; console.log("on the screen:", answer) }
const type = async () => {
  const all = []
  for (const text of ["so", "sou", "soup"]) { field.value = text; all.push(search(text)) }
  await Promise.all(all)
  console.log("in the end: field “" + field.value + "”, " + page.results)
}`
// The network is down, so every request fails.
const tunnel = `const heart = { on: false, count: 12 }
const draw = () => console.log((heart.on ? "♥" : "♡"), heart.count)
const fetch = async () => { throw new TypeError("no connection") }`
// A shop with fresh milk, and a clock that the program can set
const shop = `let clock = 0, trips = 0, list = "Noor, Ben"
const fetchList = async () => { trips++; return list }
const at = async (minute, change) => { clock = minute; if (change) list = change
  const seen = await getList(); console.log("minute " + String(minute).padStart(2) + ": " + seen) }`

export default {
  1534: [
    hands(
      'Three apps read the same answer',
      'You can edit what the server sends. The three apps below read it with their own code, each from a different year. So far, two of them are happy.',
      sim(
        'lastyear',
        {},
        'Give today’s app the day and the names it needs, without breaking the other two.',
        'working=3 broken=0',
      ),
    ),
    hands(
      'Eight minus a list',
      'Your server now sends a list of names. The new app likes that. The old one takes the number of seats and subtracts the guests.',
      online(
        '',
        `server("table.example", 40, () => ({
  day: "Saturday",
  guests: ["Noor", "Ben", "Mina"]   // try: guests: 3, names: [...]
}))

const dinner = await (await fetch("/dinner")).json()

// the app from last year
console.log("old app:", 8 - dinner.guests, "seats free")
// the app from today
console.log("new app:", dinner.names?.join(", ") ?? "no names")`,
        'Send the number as before, and add the list under a new name: `names`.',
        'guests: ["Noor", "Ben", "Mina"] ~> guests: 3, names: ["Noor", "Ben", "Mina"]',
        'old app: 5 seats free\nnew app: Noor, Ben, Mina',
      ),
      '`NaN` means “not a number”. That’s what an old app shows when nobody has thought of it.',
    ),
  ],
  1535: [
    hands(
      'Set the table for ten dishes',
      'The screen needs a name, a small photo and the cook for each dish. Choose what’s fetched, and in how many trips. The bars show each request.',
      sim(
        'tray',
        {},
        'Bring everything the screen needs and nothing else, within 300 milliseconds, although the server is at least 200 away.',
        'missing=0 extra=0 time<=300 distance>=200',
      ),
    ),
    hands(
      'Six trips for five cooks',
      'First the list, and then each cook. The server is 200 milliseconds away. How long does it take until all the names are there?',
      online(
        potluck,
        `const dishes = await (await fetch("/dishes")).json()
// try fetch("/dishes?with=cook"), and leave the loop out

for (const dish of dishes) {
  const answer = await fetch("/cooks/" + dish.cook)
  dish.cook = (await answer.json()).name
}

for (const dish of dishes) console.log(dish.name, "by", dish.cook)
console.log("ready after", now(), "ms")`,
        'Ask for the dishes together with their cooks, `/dishes?with=cook`, and remove the first loop.',
        `fetch("/dishes")). ~> fetch("/dishes?with=cook")).
for (const dish of dishes) {\\n  const answer = await fetch("/cooks/" + dish.cook)\\n  dish.cook = (await answer.json()).name\\n}\\n\\n ~> `,
        'pie by Theo\nrice by Ada\nready after 200 ms',
      ),
      'From 1,200 milliseconds down to 200, and the server doesn’t compute any faster than before.',
    ),
  ],
  1536: [
    hands(
      'Read on while somebody writes',
      'Fourteen comments, four on each page. Read the first page, let somebody write, and turn the page. Then try the other way of turning pages.',
      sim(
        'turnpage',
        {},
        'Read at least three pages while two new comments come in, without reading anything twice or missing anything.',
        'pages>=3 written>=2 repeated=0 skipped=0',
      ),
    ),
    hands(
      'Put in a bookmark',
      'You’ve read page 1, which ended with comment 7. Meanwhile, Kim has written number 10. This is the question for page 2.',
      sql(
        `SELECT id, writer, text
FROM   comments
ORDER  BY id DESC
LIMIT  3 OFFSET 3   -- change this line

-- A bookmark goes between FROM and ORDER BY:
-- WHERE id < 7`,
        'Go on after comment 7: add `WHERE id < 7`, and take out the `OFFSET`.',
        `ORDER  BY id DESC ~> WHERE  id < 7\\nORDER  BY id DESC
LIMIT  3 OFFSET 3 ~> LIMIT  3`,
        '/^(?![^]*\\b7\\b)[^]*\\b6\\b[^]*\\b5\\b[^]*\\b4\\b/',
        `CREATE TABLE comments (id INTEGER PRIMARY KEY, writer TEXT, text TEXT);
INSERT INTO comments VALUES (1,'Noor','Soup is on'),(2,'Ben','I have bread'),(3,'Mina','Pie!'),(4,'Theo','Salad'),(5,'Ada','Which bus?'),(6,'Ben','Number 12'),(7,'Ada','Thanks'),(8,'Mina','Nuts, anyone?'),(9,'Noor','No nuts, please'),(10,'Kim','Can I come, too?');`,
      ),
    ),
  ],
  1537: [
    hands(
      'Who has the last word?',
      'Three questions went out while Mina was typing. Set how long each answer takes. The bottom row shows what’s on the screen, and when.',
      sim(
        'lastword',
        {},
        'The answers should come back out of order. Still, the page has to end with “soup”, with no answer fetched for nothing.',
        'scrambled=1 right=1 vain=0',
      ),
    ),
    hands(
      'Is that still the question?',
      'The server takes longest for the shortest word. Every answer goes onto the screen as soon as it’s here.',
      js(
        `async function search(text) {
  const answer = await ask(text)

  // try: if (text !== field.value) return

  show(answer)
}

await type()   // types so, sou, soup`,
        'Look at the field once more before you show anything.',
        '// try: if (text !== field.value) return ~> if (text !== field.value) return',
        'in the end: field “soup”, results for soup',
        race,
      ),
    ),
  ],
  1538: [
    hands(
      'Give Mina’s pie a heart',
      'The heart is real, and so is the wait. The second window shows what the server knows. Try all three ways, each with a server that says yes and with one that says no.',
      sim(
        'asif',
        {},
        'No wait after a press, one yes and one no, and in the end the page shows what’s true.',
        'felt<=50 yes>=1 no>=1 lie=0',
      ),
    ),
    hands(
      'A heart in the tunnel',
      'The page shows the heart at once, and then the request fails. The program notices it and does nothing about it.',
      js(
        `async function press() {
  const before = { ...heart }        // how it was
  heart.on = true
  heart.count++
  draw()                             // as if it had worked

  try {
    await fetch("/hearts", { method: "POST" })
  } catch {
    // try: Object.assign(heart, before)
    console.log("no connection")
  }
  draw()
}

await press()`,
        'Go back to how it was when the request fails.',
        '// try: Object.assign(heart, before) ~> Object.assign(heart, before)',
        '♥ 13\nno connection\n♡ 12',
        tunnel,
      ),
    ),
  ],
  1539: [
    hands(
      'Look at the list eleven times',
      'During the day, the guest list changes five times, once through you. Decide how long your copy is fresh and what happens after that.',
      sim(
        'yesterday',
        {},
        'Wait only once in the whole day, never see an old list without a correction, and get by with ten requests.',
        'waits<=1 stale=0 requests<=10',
      ),
    ),
    hands(
      'Milk with a date on it',
      'The program keeps the list and never looks at how old it is. In minute 40, Mina joins. When does the page find out?',
      js(
        `const fresh = 10        // minutes
let copy, fetchedAt

async function getList() {
  const age = clock - fetchedAt
  if (copy) return copy          // try: if (copy && age < fresh)
  copy = await fetchList()
  fetchedAt = clock
  return copy
}

await at(0)
await at(5)
await at(45, "Noor, Ben, Mina")
console.log("trips to the server:", trips)`,
        'Use the copy only if it’s younger than `fresh`.',
        'if (copy) return copy  ~> if (copy && age < fresh) return copy  ',
        'minute 45: Noor, Ben, Mina\ntrips to the server: 2',
        shop,
      ),
    ),
  ],
  1540: [
    hands(
      'Three onions and a cup of cream',
      'Noor and Ben have the same recipe open. Change something on both phones, by button or by typing, and save one after the other. Then look at the server.',
      sim(
        'twocooks',
        {},
        'Save a change by each of them, so that both are in the recipe in the end.',
        'noor>=1 ben>=1 lost=0',
      ),
    ),
    hands(
      'Still version 3?',
      'Noor and Ben both started with version 3. Noor has saved. Now Ben’s change comes in, and it wipes out the three onions.',
      sql(
        `-- Noor saves
UPDATE recipes SET text = '3 onions', version = 4
WHERE  id = 12 AND version = 3;

-- Ben saves, also based on version 3
UPDATE recipes SET text = '2 onions, cream', version = 4
WHERE  id = 12;   -- try adding: AND version = 3

SELECT version, text, changes() AS rows_changed_by_ben
FROM   recipes;`,
        'Let Ben’s change count only if the recipe is still at version 3.',
        'WHERE  id = 12;  ~> WHERE  id = 12 AND version = 3;  ',
        '/3 onions[^]*\\b0\\b/',
        `CREATE TABLE recipes (id INTEGER PRIMARY KEY, text TEXT, version INTEGER);
INSERT INTO recipes VALUES (12, '2 onions', 3);`,
      ),
      'No row was changed. That zero is the signal: the server answers with `409`, and Ben gets to see both versions.',
    ),
  ],
  1541: [
    hands(
      'Eight o’clock, five phones',
      'A tunnel, a lost answer and a phone that’s asleep. Give the app what it needs, and play the evening step by step. Red dishes are on a list twice.',
      sim(
        'golive',
        {},
        'At eight, all five phones should show the same four dishes, with no more than 100 messages in total.',
        'agree=5 requests<=100',
      ),
    ),
    hands(
      'The pie that came twice',
      'Mina’s phone sends the pie. The answer gets lost, so it tries again. You’re the server. Each action carries a number.',
      online(
        `let lost = 1
const send = async (action) => {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const answer = await fetch("/dishes", { method: "POST", body: JSON.stringify(action) })
    if (lost-- <= 0) return console.log("attempt " + attempt + ": " + answer.status)
    console.log("attempt " + attempt + ": no answer")
  }
}`,
        `const list = []
const done = new Set()

server("table.example", 40, (ask) => {
  const { number, dish } = JSON.parse(ask.body)
  // try: if (done.has(number)) return { status: 200 }
  done.add(number)
  list.push(dish)
  return { status: 201 }
})

await send({ number: 81, dish: "pie" })
await send({ number: 82, dish: "salad" })
console.log("on the list:", list.join(", "))`,
        'Let the server recognize an action that it has already carried out.',
        '// try: if (done.has(number)) return { status: 200 } ~> if (done.has(number)) return { status: 200 }',
        'on the list: pie, salad',
      ),
    ),
  ],
} satisfies Record<number, [Page, Page]>
