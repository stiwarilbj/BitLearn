import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  89: [
    hands(
      'Three ways to hear nothing',
      'Send $5 and wait for a receipt. Run it once, then lose the reply. Open the comparison and watch the bank balance while the phone hears nothing both times.',
      cluster(
        `problem = "request lost"   # try "reply lost" or "crash"

class Bank(Node):
    def start(self):
        self.balance = 100

    def on_add(self, sender, much):
        self.balance += much
        self.send(sender, "ok")

class You(Node):
    def start(self):
        self.seen = "nothing"
        self.send("Bank", "add", 5)
        self.after(200, "give_up")

    def on_ok(self, sender):
        self.seen = "ok"

    def give_up(self):
        print("you see:", self.seen)`,
        'Lose the reply instead. Set `problem` to `"reply lost"`.',
        'problem = "request lost"   # try "reply lost" or "crash" ~> problem = "reply lost"',
        'in the bank: 105 dollars',
        `def scene():
    machines(Bank, "Bank")
    machines(You, "You")
    delay(30)
    if problem == "request lost":
        lose("You>Bank")
    if problem == "reply lost":
        lose("Bank>You")
    if problem == "crash":
        crash("Bank", 10)
    watch("balance seen")
    stop(260)
def end():
    return f"in the bank: {node('Bank').balance} dollars"`,
      ),
      'Three different stories, and the same silence each time. In only one of them, the money has moved.',
    ),
    hands(
      'Which stories fit?',
      `A timeout after 2 seconds leaves several stories open. The program goes through a few and keeps those that would look the same from outside.

Waiting longer removes some of them. It never removes all of them.`,
      python(
        `# story: when the reply would arrive (None = never)
stories = {"slow server": 5, "lost request": None,
           "lost reply": None, "quick server": 0.1}
wait = 2  # seconds, try 6

possible = []
for story, reply_at in stories.items():
    # No reply so far? Then this story is still on the table.
    if reply_at is None or reply_at > wait:
        possible.append(story)

print("after", wait, "seconds of silence")
print("still possible:", len(possible), possible)`,
        'Be more patient: set `wait` to `6`.',
        'wait = 2 ~> wait = 6',
        'still possible: 2',
      ),
    ),
  ],
  90: [
    hands(
      'Ask around before you judge',
      'A can’t reach C. Is C down, or only the road between them? B has a road of its own, so ask B.',
      python(
        `roads = [("A", "B"), ("B", "C")]  # the road from A to C is broken

def reach(start, goal):
    return (start, goal) in roads or (goal, start) in roads

print("A reaches C:", reach("A", "C"))
helpers = [n for n in "B" if reach("A", n) and reach(n, "C")]

# One witness with fresh news is enough to clear C.
if helpers:
    print("C is alive, says", helpers[0])
else:
    print("nobody can reach C. It may still be running.")`,
        'Cut B’s road as well: remove `("B", "C")` from the list.',
        '("A", "B"), ("B", "C")] ~> ("A", "B")]',
        'nobody can reach C',
      ),
    ),
    hands(
      'Who counts as alive?',
      'A monitor sends a ping to everyone and stops its watch after 40 ms. Late answers and missing answers look alike.',
      js(
        `const limit = 40 // ms, try 100
const answers = { A: 12, B: 75, C: null, D: 38 }

for (const [node, ms] of Object.entries(answers)) {
  // null means that no answer ever came.
  const alive = ms !== null && ms <= limit
  console.log(node, alive ? 'alive' : 'suspected', ms ?? 'no answer')
}`,
        'Allow `100` ms. Who comes back to life?',
        'limit = 40 ~> limit = 100',
        'B alive',
      ),
    ),
  ],
  91: [
    hands(
      'What does the clock include?',
      'You start the timer when you send. From then on, every step counts: two trips over the network, the waiting line and the work itself.',
      js(
        `const patience = 300 // ms
const steps = {
  'way there': 40,
  queue: 20, // try 400
  work: 90,
  'way back': 40,
}
let clock = 0
for (const [step, ms] of Object.entries(steps)) {
  clock += ms
  console.log(step.padEnd(10), clock, 'ms')
}
console.log(clock <= patience ? 'answer in time' : 'the caller gave up')`,
        'The server gets busy: set `queue` to `400`.',
        'queue: 20, ~> queue: 400,',
        'gave up',
      ),
    ),
    hands(
      'Set the timer',
      'Three answers are worth waiting for, and one isn’t. Your timeout has to fall between them.',
      lab('Find the shortest timeout that still accepts all three good answers.'),
    ),
  ],
  92: [
    hands(
      'Read the log, find the damage',
      `The client retried because it saw no reply. Follow the log line by line and watch the counter.

The retry was the right thing to do. What’s missing is a server that notices repeats.`,
      python(
        `remember_ids = False  # try True
counter = 7
seen = set()

log = ["req-1", "req-1"]  # the first reply got lost
for request in log:
    if remember_ids and request in seen:
        print(request, "-> counter", counter, "(repeat ignored)")
        continue
    seen.add(request)
    counter += 1
    print(request, "-> counter", counter)`,
        'Teach the server: set `remember_ids` to `True`.',
        'remember_ids = False ~> remember_ids = True',
        'counter 8 (repeat ignored)',
      ),
    ),
    hands(
      'Retries add up',
      'Every retry that reaches the server does the work again. Add retries and watch the total climb past what you can afford.',
      lab('Allow as many retries as fit into 12 increments.'),
    ),
  ],
  93: [
    hands(
      'Say the goal, not the step',
      'The network delivered the same command three times. Raising the volume by 10 adds up, but setting it to a fixed value can’t. Run the program and look at where the volume ends.',
      python(
        `volume = 20

def handle(command, amount):
    global volume
    if command == "raise by":
        volume = volume + amount
    if command == "set to":
        volume = amount

command = ("raise by", 10)  # try ("set to", 30)

for copy in range(3):       # it arrives three times
    handle(command[0], command[1])
    print("volume is now", volume)

print("Safe to repeat!" if volume == 30 else "Too loud!")`,
        'Say where the volume should end up: `set to` 30.',
        '("raise by", 10) ~> ("set to", 30)',
        'Safe to repeat!',
      ),
    ),
    hands(
      'Run everything twice',
      `An operation is safe to repeat if the second run changes nothing. The program tries four of them and compares the results.

Setting, deleting and adding to a set are safe. Adding to a number isn’t.`,
      python(
        `import json
def set_name(s): s["name"] = "Mia"
def add_five(s): s["money"] += 5
def tag(s): s["tags"].add("new")  # try s["log"].append("new")
def remove(s): s.pop("draft", None)

for action in (set_name, add_five, tag, remove):
    state = {"name": "", "money": 10, "tags": set(), "log": [],
             "draft": 1}
    action(state)
    once = str(state)
    action(state)  # the same thing again
    same = str(state) == once
    print(action.__name__ + ":", "safe" if same else "changes every time")`,
        'Check a list too: replace `s["tags"].add("new")` with `s["log"].append("new")`.',
        's["tags"].add("new") ~> s["log"].append("new")',
        'tag: changes every time',
      ),
    ),
  ],
  94: [
    hands(
      'The same ticket for the same coat',
      'A retry has to carry the ID of the first attempt. A new checkout needs a new one. The shop looks only at the ID, so choosing it is your job.',
      python(
        `receipts, charged = {}, 0

def checkout(request_id, note):
    global charged
    if request_id not in receipts:
        charged += 30
        receipts[request_id] = "receipt " + str(len(receipts) + 1)
    print(note, "->", receipts[request_id])

checkout("id-1", "first try")  # the reply gets lost
checkout("id-1", "retry")  # try "id-2"
print("charged", charged, "dollars")`,
        'Make the mistake: give the retry a new ID, `"id-2"`.',
        '"id-1", "retry" ~> "id-2", "retry"',
        'charged 60',
      ),
    ),
    hands(
      'Store it before you say it',
      'The server writes the receipt down and only then replies. If the reply gets lost, the next attempt finds the receipt.',
      python(
        `steps = ["store", "reply"]  # try "reply", "store"

receipts, charges = {}, 0
for attempt in (1, 2):
    if "order-7" in receipts:
        print("attempt", attempt, "finds", receipts["order-7"])
        continue
    charges += 1
    for step in steps:
        if step == "store":
            receipts["order-7"] = "receipt A"
        elif attempt == 1:
            print("attempt 1: the server crashes while replying")
            break  # nothing after this line happens
print("charged", "once" if charges == 1 else "twice")`,
        'Break it: change the first step to `"reply"` and the second to `"store"`.',
        'steps = ["store", "reply"] ~> steps = ["reply", "store"]',
        'charged twice',
      ),
    ),
  ],
  95: [
    hands(
      'Look it up, then decide',
      'A shop keeps receipts by request ID. For every arrival, it checks the list first. Old IDs get their old receipt back.',
      js(
        `const arrivals = ["a1", "b2", "a1", "b2"] // try "c9" at the end
const receipts = new Map()

for (const id of arrivals) {
  const known = receipts.has(id)
  if (!known) receipts.set(id, 'receipt ' + (receipts.size + 1))
  // The answer looks the same either way.
  console.log(id, known ? 'old' : 'new', '->', receipts.get(id))
}
console.log('really sold:', receipts.size)`,
        'Send a third customer: change the last ID to `"c9"`.',
        '["a1", "b2", "a1", "b2"] ~> ["a1", "b2", "a1", "c9"]',
        'c9 new',
      ),
    ),
    hands(
      'Double, and double again',
      'The first pause is 50 ms, and every retry waits twice as long as the one before. A few steps later, the pauses get long.',
      lab('Find the first retry that waits at least 350 ms.'),
    ),
  ],
  96: [
    hands(
      'What survives a restart?',
      'Two tabs send the same reservation. In between, the server restarts. Whatever was only in memory is gone.',
      python(
        `store = "memory"  # try "disk"
memory, disk = {}, {}
tickets = 0

def reserve(request_id):
    global tickets
    book = memory if store == "memory" else disk
    if request_id in book:
        return "you already have " + book[request_id]
    tickets += 1
    book[request_id] = "ticket " + str(tickets)
    return "here is " + book[request_id]

print("tab 1:", reserve("seat-H4-mia"))
memory = {}  # the server restarts
print("tab 2:", reserve("seat-H4-mia"))
print("tickets:", tickets)`,
        'Write it down: set `store` to `"disk"`.',
        'store = "memory" ~> store = "disk"',
        'tickets: 1',
      ),
    ),
    hands(
      'Let the database refuse',
      `Two people want seat H4 on the same night. Their request IDs differ, so those don’t help. A rule on the seat itself does.

\`UNIQUE\` is that rule. The database checks it even when both requests arrive at the same moment.`,
      sql(
        `CREATE TABLE bookings (
  request TEXT PRIMARY KEY, seat TEXT, night TEXT, guest TEXT,
  UNIQUE (seat, night) -- one seat, one night, one guest
);
INSERT INTO bookings VALUES ('id-1', 'H4', 'Friday', 'Mia');
-- Try this one without OR IGNORE:
INSERT OR IGNORE INTO bookings VALUES ('id-2', 'H4', 'Friday', 'Tom');
SELECT * FROM bookings;`,
        'Remove `OR IGNORE` from the second insert to see the refusal.',
        "INSERT OR IGNORE INTO bookings VALUES ('id-2' ~> INSERT INTO bookings VALUES ('id-2'",
        'UNIQUE',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
