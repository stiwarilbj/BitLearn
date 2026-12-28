import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  153: [
    hands(
      'Confirm first, or work first?',
      'A worker takes a job from the queue and crashes halfway. Whether the job survives depends on when it was confirmed.',
      python(
        `confirm_first = True  # try False
queue = ["resize photo 7"]

job = queue[0]
if confirm_first:
    queue.pop(0)  # confirmed, so the queue forgets it
print("worker starts:", job)
print("worker crashes")

if queue:
    print(queue[0], "is waiting for the next worker")
else:
    print("nobody knows about", job, "anymore")`,
        'Confirm after the work: set `confirm_first` to `False`.',
        'confirm_first = True ~> confirm_first = False',
        'waiting for the next worker',
      ),
    ),
    hands(
      'How much can you lose?',
      'A worker takes many jobs at once and confirms them right away. When it crashes, everything it hasn’t finished is gone.',
      js(
        `const batch = 100 // try 10
const crashAt = 35 // the job during which it crashes

let lost = 0
for (let start = 1; start <= 100; start += batch) {
  const end = start + batch - 1 // confirmed all of these
  if (crashAt <= end) {
    // Finished ones are fine. The rest was only promised.
    lost = end - crashAt
    console.log('confirmed up to', end, 'and done up to', crashAt)
    break
  }
}
console.log('lost:', lost)`,
        'Take fewer at a time: set `batch` to `10`.',
        'const batch = 100 ~> const batch = 10',
        'lost: 5',
      ),
    ),
  ],
  154: [
    hands(
      'Done, but nobody heard it',
      'A worker sends out three emails. Each job takes 20 ms, and in the middle of the second one, it crashes. When should it have told the broker, “It’s done”?',
      cluster(
        `confirm = "before"                   # try "after"

class Worker(Node):
    def on_job(self, broker, number):
        if confirm == "before":
            self.send(broker, "done", number)
        self.after(20, "work", broker, number)

    def work(self, broker, number):
        emails.append(number)
        print("email", number, "is out")
        if confirm == "after":
            self.send(broker, "done", number)`,
        'Confirm only when the work’s finished. Set `confirm` to `"after"`.',
        'confirm = "before"                   # try "after" ~> confirm = "after"',
        'emails: 1, 2, 3',
        `emails = []
class Broker(Node):
    def start(self):
        self.job = 1
        self.give(1)
    def give(self, number):
        if number == self.job and number <= 3:
            self.send("Worker", "job", number)
            self.after(120, "give", number)     # no answer? Again
    def on_done(self, sender, number):
        if number == self.job:
            self.job += 1
            self.give(self.job)
def scene():
    emails.clear()
    machines(Broker, "Broker")
    machines(Worker, "Worker")
    delay(10)
    crash("Worker", 65 if confirm == "after" else 45)
    restart("Worker", 90)
    watch("job")
    stop(420)
def end():
    return "emails: " + ", ".join(map(str, emails))`,
      ),
      'Too early, and a crash loses the job. Afterward, it’s never lost. In return, it can come twice, if only the confirmation was lost.',
    ),
    hands(
      'Count the extra runs',
      'Here the first three confirmations get lost. Every one of them causes another run, even though the job worked each time.',
      lab('Set how often the job runs before the queue hears about it.'),
    ),
  ],
  155: [
    hands(
      'Tick it off and do it together',
      'The worker adds the ID to its list and raises the balance in one step. A repeat finds its ID on the list and does nothing.',
      python(
        `events = ["e1", "e2", "e1"]  # try "e3" at the end
done = set()
balance = 0

for event in events:
    if event in done:
        print(event, "again, nothing to do")
        continue
    # Both changes belong to one transaction.
    done.add(event)
    balance += 10
    print(event, "handled")
print("balance:", balance)`,
        'Let a new event in: change the last `"e1"` to `"e3"`.',
        '["e1", "e2", "e1"] ~> ["e1", "e2", "e3"]',
        'balance: 30',
      ),
    ),
    hands(
      'The database keeps the list',
      'A primary key can do the ticking for you. The second insert with the same ID doesn’t go in, and the program sees that nothing changed.',
      sql(
        `CREATE TABLE handled (event TEXT PRIMARY KEY, amount INT);

INSERT OR IGNORE INTO handled VALUES ('e1', 30);
INSERT OR IGNORE INTO handled VALUES ('e2', 20);
-- The same event arrives once more. Try 'e9' here:
INSERT OR IGNORE INTO handled VALUES ('e1', 30) ;

SELECT COUNT(*) AS events, SUM(amount) AS total FROM handled;`,
        "Send a new one: change the last `'e1'` to `'e9'`.",
        "INSERT OR IGNORE INTO handled VALUES ('e1', 30) ~> INSERT OR IGNORE INTO handled VALUES ('e9', 30)",
        '3 | 80',
      ),
    ),
  ],
  156: [
    hands(
      'Same key, same lane',
      'The key of an event decides its lane. Events with the same key wait in one line, so they stay in order.',
      python(
        `key = "customer"  # try "number"
events = [(1, "Ann", "order"), (2, "Bo", "order"),
          (3, "Bo", "pay"), (4, "Ann", "pay"), (5, "Ann", "cancel")]

lanes = {0: [], 1: []}
for number, customer, what in events:
    value = number if key == "number" else len(customer)
    lanes[value % 2].append(customer + " " + what)

for lane, inside in lanes.items():
    print("lane", lane, inside)
used = [n for n in lanes if any("Ann" in e for e in lanes[n])]
print("Ann's events are", "split" if len(used) > 1 else "in order")`,
        'Use the event number as the key: set `key` to `"number"`.',
        'key = "customer" ~> key = "number"',
        "Ann's events are split",
      ),
    ),
    hands(
      'Zip two lanes together',
      'Someone reads two lanes at once. Within each lane, the order is fixed. Between them, anything can happen.',
      js(
        `const first = ['A', 'B']
const second = ['X', 'Y'] // try 'X', 'Y', 'Z'

function zip(a, b) {
  if (!a.length || !b.length) return [[...a, ...b].join('')]
  // Take the next one from either lane.
  return [
    ...zip(a.slice(1), b).map((rest) => a[0] + rest),
    ...zip(a, b.slice(1)).map((rest) => b[0] + rest),
  ]
}
const orders = zip(first, second)
console.log(orders.join(' '))
console.log('possible orders:', orders.length)`,
        "Give the second lane one more: use `['X', 'Y', 'Z']`.",
        "const second = ['X', 'Y'] ~> const second = ['X', 'Y', 'Z']",
        'possible orders: 10',
      ),
    ),
  ],
  157: [
    hands(
      'Move the bookmark past what’s done',
      'The bookmark names the next record to read. It may only move over records that are done, without a gap.',
      python(
        `bookmark = 4
done = {4, 5, 7, 8}  # add 6

while bookmark in done:
    bookmark += 1  # past this one, on to the next
print("next to read:", bookmark)

again = [n for n in done if n >= bookmark]
print("done, but read again after a crash:", again)`,
        'Record 6 finishes at last: add `6` to `done`.',
        'done = {4, 5, 7, 8} ~> done = {4, 5, 6, 7, 8}',
        'next to read: 9',
      ),
    ),
    hands(
      'One record is missing',
      'Records 10, 11, 12 and 14 are done. 13 is still in progress. How far may the bookmark go?',
      lab('Move the bookmark as far as you can without skipping work.'),
    ),
  ],
  158: [
    hands(
      'The gap between two notes',
      'The work is done, but the bookmark isn’t saved yet. A crash in that gap brings some records back.',
      python(
        `save_every = 5  # try 1
finished = 13  # crashes right after this record

# The last multiple that was reached is the last saved place.
saved = finished // save_every * save_every
print("done up to", finished, "and saved up to", saved)

again = list(range(saved + 1, finished + 1))
print("records:", again)
print("read again:", len(again))`,
        'Save after every record: set `save_every` to `1`.',
        'save_every = 5 ~> save_every = 1',
        'read again: 0',
      ),
    ),
    hands(
      'A replay that does no harm',
      'After a crash, some records come again. If the database checks each ID while saving, the replay changes nothing.',
      js(
        `const checkIds = true // try false
const records = { 8: 10, 9: 20, 10: 5 } // number: amount
const saved = new Set()
let total = 0

function handle(number) {
  if (checkIds && saved.has(number)) {
    console.log(number, 'is already in')
    return
  }
  saved.add(number)
  total += records[number]
}
for (const number of [8, 9, 10]) handle(number)
// Crash! The bookmark still says 8.
for (const number of [8, 9, 10]) handle(number)
console.log('total:', total)`,
        'Take away the check: set `checkIds` to `false`.',
        'const checkIds = true ~> const checkIds = false',
        'total: 70',
      ),
    ),
  ],
  159: [
    hands(
      'Watch the line grow',
      '100 records arrive every second, and the worker handles 80. The other 20 wait. Then the next 20 join them.',
      python(
        `arriving = 100  # per second
done = 80  # per second, try 110

waiting, history = 0, []
for second in range(10):
    # The line can't be shorter than zero.
    waiting = max(0, waiting + arriving - done)
    history.append(waiting)

print("waiting after 10 s:", waiting)
chart(history, "Waiting records, second by second")`,
        'Hire help: set `done` to `110`.',
        'done = 80 ~> done = 110',
        'waiting after 10 s: 0',
      ),
    ),
    hands(
      'How much can you let in?',
      'The stage behind you drains 65 records per second. Open your tap as far as you can without filling up its queue.',
      lab('Set the highest input rate that keeps the queue from growing.'),
    ),
  ],
  160: [
    hands(
      'Rehearse the crash',
      'The worker finished 8 and 9, but the bookmark still says 8. After the restart, it goes through everything from there.',
      python(
        `bookmark = 8
done = {8, 9}  # saved together with the payments, try set()
paid_before_crash = {8, 9}

for record in range(bookmark, 12):
    if record in done:
        print(record, "is on the list, skip it")
    elif record in paid_before_crash:
        print(record, "is paid again!")
    else:
        print(record, "is new, pay it")
print("bookmark:", 12)`,
        'Break the list of IDs: set `done` to `set()`.',
        'done = {8, 9} ~> done = set()',
        '9 is paid again',
      ),
    ),
    hands(
      'One failure in the middle',
      'In the replay, 10 works, 11 fails and 12 works. The bookmark has to stop where the first gap is.',
      lab('Set the bookmark after this replay.'),
    ),
  ],
} as Record<number, [Page, Page]>
