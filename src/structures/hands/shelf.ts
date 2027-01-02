import { hands, sim, type Page } from '../../read/model.ts'
import { c, python, shapes } from '../../run/model.ts'

export default {
  2869: [
    hands(
      'Build your own array',
      'Here’s the street: 24 boxes. Your array starts at box 4, and every place is two boxes wide. One line decides where place `i` is.',
      shapes(
        `street = [0] * 24
start, wide = 4, 2

def box(place):
    return start + place             # try: + place * wide

def put(place, number):
    street[box(place)] = number // 256     # the large half
    street[box(place) + 1] = number % 256  # the small half

def get(place):
    return street[box(place)] * 256 + street[box(place) + 1]

for place, number in enumerate([300, 41, 1000, 7]):
    put(place, number)

show(street, place_0=box(0), place_3=box(3))
print("place 0:", get(0))
print("place 2:", get(2))`,
        'The places lie on top of each other. Multiply `place` by `wide`.',
        'return start + place             # try: + place * wide ~> return start + place * wide',
        '/place 0: 300\\nplace 2: 1000/',
      ),
      'Every place has its own two boxes now, and finding one is still a single calculation.',
    ),
    hands(
      'Next door lives somebody else',
      'In C, nobody checks the place. Four lamps and four hats stand side by side on the same street. What happens when you put a lamp in place 4?',
      c(
        `#include <stdio.h>

int street[8] = {1, 1, 1, 1, 7, 7, 7, 7};
int *lamps = street;             /* four places, 0 to 3 */
int *hats = street + 4;          /* right behind them */

void put_lamp(int place, int lamp) {
    if (place < 8)               /* change this to 4 */
        lamps[place] = lamp;
    else
        printf("There is no place %d\\n", place);
}

int main() {
    put_lamp(2, 5);
    put_lamp(4, 99);
    printf("last lamp: %d\\n", lamps[3]);
    printf("first hat: %d\\n", hats[0]);
    return 0;
}`,
        'Save the hat. Only allow places smaller than `4`.',
        'if (place < 8)               /* change this to 4 */ ~> if (place < 4)',
        'first hat: 7',
      ),
      'A single comparison stands between your lamps and everybody else’s memory. Python does it for you, with every look.',
    ),
  ],
  2870: [
    hands(
      'Who has to move?',
      'Tap a thing to put something new in front of it, or tap the empty place at the end. Yellow ones had to move.',
      sim(
        'dsMiddle',
        {},
        'Put in *three* new things with at most *three moves* in total.',
        'put>=3 moves<=3',
      ),
      'The further to the right, the cheaper. At the very end, it’s free.',
    ),
    hands(
      'Two fingers, one walk',
      'All the broken umbrellas have to go. This program takes them out one by one, and everybody behind them moves each time. Count the moves.',
      shapes(
        `shelf = Shelf("ok ok broken ok broken ok broken ok".split())

def one_by_one(shelf):
    while "broken" in shelf:
        shelf.pop(shelf.index("broken"))

def two_fingers(shelf):
    write = 0
    for read in range(len(shelf)):
        if shelf[read] != "broken":
            if write != read:
                shelf[write] = shelf[read]
            write += 1
    while len(shelf) > write:
        shelf.pop()

watch(shelf)
one_by_one(shelf)                 # try two_fingers
print("moves:", shelf.moves)`,
        'Use `two_fingers` instead.',
        'one_by_one(shelf)                 # try two_fingers ~> two_fingers(shelf)',
        '/^moves: [1-5]$/',
      ),
      'Each one that stays moves at most once. With a thousand broken umbrellas, that’s the difference between a second and a blink.',
    ),
  ],
  2871: [
    hands(
      'How should it grow?',
      'Each bar is one new thing. Green ones went straight in. For the red ones, everybody had to move to a larger shelf first.',
      sim(
        'dsGrow',
        {},
        'Put in *48* things with at most *1.5 moves* per thing, and at most *20* places empty at the end.',
        'n>=48 each<=1.5 empty<=20',
      ),
      'Doubling needs few moves. Growing by half wastes less, but moves more often. Real libraries choose something in between.',
    ),
    hands(
      'Write your own list',
      'Underneath is a shelf that can’t grow. `add` checks whether it’s full, and asks for a new one. Right now, the new one has just one place more.',
      shapes(
        `class MyList:
    def __init__(self):
        self.shelf, self.length, self.moved = [None], 0, 0

    def add(self, thing):
        if self.length == len(self.shelf):
            self.grow(len(self.shelf) + 1)      # try * 2
        self.shelf[self.length] = thing
        self.length += 1

    def grow(self, room):
        larger = [None] * room
        for place in range(self.length):
            larger[place] = self.shelf[place]
            self.moved += 1
        self.shelf = larger

mine = MyList()
for thing in "hat key bag ring lamp drum kite book".split():
    mine.add(thing)
    show(mine.shelf, next=mine.length)
print("moved:", mine.moved)`,
        'Double the room each time.',
        'self.grow(len(self.shelf) + 1)      # try * 2 ~> self.grow(len(self.shelf) * 2)',
        '/^moved: 7$/',
      ),
      '28 moves have become 7. With a million things, it would be 500 billion against one million.',
    ),
  ],
  2872: [
    hands(
      'Pay into the jar',
      'Every new thing pays a few coins. Carrying it in costs one, and each thing that moves costs one more. Will the jar always have enough?',
      sim(
        'dsCoins',
        {},
        'Find the *smallest* price with which the jar never runs dry, for *33* things.',
        'pay<=3 n>=33 low>=0',
      ),
      'With two coins, it goes wrong at the third thing already. Three are enough for 33 things, and for 33 million as well.',
    ),
    hands(
      'Look at Python’s own list',
      'Python’s list grows by itself. `room_of` follows the rule from its source code and says how many places the list has right now. By how much does it grow?',
      python(
        `things, moves, last = [], 0, 0

for number in range(200):               # try 20_000
    things.append(number)
    room = room_of(things)
    if room != last:                    # everybody has moved
        moves += 1
        if moves <= 12:
            print("move", moves, "at thing", number + 1, "→ room", room)
        last = room

print("things:", len(things))
print("moves:", moves)
print("moves per 1,000 things:", round(moves * 1000 / len(things)))`,
        'Put in `20_000` things. How many more moves does it take?',
        'range(200):               # try 20_000 ~> range(20_000):',
        'things: 20000',
        `_rooms = [0]
def room_of(things):
    # CPython 3.13, Objects/listobject.c: an eighth more, plus six, rounded down to a multiple of 4
    n = len(things)
    if n > _rooms[0]:
        _rooms[0] = (n + (n >> 3) + 6) & ~3
    return _rooms[0]`,
      ),
      'A hundred times as many things, and only a few dozen extra moves. That’s what growing by a factor does.',
    ),
  ],
  2873: [
    hands(
      'In and out, all day',
      'The shelf is exactly full. Let one thing in and out again, ten times, and watch the count of moves. Then change the rule.',
      sim(
        'dsShrink',
        {},
        'With at least *20 visits*, get by with at most *10 moves*.',
        'visits>=20 moved<=10',
      ),
      'With the gap between the two borders, the same twenty visits cost one move instead of twenty.',
    ),
    hands(
      'Two borders instead of one',
      'This list doubles when it’s full and halves when it’s half empty. At the border, one customer comes and goes ten times.',
      python(
        `class MyList:
    def __init__(self): self.length, self.room, self.moved = 0, 1, 0
    def resize(self, room):
        self.moved += self.length
        self.room = room
    def add(self):
        if self.length == self.room: self.resize(self.room * 2)
        self.length += 1
    def remove(self):
        self.length -= 1
        if self.length <= self.room / 2:     # try / 4
            self.resize(max(1, self.room // 2))

shelf = MyList()
for _ in range(1024): shelf.add()
before = shelf.moved
for _ in range(10):
    shelf.add()
    shelf.remove()
print("moved by ten visits:", shelf.moved - before)`,
        'Only shrink when the shelf is down to a quarter.',
        'self.length <= self.room / 2:     # try / 4 ~> self.length <= self.room / 4:',
        'moved by ten visits: 1024',
      ),
      'One move at the first visit, and then silence. Before, everybody moved twenty times.',
    ),
  ],
  2874: [
    hands(
      'Throw half of it away',
      'Fifteen tags lie face down, in order. Tap one to look at it. Whatever is impossible after that turns gray by itself.',
      sim(
        'dsHalve',
        {},
        'Find out for sure whether tag *50* is here, with at most *four looks*.',
        'wanted>=50 wanted<=50 looks<=4 sure>=1',
      ),
      'You’ve proved that something isn’t there, and eleven of fifteen tags are still face down.',
    ),
    hands(
      'The first of many',
      'Five umbrellas came in on day 20. The search finds *one* of them, but we want the *first*. Change what happens when it hits a 20.',
      shapes(
        `days = Shelf([3, 8, 20, 20, 20, 20, 20, 31, 35])
wanted = 20

low, high = 0, len(days)
while low < high:
    middle = (low + high) // 2
    day = days[middle]
    show(days, low=low, high=high)
    if day == wanted:
        low = middle              # try high = middle
        break                     # and go on searching
    elif day < wanted:
        low = middle + 1
    else:
        high = middle

print("first one in place", low)
print("looks:", days.looks)`,
        'A hit is no reason to stop. Set `high = middle`, and write `continue` instead of `break`.',
        'low = middle              # try high = middle ~> high = middle\nbreak                     # and go on searching ~> continue',
        'first one in place 2',
      ),
      'The right border moves to the hit, and the search goes on to the left. `bisect_left` in Python does just that.',
    ),
  ],
  2875: [
    hands(
      'Fold the shelf',
      'The same 24 things, above as a table, below as they lie in memory. Change the width, and tap a box.',
      sim(
        'dsFold',
        {},
        'Make place *17* land in *row 2, column 1*.',
        'place>=17 place<=17 row>=2 row<=2 column>=1 column<=1',
      ),
      'Nothing in memory has moved. Only the width in the formula is different.',
    ),
    hands(
      'The snake that crawls through walls',
      'A game board with 5 columns, stored as one flat list. The snake goes right, four times. Something’s wrong at the edge.',
      shapes(
        `wide, high = 5, 4
board = ["·"] * (wide * high)

def right_of(place):
    at_the_edge = False            # try place % wide == wide - 1
    return None if at_the_edge else place + 1

def draw(note):
    rows = [board[r * wide:(r + 1) * wide] for r in range(high)]
    show_grid(rows, note)

place = 1 * wide + 2               # row 1, column 2
for step in range(4):
    board[place] = str(step)
    draw("step " + str(step))
    place = right_of(place)
    if place is None:
        print("The wall is in the way after step", step)
        break
else:
    print("The snake is in row", place // wide)`,
        'Notice the edge: it’s the last column, so `place % wide == wide - 1`.',
        'at_the_edge = False            # try place % wide == wide - 1 ~> at_the_edge = place % wide == wide - 1',
        'The wall is in the way after step 2',
      ),
      'In memory, place 10 comes right after place 9. Only you know that there’s a wall between them.',
    ),
  ],
  2876: [
    hands(
      'The last one fills the gap',
      'Umbrella `b` is picked up. So far, everybody behind it moves over. The order doesn’t matter to anybody.',
      shapes(
        `shelf = Shelf("a b c d e f g h".split())

def take_out(place):
    thing = shelf[place]
    while place < len(shelf) - 1:        # everybody moves
        shelf[place] = shelf[place + 1]
        place += 1
    shelf.pop()
    return thing

def swap_out(place):
    thing, last = shelf[place], shelf.pop()
    if place < len(shelf):
        shelf[place] = last              # only one moves
    return thing

watch(shelf)
print("taken:", take_out(1))             # try swap_out
print("moves:", shelf.moves)`,
        'Use `swap_out`.',
        'take_out(1))             # try swap_out ~> swap_out(1))',
        '/^moves: 1$/',
      ),
      'One move, no matter whether there are eight umbrellas or eight million.',
    ),
    hands(
      'The expired ticket',
      'Each ticket is a place and a generation. Ada’s umbrella was picked up, and Ben got the same place. Then somebody shows Ada’s old ticket.',
      shapes(
        `places, free = [None] * 4, [3, 2, 1, 0]
generation = [0] * 4             # goes up when a place is freed

def bring(umbrella):
    place = free.pop()
    places[place] = umbrella
    return (place, generation[place])

def fetch(ticket):
    place, born = ticket
    # change: if born != generation[place]: return "expired"
    umbrella, places[place] = places[place], None
    generation[place] += 1
    free.append(place)
    return umbrella

ada = bring("red")
fetch(ada)
ben = bring("blue")
show(places, generation=generation)
print("Ada's old ticket gets:", fetch(ada))
print("Ben gets:", fetch(ben))`,
        'Compare the generations before you hand anything out.',
        '# change: if born != generation[place]: return "expired" ~> if born != generation[place]: return "expired"',
        '/old ticket gets: expired\\nBen gets: blue/',
      ),
      'The same place, but another generation. Game engines hand out tickets like this for everything that moves.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
