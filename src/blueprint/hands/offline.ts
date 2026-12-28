import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  2102: [
    hands(
      'Get the mountain ready',
      'It’s September. In December, there’ll be eleven days without a line. Decide what the mountain gets, and look at what works on its own.',
      sim(
        'snowedin',
        {},
        'All *6 jobs* work without a line, for at least *11 nights*, with at most *50 TB* of disks.',
        'works>=6 days>=11 tb<=50',
      ),
      'Five small things and a lot of disks. The pictures of last week would have been nice, but nobody asked for them.',
    ),
    hands(
      'An outbox on disk',
      'Pilar writes three notes while the line is cut, and in between, the machine is restarted. What reaches Palma after the line is back?',
      cluster(
        `use_outbox = False                   # try True

class Mountain(Node):
    def start(self):
        self.disk.setdefault("outbox", [])
        self.after(100, "try_again")

    def write(self, note):
        if use_outbox:
            self.disk["outbox"].append(note)
        else:
            self.send("Palma", "note", note)

    def try_again(self):
        for note in self.disk["outbox"]:
            self.send("Palma", "note", note)
        self.after(100, "try_again")

    def on_receipt(self, sender, note):
        if note in self.disk["outbox"]:
            self.disk["outbox"].remove(note)`,
        'Put every note into the outbox first. Set `use_outbox` to `True`.',
        'use_outbox = False                   # try True ~> use_outbox = True',
        'Palma has: windy, 9.1, fog',
        `class Home(Node):
    def start(self):
        self.notes = []
    def on_note(self, sender, note):
        if note not in self.notes:
            self.notes.append(note)
        self.send(sender, "receipt", note)
def scene():
    machines(Mountain, "Andes")
    machines(Home, "Palma")
    delay(20)
    split("Andes", at=50)
    at(110, "Andes", "write", "windy")
    at(210, "Andes", "write", "9.1")
    crash("Andes", at=300)
    restart("Andes", at=350)
    at(420, "Andes", "write", "fog")
    heal(at=700)
    watch("disk.outbox notes")
    stop(1000)
def end():
    return "Palma has: " + (", ".join(node("Palma").notes) or "nothing")`,
      ),
      'A note only leaves the outbox when Palma has confirmed it. Until then, it’s sent again and again, and Palma ignores what it already has.',
    ),
  ],
  2103: [
    hands(
      'A tablet asks what’s new',
      'The table shows six changes in Palma and what the tablet makes of them. Choose what it asks for, and turn its clock a little.',
      sim(
        'whatmissed',
        {},
        'With a clock that’s *5 minutes* fast: at most *10 rows* are sent, *nothing* is missed, and nothing deleted is still there.',
        'fast>=5 sent<=10 lost<=0 ghosts<=0',
      ),
      'With numbers, the clock can be as wrong as it likes. Turn it to 20 minutes and see for yourself.',
    ),
    hands(
      'What comes after 40?',
      'Palma has a list of changes. The tablet asks for everything after the last number it’s seen. Deleted stars leave a stone, if you want them to.',
      python(
        `palma = {"Mira": 6.2, "Algol": 2.1}
log = [(1, "Mira", 6.2), (2, "Algol", 2.1)]
tablet, seen = {}, 0
stones = False                   # try True

def change(star, value):
    if value is None:
        del palma[star]
        if not stones:
            return               # nobody is told
    else:
        palma[star] = value
    log.append((len(log) + 1, star, value))

def sync():
    global seen
    for number, star, value in [e for e in log if e[0] > seen]:
        if value is None: tablet.pop(star, None)
        else: tablet[star] = value
        seen = number

play(change, sync)`,
        'Leave a stone for every star that’s deleted. Set `stones` to `True`.',
        'stones = False                   # try True ~> stones = True',
        '/^same as Palma: True$/',
        `def play(change, sync):
    sync()
    change("Mira", 9.1)
    change("Algol", None)
    change("Izar", 2.4)
    sync()
    print("tablet has ", tablet)
    print("Palma has  ", palma)
    print("same as Palma:", tablet == palma)`,
      ),
      'The tablet did nothing wrong. It was told about two changes, and there were three.',
    ),
  ],
  2104: [
    hands(
      'Pack the satellite',
      'Tap the parcels in the order in which they should be sent. The bar shows the three hours, and the red lines are the moments when the line breaks.',
      sim(
        'satwindow',
        {},
        'The four *most important* parcels arrive, the flashes within *10 minutes*, and nothing is sent for nothing.',
        'worth>=16 first<=10 wasted<=0',
      ),
      'Now switch off the small pieces. The same order, the same line, and the largest parcel never arrives.',
    ),
    hands(
      'Go on where it broke',
      'A picture has 12 pieces, and the line breaks after every fifth one. The receiver remembers what it has. Does the sender care?',
      python(
        `pieces = [f"piece {n}" for n in range(1, 13)]
resume = False                   # try True
arrived = []
sent = 0

for attempt in range(1, 5):
    begin = len(arrived) if resume else 0
    if not resume:
        arrived = []             # start all over
    for n, piece in enumerate(pieces[begin:], 1):
        sent += 1
        arrived.append(piece)
        if n == 5:               # the line breaks
            break
    print(f"attempt {attempt}: {len(arrived)} of 12")
    if len(arrived) == len(pieces):
        print("complete!")
        break

print("pieces sent:", sent)`,
        'Ask the receiver what it already has, and go on from there. Set `resume` to `True`.',
        'resume = False                   # try True ~> resume = True',
        'complete!\npieces sent: 12',
      ),
      'Twenty pieces sent, and nothing to show for it. Or twelve pieces, and a picture.',
    ),
  ],
  2105: [
    hands(
      'Put it back together',
      'Tap the fields that Pilar and Elin have changed. The third column shows the row after the snow. Try all three rules.',
      sim(
        'snownotes',
        {},
        'At least *4 changes*, and *none* of them gets lost. At most *one question* for people.',
        'edits>=4 lost<=0 asked<=1',
      ),
      'If both change all three fields, there are three questions. That’s honest: a machine can’t know the answers.',
    ),
    hands(
      'Later, or at the same time?',
      'How do you even notice a conflict? Each version carries a small count: how many changes from the Andes, how many from Palma. Compare two of them.',
      python(
        `def compare(a, b):
    a_knows_b = all(a[k] >= b[k] for k in a)
    b_knows_a = all(b[k] >= a[k] for k in a)
    if a_knows_b: return "the first one is newer"
    if b_knows_a: return "the second one is newer"
    return "CONFLICT: neither knew the other"

old   = {"Andes": 3, "Palma": 5}
pilar = {"Andes": 4, "Palma": 5}
elin  = {"Andes": 3, "Palma": 6}

elin_knew = False                # try True
if elin_knew:                    # Elin had seen 9.1
    elin["Andes"] = pilar["Andes"]

print("old   / pilar:", compare(old, pilar))
print("pilar / elin: ", compare(pilar, elin))`,
        'What if Elin had already seen Pilar’s change? Set `elin_knew` to `True`.',
        'elin_knew = False                # try True ~> elin_knew = True',
        '/^pilar \\/ elin:  the second one is newer$/',
      ),
      'No clock was involved. The counts say who’d seen what, and that’s exactly what matters.',
    ),
  ],
  2106: [
    hands(
      'Two keyboards, one sentence',
      'Type into both boxes, wherever you like. While the line is cut, nobody sees the other one’s changes. Then connect them. Try places first, and then names.',
      sim(
        'typingtogether',
        {},
        'With *names*: both sides type something while the line is cut, and after connecting, the text is *the same*.',
        'names>=1 both>=1 same>=1',
      ),
      'The blue letters are Elin’s, the yellow ones Pilar’s. Look at their names: that’s all it takes.',
    ),
    hands(
      'Insert behind a letter',
      'The same idea in a few lines. Pilar and Elin each insert a word, and both sides apply the two messages in the opposite order.',
      js(
        `const useNames = false             // try true
const start = [..."Mira is bright"]
  .map((letter, i) => ({ letter, name: i }))

function insert(text, message) {
  const at = useNames
    ? text.findIndex(l => l.name === message.after) + 1
    : message.place
  const added = [...message.word].map((letter, i) =>
    ({ letter, name: message.by + i }))
  return [...text.slice(0, at), ...added, ...text.slice(at)]
}

const pilar = { by: "p", place: 0, after: "?", word: "Today, " }
const elin = { by: "e", place: 8, after: 7, word: "very " }
const show = text => text.map(l => l.letter).join("")

const onPilars = insert(insert(start, pilar), elin)
const onElins = insert(insert(start, elin), pilar)
console.log("Pilar sees:", show(onPilars))
console.log("Elin sees: ", show(onElins))`,
        'Say behind which letter the word belongs. Set `useNames` to `true`.',
        'const useNames = false             // try true ~> const useNames = true',
        'Pilar sees: Today, Mira is very bright\nElin sees:  Today, Mira is very bright',
      ),
      'The same two messages, once by place and once by name. Only the second kind survives being late.',
    ),
  ],
  2107: [
    hands(
      'What do we call it?',
      'Eleven days without a line, and 2,400 new stars every night. Go through all five ways, and look at what each name looks like.',
      sim(
        'numberblocks',
        {},
        'For *11 days*: the work never stops, no number is given twice, and the numbers have at most *12 digits*.',
        'days>=11 stops<=0 twice<=0 digits<=12',
      ),
      'Dice and time stamps work as well. But if people have to read the numbers aloud, you’ll be glad about the short ones.',
    ),
    hands(
      'Blocks for five mountains',
      'Palma gives out the numbers. Then the line to the Andes is cut, and both of them go on naming stars.',
      cluster(
        `block = 1                            # try 50

class Palma(Node):
    def start(self):
        self.next = 1
    def on_more(self, sender):
        first, self.next = self.next, self.next + block
        self.send(sender, "block", first, first + block)

class Site(Node):
    def start(self):
        self.free, self.named = [], []
        self.send("Palma", "more")
        self.after(100, "found_a_star")
    def on_block(self, sender, first, end):
        self.free += range(first, end)
    def found_a_star(self):
        if self.free:
            self.named.append(self.free.pop(0))
        if len(self.free) < block * 0.3:
            self.send("Palma", "more")
        self.after(100, "found_a_star")`,
        'Give each mountain fifty numbers at a time. Set `block` to `50`.',
        'block = 1                            # try 50 ~> block = 50',
        'Andes named 19 stars, Hilo 19, given twice: 0',
        `def scene():
    machines(Palma, "Palma")
    machines(Site, "Andes Hilo")
    delay(20)
    split("Andes", at=450)
    stop(1950)
def end():
    a, h = node("Andes").named, node("Hilo").named
    return f"Andes named {len(a)} stars, Hilo {len(h)}, given twice: {len(set(a) & set(h))}"`,
      ),
      'The Andes didn’t even notice that the line was gone. They’ll ask for the next block when there’s one again.',
    ),
  ],
  2108: [
    hands(
      'The door at home',
      'A tablet brings six changes from the mountain. Some are fine, and some aren’t. Choose what’s checked at the door.',
      sim(
        'checkhome',
        {},
        '*None* of the bad ones gets in, and *none* of Pilar’s good ones is thrown away.',
        'slipped<=0 lost<=0',
      ),
      '“Everything that’s old is suspicious” would have been the simplest rule. It would have cost three weeks of work.',
    ),
    hands(
      'One bad entry, many good ones',
      'The tablet sends five changes. Number 3 is about a star that doesn’t exist anymore. What happens to the ones after it?',
      python(
        `stars = {"Mira", "Vega", "Izar"}
parcel = [(1, "Mira", 9.1), (2, "Vega", 0.0),
          (3, "Algol", 2.1),    # gone since Tuesday
          (4, "Izar", 2.4), (5, "Mira", 9.0)]
set_aside = False                # try True

done, questions = [], []
for number, star, value in parcel:
    if star not in stars:
        if set_aside:
            questions.append(f"{number}: where's {star}?")
            continue
        print(f"error in {number}, sync stopped")
        break
    done.append(number)

print("taken over:", done)
print("for Pilar: ", questions)`,
        'Put the odd one aside and go on. Set `set_aside` to `True`.',
        'set_aside = False                # try True ~> set_aside = True',
        'taken over: [1, 2, 4, 5]',
      ),
      'With the first version, the tablet tries again tomorrow, stops at number 3, and the day after, again. Forever.',
    ),
  ],
  2109: [
    hands(
      'Eleven days, and then everyone at once',
      'The curve shows how many pictures are still waiting on the mountain. Buy disks beforehand, and decide what goes first when the line is back.',
      sim(
        'elevendays',
        {},
        '*No night* is lost, the catalog is complete within *1 hour*, a new flash is out within *60 seconds*, and everything’s home after at most *8 days*.',
        'full<=0 catalog<=1 alert<=60 back<=8',
      ),
      'The heavy part took a week, and hardly anyone noticed. What people are waiting for was there after half an hour.',
    ),
    hands(
      'Bring it all home, twice if you like',
      'The mountain resends entries 88 and 89 after a lost reply. Run the insert to see SQLite reject the whole batch. Then skip duplicates and compare the two sites.',
      sql(
        `-- 88 and 89 were sent twice
-- try INSERT OR IGNORE
INSERT INTO catalog
SELECT site, number, star FROM parcel;

SELECT site, COUNT(*) AS stars
FROM catalog GROUP BY site;

SELECT * FROM catalog ORDER BY site, number;`,
        'Let the catalog skip what it already has. Write `INSERT OR IGNORE INTO`.',
        'INSERT INTO catalog ~> INSERT OR IGNORE INTO catalog',
        '/^andes \\| 4$/',
        `CREATE TABLE parcel (site TEXT, number INTEGER, star TEXT);
INSERT INTO parcel VALUES ('andes', 87, 'a red one'), ('andes', 88, 'a blue one'), ('andes', 89, 'a double one'),
  ('andes', 88, 'a blue one'), ('andes', 89, 'a double one'), ('andes', 90, 'a dim one');
CREATE TABLE catalog (site TEXT, number INTEGER, star TEXT, PRIMARY KEY (site, number));
INSERT INTO catalog VALUES ('palma', 88, 'an old friend');`,
      ),
      'The key pairs a site with a number. Both sites keep their own 88. This works for identical retries. A correction would need a separate update.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
