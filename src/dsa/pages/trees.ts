import { python } from '../../run/model.ts'
import { tree } from './boards.ts'
import {
  choose,
  code,
  compare,
  dial,
  lesson,
  page,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const trees = [
  lesson(
    [
      page(
        'A tree that grows downward',
        `In computing, [[trees|tree]] grow upside down. The [[root]] is at the top, and the [[leaves|leaf]] are at the bottom. Each node can have children, and in a *binary* tree there are two at most.

Folders on your computer are a tree. So are a family’s descendants, a company’s departments and the headings of a report.`,
        tree('A B C D E'),
      ),
      page(
        'Let the children do the work',
        `How high is this tree? You could trace every path. Or you do what a lazy boss does: ask your two children how high *they* are, take the larger number and add one.

Every node asks the same question. The ones at the bottom answer first, and the answers travel up.`,
        story(
          'The leaves=C, D and E have nobody below them. Height 1.|B asks=D says 1, and E says 1. So B says 2.|A asks=B says 2, and C says 1. So A says 3.',
          (i) => tree('A B C D E', [[2, 3, 4], [1], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'A function that calls itself',
        `In code, that’s nearly word for word the same. The function asks itself for the two children. This is [[recursion]].

It needs one case it can answer without asking anybody: the empty tree has height 0. That’s the [[base case]]. Leave it out, and the questions never stop.`,
        code(
          'def height(node):\n    if node is None:\n        return 0\n    left = height(node.left)\n    right = height(node.right)\n    return 1 + max(left, right)',
          [1, 2],
          'Nobody there? Then 0.',
        ),
      ),
      page(
        'Low and wide',
        `If every node has two children, each level holds twice as many nodes as the one above. That's why trees are so useful. You can store a million things and still never be more than twenty steps away from the top.

But the shape isn't a gift. In a search tree, it depends on the order in which the keys arrive. Smaller keys go to the left and larger ones to the right, and nobody moves over to make room.`,
        sim(
          'tree',
          { kind: 'search', keys: [50] },
          'Insert keys one by one until you have seven of them on only three levels.',
          'keys=7 height<=3',
        ),
      ),
    ],
    [
      page(
        'Nodes or edges?',
        `There’s a small trap in the word *height*. Some people count nodes, and others count the steps between them.

Your formula stays the same. Only the value for the empty tree changes: 0 if you count nodes, −1 if you count edges.`,
        python(
          `empty = 0  # height of an empty tree, try -1

def height(node):
    if node is None:
        return empty
    left, right = node
    return 1 + max(height(left), height(right))

leaf = (None, None)
print("one node:", height(leaf))
print("a parent with a child:", height((leaf, None)))`,
          'Count the edges: set `empty` to `-1`.',
          'empty = 0 ~> empty = -1',
          'one node: 0',
        ),
      ),
    ],
    ['', 'A leaf has no children at all. It doesn’t matter how high up it is.'],
    [
      'The height of a node depends only on the heights of its two children.',
      'Leaves can appear on different levels, and each one ends a path from the root.',
    ],
  ),
  lesson(
    [
      page(
        'The table of contents',
        `Read the table of contents of a book aloud. Chapter 1, then 1.1, then 1.2. Only then chapter 2, followed by 2.1 and 2.2.

You name a heading *before* the things inside it, and you finish one chapter before you begin the next. Without knowing it, you’ve walked through a [[tree]] in [[preorder]].`,
        tree('All 1 2 1.1 1.2 2.1 2.2', [0, 1, 3, 4, 2, 5, 6], true),
      ),
      page(
        'Before, between or after',
        `The walk is always the same: around the tree, left before right. What changes is the moment when you write a node down.

Three names for one walk. If you remember *when* you write, you don’t need to memorize the names.`,
        choose(
          'before|between|after',
          [
            'If you write a node down {} its children, it’s **preorder**: A, B, C.',
            'If you write it down {} its children, it’s **inorder**: B, A, C.',
            'If you write it down {} its children, it’s **postorder**: B, C, A.',
          ],
          (i) =>
            tree(
              'A B C',
              [
                [0, 1, 2],
                [1, 0, 2],
                [1, 2, 0],
              ][i],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Which one do you need?',
        `Ask what has to be there first. If you copy a folder, you create the folder before its files. Parents first: preorder.

If you delete a folder, you remove the files before the folder. Children first: [[postorder]]. The height of a tree is postorder, too, since you need the children’s answers.`,
        versus(
          'Parents first: Copy a folder; Print an outline',
          'Children first: Delete a folder; Add up sizes',
        ),
      ),
      page(
        'Without recursion',
        `You can also walk with a pile of *things still to do*. Take the top one, write it down, and put its children on the pile. The right one goes first, so that the left one ends up on top.

That’s what recursion does behind the scenes. The computer keeps the pile for you.`,
        story(
          'Take A=Write A. Put C on the pile, then B.|Take B=Write B. Put E on the pile, then D.|Take D=Write D. It has no children.|Take E, then C=Write both. The pile is empty: A, B, D, E, C.',
          (i) => stack(['B|C', 'D|E|C', 'E|C', 'empty'][i], 0),
        ),
      ),
    ],
    [
      page(
        'Saving a tree as a list',
        `Can you store a tree in a text file and build it again? The preorder alone isn’t enough. *A, B* could mean that B is on the left or on the right.

So write down the gaps as well. An empty box says *nobody here*. With the gaps, there’s only one tree that fits.`,
        strip('A|B|-|-|C|-|-', [2, 3, 5, 6]),
      ),
    ],
    [
      '',
      'Write down a node the moment you arrive. Then finish everything on its left before you look at its right side.',
    ],
    [
      'In preorder, a node is always visited before anything below it.',
      'A whole left part is finished before the right part begins, however deep it goes.',
    ],
    'The root is always first.|Its left child comes next.|Still on the left side, so before C.|The left side is finished.|Below C, so after it.',
  ),
  lesson(
    [
      page(
        'A tree with a rule',
        `In this tree, every node keeps a promise: everything on its left is smaller, and everything on its right is larger. Not only the direct children. *Everything.*

It’s called a [[binary search tree]]. It’s like a sorted list that you can enter in the middle.`,
        tree('50 30 70 20 40 60 80'),
      ),
      page(
        'Looking something up',
        `Where's the 60? At each node, one comparison tells you which side it must be on. The other side is out. Type a number and press Find to see the path light up.

It's binary search again, only that somebody has drawn all the midpoints for you. If a key isn't there, the path ends at the empty spot where it would have to be.`,
        sim(
          'tree',
          { kind: 'search', keys: [50, 30, 70, 20, 40, 60, 80, 65] },
          'Find a key that takes four steps.',
          'steps>=4',
        ),
      ),
    ],
    [
      page(
        'Squash it flat',
        `Imagine pressing the tree flat from above, so that all nodes fall onto one line. You get 20, 30, 40, 50, 60, 70, 80.

That’s [[inorder]]: left part, node, right part. The order comes from the promise. If somebody has broken the promise, the walk doesn’t repair it. It just comes out unsorted, and that’s a good test.`,
        tree('50 30 70 20 40 60 80', [3, 1, 4, 0, 5, 2, 6], true),
      ),
      page(
        'Stop when you’ve seen enough',
        `A popular question: what’s the third smallest key? You don’t have to walk through the whole tree.

Count while you walk, and leave as soon as you’ve arrived.`,
        dial(
          'Nodes visited',
          [1, 7, 3],
          (n) =>
            'Stop after {} visit' +
            (n > 1 ? 's' : '') +
            ', and you’re standing on **' +
            (10 + n * 10) +
            '**.',
          (n) => tree('50 30 70 20 40 60 80', [3, 1, 4, 0, 5, 2, 6].slice(0, n), true),
        ),
      ),
    ],
    [
      page(
        'When the tree tips over',
        `A search tree is only fast if it's reasonably balanced. Insert keys in a sorted order, and each one goes to the right of the last. You get a list that merely looks like a tree, and every search walks through all of it.

Now press *Keep it balanced*. Real databases and libraries use trees that repair themselves whenever one side gets too deep. It costs a little work with every insertion and keeps each search short.`,
        sim(
          'tree',
          { kind: 'search', keys: [10, 20, 30] },
          'Build the worst tree you can: six keys on six levels.',
          'keys>=6 height>=6',
        ),
      ),
    ],
    [
      'In a search tree, everything smaller than 5 is on its left. When do those numbers have to come out if the result should be sorted?',
      'For every node, do three things in order: the whole left side, the node itself, the whole right side.',
    ],
    [
      'A node comes out after everything smaller and before everything larger.',
      'Reading a search tree from left to right gives you its keys in sorted order.',
    ],
  ),
  lesson(
    [
      page(
        'Floor by floor',
        `You visit an office building and want to greet everyone, floor by floor, from the top down. You don’t go into the basement and then back up to the third floor.

This is called [[level order]]. It needs a [[queue]]: whoever you discover first gets visited first.`,
        tree('A B C D E F G', [0, 1, 2, 3, 4, 5, 6], true),
      ),
      page(
        'Watch the line',
        `Take somebody from the front, and send their children to the back.

Look at the second step. D and E are already waiting, although C hasn’t had its turn. Two levels are in line at the same time.`,
        story(
          'Begin=Only A is waiting.|Take A=Its children B and C join.|Take B=Its children D and E join, behind C.|Take C=No children. D and E are left.',
          (i) => strip(['A', 'B|C', 'C|D|E', 'D|E'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'Where does one level end?',
        `Sometimes the task wants a list for each level. The line doesn’t tell you where one ends and the next one begins.

So count before you start. If three people are waiting *now*, then the next three belong to this level. Everybody who joins in the meantime belongs to the next.`,
        code(
          'while line:\n    level = []\n    for _ in range(len(line)):\n        node = line.popleft()\n        level.append(node.value)\n        add_children(node, line)\n    result.append(level)',
          [2],
          'The size, fixed in advance',
        ),
      ),
      page(
        'A subtle mistake',
        `Somebody writes \`while line:\` for the inner loop as well.

The code still visits everyone, in the right order. That’s why this bug is easy to overlook until you see the output.`,
        python(
          `freeze = False  # try True
children = {5: [2, 7], 2: [1, 3], 7: [], 1: [], 3: []}

line, levels = [5], []
while line:
    level = []
    size = len(line)
    while line and (not freeze or size > 0):
        node = line.pop(0)
        level.append(node)
        line += children[node]
        size -= 1  # without this, it eats the next floor, too
    levels.append(level)
print(levels)`,
          'Freeze the size: set `freeze` to `True`.',
          'freeze = False ~> freeze = True',
          '[[5], [2, 7], [1, 3]]',
        ),
      ),
    ],
    [
      page(
        'How long can the line get?',
        `The line has to hold a whole level. In a wide tree, that’s a lot.

A depth-first walk needs memory for one path only. If a tree is very wide, that can matter. If it’s very deep, it’s the other way around.`,
        dial(
          'Level, counted from 0',
          [0, 20, 10],
          (n) =>
            'Level {} of a full tree has **' +
            (2 ** n).toLocaleString('en-US') +
            ' node' +
            (n ? 's' : '') +
            '**, all in line at once.',
        ),
      ),
    ],
    [
      '',
      'Work through the queue step by step. Take one node out at the front, and put its children in at the back.',
    ],
    [
      'Each level is as large as the queue was at the moment that level began.',
      'When a level is finished, the queue holds exactly the next level.',
    ],
    'Only the root.|The two children, 2 and 7.|1 and 3. The 7 has no children.',
  ),
  lesson(
    [
      page(
        'House rules from everyone',
        `Your mother says: home before ten. Your grandmother says: not before eight, she’s napping. Neither rule replaces the other. You have to be back between eight and ten.

In a [[binary search tree]], it’s the same. Every ancestor adds a rule, and all of them still apply far below.`,
        table(
          'Node,Allowed range/50 at the top,anything/30 on its left,below 50/40 on its right,30 to 50/70 on the right,above 50',
        ),
      ),
      page(
        'The range gets narrower',
        `Let’s follow one path: down to the left, then twice to the right.

Going left lowers the ceiling. Going right raises the floor. The other limit stays as it was.`,
        walk(
          'At 50=No limits yet.|Left, to 30=Must be below 50.|Right, to 40=Must be above 30, and still below 50.|Right again=Above 40, and still below 50.',
          (i) => tree('50 30 70 20 40', [[0], [0, 1], [0, 1, 4], [0, 1, 4]][i]),
        ),
      ),
    ],
    [
      page(
        'Pass the limits along',
        `The function gets the two limits from above and passes them on, each time with one of them tightened.

At the root, there are no limits, so start with minus and plus infinity. Notice what’s *not* in the code: no comparison between a parent and its child. The limits already contain it.`,
        code(
          'def ok(node, low, high):\n    if node is None: return True\n    v = node.value\n    if not low < v < high: return False\n    return (ok(node.left, low, v)\n        and ok(node.right, v, high))',
          [4, 5],
          'One limit changes, one stays',
        ),
      ),
      page(
        'Another way to check',
        `You already know what a search tree looks like when you squash it flat.

Both solutions take one walk through the tree. Choose the one you can explain without stumbling.`,
        python(
          `inorder = [1, 3, 6, 8]  # the squashed tree, try 2 for 6

for a, b in zip(inorder, inorder[1:]):
    # Each key has to be larger than the one before.
    if a >= b:
        print(a, "then", str(b) + ": not a search tree")
        break
else:
    print("a search tree")`,
          'Hide a mistake: change the `6` to `2`.',
          'inorder = [1, 3, 6, 8] ~> inorder = [1, 3, 2, 8]',
          '3 then 2: not a search tree',
        ),
      ),
    ],
    [],
    [
      '',
      'Write the allowed range next to each node, starting with the root. Each step to the left lowers the upper limit, and each step to the right raises the lower one.',
    ],
    [
      'Being right for the parent isn’t enough, since every ancestor sets a limit.',
      'A key can fit its parent and still stand on the wrong side of the root.',
    ],
    'Nothing is above it, so anything goes.|3 is below 8. Fine.|10 is above 8. Fine.|1 is below 3 and below 8. Fine.|Above 3, but not below 8.',
  ),
  lesson(
    [
      page(
        'A hike with exactly $20',
        `You’re on a mountain with several trails down. Every hut charges you something, and you’d like to arrive at the bottom with exactly nothing left of your $20.

In this [[tree]], one path does that: 8, then 5, then 7. It goes from the [[root]] to a [[leaf]], and that’s part of the deal. Stopping halfway doesn’t count.`,
        tree('8 5 9 4 7 2 6', [0, 1, 4], true),
      ),
      page(
        'Carry what’s left',
        `Don’t add up along the way and compare at the end. Take the $20 with you and pay as you go. Then every node only needs to know one number.

When a path fails, you go back up. The money you had at the junction is still the same, since each call has its own copy.`,
        walk(
          'At 8=20 − 8 = 12 left.|At 5=12 − 5 = 7 left.|At 4=7 − 4 = 3 left, and it’s a leaf. Wrong path.|At 7=7 − 7 = 0 left, and it’s a leaf. Found!',
          (i) => tree('8 5 9 4 7 2 6', [[0], [0, 1], [0, 1, 3], [0, 1, 4]][i]),
        ),
      ),
    ],
    [
      page(
        'Check for a leaf first',
        `Many people write: *if the node is empty and the rest is 0, return true.* It looks elegant, and it’s wrong. A node with only one child has an empty side, too, and there the path hasn’t ended.

So ask explicitly: does this node have no children at all? Only then compare.`,
        code(
          'def path(node, rest):\n    if node is None: return False\n    rest -= node.value\n    if is_leaf(node): return rest == 0\n    return (path(node.left, rest)\n         or path(node.right, rest))',
          [3],
          'Only a leaf may say yes',
        ),
      ),
      page(
        'May you give up early?',
        `The rest has become negative. Is there any point in going on?

You’ll meet this kind of question again and again. Before you skip something, name the assumption that allows it.`,
        choose('all positive|partly negative', [
          'If the values are {}, you can **stop right away**. It’s only going to get worse.',
          'If the values are {}, you have to **go on**. A −5 further down could still fix it.',
        ]),
      ),
    ],
    [],
    [
      'The money is gone, but have you arrived? Check whether 4 is really the end of a path.',
      'Subtract each value on the way down. A path counts only if you reach a leaf and nothing is left over.',
    ],
    [
      'A path has to end at a leaf, so a budget of zero halfway down doesn’t count.',
      'If you carry the rest of the budget down, a leaf can decide on its own whether it’s the goal.',
    ],
  ),
  lesson(
    [
      page(
        'The last stop together',
        `Two friends get on the same subway. For a while, they ride together. Then the line splits, and each goes their own way. Where did they last stand on the same platform?

In a [[tree]], that’s the *lowest* [[common ancestor]]. The root is always one they share, but usually there’s one further down.`,
        tree('A B C D E F G', [1, 3, 4]),
      ),
      page(
        'Two paths upward',
        `If every node knows its parent, you can simply walk up. Let’s do it for F and G.

It’s the same trick as with repeated values: remember one path in a [[set]] and look for the first match on the other.`,
        story(
          'Up from F=F, C, A. Remember all three.|Start at G=Is G among them? No.|One up: C=Is C among them? Yes. That’s the one.',
          (i) => tree('A B C D E F G', [[5, 2, 0], [6], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'Asking from the top',
        `Usually, nodes don’t know their parents. Then let each node ask both sides: *have you seen one of the two?*

If both sides say yes, the paths split right here. If only one does, pass its answer up. This little function is worth understanding slowly, because the same variable carries two meanings: *found one of them* and *found the answer*.`,
        code(
          'def find(node, p, q):\n    if node in (None, p, q): return node\n    left = find(node.left, p, q)\n    right = find(node.right, p, q)\n    if left and right: return node\n    return left or right',
          [4],
          'Both sides said yes',
        ),
      ),
      page(
        'In a search tree, it’s easier',
        `If the tree is sorted, you don’t need to search both sides.

Whenever a task mentions that a tree is a [[binary search tree]], use it. It’s never mentioned by accident.`,
        python(
          `tree = {50: (30, 70), 30: (20, 40), 70: (60, 80)}
a, b = 20, 40  # try 20, 60

here = 50
while True:
    left, right = tree[here]
    # Both on the same side? Then follow them.
    if a < here and b < here:
        here = left
    elif a > here and b > here:
        here = right
    else:
        break
print("they split at", here)`,
          'Look for the ancestor of 20 and `60`.',
          'a, b = 20, 40 ~> a, b = 20, 60',
          'they split at 50',
        ),
      ),
    ],
    [
      page(
        'Where you’ve seen it',
        `This isn’t only an exercise. Tools you use every day ask the same question.

As soon as things branch, somebody wants to know where they were last the same.`,
        tiles(
          'Git=Two branches changed the same file. What did it look like before they split?|A company=Who’s the lowest manager in charge of both teams?|Web pages=You drag from one element to another. Which box contains both?',
        ),
      ),
    ],
    [
      '',
      'Walk up from S and from V and find the first node that both paths share. A node counts as its own ancestor.',
    ],
    [
      'The lowest common ancestor is the last node the two paths from the root have in common.',
      'If one node lies above the other, it’s the answer itself.',
    ],
    'Both are children of B, and B is lower than A.|They’re on different sides of the root.|E is below B, so B covers both.',
  ),
  lesson(
    [
      page(
        'The longest walk in the tree',
        `Pick any two nodes in a [[tree]] and walk from one to the other. What’s the longest such walk? Its length is called the [[diameter]].

The walk goes up for a while, turns around once and goes down again. In this tree, D to C is one of the longest: up to B, up to A, down to C.`,
        tree('A B C D E', [3, 1, 0, 2], true),
      ),
      page(
        'Two different numbers',
        `Each node has to answer two questions, and mixing them up is the classic mistake.

The first number goes up to the parent. The second one is just compared with the best result so far.`,
        compare(
          'What I pass up=My longer arm, plus the step to my parent. A path can’t go down two arms and still go up.',
          'What I score=Both arms together. That’s the longest walk that turns around at me.',
          tree('A B C D E', [1, 3]),
          tree('A B C D E', [3, 1, 4], true),
        ),
      ),
    ],
    [
      page(
        'From the bottom up',
        `Count the steps along the longest arm below each node.

Every node does a tiny bit of work, and one walk through the tree is enough.`,
        story(
          'D, E, C=No arms. They score 0.|B=One step down on each side. It scores 1 + 1 = 2.|A=Two steps down on the left, one on the right. It scores 2 + 1 = 3.',
          (i) =>
            tree(
              'A B C D E',
              [
                [2, 3, 4],
                [1, 3, 4],
                [0, 1, 3, 2],
              ][i],
            ),
        ),
      ),
      page(
        'A height function with a side job',
        `The code is the height function you already know. While it computes heights, it keeps an eye on something else and notes the best score.

This pattern is common with trees: *return* one thing, and *remember* another.`,
        code(
          'def height(node):\n    global best\n    if node is None: return 0\n    left = height(node.left)\n    right = height(node.right)\n    best = max(best, left + right)\n    return 1 + max(left, right)',
          [5, 6],
          'Remember one, return the other',
        ),
      ),
    ],
    [
      page(
        'Not always through the top',
        `You might think the longest walk has to pass through the root. It’s the obvious guess.

So the best score has to be collected at *every* node. If you only look at the root, a lopsided tree will prove you wrong.`,
        python(
          `only_root = True  # try False
# how far each node reaches on its left and right side
arms = {"root": (3, 0), "B": (2, 2), "leaf": (0, 0)}

best = 0
for node, (left, right) in arms.items():
    if only_root and node != "root":
        continue
    best = max(best, left + right)  # a walk that turns here
print("longest walk:", best)`,
          'Look at every node: set `only_root` to `False`.',
          'only_root = True ~> only_root = False',
          'longest walk: 4',
        ),
      ),
    ],
    [
      'A path may bend only once. If a parent wants to continue it upward, which part of each child’s side can still be used?',
      'Find the longest arm on each side of the root and join them there. Count every node on the way.',
    ],
    [
      'A path that continues upward can use only one arm, and one that bends here can use both.',
      'The longest path through a node joins the deepest arm on its left with the deepest one on its right.',
    ],
  ),
]
