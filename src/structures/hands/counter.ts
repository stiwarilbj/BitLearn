import { hands, sim, type Page } from '../../read/model.ts'
import { c, python, shapes } from '../../run/model.ts'

export default {
  2885: [
    hands(
      'Do the brackets match?',
      'Opening brackets go onto the pile, and closing ones take the top off. This program has overlooked something: the last text is missing a bracket.',
      shapes(
        `partner = {")": "(", "]": "[", "}": "{"}

def matches(text):
    pile = []
    for sign in text:
        if sign in "([{":
            pile.append(sign)
        elif sign in partner:
            if not pile or pile.pop() != partner[sign]:
                return False
        show(pile, "after " + sign)
    return True                 # try: len(pile) == 0

for text in ["([]{})", "([)]", "(()"]:
    print(text, "→", "fine" if matches(text) else "broken")`,
        'If something is left on the pile, it isn’t fine. Return `len(pile) == 0`.',
        'return True                 # try: len(pile) == 0 ~> return len(pile) == 0',
        '/^\\(\\(\\) → broken$/',
      ),
      'The pile remembers what’s still open. At the end, nothing may be.',
    ),
    hands(
      'How deep does it go?',
      'A box contains a box, which contains a box. The function calls itself for each one, and every call puts a slip onto the computer’s own pile. How long does that go well?',
      python(
        `box = None
for _ in range(50_000):
    box = [box]                      # a box in a box in a box

def count_by_calling(box):
    return 0 if box is None else 1 + count_by_calling(box[0])

def count_with_a_pile(box):
    pile, boxes = [box], 0           # our own pile
    while pile:
        box = pile.pop()
        if box is not None:
            boxes += 1
            pile.append(box[0])
    return boxes

try:
    print("boxes:", count_by_calling(box))     # try the pile
except RuntimeError:
    print("The pile of calls is full.")
    print("boxes: unknown")`,
        'Count with your own pile. Use `count_with_a_pile`.',
        'count_by_calling(box))     # try the pile ~> count_with_a_pile(box))',
        'boxes: 50000',
      ),
      'The same idea, but your own pile may grow as large as memory allows. The pile of calls is much smaller.',
    ),
  ],
  2886: [
    hands(
      'Two piles',
      'Add a few things, undo, and redo. Then undo something and add something new, and look at the lower pile.',
      sim(
        'dsUndo',
        {},
        'End up with *hat, ring, key* in this order, after at least *two* steps back.',
        'right>=1 back>=2',
      ),
      'Redo only works until you do something new.',
    ),
    hands(
      'A future that shouldn’t exist',
      'This editor can undo and redo. But after undoing, somebody types something new and then presses redo. What comes back?',
      shapes(
        `text, done, undone = [], [], []

def write(word):
    text.append(word)
    done.append(word)
    # change this line: undone.clear()

def undo():
    undone.append(done.pop())
    text.pop()

def redo():
    if undone:
        done.append(undone.pop())
        text.append(done[-1])

write("the"); write("green"); write("hat")
undo(); undo()
write("blue")
show(done=done, undone=undone)
redo()
print("text:", " ".join(text))`,
        'Throw the undone pile away as soon as something new is written.',
        '# change this line: undone.clear() ~> undone.clear()',
        '/^text: the blue$/',
      ),
      '“The blue green” was never written by anybody. It’s a mixture of two different futures.',
    ),
  ],
  2887: [
    hands(
      'Who carries the people?',
      'Six people are served, first from a list whose front is emptied each time, then with a mark that moves. The shelf counts every move.',
      shapes(
        `names = "Ada Ben Cleo Dan Eve Finn".split()

def move_everybody():
    line = watch(Shelf(names))
    while len(line) > 0:
        line.pop(0)
    return line.moves

def move_the_mark():
    line, front = Shelf(names), 0
    while front < len(line):
        line[front] = None           # free the place
        front += 1
        show(line, front=front)
    return line.moves

print("moves:", move_everybody())    # try move_the_mark`,
        'Use `move_the_mark`.',
        'move_everybody())    # try move_the_mark ~> move_the_mark())',
        '/^moves: 6$/',
      ),
      'Six people make 15 moves, and six thousand make 18 million. With the mark, it’s one for each person.',
    ),
    hands(
      'A line made of string',
      'Two addresses are enough: the first piece and the last. It works well, until the line has been empty once.',
      shapes(
        `class Person: next = None
first = last = None

def arrive(name):
    global first, last
    new = Person(); new.name = name
    if first is None: first = new
    else: last.next = new
    last = new

def serve():
    global first, last
    name, first = first.name, first.next
    # change: if first is None: last = None
    return name

arrive("Ada"); serve()            # now the line is empty
print("last:", last.name if last else "nobody")
arrive("Ben"); arrive("Cleo")
show(first, last=last)
print("served:", serve(), serve())`,
        'When the line is empty, nobody is last either.',
        '# change: if first is None: last = None ~> if first is None: last = None',
        'last: nobody',
      ),
      'Ada had left long ago, and `last` still held on to the old piece. Nothing broke this time. Somebody who relies on `last` would have been in for a surprise.',
    ),
  ],
  2888: [
    hands(
      'Around the table',
      'Eight places in a ring, and below it the same eight places in memory. Let people arrive and be served until the line runs past the end.',
      sim(
        'dsLine',
        {},
        'Get the line to go *past the end* of the shelf, with at least *four* people waiting.',
        'round>=1 waiting>=4',
      ),
      'To the marks, it’s one line. Only in memory is it cut in two.',
    ),
    hands(
      'The wall at place 6',
      'Six places, and people keep coming and going. At some point, the next place would be number 6, and that one doesn’t exist.',
      shapes(
        `ring = [None] * 6
first, count = 0, 0

def arrive(name):
    global count
    place = first + count              # try (first + count) % 6
    ring[place] = name
    count += 1

def serve():
    global first, count
    name, ring[first] = ring[first], None
    first = (first + 1) % len(ring)
    count -= 1
    return name

for name in "Ada Ben Cleo Dan Eve Finn Gus Hal".split():
    arrive(name)
    if count > 3:
        serve()
    show(ring, first=first)
print("still waiting:", count)`,
        'Go around the corner: take the remainder of the division by `6`.',
        'place = first + count              # try (first + count) % 6 ~> place = (first + count) % 6',
        'still waiting: 3',
      ),
      'Gus sits in place 0 now, where Ada was. Eight people have been here, and nobody was moved.',
    ),
  ],
  2889: [
    hands(
      'What does the program know?',
      'Four places in a ring. Fill them all and look at the two marks. Then choose what else the program should remember.',
      sim(
        'dsFull',
        {},
        'Get *four* people inside so that the program knows for sure that it’s full.',
        'waiting>=4 sure>=1',
      ),
      'A count or two growing numbers will do. The empty place is a fine solution, but it stops at three.',
    ),
    hands(
      'Two numbers that only go up',
      'In C, such rings are tiny and quick. With eight places, `& 7` is the same as the remainder of 8. But this one mistakes full for empty.',
      c(
        `#include <stdio.h>
#define SIZE 8
int ring[SIZE];
unsigned came = 0, left = 0;             /* they only go up */

int empty() {
    return (came & 7) == (left & 7);     /* try: came == left */
}
void arrive(int person) { ring[came++ & 7] = person; }
int serve() { return ring[left++ & 7]; }

int main() {
    for (int person = 1; person <= 8; person++)
        arrive(person);
    printf("came %u, left %u\\n", came, left);

    int served = 0;
    while (!empty()) { serve(); served++; }
    printf("served: %d of 8\\n", served);
    return 0;
}`,
        'Compare the numbers themselves, not the places.',
        'return (came & 7) == (left & 7);     /* try: came == left */ ~> return came == left;',
        'served: 8 of 8',
      ),
      'Eight people were waiting, and the program went home. The places were the same, but the numbers weren’t.',
    ),
  ],
  2890: [
    hands(
      'Turn it over',
      'People arrive on the upper pile and are served from the lower one. Red bars are the moments when the pile was turned over.',
      sim(
        'dsTwo',
        {},
        'Serve *five* people so that one of them has to wait for at least *six* steps.',
        'served>=5 worst>=6',
      ),
      'One long step, and then a row of short ones. On average, it stays below three, no matter what you do.',
    ),
    hands(
      'Turned over too early',
      'Three people arrive, one is served, and two more arrive. Something is wrong with the order.',
      shapes(
        `arriving, serving = [], []

def arrive(name):
    arriving.append(name)

def serve():
    if True:                         # try: if not serving
        while arriving:
            serving.append(arriving.pop())
    show(arriving=arriving, serving=serving)
    return serving.pop()

order = []
for name in ["Ada", "Ben", "Cleo"]: arrive(name)
order.append(serve())
for name in ["Dan", "Eve"]: arrive(name)
while arriving or serving:
    order.append(serve())
print("served:", " ".join(order))`,
        'Only turn it over when the pile for serving is empty.',
        'if True:                         # try: if not serving ~> if not serving:',
        'served: Ada Ben Cleo Dan Eve',
      ),
      'Dan and Eve had jumped the line, because they landed on top of Ben and Cleo.',
    ),
  ],
  2891: [
    hands(
      'Grow in both directions',
      'Each block has four places. Yellow are the two ends. Put things in and take them out on both sides.',
      sim(
        'dsEnds',
        {},
        'Spread a line over *three blocks*, and let the first two people (1 and 2) go home.',
        'blocks>=3 early>=1',
      ),
      'When a block is empty, it’s given back. Nobody had to move for any of this.',
    ),
    hands(
      'The longest wait of the last three',
      'For each new waiting time, the screen shows the longest of the last three. The deque only keeps those that can still win. But old ones stay forever.',
      shapes(
        `from collections import deque
minutes = [4, 9, 2, 5, 3, 7, 1]
best = deque()                       # places, largest wait first
screen = []

for now, wait in enumerate(minutes):
    while best and minutes[best[-1]] <= wait:
        best.pop()                   # smaller and older: no chance
    best.append(now)
    # change: if best[0] <= now - 3: best.popleft()
    show(minutes, best=[minutes[p] for p in best], now=now)
    screen.append(minutes[best[0]])

print("screen:", *screen)`,
        'Whoever is older than three minutes leaves on the left.',
        '# change: if best[0] <= now - 3: best.popleft() ~> if best[0] <= now - 3: best.popleft()',
        'screen: 4 9 9 9 5 7 7',
      ),
      'The 9 had stayed on the screen all day. Each number goes in once and out once, so the whole thing takes one walk.',
    ),
  ],
  2892: [
    hands(
      'The rule at the door',
      'Five people can be served each minute, and everyone gives up after ten minutes. Change how many arrive, and choose a rule.',
      sim(
        'dsNoon',
        {},
        'At least *seven* arrive per minute, *300* are served in time, and *nobody* is left waiting for nothing.',
        'come>=7 happy>=300 late<=0 gone<=0',
      ),
      'Fifty places are exactly ten minutes. One rule at the door, and the counter is useful again.',
    ),
    hands(
      'Number 41, please',
      'Two people arrive each minute, and one is served. After ten minutes of waiting, a person is gone, but the number stays in line. How many are really helped?',
      python(
        `from collections import deque
room = 1000                       # try 10

line, helped, nobody_there = deque(), 0, 0
for minute in range(120):
    for _ in range(2):
        if len(line) < room:
            line.append(minute)   # when this person came
    came = line.popleft()
    if minute - came <= 10:
        helped += 1
    else:
        nobody_there += 1         # gone long ago

print("numbers called:", helped + nobody_there)
print("nobody there:", nobody_there)
print("helped:", helped)`,
        'Only let `10` people wait.',
        'room = 1000                       # try 10 ~> room = 10',
        'helped: 120',
      ),
      'The same work, the same two hours, and six times as many people helped. A line needs an end.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
