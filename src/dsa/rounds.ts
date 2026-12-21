import {
  length,
  problem as p,
  row,
  bars,
  grid,
  graph,
  cards,
  intervals,
  select,
  path,
  span,
  dial,
} from './model.ts'
export const rounds = [
  p(
    'Repeated Requests',
    row('A B C A B B', 'Reject a repeat within two positions of its previous occurrence'),
    'Events arrive one at a time. Which fact per key is sufficient to flag a repeat?',
    'Most recent index|Total count only|First index only',
    'The first B is too far from the final B.',
    'For a given key the latest earlier event is the closest possible witness. Compare before updating the index, including when you flag a repeat. Decide whether rejected events also reset the clock.',
    select(
      'The window grows to three positions. Flag every arrival with an equal key at most three positions earlier.',
      row('A B A C B B A'),
      '245',
      'A repeats at 2 and B repeats at 4 and 5. The final A is four positions late. For a long stream, evict expired keys with a queue, checking the stored timestamp before deletion.',
    ),
    'O(n) expected time · O(distinct keys) space plus output',
    `events, k
last,out = {},[]
for i,x in enumerate(events):
    if x in last and i-last[x] <= k:
        out.append(i)
    last[x] = i
    trace(events,[i],"Flagged "+str(out))
return out`,
    '"ABCABB",2 => [5];"AAAA",0 => [];"ABA",2 => [2]',
  ),
  p(
    'A Quiet Recording',
    row('1 0 1 1 0 0 1', '1 is clean · repair at most one 0'),
    'Find the longest continuous clean recording after repairs. What permits a single forward scan?',
    'Adding a sample never reduces the repair count|The samples are sorted|Only one segment can qualify',
    'For a fixed end, what does dropping a sample do?',
    'Extend the right edge and shrink from the left while over budget. After repair count falls within budget, the earliest feasible left gives the longest segment ending here.',
    span(
      'With two repairs, mark the longest possible continuous recording.',
      row('1 0 1 1 0 1 1 0 0'),
      '06',
      'Repair indices 1 and 4 for length seven. If samples arrive as a stream, store the most recent zero positions and the left boundary instead of the entire recording.',
      (idx, v) => length(idx, v) + ' · repairs ' + v.filter((x) => !x).length,
    ),
    'O(n) time · O(1) extra space with random access',
    `a, k
left = zeros = best = 0
for i,x in enumerate(a):
    zeros += x == 0
    while zeros > k:
        zeros -= a[left] == 0
        left += 1
    best = max(best,i-left+1)
    trace(a,list(range(left,i+1)),"Repairs "+str(zeros))
return best`,
    '[1,0,1,1,0,0,1],1 => 4;[0,0],0 => 0;[],2 => 0',
  ),
  p(
    'Seats on a Shuttle',
    bars('3 2 2 4 1 4', 'Groups board in order · at most three trips · never split a group'),
    'You need the smallest shuttle capacity. What is a valid lower bound?',
    'Largest single group|Smallest group only as an upper bound|Total riders as a lower bound',
    'Every group has to fit on one trip.',
    'For a trial capacity pack each trip as far as it will go. An earlier cut cannot leave fewer groups for later trips. Larger capacities never need more trips, so search for the first feasible value.',
    dial(
      'Find the minimum capacity for two trips with these groups in order.',
      bars('2 4 3 5'),
      14,
      8,
      (k) => {
        let t = 1,
          s = 0
        for (const x of [2, 4, 3, 5]) {
          if (x > k) return 'A group cannot fit'
          if (s + x > k) {
            t++
            s = 0
          }
          s += x
        }
        return t + ' trips'
      },
      'Capacity 8 fits [2,4] and [3,5]. At 7 there is no cut with both sums at most 7. If reordering were allowed, pairing 2 with 5 could change the answer.',
    ),
    'O(n log(total + 1)) time · O(1) space for positive trip limits',
    `groups, trips
if not groups:
    return 0
l,r = max(groups),sum(groups)
while l < r:
    cap = (l+r)//2
    used,load = 1,0
    for x in groups:
        if load+x > cap:
            used += 1
            load = 0
        load += x
    trace(groups,[],"Capacity "+str(cap)+" takes "+str(used)+" trips")
    if used <= trips:
        r = cap
    else:
        l = cap+1
return l`,
    '[3,2,2,4,1,4],3 => 6;[2,4,3,5],2 => 8;[],1 => 0',
  ),
  p(
    'Reserve a Studio',
    intervals('1-5 2-6 5-8 7-9', 'Return a room assignment · end excluded'),
    'Which occupied-room detail tells you whether any studio can be reused for the next booking?',
    'Earliest finish and its room ID|Latest start only|Longest duration',
    'If the earliest finish is too late, all rooms are busy.',
    'Sort by start and store one end time per room in a min-heap. Reuse the earliest available room or allocate a new one. Keep original indices to report assignments in request order.',
    path(
      'Room A holds 1–5 and B holds 2–6. Assign bookings 5–8 then 7–9 by choosing the room for each, in order.',
      row('A B C'),
      '01',
      'A frees at 5. B frees before 7 while A remains occupied. A required cleanup break would shift each effective release time.',
    ),
    'O(n log n) time · O(n) space',
    `bookings
import heapq
rooms = []
out = [-1]*len(bookings)
for l,r,i in sorted((l,r,i) for i,(l,r) in enumerate(bookings)):
    if rooms and rooms[0][0] <= l:
        end,room = heapq.heappop(rooms)
    else:
        room = len(rooms)
    out[i] = room
    heapq.heappush(rooms,(r,room))
    trace(out,[i],"Rooms "+str(len(rooms)))
return out`,
    '[[1,5],[2,6],[5,8],[7,9]] => [0,1,0,1];[[3,4],[1,3]] => [0,0];[] => []',
  ),
  p(
    'A Blocked Warehouse',
    grid('S · × × · · · × G', 3, 'Walk by sides · each move costs 1'),
    'You need the actual shortest route, not just its length. What extra record lets you recover it?',
    'The first predecessor of each discovered cell|Only the most recent queue size|The number of walls',
    'Think about reversing a discovery.',
    'Discover cells in breadth-first layers and record the predecessor that first enqueued each cell. Walk those links backward from the goal and reverse. Report an empty route when unreachable.',
    path(
      'Trace a shortest walk from S to G including both endpoints.',
      grid('S × · · · · × × G', 3),
      '03458',
      'The only viable route runs through the middle row. If movement costs differ, revisit distances and parents when a cheaper route appears.',
      (idx) => idx.length - 1 + ' moves',
    ),
    'O(rows × columns) time and space',
    `g
m,n = len(g),len(g[0])
goal = m*n-1
q,parent = [0],{0:-1}
for t,u in enumerate(q):
    trace(q,[t],"Expand cell "+str(u))
    if u == goal:
        break
    r,c = u//n,u%n
    for x,y in [(r-1,c),(r+1,c),(r,c-1),(r,c+1)]:
        v = x*n+y
        if 0 <= x < m and 0 <= y < n and g[x][y] != "#" and v not in parent:
            q.append(v)
            parent[v] = u
if goal not in parent:
    return []
out = []
while goal != -1:
    out.append(goal)
    goal = parent[goal]
return out[::-1]`,
    '["S.#","#..",".#G"] => [0,1,4,5,8];["S#G"] => [];["SG"] => [0,1]',
  ),
  p(
    'A Release with Dependencies',
    graph('A B C D', '02 12 23', 'Tasks take 2, 5, 3, 1 days · unlimited workers'),
    'A and B can run in parallel. When can C start at the earliest?',
    'Day 5|Day 7|Day 2',
    'Every prerequisite must finish.',
    'Process tasks in dependency order. Each task starts at the maximum finish among its predecessors. Add its duration and propagate the result. Reject cycles before quoting a completion time.',
    path(
      'Pick the critical path that determines the finish date.',
      graph('A B C D E', '02 12 23 34 14', 'Durations A=4, B=2, C=3, D=1, E=5'),
      '0234',
      'A → C → D → E takes 13 days. B reaches C sooner. With a single worker every task competes for time and 13 is only a lower bound.',
      (idx) => idx.reduce((s, i) => s + [4, 2, 3, 1, 5][i], 0) + ' days',
    ),
    'O(V + E) time · O(V) space',
    `days, adj
deg = [0]*len(days)
for edges in adj:
    for v in edges:
        deg[v] += 1
q = [i for i,d in enumerate(deg) if d == 0]
end = list(days)
for u in q:
    for v in adj[u]:
        end[v] = max(end[v],end[u]+days[v])
        deg[v] -= 1
        if not deg[v]:
            q.append(v)
    trace(end,[u],"Finish times")
return max(end) if len(q) == len(days) else -1`,
    '[2,5,3,1],[[2],[2],[3],[]] => 9;[1,1],[[1],[0]] => -1;[2],[[]] => 2',
  ),
  p(
    'Decode a Message',
    row('1 2 0 3', 'Codes 1 through 26 · no leading zeroes'),
    'Why does the prefix 120 have just one decoding?',
    'Only 1 then 20 is legal|0 can be a letter alone|12 then 0 is legal',
    'Look at the last one or two digits.',
    'Count valid decodings of each prefix. A nonzero last digit extends the previous prefix, and a valid pair extends the prefix two places back. Count the empty prefix once internally.',
    select(
      'Choose every valid split of 1110.',
      cards('1 · 1 · 10|11 · 10|1 · 11 · 0|11 · 1 · 0'),
      '01',
      'The last zero forces 10. The preceding 11 can be split or kept. For a stream, keep two counts and the previous digit.',
    ),
    'O(n) time · O(1) count variables',
    `s
if not s:
    return 0
before,prev = 0,1
for i,x in enumerate(s):
    cur = prev if x != "0" else 0
    if i and 10 <= int(s[i-1:i+1]) <= 26:
        cur += before
    before,prev = prev,cur
    trace(s,[i],"Ways "+str(cur))
return prev`,
    '"1203" => 1;"1110" => 2;"06" => 0',
  ),
  p(
    'Challenge · The Freelance Calendar',
    intervals('1-3 3-6 1-6', 'Payouts 4, 4, 11 · touching allowed'),
    'The client now pays different rates. Which example defeats the earliest-finish rule?',
    'One long job earns 11 versus 8 combined|Taking both short jobs earns more|All jobs have equal rates',
    'Compare revenue rather than job count.',
    'Sort by finish time. For each job compare skipping it with taking its payout plus the best total ending by its start. Binary search the compatible prefix of earlier jobs. Store decisions if the client wants the schedule.',
    select(
      'Choose the highest-paying compatible schedule. A job may start exactly when another ends.',
      intervals('0-3 1-5 3-6 5-8 6-9', 'Payouts in row order · 5, 9, 6, 7, 8'),
      '024',
      'Rows 1, 3 and 5 earn 19. The alternative 9 + 7 earns 16. If jobs arrive in arbitrary order, a new early job can change many later totals, so appending one table entry is unsafe.',
      (idx) => {
        const ranges = [
          [0, 3],
          [1, 5],
          [3, 6],
          [5, 8],
          [6, 9],
        ]
        return idx.some((x, i) => i > 0 && ranges[x][0] < ranges[idx[i - 1]][1])
          ? 'Overlapping jobs'
          : 'Payout ' + idx.reduce((s, i) => s + [5, 9, 6, 7, 8][i], 0)
      },
    ),
    'O(n log n) time · O(n) space',
    `jobs
ends,dp = [],[0]
for end,start,pay in sorted((b,a,w) for a,b,w in jobs):
    l,r = 0,len(ends)
    while l < r:
        mid = (l+r)//2
        if ends[mid] <= start:
            l = mid+1
        else:
            r = mid
    dp.append(max(dp[-1],dp[l]+pay))
    ends.append(end)
    trace(dp,[l,len(ends)],"Compatible prefix "+str(l))
return dp[-1]`,
    '[[1,3,4],[3,6,4],[1,6,11]] => 11;[[0,3,5],[1,5,9],[3,6,6],[5,8,7],[6,9,8]] => 19;[] => 0',
  ),
]
