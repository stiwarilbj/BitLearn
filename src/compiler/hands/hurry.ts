import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python } from '../../run/model.ts'

export default {
  1778: [
    hands(
      'Eight by eight',
      'This program adds up the depths of 64 squares. A square that isn’t on the desk has to be fetched from the shelf, together with its whole row. Four rows fit on the desk. Step through it, and watch the green ones.',
      sim(
        'shelfwalk',
        {},
        'Change the program so that it reads all 64 squares with only *eight* trips.',
        'trips<=8 seen=64',
      ),
    ),
    hands(
      'The same walk in C',
      'In C, a table lies in memory row by row. Behind the scenes, `visit` counts how often the next square isn’t in the same piece of 64 bytes as the last one.',
      c(
        `int main() {
  for (int row = 0; row < 64; row++) {
    for (int col = 0; col < 64; col++) {
      visit(&sea[col][row]);      // try sea[row][col]
    }
  }
  printf("%d squares, %d trips\\n", 64 * 64, trips);
  return 0;
}`,
        'Swap `col` and `row` in the brackets. The loops stay as they are.',
        'visit(&sea[col][row]);      // try sea[row][col] ~> visit(&sea[row][col]);',
        '256 trips',
        '#include <stdio.h>\nint sea[64][64];\nint trips = 0;\nlong last = -1;\nvoid visit(int *square) {\n  long piece = (square - &sea[0][0]) / 16;\n  if (piece != last) { trips++; last = piece; }\n}',
      ),
    ),
  ],
  1779: [
    hands(
      'Turn the table',
      'Every row of the old sheet becomes a column of the new one. So one of the two always walks across the shelves. Cut the work into tiles, and see how far the desk gets you.',
      sim('smalltiles', {}, 'Find the best size for *each* of the three desks.', 'found>=3'),
    ),
    hands(
      'In which order?',
      'Four loops look complicated. The outer two choose a tile, and the inner two walk through it. The numbers show when each square has its turn.',
      python(
        `side, tile = 6, 6                  # try tile 2 or 3
order = []
for top in range(0, side, tile):
    for left in range(0, side, tile):
        for row in range(top, top + tile):
            for col in range(left, left + tile):
                order.append((row, col))

for row in range(side):
    turns = [order.index((row, col)) + 1 for col in range(side)]
    print(" ".join("%3d" % turn for turn in turns))`,
        'Make the tiles 2 by 2: change the second number to 2.',
        'side, tile = 6, 6                  # try tile 2 or 3 ~> side, tile = 6, 2',
        '  1   2   5   6   9  10',
      ),
    ),
  ],
  1780: [
    hands(
      'Ask less often',
      'Behind each round, there’s a question: are we done? If one round takes care of four numbers, there are fewer questions. Below is the loop that comes out of it, measured on the Lantern.',
      sim(
        'roundsinone',
        {},
        'Get to *13.5* beats per number or less, with at most *40* words, for a loop that’s right for *every* length.',
        'always=1 per<=13.5 words<=40',
      ),
    ),
    hands(
      'The two that were forgotten',
      'This loop takes four numbers at a time. There are ten in the list. Is the sum right? The numbers from 1 to 10 should add up to 55.',
      js(
        `const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
let sum = 0
let i = 0

for (; i + 3 < list.length; i += 4) {
  sum += list[i] + list[i + 1] + list[i + 2] + list[i + 3]
}
// add: for (; i < list.length; i++) sum += list[i]

console.log('sum:', sum)`,
        'Remove `// add:` so that the second loop collects the rest.',
        '// add: for ~> for',
        'sum: 55',
      ),
    ),
  ],
  1781: [
    hands(
      'Program the lanes',
      'The light mustn’t be brighter than 5. So every number above 5 should become 5. Build the loop for a machine with several lanes, where all of them always do the same thing at the same time.',
      sim(
        'fourlanes',
        {},
        'Get the right result, and be at least *twice* as fast as one by one.',
        'right=1 times>=2',
      ),
    ),
    hands(
      'Four sums with one plus',
      'You can build lanes out of an ordinary number. Each of the four fogs gets two digits of its own in a long number. Then a single plus adds to all of them.',
      python(
        `def pack(four):
    a, b, c, d = four
    return a * 1000000 + b * 10000 + c * 100 + d

fogs = [12, 7, 30, 41]              # try 97 instead of 41
result = pack(fogs) + pack([5, 5, 5, 5])
print(result)
print(unpack(result))`,
        'Put 97 in the last lane. 97 + 5 needs three digits, and there are only two.',
        'fogs = [12, 7, 30, 41]              # try 97 instead of 41 ~> fogs = [12, 7, 30, 97]',
        '[17, 12, 36, 2]',
        `def unpack(long):
    return [long // 1000000, long // 10000 % 100, long // 100 % 100, long % 100]`,
      ),
      'The number from the last lane spilled over into its neighbor. Real lanes have a wall between them, so that can’t happen.',
    ),
  ],
  1782: [
    hands(
      'Arrows between rounds',
      'Each round reads a place in the list and writes to one. If a later round reads what an earlier one has written, there’s an arrow. A red one leads to somebody who runs at the same time.',
      sim(
        'dependsweb',
        {},
        'Find places where *two* rounds at once are fine and *four* aren’t. Then find some where even *eight* are fine.',
        'edge=1 free=1',
      ),
    ),
    hands(
      'Who waits for whom?',
      'This program draws the arrows for you. For each pair of rounds, it checks whether the later one reads the place that the earlier one has written.',
      python(
        `def reads(i):
    return i - 1                 # try i - 4

def writes(i):
    return i

rounds = range(1, 7)
for late in rounds:
    for early in range(1, late):
        if writes(early) == reads(late):
            print("round", late, "waits for round", early)`,
        'Let each round read four places back.',
        'return i - 1                 # try i - 4 ~> return i - 4',
        '/^round 5 waits for round 1/',
      ),
      'With a distance of four, rounds 1 to 4 don’t need each other. So they can run together.',
    ),
  ],
  1783: [
    hands(
      'Before the fog comes',
      'The program looks for the deepest of 4,096 squares, and takes over 600,000 beats. Everything you’ve learned in this unit is allowed. You can see every change in the beats right away.',
      sim(
        'seafloor',
        {},
        'Get to *180,000* beats or fewer, with the same result.',
        'right=1 beats<=180000',
      ),
    ),
    hands(
      'Your own machine, for real',
      'No model this time. This program walks through nine million numbers on *your* device and stops the time. At the moment, each step jumps 3,000 numbers ahead.',
      js(
        `const side = 3000
const sea = new Int32Array(side * side).fill(1)
const place = (a, b) => b * side + a        // try a * side + b

const start = performance.now()
let sum = 0
for (let a = 0; a < side; a++) {
  for (let b = 0; b < side; b++) sum += sea[place(a, b)]
}
const time = Math.round(performance.now() - start)
console.log('sum', sum, 'in', time, 'milliseconds')
console.log('distance of two steps:', place(0, 1) - place(0, 0))`,
        'Swap a and b in `place`, and run it a few times. The sum is the same.',
        'const place = (a, b) => b * side + a        // try a * side + b ~> const place = (a, b) => a * side + b',
        '/two steps: 1$/',
      ),
      'How much faster it gets depends on your device. In our tests, it was about twice as fast. The sums are exactly the same, and only the walk is different.',
    ),
  ],
} as Record<number, [Page, Page]>
