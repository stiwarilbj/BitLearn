import { hands, lab, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  105: [
    hands(
      'Who has the new version?',
      'The leader says “saved” first and copies later. In that short gap, a reader can land on any of the three machines.',
      python(
        `wait_for_copies = False  # try True
copies = {"Oslo": 7, "Rome": 7, "Lima": 7}  # version on each machine

copies["Oslo"] = 8  # Oslo is the leader
if wait_for_copies:
    for city in copies:
        copies[city] = 8
print("saved! (says Oslo)")

# A reader arrives right now.
for city, version in copies.items():
    print(city, "shows v" + str(version))`,
        'Copy first, answer later: set `wait_for_copies` to `True`.',
        'wait_for_copies = False ~> wait_for_copies = True',
        'Rome shows v8',
      ),
    ),
    hands(
      'A paused copy',
      'Changes travel from the leader to the copies, one after the other. One of them is paused, so it stays behind while the others move on.',
      js(
        `const leader = 9
const copies = { B: 8, C: 7 }
const paused = ['B'] // try []

// Every round, each copy that's awake takes one more change.
for (let round = 0; round < 3; round++) {
  for (const name in copies) {
    if (!paused.includes(name) && copies[name] < leader) copies[name]++
  }
}
for (const name in copies) console.log(name, copies[name])
const same = Object.values(copies).every((v) => v === leader)
console.log('up to date:', same)`,
        'Wake it up: set `paused` to `[]`.',
        "const paused = ['B'] ~> const paused = []",
        'B 9',
      ),
    ),
  ],
  106: [
    hands(
      'In the letterbox, not yet read',
      'A change reaches a copy in two steps. First it’s written into the log. Later it’s applied to the data. Until then, a read still shows the old value.',
      python(
        `log = {4: "Thursday", 5: "Friday"}  # both changes have arrived
applied = 4  # how far this copy has worked through it, try 5

received = max(log)
print("received up to", received, "and applied up to", applied)

# Reads look at the data, not at the log.
print("a read shows:", log[applied])
if applied < received:
    print(received - applied, "change is waiting in the log")`,
        'Apply it: set `applied` to `5`.',
        'applied = 4 ~> applied = 5',
        'a read shows: Friday',
      ),
    ),
    hands(
      'Say “got it” only when it’s true',
      'The leader sends a change, and copy B says “got it”. Ten milliseconds later, B crashes and starts again. What’s left of it?',
      cluster(
        `write_first = False                  # try True

class Copy(Node):
    def start(self):
        # After a restart, only the disk is left
        self.log = self.disk.get("log", ["v5"])

    def on_change(self, leader, text):
        self.log = self.log + [text]
        if write_first:
            self.save()
        self.send(leader, "got_it")
        self.after(30, "save")           # the disk has time

    def save(self):
        self.disk["log"] = self.log`,
        'Write to the disk before you say anything. Set `write_first` to `True`.',
        'write_first = False                  # try True ~> write_first = True',
        'the leader counts on B, and B has v6',
        `class Leader(Node):
    def start(self):
        self.after(20, "change")
    def change(self):
        self.send("B", "change", "v6")
    def on_got_it(self, sender):
        print("the leader hears: got it")
def scene():
    machines(Leader, "Leader")
    machines(Copy, "B")
    delay(30)
    crash("B", 60)
    restart("B", 120)
    watch("log disk.log")
    stop(200)
def end():
    return f"the leader counts on B, and B has {node('B').log[-1]}"`,
      ),
      '“Got it” is a promise. So the log comes first, and then the answer.',
    ),
  ],
  107: [
    hands(
      'Four answers, one question',
      'You ask all four copies and get four different versions. The answers are all honest. Some of them are just old.',
      python(
        `answers = [{"copy": "A", "version": 9, "minutes_old": 0},
           {"copy": "B", "version": 7, "minutes_old": 12},
           {"copy": "C", "version": 8, "minutes_old": 3},
           {"copy": "D", "version": 4, "minutes_old": 55}]

# A minus sign puts the largest number first.
order = sorted(answers, key=lambda a: -a["version"])
for a in order:
    print(a["copy"], "v" + str(a["version"]), a["minutes_old"], "min old")
print("first:", order[0]["copy"])`,
        'Sort by age instead: change the key to `minutes_old`, freshest last.',
        'key=lambda a: -a["version"] ~> key=lambda a: -a["minutes_old"]',
        'first: D',
      ),
    ),
    hands(
      'The fastest one isn’t the newest',
      'Your request goes to whichever copy answers first. That’s fast, and sometimes it shows you yesterday’s value. Try both reads.',
      lab('Send both reads to the fastest copy and compare what comes back.'),
    ),
  ],
  108: [
    hands(
      'Saved, and still the old text',
      'You save, the page reloads, and the old text is back. Nothing was lost. The reload simply asked a different copy.',
      python(
        `leader = {"status": "Draft"}
nearest_copy = {"status": "Draft"}
read_from = "nearest copy"  # try "leader"

leader["status"] = "Ready"  # you press Save
print("saved!")

# The copying is still under way when the page reloads.
source = leader if read_from == "leader" else nearest_copy
print("you see:", source["status"])

nearest_copy.update(leader)  # a moment later
print("a moment later:", nearest_copy["status"])`,
        'Send yourself to the leader: set `read_from` to `"leader"`.',
        'read_from = "nearest copy" ~> read_from = "leader"',
        'you see: Ready',
      ),
    ),
    hands(
      'Fast, but not older than my save',
      'Now the request carries a number: the version of your last save. Only copies that have come that far may answer.',
      lab('Pick the fastest copy that already has version 8.'),
    ),
  ],
  109: [
    hands(
      'Nobody older than this',
      'You’ve seen version 12, so you never want anything older. The number acts as a floor, and every copy that has reached it may answer.',
      python(
        `floor = 12  # the newest version you have seen, try 15
copies = {"A": 16, "B": 12, "C": 11, "D": 14}

may_answer = [name for name, v in copies.items() if v >= floor]
print("may answer:", may_answer)

# Too old isn't broken. It just has to catch up first.
for name, version in copies.items():
    if version < floor:
        print(name, "needs", floor - version, "more")`,
        'You save again: raise `floor` to `15`.',
        'floor = 12 ~> floor = 15',
        "may answer: ['A']",
      ),
    ),
    hands(
      'A floor in the query',
      'In a database, the same idea is one condition. The query takes the fastest copy among those that are new enough.',
      sql(
        `-- Which copy should answer me?
SELECT name, version, ms
FROM copies
WHERE reachable = 1
  AND version >= 14 -- my floor, try 10
ORDER BY ms
LIMIT 1;`,
        'Ask for less: lower the floor to `10`.',
        'version >= 14 ~> version >= 10',
        'Bonn',
        'copies(name, version, ms, reachable): Bonn, 11, 4, 1; Lyon, 14, 9, 0; Turin, 15, 21, 1; Leeds, 18, 60, 1',
      ),
    ),
  ],
  110: [
    hands(
      'Going back in time',
      'One reader opened the page five times and hit a different copy each time. The program finds the moment when time ran backward.',
      python(
        `seen = [4, 6, 7, 5, 8]  # versions in the order you saw them

highest = 0
went_back = False
for visit, version in enumerate(seen, start=1):
    if version < highest:
        # You had already seen something newer.
        print("visit", visit, "went back from", highest, "to", version)
        went_back = True
    highest = max(highest, version)
if not went_back:
    print("the reader never went back")`,
        'Repair the visit: change the fourth version from `5` to `7`.',
        '[4, 6, 7, 5, 8] ~> [4, 6, 7, 7, 8]',
        'never went back',
      ),
    ),
    hands(
      'Raise the bar with every read',
      'Each answer you accept becomes the new minimum. That way, the page can only stand still or move forward.',
      lab('Take the fastest copy that’s new enough, again and again.'),
    ),
  ],
  111: [
    hands(
      'The leader is gone',
      'A has confirmed version 3, because C had it as well. Version 3 never got to B. Then A crashes, and B is the first to notice. May B simply take over?',
      cluster(
        `newest_wins = False                  # try True

class Copy(Node):
    def start(self):
        self.version, self.leader = 0, "A"

    def on_write(self, sender, version):
        self.version = version

    def no_pulse(self):                  # A is silent
        if self.leader == "A":
            self.tell("may_i_lead", self.version)

    def on_may_i_lead(self, sender, version):
        if newest_wins and version < self.version:
            print(self.name, "to", sender + ": I know more than you")
        else:
            self.leader = sender
            self.send(sender, "yes")

    def on_yes(self, sender):
        self.leader = self.name`,
        'Only agree if the other one knows at least as much. Set `newest_wins` to `True`.',
        'newest_wins = False                  # try True ~> newest_wins = True',
        'C leads, and it has version 3',
        `def write(self, version):
    self.version = version
    self.tell("write", version)
def scene():
    Copy.write = write
    machines(Copy, "A B C")
    delay(20)
    for v in (1, 2, 3):
        at(v * 40, "A", "write", v)
    split("B", 115)
    heal(150)
    crash("A", 160)
    at(220, "B", "no_pulse")
    at(300, "C", "no_pulse")
    watch("version leader")
    stop(380)
def end():
    boss = node(node("B").leader)
    return f"{boss.name} leads, and it has version {boss.version}"`,
      ),
      'The first one to notice isn’t the right one. The right one is whoever has everything that’s been confirmed.',
    ),
    hands(
      'Wait, then ask again',
      'Speed isn’t everything here. The floor is 17, and at first nobody reachable has it. Waiting is one of your options.',
      lab('Get an answer that is at least v17.'),
    ),
  ],
  112: [
    hands(
      'One number does both jobs',
      'Two promises, one number. Raise it when you save, and raise it when you read. Then neither can break.',
      python(
        `raise_on_read = True  # try False
floor = 20
steps = [("save", 21), ("read", 25), ("read", 22)]  # version offered

shown = 0
for action, version in steps:
    if action == "save":
        floor = max(floor, version)
    elif version < floor:
        print("read v" + str(version), "refused, too old")
        continue
    elif raise_on_read:
        floor = max(floor, version)
    if action == "read" and version < shown:
        print("the page went backward!")
    shown = version
    print(action, "v" + str(version), "-> floor", floor)`,
        'Forget the reads: set `raise_on_read` to `False`.',
        'raise_on_read = True ~> raise_on_read = False',
        'went backward',
      ),
    ),
    hands(
      'Four reads on a train',
      'Your connection keeps changing, and so does the fastest copy. In the middle of it, you save something.',
      lab('Route all four reads: always the fastest copy that’s new enough.'),
    ),
  ],
} as Record<number, [Page, Page]>
