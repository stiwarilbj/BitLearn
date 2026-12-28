import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, python, sql } from '../../run/model.ts'

export default {
  2014: [
    hands(
      'Fill one large server',
      'Here’s one single computer: 192 cores and 24 disks. Give it one observatory first, then all five. What’s used up first, the processors or the room?',
      sim(
        'bigbox',
        {},
        'Give it *all five* observatories, and make the disks last for at least *300 nights*.',
        'sites>=5 lasts>=300',
      ),
      'If you only keep what has changed, one computer is enough. But the astronomers want to go back to the old pictures, and that’s why Night Watch needs more than one.',
    ),
    hands(
      'When will it be too small?',
      'It fits today. But the archive grows every year, and so do the disks you can buy. This program finds the year in which one server stops being enough.',
      python(
        `needed = 6000 * 0.02       # TB a year, only what has changed
new_sites = 0              # per year, try 2
room = 360                 # TB in one large server

sites, stored = 5, 0
for year in range(1, 11):
    stored += needed * sites / 5
    sites += new_sites
    room *= 1.15           # disks get a little larger each year
    mark = "" if stored < room else "  <- TOO SMALL"
    print("year", year, round(stored), "of", round(room), "TB", mark)
    if mark:
        break
else:
    print("One server is enough for ten years.")`,
        'What if two new observatories join every year? Set `new_sites` to `2`.',
        'new_sites = 0              # ~> new_sites = 2              #',
        'TOO SMALL',
      ),
      'You know now that it’s a question for later, and you even know when. That’s much better than building for a size you don’t have.',
    ),
  ],
  2015: [
    hands(
      'Three hours without a line',
      'Decide for each of the four what happens during the cut. The text below tells you how the night ends.',
      sim(
        'badwish',
        {},
        'Get through the night *without lasting damage*, and let at most *one* person grumble.',
        'harm<=0 annoyed<=1',
      ),
      'One line, one cut, three different answers. There’s no setting for “the whole system” that would be right for all four.',
    ),
    hands(
      'Two drivers, one telescope',
      'From 50 to 400 ms, Andes can’t reach the others. Both Andes and Palma are asked to move the mirror. Each program looks at who answers and then decides. Watch what they say.',
      cluster(
        `class Control(Node):
    def start(self):
        self.votes = 0

    def move(self, star):
        self.star, self.votes = star, 1     # one vote for myself
        self.tell("may_i", star)
        self.after(150, "decide")

    def on_may_i(self, sender, star):
        self.send(sender, "yes")

    def on_yes(self, sender):
        self.votes += 1

    def decide(self):
        if self.votes >= needed:
            print("Moving to", self.star)
        else:
            print("Not without the others")

needed = 1                                  # try 2`,
        'Only a majority of the three may move the mirror. Set `needed` to `2`.',
        'needed = 1  ~> needed = 2 ',
        '/^(?![^]*Moving to Vega)[^]*Moving to Mira/',
        `def scene():
    machines(Control, "Andes Palma Hilo")
    split("Andes", at=50)
    heal(at=400)
    at(100, "Andes", "move", "Vega")
    at(100, "Palma", "move", "Mira")
    stop(600)`,
      ),
      'Andes waits, although nothing’s broken there. That’s the price of the first promise on the whiteboard: one mirror, one program.',
    ),
  ],
  2016: [
    hands(
      'A sharper camera',
      'The new camera is coming, and its pictures are twice as large: 8 GB. Everything has to be in Palma by 8 in the morning. Which line do you order?',
      sim(
        'napkin',
        { gb: 8 },
        'Get 1,000 pictures of *8 GB* across by *08:00*, with the *smallest* line that can do it.',
        'gb>=8 pictures>=1000 late<=0 gbit<=2',
      ),
      'The last line of the napkin is the one to look at. If a picture takes longer to send than to take, you’ll never catch up.',
    ),
    hands(
      'Which guess matters most?',
      'Four numbers are in the calculation, and all of them are guesses. The program changes one at a time and looks at what comes out. That’s how you find out which guess deserves a phone call.',
      python(
        `guess = {"sites": 5, "pictures": 1000, "GB each": 4,
         "clear nights": 300, "copies": 2}
worst = {"sites": 6, "pictures": 1200, "GB each": 12,
         "clear nights": 330, "copies": 3}
packed = 1.0                # try 0.5

def petabytes(g):
    tb = g["sites"] * g["pictures"] * g["GB each"] / 1000
    return tb * g["clear nights"] * g["copies"] * packed / 1000

print("as guessed:", round(petabytes(guess), 1), "PB a year")
for name in guess:
    changed = dict(guess)
    changed[name] = worst[name]
    print(name, "->", round(petabytes(changed), 1), "PB")`,
        'Packing makes the pictures half as large. Set `packed` to `0.5`.',
        'packed = 1.0  ~> packed = 0.5 ',
        'as guessed: 6.0 PB',
      ),
      'The size of a picture moves the result more than everything else. So call the people who build the camera, and don’t discuss the number of clear nights.',
    ),
  ],
  2017: [
    hands(
      'A calendar with red days',
      'Each square is a day, and a red one means that a disk has died. Start with 100 disks. Then add more, until red is the normal color.',
      sim(
        'deaddisks',
        {},
        'Find out how many disks it takes until *at least half* of the days are red. Go no further than *20,000*.',
        'red>=182 disks<=20000',
      ),
      'With 100 disks, a dead one is a story you tell at lunch. With 20,000, it’s somebody’s job. The same disk, the same 1.4 percent.',
    ),
    hands(
      'How many copies are enough?',
      'Five servers. Each new picture goes to some of them, and then two random servers break for good. This evening is played 300 times. The table shows how often the picture survived.',
      cluster(
        `copies = 1                    # try 3

class Shelf(Node):
    def start(self):
        self.pictures = []

    def save(self, name):
        self.pictures.append(name)
        for other in self.others[:copies - 1]:
            self.send(other, "copy", name)

    def on_copy(self, sender, name):
        self.pictures.append(name)

def evening():
    at(0, "A", "save", "M31")
    for name in shuffled(names)[:2]:       # two die tonight
        crash(name, at=100)

def end():
    alive = [n for n in nodes if n.up and "M31" in n.pictures]
    return "still there" if alive else "GONE"`,
        'Two may die, and the picture should survive every time. Set `copies` to `3`.',
        'copies = 1  ~> copies = 3 ',
        '/still there\\D+300/',
        `def scene():
    machines(Shelf, "A B C D E")
    evening()
    stop(200)
    runs(300, good="still there")`,
      ),
      'If two may fail, you need three. In general, it’s one more than the number of failures you’ve promised to survive.',
    ),
  ],
  2018: [
    hands(
      'Move the catalog around the world',
      'The catalog has one home, and every new entry goes there. Tap a site to move it. The colors show who waits a little and who waits a lot.',
      sim(
        'triptime',
        {},
        'With *one copy* that confirms, nobody should wait longer than *220 ms*.',
        'copies>=1 worst<=220',
      ),
      'Two things helped: a home in the right place, and one trip where there had been two. No faster server would have done it.',
    ),
    hands(
      'The best place for a home',
      'Not everyone asks equally often. Palma has the archive, and most questions come from there. The table holds the distances, and the program tries every site as a home.',
      python(
        `questions = {"Andes": 30, "Cape": 20, "Hilo": 10,
             "Palma": 100, "Alice": 10}   # try Alice 400

def average_wait(home):
    waits = [questions[s] * ms(s, home) for s in questions]
    return sum(waits) / sum(questions.values())

best = min(questions, key=average_wait)
for home in questions:
    slowest = max(ms(s, home) for s in questions)
    mark = "  <- best" if home == best else ""
    print(home, "average", round(average_wait(home)), "ms,",
          "slowest", slowest, "ms", mark)`,
        'Alice gets the new telescope and asks *400* times. Where should the catalog move?',
        '"Alice": 10}  ~> "Alice": 400}',
        '/Alice average \\d+ ms, slowest 172 ms\\s+<- best/',
        `far = {"Andes Cape": 84, "Andes Hilo": 106, "Andes Palma": 86,
       "Alice Andes": 135, "Cape Hilo": 186, "Cape Palma": 79,
       "Alice Cape": 106, "Hilo Palma": 130, "Alice Hilo": 90,
       "Alice Palma": 172}
def ms(a, b):
    return 0 if a == b else far[" ".join(sorted([a, b]))]`,
      ),
      'The best home isn’t in the middle of the map. It’s where most of the questions come from, and it can change.',
    ),
  ],
  2019: [
    hands(
      'Eighty workers and a counter',
      'Each worker finds 1,000 flashes a second. The counter can read 5,000 messages a second. Hire more workers, and see how soon that stops helping.',
      sim(
        'chatter',
        {},
        'Count at least *50,000* flashes a second. The total may be at most *half a second* old.',
        'rate>=50000 stale<=500',
      ),
      'You didn’t make the counter faster. You asked it less often.',
    ),
    hands(
      'The same total with fewer messages',
      'Three workers, and everybody reports to Total. The picture is full of arrows. Collect four flashes before you send something, and look again.',
      cluster(
        `bundle = 1                      # try 4

class Worker(Node):
    def start(self):
        self.count = self.total = self.messages = 0

    def flash(self):
        self.count += 1
        if self.count >= bundle:
            self.send("Total", "more", self.count)
            self.count = 0

    def on_more(self, sender, count):
        self.total += count
        self.messages += 1

def end():
    t = node("Total")
    return f"{t.total} flashes, {t.messages} messages"`,
        'Send a message only after four flashes. Set `bundle` to `4`.',
        'bundle = 1  ~> bundle = 4 ',
        '12 flashes, 3 messages',
        `def scene():
    machines(Worker, "Ada Bo Cy Total")
    watch("total")
    for i in range(4):
        for n, w in enumerate(["Ada", "Bo", "Cy"]):
            at(i * 30 + n * 10, w, "flash")
    stop(600)`,
      ),
      'Twelve messages turned into three, and the total is the same. What’s the catch? If Ada crashes after three flashes, those three are gone.',
    ),
  ],
  2020: [
    hands(
      'When does another plan win?',
      'Three plans for the archive, and four things that matter to Night Watch. The sliders say how much. Find out how firmly the winner sits.',
      sim(
        'reasons',
        {},
        'Change *just one* slider so that *another* plan wins.',
        'changed<=1 changed>=1 other>=1',
      ),
      'This is the sentence for your record: “We take two archives, as long as we have people who look after them.” Now it can be checked.',
    ),
    hands(
      'Which decisions are out of date?',
      'Every record names a number that it depends on. These numbers can be measured. So a query can tell you once a month which decisions you should read again.',
      sql(
        `SELECT title,
       believed,
       measured
FROM decisions
JOIN facts USING (fact)
WHERE measured > believed * 100   -- try * 2
ORDER BY measured / believed DESC;`,
        'Show all decisions whose number has at least *doubled*. Replace `100` with `2`.',
        'believed * 100  ~> believed * 2 ',
        '/One archive is enough[^]*Alerts by e-mail/',
        `CREATE TABLE decisions (id, title, fact, believed);
INSERT INTO decisions VALUES
 (1, 'Two disks on every mountain', 'cuts per year', 4),
 (2, 'One archive is enough', 'readers per day', 300),
 (3, 'Alerts by e-mail', 'alerts per night', 40),
 (4, 'Catalog lives in Palma', 'sites', 5),
 (5, 'No sky map on the website', 'visitors per day', 200);
CREATE TABLE facts (fact, measured);
INSERT INTO facts VALUES
 ('cuts per year', 5), ('readers per day', 2100),
 ('alerts per night', 95), ('sites', 5),
 ('visitors per day', 340);`,
      ),
      'Two disks are still right. The one archive isn’t, because seven times as many people read from it now. Nobody made a mistake. The world has moved on.',
    ),
  ],
  2021: [
    hands(
      'The first night',
      'Six wishes, $3,800 a month. At 22:40 a disk dies, and at 01:15 the line is cut for three hours. You decide beforehand, just like in real life.',
      sim(
        'firstnight',
        {},
        'Lose *no* picture, send every alert within *a minute*, and stay at or below *$3,800*.',
        'lost<=0 late<=1 cost<=3800',
      ),
      'The fast line for $3,500 looked like the safe choice. It helps on normal nights, and it’s useless when it’s cut.',
    ),
    hands(
      'Delete only what has arrived',
      'The mountain sends a picture to Palma and frees the space. The first message gets lost, though. Look for the moment when the picture stops existing.',
      cluster(
        `wait_for_receipt = False             # try True

class Site(Node):
    def start(self):
        self.disk.setdefault("pictures", [])

    def take(self, name):
        self.disk["pictures"].append(name)
        self.deliver(name)

    def deliver(self, name):
        if name not in self.disk["pictures"]:
            return                         # nothing left to send
        self.send("Palma", "picture", name)
        self.after(300, "deliver", name)
        if not wait_for_receipt:
            self.disk["pictures"].remove(name)

    def on_picture(self, sender, name):
        self.disk["pictures"].append(name)
        self.send(sender, "receipt", name)`,
        'Keep the picture until Palma says that it’s there. Set `wait_for_receipt` to `True`.',
        'wait_for_receipt = False  ~> wait_for_receipt = True ',
        "Palma has ['M31']",
        `def on_receipt(self, sender, name):
    if name in self.disk["pictures"]:
        self.disk["pictures"].remove(name)
def scene():
    Site.on_receipt = on_receipt
    machines(Site, "Andes Palma")
    lose("picture", times=1)
    at(0, "Andes", "take", "M31")
    watch("disk.pictures")
    stop(1000)
def end():
    return "Palma has " + str(node("Palma").disk["pictures"])`,
      ),
      'One confirmation, one repeat, and nothing gets lost. You’ll meet these two again and again, in every single unit.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
