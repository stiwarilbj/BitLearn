import { python } from '../../run/model.ts'
import {
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lengths,
  lesson,
  loop,
  machine,
  note,
  page,
  runs,
  sim,
  stack,
  steps,
  strip,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const threads = [
  lesson(
    [
      page(
        'Two people in one kitchen',
        `Two processes are like two houses. Two *threads* are like two people in one kitchen. They have the same fridge and the same table. But each follows their own recipe, and each is at a different line.

A [[thread]] is a path through the code. Every process has at least one. If it has several, it can do several things at once.`,
        labels(
          'nest',
          'Process=The house: memory, open files, rights. It’s there once.|Thread=A person in it: a place in the code, registers and a stack of their own.',
        ),
      ),
      page(
        'Why not simply more processes?',
        `If you need two workers, you could start two processes. Sometimes that’s right.

Trust is the price. A thread that goes crazy can damage everything the others are working on.`,
        compare(
          'Two processes=Each has its own memory. They’re safe from each other, but sharing something takes an effort.',
          'Two threads=They share the memory. Exchanging something is as easy as putting it on the table.',
          versus('Process A: Its memory; Its files', 'Process B: Its memory; Its files'),
          stack('Thread 1|Thread 2|Memory and files for both', 2),
        ),
      ),
    ],
    [
      page(
        'What are they good for?',
        `A program with a window usually has one thread that takes care of clicks. Everything that takes long is done by others.

If you forget that and let the clicking thread load a big file, the window freezes. *Not responding*, it says at the top. Now you know what’s behind it.`,
        runs('Window:C C C C C C C|Loader:- L L L L L -'),
      ),
      page(
        'Everyone at one table',
        `Look at a small program with two threads. What do they share?

The rule is simple: if it’s on the table, everyone can see it. If it’s in your head, only you can.`,
        code(
          'results = []          # shared\n\ndef work(n):\n    x = n * n         # one per thread\n    results.append(x)\n\nThread(target=work, args=(3,)).start()\nThread(target=work, args=(4,)).start()',
          [0, 3],
          'One is on the table, one in the head',
        ),
        python(
          `a_gets = 3
b_gets = 4  # try 5

shared = []  # one table for both
for number in [a_gets, b_gets]:
    shared.append(number * number)
# In real life, B may be faster.
print(shared, "or", list(reversed(shared)))`,
          'Give B another number: `5`.',
          'b_gets = 4 ~> b_gets = 5',
          '25',
        ),
      ),
    ],
    [],
    [
      '',
      'Which of these would change for *all* threads if one of them changed it? Leave out whatever describes a single thread’s position.',
    ],
    [
      'Threads share everything in the process except what describes their own progress.',
      'A register belongs to whoever is running. The memory behind it belongs to everyone.',
    ],
    'Everyone in the house can see them.|A file opened by one is open for all.|New objects are created there, for everybody.|Notes about one’s own function calls.|Each one is reading a different line.',
  ),
  lesson(
    [
      page(
        'Notes for the way back',
        `You’re writing a letter. You need a stamp, so you go to the drawer. The drawer is stuck, so you get a screwdriver. Now you have to find your way back: screwdriver, drawer, letter.

A program does the same with functions. For each open call, it puts a note on a pile. When a function is finished, its note is taken off. This pile is the [[stack]].`,
        stack('Fix the drawer|Get a stamp|Write the letter', 0),
      ),
      page(
        'One pile per person',
        `If two people used the same pile, one would take the other’s note. *Fix the drawer? What drawer?*

So each [[thread]] gets its own stack when it’s created. The [[heap]], in contrast, is there for all of them.`,
        walk(
          'Start=Thread 1 calls load(). Thread 2 calls draw().|Deeper=Thread 1 needs open() on top of it.|Return=Thread 2 is done and takes away its only note. The first pile isn’t affected.',
          (i) =>
            table(
              [
                'Thread 1,Thread 2/load,draw',
                'Thread 1,Thread 2/open,–/load,draw',
                'Thread 1,Thread 2/open,–/load,–',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How deep can it get?',
        `The pile isn’t endless. On Linux, a main thread usually gets 8 MB. A function that calls itself without ever stopping fills that up in no time.

The result has given a famous website its name: *stack overflow*.`,
        dial(
          'KB per call',
          '1|*2|8|64',
          (n) =>
            'If each call needs {} KB, the pile is full after about **' +
            (8192 / n).toLocaleString('en-US') +
            ' calls**.',
        ),
      ),
      page(
        'Private, but not locked',
        `Here’s a subtle point. The stacks are separate, but they’re all in the memory of the same process.

If you give another thread the address of one of your notes, it can read and change it. And if your function has returned by then, the note is gone, and something else is lying there. That’s a nasty bug, since it often works for weeks.`,
        strip('Code|Heap|-|Stack 2|-|Stack 1', [3, 5]),
      ),
    ],
    [
      page(
        'A thousand threads',
        `Every thread needs room for its stack. How many can you afford?

There’s a second limit: more threads than cores can’t run at the same moment anyway.`,
        python(
          `threads = 10_000
stack_kb = 8192  # try 64
touched_kb = 16

# Reserved is only a promise. Touched needs real memory.
print("reserved:", round(threads * stack_kb / 1024**2, 1), "GB")
print("really used:", round(threads * touched_kb / 1024**2, 2), "GB")`,
          'Use small ones: set `stack_kb` to `64`.',
          'stack_kb = 8192 ~> stack_kb = 64',
          'reserved: 0.6 GB',
        ),
      ),
    ],
    [
      'Two people can be in the middle of different tasks. What would happen if they put their notes on the same pile?',
      'A already has three frames. Count how many of the ten are left once the space for A is gone.',
    ],
    [
      'Each thread is somewhere else in the code, so each needs its own trail back.',
      'Every nested call takes up space, and the space for it is limited.',
    ],
  ),
  lesson(
    [
      page(
        'A step that isn’t one',
        `There’s a note on the fridge: *milk: 5*. Anna reads the 5, thinks *plus one* and writes 6. That was three steps: read, think, write.

A computer does the same with \`count += 1\`. The value is fetched from memory, increased and written back. In between, the kernel may switch to somebody else at any time.`,
        code(
          'count += 1\n\n# what the processor does:\n#   load  count into A\n#   add   1 to A\n#   store A into count',
          [0],
          'One line, three steps',
        ),
      ),
      page(
        'Two people, one note',
        `Two threads want to add 1 to the same number. In the program, that's one line. For the processor, it's three: read, add, write. You decide who gets to do the next step.

If one thread finishes before the other begins, the count is 2. If both read before anyone writes, one addition is lost. Nobody made a mistake. Both did exactly the right thing, at the wrong moment.`,
        sim('threads', { program: 'count' }, 'Find an order in which the count ends at 1.', 'wrong=1'),
      ),
    ],
    [
      page(
        'How many orders are there?',
        `Two threads with three steps each can be interleaved in 20 ways. Only 2 of them are safe: the ones where a thread does all three steps in one go.

With more steps, it explodes. That’s why you can’t test such bugs away. You try the program a hundred times and always see a good order. The bad one appears at your customer’s.`,
        waffle('Correct:10|One is lost:90'),
      ),
      page(
        'It’s got a name',
        `When the result depends on who’s faster, it’s a [[race condition]]. The word fits: two threads are racing, and your data is at the finish line.

Many languages don’t even tell you when it happens. There’s no error message, just a wrong number.`,
        python(
          `per_second = 10  # try 5000
window = 0.00001  # both steps take ten microseconds

# How often does somebody arrive inside that window?
per_day = per_second * per_second * window * 86400
print("about", round(per_day), "times a day")`,
          'Make it busier: set `per_second` to `5000`.',
          'per_second = 10 ~> per_second = 5000',
          '21600000',
        ),
      ),
    ],
    [
      page(
        'When is it harmless?',
        `Not everything that’s shared is dangerous.

Three conditions have to come together: the data is *shared*, somebody *writes*, and nothing sets the *order*. If you take away one of them, the problem is gone.`,
        tiles(
          'Everyone only reads=Safe. Nobody can be surprised by a change.|Everyone writes to their own place=Safe. There’s nothing to collide with.|One writes, others read=Dangerous. A reader may catch a half-finished change.',
        ),
      ),
    ],
    [
      'The line counter += 1 looks like one step. The machine sees three: load, add, store. Somebody else can get in between them.',
      'If the second thread reads before the first has written, it can’t know about the change. Look for such an order.',
    ],
    [
      'Both threads work with the same old value, so one of the two changes disappears.',
      'The order of the small steps decides, and nobody has promised you an order.',
    ],
  ),
  lesson(
    [
      page(
        'Rewind',
        `You find a wrong number in your program. It should be 1,000, and it says 987. Where did the 13 go?

You can’t see it from the result. But you can put the steps in a row, like a detective with a timeline. Who read what, and when? The trick is always to look at the *reads*.`,
        runs('A:read add - - - save|B:- - read add save -'),
      ),
      page(
        'Step through it',
        `A shared number is 10. A wants to subtract 3, and B wants to add 5. So 12 would be correct.

The mistake wasn’t at the end. It was made when B read an old value.`,
        walk(
          'A reads=A holds 10.|B reads=B holds 10. The harm is done, though everything still looks fine.|A saves=The number is 7.|B saves=The number is 15. The withdrawal has vanished.',
          (i) =>
            note(
              'Account',
              [
                'Balance: 10|A: 10|B: ?',
                'Balance: 10|A: 10|B: 10',
                'Balance: 7|A: done|B: 10',
                'Balance: 15|A: done|B: done',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How bad can it get?',
        `Two threads each count to 1,000, on the same number. Without a race, the result is 2,000. What’s the *worst* it can be?

In practice, you’ll see values like 1,412 or 1,873, different each time. A result that changes from run to run is the best clue there is.`,
        python(
          `times = 3  # try 10, each of two threads adds this often

counter = 0
a = counter  # A reads 0 and falls asleep
for _ in range(times - 1):
    counter += 1  # B adds almost all of its own
counter = a + 1  # A wakes up, and B's work is gone
b = counter  # now B reads, and falls asleep
for _ in range(times - 1):
    counter += 1  # A does the rest
counter = b + 1  # and B wipes that out, too
print("should be", 2 * times, end=", ")
print("is", counter)`,
          'Let each add ten times: `10`.',
          'times = 3 ~> times = 10',
          'should be 20, is 2',
        ),
      ),
      page(
        'Why testing doesn’t help much',
        `On your laptop, each thread may get through its whole work in a single turn. Then nothing overlaps, and all your tests are green.

There are tools that look for races in another way. They watch every access and report when two threads touch the same place without any rule about the order. They find it even if it went well this time.`,
        versus('A test asks: Was the result right?', 'A race detector asks: Could it have been wrong?'),
      ),
    ],
    [],
    [
      'Follow each thread separately. Each one has its own copy of the number 4, and neither knows what the other has.',
      'Six steps in total: two reads, two additions, two writes. The first write comes only after all the thinking is done.',
    ],
    [
      'Two correct additions with the same starting number give one result, not two.',
      'The error happened long before it became visible, namely at the second read.',
    ],
  ),
  lesson(
    [
      page(
        'The last cookie',
        `You look into the jar. One cookie is left. You get yourself a plate. When you come back, the jar is empty.

You did check. But between checking and taking, somebody else was there. This gap has a name in computer science: *check, then act*. It’s one of the most common mistakes with [[threads|thread]].`,
        runs('You:look plate - take?|Ben:- - take -'),
      ),
      page(
        'Closing the gap',
        `The part of the code in which nobody must disturb you is a [[critical section]]. The usual tool for it is a [[lock]]: you lock the door, do your thing and unlock it.

Now, someone who wants the last seat has to wait outside. When they come in, they see the truth.`,
        code(
          'with lock:\n    if seats > 0:\n        seats = seats - 1\n        ok = True\n    else:\n        ok = False\nsend_mail(ok)',
          [0, 1, 2],
          'Check and act, behind one door',
        ),
        labels(
          'row',
          'Check=Inside. The answer must stay true until you use it.|Act=Inside as well. It belongs to the check.|Mail=Outside. It takes long and disturbs nobody.',
        ),
      ),
    ],
    [
      page(
        'Half a lock is none',
        `Here's the last seat again, without any lock. Each thread looks whether it's free, takes it, and prints a ticket. Between looking and taking, there's a gap that's just wide enough for somebody else.

Now suppose you lock the check and the action, but separately. First lock, look, unlock. Then lock, take, unlock. The gap would still be there. It isn't about having locks. It's about what's between *lock* and *unlock*.`,
        sim('threads', { program: 'seat' }, 'Sell the last seat twice.', 'wrong=1'),
      ),
      page(
        'As short as possible, as long as necessary',
        `While you’re in there, everyone else is waiting. So keep out whatever doesn’t belong: writing mail, asking a server, making calculations.

The first question is always *is it correct?* Only then comes *is it fast?*`,
        compare(
          'Too small=Only the action is inside. It’s fast and wrong.',
          'Too large=The mail is inside, too. It’s correct, and everyone waits for the mail server.',
          strip('check|LOCK|act|UNLOCK|mail', [2]),
          strip('LOCK|check|act|mail|UNLOCK', [1, 2, 3]),
        ),
      ),
    ],
    [
      page(
        'It’s everywhere',
        `Once you know the pattern, you’ll see it all over the place. *If the file doesn’t exist, create it.* *If the name is free, register it.* *If there’s enough money, transfer it.*

All three have the same gap. And all three have the same cure: let somebody do both in one step. For a file, the kernel can do that. For the name and the money, the database can.`,
        steps('Is it free?|The gap|Take it'),
      ),
    ],
    [
      'Check first, then act. In between, the world can change. Look for the moment when somebody else has the processor.',
      'A gap between looking and taking is all a second customer needs. Which plan leaves no gap?',
    ],
    [
      'What was true during the check may be false by the time you act.',
      'The lock has to cover the check and the action together, or it protects nothing.',
    ],
    'Still correct at this moment.|What you know is starting to age.|Here the world may change.|By now, it may be too late.|The mistake is passed on.',
  ),
  lesson(
    [
      page(
        'Waiting for a friend',
        `You send a friend to get bread. When do you slice it? *In ten minutes* is a bad plan. Perhaps there’s a line at the bakery. *When they’re back* is a good one.

A [[thread]] that needs the result of another one should do the same. The call for it is [[join]]: sleep until that one is done.`,
        lanes('Main|Worker', '0>1 start|1 Bake|1>0 done|0 Use the result'),
      ),
      page(
        'Three ways to wait',
        `All three programs work on your laptop. Only one works everywhere.

If you see a \`sleep\` in a program that’s supposed to wait for something, be suspicious. It’s nearly always a guess that will be wrong one day.`,
        choose('Sleep one second|Ask in a loop|Join', [
          '{}: too short on a busy day, too long on all the others. **A gamble.**',
          '{}: correct, but the core runs at 100% just to ask *are you done?* **A waste.**',
          '{}: the kernel wakes you as soon as the worker is finished. **That’s the one.**',
        ]),
      ),
    ],
    [
      page(
        'A join is also a promise',
        `There’s more to it than the right moment. Modern processors reorder writes, and another core may see them later than you’d think.

A join settles that too. Everything the worker wrote before its end is guaranteed to be visible afterward. If you wait in some homemade way, you don’t get this promise.`,
        steps('The worker writes 42|The worker ends|join returns|You surely read 42'),
      ),
      page(
        'Several workers',
        `You start four workers. Then you join them one after the other. The first takes 5 seconds, the others 2.

The order in which you wait makes no difference. You need them all anyway.`,
        python(
          `workers = [3, 5, 1]  # seconds each one needs, try 2 for the 5

done_at = 0
for seconds in workers:
    # They all started together, so only the slowest counts.
    done_at = max(done_at, seconds)
print("everything is there after", done_at, "s")`,
          'Make the slowest one faster: `2` instead of 5.',
          '[3, 5, 1] ~> [3, 2, 1]',
          'after 3 s',
        ),
      ),
    ],
    [],
    [
      '',
      'The result has to be written before the worker ends. And the main thread may look only after the wait is over.',
    ],
    [
      'Waiting for an event is better than guessing a time.',
      'After a join you can rely on it: everything that the worker did has happened.',
    ],
    'It’s only a guess about the time.|It’s correct, but it wastes a core.|You’re woken up at the right moment.',
  ),
  lesson(
    [
      page(
        'A new cook for each pizza?',
        `A pizzeria doesn’t hire a new cook per order and let them go afterward. It has three cooks. Orders hang on a rail, and whoever is free takes the next one.

With [[threads|thread]] it’s the same. Creating one takes time and memory. A [[thread pool]] keeps a few around and gives them one job after another.`,
        machine('job|job|job|job', 'POOL of 3', 'done|done|done'),
      ),
      page(
        'How many is right?',
        `It depends on what the jobs do. Do they calculate, or do they wait?

There’s no number that’s always right. But you know now which question to ask.`,
        compare(
          'Calculating=As many as there are cores. A ninth thread on eight cores only takes turns with the others.',
          'Waiting=Many more. If a job waits 90% of the time, ten threads can share one core.',
        ),
      ),
    ],
    [
      page(
        'The line gets longer',
        `Three cooks make 30 pizzas an hour. Then a football game ends, and 40 orders arrive per hour.

The pool protects the kitchen. It doesn’t make it any faster. If the line keeps growing, you need more cooks, or you have to say no at some point.`,
        dial(
          'Hours',
          [0, 6, 1],
          (n) =>
            'After {} hour' +
            (n === 1 ? '' : 's') +
            ', **' +
            10 * n +
            ' orders** are waiting. A new guest waits ' +
            20 * n +
            ' minutes.',
        ),
      ),
      page(
        'A trap in the pool',
        `All three workers are busy, and each one waits for a small extra job that it has just put on the rail. Who’ll do the extra jobs?

Nobody. All the cooks are standing there, waiting for a cook. Programs really do freeze like this. The way out: never let a job wait for another job from the same pool.`,
        loop('Worker waits for job|Job waits for a worker'),
      ),
    ],
    [],
    [
      'What happens to a kitchen if you hire another cook for each order that comes in?',
      'Each worker needs 2 MiB for its stack. How many of them fit into the space?',
    ],
    [
      'A pool sets a limit on how much runs at once, whatever comes in.',
      'The memory decides how many can work. The rest of the jobs simply wait.',
    ],
  ),
  lesson(
    [
      page(
        'Counting votes',
        `A thousand ballots, eight helpers. Would you put a single sheet in the middle, and everyone waits to make their mark? Of course not.

Each one gets a stack, counts it alone and writes down a number. In the end, somebody adds up eight numbers. That’s one of the most important patterns for working in parallel.`,
        machine('7|3|6|4', 'ADD', '20'),
      ),
      page(
        'Sharing is expensive',
        `You could protect the shared counter with a [[lock]]. Then it would be correct, but how fast?

The best lock is the one you don’t need. So first ask: does it have to be shared at all?`,
        lengths(
          'Own counter:1|Shared with a lock:40',
          'seconds',
          'The numbers are typical for a tight loop. Most of the time, the eight threads wait for each other.',
        ),
      ),
    ],
    [
      page(
        'Follow the pattern',
        `It’s always the same five steps. Remember them, and you can speed up many a program.

The only dangerous spot is between *count* and *add*. If somebody adds too early, a part is missing. A [[join]] makes sure that doesn’t happen.`,
        walk(
          'Split=Cut the pile into equal parts.|Count=Every thread counts its own part. Nobody disturbs anybody.|Join=Wait until all of them are done.|Add=One thread adds up the parts.|Publish=Only now may anyone see the result.',
        ),
      ),
      page(
        'What if the parts aren’t equal?',
        `You divide a book by pages. One helper gets the chapter with only pictures and is done in a minute. Another one gets the footnotes.

The slowest part decides when it’s over. So people often cut the work into *many* small pieces, more than there are workers. Whoever is done takes another one.`,
        runs('Big, 1:A A A A A A|Big, 2:B B - - - -|Small, 1:a b c d - -|Small, 2:e f g h - -'),
      ),
    ],
    [
      page(
        'When you do need to share',
        `Sometimes you can’t avoid it. There’s one bank account, one last seat, one printer.

For this, you need tools that work even if two threads arrive at exactly the same moment. How do you build one? That’s the next unit.`,
        tiles(
          'Can everyone work alone?=Then let them, and combine in the end.|Does everyone only read?=Then share it freely.|Must several people change it?=Then you need a **lock** or something like it.',
        ),
      ),
    ],
    [
      'Eight people want to count something together. Do they all have to write on the same piece of paper every time?',
      'The sum can only be formed once all four parts are there. And nobody may see the result before it’s complete.',
    ],
    [
      'If everyone counts for themselves, there’s nothing to fight over until the very end.',
      'The join sits between counting and adding, because a part that isn’t finished would be wrong.',
    ],
  ),
]
