import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  769: [
    hands(
      'Even a few misses count',
      'A hit takes 2 ms, and a miss takes 20 more. The average depends on how often you’re lucky.',
      python(
        `hits = 80  # percent, try 99
look, database = 2, 20  # ms

average = look + (100 - hits) / 100 * database
print("average:", average, "ms")
chart({str(h) + " %": look + (100 - h) / 100 * database
       for h in (0, 50, 80, 90, 99)}, "ms for each hit rate")

# Below this point, the cache makes everything slower.
print("worth it from", round(100 * look / database), "% on")`,
        'Raise the hits to `99` percent.',
        'hits = 80 ~> hits = 99',
        'average: 2.2',
      ),
    ),
    hands(
      'Exactly six milliseconds',
      'Looking always takes the same time. The rest depends on how often it’s in the cache.',
      lab('Get the average to exactly 6 ms.'),
    ),
  ],
  770: [
    hands(
      'First look, then fetch, then remember',
      'You look in the cache first. If it isn’t there, you get it from the database and put it into the cache for the next one.',
      python(
        `wishes = ["tea", "milk"]  # add "tea" once more
database = {"tea": 3, "milk": 2}
cache = {}

def price(name):
    if name in cache:
        print(name, "from the cache")
        return cache[name]
    value = database[name]  # the long way
    cache[name] = value  # for the next one who asks
    print(name, "from the database")
    return value

for wish in wishes:
    price(wish)
print("in the cache:", sorted(cache))`,
        'Ask for `"tea"` a second time.',
        'wishes = ["tea", "milk"] ~> wishes = ["tea", "milk", "tea"]',
        'tea from the cache',
      ),
    ),
    hands(
      'Two misses, one key',
      'What does the cache say about something it has never seen, and what about something that doesn’t exist? A smart one remembers both.',
      js(
        `const rememberMissing = false // try true
const database = new Map([['ann', 31]])
const cache = new Map()
let trips = 0

function age(name) {
  // "has" also finds an entry that says: there's nothing.
  if (cache.has(name)) return cache.get(name)
  trips++
  const value = database.get(name) ?? null
  if (value !== null || rememberMissing) cache.set(name, value)
  return value
}
for (let i = 0; i < 3; i++) console.log('zoe:', age('zoe') ?? 'not found')
console.log('trips to the database:', trips)`,
        'Remember that it doesn’t exist: set it to `true`.',
        'rememberMissing = false ~> rememberMissing = true',
        'trips to the database: 1',
      ),
    ),
  ],
  771: [
    hands(
      'How old may it be?',
      'A cached price is used until its time is up, even if the real one changed long ago. A shorter time means fresher answers and more work.',
      python(
        `ttl = 60  # seconds, try 10
changes_at = 1  # the price changes from 5 to 6

real, cached, until, wrong, trips = 5, None, 0, 0, 0
for second in range(120):
    if second == changes_at:
        real = 6
    if second >= until:
        cached, until = real, second + ttl
        trips += 1
    wrong += cached != real  # people see the old price

# You can have it fresh or cheap, and this number decides.
print("wrong for", wrong, "s")
print("trips to the database in 2 minutes:", trips)`,
        'Check every `10` seconds.',
        'ttl = 60 ~> ttl = 10',
        'wrong for 9 s',
      ),
    ),
    hands(
      'Five seconds are okay',
      'The value was cached a little before it changed. You decide how long it may stay.',
      lab('Allow exactly five seconds with the old value.'),
    ),
  ],
  772: [
    hands(
      'The old price comes back',
      'You delete the old value from the cache and only then change the database. In between, somebody reads and puts the old one back.',
      python(
        `order = ["delete", "write"]  # try it the other way around
database, cache = 5, 5

def reader():
    global cache
    if cache is None:
        cache = database  # fetch it and remember it
        print("reader puts", cache, "into the cache")

for step in order:
    if step == "delete":
        cache = None
        print("cache deleted")
    else:
        database = 8
        print("database says 8")
    if step != order[-1]:
        reader()  # somebody comes by exactly now

print("database:", database, " cache:", cache or "empty")`,
        'Change the database first: `["write", "delete"]`.',
        'order = ["delete", "write"] ~> order = ["write", "delete"]',
        'cache: empty',
      ),
    ),
    hands(
      'A late reader',
      'Even in the right order, a slow reader can still bring back an old value. A version number helps: the cache only takes newer ones.',
      js(
        `const checkVersion = false // try true
let database = { price: 5, version: 1 }
let cache = null
const put = (entry) => {
  // Never replace something newer with something older.
  if (checkVersion && cache && cache.version > entry.version) return
  cache = entry
}

const slowReader = database // reads now, but takes its time
database = { price: 8, version: 2 }
put(database) // the new one goes into the cache
put(slowReader) // and here comes the late one

console.log('database: price', database.price)
console.log('cache: price', cache.price)`,
        'Turn on the check: set `checkVersion` to `true`.',
        'checkVersion = false ~> checkVersion = true',
        'cache: price 8',
      ),
    ),
  ],
  773: [
    hands(
      'One goes, the others wait',
      'A popular entry has expired, and 500 people want it right now. If one fetches it for all of them, the database hardly notices.',
      python(
        `one_goes = False  # try True
people = 500
cache, on_its_way, questions = None, False, 0

served = 0
for person in range(people):
    if cache is None:
        if one_goes and on_its_way:
            served += 1  # waits and gets the same answer
            continue
        on_its_way = True
        questions += 1  # the answer takes a moment
        served += 1

cache = "headline"  # only now has it arrived
print("served:", served)
print("questions to the database:", questions)`,
        'Let only one go: set `one_goes` to `True`.',
        'one_goes = False ~> one_goes = True',
        'questions to the database: 1',
      ),
    ),
    hands(
      'Five in total',
      'Each server lets only one request through, but the servers don’t know about each other.',
      lab('Get it down to exactly five questions.'),
    ),
  ],
  774: [
    hands(
      'Has anything changed?',
      'Your browser still has the page, and it also kept its fingerprint. It asks, “Is it still this one?” and often gets a tiny “yes”.',
      python(
        `page = "Hello world"  # on the server, try adding a "!"

def fingerprint(text):
    n = 7
    for c in text:
        n = (n * 31 + ord(c)) % 100_000
    return n

browser = {"text": "Hello world", "tag": fingerprint("Hello world")}

# The browser only sends the short tag along.
if browser["tag"] == fingerprint(page):
    print("304, nothing new. Sent: 0 letters")
else:
    browser["text"] = page
    print("200, " + str(len(page)), "letters sent")
print("you see:", browser["text"])`,
        'Change the page: `"Hello world!"`.',
        'page = "Hello world" ~> page = "Hello world!"',
        '200, 12 letters',
      ),
    ),
    hands(
      'Without the whole page',
      'The browser has version 4, and the server has version 4. Which question saves you the download?',
      lab('Ask in a way that the page doesn’t get sent again.'),
    ),
  ],
  775: [
    hands(
      'Who has to leave?',
      'There’s room for three. The simplest rule throws out whoever came first, and the other one looks at who was used last.',
      python(
        `rule = "first in"  # try "last used"
visits = ["A", "B", "C", "A", "D"]

cache = []
for key in visits:
    if key in cache:
        if rule == "last used":
            cache.remove(key)  # and it's put at the back again
            cache.append(key)
        continue
    if len(cache) == 3:
        print("goes:", cache.pop(0))
    cache.append(key)

# A was just needed. One of the rules doesn't care about that.
print("cache:", cache)`,
        'Go by last use: `rule = "last used"`.',
        'rule = "first in" ~> rule = "last used"',
        'goes: B',
      ),
    ),
    hands(
      'A may stay',
      'A was used a moment ago. Now D comes, and somebody has to leave.',
      lab('Choose the rule that keeps A.'),
    ),
  ],
  776: [
    hands(
      'Bo sees Ann’s bill',
      'The server saves finished pages. The key decides who gets which copy. Here, the key contains only the address of the page, so the first visitor’s page goes to everyone.',
      js(
        `const cache = new Map()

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
    ),
    hands(
      'What may go into a shared cache?',
      'Not everything may be saved for everyone. The answer itself says how it may be used, and the cache has to follow that.',
      js(
        `const rules = {
  '/logo': 'public, max-age=60',
  '/bill': 'max-age=60', // try 'private, max-age=60'
}
const shared = new Map()

function get(who, path) {
  if (shared.has(path)) return 'from the cache: ' + shared.get(path)
  const answer = path === '/logo' ? 'the logo' : who + "'s bill"
  // "private" means: only the browser of this one person.
  if (!/private|no-store/.test(rules[path])) shared.set(path, answer)
  return 'from the server: ' + answer
}
for (const path of ['/logo', '/bill'])
  for (const who of ['Ann', 'Bo'])
    console.log(who, 'asks for ' + path + ':', get(who, path))`,
        "Mark the bill: use `'private'`.",
        "'/bill': 'max-age=60' ~> '/bill': 'private, max-age=60'",
        'Bo asks for /bill: from the server',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
