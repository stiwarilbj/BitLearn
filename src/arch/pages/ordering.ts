import { bars } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  flip,
  guess,
  lanes,
  lengths,
  lesson,
  loop,
  page,
  runs,
  sim,
  strip,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const ordering = [
  lesson(
    [
      page(
        'Two postcards',
        `You’re traveling and send two postcards, one on Monday and one on Tuesday. Your friend gets the second one first. Both arrived, and both are correct. Only the order was different.

Up to now, we’ve only made sure that each card is right. That’s [[coherence]]. In which *order* they arrive is another question, and it’s called [[consistency]].`,
        lanes(
          'You|Your friend',
          '0 Monday: card 1|0 Tuesday: card 2|0>1 Card 2 arrives|0>1 Card 1 arrives',
        ),
      ),
      page(
        'Why would anything be out of order?',
        `The processor carries out your program faithfully, doesn’t it? It does. But there are three places where the order can change.

From inside, everything looks right. Only another core, looking in from outside, can notice.`,
        tiles(
          'Store buffer=A write **waits** in there while the next read goes ahead.|Different lines=One’s already here, and the other **has to be fetched**.|The compiler=It swaps lines if **your thread** doesn’t notice the difference.',
        ),
      ),
    ],
    [
      page(
        'The contract',
        `So there has to be an agreement: which orders can happen, and which can’t? This is called the [[memory model]].

That’s why there are programs that run for years on a laptop and then fail on a phone. The error was always there. It was just never visible.`,
        flip(
          'Strict: Intel and AMD=Almost everything stays in order. Only a read may overtake an earlier write.',
          'Loose: Arm=Nearly anything may be swapped, unless you say otherwise. That makes the chip simpler and saves power.',
        ),
      ),
      page(
        'When do you need this?',
        `Rarely, to be honest. If you use locks or queues from a library, someone else has already thought about all of it.

It gets interesting when you share something *without* a lock. Then you’re on thin ice, and even experts fall in. In this unit, you’ll learn how to recognize the ice.`,
        branch('Do threads share it?{no~No problem;yes~Is there a lock?{yes~No problem;no~Careful!}}'),
      ),
    ],
    [],
    [
      'One question is about a single address. The other is about the order of two different ones. Does an answer to the first settle the second?',
      'Go through each question and count: how many different addresses does it mention? Coherence covers only one at a time.',
    ],
    [
      'Agreeing on one thing doesn’t mean agreeing on the order of two.',
      'As soon as a second address comes into play, coherence no longer helps.',
    ],
  ),
  lesson(
    [
      page(
        'Two decks of cards',
        `You have two small decks of cards and shuffle them together. The cards of the first deck stay in their order, and so do those of the second. But how they’re mixed is up to chance.

If you imagine several threads like this, as one single deck, that’s called [[sequential consistency]]. It’s how most people think about it anyway.`,
        runs('One order:A1 B1 B2 A2 B3', [], true),
      ),
      page(
        'How many ways are there?',
        `Two threads with two steps each. How many different decks are possible?

With ten steps each, it’s 184,756. No one can test all of these. That’s why such errors turn up only once in a million runs.`,
        dial(
          'Steps in each thread',
          '1|*2|3|5|10',
          (n) =>
            'With {} step' +
            (n > 1 ? 's' : '') +
            ' each, there are **' +
            { 1: 2, 2: 6, 3: 20, 5: 252, 10: 184756 }[n]?.toLocaleString('en-US') +
            '** possible orders.',
        ),
      ),
    ],
    [
      page(
        'Going through all of them',
        `Two threads add 1 to the same number, with three steps each. That makes 20 possible orders. You can play them all through by hand, and the simulator remembers which ones you've already had.

If you know every possible order, you know everything that can happen. For small programs, that's the best method there is. Here, only 2 of the 20 are right: one thread first, and then the other.`,
        sim(
          'threads',
          { program: 'count' },
          'Try three different orders, and let at least two of them go wrong.',
          'tried>=3 broken>=2',
        ),
      ),
      page(
        'Who invented it?',
        `In 1979, Leslie Lamport wrote a paper that’s only two pages long. In it, he described what a correct computer with several processors should look like. This idea is still what everything’s measured by.

Then came the disappointment: hardly any real computer keeps to it. It’d be too slow. So today’s question is: how do you get the illusion back when you need it?`,
        versus(
          'What you imagine: one step after the other',
          'What’s really there: buffers, caches, shortcuts',
        ),
      ),
    ],
    [],
    [
      'Threads can interleave in many ways. But each thread’s own steps stay in order. So you only have to check one thing: does X come before Y?',
      'X, then Y: that’s fixed. How many slots are there for Z, and which one is in between?',
    ],
    [
      'It isn’t about Z at all. It’s only about X and Y staying in order.',
      'There’s exactly one place between the two.',
    ],
    'X is before Y.|X is before Y, with Z in between.|X is before Y, and Z is first.|Y is before X. A never does that.|Y is before X here, too.',
  ),
  lesson(
    [
      page(
        '“I told you!”',
        `You’ve written a message to your roommate and put it on the table. For you, it’s clear: they know. But they’re still at work and know nothing about it.

A processor is in the same situation. It’s written something, and the value’s still in its [[store buffer]]. It already counts on it. The others don’t know about it yet.`,
        lanes(
          'Core A|Core B',
          '0 Writes 5 (buffer)|0 Reads: 5|1 Reads: 0|0>1 Buffer is emptied|1 Reads: 5',
        ),
      ),
      page(
        'How long does it last?',
        `Usually, it’s only a moment. Values are passed on as fast as the cache can take them.

So it’s nearly always over before anybody looks. *Nearly* always.`,
        guess(
          'How long does a value typically wait?',
          'About a second=That’d be billions of cycles.|*A few to a few hundred cycles=Yes. It depends on whether the line is there, or whether another core has it.|Until the program ends=No. It’s emptied all the time, on its own.',
        ),
      ),
    ],
    [
      page(
        'Why not just wait?',
        `You could make the core wait after each write until everyone’s seen it. Then there’d be no confusion.

Every tenth instruction is a write. So people prefer the speed, and take the confusion in small doses.`,
        lengths(
          'With a buffer:1|Waiting each time:80',
          'cycles',
          'A write should be done in one cycle, not in eighty.',
        ),
      ),
      page(
        '“Now, please!”',
        `Sometimes, you do have to be sure. For that, there’s a [[memory fence]]. It’s an instruction that says: *don’t go on until everything I’ve written is visible*.

It costs 20 to 50 cycles, about as much as a small detour. That’s why it isn’t set everywhere, but only where it matters. The art lies in finding these places.`,
        code('x = 1\nFENCE     # wait until it’s visible\nr = y', [1]),
      ),
    ],
    [],
    [
      'A write doesn’t reach the other cores at once. It waits in a small buffer first, and only its own core can see it there. So where does each one look?',
      'A sees the 1 immediately, because it’s in its own buffer. When does B see it as well?',
    ],
    [
      'For a short time, there are two truths.',
      'From the moment the buffer’s been emptied, everyone agrees.',
    ],
    'It looks in its own buffer first.|It can’t see into A’s buffer.|Now it’s there for everyone.',
  ),
  lesson(
    [
      page(
        'Both say: “after you”',
        `Two people want to go through a door. Each one says *I’m going* and then looks to see if the other said it, too. If you both speak and look at the same moment, but the sound takes a second to arrive, neither hears the other. And you bump into each other.

It’s the same with two cores. Each one writes something, and then looks at what the other has written.`,
        lanes(
          'Core A|Core B',
          '0 Writes: A wants in|1 Writes: B wants in|0 Reads: B is quiet|1 Reads: A is quiet|0>1 Too late',
        ),
      ),
      page(
        'This used to work',
        `For decades, this idea was used to build locks: *I want in. Do you want in, too?* Each thread raises its flag and then looks at the other one. In every order you can think of, at least one of them should see a 1.

But a flag that's been raised stays in the store buffer for a while, and nobody else can see it there. So both look, both see a 0, and both go in. It's in every textbook, and it's correct on paper. On a modern processor, it needs a fence.`,
        sim(
          'threads',
          { program: 'flags' },
          'Let both threads see a 0, and send the buffers only after that.',
          'wrong=1',
        ),
      ),
    ],
    [
      page(
        'With a fence',
        `What if each of them waits after writing until its flag is visible to everyone?

It’s only one instruction, and it makes the difference between *usually right* and *right*.`,
        flip(
          'Without a fence=Write, look. The writes may still be on their way. **Both may get in.**',
          'With a fence=Write, **wait**, look. At least one of them sees the other’s flag.',
          runs('A:write look - -|B:write look - -|Visible:- - A B', [], true),
          runs('A:write fence look -|B:write fence look -|Visible:- A,B - -', [], true),
        ),
      ),
      page(
        'Try it yourself?',
        `You can actually see this on your own computer. A small program with two threads repeats it a million times and counts how often both read 0.

We tried it on a normal server: 29,756 times in a million, so about 3 in 100. With a fence in between, it was exactly 0. A tiny change in timing can make it far rarer, though, and then it slips through every test.`,
        waffle('As expected:97|Both read 0:3'),
      ),
    ],
    [],
    [
      'Two threads each write one variable and then read the other. Whoever reads last: what has already happened by then?',
      'The 1s are still in the buffers. When does each core have to read so that it still gets a 0?',
    ],
    [
      'In a single order, at least one of them has to see a 1.',
      'Both are quick to read, and both 1s arrive too late.',
    ],
    'Both wrote before anyone read.|B came second.|A came second.|One of the reads has to be last.',
  ),
  lesson(
    [
      page(
        'The package and the text message',
        `You put a package outside a friend’s door and text them: *it’s there*. If you send the text first and the package later, they open the door and find nothing.

The order matters. First the contents, then the flag. That’s how nearly all handovers between threads work.`,
        lanes('Writer|Reader', '0 Writes the data|0>1 Flag is up|1 Sees the flag|1 Reads the data'),
      ),
      page(
        'Two words for one contract',
        `You need something on both sides to keep the order.

They’re weaker than a full [[memory fence]], and cheaper. On Intel processors, they cost nothing at all, because it’s the normal case there anyway.`,
        tiles(
          'Release=For the writer: **everything I did before** this has to be visible first.|Acquire=For the reader: **everything I do after** this really happens after it.',
        ),
      ),
    ],
    [
      page(
        'What if one of them is missing?',
        `The writer does everything right: first the data, then the flag. But the reader forgets their part of the contract.

It’s a handshake, and that takes two.`,
        guess(
          'What can happen without the acquire?',
          'Nothing, the writer did it right=That’s only half of the contract.|*The reader may have read the data too early=Yes. The processor read ahead, before it looked at the flag, and got something old.|The flag is never seen=It is seen. But that isn’t enough.',
        ),
      ),
      page(
        'You’ve been using it all along',
        `Every lock contains exactly this. When it’s opened, there’s a [[release]] inside. When it’s closed, there’s an [[acquire]].

That’s why whoever gets the lock sees everything that the last one did. You never had to think about it, because somebody else did, and put it into the lock. That’s the best argument for using ready-made building blocks.`,
        code('lock()      # acquire inside\nbalance += 50\nunlock()    # release inside', [0, 2]),
      ),
    ],
    [],
    [
      'To hand over a message, write it first and raise the flag afterward. The reader looks at the flag first. What if one of them did it the other way around?',
      'Two things have to stay in order on each side. What does the writer do first, and what does the reader do last?',
    ],
    [
      'The flag is a promise: whoever sees it will also find the message.',
      'Release on one side and acquire on the other. One without the other is no use.',
    ],
    'It has to be there before anyone’s told.|Everything before it is now visible.|From here on, reading is safe.|It’s guaranteed to be complete.',
  ),
  lesson(
    [
      page(
        'The last cookie',
        `Two children look into the jar at the same time. Both see: *there’s one left*. Both reach in. One of them is disappointed.

The mistake is in the gap between *looking* and *taking*. If it could be done in one motion, it couldn’t happen. That’s what [[atomic]] means: as one piece, with no gap.`,
        runs('Child 1:look - take -|Child 2:- look - take', [], true),
      ),
      page(
        'A lost dollar',
        `An account has 100 dollars. Two transfers of 10 dollars arrive at the same time.

That’s a [[race condition]]. No error message, no crash. There are just 10 dollars missing.`,
        walk(
          'A reads=100.|B reads=100 as well.|A writes=100 + 10 = 110.|B writes=100 + 10 = 110. A’s transfer is gone!',
          (i) => bars('Account', [[100], [100], [110], [110]][i], 'Dollars', '', 120),
        ),
      ),
    ],
    [
      page(
        'How does the hardware do it?',
        `The core has to be sure that nobody gets in between. It already has everything it needs for this.

It costs about 20 cycles, more if the line has to be fetched first. That’s a lot for an addition, but cheap compared with a lock.`,
        guess(
          'How can it be done?',
          'All other cores are stopped=That would be far too expensive.|*It holds on to the line until it’s done=Yes. It gets it as *modified*, does all three steps, and only then answers the others.|It’s repeated until it’s right=Some chips really do it like that, but this is the more common way.',
        ),
      ),
      page(
        'How often does it go wrong?',
        `Two threads each add one to a counter, a million times. In the end, it should say 2,000,000.

Without atomic instructions, about 1,150,000 came out in our test. And each time, it’s a different number. With *one* addition instead of a million, it nearly always works. That’s why you’ll only find this error when a lot of people are using your program.`,
        bars('Atomic|Not atomic', [2, 1.15], 'Millions counted, measured'),
      ),
    ],
    [],
    [
      'Adding one consists of a read, an addition and a write. Unless they’re welded together, someone can slip in between. What if both read the 5?',
      'Both should count. So what must never happen between one core’s read and its write?',
    ],
    [
      'With separate steps, an update can get lost without a trace.',
      'If the three steps are one, it doesn’t matter who’s first.',
    ],
  ),
  lesson(
    [
      page(
        '“If nobody’s changed it…”',
        `You’re editing a shared document. Before you save, the program asks: *is it still the version you opened?* If yes, it’s saved. If not, someone was faster, and you have to look at it again.

There’s an instruction that does just that, in a single step. It’s called [[compare-and-swap]], or *CAS*. You say what you *expect*, and what you want there *instead*.`,
        branch('Still what I expect?{yes~Swap it;no~Leave it, tell me}'),
      ),
      page(
        'Two possible outcomes',
        `There’s a 20 in memory. Two threads try their luck, and only one of them has the right picture.

Nobody has to wait, and nobody has to lock anything. You just try it.`,
        compare(
          'CAS(expect 20, new 21)=It matches. Now it’s **21**. Answer: *it worked*.',
          'CAS(expect 19, new 20)=It doesn’t match. It stays **20**. Answer: *it’s 20*.',
          bars('Before|After', [20, 21], 'In memory'),
          bars('Before|After', [20, 20], 'In memory'),
        ),
      ),
    ],
    [
      page(
        'One instruction for everything',
        `With CAS, you can build nearly anything: counters, queues, locks, lists.

It’s been proven: with this one instruction, any shared data structure can be built without locks. With plain reading and writing, you can’t.`,
        walk(
          'Read=What does it say now? 20.|Calculate=What should it say? Whatever I like, for example 20 × 2.|Try=CAS: if it still says 20, put in 40.|Failed?=Somebody was faster. Start again from the top.',
        ),
      ),
      page(
        'The trap: same, but not the same',
        `You read an A. Then someone turns it into a B, and back into an A. Your CAS says: *it’s an A, all’s well*. But something did happen in between.

With numbers, it doesn’t matter. With pointers, it can be fatal: the address is the same, but something else is there now. It’s called the *ABA problem*. The usual cure is a counter next to it that goes up with every change.`,
        strip('A|B|A', [1], 'you read|someone else|you check'),
      ),
    ],
    [],
    [
      '“I think it says 4. If so, put this in.” But it says 6. What’s the honest answer?',
      'The value in memory is given. What do you have to expect so that the swap goes through?',
    ],
    [
      'If you were wrong, nothing happens. That’s what makes it safe.',
      'The swap goes through only if your picture of the world is still right.',
    ],
  ),
  lesson(
    [
      page(
        'Try, look, try again',
        `You want to make a restaurant reservation online. You choose the table by the window, click, and see: *just taken*. So you don’t click on the same one again. You look at what’s free *now*, and choose anew.

A loop with [[compare-and-swap]] works in exactly this way.`,
        loop('Read|Calculate|CAS|Failed?'),
      ),
      page(
        'One round of it',
        `The counter is at 30. Two threads want to add one, and B is faster.

Nothing was lost, and nobody was locked out. A only had to go around once more.`,
        walk(
          'A reads=30. It wants to write 31.|B is faster=Now it says 31.|A tries=CAS: expect 30? No, it’s 31. **Failed.**|A again=It calculates 31 + 1 = 32.|A tries=CAS: expect 31? Yes. **32.** Both have counted.',
          (i) => bars('Counter', [[30], [31], [31], [31], [32]][i], '', '', 32),
        ),
      ),
    ],
    [
      page(
        'Could this go on forever?',
        `What if somebody’s always faster?

In practice, you wait a little longer after each failure. That gives the others a chance to finish, and it’s the same trick that Wi-Fi uses.`,
        guess(
          'Is that possible?',
          'No, everyone gets their turn=There’s no line, so nobody’s guaranteed a turn.|*For one, yes. For all of them, no=Yes. If I fail, it’s because someone else succeeded. So there’s always progress, just not always for me.|Yes, everything can come to a standstill=That happens with locks, but not here.',
        ),
      ),
      page(
        'Lock or no lock?',
        `Without a lock, nobody can hold everyone up. If a thread is paused in the middle of it, the others carry on. With a lock, they’d all be waiting.

But it’s much harder to write correctly. The usual advice: use a lock, until you’ve *measured* that it’s the problem. And then take a ready-made structure from a library that was written by someone who does nothing else.`,
        versus('Lock: Simple; One can block all', 'Without: Hard; Someone always gets on'),
      ),
    ],
    [
      page(
        'How to agree',
        `Eight cores, and none of them sees the same thing at the same time. And still it works.

You now know how to keep a handful of cores in agreement. What if you have ten thousand of them that all do the same?`,
        tiles(
          'Store buffer=Makes writes fast and **late**.|Fence=**Wait** until it’s visible.|Release and acquire=First the **contents**, then the flag.|Atomic=Three steps in **one piece**.',
        ),
      ),
    ],
    [
      'It was at 10, but now it’s at 11. What’s the 11 that this thread has calculated worth now?',
      'First the other one gets in between. Then comes the attempt, the failure, and the second try. What’s it based on?',
    ],
    [
      'After a failure, you don’t just try again. You calculate again.',
      'Both additions count, even though one of them needed a second attempt.',
    ],
  ),
]
