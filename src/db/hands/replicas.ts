import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1017: [
    hands(
      'Close, but out of date',
      'North answers in 4 milliseconds, but hasn’t heard the latest news yet. First ask who is up to date enough, and only then who is fastest.',
      python(
        `need = 95  # version, try 99
sites = {"East": (100, 40), "West": (98, 8), "North": (95, 4)}

fit = {}
for name, (version, ms) in sites.items():
    ok = version >= need
    print(name, "has version", version, "-", "ok" if ok else "too old")
    if ok:
        fit[name] = ms

best = min(fit, key=fit.get)
print("ask:", best)
print("it takes", fit[best], "ms")`,
        'Ask for a newer version: `need = 99`.',
        'need = 95 ~> need = 99',
        'ask: East',
      ),
    ),
    hands(
      'Old is fine',
      'For a list of products, it doesn’t matter if it’s a few seconds old. Then you can take the closest one.',
      lab('Accept version 95 and take the fastest, without catching up and with East online.'),
    ),
  ],
  1018: [
    hands(
      'I’ve just changed that!',
      'You save a new address, reload the page, and see the old one. The copy is a bit behind. If the app remembers what it last wrote, it knows better.',
      js(
        `const remember = false // try true
const main = { version: 97, street: 'Old Road 1' }
const copy = { ...main } // always a bit behind

// You change your address. The copy hasn't heard about it yet.
main.version++
main.street = 'New Street 5'
const lastChange = remember ? main.version : 0

function read(atLeast) {
  // The copy is closer, but is it new enough?
  return copy.version >= atLeast ? copy : main
}

const answer = read(lastChange)
console.log('from:', answer === copy ? 'the copy' : 'the main database')
console.log('you see:', answer.street)`,
        'Remember the last change: set `remember` to `true`.',
        'const remember = false ~> const remember = true',
        'you see: New Street 5',
      ),
    ),
    hands(
      'Exactly new enough',
      'You wrote version 98. West has it already, so you don’t have to go all the way to East.',
      lab('Ask for version 98 and let the router choose, without catching up and with everyone online.'),
    ),
  ],
  1019: [
    hands(
      'Wait, or go far away?',
      'The copy next door is one version behind. If it catches up quickly, waiting is faster than a trip to the main database.',
      python(
        `behind = 1  # versions that the copy is missing, try 5
catch_up = 10  # ms for each version
near, far = 8, 40  # ms to read

ways = {
    "wait": behind * catch_up + near,
    "go far away": far,
}
chart(ways, "Milliseconds")
print("better:", min(ways, key=ways.get))

# Don't wait forever. The copy may never catch up.
print("worth waiting for up to", (far - near) // catch_up, "versions")`,
        'Let it be `5` versions behind.',
        'behind = 1 ~> behind = 5',
        'better: go far away',
      ),
    ),
    hands(
      'One tick is enough',
      'West is at version 98, and you need 99. It’ll be there in a moment.',
      lab('Ask for version 99, with one tick to catch up and East online.'),
    ),
  ],
  1020: [
    hands(
      'Better no answer than a wrong one',
      'Order 7 was saved, and then East failed. The copies don’t know about it yet. “There is no order 7” would be quick, and wrong.',
      python(
        `honest = False  # try True
need = 100  # order 7 was saved in this version
copies = {"West": 98, "North": 95}  # East has failed

def find_order_7():
    for name, version in copies.items():
        if version >= need:
            return "order 7 is there, says " + name
    if honest:
        return "please wait, we can't check it right now"
    # The easy way out: just take the newest one there is.
    newest = max(copies, key=copies.get)
    return "there is no order 7, says " + newest

print(find_order_7())`,
        'Be honest: set `honest` to `True`.',
        'honest = False ~> honest = True',
        'please wait',
      ),
    ),
    hands(
      'Nobody can know',
      'East is offline, and nobody else has the latest version yet. So there’s no answer for now.',
      lab('With East offline, ask for version 100 right away, without catching up.'),
    ),
  ],
  1021: [
    hands(
      'The old boss comes back',
      'East was silent, so West took over. But East was only slow, and now it continues as if nothing had happened. A number for each term of office keeps it out.',
      python(
        `check_term = False  # try True
storage = {"term": 0, "text": ""}

def write(who, term, text):
    if check_term and term < storage["term"]:
        print(who, "is turned away, that term is over")
        return
    storage["term"] = max(term, storage["term"])
    storage["text"] = text
    print(who, "writes", text)

write("East", 1, "tea 5")
# East doesn't answer, so West takes over with a new number.
write("West", 2, "tea 4")
# East wakes up and still thinks it's in charge.
write("East", 1, "tea 5")

print("now it says:", storage["text"])`,
        'Check the term: set `check_term` to `True`.',
        'check_term = False ~> check_term = True',
        'now it says: tea 4',
      ),
    ),
    hands(
      'West catches up',
      'Before West can take over, it needs everything East had. That takes two ticks.',
      lab('With East offline, read version 100 from West after two ticks.'),
    ),
  ],
  1022: [
    hands(
      'Everyone lives in Oslo',
      'You split the customers between four machines. If you go by city, nearly all of them end up in the same place. Their number spreads them out better.',
      python(
        `by = "city"  # try "id"
customers = [{"id": n, "city": "Oslo" if n % 10 else "Rome"}
             for n in range(100)]

def machine(customer):
    value = customer[by]
    if by == "city":
        value = sum(ord(letter) for letter in value)
    return value % 4  # one of the four machines

load = [0] * 4
for customer in customers:
    load[machine(customer)] += 1

chart(load, "Customers on each machine")
print("busiest:", max(load), "of", len(customers))`,
        'Split them by `"id"`.',
        'by = "city" ~> by = "id"',
        'busiest: 25',
      ),
    ),
    hands(
      'Always ask North',
      'Imagine that this customer’s data is in the North. Then you have to ask there, and wait until it’s up to date.',
      lab('Read version 98 from North after three ticks, with East online.'),
    ),
  ],
  1023: [
    hands(
      'Change it while it’s running',
      'A new column is added while the shop stays open. The old app doesn’t notice. You fill it bit by bit, so nobody has to wait for long.',
      sql(
        `ALTER TABLE customers ADD COLUMN region TEXT;

-- Fill it in small portions.
UPDATE customers SET region = 'South'
WHERE region IS NULL AND id <= 2; -- try 4

-- The new app has to wait until this is zero.
SELECT COUNT(*) AS still_empty
FROM customers WHERE region IS NULL;

-- The old app works all the time.
SELECT name FROM customers WHERE id = 1;`,
        'Fill the rest as well: up to ID `4`.',
        'id <= 2; ~> id <= 4;',
        '/^0$/',
        'customers(id, name): 1, Ada; 2, Bo; 3, Cy; 4, Dee',
      ),
    ),
    hands(
      'Not everyone has it yet',
      'The change is in version 100. North is still one version short, so it can’t answer yet.',
      lab('Send a read for version 100 to North after four ticks, with East online.'),
    ),
  ],
  1024: [
    hands(
      'East is down',
      'You have 30 milliseconds. Each copy first has to catch up, and then it answers. Is any of them quick enough?',
      python(
        `need = 100  # version, try 97
time = 30  # ms, then the customer is gone
copies = {"West": (98, 8), "North": (95, 4)}
catch_up = 12  # ms for each version

fit = {}
for name, (version, ms) in copies.items():
    wait = max(0, need - version) * catch_up
    print(name, "- wait", wait, "+ read", ms, "=", wait + ms, "ms")
    if wait + ms <= time:
        fit[name] = wait + ms

if fit:
    print("ask:", min(fit, key=fit.get))
else:
    # Not in time, so say so instead of guessing.
    print("nobody is quick enough, so tell the customer")`,
        'Accept an older version: `need = 97`.',
        'need = 100 ~> need = 97',
        'ask: West',
      ),
    ),
    hands(
      'Everything together',
      'East is offline, the data has to be brand new, and reading may take five milliseconds at most.',
      lab('With East offline, get version 100 with a read of at most five milliseconds.'),
    ),
  ],
} as Record<number, [Page, Page]>
