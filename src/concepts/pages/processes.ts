import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  dial,
  flip,
  lanes,
  lengths,
  lesson,
  lines,
  links,
  loop,
  machine,
  page,
  runs,
  stack,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const processes = [
  lesson(
    [
      page(
        'The question behind the question',
        `*What’s the difference between a process and a thread?* It’s probably the most common opening question of all. Nearly everyone knows a sentence about it. The interesting part is what comes next.

This course works like that. You’ll get the idea first, then the follow-up questions, and in the end, you should be able to explain it to somebody without notes.`,
        talk(
          'Interviewer: Process or thread?|You: Threads share memory, processes don’t.|Interviewer: And how is that enforced?',
        ),
      ),
      page(
        'Two hotels, two rooms 120',
        `*I left it in room 120* only helps if you know which hotel. A [[process]] is like a hotel of its own. Its [[virtual addresses|virtual address]] are room numbers that mean something only in there.

So a process can’t even *name* the memory of another one. There’s nothing to forbid, because there’s no way to ask.`,
        flip(
          'Threads=One process, one map. Address 500 is the same place for **both**.',
          'Processes=Two maps. Address 500 leads to **two different** places.',
          links('Thread 1: 500|Thread 2: 500', 'Frame 8', '0>0|1>0'),
          links('Process 1: 500|Process 2: 500', 'Frame 8|Frame 3', '0>0|1>1'),
        ),
      ),
    ],
    [
      page(
        'Can they share anyway?',
        `Yes, if both want to. The operating system can enter the same [[frame]] in both maps.

It’s the fastest way for two processes to talk. But then you’re also back to all the trouble that threads have.`,
        python(
          `shared_at = {"A": 0x5000, "B": 0x9000}  # try the same for B
pointer = 0x5008  # A wrote this into the shared memory

# For B, it only makes sense if the area starts at the same place.
ok = shared_at["B"] <= pointer < shared_at["B"] + 0x1000
print("the pointer", "works" if ok else "leads B to nowhere")`,
          'Give B the same address: `0x5000`.',
          '0x9000 ~> 0x5000',
          'the pointer works',
        ),
      ),
      page(
        'What an answer sounds like',
        `A good answer has three parts: what it is, why it’s built like that, and what it costs. Without the last one, it sounds like a textbook.

*Processes are isolated because each has its own page table. If one crashes, the others don’t notice. In exchange, starting one and talking between them takes more time than with threads.* That’s ten seconds, and you’ve given them three things to ask about.`,
        table('Part,Example/what,a map for each process/why,crashes stay local/cost,talking is slower'),
      ),
    ],
    [],
    [
      '',
      'Two processes don’t share memory by accident. But they can agree on it. What has to be the same for both, the address or the place it leads to?',
    ],
    [
      'An address means nothing without the process it belongs to.',
      'Two maps can lead to the same place, if both sides agree on it.',
    ],
    'That’s where A’s map leads.|B has a map of its own.|Two maps, one place.',
  ),
  lesson(
    [
      page(
        'The note and the suitcase',
        `You put a suitcase in a locker and write the number on a note. At the end of the day, you throw away your notes. The suitcase is still in the locker.

Local variables are such notes. They’re on the [[stack]] and disappear with the call. The objects themselves are on the [[heap]]. They stay as long as *anyone* has a note with their number on it.`,
        links('Note “bag”|Note “coat”', 'Locker 12|Locker 30', '0>0|1>1', 'Stack|Heap'),
      ),
      page(
        'Follow one call',
        `A function creates a list, puts it into a global list and returns.

The name *t* lived for a microsecond. The list may live for years.`,
        walk(
          'Call=A new piece of the stack. It has room for the name *t*.|Create=A list is made on the heap, and *t* refers to it.|Store=The global list now refers to it as well.|Return=The piece of stack is gone, and *t* with it. **The list is still there.**',
          (i) =>
            links(
              i < 3 ? 't|global' : 'global',
              'The list',
              ['', '0>0', '0>0|1>0', '0>0'][i],
              'Who knows it|Heap',
            ),
        ),
      ),
    ],
    [
      page(
        'And in C?',
        `In Python and Java, you don’t have to think about it. In C, you decide yourself, and you can get it wrong.

That’s a favorite question for jobs with C or C++: *what’s wrong with this function?*`,
        python(
          `keep = False  # C has "static" for this, try True
frame = {"numbers": 7}

if not keep:
    # When the function returns, its desk gets wiped.
    frame = {"numbers": "leftovers of the next function"}
print("still there:" if keep else "found:", frame["numbers"])`,
          'Keep it after the return: set `keep` to `True`.',
          'keep = False ~> keep = True',
          'still there: 7',
        ),
      ),
      page(
        'Which one is faster?',
        `The stack, clearly. Making room there takes a single instruction: move the pointer. On the heap, someone has to search for a free place, and later someone has to clean up.

That’s why it’s good to know what ends up where. But don’t overdo it. Good compilers notice when an object never leaves the function, and put it on the stack for you.`,
        bars('Stack|Heap', [1, 25], 'Nanoseconds for one allocation, roughly'),
      ),
    ],
    [],
    [
      'Local variables disappear when a function returns. The objects they pointed to live on for as long as someone still refers to them.',
      'Go through the steps and always ask: is there still any way to get to the list? When’s the last one gone?',
    ],
    [
      'The name goes, and the object stays, as long as anyone still knows it.',
      'As soon as nobody can reach it, it can be cleaned up.',
    ],
    'Someone’s still holding on to it.|It was only valid in there.|This one, too.|It’s cleared when the function returns.',
  ),
  lesson(
    [
      page(
        'A shared recipe',
        `You and your sister both want your grandmother’s cookbook. Do you photocopy 300 pages? You could also share one, and whenever one of you wants to write something on a page, you copy just that page.

That’s [[copy-on-write]]. When a process is copied with [[fork]], both get the same pages at first. They’re just marked: *don’t write here without asking*.`,
        links('Parent 1|Parent 2|Child 1|Child 2', 'Page A|Page B', '0>0|1>1|2>0|3>1'),
      ),
      page(
        'The moment of the first write',
        `The child wants to change something on page B, which it still shares with its parent.

Neither of them notices anything. Only this first write takes a bit longer than usual.`,
        walk(
          'Write=The child writes to page B. It’s marked, so the kernel gets called.|Copy=The kernel copies this one page.|Map=The child’s map now leads to the copy.|Go on=The write is repeated, and works. Page A is still shared.',
          (i) =>
            links(
              'Parent 1|Parent 2|Child 1|Child 2',
              i < 2 ? 'Page A|Page B' : 'Page A|Page B|Copy of B',
              i < 2 ? '0>0|1>1|2>0|3>1' : '0>0|1>1|2>0|3>2',
            ),
        ),
      ),
    ],
    [
      page(
        'What’s it good for in real life?',
        `The best-known example is Redis, a database that keeps everything in memory.

Mention an example like this, and it’s clear that you don’t just know the definition.`,
        python(
          `fork = True  # try False
gigabytes = 20

# A fork only copies the map. A real copy has to move everything.
seconds = 0.02 if fork else gigabytes * 1.0
print("the database stands still:", seconds, "s")`,
          'Copy it all at once: set `fork` to `False`.',
          'fork = True ~> fork = False',
          'stands still: 20.0 s',
        ),
      ),
      page(
        'What can go wrong?',
        `If the parent changes a lot while the child is still saving, more and more pages have to be copied. In the worst case, you suddenly need twice the memory.

That’s the follow-up question you should expect: *and when is it a bad idea?* The honest answer: when nearly everything’s going to be changed anyway. Then it would have been cheaper to copy it all at once.`,
        bars(
          'Nothing changes|10% changes|All of it changes',
          [20, 22, 40],
          'Gigabytes needed for a 20 GB process',
        ),
      ),
    ],
    [],
    [
      'Copying a big process is quick, because nothing is really copied until someone writes to it. What about the pages that nobody touches?',
      'Each page has 4 KiB. How many *different* pages do you have to write to for 12 KiB?',
    ],
    [
      'You pay for what you change, and not for what you have.',
      'It’s the first write to each page that counts. After that, it’s your own.',
    ],
  ),
  lesson(
    [
      page(
        '“Reserved” isn’t “ready”',
        `You’ve booked a hotel room for the evening. At noon, it isn’t made up yet. Does that mean your booking is invalid? No. It’ll be prepared when you arrive.

Memory works the same way. If a program asks for a gigabyte, it gets a promise. The pages are prepared only when they’re touched. The first touch causes a [[page fault]].`,
        strip('ready|ready|promised|promised|promised', [2], '||touched now||'),
      ),
      page(
        'Three kinds of faults',
        `The kernel is called, and has to find out what’s going on.

Only the last one is an error. So a page fault is completely normal, and there are thousands per second.`,
        tiles(
          'Never used before=The kernel takes an empty frame, fills it with zeros, and enters it. **Quick.**|On the disk=It has to be fetched first. That’s **a thousand times slower**.|Not allowed=The address doesn’t belong to the program. **Segmentation fault**, and it’s over.',
        ),
      ),
    ],
    [
      page(
        'Why filled with zeros?',
        `A new page could just contain whatever happens to be in there. Clearing it costs time, after all.

Security questions like this often hide in ordinary topics. It’s worth keeping an eye out for them.`,
        python(
          `clear = False  # try True
page = ["pass", "word", "1234"]  # from the program before you

if clear:
    page = [0, 0, 0]
# Without clearing, you could read what others left behind.
print("your new page:", page)`,
          'Clear it first: set `clear` to `True`.',
          'clear = False ~> clear = True',
          '[0, 0, 0]',
        ),
      ),
      page(
        'How you notice it',
        `A program starts and is slow for the first few seconds. After that, it’s fast. What’s going on? It might be the many page faults at the beginning, since everything’s being touched for the first time.

You can look it up. The command *time* on Linux shows *minor* and *major* faults: the quick ones, and those with the disk. If the second number is large, you’re running out of memory.`,
        code(
          '$ /usr/bin/time -v ./app\n  Major page faults: 12\n  Minor page faults: 48,213',
          [1],
          'On Linux',
        ),
      ),
    ],
    [],
    [
      'The address is valid, but nothing’s there yet. The program did nothing wrong. So what’s the friendly thing to do?',
      'The hardware notices first. Then someone has to check, prepare and try again. What comes before what?',
    ],
    [
      'A page fault is a question, not an accusation.',
      'Trap, check, map, retry: afterward, nobody can tell that anything happened.',
    ],
  ),
  lesson(
    [
      page(
        'The basement',
        `Nobody throws anything out, because *you might still need it*. After ten years, you can’t get into your basement any more. It isn’t trash in there. It’s things that somebody once decided to keep.

A [[garbage collector]] throws away only what *nobody* can get to. Whatever’s in your basement, it leaves alone. That’s why there are [[memory leaks|memory leak]] in Java and Python, too.`,
        lines('Memory:10 12 14 16 18 20 22 24', 'Days since start', 'GB'),
      ),
      page(
        'Where to look first',
        `Most leaks in such languages come from the same few places.

What they have in common: something lives for a long time, and it’s holding on to things that should live only briefly.`,
        tiles(
          'A global map=Something’s put in with every request, and **never taken out**.|Event listeners=Something signs up for messages and **never signs off**.|A cache without a limit=It’s a leak with **a nicer name**.|A thread that never ends=Everything it knows **stays alive with it**.',
        ),
      ),
    ],
    [
      page(
        'How do you find it?',
        `Memory grows by 1% a day. What do you do?

Interviewers like this kind of question, since there’s no single right answer. They want to see whether you have a plan.`,
        walk(
          'Confirm=Does it really keep growing? Or does it level off at some point?|Snapshot=Take a picture of the heap now, and another one in an hour.|Compare=What’s there more of? 40,000 new sessions?|Trace=Who’s holding on to them? A global map.|Fix=Give the entries an expiry date, and measure again.',
        ),
      ),
      page(
        'Weak references',
        `There’s a clever tool for caches: a *weak* reference. It says: *I know this object, but don’t keep it alive on my account*.

If nobody else needs it, the collector can take it away. The entry disappears from the cache by itself. In Python, it’s *weakref*, and in Java, *WeakHashMap*. You’ll rarely need it, but it’s a nice detail to have up your sleeve.`,
        links('Program|Cache (weak)', 'Photo', '0>0|1>0', 'Who knows it|Object', [0]),
      ),
    ],
    [],
    [
      'A garbage collector frees whatever can’t be reached any more. It can’t tell what you no longer care about. So ask for each one: is there still a way to get to it?',
      'Which of these would make the map stop growing on its own, even if nobody pays attention?',
    ],
    [
      '“Reachable” isn’t the same as “needed”. The collector knows only the first.',
      'A map that only ever grows needs an expiry date or an upper limit.',
    ],
    'Nobody knows it any more.|They only know each other.|The map still knows it.|It’s being used right now.',
  ),
  lesson(
    [
      page(
        'Cooking pasta',
        `You put the water on. Do you stand next to it for ten minutes? You set the table in the meantime. Only a cook who can’t do anything else waits.

A [[thread]] that’s waiting for the disk is off the processor. Another one gets its turn. It’s called a [[context switch]], and it takes a few millionths of a second.`,
        runs('Thread A:cpu disk disk disk disk cpu|Thread B:- cpu cpu cpu cpu -', [], true),
      ),
      page(
        'How many threads are worth it?',
        `A request computes for 5 ms and then waits for 45.

There’s a rule of thumb for this: *cores × (1 + waiting ÷ computing)*. Here, it’s 1 × (1 + 9) = 10.`,
        dial(
          'Threads',
          '1|2|5|*10|20',
          (n) =>
            'With {} thread' +
            (n > 1 ? 's' : '') +
            ' on one core, it’s busy **' +
            Math.min(100, 10 * n) +
            '%** of the time.',
        ),
      ),
    ],
    [
      page(
        'Is more always better?',
        `Why not a thousand threads, just to be safe?

So the size of a pool is always a decision, never a default. If you’re asked for one, ask about the waiting time first.`,
        python(
          `threads = 100  # try 2000

# Each one gets its own stack, whether it does anything or not.
print("memory just for the stacks:", threads * 1, "MB")`,
          'Start `2000` of them.',
          'threads = 100 ~> threads = 2000',
          '2000 MB',
        ),
      ),
      page(
        'Three states',
        `A thread is always in one of three states: *running*, *ready* or *waiting*. If you can draw this, you can explain nearly every question about scheduling.

The arrow that’s missing is the interesting one: nobody goes directly from *waiting* to *running*. When the disk is done, the thread first gets back in line. Then the scheduler decides.`,
        loop('Ready|Running|Waiting'),
      ),
    ],
    [],
    [
      'A thread that waits for the disk doesn’t need the processor. Someone else can have it in the meantime. What share of the 100 ms is really computing?',
      'The disk is done, but someone else is on the core. When’s the first moment that A *could* go on, but can’t?',
    ],
    [
      'Whoever’s waiting for the disk doesn’t use the processor. That’s room for others.',
      '“Could run” and “is running” are two different states.',
    ],
  ),
  lesson(
    [
      page(
        'The counter at the bank',
        `You can count your own money at home. But if you want to move some to another account, you have to go to the counter. You don’t get to go into the vault yourself.

A program is allowed to calculate as much as it likes. For files, networks and new processes, it has to ask the [[kernel]]. That’s a [[system call]].`,
        lanes(
          'Program|Kernel',
          '0 Calculates|0>1 Open this file|1 May they?|1>0 Here, number 3|0 Goes on',
        ),
      ),
      page(
        'What does a trip cost?',
        `Calling a function in your own program takes about a nanosecond.

It’s only a problem if you do it a million times. Then a tenth of a second turns into your whole running time.`,
        lengths(
          'Function:1|System call:100|Context switch:2000',
          'nanoseconds',
          'Asking costs more than doing it yourself.',
        ),
      ),
    ],
    [
      page(
        'Read it in pieces',
        `You read a file, one byte at a time. It has a million bytes.

That’s why nearly every library does this for you. It’s called *buffering*. If someone turned it off, you’ll notice.`,
        dial(
          'Bytes per call',
          '1|64|*4096|65536',
          (n) =>
            'With {} bytes per call, it takes **' +
            Math.ceil(1000000 / n).toLocaleString('en-US') +
            '** calls for a million bytes.',
        ),
      ),
      page(
        'A favorite trap',
        `*Is a system call a context switch?* Many people say yes. It’s not quite right, and that’s exactly why it’s asked.

With a system call, the *same* thread goes on working, only with more rights. With a [[context switch]], a *different* one takes over. A system call can lead to a switch, for example when it has to wait for the disk. But it doesn’t have to.`,
        versus('System call: Same thread; More rights', 'Context switch: Another thread; Own rights'),
      ),
    ],
    [],
    [
      'A program can do sums by itself. What can it only do by asking someone who’s allowed to touch the hardware?',
      'Each trip to the kernel costs the same, whether you bring a lot or a little. How do you get by with two?',
    ],
    [
      'As soon as something outside your own memory is involved, you have to ask.',
      'If each trip has a fixed price, take more with you.',
    ],
  ),
  lesson(
    [
      page(
        'A guest or a neighbor?',
        `You let someone stay in your apartment. If they leave the water running, your floor is ruined. If they live next door, you may hear a splash.

A [[thread]] lives in your apartment, and a [[process]] lives next door. Whenever somebody asks *process or thread?*, translate it into: how much damage may the other one do?`,
        versus(
          'Same process: Quick to talk; Falls together',
          'Own process: Slower to talk; Falls alone',
        ),
      ),
      page(
        'How browsers do it',
        `In the past, a browser was a single process. One broken page, and all your tabs were gone.

It takes more memory, and people complain about that. But hardly anyone would want to go back.`,
        flip(
          'Before=All the tabs in **one** process. One crashes, all of them are gone.',
          'Today=Each site in a process of **its own**. One crashes, and you see a sad face in one tab.',
          machine('Mail|Bank|Broken page', 'ONE Process', 'All gone'),
          machine('Broken page', 'OWN Process', 'One gone'),
        ),
      ),
    ],
    [
      page(
        'How do you decide?',
        `Four questions help. Go through them out loud. That’s what an interviewer wants to hear.

There’s no point total at the end. But if you’ve answered all four, the decision is usually obvious.`,
        story(
          'Trust=Is it my own code, or someone else’s?|Damage=What’s lost if it crashes?|Talking=How much do the two have to exchange, and how often?|Number=Are there three of them, or three thousand?',
        ),
      ),
      page(
        'The third way',
        `Between *right in here* and *next door*, there’s something new. *WebAssembly* runs foreign code inside your own process, but in a cage. It has only the memory that you give it.

That’s how some editors and cloud services run plugins nowadays: nearly as fast as a thread, nearly as safe as a process. If you mention that, say *nearly*. The details make all the difference.`,
        stack('Foreign code|The cage|Your process', 1),
      ),
    ],
    [
      page(
        'What you can explain now',
        `Processes, memory, and who’s allowed to do what: you now have the basics for half of all systems questions.

Up next: what happens when several of them work at the same time? That’s where interviews get exciting.`,
        tiles(
          'Process or thread?=**Own memory** or shared memory.|Stack or heap?=Gone **with the call**, or as long as someone knows it.|What’s a page fault?=A page that has to be **prepared** first.|Is there a leak in Python?=Yes, if something’s **still reachable**.',
        ),
      ),
    ],
    [
      'The plugin may crash, and the text must survive. So how far apart do the two have to be?',
      'The editor starts it, waits for a suggestion, and checks it. What does it check before it changes the document?',
    ],
    [
      'If something is allowed to crash, don’t let it live in your own house.',
      'A suggestion counts only if the document is still the one it was made for.',
    ],
  ),
]
