import { python } from '../../run/model.ts'
import { row, squares } from './boards.ts'
import {
  branch,
  chips,
  choose,
  code,
  dial,
  lengths,
  lesson,
  lines,
  loop,
  page,
  sim,
  story,
  strip,
  versus,
  walk,
} from '../../read/model.ts'

export const choices = [
  lesson(
    [
      page(
        'Packing for the weekend',
        `Camera: yes or no? Umbrella: yes or no? Two questions, four ways to pack. Any such selection is called a [[subset]], and taking nothing is one, too.

Draw the questions one below the other and you get a [[tree]]. Every path from the top to the bottom is one packed bag.`,
        branch('Camera?{yes~Umbrella?{yes~Both;no~Camera};no~Umbrella?{yes~Umbrella;no~Nothing}}'),
      ),
      page(
        'One item at a time',
        `You can also build the list without a tree. Begin with the empty bag. For every new item, copy all the bags you have and add the item to the copies.

The old bags stay, and the same number of new ones joins them. So the list doubles with each item. That's why ten more items mean a thousand times the work.`,
        sim(
          'code',
          {
            code: `items = ["camera", "umbrella", "boots"]
bags = [[]]
for item in items:
    bags += [bag + [item] for bag in bags]
    print(item, len(bags))`,
          },
          'How many more items does it take until there are 64 bags? Add them and see.',
          'edited=1 ended=1 answer=64',
        ),
      ),
    ],
    [
      page(
        'The code asks one question',
        `At each item, the function calls itself twice: once without the item and once with it. When there are no items left, the bag is packed.

This pattern, *decide, continue, take it back*, is called [[backtracking]]. Everything in this unit is a variation on these few lines.`,
        code(
          'def pack(i, bag):\n    if i == len(items):\n        result.append(bag[:])\n        return\n    pack(i + 1, bag)\n    bag.append(items[i])\n    pack(i + 1, bag)\n    bag.pop()',
          [4, 6],
          'Without it, then with it',
        ),
      ),
      page(
        'Doubling gets out of hand',
        `It starts harmlessly. Suppose your computer checks a million bags per second.

Ten more items mean a thousand times the work. A faster computer hardly helps, since twice the speed pays for just one more item.`,
        dial(
          'Items',
          '10|20|*30|40',
          (n) =>
            'With {} items, trying everything takes **' +
            ['a millisecond', 'a second', '18 minutes', '13 days'][n / 10 - 1] +
            '**.',
        ),
      ),
    ],
    [
      page(
        'A hint in the small print',
        `Interview tasks come with limits, and those limits talk to you.

If it said 100,000, you’d know that there must be a cleverer way. Read the limits before you think about the solution.`,
        python(
          `items = 20  # the limit in the task, try 60
per_second = 10_000_000

seconds = 2 ** items / per_second
if seconds < 60:
    print("trying everything takes", round(seconds, 1), "seconds")
else:
    # Now you need a better idea.
    print("trying everything takes", seconds // 31_536_000, "years")`,
          'Raise the limit: set `items` to `60`.',
          'items = 20 ~> items = 60',
          'years',
        ),
      ),
    ],
    [
      'For every item, you decide: take it or leave it. Those choices multiply, so think about what one more item does to the total.',
      'Start with one subset, the empty one. Each item doubles the number, so double it five times.',
    ],
    [
      'Each new item doubles the number of subsets, because it can join each of them or stay out.',
      'With n items, there are 2 to the power of n subsets, and the empty one is included.',
    ],
  ),
  lesson(
    [
      page(
        'Everyone in the photo',
        `Three friends line up for a photo. For the first place, there are three candidates. For the second, two are left. For the last, only one. That’s 3 × 2 × 1 = 6 pictures.

Each of these orders is called a [[permutation]]. Unlike a [[subset]], it always contains everybody. Only the order changes.`,
        chips('ABC|ACB|BAC|BCA|CAB|CBA'),
      ),
      page(
        'It grows faster than doubling',
        `With subsets, each new item multiplies the number by two. Here, it’s multiplied by 5, then 6, then 7.

So for ten items or so, you can try all the orders. For twenty, not even all the computers in the world would manage.`,
        dial(
          'People',
          [5, 12, 7],
          (n) =>
            'With {} people, there are **' +
            Array.from({ length: n }, (_, i) => i + 1)
              .reduce((a, b) => a * b, 1)
              .toLocaleString('en-US') +
            '** different photos.',
        ),
      ),
    ],
    [
      page(
        'Does the order matter?',
        `It’s the first question for any task with *all possible …* in it. A pizza with ham and mushrooms is the same as one with mushrooms and ham. The password *12* isn’t the same as *21*.

If the order matters, you’re arranging. If it doesn’t, you’re selecting. The two need different code, and their numbers are far apart.`,
        versus(
          'Order matters: Passwords; Routes; Seating',
          'Order doesn’t matter: Pizza toppings; Teams; Shopping',
        ),
      ),
      page(
        'Letters that repeat',
        `Identical items make things more interesting.

Swapping two identical letters gives you the same word. If you don’t want it twice in your list, you have to prevent it. That’s coming up in this unit.`,
        python(
          `from itertools import permutations
word = "EEL"  # try "ELF"

every = ["".join(p) for p in permutations(word)]
print("all:", *every)
# A set keeps only one of each.
print("different:", len(set(every)))`,
          'Use three different letters: `"ELF"`.',
          'word = "EEL" ~> word = "ELF"',
          'different: 6',
        ),
      ),
    ],
    [
      page(
        'Who’s been used already?',
        `The code goes through all the items for each place and skips those that are standing somewhere already.

Notice the pairs of lines before and after the call. Whatever you do before going deeper, you undo afterward. In the same measure, and in reverse.`,
        code(
          'for i, x in enumerate(items):\n    if used[i]: continue\n    used[i] = True\n    row.append(x)\n    arrange(row)\n    row.pop()\n    used[i] = False',
          [2, 3, 5, 6],
          'Two steps in, two steps out',
        ),
      ),
    ],
    [
      'When you arrange things, each choice leaves one fewer for the next place. Go through the row place by place.',
      'In dictionary order, all words with A in front come first. Which is the smallest word that begins with the next letter?',
    ],
    [
      'Every place has one choice fewer than the one before, so the numbers multiply down to 1.',
      'Once every order with one first letter is used up, the next one starts with the next letter.',
    ],
  ),
  lesson(
    [
      page(
        'A maze and a notebook',
        `You’re exploring a maze and write down every turn: *left, left, right*. Then you hit a wall. You go back to the last junction, and you cross out the *right*. If you forget to, your notes describe a route that doesn’t exist.

That crossing out is what gives [[backtracking]] its name. There’s one notebook for the whole journey, and it always shows where you are *now*.`,
        loop('Write it down|Go deeper|Cross it out|Next choice'),
      ),
      page(
        'What the notebook says',
        `Follow the notes while you explore a small maze with a dead end.

When you’re back at a junction, the notes are exactly as they were when you left it. You can rely on that at every point.`,
        story(
          'Go left=The notes say: left.|Go up=left, up. A dead end.|Go back=Cross out “up”: left.|Go down=left, down. The exit!',
          (i) => strip(['left|-', 'left|up', 'left|-', 'left|down'][i], [[0], [1], [0], [1]][i]),
        ),
      ),
    ],
    [
      page(
        'Take a photo of the page',
        `When you find an exit, you want to keep the route. But the notebook is going to change. If you only write *see notebook*, all your results will point to the same page, and in the end, that page is empty.

So make a copy at that very moment. In Python, that’s \`path[:]\`.`,
        code(
          'def explore(place):\n    if place == exit:\n        routes.append(path[:])\n    for next in doors[place]:\n        path.append(next)\n        explore(next)\n        path.pop()',
          [2, 6],
          'Copy the page, cross out the turn',
        ),
      ),
      page(
        'With and without the copy',
        `This program tries every way to go left or down twice, and saves each route in \`found\`. Watch the colored tags. All the entries in the list have the *same* tag, so it's one notebook, saved four times. At the end, that notebook is empty.

This bug is popular because the program seems to work. It finds the right *number* of routes. \`path[:]\` or \`list(path)\` makes a copy, a photo of the page that nobody changes afterward.`,
        sim(
          'code',
          {
            code: `found = []
path = []

def explore():
    if len(path) == 2:
        found.append(path)
        return
    for step in ["left", "down"]:
        path.append(step)
        explore()
        path.pop()

explore()
print(found)
print("steps:", sum(len(p) for p in found))`,
            objects: true,
          },
          'Save a copy, so that all 8 steps are still there at the end.',
          'edited=1 ended=1 answer=8',
        ),
      ),
    ],
    [
      page(
        'Never cross anything out',
        `There’s a way to avoid the undo. Hand each call a *new* notebook: \`explore(next, path + [next])\`.

For short paths, it’s perfectly acceptable and harder to get wrong. Say what it costs, and use it if it’s allowed.`,
        python(
          `length = 10  # try 1000

copied = 0
path = []
for step in range(length):
    copied += len(path)  # a new notebook gets all the old notes
    path = path + ["L"]
print("path:", len(path))
print("copied letters:", copied)`,
          'Take a longer path: set `length` to `1000`.',
          'length = 10 ~> length = 1000',
          'copied letters: 499500',
        ),
      ),
    ],
    [
      '',
      'Think of one visit from beginning to end: you arrive, you keep what you’ve found, and you leave everything as it was.',
    ],
    [
      'If a choice isn’t taken back, it leaks into every branch that comes later.',
      'A visit has to end with the same path it started with.',
    ],
    'This adds the choice, as it should.|Going deeper is right.|Here, the last choice should have been removed.|A copy is exactly what you want.',
  ),
  lesson(
    [
      page(
        'The expensive end of the menu',
        `You have $10 left, and the menu is sorted by price. You read: $4, $6, $9, $12. At twelve, you stop. You don’t check what comes after it, because it can only be more expensive.

Skipping what can’t work anymore is called [[pruning]], like cutting dead branches off a tree. It’s the difference between a search that takes a second and one that takes a week.`,
        row('4 6 9 12 15', [0, 1, 2]),
      ),
      page(
        'Change the budget',
        `The more you’ve already spent, the shorter the list of options becomes.

Sorting costs a moment at the beginning. Then it saves you work at every single junction of the search.`,
        dial(
          'Money left',
          [3, 16, 10],
          (n) => {
            const k = [4, 6, 9, 12, 15].filter((x) => x <= n).length
            return 'With ${} left, **' + (k ? k + ' of 5' : 'none') + '** are worth a look.'
          },
          (n) =>
            row(
              '4 6 9 12 15',
              [0, 1, 2, 3, 4].filter((i) => [4, 6, 9, 12, 15][i] <= n),
            ),
        ),
      ),
    ],
    [
      page(
        'A tree with branches cut off',
        `You want to reach exactly 6 with the numbers 2 and 4, and you may use each as often as you like. The boxes show what’s left to fill.

When a box says 0, you’ve found a combination. When a number no longer fits, that branch isn’t even drawn. The earlier you cut, the more you save, since everything below is gone as well.`,
        branch('6{2~4{2~2{2~0};4~0};4~2}'),
      ),
      page(
        '2 + 4 and 4 + 2',
        `Look at the picture again. After taking the 4, only a 2 is left to fill. Why doesn’t the search take a 2 there?

In code, that’s a start index passed along to the next call. If each number may be used only once, pass the *next* index.`,
        python(
          `numbers = [2, 4]
found = []

for i, first in enumerate(numbers):
    start = i  # try 0
    for second in numbers[start:]:
        # Only pairs that spend exactly 6
        if first + second == 6:
            found.append((first, second))
print(found)`,
          'Start from the beginning every time: set `start` to `0`.',
          'start = i ~> start = 0',
          '[(2, 4), (4, 2)]',
        ),
      ),
    ],
    [],
    [
      '',
      'You have 5 left to spend. Which numbers are too large on their own? A perfect fit isn’t too large.',
    ],
    [
      'In a sorted list, the first number that’s too large ends the search on this level.',
      'A number can be ruled out only if it’s larger than what’s left.',
    ],
    'It leaves 3, and that can still be filled.|It leaves 2.|More than the 5 you still need.|Even larger than the 6.',
  ),
  lesson(
    [
      page(
        'Two identical cookies',
        `On the plate are two identical chocolate cookies and one with nuts. You may take one. How many choices do you have? Two, not three. Which of the chocolate cookies you take makes no difference to anyone.

But if you may take *two*, then two chocolate cookies are a real option. The same cookie is a copy in one case and a new choice in the other.`,
        chips('choc|choc|nut'),
      ),
      page(
        'On which level?',
        `Let’s list the selections from A, A and B. We go through the first choice, then the second.

Skip a copy among *siblings*, meaning choices at the same junction. Going deeper with a second A is fine.`,
        story(
          'First A=A new branch at the top level. Selections with at least one A.|Then an A=One level deeper. That gives AA, and it’s new, so keep it.|Other A=Back at the top level. It would give the same branch again. Skip it.|Then B=Still the top level. A new branch.',
          (i) => row('A A B', [[0], [0, 1], [1], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'One line, two conditions',
        `First sort, so that equal values stand side by side. Then one line decides. It skips a value if it’s equal to the one before it *and* isn’t the first choice at this level.

The second half is the important one. Read it as: *somebody at this level has already tried this value.*`,
        code(
          'for i in range(start, len(a)):\n    if i > start and a[i] == a[i-1]:\n        continue\n    pick.append(a[i])\n    choose(i + 1)\n    pick.pop()',
          [1],
          'Same level, same value',
        ),
      ),
      page(
        'If you get the condition wrong',
        `Many people write \`i > 0\`. It looks nearly the same.

Test it with a list like 1, 1. If the selection with both ones is missing, you know where to look.`,
        choose('i > start|i > 0', [
          'With {}, A, A, B gives A, AA, AAB, AB and B, plus the empty one. **Complete.**',
          'With {}, the second A is never used. AA and AAB are **missing**.',
        ]),
      ),
    ],
    [],
    [
      'A branch is a copy if it starts from the same place with the same value. Compare two ones on the *same* level with two on different levels.',
      'At the top level, each different value deserves one try. Take the first of every group.',
    ],
    [
      'Equal values repeat a branch only if they’re tried at the same level.',
      'Trying the first of each group is enough, since the others would lead to the same results.',
    ],
  ),
  lesson(
    [
      page(
        'Up and down',
        `Read a bracket text as a walk. An opening bracket goes one step up, and a closing one goes one step down. \`( ( ) ( ) )\` goes up, up, down, up, down, down.

A valid text never goes below the ground, and it ends *on* the ground. That’s all there is to it, as long as there’s only one kind of bracket.`,
        lines('Open right now:0 1 2 1 2 1 0', 'Step', 'Height'),
      ),
      page(
        'Only build what can work',
        `You could write down every possible text and throw out the bad ones. Or you never let a bad one happen.

The second numbers are called [[Catalan numbers]]. They grow as well, only much more slowly.`,
        dial(
          'Pairs',
          [1, 8, 4],
          (n) =>
            'With {} pair' +
            (n > 1 ? 's' : '') +
            ', there are ' +
            (4 ** n).toLocaleString('en-US') +
            ' texts, and **' +
            [1, 2, 5, 14, 42, 132, 429, 1430][n - 1].toLocaleString('en-US') +
            '** of them ' +
            (n > 1 ? 'are' : 'is') +
            ' valid.',
        ),
      ),
    ],
    [
      page(
        'Two rules in code',
        `The function gets two numbers: how many have been opened and how many have been closed. Each rule is one \`if\`.

There’s no check at the end. If the text is long enough, it *is* valid, because it was never allowed to become anything else. That’s [[pruning]] at its best.`,
        code(
          'def build(s, opened, closed):\n    if closed == n:\n        result.append(s)\n        return\n    if opened < n:\n        build(s + "(", opened + 1, closed)\n    if closed < opened:\n        build(s + ")", opened, closed + 1)',
          [4, 6],
          'May I open? May I close?',
        ),
      ),
      page(
        'Beyond repair',
        `Some starts can’t be saved.

The earlier you notice, the better. With a wrong first character, you’d otherwise go on to build half of all possible texts for nothing.`,
        python(
          `from itertools import product
start = ")"  # try "("

good = 0
for rest in product("()", repeat=5):
    height, fine = 0, True
    for sign in start + "".join(rest):
        height += 1 if sign == "(" else -1
        fine = fine and height >= 0  # never below the ground
    good += fine and height == 0
print("can be completed:", good, "of 32 ways")`,
          'Start with an opening one: set `start` to `"("`.',
          'start = ")" ~> start = "("',
          'can be completed: 5',
        ),
      ),
    ],
    [],
    [
      '',
      'Count the opening and closing brackets in each start. More closing than opening can’t be repaired, and neither can a fourth opening one.',
    ],
    [
      'You may open as long as pairs are left, and close as long as something is open.',
      'A start is hopeless as soon as it closes too early or opens too many.',
    ],
    'One pair is left to open, and two are waiting to be closed.|Nothing is open, so there’s nothing to close.|All three are used, so only closing is left.',
  ),
  lesson(
    [
      page(
        'The puzzle page',
        `In a word puzzle, your finger moves from letter to letter: up, down, left or right. No letter may be used twice in the same word.

A grid, neighbors, a path: it’s like [[depth-first search]]. There’s one difference. The path matters here, not just the places. A square may be bad for one path and good for another.`,
        squares(3, 'S T O E A P N D K', [0, 1, 2, 5], true),
      ),
      page(
        'A wrong turn',
        `We’re looking for STOP in this grid. There are two T’s next to the S.

When the first attempt failed, it released everything except the S. If it hadn’t, a longer word could now run into squares that look taken.`,
        walk(
          'S, T, O=To the right. There’s no P next to this O.|Back to S=Release the O and the T.|The other T=Down from S.|T, O, P=Down again, then right. Found!',
          (i) => squares(3, 'S T O T X A O P B', [[0, 1, 2], [0], [0, 3], [0, 3, 6, 7]][i], true),
        ),
      ),
    ],
    [
      page(
        'Marking with a sticker',
        `You don’t need a second grid to remember where you are. Replace the letter with a \`#\` while you’re standing on it. No word contains that sign, so nobody steps on it.

When you leave, put the letter back. If you return early after a success, put it back as well, or the caller gets a grid with holes.`,
        code(
          'letter = grid[r][c]\ngrid[r][c] = "#"\nfound = any(\n    search(nr, nc, k + 1)\n    for nr, nc in neighbors(r, c))\ngrid[r][c] = letter\nreturn found',
          [1, 5],
          'Sticker on, sticker off',
        ),
      ),
      page(
        'Give up before you begin',
        `Sometimes, you can say *no* without taking a single step.

It’s a cheap check with a large effect, and it’s a kind of [[pruning]], too.`,
        python(
          `letters = "APESTREE"  # everything in the grid
word = "PEPPER"  # try "APE"

for letter in set(word):
    if word.count(letter) > letters.count(letter):
        # Not enough of this letter, so no path can work.
        print("return False, not enough of", letter)
        break
else:
    print("start the search")`,
          'Look for a word that could be there: `"APE"`.',
          'word = "PEPPER" ~> word = "APE"',
          'start the search',
        ),
      ),
    ],
    [
      page(
        'How many paths are there?',
        `From each square, you can go in up to four directions at first and three after that, because you don’t go straight back.

In practice, most paths end after one or two letters, since the next one doesn’t match. But a grid full of A’s and a word full of A’s would show you the worst case.`,
        dial(
          'Letters in the word',
          [2, 12, 5],
          (n) =>
            'For {} letters, there are up to **' +
            (4 * 3 ** (n - 2)).toLocaleString('en-US') +
            '** paths from each start.',
        ),
      ),
    ],
    [
      'The search came back from a dead end. Could another path still need the squares that the failed one was standing on?',
      'Begin at C and look for an O that shares a side with it. Then go on, and never step on the same square twice.',
    ],
    [
      'A square is blocked only for the path that’s standing on it, so a failed path has to release it.',
      'Each step goes to a neighbor that shares a side, and no square is used twice.',
    ],
  ),
  lesson(
    [
      page(
        'Queens that leave each other alone',
        `A chess queen attacks along her row, her column and both diagonals. Can you put four of them on a 4 × 4 board so that nobody attacks anybody? And eight on a real board?

The puzzle is from 1848, and it’s still a favorite in interviews. It’s [[backtracking]] in its purest form.`,
        squares(4, '· Q · · · · · Q Q · · · · · Q ·', [1, 7, 8, 14]),
      ),
      page(
        'Row by row',
        `Each row needs exactly one queen. So don't ask *where on the board?* Ask only *which column in this row?* Tap the squares to place your queens. A red line shows two that can see each other.

A corner often looks fine at first, and only two rows later does it turn out to be a mistake. That's why you need to be able to go back. *Play the search* shows how a program does it, one row after the other.`,
        sim(
          'queens',
          { n: 5 },
          'Place five queens by hand so that none of them can see another.',
          'solved=1',
        ),
      ),
    ],
    [
      page(
        'A number for each diagonal',
        `How do you know whether a diagonal is taken? Go one step down and one to the right: the row grows by one and so does the column. Their *difference* stays the same.

The other diagonal goes down and to the left. There, the *sum* stays the same. So two numbers describe both diagonals of any square.`,
        dial(
          'Column, counted from 0',
          [0, 3, 1],
          (n) =>
            'Row 1, column {}: the difference is **' +
            (1 - n < 0 ? '−' + (n - 1) : 1 - n) +
            '**, as on this whole diagonal.',
          (n) =>
            squares(
              4,
              '· · · · · · · · · · · · · · · ·',
              Array.from({ length: 16 }, (_, i) => i).filter(
                (i) => Math.floor(i / 4) - (i % 4) === 1 - n,
              ),
            ),
        ),
      ),
      page(
        'Three sets',
        `So you need three small sets: taken columns, taken sums, taken differences. Checking a square takes three quick questions, and you never look at the board.

After the call, remove all three again. It’s the notebook from the maze, only with three pages.`,
        code(
          'for c in range(n):\n    marks = [(cols, c), (sums, r + c),\n             (diffs, r - c)]\n    if any(m in s for s, m in marks):\n        continue\n    for s, m in marks: s.add(m)\n    place(r + 1)\n    for s, m in marks: s.remove(m)',
          [3],
          'Three quick questions',
        ),
      ),
    ],
    [
      page(
        'Asking better questions',
        `How many placements are there on the real board? It depends on how cleverly you ask.

Before you speed up a search, check whether you’re searching through things that were never possible.`,
        lengths(
          'Any 8 squares:4426165368|One per row:16777216|And per column:40320',
          'placements',
          'The same puzzle, with fewer pointless candidates. The diagonals then cut it down much further.',
        ),
      ),
    ],
    [
      'Move one square along a diagonal and watch the row and the column. Which combination of the two stays the same?',
      'Strike out the queen’s row, her column and both diagonals. Whatever is left is safe.',
    ],
    [
      'All squares on one diagonal share the same sum or the same difference of row and column.',
      'One queen covers a large part of the board, and safe squares alone don’t promise a full solution.',
    ],
  ),
]
