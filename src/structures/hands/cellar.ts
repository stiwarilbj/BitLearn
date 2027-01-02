import { hands, sim, type Page } from '../../read/model.ts'
import { python, shapes, sql, threads } from '../../run/model.ts'

export default {
  2974: [
    hands(
      'Make the tree wide',
      'The cellar holds up to a billion things, and each yellow drawer is one trip. How many numbers should there be in a drawer?',
      sim(
        'dsWide',
        {},
        'Find one of a *billion* things in at most *four* trips, with drawers of at most 4 KB.',
        'things>=1000000000 trips<=4 keys<=256',
      ),
      'With one number in each drawer, it was 30 trips. A full drawer doesn’t cost more than an empty one, as long as you’re carrying it anyway.',
    ),
    hands(
      'A short list upstairs',
      'The cellar holds 128 drawers with 32 numbers each. This program opens the one in the middle, then the next one, and each time, it’s a trip.',
      python(
        `trips = 0

def bring_up(drawer):
    global trips
    trips += 1
    return cellar[drawer]

def find(number):
    low, high = 0, len(cellar) - 1
    while low < high:
        middle = (low + high + 1) // 2
        first = bring_up(middle)[0]      # change to: upstairs[middle]
        if first <= number:
            low = middle
        else:
            high = middle - 1
    return number in bring_up(low)

print("drawers:", len(cellar))
print("found:", find(20001))
print("trips:", trips)`,
        'Look at the list `upstairs`. It holds the first number of each drawer.',
        'first = bring_up(middle)[0]      # change to: upstairs[middle] ~> first = upstairs[middle]',
        '/trips: 1$/',
        `numbers = [7 * i + 1 - 1 + (i % 7) for i in range(4096)]
numbers[2857] = 20001
cellar = [numbers[i:i + 32] for i in range(0, 4096, 32)]
upstairs = [drawer[0] for drawer in cellar]
`,
      ),
      '128 numbers in memory save seven of eight trips. That’s what the upper floors of a B-tree do, and they’re usually kept upstairs.',
    ),
  ],
  2975: [
    hands(
      'Fill it until it splits',
      'Two numbers fit into a drawer, and there are four already. Type a number and put it in. What happens if a drawer gets too full?',
      sim('dsSplit', {}, 'Make the tree *three* floors high.', 'floors>=3'),
      'All the drawers at the bottom are still on the same floor. Try it with numbers in order as well: 50, 51, 52 …',
    ),
    hands(
      'One number too many',
      'This is the heart of a B-tree: three lines that split a full drawer. But something goes wrong, and there are more numbers in the tree than there should be.',
      shapes(
        `def split(full):
    half = len(full) // 2
    left = full[:half]
    right = full[half:]            # change to: full[half + 1:]
    goes_up = full[half]
    return left, goes_up, right

tree = Tree(split, room=3)
for number in [50, 20, 70, 10, 30, 60, 80, 40, 90, 25]:
    tree.put(number)

show(tree.top, note="the tree with 10 numbers")
print("numbers in the tree:", tree.count())`,
        'The middle number goes up. So it shouldn’t stay in the right half as well.',
        'right = full[half:]            # change to: full[half + 1:] ~> right = full[half + 1:]',
        'numbers in the tree: 10',
        `class Drawer:
    def __init__(self, keys, kids):
        self.keys = keys
        self.kids = kids
    @property
    def item(self):
        return " ".join([str(k) for k in self.keys])

class Tree:
    def __init__(self, split, room):
        self.split = split
        self.room = room
        self.top = Drawer([], [])
    def put(self, n):
        more = self.go(self.top, n)
        if more:
            self.top = Drawer([more[0]], [self.top, more[1]])
    def go(self, d, n):
        at = len([k for k in d.keys if k < n])
        if d.kids:
            at = min(at, len(d.kids) - 1)
            more = self.go(d.kids[at], n)
            if more:
                d.keys = d.keys[:at] + [more[0]] + d.keys[at:]
                d.kids = d.kids[:at + 1] + [more[1]] + d.kids[at + 1:]
        else:
            d.keys = d.keys[:at] + [n] + d.keys[at:]
        if len(d.keys) > self.room:
            half = len(d.keys) // 2
            left, up, right = self.split(d.keys)
            new = Drawer(right, d.kids[half + 1:])
            d.keys = left
            d.kids = d.kids[:half + 1]
            return up, new
    def count(self, d=None):
        d = d or self.top
        return len(d.keys) + sum([self.count(k) for k in d.kids])
`,
      ),
      'Each number is in the tree exactly once now. In a B+ tree, by the way, the first version would’ve been right: there, the sign upstairs is only a copy.',
    ),
  ],
  2976: [
    hands(
      'From here to there',
      'The green drawer shows the way, and all twelve numbers are at the bottom. Choose where to begin and where to stop, and watch the yellow drawers.',
      sim(
        'dsLeaves',
        {},
        'Find at least *seven* numbers with at most *five* drawers.',
        'found>=7 drawers<=5',
      ),
      'Without the arrows at the bottom, it would’ve been two drawers for every single number.',
    ),
    hands(
      'Scan or search?',
      'A thousand reports, and somebody wants one week. There’s an index, but it’s sorted by kind, and nobody asked about that.',
      sql(
        `CREATE TABLE reports (number INTEGER, kind TEXT, day INTEGER);
CREATE INDEX quick ON reports (kind);   -- change kind to day

-- Fill in 1,000 reports, for days 0 to 364.
WITH RECURSIVE n(i) AS (
  SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1000
)
INSERT INTO reports
  SELECT i, CASE i % 3 WHEN 0 THEN 'hat' ELSE 'key' END, i * 7 % 365
  FROM n;

-- How many, and how does the database find them?
SELECT count(*) AS found FROM reports WHERE day BETWEEN 62 AND 68;
EXPLAIN QUERY PLAN
SELECT * FROM reports WHERE day BETWEEN 62 AND 68;`,
        'Sort the index by `day`, and look at the last line of the output.',
        'CREATE INDEX quick ON reports (kind);   -- change kind to day ~> CREATE INDEX quick ON reports (day);',
        'SEARCH reports USING INDEX quick',
      ),
      'The same answer both times. But now the database walks down once, and then along the bottom for a few steps.',
    ),
  ],
  2977: [
    hands(
      'When do the piles get merged?',
      'Each step brings a new sorted pile with four notes. Choose a rule and press Play. What does it do to the piles, and to the work?',
      sim(
        'dsPiles',
        {},
        'Take in *60* notes, with at most *five* piles and each note written at most *four* times.',
        'things>=60 piles<=5 work<=4',
      ),
      'Two piles of the same size become one, and that’s all. Did you notice that the piles look like a number in binary? 60 is 111100.',
    ),
    hands(
      'The hat comes back',
      'Two piles are merged. The new one says that the hat is gone and that the key was moved. But the program believes the old pile first.',
      shapes(
        `GONE = "gone"
new_pile = {"hat": GONE, "key": "shelf 9", "lamp": "shelf 4"}
old_pile = {"drum": "shelf 1", "hat": "shelf 2", "key": "shelf 3"}

merged = {}
for thing in sorted(set(new_pile) | set(old_pile)):
    if thing in old_pile:              # change to new_pile
        place = old_pile[thing]        # here, too
    else:
        place = new_pile[thing]        # and old_pile here
    if place != GONE:
        merged[thing] = place

show(new_pile, old_pile=old_pile, merged=merged)
print("hat:", merged.get("hat", "not here"))
print("key:", merged["key"])`,
        'Let the *new* pile decide whenever it knows the thing.',
        'if thing in old_pile:              # change to new_pile ~> if thing in new_pile:\nplace = old_pile[thing]        # here, too ~> place = new_pile[thing]\nplace = new_pile[thing]        # and old_pile here ~> place = old_pile[thing]',
        '/hat: not here[^]*key: shelf 9/',
      ),
      'The note “gone” did its job and isn’t needed anymore. In a real database, it can only be thrown away once no older pile is left.',
    ),
  ],
  2978: [
    hands(
      'Change it, and keep the old one',
      'Tap a thing to move it to another shelf. Green boxes are new, and gray ones are shared with older versions. Then go back and look at version 1.',
      sim(
        'dsVersions',
        {},
        'Make at least *three* changes. Then look at *version 1* again.',
        'versions>=4 look<=1',
      ),
      'Version 1 looks as if nothing had ever happened. If you tap something there, you even get a second future that branches off.',
    ),
    hands(
      'Tuesday changes Monday',
      'On Tuesday, a shoe is added. Monday’s tree should stay the way it was. But this program writes into the old boxes.',
      shapes(
        `def put(box, item):
    if box is None:
        return Box(item)
    new = box                        # change to: copy(box)
    if item < box.item:
        new.left = put(box.left, item)
    else:
        new.right = put(box.right, item)
    return new

monday = None
for item in ["lamp", "hat", "ring", "book", "key"]:
    monday = put(monday, item)

tuesday = put(monday, "shoe")

show(monday, note="the tree on Monday")
show(tuesday, note="the tree on Tuesday")
print("a shoe on Monday?", has(monday, "shoe"))`,
        'Make a copy of each box on the way down, and change only the copy.',
        'new = box                        # change to: copy(box) ~> new = copy(box)',
        'a shoe on Monday? False',
        `class Box:
    def __init__(self, item, left=None, right=None):
        self.item = item
        self.left = left
        self.right = right

def copy(box):
    return Box(box.item, box.left, box.right)

def has(box, item):
    return box is not None and (box.item == item or has(box.left, item) or has(box.right, item))
`,
      ),
      'Just two boxes were copied, the lamp and the ring. The hat and everything below it belong to both days.',
    ),
  ],
  2979: [
    hands(
      'A city in squares',
      'Each dot is a stop, and no square has more than four of them. Tap a stop to find its neighbors, or tap an empty place to build a new one.',
      sim(
        'dsSquares',
        {},
        'Find a stop with at least *five* neighbors (green), for which you only have to look at *eight* or fewer.',
        'near>=5 looked<=8',
      ),
      'Build a few stops close together and watch the squares. They only get smaller where something’s going on.',
    ),
    hands(
      'Names for squares',
      'Each place gets a name with four digits: one for each time the map is cut in four. But this program only looks at left and right.',
      python(
        `def name(x, y):
    size = 100
    digits = ""
    for cut in range(4):
        size = size / 2
        right = int(x >= size)
        below = int(y >= size)
        digits += str(right)          # change to: right + 2 * below
        x -= right * size
        y -= below * size
    return digits

stops = {"Museum": (12, 20), "Market": (11, 23), "Theater": (21, 30),
         "Harbor": (12, 92), "Airport": (90, 15), "Stadium": (88, 90)}

for stop in sorted(stops, key=lambda stop: name(*stops[stop])):
    print(name(*stops[stop]), stop)`,
        'Number all four corners from 0 to 3: add 2 if it’s in the lower half.',
        'digits += str(right)          # change to: right + 2 * below ~> digits += str(right + 2 * below)',
        '/0023 Museum\\n0023 Market/',
      ),
      'Museum and Market have the same name, so they’re in the same small square. And the harbor, far down, isn’t next to them anymore.',
    ),
  ],
  2980: [
    hands(
      'How many keys?',
      'Each letter is a person who needs one of eight drawers for three minutes. Green is working, and red is waiting for a key. Press Play for half an hour.',
      sim('dsKeys', {}, 'Get at least *45* things done in half an hour.', 'done>=45 minutes>=30'),
      'With one key, more people don’t help at all. With a key for each drawer, they only get in each other’s way now and then.',
    ),
    hands(
      'Both are first',
      'Two people put something on top of the same chain. The program is run in *every possible order*, and in some of them, one thing gets lost.',
      threads(
        `first = "ring"
after = {"ring": None}         # where does each arrow point?

def put(thing):
    global first
    with no_key:               # change no_key to key
        after[thing] = first
        first = thing

def odile():
    put("hat")

def bram():
    put("scarf")

together(odile, bram)
print("things on the chain:", len(chain()))`,
        'Let only the person with the `key` change the chain.',
        'with no_key:               # change no_key to key ~> with key:',
        '/^(?![^]*chain: 2)Every order/',
        `@orders
@quiet
@good things on the chain: 3
import threading

def together(*jobs):
    crew = [threading.Thread(target=job, name=job.__name__.capitalize()) for job in jobs]
    for person in crew:
        person.start()
    for person in crew:
        person.join()

class Nothing:
    def __enter__(self):
        pass
    def __exit__(self, *info):
        pass

no_key = Nothing()
key = threading.Lock()

def chain():
    things = []
    thing = first
    while thing:
        things.append(thing)
        thing = after[thing]
    return things
`,
      ),
      'The mistake only shows up if the two are interrupted at just the wrong moment. That’s why you’d hardly ever find it by trying.',
    ),
  ],
  2981: [
    hands(
      'Let another one win',
      'Here’s a day with 10,000 things. Move the sliders: what do people do, and how often? Green is the structure with the fewest steps.',
      sim('dsWhich', {}, 'Find days on which at least *four* different structures win.', 'won>=4'),
      'No structure was the best one every day. And if you don’t know what your days look like yet, the search tree is never a bad choice.',
    ),
    hands(
      'The same day, four times',
      'The office takes in 300 things, looks for 100 of them, and makes 20 lists. Right now, it’s all in a plain row. The program counts the steps.',
      python(
        `office = Row()                  # try Table(), Heap() or Tree()

for number in mixed(300):
    office.put(number)

for number in range(0, 300, 3):
    office.find(number)

for start in range(0, 200, 10):
    office.between(start, start + 20)

print("steps for putting in:", office.added)
print("steps for finding:   ", office.found)
print("steps for lists:     ", office.listed)
print("together:", office.added + office.found + office.listed)`,
        'Try all four of them. Which one needs the fewest steps together?',
        'office = Row()                  # try Table(), Heap() or Tree() ~> office = Tree()',
        '/together: [45]\\d\\d\\d$/',
        `def mixed(n):
    things = list(range(n))
    seed = 7
    for i in range(n - 1, 0, -1):
        seed = (seed * 1103515245 + 12345) % 2147483648
        j = (seed >> 8) % (i + 1)
        things[i], things[j] = things[j], things[i]
    return things

class Row:
    def __init__(self):
        self.things = []
        self.added = self.found = self.listed = 0
    def put(self, n):
        self.things.append(n)
        self.added += 1
    def find(self, n):
        for thing in self.things:
            self.found += 1
            if thing == n:
                return True
        return False
    def between(self, low, high):
        self.listed += len(self.things)
        return sorted([t for t in self.things if low <= t <= high])

class Table(Row):
    def find(self, n):
        self.found += 2
        return n in self.things
    def put(self, n):
        self.things.append(n)
        self.added += 2

class Heap(Row):
    def put(self, n):
        h = self.things
        h.append(n)
        i = len(h) - 1
        self.added += 1
        while i and h[(i - 1) // 2] > h[i]:
            h[i], h[(i - 1) // 2] = h[(i - 1) // 2], h[i]
            i = (i - 1) // 2
            self.added += 1

class Tree(Row):
    def __init__(self):
        super().__init__()
        self.top = None
    def put(self, n):
        self.added += 1
        if self.top is None:
            self.top = [n, None, None]
            return
        box = self.top
        while True:
            self.added += 1
            way = 1 if n < box[0] else 2
            if box[way] is None:
                box[way] = [n, None, None]
                return
            box = box[way]
    def find(self, n):
        box = self.top
        while box:
            self.found += 1
            if box[0] == n:
                return True
            box = box[1 if n < box[0] else 2]
        return False
    def between(self, low, high):
        out = []
        def go(box):
            if box:
                self.listed += 1
                if box[0] > low:
                    go(box[1])
                if low <= box[0] <= high:
                    out.append(box[0])
                if box[0] < high:
                    go(box[2])
        go(self.top)
        return out
`,
      ),
      'A hash table wins as long as nobody wants a list. Take out the part with the lists and run it again!',
    ),
  ],
  2982: [
    hands(
      'Open the office',
      'Five counters, and all of them keep their things in a plain row. Choose a counter and change how it keeps them. Then press Play and watch the lines.',
      sim(
        'dsOneDay',
        {},
        'Get through a whole day without *anybody* waiting for the next hour.',
        'hours>=9 waiting<=0',
      ),
      'You chose by the question and not by habit. That’s the whole course in one picture.',
    ),
    hands(
      'Somebody was faster',
      'Two structures for the same things: a table to find them by number, and a heap for what has to go first. But somebody has just picked up number 3, and the heap doesn’t know.',
      shapes(
        `from heapq import heappush, heappop

shelf = {}        # number: thing
urgent = []       # (day when it has to go, number)

def take_in(number, thing, day):
    shelf[number] = thing
    heappush(urgent, (day, number))

def goes_next():
    while False:             # change to: urgent[0][1] not in shelf
        heappop(urgent)
    return urgent[0][1]

take_in(1, "hat", 40)
take_in(2, "cheese", 7)
take_in(3, "flowers", 3)
del shelf[3]                 # somebody picked it up
number = goes_next()
show(shelf, urgent=urgent)
print("goes next:", shelf.get(number, "nothing, it's gone"))`,
        'Throw away what’s on top of the heap as long as it isn’t on the shelf anymore.',
        'while False:             # change to: urgent[0][1] not in shelf ~> while urgent[0][1] not in shelf:',
        'goes next: cheese',
      ),
      'The heap tidies up at the last possible moment, and only at the top. Nobody had to search for number 3 in the middle of it.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
