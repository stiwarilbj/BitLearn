import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1409: [
    hands(
      'How big does the shelf have to be?',
      'Each bar is a product, and a tall one is asked for often. Green ones are on the shelf.',
      sim(
        'hitrate',
        {},
        'Let at most 200 of 1,000 requests reach the database, with a shelf for no more than 200 products.',
        'trips<=200 places<=200',
      ),
      'What people want decides. If everybody wanted something else, you’d need a shelf for 800 products.',
    ),
    hands(
      'Remember the answer',
      'The database is slow, so the program counts how often it’s asked. Right now, it forgets every answer at once.',
      python(
        `remember = False    # try True
notes = {}
trips = 0

def price_of(item):
    global trips
    if item in notes:
        return notes[item]
    trips += 1                 # a slow trip to the database
    price = len(item) * 2
    if remember:
        notes[item] = price
    return price

for item in ["tea", "lamp", "tea", "tea", "lamp", "tea"]:
    price_of(item)
print("trips to the database:", trips)`,
        'Let it remember, and count the trips again.',
        'remember = False ~> remember = True',
        'trips to the database: 2',
      ),
      'A dictionary and one `if` are a complete cache. Everything else in this unit is about keeping it honest.',
    ),
  ],
  1410: [
    hands(
      'Make room',
      'Requests come from the left, and there are four places. Try all four rules, then switch on the robot.',
      sim(
        'evict',
        {},
        'With the robot, still find at least 14 of the 30 requests on the shelf.',
        'robot>=1 hits>=14 steps>=30',
      ),
      'Without the robot, three of the four rules do equally well. It takes a bad day to see the difference.',
    ),
    hands(
      'Build the most popular rule',
      'The list is sorted by last use, with the newest at the end. If it’s full, the first one leaves.',
      python(
        `places = 2      # try 3
shelf = []
found = 0

for item in "ABACABDABAC":
    if item in shelf:
        found += 1
        shelf.remove(item)     # move it to the end
    elif len(shelf) == places:
        shelf.pop(0)           # unused for the longest time
    shelf.append(item)

print("on the shelf:", shelf)
print("found:", found, "of 11")`,
        'Add one more place.',
        'places = 2 ~> places = 3',
        'found: 6 of 11',
      ),
      'One more place, and it finds twice as much. The right size matters more than the cleverest rule.',
    ),
  ],
  1411: [
    hands(
      'How long may a copy live?',
      'The colors are prices. If the lower row has another color than the upper one, visitors see an old price.',
      sim(
        'oldnews',
        {},
        'Never show an old price, and ask the database at most 6 times an hour.',
        'old<=0 asks<=6',
      ),
      'With a time limit alone, you’d have to ask every minute. One call from the database solves it.',
    ),
    hands(
      'Put a date on the lid',
      'A small cache with a clock. The price changes at second 40, and somebody looks every 20 seconds.',
      js(
        `const secondsToLive = 90   // try 30
let price = 9
let copy = null

function look(now) {
  if (!copy || now - copy.made >= secondsToLive) {
    copy = { price, made: now }   // ask the database
  }
  return copy.price
}
for (let now = 0; now <= 100; now += 20) {
  if (now === 40) price = 8
  const note = look(now) === price ? '' : '  <- old!'
  console.log(now + ' s: $' + look(now) + note)
}`,
        'Let a copy live for only `30` seconds.',
        'secondsToLive = 90 ~> secondsToLive = 30',
        '/20 s: \\$9\\n40 s: \\$8/',
      ),
      'With 30 seconds, the change happens to be noticed right away. In the worst case, it would take half a minute.',
    ),
  ],
  1412: [
    hands(
      'Let it expire',
      'The copy expires after 20 seconds, and a new one takes 2 seconds to make. See who asks the database.',
      sim(
        'stampede',
        {},
        'With 1,000 visitors a second, send one single question, and let nobody wait.',
        'fans>=1000 peak<=1 wait<=0',
      ),
      'You need two of the three. One makes sure that nobody waits, and the other that only one goes.',
    ),
    hands(
      'One goes for all',
      'Five visitors come at the same moment. The program really runs them side by side.',
      js(
        `let trips = 0
let onTheWay = null

async function slowDatabase() {
  trips++
  await new Promise((done) => setTimeout(done, 100))
  return 'front page'
}
function frontPage() {
  return slowDatabase()   // try onTheWay ??= slowDatabase()
}
const five = [1, 2, 3, 4, 5].map(frontPage)
const pages = await Promise.all(five)
console.log(pages.length, 'visitors got the', pages[0])
console.log('trips to the database:', trips)`,
        'Let everybody share the trip that’s already on the way.',
        'return slowDatabase()   // ~> return (onTheWay ??= slowDatabase())   //',
        'trips to the database: 1',
      ),
      'The sign `??=` means: only if there’s nothing yet. In a real cache, you’d clear it again once the answer is there.',
    ),
  ],
  1413: [
    hands(
      'Find the one bad order',
      'Two programs run at once, and you decide who moves. Ten orders are possible, and one of them ends badly.',
      sim(
        'writers',
        {},
        'The boss writes to the database first. Find the order that still leaves $9 in the cache.',
        'bad>=1 first>=1',
      ),
      'Now choose the tickets and try the same order. The reader comes back too late and is turned away.',
    ),
    hands(
      'Compare the version',
      'Two messages about the same price overtake each other. The cache takes whatever comes last.',
      python(
        `cache = {"price": 9, "version": 1}
check = False       # try True

def store(price, version):
    if check and version < cache["version"]:
        print("ignored: version", version, "is older")
        return
    cache["price"] = price
    cache["version"] = version

store(7, version=3)      # Ben was last, and his message is quick
store(8, version=2)      # Ana's message took a detour

print("the cache says $" + str(cache["price"]))
print("the database says $7")`,
        'Let the cache check the version.',
        'check = False ~> check = True',
        'the cache says $7',
      ),
      'A number that only goes up is often enough to bring order into messages that arrive in any order.',
    ),
  ],
  1414: [
    hands(
      'Set four time limits',
      'Each layer keeps copies for a while. Watch how many requests get through, and how old a price can get.',
      sim(
        'onion',
        {},
        'No price may be older than 60 seconds, and at most 50 requests a second may reach the database.',
        'oldest<=60 base<=50',
      ),
      'Long limits go where you can clear them. Short ones go where you can’t reach: browsers, and the memory of servers.',
    ),
    hands(
      'Who may keep what?',
      'The program reads the line that a page sends along, and says what the browser and the edge server do with it.',
      js(
        `const line = 'public, max-age=600'
// try 'public, max-age=30, s-maxage=600'

const rules = {}
for (const part of line.split(', ')) {
  const [name, seconds] = part.split('=')
  rules[name] = seconds ? Number(seconds) : true
}
const browser = rules['no-store'] ? 0 : rules['max-age'] ?? 0
const edge = rules.public ? rules['s-maxage'] ?? browser : 0

console.log('browser keeps it for', browser, 's')
console.log('edge server keeps it for', edge, 's')
console.log('after a mistake, people wait', browser, 's')`,
        'Give browsers 30 seconds and the edge server 600.',
        "const line = 'public, max-age=600' ~> const line = 'public, max-age=30, s-maxage=600'",
        'browser keeps it for 30 s',
      ),
      'Try `no-store` as well. That’s the right line for a page with somebody’s bank statement.',
    ),
  ],
  1415: [
    hands(
      'Send in the fans',
      'Twelve servers, and a star whose page lives on the first one. Turn up the fans, and then spread them.',
      sim(
        'celebrity',
        {},
        'With 60% of all requests for the star, keep every server at 1,000 or below, with at most 5 places to change.',
        'fans>=60 top<=1000 writes<=5',
      ),
      'Try the two seconds of memory, too. The fans nearly vanish, but now there are 31 places that can be out of date.',
    ),
    hands(
      'Give the star five names',
      'The program spreads names over five servers, and counts who gets how many requests.',
      python(
        `copies = 1      # try 5
servers = [0] * 5

def server_for(name):
    return sum(ord(letter) for letter in name) % 5

for i in range(100):               # ordinary pages
    servers[server_for("page" + str(i))] += 1

for i in range(400):               # the fans
    number = i % copies
    servers[server_for("star#" + str(number))] += 1

print("requests per server:", servers)
print("busiest:", max(servers))`,
        'Make `5` copies of the star.',
        'copies = 1 ~> copies = 5',
        'busiest: 100',
      ),
      'The number behind the name is enough to land on another server. Whoever changes the page has to know all five.',
    ),
  ],
  1416: [
    hands(
      'Bring it back to life',
      'Restart the cache with everybody inside, and watch the trap. Then try it with patience.',
      sim(
        'coldcache',
        {},
        'Have everybody back within 12 minutes, and never go over what the database can take.',
        'full<=12 peak<=100 ran>=12',
      ),
      'The favorites are the biggest help. After that, it’s all about not being greedy in the first minutes.',
    ),
    hands(
      'Who are the favorites?',
      'Yesterday’s log knows what people will ask for. Find the pages worth loading before the doors open.',
      sql(
        `-- Pages to load first, and how much they cover
SELECT page, asked,
       ROUND(100.0 * asked / (SELECT SUM(asked) FROM log)) AS percent
FROM log
ORDER BY page          -- try: asked DESC
LIMIT 3;`,
        'Sort by how often they were asked for: `asked DESC`.',
        'ORDER BY page          -- ~> ORDER BY asked DESC    --',
        '/front page[^]*tonight[^]*comeback/',
        'log(page, asked): about us, 12; comeback tour, 2100; front page, 5200; gift cards, 340; imprint, 3; tonight, 2300; ballet, 45',
      ),
      'Three pages out of seven cover 96% of the questions. Loading them takes less than a second.',
    ),
  ],
} as Record<number, [Page, Page]>
