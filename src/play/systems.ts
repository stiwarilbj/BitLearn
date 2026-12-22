import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const systems: Record<number, Play> = {
  // Partial Failure
  89: primer(
    'When a reply doesn’t come, you know only one thing: it didn’t come. The request may have been lost, or it may have worked perfectly.',
    sort(
      'You sent “add $5” and got no reply. Which of these could be true?',
      'Possible|Ruled out',
      'The bank never got the request>0|The bank added $5 and its reply was lost>0|The bank is still working on it>0|You received a receipt>1',
      'Which of these would look different from where you sit?',
      'Three different histories, one identical silence. A timeout tells you to stop waiting. It doesn’t tell you what happened.',
    ),
    true,
  ),
  91: primer(
    'A timeout has to cover the whole round trip: there, the work itself, and back again.',
    build(
      'Which parts does the caller’s timer have to cover?',
      'Request travels:12|Server works:30|Reply travels back:18|Reading the reply:5',
      60,
      ' ms',
      'The timer starts when the request is sent and stops when the reply arrives.',
      'The network counts twice. Set the timer to 30 ms, the time of the actual work, and every healthy call would look like a failure.',
    ),
  ),
  92: primer(
    'A retry is a new execution. If the first one worked and only the reply was lost, the work gets done twice.',
    spot(
      'A counter starts at 7. Here is the server’s log. Tap the line where the harm is done.',
      'receive add 1, counter = 8|send reply (lost)|client times out|receive add 1, counter = 9|send reply (delivered)',
      '3',
      1,
      'Which line changes something it shouldn’t have?',
      'The first add was fine, and the lost reply harmed nobody. The second execution is the one that turned one wish into two effects.',
    ),
  ),
  93: primer(
    'An operation is idempotent if doing it twice leaves things just as doing it once would.',
    sort(
      'Your finger slips and each of these happens twice. Which ones don’t mind?',
      'Safe to repeat|Not safe',
      'Set the thermostat to 20°>0|Delete photo #81>0|Press the floor 5 button in an elevator>0|Turn the thermostat up by 1°>1|Flip the light switch>1',
      'Compare the state after one time with the state after two.',
      '“Set to” and “delete this one” describe the end state. “Up by” and “flip” describe a change, and changes add up.',
    ),
  ),
  95: primer(
    'A stable ID lets a server recognize a request it has seen before, no matter how often it arrives.',
    match(
      'A shop remembers receipts by request ID. What does each arrival get?',
      'First time it sees #42=A new order|#42 again, after a timeout=The saved receipt|#43 from the same customer=Another new order',
      'The shop doesn’t ask who is calling. It asks whether it knows the ID.',
      'Same ID, same purchase. A different ID means a different wish, even if the customer and the shoes are the same.',
    ),
  ),
  // Time and Causality
  97: primer(
    'Clocks on different machines drift apart. A message, however, can never arrive before it was sent.',
    spot(
      'Logs collected from two machines. Tap the line whose time can’t be right in relation to the others.',
      'A 12:00:05  sends “lunch?”|B 12:00:03  receives “lunch?”|B 12:00:04  replies “yes”|A 12:00:09  receives “yes”',
      '1',
      1,
      'Can you receive something before it was sent?',
      'B’s clock runs behind. The times on the lines are opinions, and the arrow from sending to receiving is a fact.',
    ),
  ),
  98: primer(
    'Follow the arrows. If one event could have influenced another, it comes first, whatever the clocks say.',
    rank(
      'A posts a photo. B sees it and comments. C sees the comment and laughs. Put the events in the order that must hold.',
      'A sends the photo|B receives the photo|B sends the comment|C receives the comment',
      ['First', 'Last'],
      'Each step needs the one before it.',
      'You never needed a clock. Within one machine, order is known, and each message links two machines together.',
    ),
  ),
  99: primer(
    'Two events are concurrent if neither could have known about the other.',
    sort(
      'Which pairs of events are concurrent?',
      'Concurrent|One came first',
      'Two people edit a page while both are offline>0|Two shops sell a pen at noon, 100 km apart>0|You send a letter, and your friend reads it>1|You save a file, then open it again>1',
      'Is there a chain of messages or steps from one to the other?',
      'Concurrent doesn’t have to mean simultaneous. The offline edits could be hours apart. They just couldn’t influence each other.',
    ),
  ),
  100: primer(
    'A Lamport clock is a counter, not a watch. When a message arrives, you jump past both your own number and the one on the message.',
    fill(
      'Your counter shows 4 and a message arrives stamped 9. Then you do one more thing.',
      'Receiving: max(4, 9) + 1 = [10]. The next event gets [11].',
      '5|13|9',
      'Take the larger number first.',
      'The jump guarantees that a receive always has a higher number than its send. Numbers may be skipped, and that’s fine.',
    ),
  ),
  // Replication and Stale Reads
  105: primer(
    'Copying takes time. Right after a write, some copies are already new and others are still old.',
    sort(
      'The leader confirms v8 and only then starts copying. A reader arrives immediately. Where would it find v8?',
      'Has v8|Still has v7',
      'The leader>0|A follower next door>1|A follower across the ocean>1',
      'Has the copying even started?',
      'Only the leader has it. The write succeeded, and two out of three copies don’t know about it yet.',
    ),
  ),
  106: primer(
    'A replica may have received an update without having applied it. Readers see only what has been applied.',
    match(
      'An update v5 is on its way through a replica. What does a local read return at each stage?',
      'Still on the network=v4, and v5 is unknown here|In the inbox, not applied=v4, though v5 is on disk|Applied=v5',
      'Reading looks at the applied state, not at the inbox.',
      'The middle stage is the surprising one. The new value is safely stored and still invisible.',
    ),
  ),
  107: primer(
    'The nearest copy answers fastest. That tells you nothing about how fresh its answer is.',
    rank(
      'Four replicas answer a read. Rank the answers from freshest to stalest.',
      'v12 after 90 ms|v11 after 40 ms|v10 after 8 ms|v7 after 15 ms',
      ['Freshest', 'Stalest'],
      'Ignore the times.',
      'The slowest answer is the freshest here. A router that always takes the first reply would hand out v10.',
    ),
  ),
  109: primer(
    'You can keep a promise of freshness with a single number: the lowest version you are willing to accept.',
    spot(
      'Your session must never see anything older than v12. Tap every replica that may answer.',
      'Oslo: v11|Rome: v12|Lima: v15|Cairo: v9|Seoul: v13|Quito: v10',
      '124',
      3,
      'v12 is the minimum, not the only option.',
      'Newer versions include everything that came before. You can choose the closest of the three and leave the rest alone.',
    ),
  ),
  110: primer(
    'Seeing a new comment and then watching it vanish is confusing. Monotonic reads promise that time never runs backward for you.',
    spot(
      'These are the versions that one reader saw, in order. Tap the read that breaks the promise.',
      'v4|v4|v6|v9|v7|v10',
      '4',
      6,
      'Repeating a version is fine. Going down is not.',
      'After v9, a reader must not be shown v7. Remembering the highest version seen so far is enough to prevent it.',
    ),
  ),
  // Consistency Models
  113: primer(
    'An operation isn’t a dot in time. It has a beginning and an end, and two of them can overlap.',
    sort(
      'A write runs from second 2 to second 6. Which reads overlap with it?',
      'Overlaps|Doesn’t',
      'Read from 4 to 7>0|Read from 1 to 3>0|Read from 3 to 5>0|Read from 7 to 9>1',
      'Is there any moment at which both are running?',
      'Only the last one starts after the write is done. The others share some time with it, which leaves room for either order.',
    ),
  ),
  115: primer(
    'If a read overlaps a write, both answers can be right. If it starts after the write is finished, only one can.',
    match(
      'A register goes from 0 to 1 in a linearizable system. Match each read with what it may return.',
      'Finishes before the write starts=Only 0|Overlaps the write=0 or 1|Starts after the write ends=Only 1',
      'Imagine that each operation happens at one instant, somewhere inside its own time span.',
      'The freedom exists only during the overlap. Outside it, the system has to agree with the clock on the wall.',
    ),
  ),
  116: primer(
    'Sequential consistency respects each person’s own order. It makes no promise about how different people’s actions interleave.',
    sort(
      'Ann writes x = 1, then x = 2. Bob reads twice. Which results could a sequentially consistent system give Bob?',
      'Allowed|Not allowed',
      '1, then 2>0|2, then 2>0|0, then 0>0|2, then 1>1',
      'Bob must see Ann’s writes in Ann’s order, but he can be late.',
      'Bob may lag behind as far as he likes, even after Ann is done. What he can’t do is see her writes in reverse.',
    ),
  ),
  118: primer(
    'Eventual consistency promises that the copies will agree one day, provided that the updates stop and get through.',
    sort(
      'A system is eventually consistent, and that is all you know. What can you count on?',
      'Promised|Not promised',
      'Copies agree once updates stop and arrive>0|You always see the latest value>1|Copies agree within one second>1|You see your own write right away>1',
      'The word “eventually” is doing a lot of work here.',
      'There is no deadline in the definition. Any of the others may be offered on top, but someone has to say so.',
    ),
  ),
  119: primer(
    'You can put a limit on staleness: a copy may be old, but not older than this.',
    place(
      'It is 12:00:09 and a snapshot was taken at 12:00:05. The limit is 5 seconds. For how many more seconds may it be served?',
      [0, 10, 1],
      ' seconds',
      'How old is it now?',
      'It is 4 seconds old, so there is 1 second left. After that, it needs a newer snapshot or has to refuse.',
    ),
  ),
  // Partitioning Data
  121: primer(
    'Range partitioning works like the volumes of an encyclopedia. Each server holds one stretch of the alphabet.',
    match(
      'Server A has keys 0 to 29, B has 30 to 69, and C has 70 to 99. Who holds each key?',
      'Key 29=A|Key 30=B|Key 70=C',
      'Look closely at the borders.',
      'Every key has exactly one home, and neighbors live together. That makes “all keys from 40 to 50” a visit to a single server.',
    ),
  ),
  122: primer(
    'Hashing spreads keys around by taking a remainder. It is a fair way to share, and it has no respect for neighbors.',
    sort(
      'Bucket = key mod 4. Sort these keys into their buckets.',
      'Bucket 0|Bucket 1|Bucket 3',
      '8>0|12>0|9>1|13>1|27>2|11>2',
      'Divide by 4 and keep what is left over.',
      'Look at 8, 9, 11, 12 and 13: close together as numbers and scattered over three buckets. Reading a range would mean asking everyone.',
    ),
  ),
  124: primer(
    'A good shard key does two things. It spreads the load, and it keeps things together that are asked for together.',
    sort(
      'A shop mostly shows customers their own orders. How well would each shard key work?',
      'Good fit|One shard gets everything|Each request asks every shard',
      'Customer ID>0|Shop ID, with only one shop>1|Today’s date>1|Random number per order>2',
      'For each key, ask where today’s new orders go and where one customer’s orders are.',
      'With the date as the key, today’s shard does all the work while the others rest. With random numbers, one customer’s orders are scattered everywhere.',
    ),
  ),
  125: primer(
    'When one shard is too full, move the border. Every key that moves helps twice: one fewer here and one more there.',
    place(
      'Shard A has 80 keys and shard B has 20. How many should move so that they are even?',
      [0, 80, 30],
      ' keys',
      'What is half of the total?',
      'Each needs 50, so 30 keys move. The gap was 60, and every key that moves closes it by two.',
    ),
  ),
  126: primer(
    'Put servers and keys on a clock face. Each key belongs to the next server clockwise.',
    match(
      'Servers sit at 10, 40 and 75 on a ring that runs from 0 to 99. Who owns each key?',
      'Key 20=The server at 40|Key 60=The server at 75|Key 92=The server at 10',
      'After 99 comes 0 again.',
      'Key 92 finds nobody up to 99, so it wraps around to 10. If a server leaves, only its own stretch has to find a new owner.',
    ),
  ),
  // Quorums and Partitions
  130: primer(
    'If enough servers store a write and enough servers answer a read, at least one must have done both.',
    place(
      'There are 5 servers and every write reaches 3. What is the smallest number of servers to read from, to be sure of meeting the write?',
      [1, 5, 3],
      ' servers',
      'How many servers could have missed the write?',
      'Two may have missed it, so asking three guarantees at least one that knows. The rule is that reads plus writes must exceed the total.',
    ),
  ),
  131: primer(
    'A read quorum guarantees that somebody knows the latest value. You still have to spot which reply it is.',
    spot(
      'Three replicas reply to a read. Tap the reply to use.',
      'v6 “tea”, arrived first|v8 “juice”, arrived last|v7 “water”, from the nearest server',
      '1',
      1,
      'Which reply contains the most recent write?',
      'The version decides. Being first, being near or being in the majority says nothing about being current.',
    ),
  ),
  132: primer(
    'If the network splits a cluster in two, at most one side can still have a majority.',
    sort(
      'Five servers need three votes for every operation. Which groups can carry on?',
      'Can work|Has to wait',
      'A, B and C>0|All but one>0|D and E>1|B alone>1',
      'Count to three.',
      'Two majorities of the same five would have to share a member. So it can never happen that both sides carry on.',
    ),
  ),
  133: primer(
    'When the network is cut, a server that can’t reach the others has a hard choice: answer and perhaps be wrong, or stay silent.',
    match(
      'East is cut off and might have missed a new value. Match each reaction with what it gives up.',
      'Answers with its old value=Gives up being surely up to date|Returns an error=Gives up being available|Waits for the link to come back=Gives up answering in time',
      'What does the user get in each case?',
      'CAP is about this moment and not about ordinary days. While the network works, you can have both.',
    ),
  ),
  136: primer(
    'Bigger quorums overlap more, but they also need more servers to be alive.',
    fill(
      'Five servers. Reads and writes need the same number of replies, must overlap, and should survive two failures.',
      'To overlap, twice the size must be more than [5]. With two servers down, only [3] can reply. So the size is [3].',
      '2|4|6',
      'Two times two is four. Is that enough?',
      'Three is the only size that does both. Two might miss each other, and four stops working as soon as two servers are down.',
    ),
  ),
  // Consensus with Raft
  137: primer(
    'Raft divides time into terms, like terms of office. Every new election starts a new one.',
    rank(
      'A follower in term 6 stops hearing from its leader. Put its next steps in order.',
      'Its election timer runs out|It moves to term 7|It votes for itself|It asks the others for votes',
      ['First', 'Last'],
      'You can’t campaign before the term has begun.',
      'Note that the old leader may be perfectly healthy. A quiet network is enough to start an election.',
    ),
  ),
  138: primer(
    'One server, one vote, one term. The vote is written to disk, so that not even a restart can undo it.',
    sort(
      'Server A voted for B in term 4 and then restarted. How should it answer these requests?',
      'Yes|No',
      'B asks again in term 4>0|C asks in term 4>1|D asks in term 3>1|C asks in term 5, log up to date>0',
      'A has one vote per term, and it must remember where it went.',
      'Repeating the same vote is harmless. Changing it could produce two leaders in one term, and that must never happen.',
    ),
  ),
  139: primer(
    'A leader must not be missing committed entries. So voters compare logs: first the term of the last entry, then the length.',
    rank(
      'Rank these logs as a Raft voter would, most up to date first.',
      'Last term 5, 3 entries|Last term 4, 9 entries|Last term 4, 7 entries|Last term 2, 20 entries',
      ['Most up to date', 'Least'],
      'Length only breaks ties.',
      'The longest log comes last. Twenty entries from an old term may be leftovers that nobody else ever accepted.',
    ),
  ),
  142: primer(
    'An entry is committed once a majority has stored it. From then on, it can’t be lost.',
    place(
      'A leader has an entry from its own term. In a cluster of 7, how many servers must have stored it, the leader included?',
      [1, 7, 4],
      ' servers',
      'More than half.',
      'Four of seven. The three slowest servers don’t hold anything up, and that is the charm of majorities.',
    ),
  ),
  144: primer(
    'A leader that was cut off can keep writing to its own log. Those entries mean nothing until a majority has them.',
    sort(
      'Five servers split into two and three, and later meet again. What happens to each entry?',
      'Survives|Is thrown away',
      'Committed before the split>0|Stored by the group of three>0|Stored only by the group of two>1',
      'Which side was able to gather a majority?',
      'The smaller side could never commit anything. When it sees the higher term, it gives up its extra entries and copies the others.',
    ),
  ),
  // Distributed Transactions
  145: primer(
    'A transfer has two halves. Atomic means that either both of them happen or neither does.',
    spot(
      '$50 moves from Ann to Ben. Both start with $100. Tap every final state that an atomic transfer allows.',
      'Ann 50, Ben 150|Ann 50, Ben 100|Ann 100, Ben 150|Ann 100, Ben 100',
      '03',
      2,
      'Add up the money in each state.',
      'One is the finished transfer, the other is as if nothing had happened. In the other two, money has vanished or appeared out of nowhere.',
    ),
  ),
  146: primer(
    'In two-phase commit, voting yes is a serious promise: whatever happens to me now, I can still do this.',
    rank(
      'Put a successful two-phase commit in order.',
      'The coordinator asks everyone to prepare|Everyone saves what they need and votes yes|The coordinator writes “commit” to disk|Everyone applies the change',
      ['First', 'Last'],
      'Nobody should apply anything before the decision is safe.',
      'The write in the third step is the turning point. Before it, the transaction can still be called off. After it, it can’t.',
    ),
  ),
  147: primer(
    'A distributed transaction needs everyone on board. This isn’t an election, and a majority doesn’t help.',
    match(
      'Three participants vote. Match the votes with the decision.',
      'Yes, yes, yes=Commit|Yes, yes, no=Abort, because one can’t do it|Yes, yes, silence=Abort, once the wait gets too long',
      'What would happen if you committed anyway?',
      'If one bank can’t take part, the transfer can’t happen, however keen the others are. That’s the difference from a quorum.',
    ),
  ),
  151: primer(
    'A saga replaces one big transaction with several small ones. If a later one fails, you undo the earlier ones with new actions.',
    match(
      'A trip falls through at the last step. Match each finished step with its compensation.',
      'Flight booked=Cancel the flight|Card charged=Send a refund|Confirmation email sent=Send an apology',
      'Which action comes closest to undoing each one?',
      'The email shows the limit. You can’t unsend it, and somebody may already have read it. Compensation repairs, it doesn’t erase.',
    ),
  ),
  // Messaging and Streams
  153: primer(
    'A worker can say “done” before or after it does the work. The difference shows only when it crashes in between.',
    match(
      'The worker crashes halfway. Match each habit with what happens to the message.',
      'Says “done” first, then works=The work may never happen|Works first, then says “done”=The work may happen twice|Saves the work and “done” in one step=The work is saved once',
      'Would the broker send the message again?',
      'At most once, at least once, and effectively once. The third needs a store that can record both things together.',
    ),
  ),
  155: primer(
    'If messages may arrive twice, keep a list of the ones you’ve handled and skip the repeats.',
    spot(
      'These event IDs arrive in order. Tap every delivery that should be skipped.',
      '4|7|7|9|4|2|9|3',
      '246',
      4,
      'Has the ID appeared earlier in the list?',
      'Eight deliveries, five effects. The list of handled IDs has to be saved together with the effect, or a crash can separate them.',
    ),
  ),
  156: primer(
    'A stream keeps its order inside each partition. Between partitions, anything goes.',
    sort(
      'Partition 1 holds A, B, C. Partition 2 holds X, Y. Which orders could a reader of both see?',
      'Possible|Impossible',
      'A X B Y C>0|X Y A B C>0|A B C X Y>0|A C B X Y>1|Y A X B C>1',
      'Check that A, B, C stay in order, and that X comes before Y.',
      'If two events must stay in order, put them in the same partition. Usually that means giving them the same key.',
    ),
  ),
  159: primer(
    'If work arrives faster than it gets done, the difference piles up, every single second.',
    sketch(
      '100 records arrive per second and 80 get processed. Sketch the backlog over ten seconds.',
      '0|2|4|6|8|10',
      '024579',
      ['Seconds', 'Backlog'],
      'It grows by the same amount each second.',
      'Twenty more every second, 200 after ten. A bigger queue only changes how long it takes to overflow.',
      1,
    ),
  ),
  160: primer(
    'After a crash, a worker goes back to its last saved position. Some of what it rereads is already done.',
    sort(
      'The saved position is 8. Before the crash, the worker had finished 8 and 9. What happens to each record now?',
      'Not read again|Read and skipped|Read and applied',
      'Record 7>0|Record 8>1|Record 9>1|Record 10>2',
      'Rereading starts at 8.',
      'Going back a little and skipping duplicates is the safe direction. Skipping ahead would lose record 10 for good.',
    ),
  ),
  // Concurrent Updates
  161: primer(
    'Read, add one, write back. If two people do it at the same time, one of them works with an old number.',
    spot(
      'A counter shows 5. Two people each add one. Tap the step that wipes out somebody’s work.',
      'Ann reads 5|Ben reads 5|Ann writes 6|Ben writes 6',
      '3',
      1,
      'Who writes without knowing about the other’s write?',
      'Ben’s 6 was computed from the old 5, so Ann’s addition is lost. Two clicks, one count, and no error message.',
    ),
  ),
  162: primer(
    'Attach a version to every value. An edit says which version it was based on, and the store refuses if that one is outdated.',
    match(
      'The store is at version 6. What happens to each edit?',
      '“I edited version 6”=Accepted, now version 7|“I edited version 5”=Rejected, read again first|“I edited version 9”=Rejected, nobody has seen that',
      'Only an edit based on the current version is safe.',
      'The loser at least finds out. That turns a silent loss into a small inconvenience.',
    ),
  ),
  164: primer(
    'Last writer wins is simple: keep the value with the latest timestamp. It trusts the clocks completely.',
    fill(
      'Ben edited after Ann, but Ben’s clock runs five minutes slow.',
      'Ann’s stamp is 10:03. Ben’s edit at 10:05 is stamped [10:00]. The store keeps [Ann’s] value, and the later edit is [lost].',
      '10:10|Ben’s|kept',
      'Take five minutes off Ben’s time.',
      'All copies agree in the end, on the wrong answer. Converging and being right are two separate things.',
    ),
  ),
  166: primer(
    'Let each replica count in its own column and never touch the others. Merging takes the larger number in each column.',
    fill(
      'Replica A knows [4, 1] and replica B knows [2, 3]. Merge them.',
      'First column: [4]. Second column: [3]. Total: [7].',
      '6|10|2',
      'Take the larger number in each column. Don’t add the two replicas.',
      'Adding everything would give 10 and count shared history twice. Merging again changes nothing, so repeated messages do no harm.',
    ),
  ),
  // Operating a Distributed Service
  169: primer(
    'An average hides the slowest calls. Percentiles let you look along the whole line, from quickest to slowest.',
    match(
      'Of 100 calls, 98 took 20 ms, one took 200 ms and one took 3,000 ms. Match each statistic.',
      'Median=20 ms|Maximum=3,000 ms|Average=About 52 ms',
      'The median is the call in the middle of the line.',
      'No call took 52 ms. The average describes nobody here, and the median doesn’t know that anyone had to wait three seconds.',
    ),
  ),
  170: primer(
    'If a page needs answers from several services, it has to wait for the slowest one.',
    rank(
      'Each page calls three services at once and needs all of them. Rank the pages, quickest first.',
      '40, 40 and 40 ms|10, 10 and 60 ms|5, 5 and 90 ms|1, 2 and 300 ms',
      ['Quickest page', 'Slowest page'],
      'Only one number in each group matters.',
      'The page with three average services wins. One slow service spoils the work of two excellent ones.',
    ),
  ),
  171: primer(
    'A queue shrinks only as fast as your spare capacity allows.',
    place(
      '120 jobs are waiting. Workers finish 50 per second and 30 new ones arrive per second. When is the queue empty?',
      [0, 12, 6],
      ' seconds',
      'How much does the queue shrink each second?',
      'It shrinks by 20 per second, so it takes 6 seconds. Forget the new arrivals and you would have promised 2.4.',
    ),
  ),
  172: primer(
    'If several layers each retry three times, the retries multiply.',
    sketch(
      'Every layer makes 3 attempts. Sketch how the calls to the database grow with the number of layers.',
      '0|1|2|3',
      '0139',
      ['Layers that retry', 'Database calls'],
      'It triples with each layer.',
      '1, 3, 9, 27. One unlucky click can become 27 calls, right when the database is struggling. Let only one layer retry.',
      1,
    ),
  ),
  174: primer(
    'When there’s too much work, doing everything badly is worse than dropping what matters least.',
    build(
      'You can handle 40 requests per second. Payments use 25. Which extras fit exactly?',
      'Search suggestions:10|Recommendations:20|Seen-by badges:5|Animations:12',
      15,
      ' per second',
      'How much room is left after payments?',
      'Suggestions and badges fit. The rest gets a polite no, and payments never notice that it’s a busy day.',
    ),
  ),
  // Final Design Challenge
  177: primer(
    'Different screens need different promises. Paying for strong guarantees everywhere is slow and unnecessary.',
    sort(
      'You sell concert tickets. How fresh does each screen need to be?',
      'Must be exact|Can be a little old',
      'The ticket you just bought>0|Whether seat K9 is yours>0|The list of upcoming shows>1|“214 people are looking”>1',
      'What happens if it is 30 seconds out of date?',
      'An old listing is a shrug. An old answer about your own ticket is a panic at the door.',
    ),
  ),
  178: primer(
    'If two people want the same seat, one place has to decide. A shard key makes sure that both requests end up there.',
    sort(
      'Two rivals click on the same seat. Would this shard key send both to the same shard?',
      'Same shard|Perhaps different shards',
      'Show and seat>0|Show only>0|Buyer>1|Time of the click>1',
      'Which parts of the key do the rivals have in common?',
      'Show alone would also work, but a huge concert would then sit on one shard. Show plus seat gathers the rivals and spreads the rest.',
    ),
  ),
  179: primer(
    'A purchase went through and the reply got lost. What the browser does next decides whether the buyer pays twice.',
    spot(
      'The server already stored the purchase under request Q81. Tap the browser’s mistake.',
      'send purchase Q81|wait 5 seconds, no reply|create a new request, Q82|send purchase Q82',
      '2',
      1,
      'Which line makes the server think that this is a new wish?',
      'Sending again is fine. Sending with a new ID is not. With Q81, the server would simply return the stored receipt.',
    ),
  ),
  182: primer(
    'Saving a sale and announcing it are two steps, and a crash can slip in between.',
    match(
      'The server crashes between two steps. What goes wrong?',
      'Save the sale, then send the event=A sale that nobody hears about|Send the event, then save the sale=News of a sale that never happened|Save the sale with a note, send later=At worst, the event arrives twice',
      'For each one, ask what exists after the crash.',
      'The note is called an outbox. It is saved together with the sale, so a restart always knows what still needs announcing.',
    ),
  ),
  184: primer(
    'When you can’t give a correct answer, you can still give an honest one.',
    rank(
      'You can’t reach an up-to-date copy of a buyer’s tickets. Rank these messages from most to least helpful.',
      '“We can’t load your tickets right now. Your order K9 is safe.”|“Something went wrong.”|“You have no tickets.”|“You have no tickets. Buy K9 again?”',
      ['Best', 'Worst'],
      'Which ones are untrue? Which one causes more harm?',
      'A vague message is annoying. A false one is worse, and a false one that invites a second purchase is the worst of all.',
    ),
  ),
}
