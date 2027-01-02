import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shapes, sql } from '../../run/model.ts'

export default {
  2901: [
    hands(
      'On both lists',
      'Above is everything in the office, and below is what people are searching for. Find out what’s on both, once by reading and once by asking a set.',
      sim(
        'dsLists',
        {},
        'Go through all *eight* things with no more than *16* looks.',
        'asked>=8 looks<=16',
      ),
      'The set costs eight looks before you even start. It has earned them back after two questions.',
    ),
    hands(
      'Which tags came twice?',
      'The tags in this program count how often two of them are compared. 600 came in, and 100 of them are here for the second time.',
      python(
        `class Tag:
    compared = 0
    def __init__(self, number): self.number = number
    def __hash__(self): return hash(self.number)
    def __eq__(self, other):
        Tag.compared += 1
        return self.number == other.number

tags = [Tag(n % 500) for n in range(600)]

seen = []                     # try set()
twice = 0
for tag in tags:
    if tag in seen:
        twice += 1
    else:
        seen.append(tag)      # a set has .add(tag)

print("came twice:", twice)
print("comparisons:", Tag.compared)`,
        'Use a set. You have to change two lines.',
        'seen = []                     # try set() ~> seen = set()\nseen.append(tag)      # a set has .add(tag) ~> seen.add(tag)',
        '/^comparisons: \\d{1,4}$/',
      ),
      'The same loop, the same result. Only the word “in” does something completely different now.',
    ),
  ],
  2902: [
    hands(
      'Paint the coat',
      'The color is the name of this coat, so it decides which locker it belongs in. Paint it while it’s hanging there, and look for it.',
      sim(
        'dsCoat',
        {},
        'Paint the coat at least once and still *find* it afterward.',
        'painted>=1 found>=1',
      ),
      'Take it out, paint it, put it in again. That’s the only safe order.',
    ),
    hands(
      'Equal, but not the same',
      'In JavaScript, any array may be a name in a `Map`. But two arrays with the same content are still two different names.',
      js(
        `const shelfOf = new Map()

function nameFor(color, size) {
  return [color, size]                  // try color + ' ' + size
}

shelfOf.set(nameFor('red', 'L'), 4)
shelfOf.set(nameFor('blue', 'M'), 7)

// The same coat, asked for again
const shelf = shelfOf.get(nameFor('red', 'L'))

console.log('names in the map:', shelfOf.size)
console.log('the red coat is on shelf', shelf)`,
        'Make a text out of both parts. Two equal texts are the same name.',
        "return [color, size]                  // try color + ' ' + size ~> return color + ' ' + size",
        'the red coat is on shelf 4',
      ),
      'Python refuses to do this, and JavaScript lets you walk into it. In both, a name should be something that can’t change.',
    ),
  ],
  2903: [
    hands(
      'Two tables in one',
      'The upper row only has numbers that point into the lower one. Bring new things, and tap one below to take it out.',
      sim(
        'dsOrder',
        {},
        'Take at least *two* things out, have at least *five* inside, and leave *no gaps* in the lower row.',
        'out>=2 things>=5 gaps<=0',
      ),
      'The order never gets mixed up, no matter what you do. If the small table gets too full, the gaps are closed by themselves.',
    ),
    hands(
      'Don’t close the gap',
      'When the hat leaves, this program removes its entry from the list. Everybody behind it moves up by one, and the small table knows nothing about it.',
      shapes(
        `entries = ["hat", "key", "ring", "lamp"]
table = [None] * 8

def door(name):
    return sum(ord(letter) for letter in name) % 8

for number, name in enumerate(entries):
    table[door(name)] = number
show(table=table, entries=entries)

def remove(name):
    number = table[door(name)]
    table[door(name)] = None
    entries.pop(number)               # try entries[number] = None

remove("hat")
show(table=table, entries=entries)
print("Ask for key, get", entries[table[door("key")]])`,
        'Leave a gap, so that all other numbers stay correct.',
        'entries.pop(number)               # try entries[number] = None ~> entries[number] = None',
        'Ask for key, get key',
      ),
      'Numbers that point into a list only stay correct as long as nobody in the list moves.',
    ),
  ],
  2904: [
    hands(
      'Take from the rich',
      'Nine guests, and many of them want door 3. Seat them one after the other. Then switch on the rule, and seat them again.',
      sim(
        'dsHood',
        {},
        'Seat all *nine* so that nobody is more than *4* doors from home.',
        'seated>=9 far<=4',
      ),
      'Compare “all ways together”. It’s the same number both times.',
    ),
    hands(
      'The longest way home',
      'A table with 1,000 places gets 900 guests. Each entry remembers its guest and how far it has come. How far is the unluckiest one?',
      python(
        `from random import seed, randrange
seed(5)
homes = [randrange(1000) for _ in range(900)]
fair = False                        # try True

table = [None] * 1000
for guest in homes:
    place, far = guest, 0
    while table[place]:
        other, other_far = table[place]
        if fair and other_far < far:
            table[place] = (guest, far)       # take the seat
            guest, far = other, other_far
        place, far = (place + 1) % 1000, far + 1
    table[place] = (guest, far)

ways = [entry[1] for entry in table if entry]
print("longest way:", max(ways))
print("on average:", round(sum(ways) / 900, 1))`,
        'Switch the rule on.',
        'fair = False                        # try True ~> fair = True',
        '/^longest way: [1-4]?\\d$/',
      ),
      'The average doesn’t move at all. Only the extreme cases are gone.',
    ),
  ],
  2905: [
    hands(
      'Two homes',
      'Each guest has one home in the red house and one in the blue house. Let them arrive, and watch who gets pushed out.',
      sim('dsNest', {}, 'Bring all *seven* home with no more than *3* pushes.', 'home>=7 pushes<=3'),
      'Looking at both homes first saves a lot of trouble. And finding anybody takes two looks, whatever happened before.',
    ),
    hands(
      'How full can it get?',
      'Guests with two random homes arrive until somebody can’t be seated, even after 200 pushes. There are 1,000 places in total.',
      python(
        `from random import seed, randrange
seed(2)
beds = 1                            # try 4
homes = [[] for _ in range(1000 // beds)]

def move_in(guest):
    for _ in range(200):
        for home in guest:
            if len(homes[home]) < beds:
                homes[home].append(guest)
                return True
        home = guest[randrange(2)]
        homes[home].append(guest)
        guest = homes[home].pop(0)        # somebody has to go
    return False

seated = 0
while move_in((randrange(len(homes)), randrange(len(homes)))):
    seated += 1
print("beds per home:", beds)
print("full when it got stuck:", seated // 10, "%")`,
        'Put `4` beds into each home. The number of places stays the same.',
        'beds = 1                            # try 4 ~> beds = 4',
        '/^full when it got stuck: 9\\d %$/',
      ),
      'The same 1,000 places, and nearly twice as many guests. Four beds in a row are one trip to memory, too.',
    ),
  ],
  2906: [
    hands(
      'A few at a time',
      'Each bar is a guest, and its height is the work that this guest causes. Choose who moves when the table is full.',
      sim(
        'dsMove',
        {},
        'No guest waits for more than *3* steps, and there are two tables for at most *60%* of the time.',
        'longest<=3 both<=60',
      ),
      'With two for each guest, the move is finished halfway through. So there’s always some time to rest.',
    ),
    hands(
      'Nobody should wait for that long',
      'A thousand guests arrive. Whenever the table’s full, a new one is set up, and everybody in the old one has to be carried over.',
      python(
        `room, in_old_table = 8, 0
longest, total = 0, 0

for guests in range(1000):
    if guests == room:
        room *= 2                   # a new table next to the old one
        in_old_table = guests

    carry = in_old_table            # try min(in_old_table, 2)
    in_old_table -= carry

    work = 1 + carry
    total += work
    longest = max(longest, work)

print("longest wait:", longest, "steps")
print("on average:", round(total / 1000, 1))
print("left in the old table:", in_old_table)`,
        'Carry at most two with each guest.',
        'carry = in_old_table            # try min(in_old_table, 2) ~> carry = min(in_old_table, 2)',
        'longest wait: 3 steps',
      ),
      'The average is the same. What changed is that nobody gets the whole bill.',
    ),
  ],
  2907: [
    hands(
      'Four on the desk',
      'The map says where a thing is in the chain, and the chain says who was used last. Ask for things and see who has to go.',
      sim(
        'dsLru',
        {},
        'Ask at least *ten* times, for at least *five* different things, with at most *four* trips to the cellar.',
        'asked>=10 kinds>=5 trips<=4',
      ),
      'If people keep asking for the same few things, a small desk is enough. That’s true for most of the world.',
    ),
    hands(
      'It forgets its favorites',
      'A dictionary in Python remembers the order of arrival, so it can be map and chain in one. But in this cache, being asked for doesn’t count.',
      shapes(
        `desk = {}                            # the oldest comes first
trips = 0

def fetch(name):
    global trips
    if name in desk:
        pass                         # try desk[name] = desk.pop(name)
    else:
        trips += 1
        if len(desk) == 3:
            oldest = list(desk)[0]
            del desk[oldest]
        desk[name] = "from the cellar"
    show(list(desk), "asked for " + name)

for name in "hat key hat ring hat lamp hat book hat".split():
    fetch(name)
print("trips to the cellar:", trips)`,
        'Take it out and put it in again. Then it’s the newest.',
        'pass                         # try desk[name] = desk.pop(name) ~> desk[name] = desk.pop(name)',
        'trips to the cellar: 5',
      ),
      'Everybody wanted the hat, and it was thrown out anyway. Now it stays on the desk.',
    ),
  ],
  2908: [
    hands(
      'Match things and reports',
      'Each found thing is compared with each report until the tags are the same. The program counts the comparisons.',
      js(
        `const things = [], reports = []
for (let i = 0; i < 300; i++) {
  things.push({ tag: i * 2, name: 'thing ' + i })
  reports.push({ tag: i * 3, owner: 'person ' + i })
}
let steps = 0

function search(tag) {
  return reports.find((report) => { steps++; return report.tag === tag })
}
const ownerOf = new Map()
for (const report of reports) { ownerOf.set(report.tag, report); steps++ }

let matches = 0
for (const thing of things) {
  const report = search(thing.tag)       // try ownerOf.get(thing.tag)
  steps++
  if (report) matches++
}
console.log('matches:', matches)
console.log('steps:', steps)`,
        'Ask the map: `ownerOf.get(thing.tag)`.',
        'search(thing.tag)       // try ownerOf.get(thing.tag) ~> ownerOf.get(thing.tag)',
        '/^steps: [1-9]\\d\\d$/',
      ),
      'One walk to fill the map, one walk to ask. With 300,000 of each, this is the difference between a blink and a quarter of an hour.',
    ),
    hands(
      'The Friday report',
      'The same three jobs in the language of databases. This question counts the things of each line, whether somebody has claimed them or not.',
      sql(
        `SELECT line,
       count(*) AS things,
       group_concat(name, ', ') AS names
FROM things
-- try: JOIN reports USING (tag)
GROUP BY line
ORDER BY things DESC;`,
        'Only count things that somebody has reported. Join the reports in.',
        '-- try: JOIN reports USING (tag) ~> JOIN reports USING (tag)',
        '/\\| ring, phone$/',
        `CREATE TABLE things (tag INTEGER, name TEXT, line INTEGER);
INSERT INTO things VALUES (1,'hat',7),(2,'key',4),(3,'ring',7),(4,'lamp',2),(5,'phone',7),(6,'scarf',4),(7,'teddy',2),(8,'book',7);
CREATE TABLE reports (tag INTEGER, owner TEXT);
INSERT INTO reports VALUES (3,'Ada'),(5,'Kim'),(6,'Noor'),(9,'Sam');`,
      ),
      'You didn’t write any loops. The database decided by itself how to match them.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
