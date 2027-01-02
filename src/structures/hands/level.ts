import { hands, sim, type Page } from '../../read/model.ts'
import { c, shapes } from '../../run/model.ts'

// Nodes, a planted tree and the two turns, so that the programs on the page stay short
const garden = `class Node:
    def __init__(self, tag):
        self.tag, self.left, self.right = tag, None, None
def plant(root, tag):
    if root is None: return Node(tag)
    if tag < root.tag: root.left = plant(root.left, tag)
    else: root.right = plant(root.right, tag)
    return root
def make(*tags):
    root = None
    for tag in tags: root = plant(root, tag)
    return root
def height(node):
    return 1 + max(height(node.left), height(node.right)) if node else 0
`
const turns = `def turn_left(top):
    up = top.right
    top.right, up.left = up.left, top
    return up
def turn_right(top):
    up = top.left
    top.left, up.right = up.right, top
    return up
`
const drawer = `class Drawer:
    def __init__(self, numbers, kids=()):
        self.numbers, self.kids = list(numbers), list(kids)
    def __getattr__(self, name):
        if name == "name": return " ".join([str(n) for n in self.numbers])
        raise AttributeError(name)
def put(drawer, number):
    place = len([n for n in drawer.numbers if n < number])
    if drawer.kids:
        more = put(drawer.kids[place], number)
        if more:
            drawer.kids = drawer.kids[:place] + [more[0], more[2]] + drawer.kids[place + 1:]
            drawer.numbers.insert(place, more[1])
    else: drawer.numbers.insert(place, number)
    return split(drawer) if len(drawer.numbers) > ROOM else None
def floors(drawer):
    return 1 + (floors(drawer.kids[0]) if drawer.kids else 0)
`
export default {
  2917: [
    hands(
      'Seven in a row',
      'Tap a number, and it changes places with the one above it. Each tap is one turn.',
      sim('dsTurn', {}, 'Make this chain into a tree with only *three* floors.', 'floors<=3'),
      'The lower row has never changed. Turns can’t break the order, so you can turn as much as you like.',
    ),
    hands(
      'Somebody fell off',
      'This function turns the tree to the left. But it forgets the branch in the middle. What’s lost is shown in red at the bottom.',
      shapes(
        `root = make(20, 10, 40, 30, 50, 25, 35)
show(root, "before")

def turn_left(top):
    up = top.right
    # change this line: top.right = up.left
    up.left = top
    return up

root = turn_left(root)
show(root, "after")

def count(node, seen=()):
    if node is None or node.tag in seen:
        return 0
    seen = seen + (node.tag,)
    return 1 + count(node.left, seen) + count(node.right, seen)
print("still here:", count(root), "of 7")`,
        'Give the middle branch to the old top, *before* the other string is used for something else.',
        '# change this line: top.right = up.left ~> top.right = up.left',
        'still here: 7 of 7',
        garden,
      ),
      'Without that line, 30 and its children had nobody, and the two others pointed at each other in a circle.',
    ),
  ],
  2918: [
    hands(
      'Nobody leans by more than one',
      'The small number below each node is the difference between its two sides. If a node turns red, straighten it up.',
      sim(
        'dsLean',
        {},
        'Plant *twelve* numbers and straighten up whatever gets crooked.',
        'planted>=12 crooked<=0',
      ),
      'You had to do something a few times, and each time it was only *one* place. The rest of the tree was never touched.',
    ),
    hands(
      'Straighten up on the way back',
      'Fifteen tags arrive in order, which is the worst case for a plain tree. One line makes the tree look after itself.',
      shapes(
        `def straighten(node):
    lean = height(node.left) - height(node.right)
    if lean < -1:
        return turn_left(node)
    if lean > 1:
        return turn_right(node)
    return node

def plant(node, tag):
    if node is None:
        return Node(tag)
    if tag < node.tag:
        node.left = plant(node.left, tag)
    else:
        node.right = plant(node.right, tag)
    return node                      # try straighten(node)

root = None
for tag in range(1, 16):
    root = plant(root, tag)
show(root)
print("floors:", height(root))`,
        'Check each node on the way back up: `return straighten(node)`.',
        'return node                      # try straighten(node) ~> return straighten(node)',
        'floors: 4',
        garden + turns,
      ),
      'Fifteen floors became four. And the function only looks at the nodes on the way down, never at the others.',
    ),
  ],
  2919: [
    hands(
      'Four times crooked',
      'Three numbers can be crooked in four ways. Turn the top one or the middle one until there are only two floors.',
      sim('dsKinds', {}, 'Straighten up all *four* of them.', 'done>=4'),
      'A straight line needs one turn, and a zigzag needs two. At the end, all four look the same.',
    ),
    hands(
      'The zigzag wins',
      'This tree straightens itself up, but only with simple turns. Now somebody plants 10, 30 and 20.',
      shapes(
        `def straighten(top):
    if height(top.right) - height(top.left) < 2:
        return top
    up = top.right
    if height(up.left) > height(up.right):
        print("a zigzag at", top.tag)
        # change this line: top.right = turn_right(up)
    return turn_left(top)

root = make(10, 30, 20)
show(root, "before")

root = straighten(root)
show(root, "after")
print("floors:", height(root))`,
        'Turn the lower one to the right first.',
        '# change this line: top.right = turn_right(up) ~> top.right = turn_right(up)',
        'floors: 2',
        garden + turns,
      ),
      'Without it, the tree only flipped over to the other side. With it, the middle number has come to the top.',
    ),
  ],
  2920: [
    hands(
      'Paint by rules',
      'Tap a node to paint it red or black. The long ways need some red, or they’ll have too many black ones.',
      sim('dsPaint', {}, 'Paint this tree so that all *three* rules are kept.', 'kept>=1'),
      'The short ways are black all through. The long ones switch between red and black, and can’t get any longer than that.',
    ),
    hands(
      'Three lines of paint and turns',
      'This is a whole red-black tree. Each of the three lines repairs one thing that can go wrong. But one of them is switched off.',
      shapes(
        `def plant(node, tag):
    if node is None:
        return Node(tag)                 # newcomers are red
    if tag < node.tag:
        node.left = plant(node.left, tag)
    else:
        node.right = plant(node.right, tag)
    if red(node.right) and not red(node.left):
        node = turn_left(node)
    if red(node.left) and red(node.left.left):
        node = turn_right(node)
    # change: if red(node.left) and red(node.right): split(node)
    return node

root = None
for tag in range(1, 16):
    root = plant(root, tag)
    root.color = "black"
show(root)
print("floors:", height(root))`,
        'Two red children? Then paint both black, and the one above them red.',
        '# change: if red(node.left) and red(node.right): split(node) ~> if red(node.left) and red(node.right): split(node)',
        'floors: 4',
        garden.replace(
          'self.tag, self.left, self.right = tag, None, None',
          'self.tag, self.left, self.right, self.color = tag, None, None, "red"',
        ) +
          turns
            .replace(
              '    return up\ndef',
              '    up.color, top.color = top.color, "red"\n    return up\ndef',
            )
            .replace(/return up\n$/, 'up.color, top.color = top.color, "red"\n    return up\n') +
          `def red(node): return node is not None and node.color == "red"
def split(node):
    node.left.color = node.right.color = "black"
    node.color = "red"
`,
      ),
      'The line that was off is only paint, no turn at all. It’s called split, and the next lesson shows you why.',
    ),
  ],
  2921: [
    hands(
      'Drawers that split',
      'Put the numbers in one by one. Then look at the same tree in red and black.',
      sim(
        'dsDrawers',
        {},
        'Put *nine* numbers in, and then show the tree in red and black.',
        'numbers>=9 colors>=1',
      ),
      'Switch back and forth a few times. Whoever’s red shares a drawer with the black one above.',
    ),
    hands(
      'How much fits in a drawer?',
      'Here’s the function that splits a full drawer. The middle number moves up, and the rest is divided. Try larger drawers.',
      shapes(
        `ROOM = 2                         # change this number: 4

def split(drawer):
    numbers, kids = drawer.numbers, drawer.kids
    middle = len(numbers) // 2
    left = Drawer(numbers[:middle], kids[:middle + 1])
    right = Drawer(numbers[middle + 1:], kids[middle + 1:])
    return left, numbers[middle], right

root = Drawer([])
for number in range(1, 16):
    more = put(root, number)
    if more:
        left, middle, right = more
        root = Drawer([middle], [left, right])
        show(root, "a new floor")

show(root)
print("floors:", floors(root))`,
        'Make room for *four* numbers in each drawer.',
        'ROOM = 2                         # change this number: 4 ~> ROOM = 4',
        'floors: 2',
        drawer,
      ),
      'Wide drawers make flat trees. On a disk, each floor is a slow trip, so there they make them hundreds of numbers wide.',
    ),
  ],
  2922: [
    hands(
      'Roll for your place',
      'These numbers come in order. Turn on the dice, and roll a few times. The small numbers are the dice, and the higher one is always above.',
      sim(
        'dsDice',
        {},
        'Get *12* numbers or more into a tree with at most *six* floors.',
        'n>=12 floors<=6',
      ),
      'Each roll gives you another tree, and nearly all of them are good. It’s very hard to have bad luck with dice.',
    ),
    hands(
      'Sorted, and still flat',
      'A hundred tags arrive in order. Everybody gets a number, and the higher one moves up. But at the moment, everybody gets the same.',
      shapes(
        `from random import seed, randint
seed(5)

def plant(node, tag):
    if node is None:
        node = Node(tag)
        node.luck = 1                # try randint(1, 1000000)
        return node
    if tag < node.tag:
        node.left = plant(node.left, tag)
        if node.left.luck > node.luck:
            node = turn_right(node)
    else:
        node.right = plant(node.right, tag)
        if node.right.luck > node.luck:
            node = turn_left(node)
    return node

root = None
for tag in range(100):
    root = plant(root, tag)
print("floors:", height(root))`,
        'Let everybody roll a number of their own.',
        'node.luck = 1                # try randint(1, 1000000) ~> node.luck = randint(1, 1000000)',
        '/^floors: 1\\d$/',
        garden + turns,
      ),
      'Two comparisons and two turns: that’s the whole thing. No heights, no colors, and no special cases.',
    ),
  ],
  2923: [
    hands(
      'The tree learns',
      'Tap the numbers you need. Use a few of them again and again, and watch where they go.',
      sim(
        'dsFame',
        {},
        'Use *three* different numbers, *ten* times in all, with at most *30* questions.',
        'kinds>=3 asked>=10 steps<=30',
      ),
      'Now switch it off and do the same with numbers from the bottom. The perfect tree doesn’t know what you like.',
    ),
    hands(
      'One step or two?',
      'Nine numbers hang in a long chain, and somebody needs the 1 at the very end. If it just climbs, the chain stays a chain.',
      shapes(
        `root = make(9, 8, 7, 6, 5, 4, 3, 2, 1)
show(root, "before")

while root.tag != 1:
    parent, grandparent = above(root, 1)
    if grandparent:
        root = lift(root, 1)         # change the 1 to parent.tag
    root = lift(root, 1)
    show(root)

print("floors:", height(root))`,
        'When three stand in a line, lift the *parent* first, and then yourself.',
        'root = lift(root, 1)         # change the 1 to parent.tag ~> root = lift(root, parent.tag)',
        '/^floors: [456]$/',
        garden +
          turns +
          `
def above(node, tag):
    way = [None, None]
    while node.tag != tag:
        way.append(node)
        node = node.left if tag < node.tag else node.right
    return way[-1], way[-2]
def lift(node, tag):
    if node.tag == tag: return node
    if tag < node.tag:
        if node.left.tag == tag: return turn_right(node)
        node.left = lift(node.left, tag)
    else:
        if node.right.tag == tag: return turn_left(node)
        node.right = lift(node.right, tag)
    return node
`,
      ),
      'The same number of turns, only in another order. And everybody on the way is now about half as deep as before.',
    ),
  ],
  2924: [
    hands(
      'Take the express',
      'The yellow strings are the ones you look at. Choose a coin, and ride to different stations.',
      sim(
        'dsSkip',
        {},
        'Ride to station *65* or further with at most *five* looks.',
        'wanted>=65 looks<=5',
      ),
      'Nobody planned these lines. They come from coins, and the ride is still short nearly every time.',
    ),
    hands(
      'Get on at the top',
      'The search works on every floor. But this passenger always gets on at the ground floor, and so the tram stops everywhere.',
      shapes(
        `head = build([1, 2, 1, 3, 1, 2, 1, 4, 1, 2, 1, 3, 1, 2])

def find(wanted, level):
    node, path = head, []
    while level >= 0:
        next_one = node.next[level]
        if next_one is None:
            level -= 1
            continue
        path.append((level, next_one))
        if next_one.tag == wanted:
            break
        if next_one.tag < wanted:
            node = next_one          # ride on
        else:
            level -= 1               # too far, so change lines
    return path

path = find(110, 0)                  # try find(110, 3)
show_levels(head.next[0], "to 110", path)
print("looks:", len(path))`,
        'Get on at the highest line, number 3.',
        'path = find(110, 0)                  # try find(110, 3) ~> path = find(110, 3)',
        '/^looks: [1-5]$/',
        `class Node:
    def __init__(self, tag, high):
        self.tag, self.next = tag, [None] * high
def build(highs):
    head = Node(0, 4)
    last = [head] * 4
    for i, high in enumerate(highs):
        node = Node(i * 10 + 10, high)
        for level in range(high):
            last[level].next[level] = node
            last[level] = node
    return head
`,
      ),
      'The same chain and the same loop. Where you get on makes all the difference.',
    ),
  ],
  2925: [
    hands(
      'Who’s in place seven?',
      'The small numbers say how many are in a branch. Decide at each node where the place you’re looking for must be.',
      sim('dsRank', {}, 'Find out who’s in place *9*.', 'place>=9 place<=9 found>=1'),
      'You never counted anybody. At each fork, one number told you how many you could skip.',
    ),
    hands(
      'Don’t forget those behind you',
      'The function walks to whoever is in a certain place. But when it goes right, it forgets that it has already passed a few.',
      c(
        `#include <stdio.h>
#include <stdlib.h>
struct Node { int tag, size; struct Node *left, *right; };
int size(struct Node *n) { return n ? n->size : 0; }

int who(struct Node *n, int place) {
    if (!n) return -1;
    int left = size(n->left);
    if (place <= left) return who(n->left, place);
    if (place == left + 1) return n->tag;
    return who(n->right, place);     /* change: place - left - 1 */
}

int main() {
    struct Node a = {10, 1}, b = {30, 1}, d = {70, 1}, f = {90, 1};
    struct Node e = {20, 3, &a, &b}, g = {80, 3, &d, &f};
    struct Node root = {50, 7, &e, &g};
    for (int place = 1; place <= 7; place++)
        printf("place %d: %d\\n", place, who(&root, place));
    return 0;
}`,
        'On the right side, everybody on the left and the node itself are behind you. Subtract them.',
        'return who(n->right, place);     /* change: place - left - 1 */ ~> return who(n->right, place - left - 1);',
        'place 6: 80',
      ),
      'With a −1, nobody was in that place at all. Now all seven are found, and none takes more than three steps.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
