import { total, length, problem as p, row, bars, tree, grid, cards, select, path, dial } from './model.ts'
export const backtracking = [
  p(
    'Take or Skip',
    tree('∅ ∅ A ∅ B A AB', 'Skip left · take right · decisions A then B'),
    'Why do two distinct items produce four subsets?',
    'Two independent binary decisions|Order matters|The empty subset appears twice',
    'Count root-to-leaf paths.',
    'At depth i, membership of exactly the first i items is settled. Each subset follows one path, including the all-skip path. Copying each output adds work beyond counting leaves.',
    dial(
      'Choose the number of subsets of five distinct items, including the empty subset.',
      row('a b c d e'),
      40,
      32,
      (n) => n + ' leaves',
      'Each added item doubles the count. Five choices give 2⁵ = 32 leaves.',
    ),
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
  ),
  p(
    'Arrange Every Item',
    row('A B C D', 'Prefix B → D · distinct items'),
    'How many complete orders begin with this prefix?',
    '2|4|6',
    'Count arrangements of just the unused letters.',
    'A permutation chooses which unused position comes next. Mark it, recurse, then unmark it. There are n! complete orders and each emitted string contains n characters.',
    path(
      'Pick the next permutation in dictionary order immediately after A C B.',
      row('A B C'),
      '102',
      'All orders starting with A are exhausted. The smallest order beginning with B is B A C.',
    ),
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
    'R → A|R → A → C|R',
    'Undo only the call that just returned.',
    'A call must return with shared state restored. Copy a completed path before storing it, or all saved answers will point at the same changing object.',
    path(
      'Choose the operations for visiting one leaf, in order.',
      cards('Save a copy|Pop the leaf|Append the leaf'),
      '201',
      'Append establishes the current path, copying freezes the answer and popping restores the caller’s prefix.',
    ),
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
    '6 and all later choices|Only 6|Nothing',
    'Later values are at least 6.',
    'With positive sorted candidates, overshooting cannot be repaired. Recurse from the chosen index to permit reuse while forbidding different orders of the same combination. Zero would prevent progress.',
    select(
      'Select every candidate you can immediately rule out with 5 remaining.',
      row('1 3 5 6 8 9'),
      '345',
      '6, 8 and 9 exceed the budget. A 5 is a complete answer, and smaller items may still combine.',
    ),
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
    'Only sibling choices duplicate a branch|Every 1 must be removed|The second 1 must come first',
    'The subset [1,1] must still be possible.',
    'Sort to place equal values together. At each level skip equal adjacent choices only when i exceeds that level’s start. A deeper level represents a different multiplicity.',
    select(
      'Select all positions allowed as first choices at the root.',
      row('1 1 1 2 2 3'),
      '035',
      'Take the first copy in each sorted run. Subsequent copies remain available at deeper levels.',
    ),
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
    'Both ( and )|Only (|Only )',
    'One opening remains unused and one is unmatched.',
    'Track how many opens and closes have been placed. Add an open below the pair limit and a close only below the open count. Invalid prefixes never need to be completed.',
    select(
      'Pick all prefixes that can be completed using exactly three pairs.',
      cards('(()|())|()(|(((('),
      '02',
      '()) closes too early. Four openings exceed the budget. The other prefixes can both finish with valid nesting.',
    ),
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
    'Release them for other branches|Block them forever|Remove their letters permanently',
    'The constraint applies within a path.',
    'The search state includes the cells already used. A global visited set would eliminate legitimate routes. Undo a mark on return, including successful early returns if you share the board.',
    path(
      'Trace CODE through side-adjacent letters. Never reuse a cell.',
      grid('C O A T D E X O S', 3),
      '0145',
      'Only the top O touches C. Move down to D and right to E. A diagonal shortcut would violate adjacency.',
    ),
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
    'Challenge · Safe Queens',
    grid('· Q · · · · · · ·', 3, 'One queen in the top middle'),
    'Which quantities identify the two diagonals through a square (r,c)?',
    'r+c and r−c|r and c only|r×c and r+c',
    'A diagonal step changes both coordinates by one.',
    'Place one queen per row. Reject columns and both diagonal identifiers already in use. Backtracking restores all three sets. A legal partial board may still have no completion.',
    select(
      'Choose every safe square for a second queen. Queens attack rows, columns and both diagonals.',
      grid('· Q · · · · · · ·', 3),
      '68',
      'The middle row is fully attacked. In the last row only the middle column is attacked. Neither safe placement guarantees a third queen.',
    ),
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
    'Doing nothing is one valid route|The first jump is free|Every step has one route',
    'How many direct jumps reach step 2 from step 0?',
    'Partition routes by their final jump. The two disjoint sets contribute ways[i−1] and ways[i−2]. Seed the empty route so a direct jump counts once.',
    select(
      'Pick the two entries needed to compute ways[6].',
      row('1 1 2 3 5 8 ?'),
      '45',
      'The final jump begins at step 4 or 5. The 5 and 8 routes combine to 13.',
      total,
    ),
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
    'The two ends together pay 8|Taking either end forces the middle|You must always pick two',
    'Compare skipping and taking the final reward.',
    'Let best[i] cover the first i rewards. Skip the latest to retain best[i−1], or add it to best[i−2]. Only two previous values are needed. Allow the empty choice.',
    select(
      'Choose a maximum-value set with no neighbors.',
      bars('2 7 9 3 1'),
      '024',
      '2 + 9 + 1 = 12 beats 7 + 3 = 10. A local choice cannot see both future conflicts.',
      (idx, v) =>
        idx.some((j, i) => i > 0 && j - idx[i - 1] === 1) ? 'Neighbors conflict' : total(idx, v),
    ),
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
    'Use 3 + 3|Use 4 + 1 + 1|Use 4 + 3',
    'The sum must match exactly.',
    'For each amount, try every positive final coin and add one to the best smaller solution. Set unreachable states above any valid count. The greedy choice has no universal proof.',
    select(
      'For target 7 and coins 2, 3 and 5, select all predecessor amounts the recurrence inspects.',
      row('0 1 2 3 4 5 6 7'),
      '245',
      'Subtract each possible last coin to obtain 5, 4 and 2. The best predecessor needs just one coin.',
    ),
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
    '2|6|1',
    'Sum the contributions from above and left.',
    'In row-major order, dp[c] still holds the previous row while dp[c−1] already holds this row. A blocked cell must reset its column to zero or old routes leak through.',
    select(
      'Choose the two direct dependencies of the center cell in an open grid.',
      grid('1 1 1 1 ? · 1 · ·', 3),
      '13',
      'Only the cell above and the cell to the left can enter the center in one move.',
      (idx, v) => (v.every(Number.isFinite) ? total(idx, v) : 'Unknown cell'),
    ),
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
    '5|2|9',
    'Find the first tail at least 4.',
    'A smaller tail leaves at least as many future extensions available at that length. Lower bound prevents ties from extending strict sequences. Stored tails need not occur together as one subsequence.',
    path(
      'Pick a longest strictly increasing subsequence in input order.',
      row('1 6 2 3 4 0'),
      '0234',
      '1, 2, 3, 4 is unique at length four. A final zero improves the first tail without changing the length.',
      (idx, v) =>
        idx.some((j, i) => i > 0 && (j < idx[i - 1] || v[i] <= v[i - 1]))
          ? 'Check order'
          : length(idx, v),
    ),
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
    'ABC and BA|ABCD and B|A and BAD',
    'Consume the matched suffix on both sides.',
    'With matching final symbols take the diagonal value plus one. Otherwise drop one final symbol or the other and keep the larger result. A subsequence preserves order but permits gaps.',
    path(
      'Pick the longest subsequence of these letters also found in ACE.',
      row('A B C D E'),
      '024',
      'A, C and E appear in both sequences in the same order. A substring constraint would prohibit the gaps.',
    ),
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
    'To prevent reusing the same item|To sort by value|To force an exact fill',
    'A smaller capacity must still refer to the previous item set.',
    'For weight w and capacity c, compare skipping with value + dp[c−w]. Descending updates preserve the previous row. Ascending updates allow unlimited copies.',
    select(
      'Select the highest-value pack with total weight at most 5. Each card lists weight then value.',
      cards('2 · 4|3 · 5|4 · 8|1 · 0'),
      '01',
      'Weight 2 plus 3 earns 9. The tempting weight-4 item leaves capacity for only a zero-value addition.',
      (idx) =>
        'Weight ' +
        idx.reduce((s, i) => s + [2, 3, 4, 1][i], 0) +
        ' · value ' +
        idx.reduce((s, i) => s + [4, 5, 8, 0][i], 0),
    ),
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
    'Challenge · Recover the Choices',
    row('0 2 7 11 11 12', 'Best nonadjacent prefix totals · rewards 2 7 9 3 1'),
    'The last total improves from 11 to 12. Which reconstruction step is forced?',
    'Take the last 1 and jump back two|Skip the last reward|Take the preceding 3',
    'Skipping would preserve the previous total.',
    'A value alone does not name its choices. Walk the table backward. If totals tie, skipping is a consistent tie rule. Otherwise record the item and jump past its neighbor.',
    path(
      'Reconstruct from right to left. Pick the chosen rewards in discovery order.',
      row('4 1 6 2 5', 'Best prefixes 0, 4, 4, 10, 10, 15'),
      '420',
      '15 beats 10, so take 5. Then 10 beats 4, so take 6. Finally take 4. Reverse these decisions for input order.',
      total,
    ),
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
