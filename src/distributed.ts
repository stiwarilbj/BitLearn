import type { Lesson } from './course.ts'
import { dial, route, snapshot as s, type Drill } from './drills.ts'
export const systemsUnits = [
  'Partial Failure',
  'Time and Causality',
  'Replication and Stale Reads',
  'Consistency Models',
  'Partitioning Data',
  'Quorums and Partitions',
  'Consensus with Raft',
  'Distributed Transactions',
  'Messaging and Streams',
  'Concurrent Updates',
  'Nobody in Charge',
  'Limits, Liars and Proofs',
  'Operating a Distributed Service',
  'Designing a Whole System',
]
type Scene = [
  title: string,
  events: string,
  question: string,
  why: string,
  // A model with a goal, if the lesson has one
  drill?: Drill,
]
const scenes: Scene[] = [
  // 1 · Partial failure
  [
    'A Missing Reply',
    'Send $5|Deposit applied|Reply lost',
    'Your phone sends a deposit and gets no reply. Try losing the request or the reply. What can the phone conclude from the timeout alone?',
    'Lose the request and the bank adds nothing. Lose the reply and it adds $5. Both histories look exactly the same to your phone.',
  ],
  [
    'One Broken Link',
    'A reaches B|B reaches C|A times out',
    'A cannot reach C directly. B still gets fresh replies from C. Which diagnosis fits both observations?',
    'Partial failure means different observers can see different parts of a system working. A failed probe describes one path at one time.',
  ],
  [
    'The Timeout Budget',
    'Travel 18 ms|Work 30 ms|Return 12 ms',
    'The timer starts at send. Which is the smallest timeout that accepts this reply, including a tie?',
    'The caller pays for both network legs and the service time. A shorter timeout creates a false failure even when the service works.',
    dial(
      'Set the smallest whole timeout that accepts delays of 12, 36 and 57 ms, but abandons a 90 ms response.',
      'Timeout (ms)',
      100,
      57,
      (n) => [12, 36, 57, 90].filter((x) => x <= n).length + ' of 4 replies accepted',
      'At 57 ms the third reply just makes it. Waiting longer buys nothing until 90 ms.',
    ),
  ],
  [
    'When a Retry Hurts',
    'Add 1|Reply lost|Add 1 again',
    'The server processes both increments with no duplicate check. A counter starts at 7. Where does it end?',
    'The retry is another execution. At-least-once delivery can make a single intention visible twice.',
    dial(
      'One original send and every retry reach the server. Find the largest retry count that keeps 4 increments per send within a total of 12.',
      'Retries',
      6,
      2,
      (n) => (n + 1) * 4 + ' increments applied',
      'Two retries mean three executions. An operation ID is needed if only four increments were intended.',
    ),
  ],
  [
    'Same Request, Same Effect',
    'Set blue|Set blue|Inspect color',
    'An operation is idempotent when repeating it has the same intended effect as applying it once. Which edit has that property?',
    'Setting a field to the same value twice leaves the same state. A toggle flips back and an append leaves two entries.',
  ],
  [
    'One ID per Intention',
    'Order #42|Timeout|Send again',
    'A shop stores request IDs with receipts. Which ID should the same checkout reuse after a timeout?',
    'The same stable ID lets the shop return the saved receipt. Persisting that record atomically with the purchase closes the crash window.',
  ],
  [
    'Back Off and Spread Out',
    '100 clients|Same timeout|Retry wave',
    'Every client doubles its wait from the same starting value. Why can the next wave still overload the server?',
    'Backoff reduces frequency. Independent random jitter also spreads attempts across time so the server can drain its queue.',
    dial(
      'Use uncapped exponential backoff starting at 50 ms. Find the first retry whose wait is at least 350 ms.',
      'Retry number',
      6,
      4,
      (n) => 50 * 2 ** (n - 1) + ' ms before this retry',
      'The waits go 50, 100, 200 and 400 ms. Randomizing within each window can spread a fleet of clients.',
      1,
    ),
  ],
  [
    'Put it together · One Ticket',
    'Seat H4 held|Receipt lost|Browser retries',
    'Two tabs submit the same seat reservation. Which design prevents the same request from issuing two tickets even across a server restart?',
    'Use a durable unique constraint and write the receipt with the reservation. A separate seat constraint also protects against different customers racing.',
  ],

  // 2 · Time and causality
  [
    'Two Clocks Disagree',
    'A sends 12:05|B reads 12:03|B replies',
    'B logs a receive time earlier than A’s send time. Which fact is certain?',
    'Clock skew can invert wall-clock labels across machines. A message still defines a causal edge from send to receive.',
    dial(
      'At the same real instant A reads 18 and B reads 11. Add the smallest correction to B that aligns the clocks.',
      'Correction (s)',
      12,
      7,
      (n) => 'B reads ' + (11 + n) + ' s · A reads 18 s',
      'A one-time correction removes the observed 7-second offset. Different ticking rates can introduce drift again.',
    ),
  ],
  [
    'Follow the Message',
    'A sends x|B receives x|B sends y',
    'B sends y after processing x. What must come first, even if the clocks disagree?',
    'Happens-before includes local process order and send-to-receive edges. Transitivity connects a chain of those edges.',
  ],
  [
    'Independent Events',
    'A edits offline|B edits offline|Both reconnect',
    'Neither editor observed the other edit. How are the two events related in the happens-before order?',
    'Events are concurrent when no causal path connects them in either direction. They may happen at different physical times.',
  ],
  [
    'Lamport Clocks',
    'Local clock 4|Message stamp 9|Receive event',
    'On receipt, take the larger logical clock and add one. What stamp does the receive event get?',
    'Lamport clocks advance on local events. A receive event jumps beyond both its previous state and the message timestamp.',
    dial(
      'A process at 12 receives stamp 7, then sends a new message. Set the stamp of that send.',
      'Send stamp',
      20,
      14,
      (n) => 'Receive 13 → send ' + n + ' · gap ' + (n - 13),
      'Receipt is max(12, 7) + 1 = 13. The next send adds one more tick.',
    ),
  ],
  [
    'A Number Is Not a Cause',
    'A stamps 3|B stamps 7|No message',
    'You have only two Lamport stamps, 3 and 7. Which relation can you rule out?',
    'An increasing number is necessary for causation, but independent clocks can increase too. A scalar stamp loses information.',
  ],
  [
    'Vector Clocks',
    'A has [2,0]|B has [0,3]|B receives A',
    'Vector entries count known events per process. B merges componentwise maxima, then ticks its own entry. What is B’s new vector?',
    'The merge imports A’s two events. B records the receive as its fourth local event.',
  ],
  [
    'Crossing Vectors',
    'Edit [3,1]|Edit [2,2]|Compare',
    'A vector precedes another if no entry is greater and at least one is smaller. What do these two vectors show?',
    'The left edit knows more A events. The right knows more B events. Neither history contains the other.',
  ],
  [
    'Put it together · The Late Reply',
    'Post [1,0]|Reply [1,1]|Like [2,0]',
    'The reply and like both depend on the post. Which pair may swap without violating causality?',
    'Both effects include the post. Each includes an event missing from the other, so either can be shown first after the post.',
  ],
  // 3 · One fixed leader A, an ordered version stream and two followers.
  [
    'One Write, Three Copies',
    'All at v7|A commits v8|Followers paused',
    'A acknowledges a write before sending updates to B and C. How many replicas can read v8 now?',
    'Replication takes time. With asynchronous followers, a successful write can leave only the leader serving the new value.',
  ],
  [
    'Received versus Applied',
    'B serves v4|v5 queued|Read B',
    'B puts a new log entry in its inbox. The apply worker is asleep. Which version does a local read return?',
    'Receiving a packet can make an update durable while the serving state still lags. This replica exposes only applied entries.',
  ],
  [
    'Which Value Comes Back?',
    'A · v12 · 60 ms|B · v10 · 9 ms|C · v11 · 20 ms',
    'A router always reads the quickest reachable replica. What does this read return?',
    'The fastest answer comes from B. Response time alone tells you very little about freshness.',
    route(
      'Route two reads for speed alone. Watch what happens when the fastest replica changes.',
      [s(0, 12, 10, 11, 60, 9, 20), s(0, 12, 10, 11, 60, 35, 17)],
      'B wins at 9 ms, then C at 17 ms. A different delay can change the observed value without another write.',
    ),
  ],
  [
    'I Just Saved That',
    'Draft · v7|Save Ready · v8|B reads Draft',
    'A confirms “Ready” at v8. B still shows “Draft” at v7. Which session promise broke?',
    'Read-your-writes means this session must see its acknowledged update or a later version. A temporarily stale read says nothing about eventual convergence.',
    route(
      'Your save returned v8. Choose the fastest replica that can show at least that version.',
      [s(8, 8, 7, 8)],
      'B wins on time but serves Draft. C has applied v8 and returns Ready in 25 ms, saving 55 ms over A.',
    ),
  ],
  [
    'Remember the Minimum',
    'Save v12|Carry floor 12|Follower v13',
    'A session carries a minimum acceptable version of 12. May a replica serving v13 answer?',
    'A minimum is a lower bound. A later version in this log already includes the effects of the earlier prefix, even if a later edit changed the field.',
  ],
  [
    'Read Twice, Go Backward',
    'Read v9|Switch region|Read v6',
    'Someone else wrote v9. You see it once, then see v6. Which guarantee would prevent this regression?',
    'Monotonic reads carry forward the highest version observed by the session, including other users’ writes.',
    route(
      'Keep reads monotonic after seeing v9. Take the fastest qualifying answer each time and carry it forward.',
      [s(9, 12, 10, 8), s(10, 12, 9, 11), s(11, 12, 10, 10)],
      'B raises your floor to 10. C then raises it to 11. Only A clears that floor on the final read.',
    ),
  ],
  [
    'When the Leader Vanishes',
    'A offline|B at v16|C at v15',
    'A confirmed v17. The session requires v17 or later. Which response keeps that promise while A is unreachable?',
    'Freshness sometimes costs availability. Waiting can help only if a qualifying replica becomes reachable or applies more entries.',
    route(
      'Keep a floor of 17. Wait if necessary, then route again after a follower applies its queue.',
      [s(17, 17, 16, 15, 0), s(17, 17, 16, 17, 0)],
      'First neither follower qualifies. Then C can serve the session without the leader.',
    ),
  ],
  [
    'Put it together · Keep the Promise',
    'Write v20|Region split|Read elsewhere',
    'A mobile session needs both read-your-writes and monotonic reads. Which number must travel with it for this record?',
    'For a single ordered record, carry the largest acknowledged or observed version. A destination must meet that lower bound before answering.',
    route(
      'Route four reads with the lowest safe delay. The session starts at v20 and saves v23 after the second read.',
      [s(20, 21, 19, 20), s(20, 22, 22, 21), s(23, 23, 22, 21, 0), s(23, 24, 22, 23, 55, 9, 27)],
      'C serves v20, then B serves v22. The new write raises the floor to 23. During the split you must wait. C eventually answers at 27 ms.',
    ),
  ],

  // 4 · Histories
  [
    'Reading a History',
    'Write starts 2|Read starts 4|Write ends 6',
    'The read ends at 7. Do the operations overlap?',
    'An operation occupies an interval. Overlap gives a consistency model room to place one operation before the other.',
    dial(
      'A write spans ticks 2–6. A read spans 4–8. Place a single marker at the earliest tick inside both intervals.',
      'Tick',
      9,
      4,
      (n) =>
        [n >= 2 && n <= 6 ? 'Writing' : 'No write', n >= 4 && n <= 8 ? 'Reading' : 'No read'].join(
          ' · ',
        ),
      'The intersection starts at the later start and ends at the earlier finish, so ticks 4 through 6 fit.',
    ),
  ],
  [
    'One Instant per Operation',
    'Write ends 4|Read starts 5|Read ends 8',
    'A linearizable register starts at 0. Its only write sets 1 and finishes before the read begins. Which value must the read return?',
    'Each operation must appear to take effect at one instant inside its own interval. The entire write interval is before the read.',
  ],
  [
    'Overlapping Reads and Writes',
    'Write 1 at 2–8|Read at 4–6|Initial 0',
    'In a linearizable history with just these operations, what could the read return?',
    'The read and write overlap. A write placed before the read makes 1 visible. A later placement leaves 0 visible.',
    dial(
      'A read at tick 5 returns 0. Move the write of 1 to the earliest compatible tick in 2–8. At a tie the write goes first.',
      'Write instant',
      8,
      6,
      (n) => 'Read at 5 returns ' + (n <= 5 ? 1 : 0),
      'Tick 6 is the first placement after the read. A later placement would work too, but would not be earliest.',
      2,
    ),
  ],
  [
    'Sequential Consistency',
    'A writes 1|A writes 2|B reads 1',
    'A finishes both writes before B begins. B has no prior operations. Which model can place B between A’s two writes despite the wall clock?',
    'Sequential consistency requires a single legal order that preserves each client’s order. That order can place B’s read earlier than real time would allow.',
  ],
  [
    'Causes before Effects',
    'Photo posted|Friend sees it|Friend replies',
    'The reply depends on the photo. What must a causally consistent feed preserve?',
    'A read can carry a dependency into a later write. A client that sees the reply must be able to see its cause in this append-only feed.',
  ],
  [
    'Eventual Convergence',
    'A has green|B has blue|Writes stop',
    'Assume communication recovers, updates propagate and every replica uses the same convergent merge. What does eventual consistency promise?',
    'When updates cease and propagation completes, all replicas converge. The definition alone gives no maximum time or session guarantees.',
  ],
  [
    'Bounding Staleness',
    'Now 100 s|Snapshot 96 s|Limit 5 s',
    'The system promises snapshots at most five seconds old using a common clock. Does the snapshot qualify?',
    'A bound on elapsed time can be checked against a trustworthy snapshot timestamp. A count of versions measures a different kind of lag.',
  ],
  [
    'Put it together · Two Witnesses',
    'A writes X|B writes Y|Two observers',
    'X and Y are concurrent appends. One observer sees X then Y. Another sees Y then X in its growing feed. Which model permits both observers’ orders?',
    'Causality leaves independent appends unordered. A single sequential history cannot make both X and Y the first append.',
  ],

  // 5 · Partitioning
  [
    'Divide by Range',
    'A · 0–29|B · 30–69|C · 70–99',
    'A directory routes each key to the one range containing it. Which server owns key 70?',
    'Adjacent ranges make nearby keys easy to scan. A boundary needs one unambiguous owner.',
  ],
  [
    'Hash to a Bucket',
    'Key 27|4 buckets|Start at 0',
    'Use the remainder after dividing 27 by 4 to choose the bucket. Where does the key land?',
    '27 is 6 groups of 4 with 3 left. A good distribution of hash values helps spread work but loses range locality.',
    dial(
      'Starting at key 20, find the first key assigned to bucket 2 by remainder modulo 5.',
      'Key',
      34,
      22,
      (n) => 'Bucket ' + (n % 5),
      '20 and 21 leave remainders 0 and 1. Key 22 leaves 2.',
      20,
    ),
  ],
  [
    'A Single Hot Key',
    '1,000 keys|One celebrity|80% of reads',
    'All celebrity reads hit one key. What happens if you simply add more shards and still keep one owner per key?',
    'A balanced key count can hide extreme load skew. A cache or extra read replicas can spread reads if the freshness requirements allow it.',
    dial(
      'A hot key gets 900 reads/s. Pick the fewest copies that handle it at 250 reads/s per copy with perfect balancing.',
      'Read copies',
      8,
      4,
      (n) => Math.ceil(900 / n) + ' reads/s on the busiest copy',
      'Three copies face 300 each. Four reduce the load to 225. The calculation assumes no replication overhead.',
      1,
    ),
  ],
  [
    'Choose a Shard Key',
    'Orders by user|Fetch one user|Many customers',
    'Most queries list one customer’s orders. Which partition key keeps each such query on one shard while spreading customers?',
    'Co-location makes one customer’s history cheap to retrieve. Very large customers can still become hotspots.',
  ],
  [
    'Moving the Boundary',
    'A has 80 keys|B has 20 keys|Equal work per key',
    'How many keys must move from A to B for an even split?',
    'The total is 100. Both shards need 50. The difference closes by two for every key moved.',
    dial(
      'A owns 96 keys and B owns 24. Move the boundary until their sizes match.',
      'Keys moved',
      70,
      36,
      (n) => 'A holds ' + (96 - n) + ' · B holds ' + (24 + n),
      'Each side ends at 60. Limiting the transfer to 36 keys reduces migration work.',
    ),
  ],
  [
    'Consistent Hashing',
    'A at 10|B at 50|C at 85',
    'Walk clockwise toward increasing numbers and wrap after 99. Which node first owns a key at 92?',
    'The next node clockwise from 92 is A at 10. Inserting a node changes only its new predecessor-to-node range.',
  ],
  [
    'Virtual Nodes',
    'A owns 4 arcs|B owns 4 arcs|C joins',
    'Why assign a physical machine several small positions on the ring?',
    'Virtual nodes divide ownership into finer pieces. Several existing machines can donate ranges to a newcomer. A single very popular key can still dominate one piece.',
    dial(
      'Twelve equally busy virtual ranges sit on A and B. Give C enough ranges for an equal three-way split.',
      'Ranges on C',
      8,
      4,
      (n) => 'C owns ' + n + ' of 12 · ' + (12 - n) + ' remain on A and B',
      'C needs four ranges. If A and B start with six each, they can donate two apiece.',
    ),
  ],
  [
    'Put it together · A Live Migration',
    'A owns range|Copy to B|Writes continue',
    'B has a snapshot but misses writes accepted during the copy. What should happen before serving exclusively from B?',
    'A snapshot is a starting point. Feed later changes to B, stop the old owner accepting new writes and drain the final gap before switching.',
  ],
  // 6 · Fixed replica sets unless the exercise explicitly substitutes nodes.
  [
    'How Many Replies?',
    'Five copies|Write target 3|Two replies',
    'A coordinator acknowledges a write after three distinct replicas confirm storage. Two replies have arrived. What is missing?',
    'A write quorum W counts distinct participants. Two receipts from one replica still represent one copy.',
  ],
  [
    'Force an Overlap',
    'N = 5|W = 3|Choose R',
    'With five fixed replicas, what is the smallest read size R that intersects every completed three-copy write?',
    'Only two can miss the write. Choosing three forces at least one common replica. In general, require R + W greater than N.',
    dial(
      'Use N = 7 and W = 5. Choose the smallest read size with guaranteed overlap.',
      'Read size',
      7,
      3,
      (n) => 'Minimum shared replicas · ' + Math.max(0, n + 5 - 7),
      'Two readers could both miss the write. Three readers must share at least one replica with the writers.',
      1,
    ),
  ],
  [
    'Which Copy Wins?',
    'A replies v8|B replies v6|C replies v7',
    'Versions are totally ordered, all writes finished and each replica retains its newest value. Which reply should a latest-version read choose?',
    'An intersection provides a witness. The reader still needs a meaningful version order and a rule that keeps the newest observed value.',
  ],
  [
    'Split the Cluster',
    'A B C together|Link cut|D E together',
    'Reads and writes both require three responses from the same five machines. Which side can still complete either operation locally?',
    'The larger side can still gather three responses. The smaller side must wait or return an error under this policy.',
  ],
  [
    'CAP during a Partition',
    'West saves 1|No messages cross|East reads',
    'West has acknowledged a new value. East cannot learn it during an indefinite split. What must East give up to preserve linearizability?',
    'East cannot distinguish the runs. Returning the old value could violate real-time order. Refusing or waiting sacrifices availability for this request.',
  ],
  [
    'Sloppy Quorums',
    'Home A B C|Write to D E|Read A B',
    'Temporary substitutes store both writes. Why can a two-node read miss them despite 2 + 2 exceeding 3?',
    'Sloppy quorums can accept substitutes to keep writing. The fixed-universe overlap argument fails until the substitutes hand the value back.',
  ],
  [
    'Overlap Has Limits',
    'A has v2|B C have v1|Write unfinished',
    'R = W = 2. A read of A and B returns v2 from a partial write. A later read of B and C returns v1. What failed?',
    'A first read exposing v2 forces that write before it. A later read cannot then see v1. Overlap with completed writes alone cannot protect this history.',
  ],
  [
    'Put it together · Survive Two',
    'Five replicas|Two may fail|R equals W',
    'Choose a symmetric read and write size that forces intersection and still works with two unreachable machines.',
    'Three plus three exceeds five, and three replies remain possible. Four replies would force overlap but would block after two failures.',
    dial(
      'With nine fixed nodes and W = 6, maximize the failures a read can tolerate while still forcing overlap. Set R.',
      'Read size',
      9,
      4,
      (n) => 'Overlap ≥ ' + Math.max(0, n - 3) + ' · tolerates ' + (9 - n) + ' missing replies',
      'R = 4 leaves five possible failures on reads. W = 6 still tolerates only three on writes.',
      1,
    ),
  ],

  // 7 · Raft, fixed membership and crash failures
  [
    'A New Term',
    'Leader silent|Timer expires|Election starts',
    'A Raft follower in term 6 times out. In basic Raft, which term does it use when starting an election?',
    'A candidate increments its term, votes for itself and requests votes. An election timeout is suspicion, not proof of a crash.',
  ],
  [
    'One Vote per Term',
    'Term 8|A votes for B|C also asks',
    'C requests A’s vote for the same term. A persisted its earlier vote and restarted. Can A switch?',
    'Persisting term and vote before replying prevents a reboot from creating a second vote. Two candidates cannot both win a majority in one term.',
  ],
  [
    'Who Can Lead?',
    'Voter last (4,9)|X last (3,12)|Y last (5,6)',
    'Raft compares last log term first, then index. Which candidate passes this voter’s log freshness check?',
    'A higher last term wins even with a shorter log. Index breaks ties only when the last terms match.',
  ],
  [
    'A Split Vote',
    'Four voters|A gets two|B gets two',
    'Two candidates split the votes evenly. What can happen next?',
    'Neither has three votes. Randomized timeouts reduce the chance that the same candidates split the next vote again.',
    dial(
      'Seven servers have one vote each. Choose the minimum count needed to elect a leader, including its own vote.',
      'Votes',
      7,
      4,
      (n) => 7 - n + ' other votes · ' + (n > 7 - n ? 'majority' : 'no majority'),
      'Four votes exceed half and intersect every other majority of seven.',
      1,
    ),
  ],
  [
    'Matching a Log Prefix',
    'Leader prev (3,5)|Follower (2,5)|Append index 6',
    'The follower’s entry at index 5 has the wrong term. How should it handle this AppendEntries request?',
    'The leader must find a matching prefix before replacing a conflicting suffix. A follower rejects an inconsistent predecessor.',
  ],
  [
    'Commit the Current Term',
    'Leader term 5|Index 9 term 5|Three of five store it',
    'The leader counts three durable copies including itself. What may it do with index 9?',
    'A Raft leader can advance its commit index by counting a majority for a current-term entry. Earlier entries in that prefix commit with it.',
  ],
  [
    'An Older Entry',
    'Term 7 leader|Term 5 entry|Three copies',
    'A term-5 entry has reached a majority during term 7. Can the new leader commit it just by counting those replicas?',
    'A prior-term entry can still be overwritten in some election histories. Replicating and committing a current-term entry commits the prefix indirectly.',
  ],
  [
    'Put it together · The Isolated Leader',
    'A B isolated|C D E elect C|C commits blue',
    'Old leader A has an uncommitted red entry at the same index as blue. What survives after the partition heals?',
    'C’s majority protects blue. A steps down on learning the higher term. A conflicting uncommitted suffix can be replaced.',
  ],
  // 8 · Atomic commitment
  [
    'All or Nothing',
    'Debit A|Credit B|One transfer',
    'A transfer spans two banks. Which pair of durable final outcomes satisfies atomicity?',
    'Atomic commit ties the final decision of the participants together. It does not by itself guarantee that readers see a consistent snapshot mid-transfer.',
  ],
  [
    'The Prepare Promise',
    'Lock seat|Record intent|Vote yes',
    'In two-phase commit, what has a participant promised by voting yes?',
    'A durable prepared record allows recovery. The participant must retain the resources needed for either final decision.',
  ],
  [
    'One Veto',
    'Inventory yes|Payment no|Shipping yes',
    'Three participants vote. Which decision must a two-phase coordinator choose?',
    'Atomic commitment requires unanimity for commit. A no vote means at least one participant cannot carry out its side.',
  ],
  [
    'The Decision Record',
    'All yes|Record commit|Notify replicas',
    'Why persist the decision before sending the first commit message?',
    'A durable record keeps the recovering coordinator from changing its mind after another participant has acted.',
  ],
  [
    'A Coordinator Disappears',
    'A prepared|B prepared|Coordinator silent',
    'All reachable participants are prepared. None knows the result. May A abort just because its timer expired?',
    'Classic two-phase commit can block in the prepared state. A unilateral abort could conflict with a durable commit that has not arrived yet.',
  ],
  [
    'Recovery after Restart',
    'Commit recorded|Crash mid-send|Restart',
    'A coordinator recovers a durable commit with two missing acknowledgments. What should it do?',
    'Recovery completes delivery of the original decision. Participants remember the transaction ID so a repeated commit does not apply a transfer twice.',
  ],
  [
    'Undo with a Saga',
    'Book train|Book hotel|Tour fails',
    'The first two bookings already committed independently. In a saga, how can the workflow respond?',
    'Sagas coordinate local transactions with compensations. Observers may see intermediate steps, and some effects such as sent emails cannot be undone.',
  ],
  [
    'Put it together · The Last Seat',
    'Two customers|One seat|Two transactions',
    'Both purchases pass a separate “seat free” check. Which mechanism prevents a double booking even when both transactions could individually commit?',
    'A constraint or serializable claim can make only one purchase win. Atomic commit alone addresses each transaction’s outcome across resources.',
  ],

  // 9 · Streams
  [
    'At Most Once',
    'Receive #7|Acknowledge|Crash before work',
    'The broker removes acknowledged messages. What can happen to #7 under this policy?',
    'Acknowledging first avoids redelivery in this example but exposes a loss window. At-most-once permits zero executions.',
  ],
  [
    'At Least Once',
    'Ship order|ACK lost|Job reappears',
    'A worker finishes before acknowledging. What risk appears if the broker retries an unacknowledged job?',
    'With eventual recovery and retries, at-least-once delivery favors completing the work. A duplicate effect is possible unless the destination handles repeats.',
    dial(
      'One job succeeds on every attempt. Its first three acknowledgments are lost. How many executions occur before the fourth ACK arrives?',
      'Executions',
      4,
      4,
      (n) =>
        Math.min(n, 3) + ' lost ACKs · ' + (n >= 4 ? 'broker has confirmation' : 'broker still waiting'),
      'Three lost acknowledgments each trigger a retry. Four executions can correspond to one logical job.',
      1,
    ),
  ],
  [
    'One Effect per Event',
    'IDs 7, 8|Replay 7|New ID 9',
    'A consumer atomically records each event ID with its effect. How many effects survive the displayed deliveries?',
    'The second copy of 7 sees an existing record. This provides one effect at this transactional destination even with repeated delivery.',
  ],
  [
    'Order within a Partition',
    'P0 has A, B|P1 has X|One consumer',
    'The broker orders records within each partition. Which observation is impossible for a consumer reading both from the beginning in partition order?',
    'Partition offsets order A before B. There is no single broker order between A and X in this example.',
  ],
  [
    'Save the Next Offset',
    'Read 20–24|Finish 20–22|Crash',
    'The committed offset means “next to consume.” Which offset safely skips exactly the completed prefix?',
    'A cursor tracks a contiguous prefix. Fetching later records does not mean their effects are durable.',
    dial(
      'Records 10, 11, 12 and 14 finished. Record 13 is missing. Advance the next offset as far as possible without skipping work.',
      'Next offset',
      16,
      13,
      (n) =>
        n > 13
          ? 'Record 13 skipped'
          : n === 13
            ? 'Resume at the gap'
            : 13 - n + ' earlier records replayed',
      'Stop at 13. Record 14 can replay, so its effect needs duplicate protection.',
      10,
    ),
  ],
  [
    'The Restart Window',
    'Offset 30 saved|30 and 31 applied|Restart at 30',
    'The consumer restarts before saving its next offset. Which records will it see again?',
    'A sink and cursor updated separately can diverge at a crash. Either commit them together or make replay safe.',
  ],
  [
    'Slow Consumers',
    'In 90/s|Out 70/s|Start empty',
    'At steady rates, how much backlog accumulates in five seconds?',
    'Arrivals exceed service by 20 records per second. Backpressure asks upstream to slow down before buffers overflow.',
    dial(
      'A downstream stage drains 65 records/s. Set the highest input rate that does not grow its queue.',
      'Input per second',
      100,
      65,
      (n) => Math.max(0, (n - 65) * 10) + ' records queued after 10 s from empty',
      'At 65 the rates match. Real workloads need spare capacity to drain bursts.',
    ),
  ],
  [
    'Put it together · Replay the Batch',
    'Next offset 8|8 and 9 recorded|10 unfinished',
    'A worker restarts with a durable deduplication table. What should happen when offsets 8 through 10 replay?',
    'The consumer must revisit the batch but can skip effects already recorded. It should advance only after the missing effect is safe.',
    dial(
      'Offset 10 now succeeds, 11 fails, and 12 succeeds. Choose the largest safe next offset after the replay.',
      'Next offset',
      13,
      11,
      (n) =>
        n > 11
          ? 'Missing effect 11 skipped'
          : n === 11
            ? 'Resume at failed event'
            : 11 - n + ' completed prefix records repeated',
      'A contiguous completed prefix now ends at 10. The replay of 12 will use its stored ID.',
      8,
    ),
  ],
  // 10 · Mergeable data
  [
    'The Lost Update',
    'Both read 5|A writes 6|B writes 6',
    'Two users increment by reading and replacing a shared value. What survives if both read 5 before either writes?',
    'Both write the same replacement. One increment disappears. An atomic increment or conditional write with a retry can prevent this.',
  ],
  [
    'Check the Version',
    'Read v5|Peer writes v6|Try replace v5',
    'The store accepts a change only if the expected version equals the current one. What happens to the stale edit?',
    'Compare-and-set turns a silent lost update into a visible conflict. Retrying the same stale token will keep failing.',
  ],
  [
    'Version Vectors in Conflict',
    'Base [2,2]|A saves [3,2]|B saves [2,3]',
    'What should a store that preserves concurrent versions do when these two edits meet?',
    'Neither version dominates the other. The store can return siblings for application-specific resolution instead of silently choosing one.',
  ],
  [
    'Last Writer Wins',
    'A timestamp 12|B timestamp 9|B edited later',
    'The store chooses the largest wall timestamp. Which value survives after merging?',
    'Last-writer-wins can converge deterministically with a tie-breaker. Clock skew may still discard the later real-world edit.',
    dial(
      'A’s timestamp is 15. B’s clock reads 11. Ties favor A. Add the smallest whole correction that makes B win.',
      'Correction',
      9,
      5,
      (n) => 'A = 15 · B = ' + (11 + n) + ' · winner ' + (11 + n > 15 ? 'B' : 'A'),
      'A tie at 15 still picks A. A five-tick shift changes the winner without changing either edit.',
    ),
  ],
  [
    'A Grow-Only Set',
    'A has red, blue|B has blue, gold|Merge by union',
    'How many colors does the merged set contain?',
    'Set union is associative, commutative and idempotent. Delivery order and duplicate state messages do not change the final union.',
  ],
  [
    'A Counter That Merges',
    'A sees [4,1]|B sees [2,3]|Merge maxima',
    'Each replica only increments its own slot. What total do the merged slots represent?',
    'Componentwise maximum gives [4,3]. Summing replica totals instead would count shared history twice. Repeating the same merge changes nothing.',
    dial(
      'Merge [6,2] with [3,5]. Set the displayed total to match the merged counter.',
      'Displayed count',
      16,
      11,
      (n) => 'Merged slots [6,5] · displayed ' + n,
      'The latest contribution of each writer is 6 and 5. The total is 11.',
    ),
  ],
  [
    'Observed Removes',
    'Add tag a|Remove sees a|Concurrent add b',
    'An observed-remove set marks only the add tags the remover saw. Both adds refer to the same item. Is the item present after merging?',
    'A concurrent add carries a distinct tag. Removing a deletes the observed instance while b keeps the item present.',
  ],
  [
    'Put it together · Last Item in Stock',
    'One item|A sells offline|B sells offline',
    'Both sides can merge their sales counts correctly. What invariant can still fail?',
    'Convergence alone does not enforce a stock limit. Coordinate the final sale or preallocate disjoint rights to sell while disconnected.',
    dial(
      'There are 12 tickets. West holds 5 exclusive sale rights and Central holds 3. Give East as many rights as possible without overselling.',
      'East rights',
      10,
      4,
      (n) => 'Allocated ' + (8 + n) + ' of 12 · ' + (8 + n > 12 ? 'oversold' : 'within stock'),
      'Only four rights remain. Disjoint rights preserve the bound but a region can run out while another still has stock.',
    ),
  ],

  // 11 · Operating a service
  [
    'The Long Tail',
    '99 calls 20 ms|1 call 2 s|100 requests',
    'Which statistic exposes the single slowest call in this sample?',
    'Nearest-rank p99 uses position 99 here, so it is still 20 ms. Percentiles describe parts of the distribution and can hide rarer events.',
    dial(
      'Among 100 calls, 95 take 20 ms, four take 200 ms and one takes 2 s. Find the lowest whole percentile showing 200 ms.',
      'Percentile',
      100,
      96,
      (n) => 'Nearest-rank value · ' + (n <= 95 ? 20 : n < 100 ? 200 : 2000) + ' ms',
      'Ranks 96 to 99 are the four 200 ms calls. The maximum sits at rank 100.',
      90,
    ),
  ],
  [
    'Fan-Out Latency',
    'Search 25 ms|Prices 90 ms|Stock 55 ms',
    'All three branches start together and all are required. Ignore overhead. When can the response leave?',
    'A fan-out request waits for its slowest required branch. More branches increase exposure to a long tail.',
    dial(
      'Each independent branch has a 1% chance of being slow. Find the smallest number of branches whose chance of at least one slow call exceeds 5%.',
      'Branches',
      10,
      6,
      (n) => ((1 - 0.99 ** n) * 100).toFixed(2) + '% chance of a slow response',
      'All n are fast with probability 0.99 raised to n. Subtracting from one gives 4.90% at five and 5.85% at six.',
      1,
    ),
  ],
  [
    'Queue at Capacity',
    'Queue 120|In 40/s|Out 60/s',
    'A worker keeps processing while new jobs arrive. How long before the queue is empty?',
    'The worker completes 20 extra jobs per second. Dividing the backlog by that spare capacity gives six seconds.',
    dial(
      'A queue starts at 150. Arrivals continue at 35/s. Choose the minimum processing rate to drain it within 5 seconds.',
      'Jobs per second',
      90,
      65,
      (n) => Math.max(0, 150 + 5 * (35 - n)) + ' jobs left after 5 s',
      'You need 30 extra jobs per second above the incoming 35. Exact balance at 35 would never clear the backlog.',
      30,
    ),
  ],
  [
    'Retries Multiply',
    'Gateway 3 tries|Service 3 tries|DB 3 tries',
    'Every layer makes three total attempts for each failed incoming call. If all attempts fail, how many database attempts can one client request cause?',
    'Nested retry policies multiply. One retry owner and a shared deadline can bound the work created by one failure.',
    dial(
      'The gateway and service each allow two attempts. Set the largest database attempt limit that keeps total database calls at or below 12.',
      'Database attempts',
      6,
      3,
      (n) => 4 * n + ' possible database calls',
      'Two times two times three is twelve. A fourth attempt would allow sixteen.',
      1,
    ),
  ],
  [
    'Spread the Retry Wave',
    '60 clients|One time slot|Capacity 15',
    'Sixty clients retry in the same slot. How many exceed its capacity?',
    'Random jitter reduces synchronization, but cannot guarantee a perfect split. Explicit scheduling can enforce a peak limit.',
    dial(
      'Distribute 60 retries as evenly as possible. Find the fewest slots that keep each peak at or below 15.',
      'Time slots',
      9,
      4,
      (n) => Math.ceil(60 / n) + ' requests in the busiest slot',
      'Four equal groups fit exactly. Independent random choices might still collide, so this bound assumes scheduling.',
      1,
    ),
  ],
  [
    'Protect the Core',
    'Capacity 100|Core load 85|Optional 40',
    'Core work has priority. How many optional requests can run this second without exceeding capacity?',
    'Load shedding rejects or defers lower-priority requests. It can keep a service responsive when accepting everything would cause queues and timeouts.',
    dial(
      'Capacity falls to 90. Preserve 70 core requests. Shed the fewest of 50 optional requests to fit.',
      'Requests shed',
      50,
      30,
      (n) => 120 - n + ' admitted · capacity 90',
      'There is room for 20 optional requests. Deferring 30 leaves exactly 90 admitted.',
    ),
  ],
  [
    'Trace the Bottleneck',
    'Root 210 ms|Cache 10 ms|DB 180 ms',
    'The two child spans run sequentially without overlap. Which span is the largest measured contributor?',
    'The database accounts for 180 ms. Another 20 ms remains outside the child spans. A long database span points to a place to investigate, not a proven root cause.',
  ],
  [
    'Put it together · Recovery Spiral',
    'Errors climb|Retries triple|Queue grows',
    'A slow dependency triggers synchronized retries and rising queue time. What should you try first to reduce offered load?',
    'Timeouts trigger more attempts, adding delay and still more timeouts. Limit new work, then verify queue drain before restoring traffic.',
  ],
  // 12 · One ticket service, from checkout to failover and recovery
  [
    'Design · Define the Promise',
    'Pick seat K9|Purchase confirmed|Open My Tickets',
    'Your ticket service may serve slightly old public listings. What must it preserve for the buyer immediately after a confirmed purchase?',
    'The buyer needs the confirmed ticket to remain visible. A per-order version floor can enforce this without making every public listing linearizable.',
  ],
  [
    'Design · Own the Seat',
    'Show 52|Seat K9|Two buyers',
    'All claims for one seat must reach a common authority. Which shard key naturally co-locates them while distributing a large show?',
    'Hash the show and seat together so retries and rivals reach the same shard. Inside that shard a conditional claim still has to decide the winner.',
  ],
  [
    'Design · The Missing Receipt',
    'Request Q81|K9 committed|Reply dropped',
    'The purchase and receipt for Q81 committed together. The buyer sees a timeout. What should the browser do?',
    'A retry carrying Q81 can retrieve the stored result. A new ID might be treated as a rival purchase and leave the buyer unsure what happened.',
  ],
  [
    'Design · Cross a Region',
    'Save v41|Move east|Local copy v39',
    'The device carries floor 41. Local reads are cheap but stale. Which plan meets the guarantee while avoiding unnecessary leader traffic?',
    'A fixed ordered log lets followers prove their applied progress. Route by freshness first, then latency.',
    route(
      'Keep the buyer’s reads monotonic. After each read the session remembers the highest version seen.',
      [s(41, 43, 39, 42, 95, 8, 24), s(42, 43, 41, 42, 31, 9, 55), s(43, 44, 43, 42, 46, 12, 6)],
      'C returns v42, A raises the floor to 43, then B can satisfy it locally. A lower latency by itself cannot justify going backward.',
    ),
  ],
  [
    'Design · Split the Shard',
    'Five voters|West has two|East has three',
    'Both regions receive requests for the last seat during a split. Which side can elect a leader and commit a new claim under majority consensus?',
    'Only East has a majority. West can display explicitly stale public information, but must not confirm a new seat claim on its own.',
  ],
  [
    'Design · Publish the Sale',
    'Order commits|Process crashes|Email missing',
    'How can you prevent a crash between storing the sale and publishing a notification from losing the event?',
    'A transactional outbox stores the event with the sale. A relay can publish it after restart. A crash after publish can still cause redelivery.',
  ],
  [
    'Design · Rejoin Safely',
    'Old leader returns|New term 12|Old tail conflicts',
    'The former leader in term 11 sees a valid heartbeat from term 12. What must happen before it can serve the new buyer’s v48 read?',
    'The old leader yields to the newer term. It reconciles its log and applies committed entries before serving a read with a version floor.',
    route(
      'Read at floor 48 while the old leader A recovers. Continue carrying your highest observation across the next two reads.',
      [s(48, 45, 48, 47, 5, 34, 12), s(48, 48, 49, 48, 5, 34, 12), s(48, 48, 49, 48, 0, 34, 12)],
      'First only B has applied v48. A then catches up and wins on delay. When A drops out, C is the quickest qualifying replica.',
    ),
  ],
  [
    'Put it together · Opening Night',
    'Q81 confirmed|Link fails|Receipt requested',
    'The only reachable copy is older than the buyer’s confirmed version. The deadline expires. What should My Tickets say?',
    'An honest failure preserves the session guarantee. Keep the receipt ID and version floor. A retry can recover the purchase without risking a second claim.',
    route(
      'Run opening night. Start at v50, keep every observation, then confirm a seat transfer at v53 after read two. Route four reads as fast as the promise allows.',
      [
        s(50, 51, 49, 51, 60, 5, 20),
        s(51, 52, 52, 51, 40, 12, 8),
        s(53, 53, 52, 51, 0, 12, 8),
        s(53, 54, 52, 53, 80, 6, 22),
      ],
      'C returns v51 twice. The transfer raises the floor to v53. With A cut off, neither follower is safe, so wait or report unavailable. C then catches up. You preserved one sale and an honest view of it under failure.',
    ),
  ],
]
// Two units came later. Their lessons have IDs of their own, and they stand in front of the unit about
// operating a service.
const later: [title: string, brief: string][][] = [
  [
    ['A Rumor Gets Around', 'Nobody sends a message to everyone, and still everyone hears it.'],
    ['Are You Still There?', 'A thousand servers watch each other without shouting all day.'],
    ['Not Dead, Just Slow', 'Don’t ask whether it’s dead. Ask how surprised you should be.'],
    [
      'Find the One That Differs',
      'A million rows, two copies, and one difference. Twenty questions find it.',
    ],
    [
      'Ask the Neighbor’s Neighbor',
      'Nobody has the whole phone book, and still every call gets through.',
    ],
    [
      'A Photo While Everyone Moves',
      'Take a picture of a system that never holds still, without losing a coin.',
    ],
    ['Count Without a Center', 'How many are we? Everybody shares half, and soon everybody knows.'],
    [
      'Put it together · Sensors in a Forest',
      'A thousand small devices, no server, and one question: is it burning?',
    ],
  ],
  [
    ['Two Generals', 'However many messages they send, one of them can’t be sure.'],
    [
      'No Clock, No Promise',
      'A proof that agreement can take forever, and how everyone gets around it.',
    ],
    ['Promise First, Then Propose', 'The smallest agreement there is: one value, picked for good.'],
    ['One of Us Is Lying', 'With three, you can’t tell who. With four, you can.'],
    [
      'Three Rounds Against a Traitor',
      'Enough honest answers in every round, and the liar runs out of room.',
    ],
    [
      'A Chain That’s Hard to Rewrite',
      'Every block holds the name of the one before, and a lot of work.',
    ],
    [
      'Put it together · Four Banks, One Ledger',
      'They share a book, and none of them trusts the other three.',
    ],
  ],
]
// Existing progress files use IDs 1–88. Published IDs are stable across both courses.
export const systemsOffset = 88
const laterFirst = 1999
export type SystemsLesson = Lesson & { drill?: Drill; step: number; last: boolean }
const early: SystemsLesson[] = scenes.map(([title, display, prompt, why, drill], i) => {
  const unit = Math.floor(i / 8)
  return {
    id: systemsOffset + i + 1,
    unit: unit < 10 ? unit : unit + later.length,
    step: i % 8,
    last: i % 8 === 7,
    minutes: i % 8 === 7 ? 12 : 10,
    title,
    display,
    prompt,
    why,
    drill,
    task: drill && [drill.goal, 'systems', drill.answer, drill.why],
  }
})
export const systemsLessons: SystemsLesson[] = [
  ...early.filter((l) => l.unit < 10),
  ...later.flatMap((lessons, u) =>
    lessons.map(([title, brief], step) => ({
      id: laterFirst + u * 8 + step,
      unit: 10 + u,
      step,
      last: step === lessons.length - 1,
      minutes: step === lessons.length - 1 ? 13 : 11,
      title,
      display: '',
      prompt: brief,
      why: brief,
      drill: undefined,
      task: undefined,
    })),
  ),
  ...early.filter((l) => l.unit >= 10),
]
