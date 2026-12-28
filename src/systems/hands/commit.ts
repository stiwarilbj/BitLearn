import { hands, type Page } from '../../read/model.ts'
import { cluster, js, python, shell, sql } from '../../run/model.ts'

export default {
  145: [
    hands(
      'Take it all back',
      'Ann sends 50 to Bo, but the power goes out after the first of two steps. A transaction ties both steps together. `COMMIT` keeps what has happened so far, and `ROLLBACK` undoes it.',
      sql(
        `BEGIN;
UPDATE accounts SET money = money - 50 WHERE name = 'Ann';
-- the power goes out before Bo gets anything
COMMIT;  -- try ROLLBACK

SELECT name, money FROM accounts;
SELECT SUM(money) AS total FROM accounts;`,
        'Replace `COMMIT` with `ROLLBACK`.',
        'COMMIT;  -- try ROLLBACK ~> ROLLBACK;',
        `/total
200/`,
        'accounts(name, money): Ann, 100; Bo, 100',
      ),
    ),
    hands(
      'Which endings are allowed?',
      'A trip needs a room and a car. All or nothing means that only two endings are fine. The program lists all four and judges them.',
      python(
        `together = True  # try False

for room in (True, False):
    for car in (True, False):
        name = ("room" if room else "no room") + ", "
        name += "car" if car else "no car"
        # One unit: both happen or neither does.
        fine = room == car or not together
        print(name + ":", "fine" if fine else "never")`,
        'Book the room on its own: set `together` to `False`.',
        'together = True ~> together = False',
        '/^room, no car: fine/',
      ),
    ),
  ],
  146: [
    hands(
      'Two rounds of messages',
      'First everyone prepares and votes. Then the decision goes out. The program plays both rounds and shows what each one knows.',
      python(
        `answers = {"A": "yes", "B": "yes", "C": "yes"}  # try "no" for B

print("round 1: can you do it?")
for name, vote in answers.items():
    # A yes is a promise. It has to hold even after a crash.
    print("  ", name, "->", vote)

everybody = all(vote == "yes" for vote in answers.values())
decision = "do it" if everybody else "undo"
print("decision:", decision)
print("round 2: everyone hears:", decision)`,
        'One server can’t do it: change B’s answer to `"no"`.',
        '"B": "yes" ~> "B": "no"',
        'decision: undo',
      ),
    ),
    hands(
      'Save before you say yes',
      'A participant locks the row, writes everything down and only then answers yes. In another order, a crash could break the promise.',
      python(
        `steps = ["lock", "write down", "say yes"]  # change the order
crash_after = 2  # the power goes out after this many steps

done = steps[:crash_after]
print("done before the crash:", done)

promised = "say yes" in done
remembers = "write down" in done
if promised and not remembers:
    print("promise broken: it said yes and forgot what for")
else:
    print("no harm done")`,
        'Answer too early: put `"say yes"` in second place.',
        '["lock", "write down", "say yes"] ~> ["lock", "say yes", "write down"]',
        'promise broken',
      ),
    ),
  ],
  147: [
    hands(
      'One no is enough',
      'Everybody has to agree. A single no, or silence, and the whole thing is off. That’s simple, and it gets fragile with many participants.',
      python(
        `votes = ["yes", "yes", None]  # None = no answer, try "yes"

for number, vote in enumerate(votes, start=1):
    print("participant", number, "says", vote or "nothing")

# Silence isn't a yes.
if all(vote == "yes" for vote in votes):
    print("everyone does it")
else:
    print("nobody does it")`,
        'Bring in the missing answer: change `None` to `"yes"`.',
        'None] ~> "yes"]',
        'everyone does it',
      ),
    ),
    hands(
      'More members, more risk',
      'Each participant says yes 99 times out of 100. That sounds safe. Now ask fifty of them for every single order.',
      js(
        `const members = 50 // try 3
const saysYes = 0.99

// All of them have to say yes at the same time.
const allYes = saysYes ** members
console.log(Math.round(100 * allYes), '% go through')

const curve = []
for (let n = 1; n <= 60; n++) curve.push(100 * saysYes ** n)
chart(curve, 'Success in %, from 1 to 60 members')`,
        'Go down to `3` participants.',
        'const members = 50 ~> const members = 3',
        '97 % go through',
      ),
    ),
  ],
  148: [
    hands(
      'Write the decision down first',
      'The coordinator crashes right after telling the first participant. If the decision is on disk, it can continue after the restart.',
      python(
        `write_first = True  # try False
disk = {}

if write_first:
    disk["decision"] = "do it"
told = {"A": "do it"}  # one message leaves, then it crashes

# After the restart, it reads its own notes.
decision = disk.get("decision", "undo")
told["B"] = decision
print("after the restart B hears:", decision)
print("all agree" if told["A"] == told["B"] else "A did it, B undid it")`,
        'Forget the disk: set `write_first` to `False`.',
        'write_first = True ~> write_first = False',
        'A did it, B undid it',
      ),
    ),
    hands(
      'The whole path in a log',
      'A real coordinator is mostly a careful note taker. Here’s its log for a successful round. Search it for the moment that can’t be taken back.',
      shell(
        `# Everything before this moment can still be undone.
echo "the log has $(wc -l < coordinator.log) lines"
grep "vote" coordinator.log   # try "decided"`,
        'Find the point of no return: search for `decided`.',
        'grep "vote" ~> grep "decided"',
        'decided: commit',
        'coordinator.log=asked A and B\\nvote A yes\\nvote B yes\\ndecided: commit\\ntold A\\ntold B\\nboth confirmed',
      ),
    ),
  ],
  149: [
    hands(
      'Prepared, and nobody answers',
      'Both have said yes, and both hold their locks. The coordinator decides, tells Seats, and crashes before it can tell Money. At 200 ms, it’s back.',
      cluster(
        `write_it_down = False                # try True

class Boss(Node):
    def start(self):
        self.yes = 0
        if "decision" in self.disk:      # I'm back
            for part in ("Seats", "Money"):
                self.send(part, "do", self.disk["decision"])

    def on_yes(self, sender):
        self.yes += 1
        if self.yes == 2:
            if write_it_down:
                self.disk["decision"] = "commit"
            self.send("Seats", "do", "commit")
            self.after(5, "tell_money")  # never gets there

    def tell_money(self):
        self.send("Money", "do", "commit")`,
        'Write the decision down before you tell anyone. Set `write_it_down` to `True`.',
        'write_it_down = False                # try True ~> write_it_down = True',
        'Seats: commit, Money: commit',
        `class Part(Node):
    def start(self):
        self.state = "ready"
    def on_prepare(self, boss):
        self.state = "locked"
        self.send(boss, "yes")
    def on_do(self, boss, what):
        self.state = what
def begin(self):
    self.send("Seats", "prepare")
    self.send("Money", "prepare")
def scene():
    Boss.begin = begin
    machines(Boss, "Boss")
    machines(Part, "Seats Money")
    delay(20)
    at(10, "Boss", "begin")
    crash("Boss", 52)
    restart("Boss", 200)
    watch("state disk.decision")
    stop(300)
def end():
    return f"Seats: {node('Seats').state}, Money: {node('Money').state}"`,
      ),
      'Without the note, Money stays locked forever. It can’t give up either, because Seats has already been told.',
    ),
    hands(
      'What counts as evidence?',
      'A prepared participant looks for proof. Some facts settle the matter. Others only feel like they do.',
      js(
        `const proves = {
  'coordinator log says commit': 'commit',
  'B already committed': 'commit',
  'C never voted': 'undo',
}
const found = ['timer expired'] // add 'C never voted'

for (const fact of found) {
  // A timer tells you about time, not about the decision.
  console.log(fact, '->', proves[fact] ?? 'proves nothing')
}`,
        "Ask someone who hasn’t voted: add `'C never voted'` to the list.",
        "const found = ['timer expired'] ~> const found = ['timer expired', 'C never voted']",
        'undo',
      ),
    ),
  ],
  150: [
    hands(
      'Read your own diary',
      'After a restart, the coordinator opens its log. It finds a decision and two missing confirmations. So it repeats itself until both have heard it.',
      python(
        `log = {"decision": "commit", "confirmed": ["A"]}
members = ["A", "B", "C"]

if log["decision"]:
    for name in members:
        if name not in log["confirmed"]:
            # Saying it twice does no harm.
            print("tell", name, "again:", log["decision"])
else:
    print("no decision on record, so tell everyone: undo")`,
        'Erase the decision: set it to `None`.',
        '"decision": "commit" ~> "decision": None',
        'undo',
      ),
    ),
    hands(
      'Who still owes an answer?',
      'The log is a table. One query finds everyone who hasn’t confirmed, and those are the ones to call again.',
      sql(
        `SELECT member, confirmed_at
FROM members
WHERE confirmed_at IS NULL; -- try IS NOT NULL`,
        'See who’s done instead: change `IS NULL` to `IS NOT NULL`.',
        'IS NULL ~> IS NOT NULL',
        'bank',
        'members(member, confirmed_at): bank, 12:01; hotel, null; car, null; mail, 12:02',
      ),
    ),
  ],
  151: [
    hands(
      'Pack the undo with every step',
      'A trip has three bookings on three servers. The train and the hotel say yes, and the tour is full. What happens to the first two?',
      cluster(
        `undo = False                         # try True

class Trip(Node):
    def start(self):
        self.booked = []
        self.next()

    def next(self):
        if len(self.booked) < 3:
            self.send(steps[len(self.booked)], "book")

    def on_yes(self, sender):
        self.booked.append(sender)
        self.next()

    def on_full(self, sender):
        print(sender, "is full")
        if undo:                         # the last one first
            for step in reversed(self.booked):
                self.send(step, "cancel")`,
        'Cancel what’s already been booked. Set `undo` to `True`.',
        'undo = False                         # try True ~> undo = True',
        'you still pay for: nothing',
        `steps = ["Train", "Hotel", "Tour"]
class Shop(Node):
    def start(self):
        self.sold = 0
    def on_book(self, sender):
        if self.name == "Tour":
            self.send(sender, "full")
        else:
            self.sold += 1
            self.send(sender, "yes")
    def on_cancel(self, sender):
        self.sold -= 1
def scene():
    machines(Shop, "Train Hotel Tour")
    machines(Trip, "Trip")
    delay(20)
    watch("sold")
    stop(220)
def end():
    left = [s for s in steps if node(s).sold]
    return "you still pay for: " + (", ".join(left) or "nothing")`,
      ),
      'Nobody can turn back time on three servers at once. But each step can come with a second one that takes it back.',
    ),
    hands(
      'Backward, not forward',
      'The hotel was booked because of the train. So the hotel has to go first. Cancel in the wrong order, and for a while you have a hotel you can’t reach.',
      js(
        `const booked = ['train', 'hotel'] // the hotel needs the train

const active = new Set(booked)
for (const item of booked.slice().reverse()) {
  active.delete(item)
  const lonely = active.has('hotel') && !active.has('train')
  console.log('cancel', item, lonely ? '-> hotel without a train' : '')
}
console.log('left:', active.size)`,
        'Try the wrong direction: remove `.reverse()`.',
        'booked.slice().reverse() ~> booked.slice()',
        'hotel without a train',
      ),
    ),
  ],
  152: [
    hands(
      'Two buyers at the same moment',
      'Two buyers look at the same time and both see a free seat. If looking and taking are separate steps, both succeed.',
      python(
        `in_one_step = False  # try True
owners = []

if in_one_step:
    for buyer in ("Ann", "Bo"):
        if not owners:  # nobody can come in between
            owners.append(buyer)
else:
    looks_free = {buyer: not owners for buyer in ("Ann", "Bo")}
    # Both have looked. Now both take it.
    for buyer, free in looks_free.items():
        if free:
            owners.append(buyer)
print("seat belongs to:", owners)`,
        'Do both in one step: set `in_one_step` to `True`.',
        'in_one_step = False ~> in_one_step = True',
        "seat belongs to: ['Ann']",
      ),
    ),
    hands(
      'A purchase with every safety belt',
      'Three things can go wrong: a retry, a rival and a crash. Each needs its own protection. Switch one off and see what comes through.',
      python(
        `ids = True  # try False
one_owner = True
saved = True

seen, owner, charged = set(), None, 0
for request, buyer in [("q1", "Ann"), ("q1", "Ann"), ("q2", "Bo")]:
    if ids and request in seen:
        print(buyer, "gets the old receipt")
        continue
    seen.add(request)
    if one_owner and owner not in (None, buyer):
        print(buyer, "is told: taken")
        continue
    owner = buyer
    charged += 1
print("owner:", owner, " charged:", charged)
print("after a crash:", "still sold" if saved else "forgotten")`,
        'Switch off the request IDs: set `ids` to `False`.',
        'ids = True ~> ids = False',
        'charged: 2',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
