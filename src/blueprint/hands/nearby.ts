import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  2086: [
    hands(
      'Four questions, one table',
      'The flashes are stored in the order in which they came. Switch on a view, and look at which question becomes quick and what it costs.',
      sim(
        'turnedview',
        {},
        'Every question is answered within *10 ms*, and each flash is written to at most *4 places*.',
        'slowest<=10 writes<=4',
      ),
      'Two of the views are so small that you’d never notice them on a disk. But each one wants to hear about every flash.',
    ),
    hands(
      'Read or compute?',
      'Two tables with the same knowledge. The first one is the log, and the second one has a row for each night. Look at how many rows each question has to read.',
      sql(
        `-- the log gets every flash, "nights" only a number
-- try nights in place of the log
SELECT night, COUNT(*) AS flashes, 'log' AS source
FROM log
GROUP BY night;

-- SELECT night, flashes, 'view' AS source FROM nights;

SELECT 'rows in the log' AS what, COUNT(*) AS n FROM log
UNION ALL
SELECT 'rows in the view', COUNT(*) FROM nights;`,
        'Ask the view as well. Remove the two dashes in front of the second question.',
        "-- SELECT night, flashes, 'view' ~> SELECT night, flashes, 'view'",
        '/view[^]*rows in the log/',
        `CREATE TABLE log (id INTEGER PRIMARY KEY, night TEXT, star TEXT);
CREATE TABLE nights (night TEXT PRIMARY KEY, flashes INTEGER);
CREATE TRIGGER keep AFTER INSERT ON log BEGIN
  INSERT INTO nights VALUES (NEW.night, 1)
  ON CONFLICT(night) DO UPDATE SET flashes = flashes + 1;
END;
WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 600)
INSERT INTO log(night, star) SELECT CASE WHEN i % 7 < 3 THEN 'Dec 26' WHEN i % 7 < 5 THEN 'Dec 27' ELSE 'Dec 28' END, 'mira' FROM n;`,
      ),
      'The same answer, once from 600 rows and once from 3. In ten years it’s thirty billion against 3,000.',
    ),
  ],
  2087: [
    hands(
      'Who has something to do?',
      'Each box is a server. Yellow ones look into an index, green ones hold a row, and red ones read everything they have. Ask, add an entry, and try all three places.',
      sim(
        'whereindex',
        {},
        'With *40 servers*: an index for a team that asks *95 times* in a hundred, with at most *250* steps of work.',
        'servers>=40 servers<=40 reads>=95 work<=250',
      ),
      'Now pull the questions down to 5 of 100. The answer changes, and nothing about the data did.',
    ),
    hands(
      'Ask all, or ask one',
      'Three servers hold the catalog. Elin wants the entries of the red team. Count the questions in the output.',
      python(
        `rows = {
    "server 1": {"algol": "red", "capella": "blue"},
    "server 2": {"mira": "red", "naos": "blue"},
    "server 3": {"rigel": "blue", "vega": "blue"},
}
own_table = False               # try True

index = {}                      # team -> its stars
for server, stars in rows.items():
    for star, team in stars.items():
        index.setdefault(team, []).append((star, server))

asked, found = 0, []
if own_table:
    asked, found = 1, index["red"]
else:
    for server, stars in rows.items():
        asked += 1
        found += [(s, server) for s in stars
                  if stars[s] == "red"]
print("found:", found)
print("servers asked:", asked)`,
        'Use the index that has a place of its own. Set `own_table` to `True`.',
        'own_table = False               # try True ~> own_table = True',
        'servers asked: 1',
      ),
      'Server 3 had nothing for Elin, but without the index nobody could have known that before.',
    ),
  ],
  2088: [
    hands(
      'Forty answers, please',
      'Each bar is a machine, and the dashed line is the moment when you stop waiting. Press the button several times. Usually it’s quick, but look at “1 of 100”.',
      sim(
        'fortyasked',
        {},
        'With at least *40 machines*: the slowest of 100 visitors waits at most *150 ms*, and *99.9 percent* of the answers are there.',
        'machines>=40 slow<=150 whole>=99.9',
      ),
      'Asking a copy as well cost you two extra questions in a hundred. Waiting would have cost you almost a second.',
    ),
    hands(
      'Whoever answers first wins',
      'You ask Machine 7, but it’s busy with something else tonight. Its copy has the same data and nothing to do.',
      cluster(
        `patience = 1000                     # ms. Try 45

class You(Node):
    def search(self):
        self.answer = None
        self.send("Machine 7", "top", 100)
        self.after(patience, "ask_a_copy")

    def ask_a_copy(self):
        if self.answer is None:
            self.send("Its copy", "top", 100)

    def on_result(self, sender, best):
        if self.answer is None:       # the first one counts
            self.answer = best
            self.took = now()

class Machine(Node):
    def on_top(self, sender, n):
        busy = 600 if self.name == "Machine 7" else 5
        self.after(busy, "send", sender, "result", 9.9)`,
        'Lose patience earlier: ask the copy after 45 ms. Set `patience` to `45`.',
        'patience = 1000                     # ms. Try 45 ~> patience = 45',
        'answer after 70 ms',
        `def scene():
    machines(You, "You")
    machines(Machine, ["Machine 7", "Its copy"])
    delay(10)
    at(0, "You", "search")
    stop(1500)
def end():
    y = node("You")
    return f"answer after {y.took:.0f} ms"`,
      ),
      'Machine 7 still answered, half a second later. Nobody was interested anymore, and that’s all right.',
    ),
  ],
  2089: [
    hands(
      'Make the cache lie',
      'Kai reads while Elin writes. You decide who takes the next step. First find the order in which the old value stays in the cache. Then switch on the numbers and do it again.',
      sim(
        'lyingcopy',
        {},
        'All five steps are done in the *bad order*, and the cache still doesn’t lie.',
        'done>=1 raced>=1 lies<=0',
      ),
      'The bad order still happens. But now it leaves nothing behind, and the next reader simply asks the database.',
    ),
    hands(
      'Two writers, one overtakes',
      'Elin and Kai both change the value, and both put their new one into the cache. The database gets them in one order. The cache may get them in the other.',
      python(
        `from itertools import permutations

delete = False                   # try True

wrong = 0
steps = ["Elin database", "Elin cache",
         "Kai database", "Kai cache"]
for order in permutations(steps):
    place = [order.index(s) for s in steps]
    if place[0] > place[1] or place[2] > place[3]:
        continue                 # the database comes first
    base = cache = "old"
    for step in order:
        who, where = step.split()
        if where == "database":
            base = who
        else:
            cache = None if delete else who
    if cache not in (None, base):
        wrong += 1
        print("wrong:", " > ".join(order))
print(wrong, "of 6 orders leave a lie")`,
        'Don’t write the value into the cache. Throw the old one out. Set `delete` to `True`.',
        'delete = False                   # try True ~> delete = True',
        '0 of 6 orders leave a lie',
      ),
      'The program tried all the orders there are. That’s a nice way to convince somebody in a discussion, including yourself.',
    ),
  ],
  2090: [
    hands(
      'Where do you draw the line?',
      'Stars with few fans tell them right away, and the famous ones are fetched when somebody opens the page. Move the line between them.',
      sim(
        'noworlater',
        {},
        'At most *3 million* notes per day, the page opens within *20 ms*, and nobody hears about a flash more than *1 second* late.',
        'writes<=3 ms<=20 peak<=1',
      ),
      'Four of the settings work, and that’s good news. You only have to stay away from the two ends.',
    ),
    hands(
      'Mailboxes',
      'Three people and their stars. Whoever has more fans than the line isn’t delivered but fetched. Watch the number of notes.',
      js(
        `const line = 1000000               // try 3
const follows = {
  Elin: ["Mira", "Izar"],
  Kai: ["Mira", "Naos"],
  Thabo: ["Mira"], Pilar: ["Mira"], Leilani: ["Mira"],
}
const fans = star => Object.keys(follows)
  .filter(who => follows[who].includes(star))

const mailbox = {}, famous = {}; let notes = 0
for (const star of ["Izar", "Mira", "Naos", "Mira"]) {
  if (fans(star).length > line) {
    (famous[star] ??= []).push(star)
    notes += 1
  } else for (const who of fans(star)) {
    (mailbox[who] ??= []).push(star)
    notes += 1
  }
}
const kai = follows.Kai.flatMap(star => famous[star] ?? [])
console.log("notes written:", notes)
console.log("Kai:", [...(mailbox.Kai ?? []), ...kai])`,
        'Stars with more than three fans are famous. Set `line` to `3`.',
        'const line = 1000000               // try 3 ~> const line = 3 ',
        '/^notes written: 4$/',
      ),
      'Kai sees the same three flashes both times. Only the work behind them has changed, from twelve notes to four.',
    ),
  ],
  2091: [
    hands(
      'Who gets the question?',
      'Twelve thousand questions a second, all for the same 600 pictures. Decide how long each layer keeps them, and see who ends up with the work.',
      sim(
        'cachelayers',
        {},
        'At most *2,000 questions* a second reach the store, a picture takes *20 ms* on average, and nothing is older than *2 minutes*.',
        'home<=2000 ms<=20 old<=120',
      ),
      'The edge took most of the work. The copies on three continents only matter for the few questions that get past it.',
    ),
    hands(
      'A new name for a new picture',
      'The edge keeps everything for a year. Elin replaces tile 88 with a better one. Which one do visitors see?',
      python(
        `from binascii import crc32
fingerprint = False              # try True

store, edge = {}, {}

def publish(picture):
    name = "tile-88"
    if fingerprint:
        name += "-" + hex(crc32(picture.encode()))[-4:]
    store[name] = picture
    return name                  # the page contains it

def visit(name):
    if name not in edge:         # kept for a year
        edge[name] = store[name]
    return edge[name]

page = publish("blurry Mira")
print("Monday: ", page, "->", visit(page))
page = publish("sharp Mira")
print("Tuesday:", page, "->", visit(page))
print("at the edge:", list(edge))`,
        'Put a fingerprint of the content into the name. Set `fingerprint` to `True`.',
        'fingerprint = False              # try True ~> fingerprint = True',
        '/Tuesday: \\S+ -> sharp Mira/',
      ),
      'Nothing at the edge had to be cleared. The old tile is still lying there, and nobody will ever ask for it again.',
    ),
  ],
  2092: [
    hands(
      'Ten years, once more',
      'The curve shows how much of the new view is still missing. You decide how many helpers read, whether the old view stays, and when you turn the sign.',
      sim(
        'rebuildview',
        {},
        'Caught up within *24 hours*, with at most *32 helpers*. Visitors never see an empty page and never a gap.',
        'hours<=24 helpers<=32 dark<=0 gaps<=0',
      ),
      'With 64 helpers you’d even be done in three hours. But these machines also look for flashes tonight.',
    ),
    hands(
      'From a photo and a bookmark',
      'The log only begins at entry 5, and the rest has been deleted. But there’s a photo of the counts, taken after entry 6. Where does the new view have to begin?',
      python(
        `log = {5: "mira", 6: "vega", 7: "mira",
       8: "izar", 9: "mira"}     # 1 to 4 are gone
photo = {"mira": 3, "vega": 2, "izar": 1}   # 1 to 6
bookmark = 6

begin_after = 0                  # try bookmark

view = dict(photo)
for number, star in log.items():
    if number > begin_after:
        view[star] += 1

print("view:", view)
flashes = sum(view.values())
print(flashes, "flashes counted, 9 in the log so far")`,
        'Go on right behind the photo. Set `begin_after` to `bookmark`.',
        'begin_after = 0                  # try bookmark ~> begin_after = bookmark',
        '9 flashes counted, 9',
      ),
      'A photo without its bookmark is worth little: you’d count some things twice, or miss them. Always save the two together.',
    ),
  ],
  2093: [
    hands(
      'One evening, one million people',
      'It’s 19:00, and the news starts at 20:00. You have time for four of the five tricks. Watch the servers at home and how long a visitor waits.',
      sim(
        'millionmap',
        {},
        'With at most *4 tricks*: no more than *3 servers* at home, and a tile arrives within *60 ms*.',
        'tricks<=4 servers<=3 ms<=60',
      ),
      'Which one did you leave out? The copies on three continents. They’re useful, but tonight the edge has already done their work.',
    ),
    hands(
      'A hundred people, one trip',
      'The tile has just expired in Tokyo, and at this very moment, a hundred people ask for it. Look at how often Palma is asked.',
      js(
        `const together = false             // try true
let trips = 0
const waiting = new Map()

async function fromPalma(tile) {
  trips += 1
  await new Promise(done => setTimeout(done, 200))
  return "picture of " + tile
}

function get(tile) {
  if (!together) return fromPalma(tile)
  if (!waiting.has(tile)) {        // I'm the first one
    waiting.set(tile, fromPalma(tile)
      .finally(() => waiting.delete(tile)))
  }
  return waiting.get(tile)         // the others wait
}

const seen = await Promise.all(
  Array.from({ length: 100 }, () => get("88")))
console.log("trips to Palma:", trips)`,
        'Let everyone wait for the same answer. Set `together` to `true`.',
        'const together = false             // try true ~> const together = true',
        '/^trips to Palma: 1$/',
      ),
      'Three lines and a small table of open questions. It’s one of the best deals in this whole trade.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
