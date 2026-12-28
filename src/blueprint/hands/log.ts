import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  2038: [
    hands(
      'Three bookmarks',
      'The camera writes, and three programs read. Move their bookmarks one by one, all at once, or back to the start.',
      sim(
        'threemarks',
        {},
        'Let the *finder* read the whole log *twice*, while the *sky map* hasn’t read a single line yet.',
        'back>=1 finder>=6 map<=0',
      ),
      'The finder can read as often as it likes. The others don’t notice, and neither does the camera.',
    ),
    hands(
      'The archive takes a nap',
      'The camera finds four flashes. In the middle, the archive is switched off for a while. If the camera calls everyone directly, nobody saves the calls that it missed.',
      cluster(
        `through_log = False                  # try True

class Camera(Node):
    def found(self, star):
        if through_log:
            self.send("Log", "add", star)
        else:
            self.send("Finder", "flash", star)
            self.send("Archive", "flash", star)

class Reader(Node):
    def on_flash(self, sender, star):
        self.disk.setdefault("seen", []).append(star)

    def ask(self):                       # “what’s new since…?”
        bookmark = len(self.disk.get("seen", []))
        self.send("Log", "after", bookmark)`,
        'Send the flashes through the log. Set `through_log` to `True`.',
        'through_log = False  ~> through_log = True ',
        'Archive: Mira Vega Algol Rigel',
        `class Log(Node):
    def start(self):
        self.lines = []
    def on_add(self, sender, star):
        self.lines.append(star)
    def on_after(self, sender, bookmark):
        if bookmark < len(self.lines):
            self.send(sender, "flash", self.lines[bookmark])
def again(self):
    if through_log:
        self.after(60, "round")
def round_(self):
    self.ask()
    self.after(60, "round")
def scene():
    Reader.start, Reader.round = again, round_
    machines(Camera, "Camera")
    if through_log:
        machines(Log, "Log")
    machines(Reader, "Finder Archive")
    for i, star in enumerate(["Mira", "Vega", "Algol", "Rigel"]):
        at(i * 60, "Camera", "found", star)
    crash("Archive", at=50)
    restart("Archive", at=170)
    watch("disk.seen lines")
    stop(620)
def end():
    return "Archive: " + " ".join(node("Archive").disk.get("seen", []))`,
      ),
      'The archive slept through two flashes and has them anyway. It simply went on at its bookmark.',
    ),
  ],
  2039: [
    hands(
      'When may a file go?',
      'A week of nights and quiet days. The pale pieces have been deleted, and the outlined one is still being written to. Shorter files can go sooner.',
      sim(
        'closefiles',
        {},
        'Keep *2 days*, with nothing older than *2.5 days* on the disk, and no more than *20 files*.',
        'keep<=2 oldest<=2.5 files<=20',
      ),
      'With one file a week, “two days” was a nice wish. The disk only knows whole files.',
    ),
    hands(
      'Find line 4711',
      'The log is cut into three files, and each is named after its first line. So the right file is quickly found. Now the reading begins, and it helps to know where.',
      python(
        `# name of the file (its first line): how many lines
files = {0: 2000, 2000: 2000, 4000: 1200}

# the index knows every 250th line
index = {name: range(name, name + n, 250)
         for name, n in files.items()}
use_index = False                 # try True

def find(line):
    file = max(name for name in files if name <= line)
    begin = file
    if use_index:
        begin = max(i for i in index[file] if i <= line)
    return file, line - begin + 1

file, steps = find(4711)
print("it's in file", file)
print("lines read to get there:", steps)`,
        'Ask the index where to begin. Set `use_index` to `True`.',
        'use_index = False  ~> use_index = True ',
        'lines read to get there: 212',
      ),
      'The index has five entries for this file. That’s enough to skip most of it.',
    ),
  ],
  2040: [
    hands(
      'Fill the lanes evenly',
      'The bars show how full each lane is, and the colors show which helper reads it. Change the rule, the lanes and the helpers.',
      sim(
        'manylanes',
        {},
        'Read at least *2,800 flashes a second*, with each *star in order*, and *nobody* standing around.',
        'speed>=2800 order>=1 idle<=0',
      ),
      'The mountain was the obvious key, and the wrong one. Andes alone would have needed eight helpers for its single lane.',
    ),
    hands(
      'Which brightness came last?',
      'Mira flickers three times: 3.4, then 3.1, then 3.3. Two finders pass it on to the map, and Bo needs longer than Cy. Look at what the map says at the end.',
      cluster(
        `key = "turn"                          # try "star"

class Camera(Node):
    def found(self, star, bright):
        self.count += 1
        if key == "star":
            lane = len(star) % 2      # always the same one
        else:
            lane = self.count % 2     # one after another
        self.send(["Bo", "Cy"][lane], "flash", star, bright)

class Finder(Node):
    def on_flash(self, sender, star, bright):
        work = 90 if self.name == "Bo" else 10
        self.after(work, "done", star, bright)

    def done(self, star, bright):
        self.send("Map", "now", star, bright)`,
        'Choose the lane by the star. Set `key` to `"star"`.',
        'key = "turn"  ~> key = "star"  ',
        'the map says Mira 3.3',
        `class Map(Node):
    def start(self):
        self.stars = {}
    def on_now(self, sender, star, bright):
        self.stars[star] = bright
def scene():
    Camera.start = lambda self: setattr(self, "count", 0)
    machines(Camera, "Camera")
    machines(Finder, "Bo Cy")
    machines(Map, "Map")
    for i, bright in enumerate([3.4, 3.1, 3.3]):
        at(i * 30, "Camera", "found", "Mira", bright)
    watch("stars")
def end():
    return f"the map says Mira {node('Map').stars['Mira']}"`,
      ),
      'Everyone did their job without a mistake, and the map was still wrong. Order isn’t something you can repair afterward.',
    ),
  ],
  2041: [
    hands(
      'Count what was confirmed and lost',
      'Send some flashes, then let the leader die. Green entries are on all copies that keep up. Try it with the leader alone first.',
      sim(
        'uptodate',
        {},
        '*Copy 3 hardly gets anything*. Confirm at least *four* flashes, let the leader die, and lose *nothing*.',
        'slow>=1 told>=4 falls>=1 lost<=0',
      ),
      'The slow copy was crossed off, and no longer held anyone up. The one that took over had everything.',
    ),
    hands(
      'One copy falls asleep',
      'Five flashes arrive, and copy C stops answering after the first one. If the leader insists on all three, the camera gets no receipts anymore.',
      cluster(
        `wait_for = "all three"             # try "who keeps up"

class Leader(Node):
    def on_flash(self, sender, number):
        self.has[number] = set()
        self.send("B", "line", number)
        self.send("C", "line", number)
        self.after(60, "check", number)

    def on_have_it(self, sender, number):
        self.has[number].add(sender)
        self.look(number)

    def check(self, number):
        for copy in list(self.keeps_up):
            late = copy not in self.has[number]
            if late and wait_for == "who keeps up":
                print(copy, "is too slow, off the list")
                self.keeps_up.remove(copy)
        self.look(number)`,
        'Only wait for those who keep up. Set `wait_for` to `"who keeps up"`.',
        'wait_for = "all three"     ~> wait_for = "who keeps up"  ',
        'confirmed: 5 of 5',
        `class Copy(Node):
    def on_line(self, sender, number):
        self.send(sender, "have_it", number)
class Camera(Node):
    def start(self):
        self.sure = []
    def on_ok(self, sender, number):
        self.sure.append(number)
def begin(self):
    self.keeps_up, self.has, self.done = ["B", "C"], {}, []
def look(self, number):
    if number not in self.done and all(c in self.has[number] for c in self.keeps_up):
        self.done.append(number)
        self.send("Camera", "ok", number)
def scene():
    Leader.start, Leader.look = begin, look
    machines(Camera, "Camera")
    machines(Leader, "A")
    machines(Copy, "B C")
    for i in range(5):
        at(i * 80, "Camera", "send", "A", "flash", i + 1)
    crash("C", at=70)
    watch("keeps_up sure")
def end():
    return f"confirmed: {len(node('Camera').sure)} of 5"`,
      ),
      'Now it’s just A and B. If B fell asleep as well, the log would have to refuse, or “saved” would mean very little.',
    ),
  ],
  2042: [
    hands(
      'The leader who overslept',
      'A leads and freezes for a moment. The others think it’s dead, and B takes over. Then A wakes up, knows nothing about it, and keeps on writing.',
      cluster(
        `check_reign = False                  # try True

class Log(Node):
    def write(self, star):
        self.lines.append(star)
        self.tell("line", star, self.reign)

    def on_line(self, sender, star, reign):
        if check_reign and reign < self.reign:
            print("your time is over,", sender)
            self.send(sender, "new_leader", self.reign)
            return
        self.lines.append(star)

    def take_over(self):
        self.reign += 1
        self.tell("new_leader", self.reign)

    def on_new_leader(self, sender, reign):
        self.reign = max(self.reign, reign)`,
        'Refuse lines from an old reign. Set `check_reign` to `True`.',
        'check_reign = False  ~> check_reign = True ',
        '/C has: Mira Vega$/',
        `def begin(self):
    self.lines, self.reign = [], 1
def scene():
    Log.start = begin
    machines(Log, "A B C")
    in_order()
    at(0, "A", "write", "Mira")
    pause("A", at=40, ms=200)
    at(50, "A", "write", "Naos")
    at(110, "B", "take_over")
    at(150, "B", "write", "Vega")
    watch("lines reign")
def end():
    return "C has: " + " ".join(node("C").lines)`,
      ),
      'A didn’t do anything bad, it had just been asleep. A small number on every message settles who’s in charge.',
    ),
    hands(
      'Where do they part ways?',
      'A is back. Both logs have five lines, so comparing the lengths says that everything’s fine. The numbers next to the stars are the reigns.',
      python(
        `leader = [("Mira", 1), ("Vega", 1), ("Algol", 1),
          ("Spica", 2), ("Hadar", 2)]
mine = [("Mira", 1), ("Vega", 1), ("Algol", 1),
        ("Naos", 1), ("Tania", 1)]

compare_reigns = False              # try True

keep = min(len(mine), len(leader))
if compare_reigns:
    keep = 0
    for a, b in zip(mine, leader):
        if a[1] != b[1]:
            break
        keep += 1

print("cut off:", [star for star, _ in mine[keep:]])
mine = mine[:keep] + leader[keep:]
print("now the same:", mine == leader)`,
        'Go through line by line, and stop where the reigns differ. Set `compare_reigns` to `True`.',
        'compare_reigns = False  ~> compare_reigns = True ',
        'now the same: True',
      ),
      'Naos and Tania are gone from A. The camera never got a receipt for them, so it will send them again, this time to B.',
    ),
  ],
  2043: [
    hands(
      'Send somebody to lunch',
      'Twelve lanes, dealt out to four people. Each time somebody leaves or joins, the lanes have to be shared out again. Try both ways of doing it.',
      sim(
        'teamread',
        {},
        'Change the team so that at most *three* lanes stand still, and nobody has more than *one lane more* than the others.',
        'times>=1 stopped<=3 stopped>=1 gap<=1',
      ),
      'Most lanes had no reason to stop. The gentler way leaves them alone, and the break is hardly noticeable.',
    ),
    hands(
      'Twice, and nobody’s annoyed',
      'A helper crashed after the alert and before moving its bookmark. So flash c-18 comes a second time. The astronomers would rather not be woken twice.',
      js(
        `const arrived = [
  { id: "c-17", star: "Mira" },
  { id: "c-18", star: "Vega" },
  { id: "c-18", star: "Vega" },    // again, after the crash
  { id: "c-19", star: "Algol" },
]
const rememberIds = false          // try true

const done = new Set()             // saved next to the work
let alerts = 0

for (const flash of arrived) {
  if (rememberIds && done.has(flash.id)) {
    console.log(flash.star, "again, skipped")
    continue
  }
  alerts++
  done.add(flash.id)
}
console.log(alerts, "alerts for 3 flashes")`,
        'Remember which ones are done, and skip them. Set `rememberIds` to `true`.',
        'const rememberIds = false ~> const rememberIds = true ',
        '3 alerts for 3 flashes',
      ),
      'The log may deliver something twice, and it’s your job to make that harmless. A number per flash is all you need.',
    ),
  ],
  2044: [
    hands(
      'Ask the log like a table',
      'Here’s the log as a table: each line with its number, the star and its brightness. The query shows all lines. You only want to know how bright each star is *now*.',
      sql(
        `SELECT star, bright
FROM log
WHERE line >= 0
-- try: WHERE line IN
--   (SELECT MAX(line) FROM log GROUP BY star)
ORDER BY star;`,
        'Keep only the newest line of each star: `WHERE line IN (SELECT MAX(line) FROM log GROUP BY star)`.',
        'WHERE line >= 0 ~> WHERE line IN (SELECT MAX(line) FROM log GROUP BY star)',
        '/^(?![^]*Mira \\| 3\\.4)[^]*Algol \\| 2\\.2\\nMira \\| 3\\.3\\nVega/',
        'log(line, star, bright): 0, Mira, 3.4; 1, Vega, 0.0; 2, Mira, 3.1; 3, Algol, 2.1; 4, Mira, 3.3; 5, Algol, 2.2',
      ),
      'That’s compaction in one sentence. The log does the same thing, slowly and in the background.',
    ),
    hands(
      'Mind the gap',
      'A new sky map asks for the table and then for the changes. While its question is on the way, Mira gets brighter. Does the map find out?',
      cluster(
        `remember_line = False                # try True

class Map(Node):
    def start(self):
        self.stars = {}
        self.send("Log", "table_please")

    def on_table(self, sender, stars, line):
        self.stars = dict(stars)
        if remember_line:
            self.send("Log", "after", line)    # from there on
        else:
            self.send("Log", "new_ones")       # from now on

    def on_change(self, sender, star, bright):
        self.stars[star] = bright`,
        'Ask for everything after the line at which the table was made. Set `remember_line` to `True`.',
        'remember_line = False  ~> remember_line = True ',
        'map: Mira 3.1, log: Mira 3.1',
        `class Log(Node):
    def start(self):
        self.lines, self.readers = [("Vega", 0.0), ("Mira", 3.4)], []
    def write(self, star, bright):
        self.lines.append((star, bright))
        for r in self.readers:
            self.send(r, "change", star, bright)
    def on_table_please(self, sender):
        self.send(sender, "table", dict(self.lines), len(self.lines))
    def on_after(self, sender, line):
        self.readers.append(sender)
        for star, bright in self.lines[line:]:
            self.send(sender, "change", star, bright)
    def on_new_ones(self, sender):
        self.readers.append(sender)
def scene():
    machines(Log, "Log")
    machines(Map, "Map")
    at(45, "Log", "write", "Mira", 3.1)
    watch("stars")
def end():
    return f"map: Mira {node('Map').stars['Mira']}, log: Mira {dict(node('Log').lines)['Mira']}"`,
      ),
      'The gap was 40 milliseconds wide, and the map would have been wrong for months. A table without its line number is only half the truth.',
    ),
  ],
  2045: [
    hands(
      'Let one of them die',
      'Plan the log for tonight, then let a machine die. The black marks show what’s needed at the peak, and how much space a disk has.',
      sim(
        'midnightlog',
        {},
        'With a *dead machine*: at least *2,800 flashes a second*, nothing lost, nothing standing still, *7 days* kept, and at most *4 TB* per machine.',
        'dead>=1 speed>=2800 lost<=0 stands<=0 keep>=7 gb<=4000',
      ),
      'Speed took fourteen lanes. Safety took three copies. And the seven days took the two extra machines, which is worth knowing before you order them.',
    ),
    hands(
      'The receipt gets lost',
      'The camera sends Mira, and the log saves it. Then the receipt disappears on the way back. What does a careful camera do? It sends Mira again.',
      cluster(
        `use_numbers = False                  # try True

class Camera(Node):
    def push(self, number, star):
        if number not in self.receipts:
            self.send("Log", "flash", number, star)
            self.after(80, "push", number, star)

    def on_ok(self, sender, number):
        self.receipts.append(number)

class Log(Node):
    def on_flash(self, sender, number, star):
        if use_numbers and number in self.numbers:
            print("have that one already")
        else:
            self.numbers.append(number)
            self.lines.append(star)
        self.send(sender, "ok", number)`,
        'Let the log look at the numbers. Set `use_numbers` to `True`.',
        'use_numbers = False  ~> use_numbers = True ',
        '/log: Mira Vega$/',
        `def scene():
    Camera.start = lambda self: setattr(self, "receipts", [])
    Log.start = lambda self: (setattr(self, "numbers", []), setattr(self, "lines", []))
    machines(Camera, "Camera")
    machines(Log, "Log")
    lose("ok Log>Camera", times=1)
    at(0, "Camera", "push", 1, "Mira")
    at(30, "Camera", "push", 2, "Vega")
    watch("lines")
def end():
    return "log: " + " ".join(node("Log").lines)`,
      ),
      'The camera may send as often as it wants, and the log saves it once. It even confirms the second time, because the camera is still waiting.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
