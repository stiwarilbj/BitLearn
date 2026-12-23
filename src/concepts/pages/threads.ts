import { python, js } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  flip,
  labels,
  lanes,
  lesson,
  links,
  loop,
  machine,
  page,
  runs,
  sim,
  stack,
  strip,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const threads = [
  lesson(
    [
      page(
        'Two people, one whiteboard',
        `On the whiteboard, it says *12 guests*. You and I each get a call from someone who’s coming. We both look: 12. We both calculate: 13. We both write it down. Two new guests, and it says 13.

Nobody made a mistake. That’s what makes a [[race condition]] so hard to see. Each of us did everything right, only at the wrong moment.`,
        lanes('You|Board|Me', '1>0 12|1>2 12|0>1 13|2>1 13'),
      ),
      page(
        'It looks like one step',
        `You see a single line, such as *count += 1*. The computer sees three. When you're asked *is this safe?*, translate the line into its steps first. Then you can look for a bad moment in between.

A test won't find it, because the bad order may come up once in a million runs. In an interview, name one order that goes wrong. That's a complete answer, and it sounds a lot better than *it might be a problem*.`,
        sim(
          'threads',
          { program: 'count' },
          'Be the scheduler. Find an order in which one of the two additions gets lost.',
          'wrong=1',
        ),
      ),
    ],
    [
      page(
        'Three ways to fix it',
        `Which one would you take? All three are correct, and each has its price.

For a counter, start with the second one. It’s [[atomic]], and it’s the simplest that’s correct.`,
        tiles(
          'A lock=Only one may do all three steps. **Always works**, but others have to wait.|One atomic step=The hardware does all three as one. **Quickest** for simple counters.|Don’t share=Everyone counts for themselves, and it’s added up **at the end**.',
        ),
      ),
      page(
        '“But Python has the GIL!”',
        `Python lets only one thread run at a time. So nothing can go wrong, right? It’s a popular trap.

The switch can happen *between* two steps. Reading is one, and writing is another. The lock inside Python protects Python, not your counter. It goes well often enough that you believe it’s safe. Then you’re on call one weekend, and learn better.`,
        runs('Thread A:read add - - - write|Thread B:- - read add write -', [], true),
      ),
    ],
    [],
    [
      'One line of code is three steps: read, add, write. Another thread can slip in between any of them. What has to happen before the first write?',
      'B should build on what A has done. So when does B have to read?',
    ],
    [
      'The update gets lost between reading and writing.',
      'If they don’t overlap, nothing can get lost.',
    ],
    'A knows only the 5.|B knows only the 5 as well.|One more than 5.|The same again. A’s work is gone.',
  ),
  lesson(
    [
      page(
        'The fitting room',
        `You take three things into the fitting room and lock the door. You unlock it when you’re done. You don’t lock it while you’re still looking around the store. And you don’t unlock it while you’re half dressed.

A [[lock]] works like that. The part between locking and unlocking is called the [[critical section]]. The art is in choosing where it starts and where it ends.`,
        strip('look|LOCK|check|change|UNLOCK|send', [1, 2, 3, 4]),
      ),
      page(
        'Too narrow, too wide',
        `Both are mistakes, but they show up in very different ways.

The first one is worse, because you don’t notice it. Begin with something that’s correct, and make it faster afterward.`,
        compare(
          'Too narrow=Only the write is locked. Between checking and writing, someone slips in. **Wrong results**, once in a while.',
          'Too wide=An email is sent under the lock. Everyone waits for two seconds. **Right, but slow.**',
        ),
      ),
    ],
    [
      page(
        'How long is it held?',
        `A service gets 100 requests per second. Each one holds the same lock for a while.

Everything over 10 ms can’t work any more. A lock is a line at the checkout with only one register open.`,
        dial(
          'Milliseconds',
          '1|*5|10|20',
          (n) =>
            'If each holds the lock for {} ms, it’s taken **' +
            n * 10 +
            '%** of the time.' +
            (n > 10 ? ' **That can’t work.**' : ''),
        ),
      ),
      page(
        'One lock or many?',
        `A single lock for all bank accounts is simple and correct. But why should Ann wait while Ben is paying?

So you give each account a lock of its own. That’s faster, but it brings a new problem: a transfer needs *two* of them. In which order do you take them? That’s the next lesson, and the most popular follow-up question to this one.`,
        links('Ann pays|Ben pays|Cy pays', 'Lock 1|Lock 2|Lock 3', '0>0|1>1|2>2'),
      ),
    ],
    [],
    [
      'A lock has to cover everything that belongs together. Covering only the write isn’t enough. Which lines make one decision?',
      'What has to stay true between the check and the change? Everything needed for that goes inside, and nothing else.',
    ],
    [
      'Checking and acting belong together. Whatever’s slow stays outside.',
      'As much as necessary under the lock, and as little as possible.',
    ],
    'It’s slow, and nobody else needs it.|This is where it’s decided.|This has to follow without a gap.|Nobody should have to wait for this.',
  ),
  lesson(
    [
      page(
        'After you! No, after you!',
        `Two people meet in a narrow hallway. If both stop and wait for the other to make way, that’s a [[deadlock]]. If both step to the left, then both to the right, then to the left again, that’s a [[livelock]].

And if you never get through because someone more important keeps coming, it’s [[starvation]]. Three words, three pictures. With these, you won’t mix them up again.`,
        versus('Deadlock: Nobody moves', 'Livelock: Everybody moves, nobody gets on'),
      ),
      page(
        'The four conditions',
        `A deadlock needs all four of these at once.

That’s good news: it’s enough to break *one* of them. If you name all four in an interview, say right away which one you’d break.`,
        labels(
          'row',
          'Exclusive=Only one can have it at a time.|Hold and wait=I have one and wait for another.|No taking away=Nobody can take it from me.|Circle=I wait for you, and you wait for me.',
        ),
      ),
    ],
    [
      page(
        'The usual cure',
        `Two transfers at the same time: one from account 1 to account 2, the other from 2 to 1. Each locks the account it takes the money from, and then the other one. Every single transfer is correct.

The cure is a fixed order. Both would lock the smaller account number first, so one gets it, and then the second one as well. The other waits, and that's all. It doesn't matter which order you choose. It only has to be the same for everyone.`,
        sim(
          'threads',
          { program: 'swap' },
          'Choose the steps so that neither of the two can ever go on.',
          'wrong=1',
        ),
      ),
      page(
        'What does it look like in real life?',
        `The server doesn’t answer. The processor is idle. There’s no error in the log. That’s typical for a deadlock: *it’s suspiciously quiet*.

You can have a list of all threads printed out. If two of them have been waiting for a lock for minutes, and each one’s held by the other, you’ve got it. Databases find such circles by themselves, and kick one of the two out.`,
        code(
          'Thread-1 waiting for lock B\n         holds lock A\nThread-2 waiting for lock A\n         holds lock B',
          [0, 2],
          'From a thread dump',
        ),
      ),
    ],
    [],
    [
      'Threads can fail to get anywhere in more than one way, and each has its own name. For each scene, ask: are they moving? And is anyone getting through?',
      'They wait in a circle. If everyone always took the same one first, could a circle still form?',
    ],
    [
      'Standing still, dancing around each other, never getting a turn: three different illnesses.',
      'If everyone goes in the same order, nobody can hold what the other needs first.',
    ],
    'Nobody moves, and nobody lets go.|They move, but only around each other.|The others keep getting ahead.|Nobody waits. The result is just wrong.',
  ),
  lesson(
    [
      page(
        '“Lot full”',
        `At the entrance to a parking garage, there’s a sign: *12 free*. When you drive in, it says 11. When it says 0, the gate stays down until someone drives out.

That’s a [[semaphore]]. A [[lock]] is the special case with a single parking space.`,
        strip('car|car|car|free|free', [3, 4]),
      ),
      page(
        'What do you need it for?',
        `Mostly to protect something *behind* you that can’t handle an unlimited number.

Without a limit, a busy hour turns into an outage. With one, it turns into a line.`,
        tiles(
          'Database connections=The database allows 100. More than that, and it **rejects** you.|Someone else’s API=It allows 10 at a time, or you’ll be **blocked**.|Large files=Each one takes 200 MB of memory. At most **5 at once**.',
        ),
      ),
    ],
    [
      page(
        'What if the wait gets too long?',
        `14 requests come in every second, and the worker can do 10. The line in front of it has room for 60, and it's nearly always full. Whoever joins it waits for several seconds.

A line without an end is a promise that nobody can keep. If it's short, some are sent away at once, and all the others get a quick answer. That's not a failure. It's a decision, and it's better if you make it yourself.`,
        sim(
          'queue',
          { rate: 14, time: 100, room: 60 },
          "You can't afford a second worker. Get the average wait below 250 ms anyway.",
          'wait<250 servers<=1 busy>=140',
        ),
      ),
      page(
        'The place that never comes back',
        `Someone drives in and never out again. Then there’s one place fewer, forever. With programs, that happens if an error occurs before the place is given back.

After a few days, none are left, and everything stands still. That’s why giving it back always belongs in a *finally* or a *with*. If you see an *acquire* somewhere without either, you’ve found something to point out.`,
        code(
          'with parking:       # always given back\n    load(file)\n\nparking.acquire()\nload(file)          # what if this fails?\nparking.release()',
          [0, 4],
          'Python',
        ),
      ),
    ],
    [],
    [
      'A semaphore lets a fixed number in at a time, like a parking lot with a counter at the gate. How many leave each second, so that the next ones can come in?',
      'Three get in, and the rest wait. How many have to arrive so that four are left over?',
    ],
    [
      'The line gets shorter by as many as the lot can hold.',
      'Whoever doesn’t get a place waits. It’s a simple subtraction.',
    ],
  ),
  lesson(
    [
      page(
        '“Fresh bread!”',
        `The baker calls: *fresh bread!* Three people come running. The first one buys the last loaf. The other two stand in front of an empty shelf. Was the call wrong? No. It just isn’t true any more.

Threads wait for such calls with a [[condition variable]]. And they have to look at the shelf *themselves* before they reach out.`,
        lanes('Baker|You|Someone', '0>1 Bread!|0>2 Bread!|2>0 Buys it|1 Looks: empty|1 Waits again'),
      ),
      page(
        'If or while?',
        `It’s a single word, and it’s the most common mistake here.

If you see *if* before a *wait* in an interview, say something. There’s a good chance it was put there on purpose.`,
        flip(
          'With if=You look once and then sleep. After waking up, you **just reach out**.',
          'With while=After waking up, you **look again**. If it’s empty, you go back to sleep.',
          code(
            'with lock:\n    if not shelf:\n        ready.wait()\n    return shelf.pop()   # may fail',
            [1],
          ),
          code(
            'with lock:\n    while not shelf:\n        ready.wait()\n    return shelf.pop()   # safe',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'Why does it need the lock?',
        `The thread looks: empty. It wants to go to sleep. Right at that moment, something arrives, and there’s a call.

That’s why *let go of the lock* and *fall asleep* are a single step. Nobody can slip in between.`,
        python(
          `in_one_step = False  # try True

if in_one_step:
    print("looks and lies down, call comes: wakes up")
else:
    # The call comes exactly between the two.
    print("looks, call comes, lies down: sleeps forever")`,
          'Do both in one step: set `in_one_step` to `True`.',
          'in_one_step = False ~> in_one_step = True',
          'wakes up',
        ),
      ),
      page(
        'Better: don’t build it yourself',
        `Almost every language has a ready-made queue in which all of this is already done right. In Python, it’s *queue.Queue*, and in Java, *BlockingQueue*.

In an interview, you may be asked to build one from scratch. Then show that you know how. But add: *in real life, I’d use the one from the library*. That sentence costs three seconds and sounds like experience.`,
        machine('Producer', 'THE Queue', 'Consumer'),
      ),
    ],
    [],
    [
      'Someone called: *there’s something new!* But the shelf’s empty. Perhaps somebody was faster. What do you do now?',
      'First look, then sleep, then look again. Where is the lock given up, and where is it taken back?',
    ],
    [
      'A wake-up call is a hint, not a guarantee.',
      'Sleeping gives up the lock, and waking takes it back. Then you look again.',
    ],
  ),
  lesson(
    [
      page(
        'One waiter, forty tables',
        `A good waiter takes an order, passes it to the kitchen, and goes on to the next table. They don’t stand in the kitchen until the food’s ready. That’s how one person can look after forty tables.

An [[event loop]] works like this. A single thread starts something, moves on, and comes back when it’s done. Node.js and Python’s *asyncio* are built that way.`,
        loop('Take an order|Pass it on|Next table|Food’s ready'),
      ),
      page(
        'And then one of them carves the roast',
        `At one table, someone wants the roast carved right there. It takes ten minutes.

That’s the weak spot. One slow function, and *everyone* feels it, even those who only want a glass of water.`,
        flip(
          'Only waiting=A hundred requests, each waiting 50 ms: done after about **50 ms**.',
          'Only computing=A hundred requests, each computing for 50 ms: the last one is done after **5 seconds**.',
          bars('Last one done', [50], 'Milliseconds', '', 5000),
          bars('Last one done', [5000], 'Milliseconds', '', 5000),
        ),
      ),
    ],
    [
      page(
        'What does “await” really do?',
        `Many people think that it makes something run in parallel. It doesn’t.

So without a waiting point, there’s no switch. A loop with a million rounds and no *await* in it blocks everything.`,
        js(
          `const order = []
const tea = async () => {
  await null // I'm waiting, others may go on
  order.push('tea')
}
tea() // try await tea()
order.push('toast')
await null
await null
console.log(order.join())`,
          'Wait for the first one: put `await` in front of `tea()`.',
          'tea() // ~> await tea() //',
          'tea,toast',
        ),
      ),
      page(
        'Threads or event loop?',
        `*When would you use which?* It’s a classic. Think about what the program mostly does.

If it’s waiting for thousands of slow connections, a chat server for example, the event loop is hard to beat. If it’s computing, you need real cores, so threads or processes. And if it does both? Then you take a loop for the waiting, and hand over the heavy work.`,
        branch('Mostly doing what?{waiting~Event loop;computing~More cores}'),
      ),
    ],
    [],
    [
      'An event loop is one waiter serving many tables. While they carve a roast at one table, all the others wait. So for each one, ask: is it waiting, or is it working?',
      'There are 80 ms of work in all. How many pieces do you need if none may be longer than 10?',
    ],
    [
      'Waiting doesn’t block anyone. Computing blocks everyone.',
      'The work stays the same, but in between, others get their turn.',
    ],
    'The database is working, not we.|The clock runs by itself.|That’s pure computing.|It’s slow on purpose.',
  ),
  lesson(
    [
      page(
        '“The coast is clear!”',
        `A friend promises to call when the surprise party’s ready. If they call and there’s no cake yet, the call was worthless. You rely on it: *when the phone rings, everything’s there*.

With threads, that isn’t automatic. The processor and the compiler may swap things around if it makes no difference *within one thread*. The other thread may see the flag first, and the cake later.`,
        lanes('Writer|Reader', '0 Bakes the cake|0>1 Ready = true|1 Sees “ready”|1 Is there a cake?'),
      ),
      page(
        'A line that connects',
        `There’s a word for the guarantee: [[happens-before]]. If A happens before B, then B sees everything that A has done.

Without one of these, it isn’t *probably fine*. It’s undefined.`,
        tiles(
          'A lock=Whoever takes it sees everything the last one did **before letting go**.|A volatile or atomic flag=Whoever sees it also sees **what was written before it**.|Starting a thread=It sees everything that happened **before the start**.|Joining a thread=You see everything **it did**.',
        ),
      ),
    ],
    [
      page(
        'A bug you can’t reproduce',
        `A loop is waiting for a flag, and it never ends, although another thread has set it long ago.

In a debugger, it works, because that turns the optimizing off. That’s how you recognize this kind of bug.`,
        python(
          `volatile = False  # really look each time? try True

remembered = False  # looked at once, before the loop
for n in range(1, 100):
    flag = n >= 3  # another thread raises it in round 3
    if flag if volatile else remembered:
        break
print("stops after", n, "rounds" if volatile else "rounds, too late")`,
          'Read it each time: set `volatile` to `True`.',
          'volatile = False ~> volatile = True',
          'stops after 3 rounds',
        ),
      ),
      page(
        'How deep do you have to go?',
        `You don’t have to know every rule of the memory model by heart. Very few people do.

What you should be able to say: *I share data only with a lock or an atomic variable. A plain flag isn’t enough, because the order isn’t guaranteed.* That’s two sentences, and they show that you know where the ice gets thin. If they want more, they’ll ask.`,
        talk(
          'Interviewer: Is a plain boolean enough?|You: No. Nothing guarantees the order.|Interviewer: So what would you use?|You: A lock, or an atomic flag.',
        ),
      ),
    ],
    [],
    [
      'The flag says *ready*. But what does the reader have to be able to count on when they see it?',
      'First the contents, then the flag. And on the other side? First look at the flag, then at the contents.',
    ],
    [
      '“Ready” is a promise about everything that was done before.',
      'If one of the two sides leaves out its part, the promise doesn’t hold.',
    ],
  ),
  lesson(
    [
      page(
        'The last piece of cake',
        `Two people see that there’s one piece left. If both say *I’ll take it* and both walk off, there’s going to be a fight. The solution is simple: whoever has it on their plate has it.

So don’t decide by what you *saw*, but by what you *got*. With concert tickets, flights and hotel rooms, it’s the same.`,
        lanes('Ann|Store|Ben', '1>0 1 left|1>2 1 left|0>1 Mine!|2>1 Mine!|1 Who was first?'),
      ),
      page(
        'One sentence decides',
        `In a database, checking and changing can be a single command.

It’s the same trick everywhere: don’t ask first and then act. *Act, and see if it worked.*`,
        walk(
          'Command=“Take one off, **if** there’s at least one left.”|Ann=It works. 1 row changed. She gets it.|Ben=The condition is no longer true. 0 rows changed.|Answer=The program looks at the number: 1 means *booked*, 0 means *sold out*.',
        ),
      ),
    ],
    [
      page(
        'Three answers that aren’t enough',
        `You’ll hear these again and again. What would you say?

Being able to say *why* something doesn’t work is often worth more than the right solution.`,
        tiles(
          '“I’ll check again right before.”=Someone can still get in **between the check and the booking**.|“I’ll use a lock in my program.”=And what about the **second server**?|“That hardly ever happens.”=With a million users, it happens **every day**.',
        ),
      ),
      page(
        'Begin with the rule',
        `Good candidates don’t begin with the solution. They begin with a sentence: *no seat may ever be sold twice.* This is called an [[invariant]].

After that, everything else is easier. For each idea, you only have to ask: does it still hold? If two servers, a crash or a retry can break it, the idea isn’t good enough. We’ll use this method again and again.`,
        stack(
          'The rule: no seat twice|Who guards it? The database|What if it’s retried?|What if it crashes?',
          0,
        ),
      ),
    ],
    [
      page(
        'Threads in one minute',
        `The unit in four questions.

From threads to something that comes up in *every* interview: how fast is it, and what do you store things in?`,
        python(
          `cpu = 0  # percent, try 100
answers = False

if not answers:
    # Quiet and stuck, or busy and stuck: two very different bugs
    print("first suspicion:",
          "an endless loop" if cpu > 90 else "a deadlock")`,
          'Keep the processor busy: `cpu = 100`.',
          'cpu = 0 ~> cpu = 100',
          'an endless loop',
        ),
      ),
    ],
    [
      'Both have seen the same seat. It’s too late to warn them now. So where can it still be decided who gets it?',
      'There’s one seat. The first one gets it. What has to be true for the second one to get a *no*?',
    ],
    [
      'It’s decided where the seat is kept, not where it’s displayed.',
      'If checking and booking are one step, there’s only one winner.',
    ],
  ),
]
