import { total, problem as p, row, bars, tree, links, path, select } from './model.ts'
export const linear = [
  p(
    'Close the Right Bracket',
    row('( [ ) ]', 'Nested pairs'),
    'The counts match. Why is this expression invalid?',
    'The ) crosses an open [|The first symbol must be [|The final symbol must be )',
    'Which opening is still on top?',
    'Each closer must match the latest unmatched opener. Keeping just a count loses the type and nesting order. Reject a leftover opener at the end.',
    path(
      'Select only the opening symbols in the order they are popped.',
      row('( [ ] { } )'),
      '130',
      'The square pair closes first, then the braces, then the outside parentheses.',
    ),
    'O(n) time · O(n) stack',
    `s
stack = []
pairs = {")":"(","]":"[","}":"{"}
for i,x in enumerate(s):
    trace(s,[i],"Open: "+"".join(stack))
    if x in pairs:
        if not stack or stack.pop() != pairs[x]:
            return False
    else:
        stack.append(x)
return not stack`,
    '"([)]" => False;"([])" => True;"]" => False',
  ),
  p(
    'Undo a Keystroke',
    row('a b # c d #', 'Each # deletes one previous character'),
    'What remains after both backspaces?',
    'ac|ab|cd',
    'Process the keys from left to right.',
    'A stack holds exactly the rendered prefix. Pop only when something remains to erase. To compare two edited strings in constant space, scan backward with a skip counter.',
    select(
      'Select the letters that survive all backspaces.',
      row('# b i t # # o k #'),
      '16',
      'The first backspace does nothing. The next two erase t and i, and the last erases k.',
    ),
    'O(n) time · O(n) space',
    `keys
out = []
for i,x in enumerate(keys):
    if x != "#":
        out.append(x)
    elif out:
        out.pop()
    trace(keys,[i],"Text: "+"".join(out))
return "".join(out)`,
    '"ab#cd#" => "ac";"##" => "";"a##b" => "b"',
  ),
  p(
    'Wait for Warmer Days',
    bars('72 69 69 73', 'Strictly warmer'),
    'When 73 arrives, how many waiting days can it resolve?',
    'Three|Two|One',
    'Equal temperatures both keep waiting.',
    'Store unresolved indices in nonincreasing temperature order. A higher temperature pops every smaller top. Each index enters and leaves at most once, even if a single day triggers many pops.',
    path(
      'Pick indices in pop order when 8 arrives after 9, 5, 5, 3.',
      bars('9 5 5 3 8'),
      '321',
      'The nearest 3 leaves first. Then both fives leave. The 9 stays unresolved.',
    ),
    'O(n) amortized total time · O(n) space',
    `t
wait = [0]*len(t)
stack = []
for i,x in enumerate(t):
    while stack and t[stack[-1]] < x:
        j = stack.pop()
        wait[j] = i-j
    stack.append(i)
    trace(t,stack,"Wait "+str(wait))
return wait`,
    '[72,69,69,73] => [3,2,1,0];[1,1] => [0,0];[] => []',
  ),
  p(
    'A Queue from Two Stacks',
    row('A B C', 'Arrivals in order · both stacks initially empty'),
    'Move the entire input stack to an empty output stack. Which item pops first?',
    'A|C|B',
    'Two reversals recover arrival order.',
    'Transfer only when the output stack is empty. Older items already there must precede new arrivals. Each item crosses stacks at most once, so occasional expensive transfers average out.',
    path(
      'A and B arrived. One removal transferred both and served A. C and D arrive. Pick remaining service order.',
      row('A B C D'),
      '123',
      'B is still on top of the output stack. After B leaves, transfer D then C to serve C before D.',
    ),
    'O(1) amortized per operation · O(n) space',
    `ops
inside, outside, served = [], [], []
for op in ops:
    if op != "-":
        inside.append(op)
    else:
        if not outside:
            while inside:
                outside.append(inside.pop())
        if outside:
            served.append(outside.pop())
    trace(inside+outside,[],"In "+str(len(inside))+" / out "+str(len(outside)))
return "".join(served)`,
    '"AB-C-D--" => "ABCD";"-" => "";"AB-" => "A"',
  ),
  p(
    'Keep Only Useful Candidates',
    bars('6 3 4 2', 'Window maximum · width 3'),
    'A 4 arrives just after 3. Why can 3 leave the candidate deque?',
    '4 is larger and expires later|3 is outside the window|The deque must have one item',
    'Compare the remaining lifetime of the two entries.',
    'Drop expired indices at the front and dominated ones at the back. The maximum stays at the front. A head index below avoids shifting a Python list but retains old storage.',
    path(
      'Pick the position supplying the maximum of each width-three window, left to right.',
      bars('7 3 5 2 8'),
      '024',
      'The windows peak at 7, then 5 after 7 expires, then 8. A bounded deque can reduce storage to O(k).',
    ),
    'O(n) time · O(n) list storage in this version',
    `a, k
if k < 1:
    return []
q, head, out = [], 0, []
for i,x in enumerate(a):
    if head < len(q) and q[head] <= i-k:
        head += 1
    while len(q) > head and a[q[-1]] <= x:
        q.pop()
    q.append(i)
    trace(a,q[head:],"Candidates")
    if i >= k-1:
        out.append(a[q[head]])
return out`,
    '[6,3,4,2],3 => [6,4];[3,3],1 => [3,3];[],2 => []',
  ),
  p(
    'Reverse Without Losing Nodes',
    links('A B C D', 'Start at A · next holds a successor index or −1'),
    'Before pointing B back at A, which reference must you save?',
    'C|A again|The final tail only',
    'Which part becomes unreachable?',
    'Hold the next unprocessed node before overwriting the link. The previous pointer heads a reversed prefix and current heads the untouched suffix. Advance both after the write.',
    path(
      'Rebuild the reversed chain by choosing the nodes from new head to tail.',
      links('K M P R'),
      '3210',
      'R points to P, P to M, M to K and K to the end sentinel. The new head was the last processed node.',
    ),
    'O(n) time · O(1) extra space',
    `nxt, head
prev = -1
while head != -1:
    after = nxt[head]
    nxt[head] = prev
    trace(nxt,[head],"Successors after rewiring "+str(head))
    prev,head = head,after
return [prev,nxt]`,
    '[1,2,3,-1],0 => [3,[-1,0,1,2]];[],-1 => [-1,[]];[-1],0 => [0,[-1]]',
  ),
  p(
    'The Second Middle',
    links('A B C D E F', 'Slow takes one step · fast takes two'),
    'Both start at A. When fast runs off the end, where does slow land?',
    'D|C|E',
    'A six-node list permits three double moves to the end sentinel.',
    'After t rounds, slow is t links from the head and fast has traveled twice as far. Checking fast and its successor before moving chooses the later middle for even lengths.',
    select(
      'Choose the second middle of this chain.',
      links('J K L M N P Q R'),
      '4',
      'Four rounds put slow on N. To favor the earlier middle instead, start fast one node ahead.',
    ),
    'O(n) time · O(1) space',
    `nxt, head
slow = fast = head
while fast != -1 and nxt[fast] != -1:
    slow = nxt[slow]
    fast = nxt[nxt[fast]]
    trace(nxt,[slow],"Slow index "+str(slow)+" / fast "+str(fast))
return slow`,
    '[1,2,3,4,5,-1],0 => 3;[],-1 => -1;[-1],0 => 0',
  ),
  p(
    'Challenge · Find the Loop Entry',
    links('A B C D E', 'E points back to C'),
    'Slow and fast meet at D after three rounds from A. Does D have to be the cycle entry?',
    'No, their gap is a multiple of the loop length|Yes, by definition|No, a meeting means no loop',
    'Count how far each has traveled.',
    'At the meeting, the slow distance equals the extra distance traveled by fast, a whole number of loops. Reset one pointer to the head and move both by one. After the prefix length they coincide at the entry.',
    path(
      'From A, pick the nodes visited after each single step until you first reach the entrance of the loop.',
      links('A B C D E F', 'F links to D'),
      '123',
      'The prefix has three edges. In the second phase, the pointer from A visits B, C, D as the other approaches D around the loop.',
    ),
    'O(n) time · O(1) space',
    `nxt, head
slow = fast = head
while fast != -1 and nxt[fast] != -1:
    slow,fast = nxt[slow],nxt[nxt[fast]]
    trace(nxt,[slow,fast],"Find meeting")
    if slow == fast:
        slow = head
        while slow != fast:
            slow,fast = nxt[slow],nxt[fast]
            trace(nxt,[slow,fast],"Find entry")
        return slow
return -1`,
    '[1,2,3,4,2],0 => 2;[0],0 => 0;[1,-1],0 => -1',
  ),
]
export const trees = [
  p(
    'Height from the Leaves',
    tree('8 3 9 1 5', 'Level order · children of i are 2i + 1 and 2i + 2'),
    'Height counts nodes. An empty subtree has height zero. What should the root return?',
    '3|2|5',
    'Only one child branch continues a downward path.',
    'Each call returns one plus the taller child height. Empty children contribute zero. For these dense arrays an out-of-range index is empty. A sparse tree needs explicit missing nodes.',
    select(
      'Select every leaf, including leaves above the bottom row.',
      tree('A B C D E'),
      '234',
      'C, D and E have no children. Both D and E give B height two.',
    ),
    'O(n) time · O(height) call stack',
    `a
def height(i):
    if i >= len(a):
        return 0
    h = 1+max(height(2*i+1),height(2*i+2))
    trace(a,[i],"Height "+str(h))
    return h
return height(0)`,
    '[8,3,9,1,5] => 3;[] => 0;[4] => 1',
  ),
  p(
    'Visit Before Descending',
    tree('A B C D E F G', 'Preorder · root, left, right'),
    'After A then B, which node is emitted next?',
    'D|C|E',
    'Finish the left subtree of B first.',
    'Record a node before exploring either child. Preorder can create a parent before attaching descendants. To reconstruct an arbitrary binary tree, also record missing children.',
    path(
      'Build the preorder traversal.',
      tree('R S T U V W'),
      '013425',
      'Emit R, then all of S’s subtree, then T and its left child W.',
    ),
    'O(n) time · O(height) stack plus output',
    `a
out = []
def visit(i):
    if i >= len(a):
        return
    out.append(a[i])
    trace(a,[i],"Order "+str(out))
    visit(2*i+1)
    visit(2*i+2)
visit(0)
return out`,
    '[1,2,3,4,5,6] => [1,2,4,5,3,6];[] => [];[2] => [2]',
  ),
  p(
    'Inorder and Sorted Keys',
    tree('5 2 8 1 3 7 9', 'Binary search tree · distinct keys'),
    'When should you emit 5 for increasing output?',
    'After its left subtree|Before visiting 2|After both subtrees',
    'Every key in the left subtree is smaller.',
    'By induction, each valid search subtree emits increasing keys. Putting the root between the two sequences preserves order. The traversal itself cannot repair a broken search tree.',
    path(
      'Pick the nodes in inorder.',
      tree('6 3 9 2 4 8'),
      '314052',
      'Visit 2, 3, 4 before 6. The right subtree emits 8 before 9.',
    ),
    'O(n) time · O(height) stack plus output',
    `a
out = []
def walk(i):
    if i < len(a):
        walk(2*i+1)
        out.append(a[i])
        trace(a,[i],"Emit "+str(a[i]))
        walk(2*i+2)
walk(0)
return out`,
    '[5,2,8,1,3,7,9] => [1,2,3,5,7,8,9];[] => [];[3,1] => [1,3]',
  ),
  p(
    'Freeze a Level',
    tree('4 2 7 1 3 6', 'One output row per depth'),
    'A queue contains 2 and 7. How many nodes should this level process, even as children arrive?',
    '2|5|Until the queue empties',
    'Capture the initial frontier.',
    'Children enter the next frontier. Separating the two lists keeps depths distinct and bounds the working set by the widest level. Dense indices here stand in for child pointers.',
    select(
      'Mark the frontier just after processing the root and both of its children.',
      tree('A B C D E F G'),
      '3456',
      'The grandparents and parents have left the queue. The four grandchildren wait at one depth.',
    ),
    'O(n) time · O(width) space plus output',
    `a
level = [0] if a else []
out = []
while level:
    trace(a,level,"Depth "+str(len(out)))
    out.append([a[i] for i in level])
    level = [j for i in level for j in (2*i+1,2*i+2) if j < len(a)]
return out`,
    '[4,2,7,1,3,6] => [[4],[2,7],[1,3,6]];[] => [];[7] => [[7]]',
  ),
  p(
    'Carry Ancestor Bounds',
    tree('8 3 10 1 9', 'Strict search tree?'),
    '9 exceeds its parent 3. Which rule does it violate?',
    'It must also be below 8|It must exceed 10|It should equal 3',
    'Trace the route from the root.',
    'Each left turn tightens the upper bound. Each right turn tightens the lower bound. A node must lie strictly inside both inherited limits when duplicates are forbidden.',
    select(
      'Select every key outside the bounds imposed by its ancestors.',
      tree('10 5 15 2 12 8 20'),
      '45',
      '12 belongs in (5,10) and 8 belongs in (10,15). Both satisfy their parents while breaking the root constraint.',
    ),
    'O(n) time · O(height) stack',
    `a
def valid(i,lo,hi):
    if i >= len(a):
        return True
    x = a[i]
    trace(a,[i],"Bounds "+str([lo,hi]))
    if (lo != None and x <= lo) or (hi != None and x >= hi):
        return False
    return valid(2*i+1,lo,x) and valid(2*i+2,x,hi)
return valid(0,None,None)`,
    '[8,3,10,1,9] => False;[3,2,4] => True;[2,2] => False',
  ),
  p(
    'Spend a Path Budget',
    tree('5 4 8 2 1', 'Target 9 · root to leaf'),
    'The prefix 5 → 4 spends the entire budget. Why keep going?',
    '4 still has children|Every path needs four nodes|8 must also be visited',
    'The endpoint is part of the contract.',
    'Pass the remaining sum down each branch. Only a leaf can certify success. If negatives are allowed, a negative remainder alone cannot rule out a match.',
    path(
      'Trace the root-to-leaf path totaling 14.',
      tree('5 4 8 3 2 1 6'),
      '025',
      '5 + 8 leaves 1. The left child of 8 spends it exactly at a leaf.',
      total,
    ),
    'O(n) time · O(height) stack',
    `a, target
def can(i,need):
    if i >= len(a):
        return False
    need -= a[i]
    trace(a,[i],"Remaining "+str(need))
    if 2*i+1 >= len(a):
        return need == 0
    return can(2*i+1,need) or can(2*i+2,need)
return can(0,target)`,
    '[5,4,8,2,1],9 => False;[1,-2],-1 => True;[],0 => False',
  ),
  p(
    'Where Paths Split',
    tree('A B C D E F G', 'Lowest common ancestor of D and E'),
    'Both root paths pass through A. What makes B a better answer?',
    'It is deeper and still on both paths|It has a smaller label|It is a leaf',
    'Start at the targets and walk up.',
    'In a dense tree, parent(i) is floor((i−1)/2). Move the larger index up because it cannot be an ancestor of the smaller one. Stop at equality. A target may be its own ancestor.',
    select(
      'Select the lowest common ancestor of S and V.',
      tree('R S T U V W X'),
      '1',
      'S already contains V in its subtree. The root is a common ancestor too, but it is higher.',
    ),
    'O(height) time · O(1) space for valid indices',
    `a, i, j
while i != j:
    trace(a,[i,j],"Lift the larger index")
    if i > j:
        i = (i-1)//2
    else:
        j = (j-1)//2
return a[i]`,
    '[1,2,3,4,5,6,7],3,4 => 2;[8],0,0 => 8;[8,3,9],1,2 => 8',
  ),
  p(
    'Challenge · Tree Diameter',
    tree('R A B C D E F', 'Diameter counts edges'),
    'A parent can extend which value from each child without branching?',
    'One longest downward arm|The entire child diameter|The sum of both child arms',
    'A simple path cannot fork at a child.',
    'Combine both child heights to score a path through this node in edges. Return one plus the greater height in nodes. Keep a separate maximum because an optimal path may lie entirely below the root.',
    path(
      'Trace the longest simple path from C to F, including both endpoints.',
      tree('R A B C D E F'),
      '31026',
      'C → A → R → B → F spans four edges. At R each child contributes a height of two nodes.',
      (idx) => idx.length - 1 + ' edges',
    ),
    'O(n) time · O(height) stack',
    `a
best = [0]
def arm(i):
    if i >= len(a):
        return 0
    l,r = arm(2*i+1),arm(2*i+2)
    best[0] = max(best[0],l+r)
    trace(a,[i],"Through "+str(l+r)+" / best "+str(best[0]))
    return 1+max(l,r)
arm(0)
return best[0]`,
    '[1,2,3,4,5,6,7] => 4;[] => 0;[2,1] => 1',
  ),
]
