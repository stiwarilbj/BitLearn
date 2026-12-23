import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  777: [
    hands(
      'No answer isn’t a no',
      'You wait two seconds and hear nothing. The request may have gotten lost, or only the answer. From where you stand, it looks the same.',
      python(
        `lost = "request"  # try "answer"
bank = {"paid": False}

def pay():
    if lost == "request":
        return None  # it never got there
    bank["paid"] = True
    if lost == "answer":
        return None  # it was paid, but nobody hears about it
    return "receipt"

answer = pay()
print("you see:", answer or "timeout")

# Both cases look exactly the same from here.
print("really:", "paid" if bank["paid"] else "not paid")`,
        'Lose the answer instead: `lost = "answer"`.',
        'lost = "request" ~> lost = "answer"',
        'really: paid',
      ),
    ),
    hands(
      'So ask again, but with a number',
      'If you send the same number with it, the bank can tell that it’s the same request. Then trying again does no harm.',
      js(
        `const withNumber = true // try false
const done = new Map()
let paid = 0
let answersLost = 1 // the first answer gets lost

function pay(number) {
  if (number && done.has(number)) return done.get(number)
  paid += 30
  const receipt = 'receipt for 30'
  if (number) done.set(number, receipt)
  return answersLost-- > 0 ? null : receipt
}

let answer = null
while (!answer) {
  answer = pay(withNumber ? 'order-1' : null)
  console.log(answer ?? 'timeout, try again')
}
console.log('paid in total:', paid)`,
        'Send it without a number: set `withNumber` to `false`.',
        'const withNumber = true ~> const withNumber = false',
        'paid in total: 60',
      ),
    ),
  ],
  778: [
    hands(
      'Your own change is missing',
      'You save something and reload the page. If the copy you’re asking is behind, you see the old version.',
      python(
        `reload_at = 50  # ms, try 150
delay = 120  # until the copy has heard about it

main = [(0, "Annie")]  # saved at 0 ms
copy = [(at + delay, name) for at, name in main]

seen = "Ann"  # the name before
for at, name in copy:
    if at <= reload_at:
        seen = name

print("the main one says:", main[-1][1])
print("you see:", seen)
# The change isn't lost. It's just not there yet.
print("missing for", max(0, delay - reload_at), "more ms")`,
        'Reload later: after `150` ms.',
        'reload_at = 50 ~> reload_at = 150',
        'you see: Annie',
      ),
    ),
    hands(
      'New enough for you',
      'You remember which version you last wrote. Copies that are behind it don’t get to answer you.',
      lab('Find the oldest version that’s good enough.'),
    ),
  ],
  779: [
    hands(
      'Where the two groups meet',
      'Five copies. If you write to some and read from some, you only find the news for sure if the groups have to overlap.',
      python(
        `from itertools import combinations
copies = [0, 1, 2, 3, 4]
write, read = 2, 3  # try write = 3

wrote = set(copies[:write])
missed = []
for group in combinations(copies, read):
    if not wrote & set(group):
        missed.append(group)  # nobody here knows the news

grid([["orange" if c in wrote else "." for c in copies]]
     + [["blue" if c in g else "." for c in copies]
        for g in missed[:3]],
     "Written on top, below it who could miss it")
print(write, "+", read, ">", len(copies), "?")
print("always meets:", not missed)`,
        'Write to `3` copies.',
        'write, read = 2, 3 ~> write, read = 3, 3',
        'always meets: True',
      ),
    ),
    hands(
      'As few as possible',
      'Reading from fewer copies is faster. But there still has to be one that knows about the write.',
      lab('Find the smallest number of answers that’s safe.'),
    ),
  ],
  780: [
    hands(
      'The connection is cut',
      'There’s one seat left, and the two halves can’t hear each other anymore. If both go on selling, it’s sold twice.',
      python(
        `majority_only = False  # try True
sides = {"left": 3, "right": 2}  # servers on each side
everyone = sum(sides.values())

sold = 0
for side, servers in sides.items():
    if majority_only and servers <= everyone / 2:
        # Better no answer than a wrong one.
        print(side, "says: come back later")
        continue
    sold += 1
    print(side, "says: sold!")

print("seats: 1, sold:", sold)`,
        'Only let the majority sell: set `majority_only` to `True`.',
        'majority_only = False ~> majority_only = True',
        'sold: 1',
      ),
    ),
    hands(
      'One side goes on',
      'Three servers here, two there. One side may go on writing, and the other has to stop.',
      lab('Keep the majority working and stop the minority.'),
    ),
  ],
  781: [
    hands(
      'The same package twice',
      'To be safe, the post office delivers again if it doesn’t hear back. So you have to notice by yourself if you already have it.',
      python(
        `remember = False  # try True
packages = [("p1", 20), ("p2", 30), ("p1", 20)]  # p1 comes twice

seen, balance = set(), 0
for number, amount in packages:
    if number in seen:
        print(number, "- I have that one, but I'll sign for it")
        continue
    balance += amount
    if remember:
        # This and the balance have to be saved together.
        seen.add(number)
    print(number, "+", amount)

print("balance:", balance)`,
        'Write down the number: set `remember` to `True`.',
        'remember = False ~> remember = True',
        'balance: 50',
      ),
    ),
    hands(
      'Saved together or not at all',
      'The number and the new balance go into the same transaction. Then a crash can’t separate them.',
      sql(
        `CREATE TABLE packages (number TEXT PRIMARY KEY, amount INT);

BEGIN;
INSERT OR IGNORE INTO packages VALUES ('p1', 20) ;
INSERT OR IGNORE INTO packages VALUES ('p2', 30) ;
COMMIT;

-- The post office comes again:
INSERT OR IGNORE INTO packages VALUES ('p1', 20);

-- The balance comes from the list, so it always fits.
SELECT SUM(amount) AS balance FROM packages;`,
        "Deliver a new package: change the last `'p1'` to `'p3'`.",
        "VALUES ('p1', 20); ~> VALUES ('p3', 20);",
        '/^70$/',
      ),
    ),
  ],
  782: [
    hands(
      'Split it, or copy it?',
      'If there’s too much data for one server, you split it. If there are too many readers, you make copies. Each cures something else.',
      python(
        `parts, copies = 4, 1  # try 3 copies
data = 100  # GB
reads_each = 1000  # per second and server

servers = [["part " + str(p) for p in range(parts)]
           for c in range(copies)]
grid(servers, "One row for each copy")

print("GB on each server:", data / parts)
print("reads per second:", parts * copies * reads_each)
# Every write still has to go to all copies of its part.
print("writes for one change:", copies)`,
        'Make `3` copies of each part.',
        'parts, copies = 4, 1 ~> parts, copies = 4, 3',
        'reads per second: 12000',
      ),
    ),
    hands(
      'At most 32 GB each',
      'The data doesn’t fit on one server. Splitting it more finely also means more servers to look after.',
      lab('Use as few parts as possible, so that each one fits.'),
    ),
  ],
  783: [
    hands(
      'An answer before the question',
      'The clocks of two servers are a few milliseconds apart. In the log, it looks as if the message arrived before it was sent.',
      python(
        `use = "clock"  # try "counter"
wrong_by = {"A": 5, "B": -10}  # ms

sent = {"clock": 100 + wrong_by["A"], "counter": 4}
# The counter comes along, and B goes on from there.
received = {"clock": 103 + wrong_by["B"],
            "counter": max(1, sent["counter"]) + 1}

log = [(received[use], "received"), (sent[use], "sent")]
log.sort()
print(log)
print("order:", ", ".join(name for _, name in log))`,
        'Use counters instead: `use = "counter"`.',
        'use = "clock" ~> use = "counter"',
        'order: sent, received',
      ),
    ),
    hands(
      'Seven comes out',
      'The message brings a counter along. The receiver takes the larger one of the two and adds one.',
      lab('Set the receiver so that the result is 7.'),
    ),
  ],
  784: [
    hands(
      'The guard who fell asleep',
      'One worker has the key, falls asleep, and somebody else gets a new one. When the first one wakes up, they still think it’s theirs.',
      python(
        `check_number = False  # try True
store = {"text": "", "highest": 0}

def write(who, number):
    # The store itself remembers the highest number so far.
    if check_number and number < store["highest"]:
        print(who, "with key", number, "- too old, no")
        return
    store["highest"] = number
    store["text"] = "from " + who
    print(who, "with key", number, "- written")

# Ann got key 8 and fell asleep, so Ben got key 9.
write("Ben", 9)
write("Ann", 8)
print("saved:", store["text"])`,
        'Check the number: set `check_number` to `True`.',
        'check_number = False ~> check_number = True',
        'saved: from Ben',
      ),
    ),
    hands(
      'The rule in the database',
      'The same check fits into a single `WHERE`. If the number is too old, the change simply hits no row.',
      sql(
        `-- Ann wakes up and still has key 8.
UPDATE store
SET text = 'from Ann', key_number = 8
WHERE key_number <= 8; -- hits nothing if there's a newer one

SELECT text, key_number FROM store;`,
        'Come with a new key: `WHERE key_number <= 10`, set to `10`.',
        `key_number = 8 ~> key_number = 10
key_number <= 8 ~> key_number <= 10`,
        'from Ann | 10',
        'store(text, key_number): from Ben, 9',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
