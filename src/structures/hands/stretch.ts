import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, shapes, sql } from '../../run/model.ts'

const nodes = `class Node:
    def __init__(self, first, last, left=None, right=None):
        self.first, self.last, self.left, self.right = first, last, left, right

def build(found, first=0, last=None):
    if last is None:
        last = len(found) - 1
    if first == last:
        node = Node(first, last)
        node.sum = found[first]
        return node
    middle = (first + last) // 2
    node = Node(first, last, build(found, first, middle), build(found, middle + 1, last))
    node.sum = node.left.sum + node.right.sum
    return node

def inside(node, first, last):
    if first <= node.first and node.last <= last:
        node.end = True
        return True
    return False

def outside(node, first, last):
    return last < node.first or node.last < first`

export default {
  2942: [
    hands(
      'Yellow minus red',
      'Move the two ends. Above are the things of each day, and below is how many were found before that day.',
      sim('dsTally', {}, 'Find a stretch with exactly *thirty* things.', 'sum>=30 sum<=30'),
      'You never had to add anything up. A difference between two totals was enough, for two days as well as for seven.',
    ),
    hands(
      'Off by one',
      'The program takes two totals away from each other. But its answers are always a bit too small. Look at the last day.',
      shapes(
        `found = [3, 5, 2, 7, 4, 6, 1, 8]

before = [0]                      # nothing was found before day 0
for things in found:
    before.append(before[-1] + things)

def stretch(first, last):
    return before[last] - before[first]   # change last to last + 1

show(found=found, before=before)

for first, last in [(0, 2), (2, 4), (0, 7)]:
    honest = sum(found[first:last + 1])
    print("days", first, "to", last, "=", stretch(first, last))
    print("should be", honest)`,
        'The last day belongs to the stretch. So you need what was found before the day *after* it.',
        'before[last] - before[first] ~> before[last + 1] - before[first]',
        'days 0 to 7 = 36',
      ),
      'It’s the most common mistake with running totals. The extra 0 at the front is there so that day 0 isn’t a special case.',
    ),
  ],
  2943: [
    hands(
      'Cut out a rectangle',
      'Tap one corner, and then the opposite one. Below, you can see the four numbers that give the sum.',
      sim('dsCorners', {}, 'Find a rectangle with exactly *25* umbrellas.', 'sum>=25 sum<=25'),
      'Each of the four numbers was ready before you even tapped. Larger rectangles aren’t any more work.',
    ),
    hands(
      'The corner that counts twice',
      'This program fills the table with sums. Each new number is made from its neighbors, but the result gets far too large.',
      shapes(
        `umbrellas = [[3, 1, 4, 1], [2, 6, 0, 3], [1, 2, 7, 2]]

corner = [[0] * 5 for row in range(4)]

for r in range(3):
    for c in range(4):
        above = corner[r][c + 1]
        left = corner[r + 1][c]
        twice = 0                         # change 0 to corner[r][c]
        corner[r + 1][c + 1] = umbrellas[r][c] + above + left - twice

show_grid(corner, "everything above and to the left")

honest = sum([sum(line) for line in umbrellas])
print("all together:", corner[3][4])
print("should be:", honest)`,
        'Above and left overlap. Take away what’s been counted twice.',
        'twice = 0                         # change 0 to corner[r][c] ~> twice = corner[r][c]',
        'all together: 32',
      ),
      'The same plus and minus as before, just the other way around. One pass over the map, and the table’s ready.',
    ),
  ],
  2944: [
    hands(
      'Jump by the last 1',
      'Ask for a sum, and watch which places are read. Then change a day, and watch who has to know.',
      sim(
        'dsLadder',
        {},
        'Make *two* changes, and then ask for a day that needs *three* looks.',
        'changed>=2 looks>=3',
      ),
      'The number of looks is the number of 1s in the day. Seven is 111 in binary, and that’s as bad as it gets here.',
    ),
    hands(
      'Two loops of one line',
      'A Fenwick tree in C. On each of 16 days, ten things are found. But a change only reaches a single place.',
      c(
        `#include <stdio.h>

int tree[17];

void change(int day, int more) {
    for (int i = day; i <= 16; i += 99)   /* change 99 to (i & -i) */
        tree[i] += more;
}

int until(int day) {
    int sum = 0;
    for (int i = day; i > 0; i -= i & -i)
        sum += tree[i];
    return sum;
}

int main(void) {
    for (int day = 1; day <= 16; day++) change(day, 10);
    printf("until day 5: %d\\n", until(5));
    printf("until day 12: %d\\n", until(12));
    printf("until day 16: %d\\n", until(16));
}`,
        'Let the change climb: to the next place, add the last 1 of the number.',
        'i += 99)   /* change 99 to (i & -i) */ ~> i += i & -i)',
        'until day 16: 160',
      ),
      '`i & -i` only keeps the last 1. One loop climbs with it, and the other one goes down. That’s the whole data structure.',
    ),
  ],
  2945: [
    hands(
      'As few pieces as possible',
      'Choose a stretch. Green pieces are taken as a whole, and yellow nodes only showed the way.',
      sim('dsFloors', {}, 'Cover at least *five* days with at most *two* pieces.', 'days>=5 pieces<=2'),
      'Large pieces sit in the middle, and small ones at the two ends. That’s why it’s never many.',
    ),
    hands(
      'Stop when it’s green',
      'This program always walks down to the single days. But most nodes along the way have had the right sum all along.',
      shapes(
        `looks = 0

def ask(node, first, last):
    global looks
    looks += 1
    if outside(node, first, last):
        return 0
    if node.left is None:         # change to: inside(node, first, last)
        return node.sum
    return ask(node.left, first, last) + ask(node.right, first, last)

root = build([3, 5, 2, 7, 4, 6, 1, 8])
print("days 1 to 7:", ask(root, 1, 7))
print("looks:", looks)
show(root)`,
        'If a node is completely inside the stretch, take its sum and don’t go any deeper.',
        'if node.left is None:         # change to: inside(node, first, last) ~> if inside(node, first, last):',
        'looks: 7',
        nodes,
      ),
      'The same answer with half of the looks. With a million days, it’s the difference between a million looks and a few dozen.',
    ),
  ],
  2946: [
    hands(
      'Who hears about it?',
      'Tap a day at the bottom, and two more things are found. Yellow nodes are calculated again. Then let the nodes remember something else.',
      sim('dsPath', {}, 'Make *three* changes that the top doesn’t even notice.', 'changes>=3 top<=0'),
      'With a sum, every change reaches the top. A record only changes when somebody breaks it.',
    ),
    hands(
      'Cut in half, and up you go',
      'Here, the tree is a plain list. Day 5 gets ten more, but nobody tells the nodes above it.',
      shapes(
        `days = 8
tree = [0] * 8 + [3, 5, 2, 7, 4, 6, 1, 8]

def add_up(place):
    tree[place] = tree[2 * place] + tree[2 * place + 1]

for place in range(7, 0, -1):
    add_up(place)

def change(day, more):
    place = days + day
    tree[place] += more
    while place > 1:
        place = 0                         # change 0 to place // 2
        add_up(place)

change(5, 10)
show_heap(tree[1:], "day 5 got ten more")
print("all together:", tree[1], "should be", sum(tree[8:]))`,
        'Go up one floor at a time, by cutting the place in half, and add up again on each.',
        'place = 0                         # change 0 to place // 2 ~> place = place // 2',
        'all together: 46 should be 46',
      ),
      'Thirteen, six, three, one. No strings, no search, and only three additions.',
    ),
  ],
  2947: [
    hands(
      'Notes on the doors',
      'Raise a whole stretch at once. Green nodes took the message, and yellow doors have a note on them. Then ask for single days.',
      sim(
        'dsLater',
        {},
        'Raise a stretch *once*, and then ask until there’s *no* note left.',
        'raised>=1 raised<=1 asked>=1 notes<=0',
      ),
      'Each question hands down the notes on its own way, and no others. Most of them would never have to move.',
    ),
    hands(
      'One note for each shelf',
      'The fee goes up for three whole shelves. At the moment, the program rewrites every single price tag.',
      shapes(
        `prices = [[20, 30, 25], [40, 15, 35], [50, 10, 45], [30, 20, 25]]
notes = [0, 0, 0, 0]
lazy = False                     # change False to True
writes = 0

for shelf in range(1, 4):        # ten more for shelves 1 to 3
    if lazy:
        notes[shelf] += 10
        writes += 1
    else:
        for i in range(3):
            prices[shelf][i] += 10
            writes += 1

def price(shelf, i):
    return prices[shelf][i] + notes[shelf]

picture(prices, notes)
print("shelf 2, place 1 costs", price(2, 1))
print("writes:", writes)`,
        'Put a note on each shelf instead of changing the tags.',
        'lazy = False                     # change False to True ~> lazy = True',
        'writes: 3',
        `def picture(prices, notes):
    show({"shelf " + str(i) + ", +" + str(notes[i]): prices[i] for i in range(4)})`,
      ),
      'The price is the same, although its tag still shows the old number. Whoever reads it only has to add the note.',
    ),
  ],
  2948: [
    hands(
      'Two stickers for any stretch',
      'Choose a stretch of days. The yellow stickers cover it, and each one already knows its smallest value.',
      sim(
        'dsStickers',
        {},
        'Find *three* or more days in a row on which it never got below *six*.',
        'days>=3 least>=6',
      ),
      'Where the stickers overlap, a day is counted twice. The smallest value doesn’t care.',
    ),
    hands(
      'The second sticker sticks out',
      'Each sticker knows the smallest of four days. The second one starts right behind the first, and reaches too far.',
      js(
        `const cold = [7, 4, 9, 6, 8, 3, 5, 9]

// four[i] is the smallest of the four days that start at i
const four = cold.map((_, i) => Math.min(...cold.slice(i, i + 4)))

function smallest(from, to) {
  const left = four[from]
  const right = four[from + 4]   // change from + 4 to: to - 3
  return Math.min(left, right)
}

for (const [from, to] of [[0, 4], [1, 4], [1, 6]]) {
  const honest = Math.min(...cold.slice(from, to + 1))
  console.log(\`days \${from} to \${to}: \${smallest(from, to)}\`)
  console.log(\`should be \${honest}\`)
}`,
        'Place the second sticker so that it *ends* on the last day, even if it covers some days again.',
        'four[from + 4]   // change from + 4 to: to - 3 ~> four[to - 3]',
        'days 0 to 4: 4',
      ),
      'The coldest day, day 5, wasn’t part of the question at all. Overlap to the inside, and nothing sticks out.',
    ),
  ],
  2949: [
    hands(
      'Who was here?',
      'Move the hour. Green visitors were here, yellow ones were asked, and gray ones were never asked. Below each is the latest hour in its branch.',
      sim('dsVisits', {}, 'Find the hour when *five* visitors were here at once.', 'here>=5'),
      'Early in the day, you hardly ask anybody. The number below each node says right away that there’s no point in going in.',
    ),
    hands(
      'Is the room taken?',
      'Six bookings for the little room at the back. Which ones get in each other’s way? This query only finds some of them.',
      sql(
        `-- Two stretches overlap if each begins before the other one ends
SELECT a.who AS first,
       b.who AS second
FROM bookings a
JOIN bookings b ON a.id < b.id
WHERE a.came <= b.came AND b.gone <= a.gone
-- change the line above to: WHERE a.came < b.gone AND b.came < a.gone
ORDER BY a.id, b.id;`,
        'Ask the right way: each one begins before the other one ends.',
        'WHERE a.came <= b.came AND b.gone <= a.gone ~> WHERE a.came < b.gone AND b.came < a.gone',
        '/^(?=[^]*Ada *\\| Kim)(?=[^]*Kim *\\| Noor)/',
        `CREATE TABLE bookings (id INTEGER, who TEXT, came INTEGER, gone INTEGER);
INSERT INTO bookings VALUES (1,'Ada',9,11),(2,'Kim',10,13),(3,'Noor',12,14),(4,'Sam',14,17),(5,'Lena',15,16),(6,'Ola',17,18);`,
      ),
      'The first query only found a booking that lies completely inside another. The new one finds every overlap, with two comparisons.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
