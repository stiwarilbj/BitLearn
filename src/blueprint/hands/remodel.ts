import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  2110: [
    hands(
      'Ten servers, one after the other',
      'Replace one server at a time. After each step, all of them send each other messages. Find the way on which not a single one gets lost.',
      sim(
        'twoversions',
        {},
        'All *10 servers* are new, the new ones send the *new format*, and *no* message was misunderstood on the way.',
        'fresh>=10 format>=1 broken<=0',
      ),
      'Two steps in place of one. Now start over, and switch the format on after the fifth server.',
    ),
    hands(
      'When may the format change?',
      'Three servers send each other the brightness of stars. They’re replaced at 300, 600, and 900 ms. The switch for the new format is at the top.',
      cluster(
        `switch_at = 400                      # try 1000

class Server(Node):
    def start(self):
        self.version = self.disk.get("version", 1)
        self.after(50, "report")

    def report(self):
        if self.version == 2 and now() >= switch_at:
            self.tell("star", {"star": "Mira", "mag": 9.1})
        else:
            self.tell("star", "Mira;9.1")
        self.after(100, "report")

    def on_star(self, sender, text):
        if isinstance(text, str):
            count["fine"] += 1       # both know this one
        elif self.version == 2:
            count["fine"] += 1       # only version 2 does
        else:
            count["lost"] += 1`,
        'Wait until everybody has version 2. Set `switch_at` to `1000`.',
        'switch_at = 400                      # try 1000 ~> switch_at = 1000',
        '/^lost: 0$/',
        `count = {"fine": 0, "lost": 0}
def upgrade(self):
    self.disk["version"] = self.version = 2
    print("version 2")
def scene():
    Server.upgrade = upgrade
    count["fine"] = count["lost"] = 0
    machines(Server, "A B C")
    delay(10)
    for i, name in enumerate("ABC"):
        at(300 * (i + 1), name, "upgrade")
    watch("version")
    stop(1500)
def end():
    return f"lost: {count['lost']}"`,
      ),
      'At 400 ms, one server could already do it, and it was right to be proud. It just should have waited for the other two.',
    ),
  ],
  2111: [
    hands(
      'Which number does the sky get?',
      'The color is taken out, and the sky is added. On the left, the new program reads an old message. On the right, the old program reads a new one.',
      sim(
        'fieldnumbers',
        {},
        'The sky is in, and *nobody* misunderstands anything, in both directions.',
        'wrong<=0',
      ),
      'Now try number 3 again, and read both columns. Not a single error message, and two wrong stars.',
    ),
    hands(
      'Pass on what you don’t know',
      'An old program changes the brightness of a star and saves it again. It’s never heard of “sky”. What happens to that field?',
      js(
        `const keepUnknown = false          // try true
const saved = '{"star":"Mira","mag":6.2,"sky":"clear"}'

function oldProgram(text) {
  const { star, mag, ...rest } = JSON.parse(text)
  // it only knows star and mag
  const changed = { star, mag: mag + 2.9 }
  return JSON.stringify(keepUnknown
    ? { ...changed, ...rest }
    : changed)
}

const after = JSON.parse(oldProgram(saved))
console.log("after the old program:", after)
console.log("sky:", after.sky ?? "gone, and nobody noticed")`,
        'Let the old program pass on the rest unchanged. Set `keepUnknown` to `true`.',
        'const keepUnknown = false          // try true ~> const keepUnknown = true',
        '/^sky: clear$/',
      ),
      'Skipping was only half of the rule. Whoever reads something and writes it back has to carry along what they don’t understand.',
    ),
  ],
  2112: [
    hands(
      'In what order?',
      'Here are the five steps, shuffled. Tap them in the order in which you’d do them, and look at what goes wrong. Tap once more to take one out.',
      sim(
        'movinghouse',
        {},
        'All *5 steps* are done. No row is missing, none is different, and nobody ever read anything old.',
        'done>=1 missing<=0 odd<=0 stale<=0',
      ),
      'There’s exactly one good order out of 120. You can remember it, or you can ask each time: “What would a visitor see now?”',
    ),
    hands(
      'Don’t overwrite what’s newer',
      'New changes already go to both stores. At the same time, the copy brings over the old rows. Mira is changed while the copy is on its way.',
      python(
        `old = {"Mira": (6.2, 1), "Vega": (0.0, 1), "Izar": (2.4, 1)}
new = {}                         # star: (value, version)
careful = False                  # try True

def write(star, value):          # goes to both
    version = old[star][1] + 1
    old[star] = new[star] = (value, version)

def bring(star, row):            # from the copy
    if careful and star in new and new[star][1] >= row[1]:
        print("skip", star, "- there's something newer")
        return
    new[star] = row

photo = dict(old)                # the copy begins
write("Mira", 9.1)               # meanwhile, a change
for star, row in photo.items():
    bring(star, row)

for star in old:
    same = "same" if old[star] == new[star] else "DIFFERENT"
    print(star, old[star], new[star], same)`,
        'Compare the versions before you bring a row over. Set `careful` to `True`.',
        'careful = False                  # try True ~> careful = True',
        '/^(?![^]*DIFFERENT)[^]*same/',
      ),
      'Without the version, the copy would have undone Mira’s newest value. And the number of rows would have been right.',
    ),
  ],
  2113: [
    hands(
      'Three hidden mistakes',
      'The new search has three mistakes, a common one, a rare one, and a very rare one. Decide how many questions it gets as well, and for how long.',
      sim(
        'darkcompare',
        {},
        'All *3 mistakes* are found, there’s no noise in the list, and the machines have at most *25 percent* more work.',
        'found>=3 noise<=0 load<=25',
      ),
      'You can have a lot of questions for a short time, or a few for a long time. Only time finds what happens at night, though.',
    ),
    hands(
      'Find the mistake in the dark',
      'Real people search, and both versions answer. Only the old answer is shown. Look at the list of differences and repair the new search.',
      python(
        `stars = ["Mira", "Vega", "Izar", "vega b", "Mizar"]
questions = ["mi", "Vega", "zar", "VEGA", "iza"]

def old_search(q):
    return [s for s in stars if q.lower() in s.lower()]

def new_search(q):
    q = q                        # try q.lower()
    return sorted(s for s in stars if q in s.lower())

different = 0
for q in questions:
    shown = old_search(q)        # people see this one
    in_the_dark = new_search(q)
    if sorted(shown) != sorted(in_the_dark):
        different += 1
        print(f"{q!r}: old {shown}, new {in_the_dark}")

print(len(questions), "questions,", different, "different")`,
        'The new search stumbles over capital letters. Set `q` to `q.lower()`.',
        'q = q                        # try q.lower() ~> q = q.lower()',
        '5 questions, 0 different',
      ),
      'The list showed you the pattern: both of them contained capital letters. No visitor ever got an empty page.',
    ),
  ],
  2114: [
    hands(
      'How long do you wait?',
      'The new version has a flaw, and you don’t know which one. Choose how large the first wave is, and how long you wait. Then try all three flaws.',
      sim(
        'onemountain',
        {},
        'No matter which of the *three flaws* it is, only *one mountain* is affected. A good version is everywhere within *8 days*.',
        'worst<=1 days<=8',
      ),
      'A week for a new version sounds slow. It’s the price for never having five dark mountains in one night.',
    ),
    hands(
      'A gate that decides by itself',
      'Each night, the program compares the mountains with the new version with those that still have the old one. Tonight, there’s bad weather everywhere.',
      python(
        `# errors per 1,000 requests, for each night
nights = [
    {"Alice": 41, "Cape": 40, "Hilo": 39, "Palma": 42},
    {"Alice": 2, "Cape": 1, "Hilo": 2, "Palma": 1},
    {"Alice": 9, "Cape": 1, "Hilo": 8, "Palma": 1},
]
compare_with_others = False      # try True
new = ["Alice"]

for number, errors in enumerate(nights, 1):
    ours = max(errors[m] for m in new)
    others = max(errors[m] for m in errors if m not in new)
    limit = 3 * others if compare_with_others else 5
    if ours > limit:
        print(f"night {number}: {ours} > {limit}, take it back")
        break
    print(f"night {number}: {ours} is fine, go on")
    if number == 1:
        new.append("Hilo")`,
        'Measure it against the mountains that still have the old version. Set `compare_with_others` to `True`.',
        'compare_with_others = False      # try True ~> compare_with_others = True',
        'night 3: 9 > 3, take it back',
      ),
      'The fixed limit blamed the new version for the weather. The comparison let the storm pass and caught the real mistake.',
    ),
  ],
  2115: [
    hands(
      'Catch up with the writers',
      'The curve shows how far the new half is behind. Choose how quickly you copy and when you stop the writers for a moment.',
      sim(
        'splitfull',
        {},
        'With *50 MB* of news per second or more: done within *2 hours*, nobody waits longer than *100 ms*, and the rest gets at most *10 percent* slower.',
        'write>=50 hours<=2 pause<=100 slow<=10',
      ),
      'Now turn the news up to 100 MB a second. There’s a moment at which a range can’t be moved gently anymore. Don’t wait for it.',
    ),
    hands(
      'The old map in the pocket',
      'The range moves from Old to New at 200 ms. A program doesn’t hear about it and goes on writing to Old. Does its change arrive?',
      cluster(
        `check_the_map = False                # try True

class Machine(Node):
    def on_write(self, sender, value):
        if check_the_map and not self.owner:
            self.send(sender, "moved", "New")
            return
        self.value = value           # looks fine ...

    def on_move_to(self, sender, value):
        self.owner = True
        self.value = value

    def move(self):
        self.owner = False
        self.send("New", "move_to", self.value)

class Program(Node):
    def on_moved(self, sender, where):
        self.where = where
        self.write(self.last)        # once more, over there`,
        'Let the old machine say that it’s no longer responsible. Set `check_the_map` to `True`.',
        'check_the_map = False                # try True ~> check_the_map = True',
        'New has 9.1',
        `def write(self, value):
    self.last = value
    self.send(self.where, "write", value)
def scene():
    Program.write = write
    Machine.start = lambda self: (setattr(self, "owner", self.name == "Old"), setattr(self, "value", None))
    Program.start = lambda self: setattr(self, "where", "Old")
    machines(Machine, "Old New")
    machines(Program, "Program")
    delay(20)
    at(50, "Program", "write", 6.2)
    at(200, "Old", "move")
    at(350, "Program", "write", 9.1)
    watch("owner value")
    stop(600)
def end():
    return f"New has {node('New').value}"`,
      ),
      'One polite answer, and one more trip. The program didn’t have to know anything about the move beforehand.',
    ),
  ],
  2116: [
    hands(
      'Forty-eight goodbyes',
      'Each box is a university that uses the old way. Red means that it still does on the last day. Choose what you do before that, and how much time you give them.',
      sim(
        'switchoff',
        {},
        'You know *who* uses it, and on the last day it’s *nobody*. After at most *6 months*.',
        'known>=1 left<=0 months<=6',
      ),
      'The mails got most of them, and the rehearsal got the ones who never read mails. You need both.',
    ),
    hands(
      'Who’s still calling?',
      'The log of all calls, of the old way and the new. If you only look at the last 30 days, someone is missing. The dates are days before today.',
      sql(
        `-- who still uses the old way?
-- try 400 in place of 30
SELECT university,
       COUNT(*) AS calls,
       MIN(days_ago) AS last_seen_days_ago
FROM calls
WHERE way = 'old' AND days_ago <= 30
GROUP BY university
ORDER BY calls DESC;`,
        'Look back over more than a year. Change `30` to `400`.',
        'days_ago <= 30 ~> days_ago <= 400',
        '/^Bogota \\\\| 1 \\\\| 362$/',
        `CREATE TABLE calls (university TEXT, way TEXT, days_ago INTEGER);
WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 59)
INSERT INTO calls SELECT 'Lyon', CASE WHEN i % 5 = 0 THEN 'new' ELSE 'old' END, i / 3 FROM n;
WITH RECURSIVE n(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM n WHERE i < 19)
INSERT INTO calls SELECT 'Kyoto', 'old', i FROM n;
INSERT INTO calls VALUES ('Bogota', 'old', 362), ('Leeds', 'old', 800), ('Leeds', 'new', 3), ('Oslo', 'new', 1);`,
      ),
      'A program that runs once a year, on December 31. In spring, nobody would have thought of it, and in winter, somebody would have called you.',
    ),
  ],
  2117: [
    hands(
      '8,000 ranges by spring',
      'Each little box stands for 50 ranges, and the color shows the wave. Somewhere in there, one range in forty has an old peculiarity. Plan the waves.',
      sim(
        'springcatalog',
        {},
        'Everything has moved within *12 weeks*, and at most *1 range* went wrong before you noticed.',
        'weeks<=12 hurt<=1',
      ),
      'With always the same small waves, it would have taken years. With one large one, you’d have broken two hundred. Growing waves give you both.',
    ),
    hands(
      'Is everything there?',
      'The move is over. For each range, both stores compute a fingerprint. Only where they differ do you have to look at the rows.',
      python(
        `from binascii import crc32

old = {"A": ["Algol 2.1", "Altair 0.8"],
       "M": ["Mira 9.1", "Mizar 2.2", "Merak 2.4"],
       "V": ["Vega 0.0"]}
new = {"A": ["Altair 0.8", "Algol 2.1"],
       "M": ["Merak 2.4", "Mira 6.2", "Mizar 2.2"],
       "V": ["Vega 0.0"]}
sort_first = False               # try True

def fingerprint(rows):
    if sort_first:
        rows = sorted(rows)
    return hex(crc32("|".join(rows).encode()))[2:]

for key in old:
    a, b = fingerprint(old[key]), fingerprint(new[key])
    if a == b:
        print(key, a, "equal")
        continue
    print(key, a, b, "LOOK:", set(old[key]) - set(new[key]))`,
        'The order of the rows doesn’t matter. Set `sort_first` to `True`.',
        'sort_first = False               # try True ~> sort_first = True',
        '/^A \\S+ equal$/',
      ),
      'One false alarm less, and the real one is still there: Mira has an old value in the new store. Three fingerprints found it, and with 8,000 it’s no different.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
