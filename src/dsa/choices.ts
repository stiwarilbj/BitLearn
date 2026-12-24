import { problem as p, row, bars, tree, grid, cards, dial } from './model.ts'
export const backtracking = [
  p(
    'Take or Skip',
    tree('∅ ∅ A ∅ B A AB', 'Skip left · take right · decisions A then B'),
    'Why do two distinct items produce four subsets?',
    'At depth i, membership of exactly the first i items is settled. Each subset follows one path, including the all-skip path. Copying each output adds work beyond counting leaves.',
    'O(n·2ⁿ) output time · O(n) stack plus output',
    `items
out,chosen = [],[]
def visit(i):
    if i == len(items):
        out.append(chosen[:])
        trace(items,[],"Keep "+str(chosen))
        return
    visit(i+1)
    chosen.append(items[i])
    visit(i+1)
    chosen.pop()
visit(0)
return out`,
    '[1,2] => [[],[2],[1],[1,2]];[] => [[]];[3] => [[],[3]]',
    dial(
      'Choose the number of subsets of five distinct items, including the empty subset.',
      row('a b c d e'),
      40,
      32,
      (n) => n + ' leaves',
      'Each added item doubles the count. Five choices give 2⁵ = 32 leaves.',
    ),
  ),
  p(
    'Arrange Every Item',
    row('A B C D', 'Prefix B → D · distinct items'),
    'How many complete orders begin with this prefix?',
    'A permutation chooses which unused position comes next. Mark it, recurse, then unmark it. There are n! complete orders and each emitted string contains n characters.',
    'O(n·n!) time · O(n) space plus output',
    `s
out,part,used = [],[],set()
def go():
    if len(part) == len(s):
        out.append("".join(part))
        return
    for i,x in enumerate(s):
        if i in used:
            continue
        used.add(i)
        part.append(x)
        trace(part,[len(part)-1],"Choose "+x)
        go()
        part.pop()
        used.remove(i)
go()
return out`,
    '"ABC" => ["ABC","ACB","BAC","BCA","CAB","CBA"];"A" => ["A"];"" => [""]',
  ),
  p(
    'Undo the Last Choice',
    tree('R A B C D E F', 'Reuse one mutable path'),
    'You saved R → A → C. What should the path contain just before entering D?',
    'A call must return with shared state restored. Copy a completed path before storing it, or all saved answers will point at the same changing object.',
    'O(n + total output) time · O(height) working space',
    `a
out,part = [],[]
def visit(i):
    if i >= len(a):
        return
    part.append(a[i])
    trace(part,[len(part)-1],"Enter")
    if 2*i+1 >= len(a):
        out.append(part[:])
    visit(2*i+1)
    visit(2*i+2)
    part.pop()
    trace(part,[],"Restore")
visit(0)
return out`,
    '[1,2,3] => [[1,2],[1,3]];[] => [];[4] => [[4]]',
  ),
  p(
    'Prune an Impossible Sum',
    row('2 3 6 7', 'Sorted, positive, reusable · remaining 4'),
    'At candidate 6, how much of this level can you skip?',
    'With positive sorted candidates, overshooting cannot be repaired. Recurse from the chosen index to permit reuse while forbidding different orders of the same combination. Zero would prevent progress.',
    'Exponential search · O(target / minimum) stack plus output',
    `values, target
out,part = [],[]
def go(start,left):
    if left == 0:
        out.append(part[:])
        return
    for i in range(start,len(values)):
        x = values[i]
        trace(values,[i],"Remaining "+str(left))
        if x > left:
            break
        part.append(x)
        go(i,left-x)
        part.pop()
go(0,target)
return out`,
    '[2,3,6,7],7 => [[2,2,3],[7]];[3],2 => [];[2],0 => [[]]',
  ),
  p(
    'Skip Duplicate Siblings',
    row('1 1 2', 'Use each position at most once'),
    'Why skip the second 1 at the root but allow it below the first 1?',
    'Sort to place equal values together. At each level skip equal adjacent choices only when i exceeds that level’s start. A deeper level represents a different multiplicity.',
    'O(n·2ⁿ) worst-case time · O(n) space plus output',
    `items
a = sorted(items)
out,part = [],[]
def go(start):
    out.append(part[:])
    for i in range(start,len(a)):
        if i > start and a[i] == a[i-1]:
            continue
        part.append(a[i])
        trace(a,[i],"Choose "+str(part))
        go(i+1)
        part.pop()
go(0)
return out`,
    '[1,1,2] => [[],[1],[1,1],[1,1,2],[1,2],[2]];[] => [[]];[2,2] => [[],[2],[2,2]]',
  ),
  p(
    'Balance a Prefix',
    row('( ( )', 'Three pairs available'),
    'After this prefix, which choices can still lead to a valid expression?',
    'Track how many opens and closes have been placed. Add an open below the pair limit and a close only below the open count. Invalid prefixes never need to be completed.',
    'O(n × number of outputs) time · O(n) working space',
    `n
out,part = [],[]
def go(l,r):
    trace(part,[],"Unmatched "+str(l-r))
    if r == n:
        out.append("".join(part))
    if l < n:
        part.append("(")
        go(l+1,r)
        part.pop()
    if r < l:
        part.append(")")
        go(l,r+1)
        part.pop()
go(0,0)
return out`,
    '2 => ["(())","()()"];1 => ["()"];0 => [""]',
  ),
  p(
    'Follow a Word',
    grid('C A T R T S D O G', 3, 'Walk by sides · use each cell once'),
    'When one attempted path fails, what happens to its visited cells?',
    'The search state includes the cells already used. A global visited set would eliminate legitimate routes. Undo a mark on return, including successful early returns if you share the board.',
    'O(rows × columns × 4ᴸ) upper bound · O(L) space',
    `g, word
m,n = len(g),len(g[0])
used = set()
def go(r,c,i):
    if i == len(word):
        return True
    if not (0 <= r < m and 0 <= c < n):
        return False
    if (r,c) in used or g[r][c] != word[i]:
        return False
    used.add((r,c))
    trace(g[r],[c],"Row "+str(r)+" matched "+word[:i+1])
    ok = any(go(x,y,i+1) for x,y in [(r-1,c),(r+1,c),(r,c-1),(r,c+1)])
    used.remove((r,c))
    return ok
return any(go(r,c,0) for r in range(m) for c in range(n))`,
    '["CAT","RTS","DOG"],"CATS" => True;["AB"],"ABA" => False;["T"],"T" => True',
  ),
  p(
    'Put it together · Safe Queens',
    grid('· Q · · · · · · ·', 3, 'One queen in the top middle'),
    'Which quantities identify the two diagonals through a square (r,c)?',
    'Place one queen per row. Reject columns and both diagonal identifiers already in use. Backtracking restores all three sets. A legal partial board may still have no completion.',
    'O(n·n!) upper bound · O(n) auxiliary space',
    `n
cols,up,down = set(),set(),set()
def place(r):
    if r == n:
        return 1
    count = 0
    for c in range(n):
        if c in cols or r+c in up or r-c in down:
            continue
        cols.add(c)
        up.add(r+c)
        down.add(r-c)
        trace(list(range(n)),[c],"Place in row "+str(r))
        count += place(r+1)
        cols.remove(c)
        up.remove(r+c)
        down.remove(r-c)
    return count
return place(0)`,
    '4 => 2;3 => 0;1 => 1',
  ),
]
export const dynamic = [
  p(
    'Count Stair Routes',
    row('1 1 2 3 5 ?', 'Ways to reach steps 0 through 5'),
    'Why give step zero one way when jumps can be one or two steps?',
    'Partition routes by their final jump. The two disjoint sets contribute ways[i−1] and ways[i−2]. Seed the empty route so a direct jump counts once.',
    'O(n) time · O(n) table',
    `n
dp = [1]*(n+1)
for i in range(2,n+1):
    dp[i] = dp[i-1]+dp[i-2]
    trace(dp,[i-2,i-1,i],"Step "+str(i))
return dp[n]`,
    '5 => 8;0 => 1;1 => 1',
  ),
  p(
    'Choose Nonadjacent Rewards',
    bars('4 7 4', 'Adjacent rewards conflict'),
    'Why does taking the largest reward first fail?',
    'Let best[i] cover the first i rewards. Skip the latest to retain best[i−1], or add it to best[i−2]. Only two previous values are needed. Allow the empty choice.',
    'O(n) time · O(1) space',
    `a
prev = best = 0
for i,x in enumerate(a):
    prev,best = best,max(best,prev+x)
    trace(a,[i],"Best prefix "+str(best))
return best`,
    '[4,7,4] => 8;[] => 0;[-1] => 0',
  ),
  p(
    'Make Exact Change',
    row('1 3 4', 'Unlimited coins · target 6'),
    'Taking the largest coin leaves 2. How can you do better?',
    'For each amount, try every positive final coin and add one to the best smaller solution. Set unreachable states above any valid count. The greedy choice has no universal proof.',
    'O(amount × coin types) time · O(amount) space',
    `coins, target
bad = target+1
dp = [0]+[bad]*target
for i in range(1,target+1):
    for c in coins:
        if c <= i:
            dp[i] = min(dp[i],dp[i-c]+1)
    trace(dp,[i],"Unreachable sentinel "+str(bad))
return dp[target] if dp[target] < bad else -1`,
    '[1,3,4],6 => 2;[2],3 => -1;[4],0 => 0',
  ),
  p(
    'Paths Around a Block',
    grid('1 1 1 1 × 1 1 1 ?', 3, 'Move right or down · × is blocked'),
    'How many routes reach the bottom-right square?',
    'In row-major order, dp[c] still holds the previous row while dp[c−1] already holds this row. A blocked cell must reset its column to zero or old routes leak through.',
    'O(rows × columns) time · O(columns) space',
    `g
dp = [1]+[0]*(len(g[0])-1)
for r,line in enumerate(g):
    for c,blocked in enumerate(line):
        if blocked:
            dp[c] = 0
        elif c:
            dp[c] += dp[c-1]
        trace(dp,[c],"Ways in row "+str(r))
return dp[-1]`,
    '[[0,0,0],[0,1,0],[0,0,0]] => 2;[[1]] => 0;[[0,0]] => 1',
  ),
  p(
    'Smallest Possible Tails',
    row('2 5 9', 'Minimum tails for lengths 1, 2, 3'),
    'A 4 arrives. Which entry should it replace for a strictly increasing subsequence?',
    'A smaller tail leaves at least as many future extensions available at that length. Lower bound prevents ties from extending strict sequences. Stored tails need not occur together as one subsequence.',
    'O(n log n) time · O(n) space',
    `a
tails = []
for x in a:
    l,r = 0,len(tails)
    while l < r:
        m = (l+r)//2
        if tails[m] < x:
            l = m+1
        else:
            r = m
    if l == len(tails):
        tails.append(x)
    else:
        tails[l] = x
    trace(tails,[l],"Processed "+str(x))
return len(tails)`,
    '[2,5,9,4,6,8] => 4;[2,2] => 1;[] => 0',
  ),
  p(
    'Match Two Sequences',
    cards('A B C D|B A D', 'Longest common subsequence'),
    'Both strings end in D. Which smaller problem can supply the rest of an optimal match?',
    'With matching final symbols take the diagonal value plus one. Otherwise drop one final symbol or the other and keep the larger result. A subsequence preserves order but permits gaps.',
    'O(mn) time · O(n) space',
    `a, b
prev = [0]*(len(b)+1)
for x in a:
    cur = [0]
    for j,y in enumerate(b):
        if x == y:
            cur.append(prev[j]+1)
        else:
            cur.append(max(cur[-1],prev[j+1]))
    prev = cur
    trace(prev,[],"After "+x)
return prev[-1]`,
    '"ABCD","BAD" => 2;"","AB" => 0;"AA","A" => 1',
  ),
  p(
    'Pack Each Item Once',
    cards('Weight 2 · value 3|Weight 3 · value 4', 'Capacity 4 · one of each'),
    'Why update a one-dimensional capacity table from high to low?',
    'For weight w and capacity c, compare skipping with value + dp[c−w]. Descending updates preserve the previous row. Ascending updates allow unlimited copies.',
    'O(n × capacity) time · O(capacity) space',
    `items, cap
dp = [0]*(cap+1)
for w,v in items:
    for c in range(cap,w-1,-1):
        dp[c] = max(dp[c],v+dp[c-w])
        trace(dp,[c-w,c],"Weight "+str(w))
return dp[cap]`,
    '[[2,3],[3,4]],4 => 4;[[2,3]],4 => 3;[],0 => 0',
  ),
  p(
    'Put it together · Recover the Choices',
    row('0 2 7 11 11 12', 'Best nonadjacent prefix totals · rewards 2 7 9 3 1'),
    'The last total improves from 11 to 12. Which reconstruction step is forced?',
    'A value alone does not name its choices. Walk the table backward. If totals tie, skipping is a consistent tie rule. Otherwise record the item and jump past its neighbor.',
    'O(n) time · O(n) space',
    `a
dp = [0]
for x in a:
    dp.append(max(dp[-1],x+(dp[-2] if len(dp)>1 else 0)))
i = len(a)
out = []
while i > 0:
    trace(dp,[i-1,i],"Reconstruct prefix "+str(i))
    if dp[i] == dp[i-1]:
        i -= 1
    else:
        out.append(i-1)
        i -= 2
return out[::-1]`,
    '[2,7,9,3,1] => [0,2,4];[2,2] => [0];[] => []',
  ),
]
