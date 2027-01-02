import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shapes } from '../../run/model.ts'

// The formula and the move to a larger table, so that the program on the page stays short
const number = `def number(name):
    n = 0
    for letter in name:
        n = (n * 31 + ord(letter)) % 2**32
    n = (n ^ n >> 15) * 0x2C1B3C6D % 2**32
    return n ^ n >> 13
`
export default {
  2893: [
    hands(
      'From letters to a locker',
      'Type a name and watch how it becomes a door. Then put a few things in. Your own name works, too.',
      sim(
        'dsHash',
        {},
        'Put in *four* different names so that no locker holds more than *one*.',
        'put>=4 most<=1',
      ),
      'If two names meet, use more lockers. The doors change for everybody, though.',
    ),
    hands(
      'Search, or calculate?',
      'Four things are in eight lockers. This program opens one door after the other until it finds the name. But it has a formula!',
      shapes(
        `def home(name):
    return sum(ord(letter) for letter in name) % 8

lockers = [None] * 8
for name in ["hat", "key", "ring", "lamp"]:
    lockers[home(name)] = name
show(lockers)

doors = 0
def find(name):
    global doors
    for place in range(8):           # try: for place in [home(name)]
        doors += 1
        if lockers[place] == name:
            return place

for name in ["hat", "key", "ring", "lamp"]:
    print(name, "is behind door", find(name))
print("doors opened:", doors)`,
        'Only open the door that the formula gives you.',
        'for place in range(8):           # try: for place in [home(name)] ~> for place in [home(name)]:',
        'doors opened: 4',
      ),
      'One door for each question. With eight thousand lockers, it would still be one.',
    ),
  ],
  2894: [
    hands(
      'The party',
      'Every guest brings a random birthday. Invite them until two are the same, and then throw another party.',
      sim(
        'dsBirthday',
        {},
        'Throw *five* parties. In at least one of them, two should match with *15 guests or fewer*.',
        'parties>=5 shortest<=15',
      ),
      'Look at the parties so far. Few of them needed more than 40 guests, although there are 365 days.',
    ),
    hands(
      'More lockers, please',
      'The program gives out random lockers until two guests get the same one. It does this 300 times and takes the average.',
      python(
        `from random import randrange

lockers = 365                     # try 10_000

def guests_until_two_match():
    taken = set()
    while True:
        place = randrange(lockers)
        if place in taken:
            return len(taken) + 1
        taken.add(place)

parties = [guests_until_two_match() for _ in range(300)]
average = sum(parties) / 300

print("lockers:", lockers)
print("two match after", round(average), "guests")
print("the table is", round(100 * average / lockers), "% full by then")`,
        'Try `10_000` lockers. How much later do they meet?',
        'lockers = 365                     # try 10_000 ~> lockers = 10_000',
        'lockers: 10000',
      ),
      'Almost thirty times as many lockers, and the first two meet only five times later. The square root is behind it.',
    ),
  ],
  2895: [
    hands(
      'Keep the strings short',
      'Each thing hangs behind the door that the formula gives it. Change the formula, the number of lockers, and the number of things.',
      sim(
        'dsStrings',
        {},
        'All *24* things in at most *12* lockers, with no more than *1.9* looks on average.',
        'things>=24 lockers<=12 looks<=1.9',
      ),
      'With “how long the name is”, more lockers don’t help at all. Nobody has a name with 13 letters here.',
    ),
    hands(
      'Two hats',
      'Each entry on a string is a name and a place. The hat moves to shelf 9. But this program never looks before it ties something on.',
      shapes(
        `lockers = [[] for _ in range(5)]

def string_for(name):
    return lockers[sum(ord(letter) for letter in name) % 5]

def put(name, place):
    for entry in string_for(name):
        if entry[0] == name:
            pass                     # try: entry[1] = place; return
    string_for(name).append([name, place])
    show(lockers, name + " goes to shelf " + str(place))

def get(name):
    for entry in string_for(name):
        if entry[0] == name:
            return entry[1]

put("hat", 4); put("key", 2); put("ring", 7)
put("hat", 9)                         # it was moved
print("The hat is on shelf", get("hat"))`,
        'If the name is there already, change its place and stop.',
        'pass                     # try: entry[1] = place; return ~> entry[1] = place; return',
        'The hat is on shelf 9',
      ),
      'The old hat was first on the string, so it was found first. Two truths are worse than one wrong one.',
    ),
  ],
  2896: [
    hands(
      'Crowds',
      'There are 24 places. The number on a guest is the place it wanted. Let them come, and then see how the other rules deal with the same guests.',
      sim(
        'dsCrowd',
        {},
        'Seat *20* guests so that nobody had to look more than *6* times.',
        'came>=20 most<=6',
      ),
      'The same 20 guests each time. Only the rule for “it’s taken” is different.',
    ),
    hands(
      'At ninety percent',
      'A table with 1,009 places gets 900 guests. This program counts how many doors they have to open on average.',
      python(
        `from random import seed, randrange
seed(4)
places = 1009
guests = [randrange(1_000_000) for _ in range(900)]

def doors_opened():
    taken, doors = [False] * places, 0
    for guest in guests:
        place = guest % places
        step = 1                      # try: 1 + guest % 1000
        doors += 1
        while taken[place]:
            place = (place + step) % places
            doors += 1
        taken[place] = True
    return doors

print("guests:", len(guests))
print("doors per guest:", round(doors_opened() / 900, 1))`,
        'Give every guest a step of its own: `1 + guest % 1000`.',
        'step = 1                      # try: 1 + guest % 1000 ~> step = 1 + guest % 1000',
        '/^doors per guest: [12]\\./',
      ),
      'Own steps break up the crowds. But each jump is a new trip to memory, so in practice many tables prefer step 1 and stay emptier.',
    ),
  ],
  2897: [
    hands(
      'The lamp is right there',
      'Hat, key and lamp all wanted door 2. Tap something to take it out, and then look for the lamp.',
      sim('dsGhost', {}, 'Take *two* things out and still find the *lamp*.', 'notes>=2 lamp>=1'),
      '“Empty” and “empty now” aren’t the same. The note makes the difference.',
    ),
    hands(
      'We don’t have a lamp',
      'In this program, the key is taken out, and the lamp can’t be found anymore. One sign is enough to repair it.',
      shapes(
        `lockers = [None, None, "hat", "key", "ring", "lamp", None, None]
home = {"hat": 2, "key": 2, "ring": 3, "lamp": 2}

def find(name):
    place = home[name]
    while lockers[place] is not None:
        if lockers[place] == name:
            return place
        place = (place + 1) % 8
    return "nowhere"

def remove(name):
    lockers[find(name)] = None        # try "†"

print("before:", find("lamp"))
remove("key")
show(lockers, "the key has been picked up")
print("after:", find("lamp"))`,
        'Leave a note, `"†"`, and not an empty place.',
        'lockers[find(name)] = None        # try "†" ~> lockers[find(name)] = "†"',
        'after: 5',
      ),
      'The search walks past the note, because it isn’t `None`. Nobody is called “†”, so nobody will ever find it by name.',
    ),
  ],
  2898: [
    hands(
      'When should everybody move?',
      'Each bar shows how many looks a hopeless search takes. Choose when to move to a larger table, and see what it costs in empty places.',
      sim(
        'dsLoad',
        {},
        'Without strings: at most *3* looks for a name that isn’t there, and at most *65%* empty places.',
        'open>=1 miss<=3 empty<=65',
      ),
      'These numbers were measured with 1,000 places and random guests. They’re close to what theory says.',
    ),
    hands(
      'Copying isn’t enough',
      'The table grows from four to eight places, and everything is copied to where it was. Afterward, two of three things can’t be found.',
      shapes(
        `lockers = [None] * 4

def home(name):
    return sum(ord(letter) for letter in name) % len(lockers)

def put(name):
    place = home(name)
    while lockers[place]:
        place = (place + 1) % len(lockers)
    lockers[place] = name

for name in ["hat", "key", "ring"]: put(name)
show(lockers, "four places")

old, lockers = lockers, [None] * 8
for place, name in enumerate(old):
    if name:
        lockers[place] = name         # try: put(name)
show(lockers, "eight places")

found = [n for n in ["hat", "key", "ring"] if lockers[home(n)] == n]
print("found at home:", len(found), "of 3")`,
        'Put each thing in again, so that its door is calculated anew.',
        'lockers[place] = name         # try: put(name) ~> put(name)',
        'found at home: 3 of 3',
      ),
      'The remainder depends on the size. New size, new doors.',
    ),
  ],
  2899: [
    hands(
      'Flip a bit',
      'The upper row is a name, written in bits. Tap one of them and see what happens to the number below. Its last three bits choose the locker.',
      sim(
        'dsMix',
        {},
        'Find a formula where one bit changes at least *6* others, and where at most *3* of 16 changes leave you behind the same door.',
        'changed>=6 same<=3',
      ),
      'The multiplication alone looks wild, but its lowest bits stay lazy. Folding the top down repairs that.',
    ),
    hands(
      'Listen, silent, enlist',
      'Eight words, sixteen lockers. The formula adds up the letters, and these words are made of the same ones.',
      js(
        `const words = ['listen', 'silent', 'enlist', 'tinsel',
  'stone', 'notes', 'onset', 'tones']

function numberOf(word) {
  let n = 0
  for (const letter of word) {
    n = n + letter.charCodeAt(0)         // try: n * 31 + ...
  }
  return n
}

const lockers = Array.from({ length: 16 }, () => [])
for (const word of words) lockers[numberOf(word) % 16].push(word)

lockers.forEach((list, door) => {
  if (list.length) console.log('door', door, '→', list.join(', '))
})
const used = lockers.filter((list) => list.length).length
console.log('doors in use:', used)`,
        'Multiply by `31` before you add, so that the position counts.',
        'n = n + letter.charCodeAt(0)         // try: n * 31 + ... ~> n = n * 31 + letter.charCodeAt(0)',
        '/^doors in use: [4-8]$/',
      ),
      'With the sum, only two doors were in use. Now the order matters, and the words go their own ways.',
    ),
  ],
  2900: [
    hands(
      'Your own dictionary',
      'This small class does what Python’s dictionary does. The formula is hidden, and the rest is here. It only moves when every last place is taken.',
      python(
        `class Dictionary:
    full = 1.0                         # try 2/3
    def __init__(self):
        self.table, self.count, self.looks = [None] * 8, 0, 0

    def door(self, name):
        place = number(name) % len(self.table)
        while self.table[place] and self.table[place][0] != name:
            place = (place + 1) % len(self.table)
            self.looks += 1
        return place

    def __setitem__(self, name, thing):
        place = self.door(name)
        self.count += self.table[place] is None
        self.table[place] = (name, thing)
        if self.count >= self.full * len(self.table): grow(self)

shelf_of = Dictionary()
for i in range(1000): shelf_of["thing " + str(i)] = i
print("found:", shelf_of.table[shelf_of.door("thing 77")])
print("extra looks:", shelf_of.looks)`,
        'Move when two thirds are taken, as Python does.',
        'full = 1.0                         # try 2/3 ~> full = 2/3',
        '/^extra looks: \\d{1,4}$/',
        number +
          `
def grow(d):
    old, d.table = d.table, [None] * (2 * len(d.table))
    for entry in old:
        if entry:
            d.table[d.door(entry[0])] = entry
`,
      ),
      'You could use this in a real program. Python’s own is the same idea, written in C and polished for thirty years.',
    ),
    hands(
      'Names that were picked on purpose',
      '“Aa” and “BB” get the same number when you multiply by 31. So somebody builds 256 names out of these two. Where do they all end up?',
      python(
        `names = [""]
for _ in range(8):
    names = [name + pair for name in names for pair in ("Aa", "BB")]

secret = 31              # try another odd number, such as 1021

def number(name):
    n = 0
    for letter in name:
        n = n * secret + ord(letter)
    return n

lockers = {}
for name in names:
    lockers.setdefault(number(name) % 251, []).append(name)

print("names:", len(names), "such as", names[5])
print("doors in use:", len(lockers))
print("longest string:", max(len(s) for s in lockers.values()))`,
        'Use a number that nobody outside knows.',
        'secret = 31              # try another odd number, such as 1021 ~> secret = 1021',
        '/^longest string: \\d$/',
      ),
      'With 31, all 256 share a door, and each new one walks past all the others. That’s how a few kilobytes can keep a server busy.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
