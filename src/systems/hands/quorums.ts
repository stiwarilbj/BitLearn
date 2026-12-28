import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  129: [
    hands(
      'Count the confirmations',
      'The coordinator promised to wait for three copies. Each “stored” counts once per server. A server that says it twice is still only one.',
      python(
        `needed = 3
replies = ["A", "B", "B"]  # try "D" at the end

confirmed = set()
for server in replies:
    confirmed.add(server)  # a set keeps each name once
    print(server, "says stored ->", len(confirmed), "of", needed)

if len(confirmed) >= needed:
    print("tell the client: saved")
else:
    print("keep waiting for", needed - len(confirmed), "more")`,
        'A third server confirms: change the last `"B"` to `"D"`.',
        '["A", "B", "B"] ~> ["A", "B", "D"]',
        'tell the client: saved',
      ),
    ),
    hands(
      'The third fastest sets the pace',
      'You don’t wait for everybody, only for the first three. So the slowest server in the group can take as long as it likes.',
      js(
        `const needed = 3 // try 5
const delays = { A: 12, B: 35, C: 20, D: 900, E: 60 }

// Line them up by arrival and look at the last one you need.
const arrivals = Object.entries(delays).sort((a, b) => a[1] - b[1])
const used = arrivals.slice(0, needed)
console.log('waiting for', used.map(([name]) => name).join(', '))
console.log('saved after', used.at(-1)[1], 'ms')`,
        'Wait for all five: set `needed` to `5`.',
        'const needed = 3 ~> const needed = 5',
        'saved after 900 ms',
      ),
    ),
  ],
  130: [
    hands(
      'Force the groups to meet',
      'Five copies exist. A write reaches W of them, and a read asks R of them. The program checks every possible pair of groups and looks for one where the reader sees only old copies.',
      python(
        `N = 5  # copies
W = 3  # a write waits for this many
R = 2  # a read asks this many, change me

def groups(size, start=0):
    if size == 0:
        return [[]]
    return [[i] + rest for i in range(start, N)
            for rest in groups(size - 1, i + 1)]

misses = 0
for written in groups(W):
    for asked in groups(R):
        if not any(copy in written for copy in asked):
            misses += 1

print("unlucky pairs:", misses)
if misses == 0:
    print("They always meet")`,
        'The two groups must be larger than N together, so R has to be at least 3.',
        'R = 2  ~> R = 3',
        'They always meet',
      ),
    ),
    hands(
      'Seven servers, five writers',
      'Every write reaches five of seven servers. How many do you have to ask so that you always meet at least one of them?',
      lab('Find the smallest read size that always meets the last write.'),
    ),
  ],
  131: [
    hands(
      'The newest wins, not the majority',
      'Two copies agree on the old value, one has the new one. Reading isn’t voting. The highest version is right, even if it’s alone.',
      python(
        `rule = "newest"  # try "majority"
replies = [("blue", 7), ("blue", 7), ("green", 8)]

if rule == "newest":
    value = max(replies, key=lambda r: r[1])[0]
else:
    colors = [color for color, version in replies]
    value = max(colors, key=colors.count)

print("the page shows:", value)
print("last saved:     green")`,
        'Vote instead: set `rule` to `"majority"` and see what you’d lose.',
        'rule = "newest" ~> rule = "majority"',
        'shows: blue',
      ),
    ),
    hands(
      'Repair what you find',
      'While reading, you notice copies that are behind. Send them the new value right away, and the next reader has it easier.',
      sql(
        `-- Read repair: lift every old copy to the newest version.
UPDATE copies
SET version = (SELECT MAX(version) FROM copies)
WHERE version < (SELECT MAX(version) FROM copies);

SELECT * FROM copies;`,
        'Look before the repair: comment out the UPDATE with `--`.',
        `UPDATE copies ~> -- UPDATE copies
SET version = ~> -- SET version =
WHERE version < ~> -- WHERE version <`,
        '9',
        'copies(node, version): A, 12; B, 9; C, 12; D, 11',
      ),
    ),
  ],
  132: [
    hands(
      'Which group may go on?',
      'At 50 ms, the network splits: A, B, and C on one side, D and E on the other. Then somebody writes on each side. How many copies does a write need?',
      cluster(
        `needed = 2                           # try 3

class Server(Node):
    def start(self):
        self.value = "old"

    def write(self, value):
        self.new, self.copies = value, 1
        self.tell("store", value)
        self.after(100, "result")

    def on_store(self, sender, value):
        self.send(sender, "stored")

    def on_stored(self, sender):
        self.copies += 1
        if self.copies == needed:
            self.value = self.new

    def result(self):
        done = "done" if self.value == self.new else "refused"
        print(self.new, "has", self.copies, "of 5 copies:", done)`,
        'Ask for more than half of all five. Set `needed` to `3`.',
        'needed = 2                           # try 3 ~> needed = 3',
        'only blue is true',
        `def scene():
    machines(Server, "A B C D E")
    delay(20)
    split("A B C", 50)
    at(80, "A", "write", "blue")
    at(80, "E", "write", "red")
    watch("value")
    stop(220)
def end():
    true = sorted({n.value for n in nodes} - {"old"})
    return f"only {true[0]} is true" if len(true) == 1 else "two truths: " + " and ".join(true)`,
      ),
      'Two groups can’t both have more than half. So the smaller side has to say no, however painful that is.',
    ),
    hands(
      'Reading is easier than writing',
      'Here a read needs two replies and a write needs four. During a split, some servers can still read but not write.',
      js(
        `const R = 2
const W = 4 // try 3
const groups = [['A', 'B', 'C'], ['D', 'E']]

for (const group of groups) {
  const can = []
  if (group.length >= R) can.push('read')
  if (group.length >= W) can.push('write')
  console.log(group.join(''), 'can', can.join(' and ') || 'only wait')
}
// Reads and writes must still meet somewhere.
console.log('safe:', R + W > 5)`,
        'Make writes cheaper: set `W` to `3`.',
        'const W = 4 ~> const W = 3',
        'can read and write',
      ),
    ),
  ],
  133: [
    hands(
      'Cut off, and someone asks',
      'East lost its connection and may have missed news. A customer asks for a value. There are only two honest options, and each has a price.',
      python(
        `east_does = "answer anyway"  # try "say sorry"
west = {"stock": 0}  # the last one was just sold
east = {"stock": 1}  # hasn't heard of it

if east_does == "answer anyway":
    print("East says:", east["stock"], "left")
    wrong = east["stock"] != west["stock"]
    print("available, but", "wrong" if wrong else "right by luck")
else:
    print("East says: sorry, try again later")
    print("never wrong, but not available")`,
        'Refuse to guess: set `east_does` to `"say sorry"`.',
        'east_does = "answer anyway" ~> east_does = "say sorry"',
        'never wrong, but not available',
      ),
    ),
    hands(
      'Choose per request',
      'You don’t have to decide for the whole system. A shop can show old photos during an outage and still refuse to sell the last ticket twice.',
      js(
        `const connected = false
const rules = {
  photo: 'loose',
  price: 'loose', // try 'strict'
  'buy the last ticket': 'strict',
}
for (const [request, rule] of Object.entries(rules)) {
  // Strict requests need the other side. Loose ones don't.
  const answer = connected || rule === 'loose'
  console.log(request + ':', answer ? 'maybe old' : 'try again later')
}`,
        "Treat prices strictly: change `price: 'loose'` to `price: 'strict'`.",
        "price: 'loose' ~> price: 'strict'",
        'price: try again later',
      ),
    ),
  ],
  134: [
    hands(
      'Stored, but in the wrong house',
      'A and B are away, so D and E take the write for them. The count is right: two copies. But the reader asks A and B.',
      python(
        `delivered = False  # did D and E pass it on? try True
nodes = {name: "old" for name in "ABCDE"}

# A and B are offline. D and E help out.
nodes["D"] = nodes["E"] = "new"
print("W = 2 reached")

if delivered:
    nodes["A"] = nodes["D"]
    nodes["B"] = nodes["E"]

# Back online, A and B answer the reader. R = 2 reached.
answers = {nodes["A"], nodes["B"]}
print("you read:", "new" if "new" in answers else "old")`,
        'Bring it home: set `delivered` to `True`.',
        'delivered = False ~> delivered = True',
        'you read: new',
      ),
    ),
    hands(
      'Who has mail for whom?',
      'Each helper keeps a note: this value belongs to someone else. When the owner returns, the helper hands it over and forgets it.',
      python(
        `notes = {"D": ("A", "new value"), "E": ("B", "new value")}
back_online = ["A"]  # add "B"

for helper, (owner, value) in list(notes.items()):
    if owner in back_online:
        print(helper, "gives", owner, "the", value)
        del notes[helper]
    else:
        # Keep it safe until the owner is back.
        print(helper, "keeps the note for", owner)
print("notes left:", notes)`,
        'B is back as well: add `"B"` to `back_online`.',
        'back_online = ["A"] ~> back_online = ["A", "B"]',
        'notes left: {}',
      ),
    ),
  ],
  135: [
    hands(
      'Now you see it, now you don’t',
      'A write has reached one server so far. The first reader meets that server, and the second one doesn’t. So the second reader sees an older value.',
      python(
        `write_back = False  # try True
nodes = {"A": 2, "B": 1, "C": 1}  # the write is only half done

def read(name, group):
    newest = max(nodes[n] for n in group)
    print(name, "sees v" + str(newest))
    if write_back:
        # Make sure the next reader can't miss it.
        for n in group:
            nodes[n] = newest

read("reader 1", "AB")
read("reader 2", "BC")`,
        'Be polite: set `write_back` to `True`.',
        'write_back = False ~> write_back = True',
        'reader 2 sees v2',
      ),
    ),
    hands(
      'A read in two rounds',
      'First collect, then write back, and only then answer. The second round costs time, and it’s what makes the promise hold.',
      js(
        `const steps = ['collect', 'write back', 'answer'] // change the order
const nodes = { A: 2, B: 1, C: 1 }
let newest = 0

for (const step of steps) {
  if (step === 'collect') newest = Math.max(nodes.A, nodes.B)
  if (step === 'write back') nodes.A = nodes.B = newest
  if (step === 'answer') {
    // Is the value on a majority by now?
    const safe = Object.values(nodes).filter((v) => v >= newest).length
    console.log('answer v' + newest, safe >= 2 ? 'safely' : 'too early')
  }
}`,
        "Answer too early: put `'answer'` in second place.",
        "['collect', 'write back', 'answer'] ~> ['collect', 'answer', 'write back']",
        'too early',
      ),
    ),
  ],
  136: [
    hands(
      'How large must the group be?',
      'You want to survive two failures, and reads and writes should always meet. The program tries every number of servers until one works.',
      python(
        `failures = 2  # try 3

for servers in range(1, 20):
    group = servers // 2 + 1  # more than half
    # Enough servers must be left to form a group.
    if servers - failures >= group:
        print(servers, "servers, groups of", group)
        break
    print(servers, "is not enough")`,
        'Survive `3` failures. How many servers does that take?',
        'failures = 2 ~> failures = 3',
        '7 servers',
      ),
    ),
    hands(
      'Nine servers, six writers',
      'A write needs six of nine. The fewer you ask when reading, the more servers may be down. But you still have to meet the writers.',
      lab('Choose the read size that survives the most failures.'),
    ),
  ],
} as Record<number, [Page, Page]>
