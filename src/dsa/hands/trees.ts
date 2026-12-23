import { hands, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  225: [
    hands(
      'One more than the taller child',
      'A node is one higher than its taller child. An empty place has height 0. That’s the whole function, and it works for any tree.',
      python(
        `children = {"A": ["B", "C"], "B": [], "C": [],  # try ["E"]
            "D": [], "E": ["D"]}

def height(node):
    if not children[node]:
        return 1  # a leaf
    # The children know the answer for everything below them.
    below = max(height(child) for child in children[node])
    return below + 1

for node in "BCA":
    print(node, "has height", height(node))`,
        'Give C a child: change `"C": []` to `"C": ["E"]`.',
        '"C": [], ~> "C": ["E"],',
        'A has height 4',
      ),
    ),
    hands(
      'Which nodes are leaves?',
      'A leaf has nobody below it. It doesn’t have to be in the last row. The program collects them from left to right.',
      python(
        `children = {"A": ["B", "C"], "B": ["D", "E"], "C": [],
            "D": ["F"], "E": [], "F": []}

def leaves(node):
    if not children[node]:
        return [node]  # nobody below
    found = []
    for child in children[node]:
        found += leaves(child)
    return found

print("leaves:", *leaves("A"))`,
        'Cut off the branch below B: change `"B": ["D", "E"]` to `"B": []`.',
        '"B": ["D", "E"] ~> "B": []',
        'leaves: B C',
      ),
    ),
  ],
  226: [
    hands(
      'Say your name before you go down',
      'In preorder, a node comes first and its children follow. That’s how a table of contents works: the chapter, then its sections.',
      python(
        `when = "before"  # try "after"
children = {"A": ["B", "C"], "B": ["D"], "C": ["E"],
            "D": [], "E": []}
order = []

def visit(node):
    if when == "before":
        order.append(node)
    for child in children[node]:
        visit(child)
    if when == "after":
        order.append(node)  # the children were faster

visit("A")
print(*order)`,
        'Put the node after its children: set `when` to `"after"`.',
        'when = "before" ~> when = "after"',
        'D B E C A',
      ),
    ),
    hands(
      'Folders inside folders',
      'Your computer does this all day. To list a folder, print its name first and then what’s inside, a bit further to the right.',
      js(
        `const home = {
  photos: { summer: { 'paris.jpg': null }, 'cat.jpg': null },
  'notes.txt': null,
}
function show(folder, depth) {
  for (const [name, inside] of Object.entries(folder)) {
    // First the name, then everything below it.
    console.log(' '.repeat(2 * depth) + name)
    if (inside) show(inside, depth + 1)
  }
}
show(home, 0)`,
        "Indent more: change `' '.repeat(2 * depth)` to use `4`.",
        "' '.repeat(2 * depth) ~> ' '.repeat(4 * depth)",
        '/^ {8}paris.jpg$/',
      ),
    ),
  ],
  227: [
    hands(
      'Left, me, right',
      'In a search tree, everything smaller is on the left. So go left first, then say your number, then go right. The numbers come out sorted.',
      python(
        `first = "left"  # try "right"
# number: (left child, right child)
tree = {5: (3, 8), 3: (1, None), 8: (6, 9),
        1: (None, None), 6: (None, None), 9: (None, None)}
order = []

def visit(n):
    if n is None:
        return
    left, right = tree[n]
    visit(left if first == "left" else right)
    order.append(n)  # me, between my two sides
    visit(right if first == "left" else left)

visit(5)
print(*order)`,
        'Turn it around: set `first` to `"right"`.',
        'first = "left" ~> first = "right"',
        '9 8 6 5 3 1',
      ),
    ),
    hands(
      'Find the third smallest',
      'Since the numbers come out in order, you can stop early. Count along, and at the third one you’re done.',
      python(
        `k = 3  # try 5
tree = {30: (10, 40), 10: (5, 20), 40: (None, 50),
        5: (None, None), 20: (None, None), 50: (None, None)}

pile, here, count = [], 30, 0
while True:
    while here is not None:  # go left as far as you can
        pile.append(here)
        here = tree[here][0]
    here = pile.pop()
    count += 1
    print("number", count, "is", here)
    if count == k:
        break  # the rest of the tree is never touched
    here = tree[here][1]`,
        'Look for the `5`th smallest.',
        'k = 3 ~> k = 5',
        'number 5 is 40',
      ),
    ),
  ],
  228: [
    hands(
      'Freeze the line',
      'Before you serve anyone, count who’s in line. Those are exactly the nodes of one floor. Everyone who joins now belongs to the next.',
      python(
        `children = {5: [2, 7], 2: [1, 3], 7: [], 1: [], 3: []}  # 7: [6]

line = [5]
level = 0
while line:
    size = len(line)  # frozen before anyone is served
    print("level", level, "has", size, "->", line)
    for _ in range(size):
        node = line.pop(0)
        line += children[node]  # they wait for the next round
    level += 1`,
        'Add a child to 7: change its list to `[6]`.',
        '7: [] ~> 7: [6], 6: []',
        'level 2 has 3',
      ),
    ),
    hands(
      'Draw the tree floor by floor',
      'The same trick prints a tree the way you’d draw it. Each round of the loop becomes one row.',
      js(
        `// Each floor from left to right, null is an empty place
const tree = [8, 4, 9, 2, 6, null, 11] // try null for the 6

const rows = []
let widest = 0
for (let size = 1, at = 0; at < tree.length; at += size, size *= 2) {
  const floor = tree.slice(at, at + size)
  const gap = 4 / size // fewer nodes, more space
  const row = Array(8).fill('.')
  floor.forEach((n, i) => {
    if (n !== null) row[Math.floor(gap * (2 * i + 1)) - 1] = String(n)
  })
  rows.push(row)
  widest = Math.max(widest, floor.filter((n) => n !== null).length)
}
grid(rows, 'The tree')
console.log('widest:', widest)`,
        'Remove a node: change `6` to `null`.',
        '[8, 4, 9, 2, 6, null, 11] ~> [8, 4, 9, 2, null, null, 11]',
        'widest: 2',
      ),
    ),
  ],
  229: [
    hands(
      'Every rule from above still counts',
      'A node must fit below all its ancestors, not only its parent. So the limits are passed down and get tighter on the way.',
      python(
        `tree = {8: (3, 10), 3: (1, 12), 10: (None, None),
        1: (None, None), 12: (None, None)}  # 12 is wrong here

def check(n, low, high):
    if n is None:
        return True
    if not low < n < high:
        print(n, "should be between", low, "and", high)
        return False
    left, right = tree[n]
    # Going left lowers the ceiling, going right raises the floor.
    return check(left, low, n) and check(right, n, high)

print("all fine" if check(8, 0, 99) else "not a search tree")`,
        'Move the wrong node: change `12` to `7`.',
        `3: (1, 12) ~> 3: (1, 7)
12: (None, None) ~> 7: (None, None)`,
        'all fine',
      ),
    ),
    hands(
      'One look at the parent isn’t enough',
      'The quick check compares each node with its parent only. It misses the 4, which sits on the right side of 5.',
      python(
        `only_parent = True  # try False
tree = {5: (2, 9), 2: (None, None), 9: (4, 11),
        4: (None, None), 11: (None, None)}

def check(n, low, high):
    if n is None:
        return
    if not low < n < high:
        print(n, "breaks a rule")
    left, right = tree[n]
    if only_parent:
        low, high = -99, 99  # forgets what the ancestors said
    check(left, low, n)
    check(right, n, high)

check(5, -99, 99)
print("done")`,
        'Use the full check: set `only_parent` to `False`.',
        'only_parent = True ~> only_parent = False',
        '4 breaks a rule',
      ),
    ),
  ],
  230: [
    hands(
      'Spend it all, but only at a leaf',
      'A path has to end at a leaf, and the budget has to be exactly zero there. Zero halfway down isn’t enough, since the path must go on.',
      python(
        `budget = 9  # try 20
# name: (price, children)
tree = {"start": (5, ["bus", "bike"]), "bus": (4, ["museum"]),
        "bike": (8, ["lake"]), "museum": (3, []), "lake": (7, [])}
found = 0

def walk(node, left, path):
    global found
    price, children = tree[node]
    left -= price
    path = path + [node]
    if not children:
        print(" > ".join(path), "leaves", left)
        found += left == 0
    for child in children:
        walk(child, left, path)

walk("start", budget, [])
print("paths found:", found)`,
        'Bring $20: set `budget` to `20`.',
        'budget = 9 ~> budget = 20',
        'paths found: 1',
      ),
    ),
    hands(
      'Print every total',
      'Before you search for one number, look at all of them. The program walks down to each leaf and adds up the way.',
      js(
        `const price = { A: 3, B: 2, C: 6, D: 9, E: 1, F: 5 } // try D: 4
const children = { A: ['B', 'C'], B: ['D', 'E'], C: ['F'] }

function walk(node, sum, path) {
  sum += price[node]
  path = [...path, node]
  // No children means that the path ends here.
  if (!children[node]) console.log(path.join(' '), '=', sum)
  for (const child of children[node] ?? []) walk(child, sum, path)
}
walk('A', 0, [])`,
        'Make one leaf cheaper: change `D: 9` to `D: 4`.',
        'D: 9 ~> D: 4',
        'A B D = 9',
      ),
    ),
  ],
  231: [
    hands(
      'Climb until the paths meet',
      'Follow both paths up to the root and compare. The first place that’s on both of them is where they split.',
      python(
        `parent = {"A": None, "B": "A", "C": "A", "D": "B", "E": "B"}
one, two = "D", "E"  # try "D", "C"

path = []
while one:
    path.append(one)
    one = parent[one]
print("up from the first:", path)

while two not in path:  # climb until you're on the same path
    print(two, "isn't on it, one step up")
    two = parent[two]
print("they split at", two)`,
        'Ask for `"D"` and `"C"` instead.',
        'one, two = "D", "E" ~> one, two = "D", "C"',
        'they split at A',
      ),
    ),
    hands(
      'A branch in Git',
      'Git has the same question. Two branches started from one commit, and to merge them, it looks for the last one they have in common.',
      js(
        `const parent = { c4: 'c2', t2: 't1', t1: 'c2', c2: 'c1', o1: 'c1' }
const branch = { main: 'c4', topic: 't2', old: 'o1' }
const other = 'topic' // try 'old'

const history = new Set()
for (let c = branch.main; c; c = parent[c]) history.add(c)

let c = branch[other]
// The first commit that main also has is the shared one.
while (!history.has(c)) c = parent[c]
console.log('main:', [...history].join(' <- '))
console.log('shared:', c)`,
        "Compare `main` with an older branch: set `other` to `'old'`.",
        "const other = 'topic' ~> const other = 'old'",
        'shared: c1',
      ),
    ),
  ],
  232: [
    hands(
      'Two numbers for every node',
      'A node tells its parent how far down it reaches. For itself, it adds the reach of both children. That sum is the longest walk that turns around here.',
      python(
        `children = {"A": ["B", "C"], "B": ["D", "E"], "C": [],
            "D": [], "E": [], "G": []}  # try ["G"] for D
longest = 0

def reach(node):
    global longest
    arms = sorted(reach(child) + 1 for child in children[node])
    # Both arms together, only for the walk through this node
    longest = max(longest, sum(arms[-2:]))
    # The parent can use just one of them.
    return arms[-1] if arms else 0

print("A reaches down", reach("A"))
print("longest walk:", longest)`,
        'Grow the arm below D: change `"D": []` to `"D": ["G"]`.',
        '"D": [], ~> "D": ["G"],',
        'longest walk: 4',
      ),
    ),
    hands(
      'From end to end',
      'To find the walk itself, go as far away as you can from anywhere. From there, go as far as you can again. That’s it.',
      js(
        `const edges = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['D', 'E'], ['C', 'F']]

function farthest(start) {
  const paths = [[start]]
  for (const path of paths) {
    const here = path.at(-1)
    for (const [a, b] of edges) {
      const next = a === here ? b : b === here ? a : null
      if (next && !path.includes(next)) paths.push([...path, next])
    }
  }
  return paths.at(-1) // the last one found is the farthest away
}
const end = farthest('A').at(-1)
console.log(farthest(end).join(' '))`,
        "Shorten the tree: remove `['C', 'F']`.",
        "['B', 'D'], ['D', 'E'], ['C', 'F']] ~> ['B', 'D'], ['D', 'E']]",
        '/^[EC] ([DAB] ){3}[CE]$/',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
