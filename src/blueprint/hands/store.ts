import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2030: [
    hands(
      'Build the key so that it answers you',
      'The store can only do one extra thing: give you all keys that begin the same way. Kai wants everything from Andes on December 28. Look at how many keys have to be read.',
      js(
        `const store = {}
let read = 0

function key(site, day, number) {
  return number + "/" + site + "/" + day
  // try: site + "/" + day + "/" + number
}
function startingWith(text) {
  const found = Object.keys(store).sort()
    .filter(k => k.startsWith(text))
  read += found.length
  return found
}
for (const site of ["andes", "cape", "hilo"])
  for (const day of ["12-27", "12-28"])
    for (const n of [1, 2, 3]) store[key(site, day, n)] = "picture"

let wanted = startingWith("andes/12-28")
if (!wanted.length)               // no luck: read everything
  wanted = startingWith("").filter(k => k.endsWith("andes/12-28"))
console.log(wanted.length, "found,", read, "keys read")`,
        'Put the site first, then the day, then the number.',
        'return number + "/" + site + "/" + day ~> return site + "/" + day + "/" + number',
        '3 found, 3 keys read',
      ),
      'With eighteen keys, it doesn’t matter. With forty billion, it’s the difference between a millisecond and a day.',
    ),
    hands(
      'Two add one at the same moment',
      'Both programs read the counter, add one, and write it back. The store doesn’t know what they’re up to. Look at the number at the end.',
      cluster(
        `only_if_unchanged = False            # try True

class Program(Node):
    def add_one(self):
        self.send("Store", "read")

    def on_value(self, sender, value, version):
        self.send("Store", "write", value + 1, version)

    def on_refused(self, sender):
        print("again!")
        self.add_one()

class Store(Node):
    def on_write(self, sender, value, version):
        if only_if_unchanged and version != self.version:
            self.send(sender, "refused")
        else:
            self.value = value
            self.version += 1`,
        'Let the store refuse a write if the value has changed since. Set `only_if_unchanged` to `True`.',
        'only_if_unchanged = False  ~> only_if_unchanged = True ',
        'the counter says 2',
        `def on_read(self, sender):
    self.send(sender, "value", self.value, self.version)
def scene():
    Store.start = lambda self: (setattr(self, "value", 0), setattr(self, "version", 0))
    Store.on_read = on_read
    machines(Program, "Ana Ben")
    machines(Store, "Store")
    at(0, "Ana", "add_one")
    at(8, "Ben", "add_one")
    watch("value")
def end():
    return f"the counter says {node('Store').value}"`,
      ),
      'The second one loses a little time, and nothing else. That’s a good deal, as long as they rarely meet.',
    ),
  ],
  2031: [
    hands(
      'Pull the plug',
      'Write a few stars, some of them twice. The labels are the index in memory. Then cut the power in the middle of a line and start again.',
      sim(
        'tailwrite',
        {},
        'Have at least *two* lines that are out of date, pull the plug, and get all stars *back*.',
        'old>=2 back>=1 alive>=1',
      ),
      'Whatever stood in the file was never in danger. That’s because nobody ever goes back and changes something.',
    ),
    hands(
      'Is the last line whole?',
      'After a power cut, the last line may be half there. A half line can look quite harmless, for example 1 in place of 14. So each line carries a checksum.',
      python(
        `from binascii import crc32

check = False                     # try True

def line(star, count):
    text = f"{star} {count}"
    return f"{crc32(text.encode()) % 1000} {text}"

file = "\\n".join([line("Mira", 7), line("Vega", 3),
                  line("Mira", 14)])
file = file[:-1]                  # power cut: the 4 is missing

stars = {}
for one in file.split("\\n"):
    number, text = one.split(" ", 1)
    if check and int(number) != crc32(text.encode()) % 1000:
        print("torn line, thrown away:", text)
        continue
    star, count = text.split(" ")
    stars[star] = int(count)
print(stars)`,
        'Compare the checksum of every line before you believe it. Set `check` to `True`.',
        'check = False  ~> check = True ',
        "{'Mira': 7, 'Vega': 3}",
      ),
      'The 14 was never confirmed, so it’s fine to lose it. A wrong 1 that nobody notices would have been much worse.',
    ),
  ],
  2032: [
    hands(
      'A stack of sorted files',
      'Write stars until the memory is full. It then becomes a file, and the bars show from which star to which it reaches. Look up a star and count the files that are opened.',
      sim(
        'flushstack',
        {},
        'Make at least *four* files, and find a star for which *all of them* have to be opened.',
        'files>=4 looked>=4 found>=1',
      ),
      'The oldest star is the slowest one. And one that isn’t there at all is just as slow, which is what the next lesson is about.',
    ),
    hands(
      'Find it with a tiny index',
      'The file is sorted, so the index only remembers every fourth line. The program looks up where to begin and reads on from there. Compare the size of the index with the lines it reads.',
      python(
        `names = "Algol Altair Castor Deneb Electra Hadar Izar Mira" \\
        " Naos Pollux Regulus Rigel Sirius Spica Vega Zosma"
file = sorted(names.split())
step = 1                       # try 4

index = [(file[i], i) for i in range(0, len(file), step)]

def find(star):
    start = 0
    for name, line in index:   # the last one that isn't later
        if name <= star:
            start = line
    read = 0
    for name in file[start:start + step]:
        read += 1
        if name == star:
            return read
    return "not there"

print("index:", len(index), "entries")
print("Mira after", find("Mira"), "lines")`,
        'Remember only every *fourth* line. Set `step` to `4`.',
        'step = 1  ~> step = 4  ',
        'index: 4 entries\nMira after 4 lines',
      ),
      'A disk always hands you at least 4 KB, no matter how little you need. So reading a few lines more costs nothing.',
    ),
  ],
  2033: [
    hands(
      'Ten stars in a field of bits',
      'Ten stars have left their marks. The outlined bits belong to the star you ask for. If one of them is empty, the star isn’t there.',
      sim(
        'maybehere',
        {},
        'Get the share of files that are opened for nothing to *1 percent* or below, with at most *10 bits* per star.',
        'wrong<=1 bits<=10',
      ),
      'More marks aren’t always better. With too many, each star fills half the field, and then everything looks familiar.',
    ),
    hands(
      'Write your own filter',
      'This is a complete Bloom filter. It learns 1,000 stars and is then asked about 1,000 others. Count how often it says yes by mistake.',
      python(
        `from hashlib import sha256

bits_per_star, marks = 4, 3            # try 10, 7
stars = [f"star {i}" for i in range(1000)]
others = [f"comet {i}" for i in range(1000)]

field = [False] * (bits_per_star * len(stars))

def places(name):
    code = sha256(name.encode()).digest()
    return [int.from_bytes(code[i * 4:i * 4 + 4], "big")
            % len(field) for i in range(marks)]

for star in stars:
    for p in places(star):
        field[p] = True

def maybe(name):
    return all(field[p] for p in places(name))

print("forgotten:", sum(not maybe(s) for s in stars))
print("wrong yes:", sum(maybe(o) for o in others), "of 1000")`,
        'Give it *10* bits per star and *7* marks.',
        'marks = 4, 3    ~> marks = 10, 7  ',
        '/forgotten: 0\\nwrong yes: \\d of 1000/',
      ),
      'It has never forgotten a star, and it never will. And the whole field for a thousand stars has 1,250 bytes.',
    ),
  ],
  2034: [
    hands(
      'Tidy up without a traffic jam',
      'From 20:00 to 06:00, new files pour in. Merging them takes work away from the disk. Find a way to stay tidy without choking the night.',
      sim(
        'nightmerge',
        {},
        'A read never opens more than *22 files*, the disk is at most *50 percent* busy at night, and 1 TB needs no more than *1.2 TB* of space.',
        'worst<=22 stall<=0 busy<=50 room<=1.2',
      ),
      'Resting all night looked considerate. In truth, it only moved the work to the morning, and made it larger.',
    ),
    hands(
      'The star that came back',
      'Algol is deleted while copy C is away. Then the tombstones are cleaned up, and C returns. The copies compare their lists and give each other what’s missing.',
      cluster(
        `keep_graves_for = 200              # ms, try 900

class Copy(Node):
    def start(self):
        self.disk.setdefault("stars", ["Algol", "Mira"])
        self.disk.setdefault("graves", [])
        self.after(300, "compare")

    def on_delete(self, sender, star):
        self.disk["stars"].remove(star)
        self.disk["graves"].append(star)
        self.after(keep_graves_for, "clean", star)

    def clean(self, star):
        self.disk["graves"].remove(star)

    def on_mine(self, sender, stars, graves):
        mine = set(self.disk["stars"]) | set(stars)
        gone = set(graves) | set(self.disk["graves"])
        self.disk["stars"] = sorted(mine - gone)`,
        'C is away for 500 ms. Let the tombstones stay longer: set `keep_graves_for` to `900`.',
        'keep_graves_for = 200  ~> keep_graves_for = 900  ',
        "A: ['Mira'], B: ['Mira'], C: ['Mira']",
        `def compare(self):
    self.tell("mine", self.disk["stars"], self.disk["graves"])
    self.after(300, "compare")
def erase(self, star):
    self.on_delete(self, star)
    self.tell("delete", star)
def scene():
    Copy.compare, Copy.erase = compare, erase
    machines(Copy, "A B C")
    crash("C", at=20)
    at(50, "A", "erase", "Algol")
    restart("C", at=520)
    watch("disk.stars disk.graves")
    stop(900)
def end():
    return ", ".join(f"{n.name}: {n.disk['stars']}" for n in nodes)`,
      ),
      'The rule is simple, and it’s in the manual of every such store: no copy may be away for longer than a tombstone lives.',
    ),
  ],
  2035: [
    hands(
      'Make room for a server',
      'Each color on the ring belongs to one server. The bars show how many stars each of them holds. Add servers, and then give each one more places.',
      sim(
        'starhome',
        {},
        'Have at least *six* servers, none with more than *1.3 times* its fair share. The last one you added may move at most *25 percent*.',
        'n>=6 spread<=1.3 moved<=25 moved>=1',
      ),
      'When you have six servers, a new one should get a sixth, and it does. No star moved from one old server to another.',
    ),
    hands(
      'Three homes in three racks',
      'The program walks around the ring and picks the homes of a star. Two of the servers hang on the same power strip. Look at what happens if rack 1 goes dark.',
      python(
        `rack = {"A": 1, "B": 1, "C": 2, "D": 3, "E": 2}
ring = ["A", "B", "C", "D", "E"]       # clockwise
stars = {"Mira": 0, "Vega": 1, "Algol": 4}   # starts at

different_racks = False                # try True

def homes(start):
    found = []
    for i in range(len(ring)):
        s = ring[(start + i) % len(ring)]
        if different_racks and rack[s] in [rack[f] for f in found]:
            continue
        found.append(s)
        if len(found) == 3:
            return found

dark = 1
for star, start in stars.items():
    left = [s for s in homes(start) if rack[s] != dark]
    print(star, homes(start), "->", len(left), "left")`,
        'Skip a server if its rack is already in the list. Set `different_racks` to `True`.',
        'different_racks = False  ~> different_racks = True ',
        '/^(?![^]*-> [01] left)[^]*Algol/',
      ),
      'Two copies are left for every star, so reading and writing go on. With one left, the store would have to stop.',
    ),
  ],
  2036: [
    hands(
      'One of the three has a bad day',
      'The curve shows how long a thousand reads took. At first, only one copy is asked. Then copy 3 becomes slow, as it does in the evening when it’s tidying up.',
      sim(
        'threeanswers',
        {},
        '*Copy 3 has a bad day*, and still: reads are *fresh*, one copy may even be gone, and 99 of 100 reads take at most *130 ms*.',
        'slow>=1 fresh>=1 alone>=2 p99<=130 w99<=130',
      ),
      'Two of three, and always ask all of them. That’s what most of these stores are set to, and now you know why.',
    ),
    hands(
      'Read what you’ve just written',
      'One second after the write, somebody asks. The message to copy C is still on its way. This evening is played 200 times, each time with different delays.',
      cluster(
        `W, R = 1, 1                       # try 2, 2

class Copy(Node):
    def start(self):
        self.value, self.version = "3.4", 1

    def on_write(self, sender, value, version):
        self.value, self.version = value, version
        self.send(sender, "written")

    def on_read(self, sender):
        self.send(sender, "answer", self.version, self.value)

class Client(Node):
    def start(self):
        self.written, self.answers = 0, []

    def on_written(self, sender):
        self.written += 1
        if self.written == W:          # now it counts as saved
            for copy in "ABC":
                self.send(copy, "read")`,
        'Let two copies confirm each write, and wait for two answers. Set `W, R` to `2, 2`.',
        'W, R = 1, 1  ~> W, R = 2, 2  ',
        '/read 3\\.1\\D+200/',
        `def on_answer(self, sender, version, value):
    self.answers.append((version, value))
def scene():
    Client.on_answer = on_answer
    machines(Client, "Kai")
    Kai = machines(Copy, "A B C")
    delay(5, 80)
    for name in "ABC":
        at(0, "Kai", "send", name, "write", "3.1", 2)
    runs(200, good="read 3.1")
def end():
    first = node("Kai").answers[:R]
    return "read " + max(first)[1] if first else "no answer"`,
      ),
      'With one and one, it goes wrong now and then, and never while you’re testing. With two and two, it can’t go wrong at all.',
    ),
  ],
  2037: [
    hands(
      'Switch it on, piece by piece',
      'Here’s the store without any of its parts. Turn them on, and watch what each one does to writing, reading and losing.',
      sim(
        'ownstore',
        {},
        '*Nothing* is lost, neither with a broken disk nor in a power cut. A read takes at most *0.2 ms*, and 1 TB needs at most *4 TB* of disks.',
        'lost<=0 all<=0 read<=0.2 disks<=4',
      ),
      'A write now takes almost 2 ms, up from 0.05. That’s the price of the word “saved”, and it’s a fair one.',
    ),
    hands(
      'Crash it and read it back',
      'The complete store on one server: a log on the disk, a table in memory. The server crashes after three writes. What does it still know when it comes back?',
      cluster(
        `use_log = False                      # try True

class Store(Node):
    def start(self):
        self.memory = {}
        for star, value in self.disk.get("log", []):
            self.memory[star] = value      # read it again

    def on_put(self, sender, star, value):
        if use_log:
            log = self.disk.setdefault("log", [])
            log.append((star, value))      # first the disk
        self.memory[star] = value          # then the memory
        self.send(sender, "saved", star)

    def on_get(self, sender, star):
        self.send(sender, "answer", star, self.memory.get(star))`,
        'Write to the log before you say “saved”. Set `use_log` to `True`.',
        'use_log = False  ~> use_log = True ',
        'Mira is 3.1, Vega is 0.0',
        `answers = {}
class Finder(Node):
    def on_saved(self, sender, star):
        pass
    def on_answer(self, sender, star, value):
        answers[star] = value
def scene():
    answers.clear()
    machines(Finder, "Finder")
    machines(Store, "Store")
    for i, (star, value) in enumerate([("Mira", 3.4), ("Vega", 0.0), ("Mira", 3.1)]):
        at(i * 50, "Finder", "send", "Store", "put", star, value)
    crash("Store", at=200)
    restart("Store", at=260)
    at(300, "Finder", "send", "Store", "get", "Mira")
    at(310, "Finder", "send", "Store", "get", "Vega")
    watch("memory")
def end():
    return ", ".join(f"{s} is {v}" for s, v in sorted(answers.items()))`,
      ),
      'It told the finder “saved” three times. With the log, that was the truth. This order, first the disk and then the word, is the whole secret.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
