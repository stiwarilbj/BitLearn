import { build, fill, match, place, primer, rank, sketch, sort, spot, type Play } from './model.ts'

export const operating: Record<number, Play> = {
  // Inside the Kernel
  401: primer(
    'One processor core does one thing at a time. The kernel swaps programs so quickly that you never notice.',
    spot(
      'One core, one second, cut into slices. Tap every slice in which the music player gets its turn.',
      'browser|music|browser|editor|music|browser|browser|music|editor',
      '147',
      3,
      'Look for “music”.',
      'Three short turns are enough to keep the sound going. From the outside, all three programs seem to run at once.',
    ),
  ),
  402: primer(
    'Programs aren’t allowed to touch the hardware themselves. They ask the kernel, and that request is a system call.',
    sort(
      'Which of these can a program do alone, and which need the kernel?',
      'Does it alone|Has to ask the kernel',
      'Add two numbers>0|Sort a list in memory>0|Read a file>1|Send a message over the network>1|Start another program>1',
      'Does it involve something that others share?',
      'Your own numbers are your own business. Disks, networks and other programs belong to everyone, so the kernel stands in between.',
    ),
  ),
  403: primer(
    'Two things can pull a program off the processor: something it did itself, or something from outside.',
    sort(
      'A program is running when each of these happens. Who caused it?',
      'The program itself|Something outside',
      'It divides by zero>0|It asks to open a file>0|The timer goes off>1|A network packet arrives>1',
      'Would it have happened at this very instruction every time?',
      'Dividing by zero hits at the same line on every run. A timer strikes whenever it likes. That’s the difference between an exception and an interrupt.',
    ),
  ),
  406: primer(
    'When you press the power button, there is no operating system yet. Something small has to load something bigger.',
    rank(
      'Put the start of a computer in order.',
      'Firmware wakes the hardware|A boot loader is found and run|The kernel sets up memory and devices|You see a login screen',
      ['First', 'Last'],
      'Who could load the kernel, if the kernel isn’t running yet?',
      'Each stage knows just enough to start the next one. That’s where the word “boot” comes from: pulling yourself up by your bootstraps.',
    ),
  ),
  407: primer(
    'Every trip into the kernel has a fixed price, whether you carry one byte or a thousand.',
    place(
      'A trip costs 100 ns. You write 8 bytes one at a time, then all 8 at once. How much time does the second way save?',
      [0, 1000, 700],
      ' ns',
      'Eight trips against one.',
      '800 ns against 100. This is why programs collect small writes in a buffer and send them together.',
      50,
    ),
  ),
  // Processes and Context Switches
  409: primer(
    'A program is a recipe. A process is somebody cooking from it, and two cooks can use the same recipe.',
    sort(
      'Two people run the same text editor. What do the two processes share, and what does each have for itself?',
      'Shared|Each has its own',
      'The program file on disk>0|Process ID>1|The text being edited>1|Position of the cursor>1',
      'What would go wrong if they shared it?',
      'The instructions never change, so one copy is enough for both. Everything that changes has to be separate.',
    ),
  ),
  410: primer(
    'A process is running, ready to run, or waiting for something. Only the ready ones are worth a turn.',
    match(
      'What state is each process in?',
      'It is adding numbers on the core=Running|It could go on, but the core is taken=Ready|It is waiting for you to press a key=Blocked',
      'If a core became free right now, could the process use it?',
      'Giving a blocked process a turn would waste it. It would look at the keyboard, find nothing and go back to sleep.',
    ),
  ),
  412: primer(
    'fork makes a copy of the running process. Both copies carry on from the same line, and each gets a different answer.',
    place(
      'A program calls fork(), and then both copies call fork() again. How many processes are there now?',
      [1, 8, 4],
      '',
      'Each call doubles whatever is there.',
      'One becomes two, and two become four. Put fork in a loop by mistake, and a computer is full within a second.',
    ),
  ),
  415: primer(
    'Switching between programs takes time in which no real work gets done.',
    fill(
      'The core works for 4 ms, then spends 1 ms switching, over and over.',
      'One round takes [5] ms. The share lost to switching is 1 out of [5], or [20]%.',
      '4|25|1',
      'The switch is part of the round.',
      'Dividing by 4 gives 25%, a common slip. With turns of 99 ms, the loss would be 1%, but everyone would wait longer.',
    ),
  ),
  416: primer(
    'A shell starts a program by copying itself and letting the copy turn into something else.',
    rank(
      'You type “ls” and press Enter. Put the steps in order.',
      'The shell forks a child|The child becomes “ls”|“ls” prints and exits|The shell collects the result and prompts you again',
      ['First', 'Last'],
      'What would happen to the shell if it became “ls” itself?',
      'The copy is sacrificed so that the original survives. If the shell itself turned into “ls”, your terminal would close after one command.',
    ),
  ),
  // CPU Scheduling
  417: primer(
    'You can time a job in several ways. How long until it starts, and how long until it’s done, are different questions.',
    match(
      'A job arrives at 2, starts at 5 and runs without a break until 10. Match each measure.',
      'Response time=3|Running time=5|Turnaround time=8',
      'Response is from arrival to the first turn. Turnaround is from arrival to the end.',
      'Waiting in front of a screen, you feel the response time. Waiting for a report, you care about the turnaround.',
    ),
  ),
  418: primer(
    'First come, first served is fair, and it can be awful. Everyone waits behind one big shopping cart.',
    build(
      'Jobs of length 6, 1 and 1 arrive together and run in that order. Which waits add up to the total waiting time?',
      'First job waits:0|Second job waits:6|Third job waits:7|Long job, if it went last:2',
      13,
      ' ticks',
      'Each job waits for all the ones before it.',
      '13 ticks of waiting. Put the long job last and it’s 0 + 1 + 2, just 3 ticks, for exactly the same work.',
    ),
  ),
  419: primer(
    'If you want people to wait as little as possible on average, serve the quick ones first.',
    rank(
      'Four jobs arrive together. Order them for the shortest average wait.',
      '1 tick|2 ticks|4 ticks|9 ticks',
      ['Run first', 'Run last'],
      'Whoever goes first makes all the others wait.',
      'The first job’s length is counted three times over, once for each job behind it. So it had better be short.',
    ),
  ),
  421: primer(
    'Round robin gives everyone a short turn and then starts again at the front.',
    spot(
      'A, B and C each need 3 ticks and take turns of 1 tick. Tap the ticks in which B runs.',
      '1|2|3|4|5|6|7|8|9',
      '147',
      9,
      'The order is A, B, C, A, B, C, and so on.',
      'Everyone gets going right away. The price is that nobody is done before tick 7.',
    ),
  ),
  423: primer(
    'With weighted sharing, everybody gets a slice in proportion to their weight.',
    place(
      'A has weight 1 and B has weight 3. What share of the processor should B get?',
      [0, 100, 75],
      '%',
      'How many parts are there altogether?',
      'Three parts of four. If a third job with weight 4 joined, B would drop to 3 of 8, without its own weight changing.',
      5,
    ),
  ),
  // Multicore and Real Time
  425: primer(
    'Taking turns makes two jobs move along together. Only a second core makes them finish sooner.',
    match(
      'Two jobs need 4 ticks each. When are both done?',
      'One core, one after the other=8 ticks|One core, taking turns=Also 8 ticks|Two cores=4 ticks',
      'Does taking turns create more computing time?',
      'The first two take equally long. Taking turns is concurrency, running at the same time is parallelism, and only the latter saves time here.',
    ),
  ),
  426: primer(
    'Some part of a job usually can’t be shared out. That part sets a limit, however many helpers you bring.',
    sketch(
      'A quarter of a program can’t be split up. Sketch the speedup as you add cores.',
      '1|2|4|8|16|∞',
      '245789',
      ['Cores', 'Speedup'],
      'It can never go beyond 4 times.',
      '1, 1.6, 2.3, 2.9, 3.4 and at most 4. Going from 8 cores to 16 buys you hardly anything. This is Amdahl’s law.',
    ),
  ),
  428: primer(
    'If every core has its own waiting line, some lines will be long while other cores have nothing to do.',
    place(
      'Core 0 has 8 equal jobs and core 1 has none. How many should core 1 take to finish as early as possible?',
      [0, 8, 4],
      ' jobs',
      'Both should finish together.',
      'Four each. Taking all 8 would only turn the picture around. This is called work stealing, one of the few honest kinds.',
    ),
  ),
  430: primer(
    'Earliest deadline first does what it says: run whichever job is due soonest.',
    rank(
      'It is time 0. In which order should these jobs run?',
      'Due at 4|Due at 6|Due at 9|Due at 20',
      ['Run first', 'Run last'],
      'Ignore how long they take.',
      'On one core, if any order can meet all the deadlines, this one does. If it fails, there is simply too much work.',
    ),
  ),
  431: primer(
    'Before you accept another regular job, check whether there is still room for it.',
    build(
      'A core may be loaded up to 100%. Pick the jobs that fill it exactly.',
      '2 ticks in every 5:40|1 tick in every 4:25|3 ticks in every 5:60|1 tick in every 10:10',
      100,
      '%',
      'Two of them are enough.',
      '40% and 60% make a full core. Add even the smallest job and something will miss its deadline.',
    ),
  ),
  // Threads and Races
  433: primer(
    'Threads of one process live in the same house. They share the rooms, but each has its own train of thought.',
    sort(
      'Two threads of one process. What do they share?',
      'Shared|One for each thread',
      'Global variables>0|Open files>0|The heap>0|The stack>1|The next instruction>1',
      'Could two threads be in different functions at the same moment?',
      'Sharing memory makes it easy for threads to work together. It’s also why they can trip over each other.',
    ),
  ),
  435: primer(
    'counter += 1 looks like one step. The machine sees three: load, add, store.',
    fill(
      'A counter shows 5. Threads A and B each add one, and their steps get mixed up.',
      'A loads 5. B loads [5]. A stores [6]. B stores [6].',
      '7|4|8',
      'B loaded its value before A had stored anything.',
      'Two additions, and the counter has gone up by one. It can happen on a single core, too, if A is interrupted after its load.',
    ),
  ),
  437: primer(
    'Check first, then act. In between, the world can change.',
    spot(
      'One seat is left. Tap the gap in which somebody else can take it from you.',
      'check: is a seat free?|yes, one is free|… other threads run …|reserve the seat|confirm to the customer',
      '2',
      1,
      'When do you already believe that it’s yours, although it isn’t?',
      'Both customers can pass the check before either reserves. Checking and reserving have to be one single step.',
    ),
  ),
  438: primer(
    'If you need a worker’s result, wait for the worker. Don’t guess how long it will take.',
    match(
      'The main thread needs a result. Match each approach with its weakness, or its strength.',
      'Sleep for one second=Too short on a bad day, too long on a good one|Check a flag in a tight loop=Right, but it burns the processor|Join the worker=Wakes up exactly when it’s done',
      'What if the worker needs 1.1 seconds?',
      'A sleep that works on your laptop fails on a busy server. Joining doesn’t depend on speed at all.',
    ),
  ),
  // Locks and Synchronization
  441: primer(
    'Test-and-set writes a 1 and tells you what was there before. If it was 0, the lock is yours.',
    match(
      'The lock starts at 0. Three threads try in this order. What does each one get back?',
      'First, A tries=0, the lock is A’s|Then B tries=1, somebody has it|A sets it to 0, then C tries=0 again, now it is C’s',
      'What was there just before?',
      'Reading and writing are a single step. If they were separate, A and B could both read 0 and both walk in.',
    ),
  ),
  442: primer(
    'Compare-and-swap says: change this to 8, but only if it is still 5.',
    sort(
      'Memory holds 6. Which attempts change it?',
      'Changes memory|Does nothing',
      'Expect 6, write 8>0|Expect 6, write 7>0|Expect 5, write 8>1|Expect 8, write 6>1',
      'Look at what each attempt expects, not at what it writes.',
      'An attempt that expects an old value fails, and that’s the point. It tells you to look again and work with the new one.',
    ),
  ),
  443: primer(
    'If a lock is taken, you can keep knocking or go to sleep. Which is better depends on how long the wait will be.',
    sort(
      'Going to sleep and waking up costs 5 μs. What should each waiting thread do?',
      'Keep trying|Go to sleep',
      'Lock is held for 0.2 μs>0|Lock is held for 1 μs>0|Owner is reading from disk, 8,000 μs>1|Owner is waiting for a person>1',
      'Is the wait shorter than the nap itself?',
      'Many real locks do both: they try for a moment and then go to sleep.',
    ),
  ),
  444: primer(
    'A semaphore is a bowl of tokens. Take one to come in, and put it back when you leave.',
    fill(
      'The bowl holds 3 tokens. Four people arrive, then one leaves.',
      'After three arrivals, [0] tokens remain, and the fourth person [waits]. When someone leaves, the fourth comes in and [0] remain.',
      '1|3|enters',
      'Where does the returned token go?',
      'The token is taken as soon as it comes back. At no time are more than three people inside.',
    ),
  ),
  446: primer(
    'A producer fills a box and a consumer empties it. The box is only so big.',
    sort(
      'The box has room for 5 messages. Who has to wait in each situation?',
      'Producer waits|Consumer waits|Nobody waits',
      '5 messages inside>0|0 messages inside>1|3 messages inside>2|1 message inside>2',
      'Producers need space and consumers need messages.',
      'The box smooths out small differences in speed. If one side is always slower, it will end up full, or empty.',
    ),
  ),
  // Deadlock and Progress
  449: primer(
    'Draw an arrow from everyone who waits to the one they are waiting for. If the arrows form a circle, nobody will ever move.',
    sort(
      'Each line shows who waits for whom. Which groups are stuck forever?',
      'Deadlock|Will resolve',
      'A → B → A>0|A → B → C → A>0|A → B, B is working>1|A → C, B → C, C is working>1',
      'Follow the arrows. Do you get back to where you began?',
      'A long queue isn’t a deadlock, as long as whoever is at the end can still work.',
    ),
  ),
  450: primer(
    'A deadlock needs four things at once. Take away any one of them and it can’t happen.',
    match(
      'Each rule prevents deadlock. Match it with the condition that it removes.',
      'Take all your locks at once or none=Holding one while waiting for more|Always lock in the same order=Waiting in a circle|A lock can be taken away from you=Locks that nobody can take back',
      'What can no longer happen under each rule?',
      'The fourth condition is that only one can hold the lock, and that’s usually the reason you wanted a lock in the first place.',
    ),
  ),
  451: primer(
    'If everybody takes locks in the same order, no circle can form.',
    spot(
      'The rule is: lock 1 before 2 before 3. Tap every thread that breaks it.',
      'locks 1, then 2|locks 2, then 3|locks 3, then 1|locks 1, then 3|locks 2, then 1',
      '24',
      1,
      'Do the numbers always go up?',
      'One thread that ignores the rule is enough to bring back the danger. Skipping a number is fine, going back isn’t.',
    ),
  ),
  453: primer(
    'The system is busy and work gets done. Just never yours. That’s starvation.',
    sketch(
      'A low-priority job waits, and its priority rises the longer it does. Sketch its priority until it finally runs, then drops back.',
      '0|2|4|6|8|10',
      '135791',
      ['Seconds waited', 'Priority'],
      'It climbs steadily, and falls once it has had its turn.',
      'This trick is called aging. Sooner or later, even the least important job becomes the most important one.',
    ),
  ),
  455: primer(
    'An urgent job can be held up by an unimportant one, if that one has the lock it needs.',
    rank(
      'High needs a lock held by Low, and Medium wants to run as well. With priority inheritance, put the events in order.',
      'Low borrows High’s priority|Low finishes and releases the lock|High takes the lock and runs|Medium gets its turn',
      ['First', 'Last'],
      'Who has to move before High can?',
      'Without the loan, Medium would run before Low, and High would wait for both. That bug once kept resetting a spacecraft on Mars.',
    ),
  ),
  // Virtual Address Spaces
  457: primer(
    'Every process believes that it has the memory to itself. The addresses it uses are private names, not real places.',
    match(
      'Process A maps its page 1 to frame 7, and process B maps its page 1 to frame 3. Where does each access land?',
      'A writes to page 1=Frame 7|B reads page 1=Frame 3|A opens page 9, which has no mapping=Nowhere, it is a fault',
      'Each process has a map of its own.',
      'Same address, different places. B can’t read A’s data, because no address of B’s leads there.',
    ),
  ),
  458: primer(
    'A segment has a start and a length. An access is fine only if it stays within the length.',
    sort(
      'A segment is 100 bytes long and starts at 400. Which offsets are allowed?',
      'Allowed|Out of bounds',
      '0>0|57>0|99>0|100>1|400>1',
      'The first byte has offset 0. What does the last one have?',
      'Offset 100 would be the 101st byte. This off-by-one is behind a great many crashes, and some famous security holes.',
    ),
  ),
  460: primer(
    'An address has two parts: which page, and where on that page.',
    fill(
      'Pages are 16 bytes long. Take address 37 apart.',
      '37 = [2] × 16 + [5], so it is on page 2, offset 5. If page 2 is stored in frame 6, the real address is [101].',
      '3|21|37',
      'The real address is 6 × 16 plus the offset.',
      'Only the page part gets translated. The offset stays the same, because pages and frames are equally long.',
    ),
  ),
  462: primer(
    'Every page carries permissions. The hardware checks them on each access, not only once at the beginning.',
    sort(
      'What happens on each access?',
      'Goes through|Fault',
      'Read from a read-only page>0|Write to a read-write page>0|Write to a read-only page>1|Run code from a data page marked no-execute>1',
      'Compare what is wanted with what the page allows.',
      'The last one stops a classic attack, in which someone smuggles instructions in as ordinary data and then gets them to run.',
    ),
  ),
  464: primer(
    'A valid address may point to a page that isn’t in memory right now. Then the kernel fetches it, and the program never knows.',
    rank(
      'A program reads a page that is still on disk. Put the events in order.',
      'The processor finds the page missing|The kernel starts reading from disk|The kernel updates the page table|The same instruction runs again',
      ['First', 'Last'],
      'When can the instruction succeed?',
      'The program just sees a very slow instruction. While the disk works, the kernel lets somebody else run.',
    ),
  ),
  // Page Tables and the TLB
  465: primer(
    'A flat page table has a line for every page there could be, used or not.',
    sketch(
      'Pages are 256 bytes. Sketch how the number of table entries grows with the length of the address.',
      '12 bits|13|14|15|16 bits',
      '01259',
      ['Address length', 'Table entries'],
      'It doubles with each extra bit.',
      '16, 32, 64, 128, 256 entries. At 48 bits, a flat table would be hopeless, which is why real ones have several levels.',
      1,
    ),
  ),
  466: primer(
    'Most of an address space is empty. A table with levels doesn’t bother to describe the empty parts.',
    spot(
      'Each cell is a region of memory, and a table is built only for regions in use. Tap the ones that need a table.',
      'code|empty|heap|empty|empty|empty|empty|stack',
      '027',
      4,
      'Skip whatever is empty.',
      'Three small tables instead of eight. In a real 64-bit address space, the savings are astronomical.',
    ),
  ),
  468: primer(
    'Looking up the page table takes several trips to memory. The TLB is a small notebook with the most recent answers.',
    rank(
      'Rank these memory accesses from fastest to slowest.',
      'Translation is in the TLB|TLB misses, and the page is in memory|TLB misses, and the page is on disk',
      ['Fastest', 'Slowest'],
      'What does each one have to do before it gets the data?',
      'The second costs a few extra memory accesses. The third costs a trip to disk, about a thousand times longer.',
    ),
  ),
  469: primer(
    'A TLB has only a few dozen entries. How much memory it covers depends on the size of a page.',
    match(
      'A TLB has 32 entries. How much memory does it cover with each page size?',
      '4 KiB pages=128 KiB|2 MiB pages=64 MiB|1 GiB pages=32 GiB',
      'Multiply by 32.',
      'Same notebook, far more ground covered. That is why databases like huge pages, even though they can waste some memory.',
    ),
  ),
  470: primer(
    'An average time depends on how often things go well. A few slow cases weigh more than you’d expect.',
    fill(
      'A hit takes 10 ns and a miss takes 50 ns. 90% are hits.',
      '0.9 × 10 = [9] and 0.1 × 50 = [5], so the average is [14] ns.',
      '30|60|45',
      'Weigh each time by how often it happens.',
      'One access in ten accounts for more than a third of the time. Improving the hit rate usually beats making hits faster.',
    ),
  ),
  // Demand Paging and Reclaim
  473: primer(
    'A page fault sounds bad, but many are harmless. What matters is whether the disk has to get involved.',
    sort(
      'Which page faults need the disk?',
      'No disk needed|Has to read from disk',
      'First use of fresh, empty memory>0|A page that another process already loaded>0|A page that was swapped out>1|First read of a file nobody has opened>1',
      'Are the contents already somewhere in memory?',
      'The first two are minor faults and take microseconds. The other two are major faults and can take a thousand times longer.',
    ),
  ),
  475: primer(
    'When memory is full, something has to go. First in, first out throws away whatever has been there the longest.',
    fill(
      'Three frames are filled by A, then B, then C. Now A is used again, and then D arrives.',
      'FIFO throws out [A], although it was just used. If A is needed again, [B] has to go.',
      'C|D',
      'FIFO looks only at when a page arrived.',
      'It threw out the most popular page and then had to fetch it again. LRU would have kept A and dropped B.',
    ),
  ),
  476: primer(
    'Least recently used bets on the recent past: what you haven’t touched for a while, you probably don’t need.',
    rank(
      'The accesses were A, B, C, A, D, C. Rank the pages by who has to leave first under LRU.',
      'B|A|D|C',
      ['Leaves first', 'Leaves last'],
      'Find the last time each one was used.',
      'B was used once, long ago. A arrived first, but its second visit made it young again.',
    ),
  ),
  479: primer(
    'Every program has a set of pages it needs right now. If these sets don’t fit in memory together, everything slows to a crawl.',
    sketch(
      'You start more and more programs. Memory is enough for four. Sketch how much work gets done.',
      '1|2|3|4|5|6',
      '257931',
      ['Programs running', 'Work done'],
      'It rises until memory is full. What then?',
      'After the peak it doesn’t level off, it collapses. The machine is busy moving pages in and out. This is called thrashing.',
    ),
  ),
  480: primer(
    'More memory should mean fewer faults. With one famous policy, it can go the other way.',
    match(
      'The accesses are 1 2 3 4 1 2 5 1 2 3 4 5 under FIFO. How many faults are there?',
      '3 frames=9 faults|4 frames=10 faults|5 frames=5 faults',
      'With 5 frames, each page is loaded once and never leaves.',
      'Going from 3 to 4 frames makes it worse. This is Belady’s anomaly, and LRU never does that.',
    ),
  ),
  // Memory Allocation
  481: primer(
    'Free memory in many small pieces isn’t the same as one big piece.',
    sort(
      'The free holes are 3, 4 and 3 KiB. Each request needs one unbroken piece. Which ones fit?',
      'Fits|Doesn’t fit',
      '2 KiB>0|4 KiB>0|5 KiB>1|6 KiB>1',
      'What is the largest hole?',
      'There are 10 KiB free, and a request for 5 fails. It’s like having three single seats when a family wants to sit together.',
    ),
  ),
  482: primer(
    'Several holes are big enough. Which one should you use?',
    match(
      'You need 4 units. The free holes, in order, are 6, 5 and 9. Which hole does each strategy take?',
      'First fit=6|Best fit=5|Worst fit=9',
      'First fit takes the first one that’s big enough, best fit the tightest, worst fit the largest.',
      'Best fit leaves a scrap of 1, which is probably useless. Worst fit leaves a handy 5, but uses up the biggest hole. First fit didn’t have to search at all.',
    ),
  ),
  484: primer(
    'A buddy allocator only hands out sizes that are powers of two. Requests get rounded up.',
    sort(
      'Which block size does each request get?',
      '4 units|8 units|16 units',
      '3 units>0|4 units>0|5 units>1|8 units>1|9 units>2',
      'Find the smallest power of two that is big enough.',
      'The request for 9 gets 16 and wastes nearly half of it. In return, finding and merging free blocks is very quick.',
    ),
  ),
  485: primer(
    'If memory comes in fixed portions, the last portion is rarely full.',
    place(
      'You need 10 KiB, and pages hold 4 KiB each. How much of your memory goes unused?',
      [0, 8, 2],
      ' KiB',
      'How many pages do you need?',
      'Three pages are 12 KiB, so 2 KiB lie idle. Nobody else can use them, because the page is yours.',
    ),
  ),
  487: primer(
    'Asking for memory and using it are two different things. The kernel often waits until you really touch it.',
    match(
      'A program maps 1 GiB and touches three pages of 4 KiB. How big is each number?',
      'Address space reserved=1 GiB|Memory in use=12 KiB|Pages still untouched=262,141',
      'Only touched pages need real memory.',
      'The reservation is a promise. So if you’re looking for a memory leak, watch what is in use, not what has been reserved.',
    ),
  ),
  // Pipes and Communication
  489: primer(
    'A file descriptor is just a small number, like a coat check ticket. It means something only at the desk that issued it.',
    match(
      'What does each number usually stand for in a Unix process?',
      '0=Input|1=Normal output|2=Error messages|3=The first file that you open',
      'Every program starts with three of them already open.',
      'Two programs can both have a descriptor 3 for different files. The number is an index into a private table.',
    ),
  ),
  491: primer(
    'A pipe connects one program’s output to another’s input. If it’s empty, the reader has a decision to make.',
    sort(
      'A reader finds the pipe in each of these states. What happens?',
      'Gets data|Waits|Told that it’s over',
      '12 bytes inside>0|Empty, a writer is still there>1|Empty, all writers are gone>2|4 bytes inside, all writers gone>0',
      'Could more data still arrive?',
      'The leftover bytes get delivered even after the writer is gone. Only an empty pipe without writers means the end.',
    ),
  ),
  492: primer(
    'A pipe holds only so much. When it’s full, the writer has to stop and wait.',
    sketch(
      'A writer adds 3 KiB per second, and a reader takes 1. The pipe holds 8 KiB. Sketch how full it is.',
      '0 s|1|2|3|4|5|6',
      '0257999',
      ['Time', 'Data in the pipe'],
      'It grows by 2 KiB each second until it’s full.',
      'After four seconds, the pipe is full and the writer slows down to the reader’s pace. Nobody had to tell it.',
      1,
    ),
  ),
  496: primer(
    'A reader learns that the data has ended only when every copy of the writing end is closed.',
    spot(
      'The reader hangs, although the producer has exited. Tap the line that is keeping the pipe open.',
      'producer: write end closed at exit|consumer: read end open|parent shell: write end still open|parent shell: read end closed',
      '2',
      1,
      'Who could still write into the pipe, even if they never will?',
      'The kernel can’t know that the shell has nothing to say. Closing pipe ends you don’t need is a rule worth following.',
    ),
  ),
  // Devices and Interrupts
  498: primer(
    'You can keep checking the oven, or you can set a timer. Computers face the same choice with devices.',
    sort(
      'Which way suits each device better?',
      'Keep checking|Get interrupted',
      'A drive that answers in 2 μs, all day long>0|A network card at full load>0|A keyboard>1|A printer>1',
      'How long is the wait, and how often does something happen?',
      'Checking a keyboard a million times a second would be silly. For a device that’s always ready, the interrupt itself would be the slowest part.',
    ),
  ),
  499: primer(
    'An interrupt costs time. So a busy device may wait a moment and report several events at once.',
    match(
      'A card receives 1,000 packets and an interrupt costs 5 μs. How much time goes into interrupts?',
      'One for each packet=5,000 μs|One for every 10=500 μs|One for every 100=50 μs',
      'Count the interrupts first.',
      'The more you bundle, the cheaper it gets, and the longer the first packet of each bundle has to wait.',
    ),
  ),
  500: primer(
    'Copying data byte by byte is a waste of a good processor. With DMA, the device does the carrying.',
    rank(
      'A program reads a block using DMA. Put the steps in order.',
      'The processor tells the device where to put the data|The device writes straight into memory|The device raises an interrupt|The waiting program is woken up',
      ['First', 'Last'],
      'The processor sets it up and then does something else.',
      'The processor takes part at the beginning and at the end. In between, it’s free for other work.',
    ),
  ),
  501: primer(
    'Some devices work on several requests at once. Give them just one at a time and most of the device sits idle.',
    place(
      'A drive handles 4 requests at a time, and each takes 1 ms. How long do 12 requests take if you keep it busy?',
      [0, 12, 3],
      ' ms',
      'How many rounds of four are there?',
      'Three rounds, 3 ms. One after the other, they’d take 12. The drive didn’t get faster. You just stopped wasting it.',
    ),
  ),
  503: primer(
    'Latency is how long one thing takes. Bandwidth is how much gets through altogether.',
    sort(
      'Which one does each complaint concern?',
      'Latency|Bandwidth',
      'The first frame of the video takes ages to appear>0|Each click has a noticeable delay>0|A 50 GB download takes all night>1|Two people streaming at once is too much>1',
      'Is it about a single small thing, or about a large amount?',
      'A truck full of disks has huge bandwidth and terrible latency. Improving one doesn’t automatically help the other.',
    ),
  ),
  // Disks, Flash and RAID
  505: primer(
    'A magnetic disk has to move its arm and wait for the platter to turn. The reading itself is the quick part.',
    build(
      'A disk reads one small block. Which parts add up to the 8 ms it takes?',
      'Moving the arm:4|Waiting for the platter:3|Reading the block:1|Checking the mail:2',
      8,
      ' ms',
      'One of these has nothing to do with disks.',
      'Seven of eight milliseconds are spent getting into position. That’s why disks like to read long stretches in one go.',
    ),
  ),
  506: primer(
    'A disk arm can serve requests in any order. Always going to the nearest saves movement, at someone’s expense.',
    rank(
      'The head is at track 50. Order these requests as “nearest first” would serve them, measured from where the head is each time.',
      '44|71|80|12',
      ['Served first', 'Served last'],
      'From 44, which is nearer: 71 or 12?',
      'After 44, track 71 is 27 away and 12 is 32 away. If new requests keep arriving around 75, poor track 12 could wait forever.',
    ),
  ),
  508: primer(
    'Flash memory can’t overwrite a page. It writes the new version somewhere else and marks the old one as garbage.',
    spot(
      'Page X was updated twice. Here is the flash. Tap the pages that are garbage now.',
      'X, version 1|Y|X, version 2|Z|X, version 3|free',
      '02',
      3,
      'Only the newest version of X counts.',
      'Two stale copies are still taking up space. They can be cleared only by erasing a whole block, together with their neighbors.',
    ),
  ),
  511: primer(
    'With two disks, you can keep everything twice, or have twice the room.',
    sort(
      'You have two equal disks. Which statement fits which setup?',
      'Mirror|Stripe',
      'One disk may die>0|You get the space of one disk>0|You get the space of two disks>1|If either disk dies, data is lost>1',
      'A mirror stores copies. A stripe stores halves.',
      'Striping makes failure more likely, not less: two disks that both have to survive. It’s about speed and space, not safety.',
    ),
  ),
  512: primer(
    'Parity is one extra bit that makes the number of ones even. If a disk is lost, the others can work out what it held.',
    fill(
      'Three data disks and one for parity.',
      'The data are 1, 0, 1, so parity is [0]. Then the second disk dies. The others show 1, 1 and parity 0, so the lost bit was [0].',
      '1|2',
      'The number of ones, parity included, must be even.',
      'One spare disk can stand in for any of the others, but only for one at a time. Lose two, and there are too many unknowns.',
    ),
  ),
  // Files and Directories
  513: primer(
    'A file’s name isn’t part of the file. The directory keeps a list that says which name leads to which file.',
    match(
      'Where is each piece of information kept?',
      'The name “report.txt”=In the directory|The size and the owner=In the inode|The actual words=In data blocks',
      'If a file can have two names, where can’t the names be?',
      'That’s why renaming a huge file is instant. One line in a list changes and the data doesn’t move.',
    ),
  ),
  514: primer(
    'A path is a set of directions. The kernel follows it one step at a time.',
    rank(
      'Put the lookups for /home/lee/report in order.',
      'Start at the root|Look up “home”|Look up “lee”|Look up “report”',
      ['First', 'Last'],
      'Read the path from left to right.',
      'Four steps, and each may need a disk read and a check of permissions. Being locked out of any folder on the way is enough to stop you.',
    ),
  ),
  515: primer(
    'A hard link is a second name for the same file. A symbolic link is a note that says where to look.',
    sort(
      'You delete the original name, “notes.txt”. What happens to each of these?',
      'Still works|Broken',
      'A hard link to it>0|A program that already has it open>0|A symbolic link to it>1',
      'Which of them depends on the name?',
      'The file itself lives on as long as anything still refers to it. The symbolic link only knew the name, and the name is gone.',
    ),
  ),
  517: primer(
    'An inode has room for just a few block addresses. For bigger files, one of them points to a block full of further addresses.',
    fill(
      'Blocks are 4 KiB. An inode has 4 direct addresses, plus one that points to a block with 1,024 more.',
      'Direct: 4 × 4 = [16] KiB. Indirect: 1,024 × 4 KiB = [4] MiB.',
      '20|64|1',
      '1,024 KiB make 1 MiB.',
      'One extra step, and the largest file is over 250 times bigger. Small files, which are the most common, never pay for it.',
    ),
  ),
  519: primer(
    'After reading a file, the kernel keeps a copy in memory. If you ask again, it may not need the disk.',
    spot(
      'A program reads these blocks in order, and memory has room for all of them. Tap the reads that don’t need the disk.',
      'block 1|block 2|block 1|block 3|block 2|block 1',
      '245',
      3,
      'Has the block been read before?',
      'Half of the reads were free. It’s why a program often starts much faster the second time.',
    ),
  ),
  // Journaling and Recovery
  521: primer(
    '“Saved” can mean several things. The data may still be only in memory when the program says it’s done.',
    rank(
      'You save a file. Rank these moments by how safe your data is from a power cut.',
      'Still in the editor|write() has returned|fsync() has returned',
      ['Least safe', 'Safest'],
      'Which step waits for the storage device?',
      'After write(), the data is in the kernel’s memory. That survives a crash of the editor, but not somebody pulling the plug.',
    ),
  ),
  522: primer(
    'Adding a block to a file changes several places on disk. If the power fails halfway, they no longer agree.',
    match(
      'A crash hits while a block is being added. Match what reached the disk with the damage.',
      'Only the data block=The block is there, nobody knows about it|Only the “in use” mark=A block is lost, used by no one|Only the file’s pointer=Someone else may be given the same block',
      'Which one could lead to two files sharing a block?',
      'The third is the dangerous one, since it can destroy another file later on. The second merely wastes some space.',
    ),
  ),
  524: primer(
    'A journal works like a surgeon’s checklist: write down what you’re going to do, then do it.',
    rank(
      'Put a journaled update in the right order.',
      'Write the changes to the journal|Write the commit mark|Copy the changes to their real places|Clear the journal entry',
      ['First', 'Last'],
      'When is it safe to touch the real data?',
      'Whenever the power fails, there’s a good answer. No commit mark: ignore it. Commit mark: do it again from the journal.',
    ),
  ),
  525: primer(
    'After a crash, the journal decides what happened. A commit mark means yes, and anything else means no.',
    sort(
      'The computer restarts and finds these entries. What does it do with each?',
      'Replay|Ignore',
      'Changes and commit mark>0|Changes and commit mark, half already copied>0|Changes, no commit mark>1|Half of the changes, no commit mark>1',
      'Look only for the commit mark.',
      'Copying the same change twice does no harm. Believing in half a change would.',
    ),
  ),
  526: primer(
    'Recovery may itself be interrupted and start over. So replaying a step twice must do no harm.',
    sort(
      'Which journal entries can safely be replayed twice?',
      'Safe|Goes wrong',
      'Set the size to 12>0|Write “cat” at position 40>0|Add 12 to the size>1|Append “cat” at the end>1',
      'Compare one replay with two.',
      'The safe ones describe the result. The others describe a change, and changes add up.',
    ),
  ),
  // Isolation and Virtualization
  529: primer(
    'Unix permissions sort everyone into three groups: the owner, the owner’s group, and the rest of the world.',
    fill(
      'A file’s permissions are rw-r-----. Lee owns it, and Kim is in its group.',
      'Lee can read and [write]. Kim can only [read]. Everyone else gets [nothing].',
      'run|delete',
      'There are three letters for each group: owner, group, others.',
      'Nine letters, three questions, three times. The first group that fits you decides, even if a later one would allow more.',
    ),
  ),
  531: primer(
    'Give a program only what it needs. Then a mistake, or a break-in, can do only so much damage.',
    sort(
      'A worker resizes one photo. What should it get?',
      'Give it|Keep it',
      'Read access to that photo>0|Write access to the output file>0|The whole home folder>1|The network>1|Administrator rights>1',
      'Could it do its job without this?',
      'If a manipulated photo takes over this worker, it can spoil one picture. With administrator rights, it could spoil your year.',
    ),
  ),
  533: primer(
    'A group of processes can be given a time budget. When it’s used up, everybody in the group waits for the next period.',
    place(
      'A group may use 20 ms of processor time in each 100 ms. Four threads run at once on four cores. After how long is the budget gone?',
      [0, 100, 5],
      ' ms',
      'Four threads spend the budget four times as fast.',
      '5 ms of work and then 95 ms of standing still. That explains some mysterious pauses in containers.',
      5,
    ),
  ),
  535: primer(
    'A virtual machine brings its own operating system. A container borrows the one that’s already there.',
    match(
      'Match each layer of isolation with what is shared.',
      'Two processes=The kernel and most of the system’s view|Two containers=The kernel, but each has its own view|Two virtual machines=Only the hardware',
      'How many kernels are running in each case?',
      'The less they share, the harder it is to break out, and the more each one weighs. That’s why containers start in a blink.',
    ),
  ),
  // Diagnose a Running System
  537: primer(
    'When something is slow, find out where the time goes before you try to fix anything.',
    spot(
      'You press a key, and the letter appears 20 ms later. Tap the step that deserves your attention.',
      'keyboard interrupt: 1 ms|editor is woken up: 0 ms|editor waits for a free core: 16 ms|editor draws the letter: 3 ms',
      '2',
      1,
      'Which step takes up most of the time?',
      'The keyboard and the editor are both fine. The editor just can’t get a turn, so something else is hogging the processor.',
    ),
  ),
  538: primer(
    'A processor at 100% isn’t always doing something useful.',
    match(
      'Match each symptom with the likely cause.',
      'Processor busy, no requests finished=Threads spinning on a lock|Processor idle, requests slow=Waiting for a disk or another server|Processor busy, many requests finished=Healthy and fully loaded',
      'Compare how busy it is with how much gets done.',
      'One number can’t tell these apart. You need “how busy” and “how much finished” side by side.',
    ),
  ),
  540: primer(
    'Memory that has been reserved, memory in use and memory that leaks are three different things.',
    spot(
      'Memory in use after each identical round of work, for four servers. Tap the one that is probably leaking.',
      'A: 200, 210, 205, 208 MB|B: 200, 260, 320, 380 MB|C: 200, 500, 510, 505 MB|D: 900, 900, 900, 900 MB',
      '1',
      1,
      'Which one never settles?',
      'C grew once and then stayed, like a cache filling up. D is just big. Only B gains 60 MB in every single round.',
    ),
  ),
  543: primer(
    'A request’s time is made up of working, waiting for a turn, and waiting for something else.',
    build(
      'A request took 20 ms. Which parts were spent waiting and not working?',
      'Computing:2|Ready, but no core free:8|Waiting for the disk:10',
      18,
      ' ms',
      'Take away the time in which it was really computing.',
      '18 of 20 ms were spent waiting. Make the code twice as fast and you’d save a single millisecond.',
    ),
  ),
}
