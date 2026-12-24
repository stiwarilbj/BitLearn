import { problem as p, row, bars, tree, grid, graph, intervals, cards, dial } from './model.ts'
export const greedy = [
  p(
    'Repair a Min-Heap',
    tree('2 5 4 7 8 6 9', 'Replace root 2 with 10'),
    'Which child should trade places with 10 first?',
    'Sift down through the smaller child. After each swap the parent satisfies both local inequalities. Only the displaced value can still violate the heap property.',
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
    'A size-k min-heap exposes the weakest winner. Insert then evict its minimum when over capacity. For a stream, only the k retained items need to stay in memory.',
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
    'Clarify whether ties consume ranks. With multiplicity, the root of a heap holding the k largest observations is the kth largest. Distinct ranking needs duplicate handling.',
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
    dial(
      'Pick the fourth-largest value, counting every occurrence.',
      bars('5 7 5 9 6 7'),
      10,
      6,
      (x) => [5, 7, 5, 9, 6, 7].filter((v) => v > x).length + ' strictly larger',
      'The descending order begins 9, 7, 7, 6. The fourth distinct value would be 5.',
    ),
  ),
  p(
    'Merge Sorted Streams',
    cards('1 → 8|2 → 5|4 → 6', 'One visible head per stream'),
    'After emitting 1, which value joins the heap?',
    'Every hidden item is at least its own stream head. The global minimum must be among those heads. Store a stream index and position with each key to find its successor and break ties.',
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
    'Extend the running end with max, even for a contained interval. Once a start exceeds that end, every later start will too. The current group can be finalized.',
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
    'Sweep events in time order. Each arrival increments occupancy and each departure decrements it. Peak occupancy is necessary and sufficient because a free room can always be reused.',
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
    'The earliest finish leaves every subsequent compatible talk available. This exchange proves optimality for counts. Weighted rewards break the argument because the replacement may pay less.',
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
    'Put it together · Cross the Gap',
    bars('2 3 1 1 4', 'Each value is the maximum forward jump'),
    'From index 0 you can land at 1 or 2. Why can always jumping as far as possible waste a move?',
    'For reachability, track the farthest index reachable from the processed prefix. Any shorter jump is allowed, so every position up to that frontier is reachable. Stop at the first gap.',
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
    'A FIFO frontier visits nodes in increasing hop layers. Mark on discovery and record the distance once. With weighted edges, a later path might be cheaper.',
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
    'Mark before recursing to avoid loops. Every outgoing edge of each discovered node is examined once. A long chain can exhaust the call stack, so consider an explicit stack.',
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
    'For undirected edges, a flood from any unseen start marks exactly its connected component. Restart from the next unmarked vertex. Treat directed reachability separately.',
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
    'Scan every cell. When fresh land starts a flood, mark each visited square immediately. Mutating the grid removes a separate visited set, though the queue may still grow to grid size.',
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
    'Start with zero-indegree tasks. Remove each completed task’s outgoing edges. If the queue runs dry before all tasks finish, a directed cycle blocks progress.',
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
    'Union only distinct roots. Attaching smaller trees to larger ones controls depth. Path compression shortens future lookups. Union-find supports additions but cannot generally undo deletions cheaply.',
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
    'With nonnegative weights, the smallest fresh distance removed from the heap is final. Relax outgoing edges and ignore stale entries. A negative edge invalidates the finalization proof.',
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
    'Put it together · Nearest Exit',
    grid('E · · · · · · · E', 3, 'Both exits start at distance zero · walk along sides'),
    'How can one traversal compute the nearest exit for every cell?',
    'Multi-source BFS assigns a cell on its first discovery. All cells at distance d are processed before distance d+1. Flattening a rectangle uses index = row × width + column.',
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
