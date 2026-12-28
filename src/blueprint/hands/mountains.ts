import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2078: [
    hands(
      'Cut the kingdom',
      'The dark bars show how much each part is written to. Tap a gap to cut there. The color is the server, and if you tap a range, it moves to the next one.',
      sim(
        'kingdoms',
        {},
        'No range is larger than *512 MB*, and no server does more than *35 percent* of the work, with at most *5 ranges*.',
        'largest<=512 worst<=35 ranges<=5',
      ),
      'Mira got a very small kingdom, and it’s the busiest of all. Size alone would never have told you that.',
    ),
    hands(
      'The range cuts itself',
      'Stars are added one by one. If a range has more entries than allowed, it’s cut in the middle. The limit here is tiny, so that you can watch.',
      python(
        `stars = "Mira Vega Rigel Algol Deneb Spica Izar Naos \\
Mizar Hadar Sirius Mimosa Capella Merak".split()

limit = 100                       # try 4
ranges = [[]]                     # each one is sorted

for star in stars:
    # the last range that begins before this star
    i = max([k for k, r in enumerate(ranges)
             if r and r[0] <= star], default=0)
    ranges[i].append(star)
    ranges[i].sort()
    if len(ranges[i]) > limit:
        half = len(ranges[i]) // 2
        ranges.insert(i + 1, ranges[i][half:])
        ranges[i] = ranges[i][:half]

for r in ranges:
    print(f"{r[0]:8} {'#' * len(r)}  {' '.join(r)}")
print(len(ranges), "ranges")`,
        'Allow at most four entries per range. Set `limit` to `4`.',
        'limit = 100                       # try 4 ~> limit = 4',
        '/^[2-9] ranges/',
      ),
      'Nobody planned where to cut. Where there are many stars, there are many ranges, all by itself.',
    ),
  ],
  2079: [
    hands(
      'Follow the darkness',
      'Only where it’s night does somebody write. The bars show how long a write takes at each hour of the day, and their color shows who leads. Move the leader, or let it travel.',
      sim(
        'leaderhome',
        {},
        'A write takes at most *140 ms* on average over the whole day, and the leader moves at most *3 times*.',
        'mean<=140 moves<=3',
      ),
      'The best fixed place needs 173 ms. The traveling leader is quicker by a fifth, and nobody had to touch the data.',
    ),
    hands(
      'Home, or the other end of the world?',
      'Pilar saves something in the Andes. The leader waits for two of its four copies. The delays are the real ones between the mountains, in one direction.',
      cluster(
        `leader = "Palma"                     # try "Andes"

class Site(Node):
    def save(self, note):
        self.began = now()
        self.send(leader, "write", note, self.name)

    def on_write(self, sender, note, who):
        self.have, self.who = 1, who
        self.tell("copy", note)

    def on_copy(self, sender, note):
        self.send(sender, "got_it")

    def on_got_it(self, sender):
        self.have += 1
        if self.have == 3:             # 3 of 5
            self.send(self.who, "saved")

    def on_saved(self, sender):
        result.append(now() - self.began)`,
        'Let the leader of this row live in the Andes. Set `leader` to `"Andes"`.',
        'leader = "Palma"                     # try "Andes" ~> leader = "Andes"',
        'Pilar waited 86 ms',
        `result = []
half = {"Andes Palma": 43, "Andes Cape": 42, "Andes Hilo": 53, "Andes Alice": 67.5, "Cape Palma": 39.5, "Cape Alice": 53, "Cape Hilo": 93, "Hilo Palma": 65, "Hilo Alice": 45, "Palma Alice": 86}
def scene():
    result.clear()
    machines(Site, "Andes Cape Hilo Palma Alice")
    delay(0)
    for pair, ms in half.items():
        a, b = pair.split()
        delay(ms, way=f"{a}>{b}")
        delay(ms, way=f"{b}>{a}")
    at(0, "Andes", "save", "Mira tonight")
    stop(600)
def end():
    return f"Pilar waited {result[0]:.0f} ms"`,
      ),
      'One trip less, and the same safety. Three mountains out of five still know about it before Pilar sees “saved”.',
    ),
  ],
  2080: [
    hands(
      'Admit it, and wait',
      'Two writes, one after the other. Each blue bar is what a clock says: “somewhere in here.” The yellow dot is the stamp. A red line means the wrong order.',
      sim(
        'honestclock',
        {},
        'The clocks are at least *8 ms* apart, and still the stamps are *certainly* in the right order. Wait at most *10 ms*.',
        'drift>=8 right>=1 honest>=1 wait>=1 wait<=10',
      ),
      'If the clocks admit less than they’re off, the wait doesn’t help. Honesty comes first.',
    ),
    hands(
      'Release, call, book',
      'Pilar releases the telescope in the Andes. Then Leilani books it in Hilo, whose clock is 8 ms behind. In the end, the changes are sorted by their stamps.',
      cluster(
        `wait_for_certainty = False          # try True
UNSURE = 4                          # each clock: ± 4 ms

class Site(Node):
    def write(self, what):
        self.what = what
        self.stamp = self.clock() + UNSURE   # the latest
        self.finish()

    def finish(self):
        surely = self.clock() - UNSURE       # the earliest
        if wait_for_certainty and surely <= self.stamp:
            self.after(1, "finish")
            return
        history.append((self.stamp, self.what))
        if self.name == "Andes":
            self.send("Hilo", "call")        # it's free now

    def on_call(self, sender):
        self.write("Leilani books")`,
        'Only report when the stamp is certainly in the past. Set `wait_for_certainty` to `True`.',
        'wait_for_certainty = False          # try True ~> wait_for_certainty = True',
        'history: Pilar releases, Leilani books',
        `history = []
def scene():
    history.clear()
    machines(Site, "Andes Hilo")
    delay(1)
    skew("Andes", 4)
    skew("Hilo", -4)
    at(100, "Andes", "write", "Pilar releases")
    stop(300)
def end():
    return "history: " + ", ".join(w for s, w in sorted(history))`,
      ),
      'The wait took nine milliseconds. Without it, the history of this telescope would begin with a booking that nobody could have made.',
    ),
  ],
  2081: [
    hands(
      'Three clocks, one conversation',
      'Each button adds an answer to the note right before it. The Andes are 40 ms ahead, and Hilo is 30 ms behind. Let all three answer a few times.',
      sim(
        'hybrid',
        {},
        'At least *6 notes*, from all *three* places, each with a larger stamp than the one before, and none more than *40 ms* ahead of the true time.',
        'notes>=6 writers>=3 back<=0 ahead<=40',
      ),
      'The counter only does something when the clock can’t help. Most of the time, it stays at zero.',
    ),
    hands(
      'What a counter alone can’t say',
      'Four notes, each with a counter and a hybrid stamp. Elin asks: “What did we know at 22:10?” Only one of the two can answer.',
      python(
        `# (text, counter, (minute, small counter))
notes = [
    ("Mira flashes",        1, (4, 0)),
    ("Second picture",      2, (4, 1)),
    ("It's really there",   3, (9, 0)),
    ("Paper is finished",   4, (55, 0)),
]
use = "counter"                  # try "hybrid"
asked_minute = 10

known = []
for text, counter, (minute, small) in notes:
    before = counter if use == "counter" else minute
    if before <= asked_minute:
        known.append(text)

print("known at 22:10:")
for text in known:
    print(" -", text)
if "Paper is finished" in known:
    print("(but that was at 22:55!)")`,
        'Use the time inside the hybrid stamp. Set `use` to `"hybrid"`.',
        'use = "counter"                  # try "hybrid" ~> use = "hybrid"',
        "/^(?![^]*22:55)[^]*It's really there/",
      ),
      'Four is smaller than ten, but four what? A plain counter has no idea about minutes.',
    ),
  ],
  2082: [
    hands(
      'How old may it be?',
      'You’re sitting in Hilo and ask about Mira. The yellow box is the answer you get. Go back in time a little, and look at who answers.',
      sim(
        'pastread',
        {},
        'From any mountain but Palma: an answer within *5 ms*, at most *5 seconds* old. And keep a *whole day* of history, with at most *10 percent* more space.',
        'ms<=5 age<=5 keep>=24 space<=10 home<=0',
      ),
      'Three seconds of patience made it a hundred times quicker. Now go back a whole day. The answer is still there.',
    ),
    hands(
      'All five at the same moment',
      'Kai and Thabo swap a night while Elin is counting. Each value has its history, with the second in which it was written. Read everything as of one moment.',
      python(
        `history = {                      # (second, value)
    "andes": [(0, 7)],
    "cape":  [(0, 5), (12, 4)],  # one night moves ...
    "alice": [(0, 6), (12, 7)],  # ... from Cape to Alice
}
as_of = None                     # try 10

def read(site, moment):
    past = [v for t, v in history[site] if t <= moment]
    return past[-1]

now, total = 9, 0
for site in history:             # each question takes 2 s
    moment = as_of if as_of is not None else now
    value = read(site, moment)
    total += value
    print(f"{site:6} as of {moment:2} s: {value}")
    now += 2
print("nights in all:", total, "(there are 18)")`,
        'Read all three as of second 10. Set `as_of` to `10`.',
        'as_of = None                     # try 10 ~> as_of = 10',
        'nights in all: 18 ',
      ),
      'Without a fixed moment, Elin saw one night twice: still at the Cape, and already in Alice. Nobody did anything wrong.',
    ),
  ],
  2083: [
    hands(
      'Crash it at the worst moment',
      'Pilar and Kai swap their stars. Go step by step, let the program crash whenever you like, and let Elin read both rows. Try it without the record first.',
      sim(
        'tworealms',
        {},
        'With the record: crash once so that *both* are swapped in the end, and once so that *none* is. Never only one.',
        'safe>=1 kept>=1 undone>=1 mixed<=0',
      ),
      'There’s exactly one step that decides it: the record. Before it, nothing has happened. After it, everything has.',
    ),
    hands(
      'Half a swap',
      'The same thing with real messages. The program writes to two mountains and crashes in between. Then Elin reads both of them.',
      cluster(
        `use_drafts = False                   # try True

class Program(Node):
    def swap(self):
        kind = "draft" if use_drafts else "new"
        self.send("Andes", "write", kind)
        self.after(50, "send", "Hilo", "write", kind)
        if use_drafts:
            self.after(100, "send", "Andes", "decide", "done")

class Range(Node):
    def on_write(self, sender, kind):
        self.row = kind

    def on_decide(self, sender, how):
        self.record = how

    def on_read(self, sender, record):
        seen = self.row
        if seen == "draft":            # does it count?
            seen = "new" if record == "done" else "old"
        self.send(sender, "answer", seen)`,
        'Write drafts first, and decide afterward. Set `use_drafts` to `True`.',
        'use_drafts = False                   # try True ~> use_drafts = True',
        'Elin sees: old old',
        `class Reader(Node):
    def look(self):
        record = node("Andes").record      # one more question, in real life
        for r in ["Andes", "Hilo"]:
            self.send(r, "read", record)
    def on_answer(self, sender, what):
        self.seen[sender.name if hasattr(sender, "name") else sender] = what
def scene():
    Range.start = lambda self: (setattr(self, "row", "old"), setattr(self, "record", "open"))
    Reader.start = lambda self: setattr(self, "seen", {})
    machines(Program, "Program")
    machines(Range, "Andes Hilo")
    machines(Reader, "Elin")
    at(0, "Program", "swap")
    crash("Program", at=30)
    at(200, "Elin", "look")
    watch("row record")
    stop(500)
def end():
    s = node("Elin").seen
    return f"Elin sees: {s.get('Andes')} {s.get('Hilo')}"`,
      ),
      'The Andes had already written something. But a draft without a decision counts for nothing, and so the world is as it was before.',
    ),
  ],
  2084: [
    hands(
      'A year of waiting',
      'The bars show how many hours all visitors together wait in one year. Choose separately for looking something up and for booking.',
      sim(
        'sunnydays',
        {},
        'With at least *6 questions* per page: at most *1,000 hours* of waiting on sunny days, and *no* telescope is booked twice.',
        'sunny<=1000 wrong<=0 trips>=6',
      ),
      'You didn’t find one setting for the whole system. You found two, and each one fits its question.',
    ),
    hands(
      'The line is cut. What now?',
      'Hilo has a copy, but it can’t reach the others. A visitor asks for the star map. Should Hilo answer or refuse?',
      cluster(
        `rather = "right"                     # try "quick"

class Copy(Node):
    def on_question(self, sender, what):
        self.visitor = sender
        if rather == "quick":
            self.send(sender, "answer", self.map, "maybe old")
        else:
            self.votes = 1
            self.tell("newest")       # ask the others
            self.after(200, "give_up")

    def on_here(self, sender, map):
        self.votes += 1
        if self.votes == 2:
            self.send(self.visitor, "answer", map, "certain")

    def give_up(self):
        if self.votes < 2:
            self.send(self.visitor, "sorry")`,
        'For a star map, an old answer is better than none. Set `rather` to `"quick"`.',
        'rather = "right"                     # try "quick" ~> rather = "quick"',
        'Visitor has: map 7 (maybe old)',
        `class Visitor(Node):
    def on_answer(self, sender, map, how):
        self.has = f"map {map} ({how})"
    def on_sorry(self, sender):
        self.has = "nothing"
def on_newest(self, sender):
    self.send(sender, "here", self.map)
def scene():
    Copy.on_newest = on_newest
    Copy.start = lambda self: setattr(self, "map", 7 if self.name == "Hilo" else 8)
    Visitor.start = lambda self: setattr(self, "has", "nothing yet")
    machines(Copy, "Palma Alice Hilo")
    machines(Visitor, "Visitor")
    split("Hilo Visitor", at=0)
    at(10, "Visitor", "send", "Hilo", "question", "map")
    watch("map has")
    stop(500)
def end():
    return f"Visitor has: {node('Visitor').has}"`,
      ),
      'For a booking, you’d want the other setting. “Sorry” is annoying, but two people at one telescope is worse.',
    ),
  ],
  2085: [
    hands(
      'Five tables, four ways to live',
      'For each table, decide how its rows are spread over the five mountains. What’s crossed out doesn’t fit what the table needs.',
      sim('fivetables', {}, 'Find a home for all *five* tables.', 'fits>=5'),
      'Look at the budget: two answers were right there. In an interview, say both, and then say which one you’d take and why.',
    ),
    hands(
      'Let the rows say where they live',
      'Here’s the calculation behind it. Each write comes from a mountain, and each row has a leader. The program works out how long a write takes on average.',
      js(
        `const ms = {                       // there and back
  "Andes Palma": 86, "Hilo Palma": 130, "Cape Palma": 79,
}
const quorum = { Andes: 86, Hilo: 106, Cape: 84, Palma: 86 }
const writes = [
  { from: "Andes", star: "Mira" },
  { from: "Hilo", star: "Vega" },
  { from: "Cape", star: "Algol" },
  { from: "Hilo", star: "Izar" },
]
const liveAtHome = false           // try true

let sum = 0
for (const row of writes) {
  const leader = liveAtHome ? row.from : "Palma"
  const trip = ms[row.from + " " + leader] ?? 0
  sum += trip + quorum[leader]
  console.log(row.star, trip + quorum[leader], "ms")
}
console.log("on average", sum / writes.length, "ms")`,
        'Put the leader of each row where its writes come from. Set `liveAtHome` to `true`.',
        'const liveAtHome = false           // try true ~> const liveAtHome = true',
        'on average 95.5 ms',
      ),
      'Half the time, and all it took was one more column. If you remember only one thing from this unit, take this one.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
