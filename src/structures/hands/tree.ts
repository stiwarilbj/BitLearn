import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, shapes } from '../../run/model.ts'

// A search tree, so that the programs on the page stay short
const garden = `class Node:
    def __init__(self, tag):
        self.tag, self.left, self.right = tag, None, None
def plant(root, tag):
    if root is None: return Node(tag)
    if tag < root.tag: root.left = plant(root.left, tag)
    elif tag > root.tag: root.right = plant(root.right, tag)
    return root
def make(*tags):
    root = None
    for tag in tags: root = plant(root, tag)
    return root
def in_order(node):
    return in_order(node.left) + [node.tag] + in_order(node.right) if node else []
`
export default {
  2909: [
    hands(
      'Who’s above, who’s below?',
      'Tap a number in this tree. Red shows the way from the root, and green is everybody below it.',
      sim('dsFamily', {}, 'Find the leaf that’s *furthest* from the root.', 'depth>=4'),
      'Depth is counted from above, and height from below. For the root, one of them is always zero.',
    ),
    hands(
      'How high is this tree?',
      'The function asks the same question on both sides and puts the answers together. But it adds them, and that gives you something else.',
      shapes(
        `root = make(40, 20, 60, 10, 30, 70, 80)
show(root)

def height(node):
    if node is None:
        return 0
    left = height(node.left)
    right = height(node.right)
    return 1 + left + right         # try 1 + max(left, right)

print("floors:", height(root))`,
        'Only the higher side counts. Use `max`.',
        'return 1 + left + right         # try 1 + max(left, right) ~> return 1 + max(left, right)',
        'floors: 4',
        garden,
      ),
      'With the plus, it counted how many there are. One small word, and it’s the answer to another question.',
    ),
  ],
  2910: [
    hands(
      'Four orders',
      'Choose what to do at each fork, and press Play. Below the tree, you’ll see what gets written down.',
      sim(
        'dsWalks',
        {},
        'Write the numbers down *in order*, from the smallest to the largest.',
        'sorted>=1',
      ),
      'Nobody sorted anything. The order was in the shape all along.',
    ),
    hands(
      'Floor by floor',
      'This program keeps a list of nodes that it still has to visit. It always takes the last one. What happens if it takes the first?',
      shapes(
        `from collections import deque
root = make(40, 20, 60, 10, 30, 50, 70)

waiting = deque([root])
order = []
while waiting:
    node = waiting.pop()             # try popleft()
    order.append(node.tag)
    for child in (node.left, node.right):
        if child:
            waiting.append(child)
    show(root, [n.tag for n in waiting], here=node)

print("visited:", *order)`,
        'Take from the front: `popleft()`.',
        'node = waiting.pop()             # try popleft() ~> node = waiting.popleft()',
        'visited: 40 20 60 10 30 50 70',
        garden,
      ),
      'A pile goes deep, and a line goes wide. You’ll meet these two again when you walk through the map of the trams.',
    ),
  ],
  2911: [
    hands(
      'Ask the tree',
      'Choose a number and take one step after the other. Gray branches are out of the game.',
      sim('dsAsk', {}, 'Find a number that takes *five* questions.', 'asked>=5 found>=1'),
      'With 15 numbers, most are found after four. A perfectly flat tree would never need more than that.',
    ),
    hands(
      'Don’t visit everybody',
      'This is how the search looks in C. The function is correct, but it doesn’t use the order. It asks both sides.',
      c(
        `#include <stdio.h>
struct Node { int tag; struct Node *left, *right; };

struct Node a = {10}, b = {30}, c = {50}, d = {70};
struct Node e = {20, &a, &b}, f = {60, &c, &d};
struct Node root = {40, &e, &f};
int questions = 0;

struct Node *find(struct Node *n, int tag) {
    if (!n) return 0;
    questions++;
    if (n->tag == tag) return n;
    struct Node *left = find(n->left, tag);   /* change these two lines */
    return left ? left : find(n->right, tag);
}

int main() {
    printf("70 is %s\\n", find(&root, 70) ? "here" : "missing");
    printf("questions: %d\\n", questions);
    return 0;
}`,
        'Turn left if `tag < n->tag`, and right otherwise.',
        'struct Node *left = find(n->left, tag);   /* change these two lines */\\n    return left ? left : find(n->right, tag); ~> return find(tag < n->tag ? n->left : n->right, tag);',
        'questions: 3',
      ),
      'Seven questions became three. With a million numbers, it would be a million against twenty.',
    ),
  ],
  2912: [
    hands(
      'Plant seven tags',
      'You decide who comes first. Each number goes where the search for it gets lost.',
      sim(
        'dsPlant',
        {},
        'Plant all *seven* so that the tree has only *three* floors.',
        'planted>=7 floors<=3',
      ),
      'Who has to be first? The one in the middle. And after that, it’s the same question for each half.',
    ),
    hands(
      'A leaf that isn’t attached',
      'The function finds the correct place and creates a new node. Then it walks away, and the node belongs to nobody.',
      shapes(
        `class Node:
    def __init__(self, tag):
        self.tag, self.left, self.right = tag, None, None

def plant(node, tag):
    if node is None:
        return Node(tag)
    if tag < node.tag:
        plant(node.left, tag)        # change: node.left = plant(...)
    else:
        plant(node.right, tag)       # change: node.right = plant(...)
    return node

root = None
for tag in [40, 20, 60, 30, 50]:
    root = plant(root, tag)
    show(root, "planted " + str(tag))

def count(node):
    return 1 + count(node.left) + count(node.right) if node else 0
print("in the tree:", count(root))`,
        'Tie the result on, in both lines.',
        'plant(node.left, tag)        # change: node.left = plant(...) ~> node.left = plant(node.left, tag)\nplant(node.right, tag)       # change: node.right = plant(...) ~> node.right = plant(node.right, tag)',
        'in the tree: 5',
      ),
      'Without the two strings, only the root was there. Everybody else was born, and forgotten in the same moment.',
    ),
  ],
  2913: [
    hands(
      'Who takes the place?',
      'Tap a number to take it out. The green one has moved into the free place. Below, you can read the tree from left to right.',
      sim('dsPrune', {}, 'Take the *root* out three times.', 'roots>=3'),
      'The lower row never gets out of order. That’s the promise you have to keep when you take something out.',
    ),
    hands(
      'The wrong one moves in',
      'The root leaves, and this program takes its right neighbor as a replacement. Look at who ends up on the wrong side.',
      shapes(
        `root = make(40, 20, 70, 10, 30, 60, 80, 50)
show(root, "40 has to go")

def remove_root(root):
    next_one = root.right
    # change: while next_one.left: next_one = next_one.left
    tag = next_one.tag
    root.right = cut(root.right, tag)
    root.tag = tag
    return root

root = remove_root(root)
show(root, "somebody has moved in")

def is_right(node, low=0, high=999):
    return node is None or (low < node.tag < high
        and is_right(node.left, low, node.tag)
        and is_right(node.right, node.tag, high))
print("still a search tree:", is_right(root))`,
        'Go left as far as possible, to the smallest one on the right side.',
        '# change: while next_one.left: next_one = next_one.left ~> while next_one.left: next_one = next_one.left',
        'still a search tree: True',
        garden +
          `
def cut(node, tag):
    if node is None: return None
    if tag < node.tag: node.left = cut(node.left, tag)
    elif tag > node.tag: node.right = cut(node.right, tag)
    elif node.left is None: return node.right
    elif node.right is None: return node.left
    else:
        small = node.right
        while small.left: small = small.left
        node.tag = small.tag
        node.right = cut(node.right, small.tag)
    return node
`,
      ),
      '70 was in the right half, but 50 and 60 are smaller. Only 50, the next larger one, can stand above all the others.',
    ),
  ],
  2914: [
    hands(
      'Your own pile',
      'This walk only stops for a moment at each number, and the pile remembers the rest. But something’s missing: whole branches are never visited.',
      shapes(
        `root = make(40, 20, 60, 10, 30, 50, 70)
pile = []

def go_left(node):
    while node:
        pile.append(node)
        node = node.left

go_left(root)
seen = []
while pile:
    node = pile.pop()
    seen.append(node.tag)
    # change this line: go_left(node.right)
    show(root, pile=[n.tag for n in pile], here=node)

print("visited:", *seen)`,
        'After each number, its right branch is next.',
        '# change this line: go_left(node.right) ~> go_left(node.right)',
        'visited: 10 20 30 40 50 60 70',
        garden,
      ),
      'The pile never had more than three in it. The tree has three floors, and that’s no coincidence.',
    ),
    hands(
      'Stop after three',
      'Somebody wants the three smallest of 1,000 numbers. This version writes down the whole tree before it hands out the first one.',
      js(
        `let visited = 0
function collect(node) {
  if (!node) return []
  visited++
  return [...collect(node.left), node.tag, ...collect(node.right)]
}
function* walk(node) {
  if (!node) return
  visited++
  yield* walk(node.left)
  yield node.tag                     // hand out one, and wait
  yield* walk(node.right)
}

const smallest = []
for (const tag of collect(root)) {   // try walk(root)
  smallest.push(tag)
  if (smallest.length === 3) break
}
console.log('smallest:', smallest.join(', '))
console.log('visited:', visited)`,
        'Use the one that can wait: `walk(root)`.',
        'of collect(root)) {   // try walk(root) ~> of walk(root)) {',
        '/^visited: \\d\\d?$/',
        `const plant = (node, tag) => {
  if (!node) return { tag, left: null, right: null }
  if (tag < node.tag) node.left = plant(node.left, tag)
  else node.right = plant(node.right, tag)
  return node
}
let root = null
for (let i = 0; i < 1000; i++) root = plant(root, (i * 617 + 500) % 1000)`,
      ),
      'It only does the work that somebody asks for. The star and the word `yield` make a function that can wait.',
    ),
  ],
  2915: [
    hands(
      'Skip whole branches',
      'Move the two limits. Green is in the range, yellow was asked for nothing, and nobody went to the gray ones.',
      sim(
        'dsRange',
        {},
        'Find at least *three* numbers, while at least *nine* are never asked.',
        'hits>=3 skipped>=9',
      ),
      'The narrower the range, the more of the tree stays gray. The height is the only thing you always pay for.',
    ),
    hands(
      'From 25 to 45',
      'This function finds the correct numbers, but it walks through the whole tree for it. Two small questions make all the difference.',
      shapes(
        `root = make(40, 20, 60, 10, 30, 50, 70, 25, 35, 65, 80)
asked = []

def between(node, low, high):
    if node is None:
        return []
    asked.append(node.tag)
    found = []
    if True:                         # change: if node.tag > low
        found += between(node.left, low, high)
    if low <= node.tag <= high:
        found.append(node.tag)
    if True:                         # change: if node.tag < high
        found += between(node.right, low, high)
    return found

show(root)
print("found:", *between(root, 25, 45))
print("asked:", len(asked), "of 11")`,
        'Only go left if something large enough can be there, and only go right if something small enough can.',
        'if True:                         # change: if node.tag > low ~> if node.tag > low:\nif True:                         # change: if node.tag < high ~> if node.tag < high:',
        '/^asked: [1-7] of 11$/',
        garden,
      ),
      'The result is the same. What you’ve saved is every step into a branch where nothing could be.',
    ),
  ],
  2916: [
    hands(
      'Crooked or straight?',
      'The same numbers, planted in different orders. Yellow is the longest way from the root.',
      sim(
        'dsCrooked',
        {},
        'Plant all *15* tags so that the tree has only *four* floors.',
        'tags>=15 floors<=4',
      ),
      'Shuffling helps. Always taking the middle is perfect, but for that, you’d have to know everybody in advance.',
    ),
    hands(
      'Two hundred tags',
      'The program plants 200 tags in order and measures the tree. Then shuffle them, and measure again.',
      python(
        `from random import seed, shuffle
seed(8)

tags = list(range(200))
# change this line: shuffle(tags)

root, floors, steps = None, 1, 0
for tag in tags:
    new, depth = [tag, None, None], 1     # tag, left, right
    here = root
    while here:
        side = 1 if tag < here[0] else 2
        depth += 1
        steps += 1
        if here[side] is None: break
        here = here[side]
    if here: here[side] = new
    root = root or new
    floors = max(floors, depth)

print("floors:", floors)
print("questions per tag:", round(steps / 200, 1))`,
        'Shuffle the tags before you plant them.',
        '# change this line: shuffle(tags) ~> shuffle(tags)',
        '/^floors: [12]\\d$/',
      ),
      'The best possible tree for 200 tags has eight floors. Chance alone gets you surprisingly close.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
