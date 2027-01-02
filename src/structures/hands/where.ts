import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, shapes } from '../../run/model.ts'

export default {
  2861: [
    hands(
      'Find tag 41',
      'This shelf counts how often you look at something. First in the order things came in, then sorted, where each look throws away half.',
      shapes(
        `tags = [17, 52, 88, 23, 70, 8, 64, 97, 41]
shelf = Shelf(tags)                      # try sorted(tags)

def walk(wanted):
    for place in range(len(shelf)):
        if shelf[place] == wanted:       # one look
            return place

def halve(wanted):
    left, right = 0, len(shelf) - 1
    while left <= right:
        middle = (left + right) // 2
        tag = shelf[middle]              # one look
        if tag == wanted:
            return middle
        if tag < wanted: left = middle + 1
        else: right = middle - 1

place = walk(41)                         # and halve(41)
show(shelf, found=place)
print("looks:", shelf.looks)`,
        'Sort the tags and search with `halve` instead of `walk`.',
        'Shelf(tags)         ~> Shelf(sorted(tags)) \nplace = walk(41)  ~> place = halve(41) ',
        '/^looks: [1-4]$/',
      ),
      'The things are the same. Only because they’re in order can one look tell you something about all the others.',
    ),
    hands(
      'A day at the office',
      'There are 1,000 things in the office. Set how often people bring something and what they ask for, and see which way of keeping things costs the fewest steps.',
      sim(
        'dsOffice',
        {},
        'Find a day on which the *sorted shelf* wins, with at least *50 visits*.',
        'best>=2 best<=2 visits>=50',
      ),
      'As soon as people ask for lists, lockers lose their charm. Whoever builds the shelf has to know the questions.',
    ),
  ],
  2862: [
    hands(
      'Ask for the house number',
      'In C, `&` means “the address of”. Three tags stand side by side. How far apart are their addresses?',
      c(
        `#include <stdio.h>

int main() {
    int tags[3] = {17, 52, 41};          /* try: long */

    for (int i = 0; i < 3; i++) {
        long far = (char *)&tags[i] - (char *)&tags[0];
        printf("place %d holds %d, ", i, (int)tags[i]);
        printf("%ld bytes from the start\\n", far);
    }
    printf("one tag needs %d bytes\\n", (int)sizeof(tags[0]));
    return 0;
}`,
        'Turn the tags into long numbers. Change `int tags` to `long tags`.',
        'int tags[3] ~> long tags[3]',
        'one tag needs 8 bytes',
      ),
      'Place 2 is two steps of four bytes from the start, and now two steps of eight. Nobody had to search for it.',
    ),
    hands(
      'Boxes with house numbers',
      'Put two letters and two numbers into memory. The red boxes are gaps that nobody can use.',
      sim('dsStreet', {}, 'Get all *four* into *12 bytes*.', 'bytes<=12 placed>=4'),
      'Big things first or small things together: both keep the gaps small. In C, you choose the order. In Python, you don’t see any of this.',
    ),
  ],
  2863: [
    hands(
      'Swap the back room',
      'The counter only calls `put` and `get`. Behind the curtain, `Row` walks along a list. `Lockers` uses a dictionary. Exchange them, and leave the counter alone.',
      python(
        `class Row:
    def __init__(self): self.rows, self.steps = [], 0
    def put(self, tag, thing): self.rows.append((tag, thing))
    def get(self, tag):
        for number, thing in self.rows:
            self.steps += 1
            if number == tag: return thing

class Lockers:
    def __init__(self): self.at, self.steps = {}, 0
    def put(self, tag, thing): self.at[tag] = thing
    def get(self, tag):
        self.steps += 1
        return self.at.get(tag)

room = Row()                 # change this one word

# The counter. It doesn't know what's behind the curtain.
for tag in range(1000):
    room.put(tag, "thing " + str(tag))
print(room.get(5), "/", room.get(998))
print("steps:", room.steps)`,
        'Put lockers behind the curtain.',
        'room = Row()  ~> room = Lockers()  ',
        '/^steps: 2$/',
      ),
      'Same answers, five hundred times fewer steps, and not one line of the counter had to change.',
    ),
    hands(
      'Somebody reached through the curtain',
      'In JavaScript, a `#` in front of a name locks the door. Without it, one part of the program helps itself to the back room and breaks it.',
      js(
        `class Shelf {
  tags = []                       // try #tags
  put(tag) {
    this.tags.push(tag)           // and this.#tags
    this.tags.sort((a, b) => a - b)
  }
  smallest() { return this.tags[0] }
}
const shelf = new Shelf()
shelf.put(41); shelf.put(17); shelf.put(52)

try {
  shelf.tags.unshift(99)          // somebody in a hurry
} catch (problem) {
  console.log('The door is locked.')
}
console.log('smallest tag:', shelf.smallest())`,
        'Lock the back room: write `#tags` in the class, in all four places.',
        'tags = []         ~> #tags = []        \nthis.tags ~> this.#tags\nthis.tags ~> this.#tags\nthis.tags ~> this.#tags',
        '/smallest tag: 17/',
      ),
      'The smallest tag was 99, because nobody sorted after that. Behind a locked door, the promise stays true.',
    ),
  ],
  2864: [
    hands(
      'Three counts, one pattern',
      'Count the looks for a tag that isn’t there, with 10, 20 and 40 things. What happens when the shelf doubles?',
      python(
        `from bisect import bisect_left

def looks_in_a_row(things):
    return things                # every single one

def looks_when_sorted(things):
    looks = 0
    while things:                # half of it is left each time
        things //= 2
        looks += 1
    return looks

count = looks_in_a_row           # try looks_when_sorted
for things in [10, 20, 40, 80]:
    print(things, "things:", "#" * count(things), count(things))
print("looks for a million:", count(1_000_000))`,
        'Count the sorted shelf instead.',
        'count = looks_in_a_row    ~> count = looks_when_sorted',
        '/looks for a million: 20/',
      ),
      'Doubling the shelf doubles the first count. In the second one, it adds a single look.',
    ),
    hands(
      'Where’s the worst place?',
      'A shelf with eight things, and a search from left to right. Every look is drawn. Where does a tag have to be so that it takes the longest?',
      shapes(
        `shelf = Shelf([17, 52, 41, 88, 23, 70, 8, 64])
wanted = 17                  # try another tag

watch(shelf, looks=True)     # a picture for every look
for place in range(len(shelf)):
    if shelf[place] == wanted:
        say("Found it in place " + str(place))
        break
else:
    say("It isn't here, and now we know for sure")
print("looks:", shelf.looks)`,
        'Look for a tag that takes all eight looks.',
        'wanted = 17 ~> wanted = 64',
        '/^looks: 8$/',
      ),
      'The last one, or one that isn’t there. “It isn’t here” is the most expensive answer a plain row can give.',
    ),
  ],
  2865: [
    hands(
      'Fill the office',
      'Each row is a way of working, and the time it needs at a billion steps per second. Add more things until the last row is hopeless.',
      sim(
        'dsGrowth',
        {},
        'Find a size where comparing *everybody with everybody* takes at least *10 minutes*, and all others less than *a second*.',
        'slow>=600 rest<=1',
      ),
      'A million things isn’t much for a computer. Comparing each with each is a trillion steps, and that’s a lot.',
    ),
    hands(
      'The loop you don’t see',
      'Bram compares a new delivery with the list of things people have reported missing. It’s one loop. Or is it?',
      python(
        `class Row(list):                 # a list that counts its looks
    looks = 0
    def __contains__(self, tag):
        for other in self:
            Row.looks += 1
            if other == tag: return True
        return False

missing = Row(range(0, 2000, 2))
arrived = range(1000)

def matches(known):
    return sum(1 for tag in arrived if tag in known)

print(matches(missing), "can be given back")   # try set(missing)
print("looks:", Row.looks or len(arrived))`,
        'Turn the list into a set before the search: `matches(set(missing))`.',
        'matches(missing), ~> matches(set(missing)),',
        '/^looks: 1000$/',
      ),
      'The word `in` was hiding 625,250 looks. With a set, each of the thousand questions takes about one.',
    ),
  ],
  2866: [
    hands(
      'Eight for one trip',
      'Sixty-four numbers are stored row by row, and each trip to memory brings a whole row. Read them in both directions and count the trips.',
      sim(
        'dsHandful',
        {},
        'Read all 64 numbers *column by column* with only *eight trips*.',
        'columns>=1 trips<=8 read>=64',
      ),
      'The cache has to hold all eight rows at once. Turning the two loops around would have been free.',
    ),
    hands(
      'Turn the loops around',
      'C keeps the rows of a table side by side. This program adds up 512 × 512 numbers, and a small model of a cache counts how often it had to go to memory.',
      c(
        `#include <stdio.h>
#define SIZE 512
int last[64], trips = 0;

void look(int number) {             /* eight numbers per line */
    int line = number / 8, place = line % 64;
    if (last[place] != line + 1) { trips++; last[place] = line + 1; }
}

int main() {
    for (int a = 0; a < SIZE; a++)
        for (int b = 0; b < SIZE; b++) {
            int row = b, column = a;      /* try row = a, column = b */
            look(row * SIZE + column);
        }
    printf("numbers: %d\\n", SIZE * SIZE);
    printf("trips: %d\\n", trips);
    return 0;
}`,
        'Walk along the rows: `row = a, column = b`.',
        'row = b, column = a;     ~> row = a, column = b;     ',
        'trips: 32768',
      ),
      'Each number is still read once. But now only every eighth look is a trip.',
    ),
  ],
  2867: [
    hands(
      'Hang up the card',
      'The function `check` is the card on the wall. It complains the moment the tags stop going up. Right now, `put` breaks the promise.',
      shapes(
        `shelf = Shelf([12, 23, 41, 52])

def check():
    tags = shelf._a
    for left, right in zip(tags, tags[1:]):
        assert left <= right, f"{left} is in front of {right}"

def put(tag):
    place = len(shelf)               # try 0 and a loop
    shelf.insert(place, tag)
    show(shelf, put=place)
    check()

for tag in [60, 31, 8]:
    put(tag)
print("All tags go up.")`,
        'Find the right place: count the tags that are smaller than the new one.',
        'place = len(shelf)               # try 0 and a loop ~> place = sum(1 for t in shelf._a if t < tag)',
        '/All tags go up/',
      ),
      'The check pointed at 31, right when it happened. Without it, you’d have found out at the counter.',
    ),
    hands(
      'The umbrella that’s right there',
      'Somebody has put tag 60 in the wrong place. The search trusts the order, and walks past a tag that’s on the shelf.',
      shapes(
        `tags = [12, 17, 60, 23, 31, 41, 52]
# tags.sort()                       # try this line
shelf = Shelf(tags)

def find(wanted):
    left, right = 0, len(shelf) - 1
    while left <= right:
        middle = (left + right) // 2
        tag = shelf[middle]
        show(shelf, left=left, right=right)
        if tag == wanted: return "found"
        if tag < wanted: left = middle + 1
        else: right = middle - 1
    return "not here"

print("60:", find(60))
print("17:", find(17))`,
        'Repair the order before the search. Take the `#` away from `tags.sort()`.',
        '# tags.sort() ~> tags.sort()',
        '/60: found/',
      ),
      'The program for the search was right the whole time. It relied on a promise that somebody else had broken.',
    ),
  ],
  2868: [
    hands(
      'Three drawers, three questions',
      'Choose how each drawer is kept. Green means that no other way is cheaper for it.',
      sim('dsMorning', {}, 'Get through the morning in at most *2,100 steps*.', 'steps<=2100'),
      'Lockers for the umbrellas, a plain row for the broken things, a sorted shelf for the lists. No single way would have been good enough for all three.',
    ),
    hands(
      'Two shelves for the same things',
      'The office gets single questions and lists. It keeps every thing twice, in lockers and in a sorted row, and has to change both of them each time.',
      shapes(
        `from bisect import insort, bisect_left

by_tag = {41: "hat", 17: "key", 88: "bag", 23: "drum"}
in_order = sorted(by_tag)

def put(tag, thing):
    by_tag[tag] = thing
    # change this line: insort(in_order, tag)

def between(low, high):
    i = bisect_left(in_order, low)
    while i < len(in_order) and in_order[i] <= high:
        yield by_tag[in_order[i]]
        i += 1

put(31, "lamp")
show(by_tag, in_order=in_order)
print("tag 31:", by_tag[31])
print("20 to 45:", ", ".join(between(20, 45)))`,
        'The lamp is missing from the list. Put its tag into `in_order` as well.',
        '# change this line: insort(in_order, tag) ~> insort(in_order, tag)',
        '/20 to 45: drum, lamp, hat/',
      ),
      'The lockers knew about the lamp, and the list didn’t. If you keep something twice, “both always say the same” is the card on the wall.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
