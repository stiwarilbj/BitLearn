import {
  routeCost,
  problem as p,
  row,
  bars,
  tree,
  grid,
  graph,
  intervals,
  cards,
  select,
  path,
  dial,
} from './model.ts'
export const greedy = [
  p(
    'Repair a Min-Heap',
    tree('2 5 4 7 8 6 9', 'Replace root 2 with 10'),
    'Which child should trade places with 10 first?',
    '4|5|Either child',
    'The new root must be no larger than either child.',
    'Sift down through the smaller child. After each swap the parent satisfies both local inequalities. Only the displaced value can still violate the heap property.',
    path(
      'The root is already replaced. Trace its descent by picking its starting node and each swap partner.',
      tree('12 4 7 6 8 9 10'),
      '013',
      'Exchange 12 with 4, then with 6. The sibling subtrees stay intact. Heap order makes no promise about siblings.',
    ),
    'O(log n) time · O(1) extra space',
    `a, value
if not a:
    return [value]
a[0] = value
i = 0
while 2*i+1 < len(a):
    j = 2*i+1
    if j+1 < len(a) and a[j+1] < a[j]:
        j += 1
    trace(a,[i,j],"Smaller child")
    if a[i] <= a[j]:
        break
    a[i],a[j] = a[j],a[i]
    i = j
return a`,
    '[2,5,4,7,8,6,9],10 => [4,5,6,7,8,10,9];[1],3 => [3];[],4 => [4]',
  ),
  p(
    'Keep the Top K',
    bars('8 3 6 2 9 4', 'Keep three largest observations'),
    'You hold 3, 6 and 8 when 2 arrives. What happens?',
    'Discard 2|Discard 8|Keep the last three arrivals',
    'Compare with the weakest retained score.',
    'A size-k min-heap exposes the weakest winner. Insert then evict its minimum when over capacity. For a stream, only the k retained items need to stay in memory.',
    select(
      'Pick the three observations still in the heap at the end.',
      bars('8 1 4 9 3 7'),
      '035',
      'The threshold ends at 7. Sorting the remaining k values is optional if the interviewer accepts unordered output.',
      (_, v) => 'Smallest retained ' + Math.min(...v),
    ),
    'O(n log(k+1)) time · O(k) space for k ≥ 1',
    `a, k
import heapq
h = []
for x in a:
    heapq.heappush(h,x)
    if len(h) > k:
        heapq.heappop(h)
    trace(h,[0] if h else [],"After "+str(x))
return sorted(h)`,
    '[8,3,6,2,9,4],3 => [6,8,9];[1],0 => [];[4,4],2 => [4,4]',
  ),
  p(
    'Rank with Ties',
    bars('9 9 8 6 3', 'Third largest · count occurrences'),
    'Which value has rank three?',
    '8|6|9',
    'The first two ranks can be equal.',
    'Clarify whether ties consume ranks. With multiplicity, the root of a heap holding the k largest observations is the kth largest. Distinct ranking needs duplicate handling.',
    dial(
      'Pick the fourth-largest value, counting every occurrence.',
      bars('5 7 5 9 6 7'),
      10,
      6,
      (x) => [5, 7, 5, 9, 6, 7].filter((v) => v > x).length + ' strictly larger',
      'The descending order begins 9, 7, 7, 6. The fourth distinct value would be 5.',
    ),
    'O(n log(k+1)) time · O(k) space',
    `a, k
import heapq
if k < 1 or k > len(a):
    return None
h = []
for x in a:
    heapq.heappush(h,x)
    if len(h) > k:
        heapq.heappop(h)
    trace(h,[0],"Retained "+str(len(h)))
return h[0]`,
    '[9,9,8,6,3],3 => 8;[2],2 => None;[5,5],2 => 5',
  ),
  p(
    'Merge Sorted Streams',
    cards('1 → 8|2 → 5|4 → 6', 'One visible head per stream'),
    'After emitting 1, which value joins the heap?',
    '8|5|6',
    'Advance only the winning stream.',
    'Every hidden item is at least its own stream head. The global minimum must be among those heads. Store a stream index and position with each key to find its successor and break ties.',
    path(
      'Pick the values in emission order, merging all three sorted rows.',
      grid('1 9 2 6 3 5', 2),
      '024531',
      'After 1, 2 and 3, the exposed heads are 9, 6 and 5. Emit the smallest and replace it until no heads remain.',
    ),
    'O(k + n log(k+1)) time · O(k) space plus output',
    `streams
import heapq
h = [(s[0],i,0) for i,s in enumerate(streams) if s]
heapq.heapify(h)
out = []
while h:
    x,i,j = heapq.heappop(h)
    out.append(x)
    trace(out,[len(out)-1],"From stream "+str(i))
    if j+1 < len(streams[i]):
        heapq.heappush(h,(streams[i][j+1],i,j+1))
return out`,
    '[[1,8],[2,5],[4,6]] => [1,2,4,5,6,8];[[],[2]] => [2];[[1],[1]] => [1,1]',
  ),
  p(
    'Merge Overlapping Ranges',
    intervals('1-7 2-4 6-9', 'Closed intervals · sorted by start'),
    'After merging the first two, which right endpoint survives?',
    '7|4|6',
    'One range contains the other.',
    'Extend the running end with max, even for a contained interval. Once a start exceeds that end, every later start will too. The current group can be finalized.',
    select(
      'Pick every range in the first merged group. Touching endpoints count.',
      intervals('1-3 3-5 4-7 8-9'),
      '012',
      'The first two touch at 3. The third overlaps their union, so the first group covers [1,7].',
      (idx) => {
        const ranges = [
          [1, 3],
          [3, 5],
          [4, 7],
          [8, 9],
        ]
        let end = 0,
          count = 0
        for (const i of idx) {
          if (ranges[i][0] > end) count++
          end = Math.max(end, ranges[i][1])
        }
        return 'Merged groups ' + count
      },
    ),
    'O(n log n) time · O(n) space',
    `ranges
out = []
for l,r in sorted(ranges):
    if out and l <= out[-1][1]:
        out[-1][1] = max(out[-1][1],r)
    else:
        out.append([l,r])
    trace(out[-1],[1],"Merged groups "+str(len(out)))
return out`,
    '[[1,7],[2,4],[6,9]] => [[1,9]];[] => [];[[2,3],[1,2]] => [[1,3]]',
  ),
  p(
    'Count Meeting Rooms',
    intervals('1-4 2-5 4-6', 'A meeting ending at 4 frees its room at 4'),
    'How many rooms are required at the busiest instant?',
    '2|3|1',
    'Process departures before arrivals at a tie.',
    'Sweep events in time order. Each arrival increments occupancy and each departure decrements it. Peak occupancy is necessary and sufficient because a free room can always be reused.',
    select(
      'Select the meetings occupying a room at time 5. End times are excluded.',
      intervals('1-5 2-7 4-6 5-9'),
      '123',
      'One departure frees its room before the new start at 5. The other two meetings are still running.',
    ),
    'O(n log n) time · O(n) space',
    `ranges
events = []
for l,r in ranges:
    events.extend([(l,1),(r,-1)])
live = best = 0
for t,change in sorted(events):
    live += change
    best = max(best,live)
    trace([live,best],[0],"Live and peak at "+str(t))
return best`,
    '[[1,4],[2,5],[4,6]] => 2;[[1,2],[2,3]] => 1;[] => 0',
  ),
  p(
    'The Earliest Start Trap',
    intervals('0-9 1-3 3-5', 'Maximize number of talks · touching allowed'),
    'Which first decision leaves the most time for later talks?',
    'Take 1–3|Take 0–9|Take 3–5',
    'Swap the first talk of any optimal schedule with an earlier finisher.',
    'The earliest finish leaves every subsequent compatible talk available. This exchange proves optimality for counts. Weighted rewards break the argument because the replacement may pay less.',
    path(
      'Build a maximum schedule by earliest finish, in order.',
      intervals('1-9 2-4 3-6 4-7 7-8'),
      '134',
      'Finish at 4, then 7, then 8. Choosing the earliest start would block all three.',
      (idx) => {
        const ranges = [
          [1, 9],
          [2, 4],
          [3, 6],
          [4, 7],
          [7, 8],
        ]
        return idx.some((x, i) => i > 0 && ranges[x][0] < ranges[idx[i - 1]][1])
          ? 'Schedule conflict'
          : idx.length + ' talks'
      },
    ),
    'O(n log n) time · O(n) space',
    `ranges
end = None
count = 0
for r,l in sorted((r,l) for l,r in ranges):
    if end == None or l >= end:
        end = r
        count += 1
        trace([l,r],[],"Selected "+str(count))
return count`,
    '[[0,9],[1,3],[3,5]] => 2;[] => 0;[[1,5],[2,3]] => 1',
  ),
  p(
    'Challenge · Cross the Gap',
    bars('2 3 1 1 4', 'Each value is the maximum forward jump'),
    'From index 0 you can land at 1 or 2. Why can always jumping as far as possible waste a move?',
    'Index 1 reaches the finish directly|Index 2 cannot be reached|Index 1 forces a backward jump',
    'Score a landing site by its future reach.',
    'For reachability, track the farthest index reachable from the processed prefix. Any shorter jump is allowed, so every position up to that frontier is reachable. Stop at the first gap.',
    select(
      'Pick all reachable positions, including the start.',
      bars('2 2 1 0 4 1'),
      '0123',
      'The first two sites extend the frontier to 3. Nothing up to index 3 reaches 4, so its tempting jump is unusable.',
    ),
    'O(n) time · O(1) space',
    `a
reach = 0
for i,x in enumerate(a):
    if i > reach:
        return False
    reach = max(reach,i+x)
    trace(a,[i],"Farthest index "+str(reach))
return bool(a)`,
    '[2,3,1,1,4] => True;[2,2,1,0,4] => False;[0] => True',
  ),
]
export const graphs = [
  p(
    'Fewest Hops',
    graph('A B C D E', '01 02 13 23 34', 'Directed edges · start at A'),
    'B and C can both reach D. When should D be marked seen to avoid duplicate queue entries?',
    'When first enqueued|Only when removed|After all of its neighbors finish',
    'The first arrival is already shortest for unit edges.',
    'A FIFO frontier visits nodes in increasing hop layers. Mark on discovery and record the distance once. With weighted edges, a later path might be cheaper.',
    path(
      'Visit in breadth-first order from A, scanning outgoing neighbors alphabetically.',
      graph('A B C D E', '01 02 13 24'),
      '01234',
      'A enqueues B and C. B discovers D, but C is already waiting. E joins behind D.',
    ),
    'O(V + E) time · O(V) space',
    `adj, start
q = [start]
d = [-1]*len(adj)
d[start] = 0
for u in q:
    for v in adj[u]:
        if d[v] == -1:
            d[v] = d[u]+1
            q.append(v)
    trace(d,[u],"Distances after expanding "+str(u))
return d`,
    '[[1,2],[3],[3],[4],[]],0 => [0,1,1,2,3];[[],[]],1 => [-1,0];[[0]],0 => [0]',
  ),
  p(
    'Explore a Branch',
    graph('A B C D E', '01 02 13 34 42', 'DFS · smaller label first'),
    'From A, depth-first search enters B. Which node does it enter next?',
    'D|C|A',
    'The current call explores its own outgoing links.',
    'Mark before recursing to avoid loops. Every outgoing edge of each discovered node is examined once. A long chain can exhaust the call stack, so consider an explicit stack.',
    path(
      'Pick first visits in depth-first order from A. Break ties alphabetically.',
      graph('A B C D E', '01 02 13 34 42'),
      '01342',
      'Follow A → B → D → E → C. When the root considers C directly, it has already been visited.',
    ),
    'O(V + E) time · O(V) space',
    `adj, start
order,seen = [],set()
def walk(u):
    seen.add(u)
    order.append(u)
    trace(order,[len(order)-1],"Discover "+str(u))
    for v in adj[u]:
        if v not in seen:
            walk(v)
walk(start)
return order`,
    '[[1,2],[3],[],[4],[2]],0 => [0,1,3,4,2];[[1],[0]],0 => [0,1];[[]],0 => [0]',
  ),
  p(
    'Count Separate Networks',
    graph('A B C D E F', '01 12 34', 'Undirected · F is isolated', false),
    'How many traversals from unseen starting points cover the graph?',
    '3|2|4',
    'An isolated vertex is a complete component.',
    'For undirected edges, a flood from any unseen start marks exactly its connected component. Restart from the next unmarked vertex. Treat directed reachability separately.',
    select(
      'Choose the alphabetically first vertex in each component. Ignore direction.',
      graph('A B C D E F', '01 13 24', '', false),
      '025',
      'A covers A, B, D. C covers C and E. F needs its own traversal.',
    ),
    'O(V + E) time · O(V) space',
    `adj
seen = set()
count = 0
for s in range(len(adj)):
    if s in seen:
        continue
    count += 1
    q = [s]
    seen.add(s)
    for u in q:
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                q.append(v)
    trace(list(range(len(adj))),q,"Component "+str(count))
return count`,
    '[[1],[0,2],[1],[4],[3],[]] => 3;[] => 0;[[],[]] => 2',
  ),
  p(
    'Islands in a Grid',
    grid('1 1 0 0 0 1 1 0 1', 3, 'Land = 1 · four directions'),
    'How many islands exist when diagonal contact does not count?',
    '3|2|1',
    'Check whether the upper left can reach the right by side contacts.',
    'Scan every cell. When fresh land starts a flood, mark each visited square immediately. Mutating the grid removes a separate visited set, though the queue may still grow to grid size.',
    select(
      'Select the entire island touching the upper-left corner.',
      grid('1 0 1 1 1 0 0 1 1', 3),
      '03478',
      'The path winds through the middle to the lower right. The upper-right 1 touches this island only diagonally.',
    ),
    'O(rows × columns) time and space',
    `g
if not g:
    return 0
m,n = len(g),len(g[0])
count = 0
for i in range(m):
    for j in range(n):
        if not g[i][j]:
            continue
        count += 1
        q = [(i,j)]
        g[i][j] = 0
        for r,c in q:
            trace(g[r],[c],"Row "+str(r)+" / island "+str(count))
            for x,y in [(r-1,c),(r+1,c),(r,c-1),(r,c+1)]:
                if 0 <= x < m and 0 <= y < n and g[x][y]:
                    g[x][y] = 0
                    q.append((x,y))
return count`,
    '[[1,1,0],[0,0,1],[1,0,1]] => 3;[] => 0;[[0]] => 0',
  ),
  p(
    'Schedule Prerequisites',
    graph('A B C D', '01 02 13 23', 'An arrow points to a dependent task'),
    'A and B have finished. What still blocks D?',
    'C has not finished|A must run again|Nothing',
    'Count incoming edges from unfinished nodes.',
    'Start with zero-indegree tasks. Remove each completed task’s outgoing edges. If the queue runs dry before all tasks finish, a directed cycle blocks progress.',
    select(
      'Given A → B, A → C, B → D and C → D, which single additions would create a cycle?',
      cards('D → A|B → C|D → B|A → D'),
      '02',
      'A path already runs from A to D and from B to D. Reversing either dependency closes a directed loop.',
    ),
    'O(V + E) time · O(V) space',
    `adj
deg = [0]*len(adj)
for edges in adj:
    for v in edges:
        deg[v] += 1
q = [i for i,x in enumerate(deg) if x == 0]
for u in q:
    for v in adj[u]:
        deg[v] -= 1
        if deg[v] == 0:
            q.append(v)
    trace(deg,[u],"Remaining prerequisites")
return q if len(q) == len(adj) else []`,
    '[[1,2],[3],[3],[]] => [0,1,2,3];[[1],[0]] => [];[[]] => [0]',
  ),
  p(
    'Connect Dynamic Groups',
    row('0 0 2 2 4', 'Parent of each vertex · roots point to themselves'),
    'Which edge would leave the number of groups unchanged?',
    '2–3|0–2|1–4',
    'Follow each endpoint to its representative.',
    'Union only distinct roots. Attaching smaller trees to larger ones controls depth. Path compression shortens future lookups. Union-find supports additions but cannot generally undo deletions cheaply.',
    select(
      'After joining 0–1 and 2–3, pick every edge that would merge two different groups if added alone.',
      cards('1–2|0–1|3–4|2–3'),
      '02',
      'The representatives are 0, 2 and 4. Connecting different representatives lowers the component count by one.',
    ),
    'O(n + m α(n)) amortized time · O(n) space',
    `n, edges
parent = list(range(n))
size = [1]*n
def find(x):
    while x != parent[x]:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
for a,b in edges:
    x,y = find(a),find(b)
    if x != y:
        if size[x] < size[y]:
            x,y = y,x
        parent[y] = x
        size[x] += size[y]
        n -= 1
    trace(parent,[x,y],"Groups "+str(n))
return n`,
    '5,[[0,1],[2,3],[1,0]] => 3;1,[] => 1;3,[[0,1],[1,2]] => 1',
  ),
  p(
    'Dijkstra’s Frontier',
    graph('A B C D', '01 02 21 13 23', 'A→B 8 · A→C 2 · C→B 1 · B→D 2 · C→D 9'),
    'Why keep B open after discovering it at cost 8?',
    'C offers a route costing 3|Every edge costs one|Direct paths are always cheapest',
    'Discovery and finalization differ.',
    'With nonnegative weights, the smallest fresh distance removed from the heap is final. Relax outgoing edges and ignore stale entries. A negative edge invalidates the finalization proof.',
    path(
      'Build the cheapest route from A to D.',
      graph('A B C D', '01 02 21 13 23', 'A→B 7 · A→C 1 · C→B 2 · C→D 8 · B→D 3'),
      '0213',
      'A → C → B → D costs 6. Both two-edge alternatives cost more, so breadth-first search could choose poorly.',
      routeCost({ '01': 7, '02': 1, '21': 2, '23': 8, '13': 3 }),
    ),
    'O(V + E log(E+1)) time · O(V + E) space',
    `adj, start
import heapq
d = [-1]*len(adj)
d[start] = 0
h = [(0,start)]
while h:
    cost,u = heapq.heappop(h)
    if d[u] != cost:
        continue
    trace(d,[u],"Finalize "+str(u))
    for v,w in adj[u]:
        alt = cost+w
        if d[v] < 0 or alt < d[v]:
            d[v] = alt
            heapq.heappush(h,(alt,v))
return d`,
    '[[[1,8],[2,2]],[[3,2]],[[1,1],[3,9]],[]],0 => [0,3,2,5];[[],[]],1 => [-1,0];[[[1,0]],[]],0 => [0,0]',
  ),
  p(
    'Challenge · Nearest Exit',
    grid('E · · · · · · · E', 3, 'Both exits start at distance zero · walk along sides'),
    'How can one traversal compute the nearest exit for every cell?',
    'Enqueue both exits at depth zero|Visit one exit to completion first|Always head toward the top',
    'Grow the two frontiers together.',
    'Multi-source BFS assigns a cell on its first discovery. All cells at distance d are processed before distance d+1. Flattening a rectangle uses index = row × width + column.',
    select(
      'Select every cell exactly two moves from its nearest exit.',
      grid('E · · · · · · · E', 3),
      '246',
      'The top-right corner, center and bottom-left corner lie beyond both first waves. Each can reach either exit in two moves.',
    ),
    'O(rows × columns) time and space',
    `m, n, exits
dist = [-1]*(m*n)
q = list(exits)
for i in q:
    dist[i] = 0
for i in q:
    r,c = i//n,i%n
    trace(dist,[i],"Expand distance "+str(dist[i]))
    for x,y in [(r-1,c),(r+1,c),(r,c-1),(r,c+1)]:
        j = x*n+y
        if 0 <= x < m and 0 <= y < n and dist[j] == -1:
            dist[j] = dist[i]+1
            q.append(j)
return dist`,
    '3,3,[0,8] => [0,1,2,1,2,1,2,1,0];1,1,[0] => [0];1,2,[] => [-1,-1]',
  ),
]
