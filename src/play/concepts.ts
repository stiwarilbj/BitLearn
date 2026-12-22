import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const concepts: Record<number, Play> = {
  // Processes and Memory
  705: primer(
    'Two processes can use the same address for different things. Each has a map of its own, and the maps lead to different places.',
    match(
      'A’s map sends address 120 to frame 4, and B’s sends it to frame 9. What happens?',
      'A writes 7 to address 120=Frame 4 changes|B reads address 120=It gets whatever is in frame 9|Both map 300 to frame 2=They share it on purpose',
      'Follow each map separately.',
      'The number 120 means nothing on its own. In an interview, say “virtual address, per process” and you’ve made the key point.',
    ),
  ),
  706: primer(
    'Local variables disappear when a function returns. The objects they pointed to live on for as long as someone still refers to them.',
    sort(
      'def make(): items = [1, 2]; n = 5; return items. The caller keeps the result. What is left after the call?',
      'Still there|Gone',
      'The list [1, 2]>0|The name “items”>1|The name “n”>1|The call frame>1',
      'What can the caller still reach?',
      'The name was on the stack and the list on the heap. Handing back the reference is what kept the list alive.',
    ),
  ),
  707: primer(
    'Copying a big process is quick, because nothing is really copied until someone writes to it.',
    place(
      'A process with 1,000 pages forks. The child then writes to 3 of them. How many pages were copied?',
      [0, 10, 3],
      ' pages',
      'When does a page need a copy of its own?',
      'The other 997 are shared. If the child starts a new program right away, copying them would have been pure waste.',
    ),
  ),
  709: primer(
    'A garbage collector frees whatever can’t be reached any more. It can’t tell what you no longer care about.',
    sort(
      'Which objects can the collector free?',
      'Can be freed|Has to stay',
      'A list whose last reference was overwritten>0|Two objects that only refer to each other>0|A session from 2019 in a global map>1|A log buffer that a running thread uses>1',
      'Can the program still get to it?',
      'The old session is a leak in the human sense, not in the collector’s. You have to remove it from the map yourself.',
    ),
  ),
  710: primer(
    'A thread that waits for the disk doesn’t need the processor. Someone else can have it in the meantime.',
    fill(
      'One request computes for 10 ms and waits 90 ms for the disk.',
      'The core is busy [10]% of the time. To keep it fully busy, you’d need about [10] such threads.',
      '90|100|1',
      'How many times does 10 fit into 100?',
      'This is why servers run many more threads than they have cores. If the threads only computed, the extra ones would be no help.',
    ),
  ),
  // Threads and Concurrency
  713: primer(
    'counter += 1 is three steps: read, add, write. Another thread can slip in between any of them.',
    rank(
      'The counter is at 5. Put the steps in an order that loses one of two additions.',
      'A reads 5|B reads 5|A writes 6|B writes 6',
      ['First', 'Last'],
      'Both have to read before either writes. A goes first each time.',
      'Two additions, and the result is 6. Being able to write down such an order is precisely what an interviewer wants to see.',
    ),
  ),
  714: primer(
    'A lock has to cover everything that belongs together. Covering only the write isn’t enough.',
    spot(
      'Which lines have to be inside the lock? Tap them.',
      'amount = read_input()|if balance >= amount:|    balance -= amount|send_receipt(amount)',
      '12',
      1,
      'Between which lines must the balance not change?',
      'The check and the subtraction are one decision. The slow parts stay outside, so that others don’t wait for your email.',
    ),
  ),
  715: primer(
    'Threads can fail to get anywhere in more than one way, and each has its own name.',
    match(
      'Match each scene with its name.',
      'Each holds what the other one needs=Deadlock|Both keep stepping aside for each other=Livelock|One is always passed over=Starvation|Two write at once, and one write is lost=Race condition',
      'Is anyone moving? Is anyone getting anything done?',
      'In a deadlock nobody moves, in a livelock everybody moves, and neither gets any work done.',
    ),
  ),
  716: primer(
    'A semaphore lets a fixed number in at a time, like a parking lot with a counter at the gate.',
    sketch(
      'Three connections are available. Ten requests arrive at 0 s, and each takes 1 s. Sketch how many are still waiting for a connection. The top of the chart means 7.',
      '0 s|1 s|2 s|3 s',
      '9510',
      ['Time', 'Waiting'],
      'Three get in right away, and then three more each second.',
      '7, 4, 1, 0. The lot is never overfull, and the queue shrinks at a steady pace.',
      1,
    ),
  ),
  718: primer(
    'An event loop is one waiter serving many tables. While they carve a roast at one table, all the others wait.',
    sort(
      'Which of these hold up the event loop?',
      'Lets others run|Blocks everyone',
      'Awaiting a database reply>0|Awaiting a timer>0|Parsing 50 MB of JSON>1|Computing a password hash right there>1',
      'Is it waiting, or is it working?',
      'Waiting is free. Long computations belong in another thread, or cut into small pieces.',
    ),
  ),
  // Complexity and Data Structures
  721: primer(
    'A slow-growing algorithm may start out behind. As the input grows, it always catches up.',
    match(
      'One sorts in n² steps, the other in 40 × n. Which is quicker for each size?',
      '10 items=n², with 100 against 400 steps|40 items=Neither, both take 1,600|1,000 items=40 × n, with 40,000 against a million',
      'Put the size in and compare.',
      'That’s why real sorting functions switch to a simple method for tiny lists. Constants matter, until they don’t.',
    ),
  ),
  722: primer(
    'A growing array moves to a bigger space when it’s full. Doubling makes those moves rare.',
    spot(
      'The array starts with room for 1 and doubles whenever it’s full. Tap every append that forces a move.',
      '1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th',
      '1248',
      5,
      'It’s full after 1, 2, 4 and 8 items.',
      'The moves copy 1 + 2 + 4 + 8 = 15 items for ten appends. They get bigger and rarer at the same rate, so the average stays small.',
    ),
  ),
  723: primer(
    'A hash table turns a key into a bucket number. Two keys can end up in the same bucket.',
    sort(
      'Bucket = length of the word mod 3. Where does each word go?',
      'Bucket 0|Bucket 1|Bucket 2',
      'cat>0|banana>0|kiwi>1|plum>1|apple>2',
      'Count the letters and take the remainder.',
      'cat and banana share a bucket, so a lookup must compare the actual words. This hash is a poor one, as too many words have the same length.',
    ),
  ),
  724: primer(
    'There’s no best data structure. There’s only one that’s good at what you do most.',
    match(
      'Match each need with a good fit.',
      'Look up a user by ID=Hash table|All events between two dates=Balanced tree|Always the most urgent task=Heap|Undo the last action=Stack',
      'Which one keeps things in order? Which one only cares about the top?',
      'If you hear “range” or “next larger”, a hash table is out. It’s quick because it gave up on order.',
    ),
  ),
  726: primer(
    'If every move costs the same, search in rings: everything one move away, then two, and so on.',
    fill(
      'Each position in a puzzle leads to 3 new ones.',
      'After one move there are 3 positions, after two [9], after three [27]. The first time you see the goal, you’ve found the [shortest] way.',
      '6|12|longest',
      'Multiply by three each time.',
      'The shortest way comes with a price, since the rings grow fast. That’s why large puzzles need better guesses about direction.',
    ),
  ),
  // Objects and Runtime Behavior
  729: primer(
    'Passing an object to a function hands over a second name for the same thing, not a copy.',
    sort(
      'A function receives your list as “x”. Which lines can you notice from outside?',
      'You’ll notice|You won’t',
      'x.append(4)>0|x[0] = 9>0|x = [1, 2]>1|y = x + [4]>1',
      'Does the line change the list, or only the name?',
      '“x = …” gives the name x to another list. Your list never hears about it.',
    ),
  ),
  730: primer(
    'A dictionary files each key under its hash. If you change the key afterward, it’s filed in the wrong drawer.',
    rank(
      'Put the story of a lost entry in order.',
      'Key “ann” is filed in drawer 3|Someone changes the key to “bob”|A search for “bob” looks in drawer 5|The search finds nothing',
      ['First', 'Last'],
      'Who tells the dictionary about the change?',
      'The entry is still in there, and nobody will ever find it. That’s why Python won’t accept a list as a key.',
    ),
  ),
  732: primer(
    'If two things vary independently, don’t write a class for every combination.',
    fill(
      'A report has 3 export formats and 4 themes.',
      'One class for each pair makes [12] classes. Separate parts make 3 + 4 = [7]. With a fifth theme, it’s 15 against [8].',
      '9|16|5',
      'Multiply for pairs, add for parts.',
      'That’s the case for composition in a single sum. Inheritance is fine if there’s only one thing that varies.',
    ),
  ),
  734: primer(
    'Reference counting frees an object when nobody points to it any more. A pair that points at each other can fool it.',
    match(
      'What happens to each object with pure reference counting?',
      'Nobody points to it=Freed at once|Two objects point only at each other=Never freed, though out of reach|A global variable points to it=Kept, and rightly so',
      'Count the arrows that arrive at each one.',
      'Python therefore has a second collector that looks for such circles. Counting alone will never see them.',
    ),
  ),
  736: primer(
    'A shallow copy copies the outer box. Whatever is inside is still shared.',
    spot(
      'copy = dict(order), a shallow copy. Then the original gets changed. Tap the line that also changes the copy.',
      'order["total"] = 50|order["address"]["city"] = "Rome"|order["address"] = new_address|order["note"] = "gift"',
      '1',
      1,
      'Which line reaches into an inner object?',
      'The other lines only change what the outer box points to. If you want a record that lasts, copy the inner parts as well.',
    ),
  ),
  // DNS, TCP and Networking
  737: primer(
    'DNS answers come with an expiry time. Until then, others may keep using the old one.',
    place(
      'The TTL is 60 minutes. A resolver looked up the address 25 minutes ago, and you change it now. For how long may it still give out the old one?',
      [0, 60, 35],
      ' minutes',
      'How much time is left on its copy?',
      '35 more minutes. That’s why you lower the TTL a day before you move, and not on the day itself.',
      5,
    ),
  ),
  738: primer(
    'Nobody knows all the names. DNS works by asking one server who points you to the next.',
    rank(
      'Nothing is cached. Whom does the resolver ask for www.example.com, in which order?',
      'A root server|The servers for .com|The servers for example.com',
      ['Asked first', 'Asked last'],
      'Read the name from right to left.',
      'Each one knows only the next step. Thanks to caching, the first two are rarely asked.',
    ),
  ),
  739: primer(
    'A router may know several routes that match. The most specific one wins.',
    match(
      'The routes are 10.0.0.0/8 → A, 10.1.0.0/16 → B, 10.1.2.0/24 → C and everything else → D. Where does each packet go?',
      'To 10.1.2.7=C|To 10.1.9.9=B|To 10.200.0.1=A|To 8.8.8.8=D',
      'How many parts at the front agree?',
      'The first packet matches all four routes. The longest match decides, no matter where it stands in the table.',
    ),
  ),
  741: primer(
    'Before any data flows, both sides agree on where to start counting. That’s the three-way handshake.',
    rank(
      'Put the opening of a TCP connection in order.',
      'Client: SYN, “I start at 100”|Server: SYN-ACK, “got it, I start at 500”|Client: ACK, “got it”|Client: “GET /index.html”',
      ['First', 'Last'],
      'Each side announces a number, and the other confirms it.',
      'It takes one full round trip before the first request. Over long distances, you can feel it.',
    ),
  ),
  742: primer(
    'TCP hands over data in order. If a piece is missing, everything after it has to wait.',
    spot(
      'Packet 3 got lost. Tap every packet that the program can read right now.',
      'packet 1|packet 2|packet 3, lost|packet 4|packet 5|packet 6',
      '01',
      3,
      'Read on until you get to the first gap.',
      'Packets 4 to 6 have arrived and are waiting in a buffer. As soon as 3 is sent again, all four become readable at once.',
    ),
  ),
  // HTTP, Browsers and APIs
  745: primer(
    'GET means “just looking”. Browsers and crawlers send it without asking anyone.',
    sort(
      'Which method suits each action?',
      'GET|Not GET',
      'Show an article>0|Search for shoes>0|Delete an account>1|Place an order>1',
      'What happens if a crawler follows the link?',
      'There are true stories of crawlers that deleted a website, because its delete buttons were ordinary links.',
    ),
  ),
  746: primer(
    'A request is idempotent if sending it twice leaves the server in the same state as sending it once.',
    sort(
      'Your connection drops and the client sends again. Which requests are harmless?',
      'Safe to repeat|Risky',
      'PUT /users/7 with the full profile>0|DELETE /posts/9>0|GET /posts>0|POST /orders>1|POST /balance/add-10>1',
      'What does the server look like after two of them?',
      'Deleting twice may give you a 404 the second time. The state is still the same, and that’s what counts.',
    ),
  ),
  747: primer(
    'A status code tells the client in three digits what happened and what to do next.',
    match(
      'Match each situation with its status code.',
      'Here is your page=200|Your export is in the queue=202|Nothing here by that name=404|Our server broke=500',
      '2xx went well, 4xx is the client’s doing, 5xx the server’s.',
      '202 is an honest answer: “accepted”, not “done”. It should come with a link where you can check the progress.',
    ),
  ),
  749: primer(
    'HTTP/2 cuts responses into frames and mixes them on a single connection. A short answer doesn’t have to wait for a long one.',
    match(
      'A 100 ms video chunk and a 5 ms icon are requested at the same moment, the video first. When is the icon there?',
      'One after the other=After 105 ms|Taking turns, frame by frame=After about 10 ms|Icon first=After 5 ms',
      'When they take turns, the icon gets half the line.',
      'The total amount of work is the same. Only the order is different, and that’s what the user notices.',
    ),
  ),
  750: primer(
    '“Give me items 11 to 20” is a shaky request if the list changes while you’re reading.',
    fill(
      'Newest first, 3 per page. You see F, E, D. Then G is posted, and you ask for page 2 by position.',
      'The list is now G, F, E, D, C, B. Items 4 to 6 are [D], C, B, so you see D [twice]. “The 3 after D” would give you C, B, [A].',
      'E|once|G',
      'The new item pushes everything back by one.',
      'A position moves, and an item doesn’t. That’s the whole idea behind cursors.',
    ),
  ),
  // SQL and Indexes
  753: primer(
    'NULL means “unknown”. If you ask whether something unknown equals 5, the answer is unknown too.',
    spot(
      'WHERE price <> 5. Tap every row that comes back.',
      'price = 3|price = 5|price = NULL|price = 8',
      '03',
      2,
      'Is an unknown price different from 5? Can you be sure?',
      'The NULL row is dropped without a word. If you want it too, you need “OR price IS NULL”.',
    ),
  ),
  754: primer(
    'An inner join keeps only rows with a partner. A left join keeps every row on the left, partner or not.',
    place(
      '4 customers: Ann has 2 orders, Ben has 1, Cy and Di have none. How many rows does customers LEFT JOIN orders return?',
      [0, 8, 5],
      ' rows',
      'Ann shows up more than once.',
      'Ann twice, Ben once, Cy and Di once each with empty fields. An inner join would return 3, and the quiet customers would be missing.',
    ),
  ),
  756: primer(
    'A query isn’t executed in the order in which you write it.',
    rank(
      'In what order does the database think about these parts?',
      'FROM sales|WHERE paid|GROUP BY region|HAVING SUM(amount) > 100|ORDER BY region',
      ['First', 'Last'],
      'Can you filter sums before they exist?',
      'WHERE sees single rows and HAVING sees groups. It also explains why you can’t use SUM in a WHERE.',
    ),
  ),
  758: primer(
    'An index on (shop, date) is sorted like a phone book: first by shop, and within each shop by date.',
    sort(
      'The index is on (shop, date). Which queries can jump straight to the right place?',
      'Uses it well|Has to look around',
      'shop = 7>0|shop = 7 and date in March>0|date in March>1',
      'Could you find everybody named “Peter” in a phone book?',
      'The March rows are spread over all the shops. Finding all the Peters means reading the whole book.',
    ),
  ),
  760: primer(
    'One query for a list, then one more for each item. It works fine with test data, and then the real list arrives.',
    fill(
      'A page shows 20 posts and looks up each author separately. Every query takes 5 ms.',
      'That is 1 + 20 = [21] queries, or [105] ms. Asking for all authors at once takes [2] queries, or 10 ms.',
      '20|100|1',
      'Don’t forget the first query.',
      'It’s known as the N + 1 problem. No single query is slow, so a list of slow queries won’t show it.',
    ),
  ),
  // Transactions and Isolation
  761: primer(
    'ACID is four promises in one word. In interviews, people want to know which one prevents which disaster.',
    match(
      'Match each disaster with the promise that prevents it.',
      'Money taken but never added=Atomicity|A confirmed order is gone after a power cut=Durability|You see someone’s half-finished change=Isolation|A balance below zero, although a rule forbids it=Consistency',
      'All or nothing, rules kept, no peeking, written in stone.',
      'The crash in the middle and the crash afterward are different things. Atomicity covers one and durability the other.',
    ),
  ),
  762: primer(
    'A dirty read sees something that never officially happened.',
    spot(
      'Tap the line where A reads something that will turn out never to have existed.',
      'B: set price = 80 (was 100)|A: read price, gets 80|B: rollback|A: read price, gets 100',
      '1',
      1,
      'Which value was taken back later?',
      'If A had sent an invoice after the second line, it would be wrong forever. Most databases rule this out by default.',
    ),
  ),
  763: primer(
    'Even if you only see finished changes, the world can change between two of your reads.',
    match(
      'Match each surprise inside one transaction with its name.',
      'You see a value that is rolled back later=Dirty read|The same row has a new value=Nonrepeatable read|New rows match your filter=Phantom read',
      'Was the change finished? Is it about one row, or about which rows there are?',
      'Each step of isolation rules out one more of them, and usually costs a little speed.',
    ),
  ),
  765: primer(
    'Optimistic locking doesn’t lock at all. It checks at the end whether anyone else has been there.',
    fill(
      'You and Kim both open version 7. Kim saves first.',
      'Kim’s save says “expects 7” and works. The version is now [8]. Yours says “expects [7]” and is [rejected].',
      '9|6|accepted',
      'Which version did you open?',
      'You have to look again and merge your changes. That’s annoying, but much better than wiping out Kim’s work unnoticed.',
    ),
  ),
  766: primer(
    'Two transactions can each follow the rules, and break them together.',
    rank(
      'At least one doctor has to be on call. Put the steps in an order that leaves nobody.',
      'Ann sees two on call|Ben sees two on call|Ann signs off|Ben signs off',
      ['First', 'Last'],
      'Both look before either signs off. Ann goes first each time.',
      'They changed different rows, so no conflict was noticed. This is called write skew, and it’s a favorite interview question.',
    ),
  ),
  // Caching and Freshness
  769: primer(
    'A cache isn’t free. You pay for looking in it every time, even when there’s nothing there.',
    sketch(
      'Looking takes 2 ms, and a miss costs 20 ms more. Sketch the average time by hit rate.',
      '0%|25%|50%|75%|100%',
      '97531',
      ['Hit rate', 'Average time'],
      'From 22 ms down to 2 ms.',
      'It falls in a straight line. Without any cache it would be 20 ms, so below a hit rate of 10%, the cache makes things worse.',
      1,
    ),
  ),
  770: primer(
    'With cache-aside, the application does the legwork. The cache is only a shelf.',
    rank(
      'The value isn’t in the cache. Put the steps in order.',
      'The app asks the cache|The app asks the database|The app puts the value in the cache|The app answers the user',
      ['First', 'Last'],
      'What makes the next request quicker?',
      'The cache and the database never talk to each other. That’s simple, and it’s also why they can disagree.',
    ),
  ),
  772: primer(
    'The order in which you update the database and clear the cache matters more than you’d think.',
    spot(
      'The price changes from 5 to 8. Tap the step that puts the old price back into the cache.',
      'writer: delete price from cache|reader: cache is empty, database says 5|reader: store 5 in cache|writer: commit 8 to database',
      '2',
      1,
      'Who writes to the cache here?',
      'The writer cleared the cache too early. If it commits first and deletes afterward, this particular gap is closed.',
    ),
  ),
  773: primer(
    'When a popular entry expires, everybody notices at the same moment. And everybody runs to the database.',
    match(
      '500 requests arrive just after a popular key has expired. How many database queries does each plan cause?',
      'Everyone fetches it on their own=500|One fetches, the others wait for it=1|Each of 4 servers sends one=4',
      'Who does the fetching in each case?',
      'It’s called a cache stampede. Four queries are fine, too. You don’t need perfection, you just need to avoid 500.',
    ),
  ),
  775: primer(
    'FIFO throws out what came first. LRU throws out what hasn’t been used for the longest time.',
    match(
      'The cache holds three entries. The accesses are A, B, C, A, and then D arrives. Who has to leave?',
      'FIFO=A, it came first|LRU=B, unused for the longest|Throw out the newest=C, it came last',
      'The second A counts for one of them and not for the other.',
      'FIFO throws out the only entry that anyone asked for twice. It’s simpler, though, and sometimes that’s enough.',
    ),
  ),
  // Distributed Guarantees
  777: primer(
    'A timeout tells you that you stopped waiting. It doesn’t tell you what the server did.',
    sort(
      'Your payment request timed out. Which conclusions are justified?',
      'Justified|Just a guess',
      'I didn’t get an answer in time>0|The payment may have gone through>0|The payment failed>1|The server has crashed>1',
      'What do you know, and what do you only suspect?',
      'If you say “it’s unknown” in an interview, the next question is what to do about it. The answer is to retry with the same request ID.',
    ),
  ),
  778: primer(
    'If you write to one copy and read from another, you may be faster than the replication.',
    place(
      'You save at 0 ms. The replica gets the change 120 ms later. You reload after 50 ms and see the old name. For how many more ms will that go on?',
      [0, 200, 70],
      ' ms',
      'When does the replica catch up?',
      '70 ms more. Reading your own changes from the primary for a few seconds avoids the confusion.',
      10,
    ),
  ),
  779: primer(
    'If the write group and the read group are large enough, they have to share a member.',
    sort(
      'There are 5 replicas. Is every read sure to meet the latest write?',
      'Guaranteed|Not guaranteed',
      'Write 3, read 3>0|Write 4, read 2>0|Write 5, read 1>0|Write 3, read 2>1|Write 2, read 2>1',
      'Is the sum larger than 5?',
      'With 3 and 2, it’s exactly 5, and the groups can just miss each other. You can choose which side has to do more work.',
    ),
  ),
  781: primer(
    'A message may be delivered twice. Your job is to make sure that the second time does nothing.',
    rank(
      'Put a safe way of handling a message in order.',
      'Begin a transaction|Record the message ID, stop if it’s already there|Apply the change|Commit both together|Tell the broker that it’s done',
      ['First', 'Last'],
      'When is it safe to tell the broker?',
      'If it crashes before the last step, the message comes again and gets stopped at step two. That’s what you want.',
    ),
  ),
  782: primer(
    'Sharding splits the data up. Replication copies it. They solve different problems.',
    sort(
      'Which one helps with each problem?',
      'Sharding|Replication',
      'The data doesn’t fit on one disk>0|One machine can’t handle all the writes>0|A machine can die at any time>1|Too many reads for one machine>1',
      'Do you need more room, or more copies?',
      'Large systems use both: every shard has its own replicas. Copies don’t help with writes, since each copy has to do all of them.',
    ),
  ),
  // Capacity and Reliability
  785: primer(
    'The number of customers in a shop is how many come in per minute, times how long they stay.',
    fill(
      'A service handles 100 requests per second, and each stays for 200 ms.',
      '100 × 0.2 = [20] requests are inside at any time. If each took 1 second, it would be [100].',
      '200|500|2',
      'Turn 200 ms into seconds first.',
      'It’s called Little’s law. If a service gets slower at the same traffic, it fills up, and that’s how pools run dry.',
    ),
  ),
  786: primer(
    'p99 is the time that 99% of requests stay below. It talks about the unlucky ones.',
    match(
      '100 requests: 90 took 50 ms, 9 took 200 ms and one took 5 s. Match each statistic.',
      'p50=50 ms|p99=200 ms|Maximum=5 s|Average=113 ms',
      'Line them up from quickest to slowest and count.',
      'Someone waited five seconds, and p99 doesn’t show it. With a million requests a day, that’s ten thousand people.',
    ),
  ),
  787: primer(
    'If a page needs many services, it only takes one slow one to make it slow.',
    sketch(
      'Each service is quick 90% of the time. Sketch how often a page is quick when it needs several of them.',
      '1|3|7|15|30',
      '87420',
      ['Services needed', 'Quick pages'],
      'Multiply 0.9 by itself, once for each service.',
      '90%, 73%, 48%, 21%, 4%. A rare problem in each service becomes a normal day for the page.',
      1,
    ),
  ),
  789: primer(
    'If three layers each try twice, the bottom one gets a lot more than two calls.',
    build(
      'The app, the API and the client library each try twice. Which pieces add up to all the calls that reach the database?',
      'First try of the app:4|Second try of the app:4|One extra for luck:1|A health check:2',
      8,
      ' calls',
      'Each try of the app makes 2 × 2 calls.',
      '2 × 2 × 2 = 8 calls for one click, all sent to a database that’s already in trouble. Let one layer do the retrying.',
    ),
  ),
  791: primer(
    'A target of 99.9% also says how much may go wrong. That’s your budget.',
    place(
      'You had 20,000 requests and aim for 99.9%. How many may fail?',
      [0, 40, 20],
      ' requests',
      'What is 0.1% of 20,000?',
      '20 failures. If you’ve used only 5 by the end of the month, you can afford to take some risks.',
    ),
  ),
  // Identity and Data Protection
  793: primer(
    'Who are you? And are you allowed to do this? These are two questions, and passing the first doesn’t settle the second.',
    sort(
      'Which question does each check answer?',
      'Who are you?|Are you allowed?',
      'Checking a password>0|Scanning a fingerprint>0|Is this invoice yours?>1|Can editors delete pages?>1',
      'Is it about the person, or about what they want to do?',
      'A lot of data leaks come from forgetting the second question. Being signed in isn’t a pass for every invoice.',
    ),
  ),
  795: primer(
    'A session cookie is as good as a password. Three attributes guard it against three kinds of trouble.',
    match(
      'Match each attribute with what it prevents.',
      'HttpOnly=Scripts on the page reading it|Secure=Sending it over an unencrypted connection|SameSite=Sending it along with requests from other sites',
      'The names say quite a lot.',
      'None of them replaces the others. A session cookie normally wants all three.',
    ),
  ),
  796: primer(
    'If you glue user input into a query, the user gets to write part of your query.',
    spot(
      `Somebody types x' OR '1'='1 into the search box. Tap the line that lets it become part of the query.`,
      `title = request["title"]|sql = "SELECT * FROM books WHERE title = '" + title + "'"|sql = "SELECT * FROM books WHERE title = ?"|db.run(sql, [title])`,
      '1',
      1,
      'Where do text from the user and SQL become one string?',
      'With a question mark, the database gets the query and the value separately. The input can say what it likes, it’s only a title.',
    ),
  ),
  799: primer(
    'Logs are read by many people and kept for a long time. Write down what helps, not what opens doors.',
    sort(
      'What belongs in a log?',
      'Log it|Keep it out',
      'A random request ID>0|How long the request took>0|The session cookie>1|The password someone mistyped>1|A card number>1',
      'What could somebody do with it if the logs leaked?',
      'The mistyped password is the sneaky one. It’s usually one letter away from the real one.',
    ),
  ),
  // Testing and Debugging
  801: primer(
    'A small test is quick and points right at the mistake. A big one shows that everything works together.',
    match(
      'Match each worry with the smallest test that can settle it.',
      'Is the discount right at exactly 100 points?=Unit test|Does the real database reject duplicates?=Integration test|Can a customer get from cart to receipt?=End-to-end test',
      'How many parts have to be real to find out?',
      'You could test the discount by clicking through the whole shop. It would be slow, and when it failed, you wouldn’t know why.',
    ),
  ),
  803: primer(
    'Instead of examples, you can test rules that must always hold. One rule is often not enough.',
    spot(
      'Rule: the output of sort is in ascending order. The input is [3, 1, 2]. Tap every wrong answer that passes this rule.',
      '[1, 2, 3]|[]|[3, 2, 1]|[1, 1, 1]|[1, 2]|[2, 1, 3]',
      '134',
      3,
      'Which of them are in order, but aren’t the sorted input?',
      'You need a second rule: the same items must come out as went in. The two together leave only the right answer.',
    ),
  ),
  804: primer(
    'A test that waits a fixed time is betting on the speed of the machine.',
    sort(
      'A test needs a background job to be finished. How reliable is each way of waiting?',
      'Reliable|Flaky',
      'Wait for a signal, for at most 10 s>0|Check every 10 ms, for at most 10 s>0|Sleep for 100 ms>1|Run it again if it fails>1',
      'What happens on a day when the job takes 150 ms?',
      'Running it again hides the problem and trains everyone to ignore red tests. That costs more than the bug.',
    ),
  ),
  806: primer(
    'If you know a good version and a bad one, test the middle. Each test cuts the suspects in half.',
    place(
      'Version 0 is good and version 64 is bad. How many tests until you know which version broke it?',
      [1, 64, 6],
      ' tests',
      'Halve 64 until one is left.',
      '64, 32, 16, 8, 4, 2, 1 makes six tests. git bisect does this for you, and a thousand versions take ten.',
    ),
  ),
  807: primer(
    'The average of two averages isn’t the overall average, unless both had the same amount of traffic.',
    place(
      'Server A handled 900 requests at 10 ms on average. Server B handled 100 at 110 ms. What is the average over all requests?',
      [0, 120, 20],
      ' ms',
      'Add up all the time and divide by all the requests.',
      '(9,000 + 11,000) ÷ 1,000 = 20 ms. Averaging the averages gives 60, a number that nearly nobody experienced.',
      5,
    ),
  ),
  // Mixed Interview Rounds
  809: primer(
    'If something disappears now and then, ask where it’s kept, and who else can see that place.',
    sort(
      'Three servers share the traffic. Where can the cart be kept so that every server finds it?',
      'All servers see it|Only one does',
      'In a shared database>0|In a shared cache>0|In a variable on the server>1|In a file on the server’s own disk>1',
      'Which places survive a move to another server?',
      'With one server, all four work, and that’s why the bug shows up only in production.',
    ),
  ),
  810: primer(
    'A pool can lock up although nothing is broken. All it takes is for everyone to hold one and need another.',
    fill(
      'The pool has 5 connections. Each checkout takes one, then needs a second while keeping the first.',
      'If 5 checkouts start together, [0] connections are left. All five wait for a [second] one, and none gives back its [first].',
      '5|third|1',
      'Who could return a connection?',
      'The processor idles and everything stands still. Never ask a pool for a second while you hold on to the first.',
    ),
  ),
  811: primer(
    'When data is outdated, walk from the source to the screen and find the first place where it’s wrong.',
    spot(
      'The true total is 90. Tap the first place that shows something wrong.',
      'primary database: 90|replica: 90|cache: 75|web page: 75',
      '2',
      1,
      'Everything before it is still right.',
      'The page is only passing on what it was given. Comparing both sides of each step finds the culprit without guessing.',
    ),
  ),
  813: primer(
    'Reading in small batches saves memory only if you also let go of them.',
    sketch(
      'An export reads 100 rows at a time but keeps all of them until the end. Sketch its memory.',
      '0|2|4|6|8|10',
      '024579',
      ['Batches read', 'Memory in use'],
      'What happens to a batch once it’s been read?',
      'It climbs until the program crashes on a big enough export. Written out batch by batch, the line would be flat.',
      1,
    ),
  ),
  815: primer(
    'While you update a system, old and new versions run side by side. Every step has to work for both.',
    rank(
      'You’re renaming a column while the site stays online. Put the steps in order.',
      'Add the new column|Write to both columns|Copy the old data over|Read from the new column|Drop the old column',
      ['First', 'Last'],
      'When is it certain that nobody needs the old one?',
      'After each step, you could stop or go back. Renaming it in one go would break every server that hasn’t been updated yet.',
    ),
  ),
  816: primer(
    'In a design interview, start with what must never happen. The rest of the design follows from it.',
    sort(
      'You’re selling the last ticket. Which statements must always hold, and which are only nice to have?',
      'Must always hold|Nice to have',
      'One seat, one buyer>0|A retry never charges twice>0|The page loads within 100 ms>1|The email arrives within a minute>1',
      'Which would you have to apologize for in person?',
      'You can bend the last two on a busy evening. The first two shape the database, the request IDs and everything built on them.',
    ),
  ),
}
