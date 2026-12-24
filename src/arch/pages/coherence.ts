import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  code,
  compare,
  dial,
  flip,
  lanes,
  lengths,
  lesson,
  links,
  page,
  runs,
  sim,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const coherence = [
  lesson(
    [
      page(
        'Two calendars',
        `Two partners each have a calendar. One of them writes: *dinner on Friday*. The other looks into theirs: Friday’s free. And accepts another invitation.

Nobody made a mistake. There were just two copies, and only one was changed. With several cores, each with a [[cache]] of its own, this happens billions of times per second, if nobody does anything about it.`,
        links('Calendar A|Calendar B', 'Dinner|Free', '0>0|1>1', 'Copy|Friday'),
      ),
      page(
        'How it happens',
        `Memory says 3. Both cores read it.

To be clear: this is what it’d be like *without* any protection. Fortunately, the hardware takes care of it. That’s called [[coherence]].`,
        walk(
          'A reads=A has 3 in its cache.|B reads=B has 3, too.|A writes=A changes its copy to 8. B still has 3.|B reads=B looks in its own cache and finds 3. Wrong!',
          (i) =>
            bars(
              'A|B|Memory',
              [
                [3, 0, 3],
                [3, 3, 3],
                [8, 3, 3],
                [8, 3, 3],
              ][i],
              'What each one has (0: nothing)',
              '',
              8,
            ),
        ),
      ),
    ],
    [
      page(
        'Update them, or throw them out?',
        `If A changes something, there are two ways to keep the others from going wrong.

Almost all processors throw them out. Whoever writes once usually writes several more times, and then the messages would be for nothing.`,
        compare(
          'Tell everyone=With each write, the new value is sent to everybody. Even if nobody needs it.',
          'Throw them out=Before the first write, all other copies are declared void. That’s called to **invalidate**.',
        ),
      ),
      page(
        'What the hardware promises',
        `It comes down to two rules. First: only one may write at a time. Second: whoever reads after that gets what was written.

You don’t have to do anything for this, and you can’t turn it off. But it isn’t free. In this unit, you’ll see what it costs, and why a program with eight cores can sometimes be *slower* than with one.`,
        versus('Either: many who read', 'Or: one who writes'),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'The library’s rule',
        `A book in a reading room may be read by ten people at once. But if one of them wants to write in it, everybody else has to give it back first.

For each line, a core remembers which case applies. Three letters are enough: [[Modified|modified]], [[Shared|shared]] and [[Invalid|invalid]]. Together, they’re called *MSI*.`,
        table('Letter,Copies,May I write?/M,only mine,yes/S,several,no/I,none here,no'),
      ),
      page(
        'Three letters, one by one',
        `What does each state tell the core?

It takes only two bits per line. It’s astonishing how little is enough to keep a hundred cores in agreement.`,
        tiles(
          'M, modified=**Only I have it**, and I’ve changed it. Memory is out of date.|S, shared=**Others may have it, too.** It’s the same as in memory.|I, invalid=**I have nothing.** Whatever’s in there doesn’t count.',
        ),
      ),
    ],
    [
      page(
        'How they change',
        `Three cores, one line. Its state changes depending on what a core does, and on what the *others* do. Let core A write first, and then let the others read. What happens to the M?

The unusual thing is that a core can lose something without having done anything itself. As soon as someone else reads, *mine alone* becomes *shared*. And as soon as someone writes, all the other copies are worthless.`,
        sim('cohere', {}, 'Bring all three cores into the state S.', 'sharers=3'),
      ),
      page(
        'One more letter',
        `Real processors usually have a fourth: *E* for *exclusive*. It means that only I have it, but I haven’t changed it.

What’s it good for? Most data is used by a single core. If it first reads something and then writes to it, it’d have to ask the others each time, even though nobody else has it. With E, it knows that and can write right away. One small letter saves millions of messages.`,
        links(
          'S, then write|E, then write',
          'Ask everyone|Go right ahead',
          '0>0|1>1',
          'State|What it costs',
        ),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        '“Everyone out, please!”',
        `The cleaning crew wants to mop the hallway. They call *everyone out, please* and wait until the last person has said *I’m gone*. Then they start. If they began earlier, someone might slip.

It’s like this when a core wants to write. It has to [[invalidate]] the other copies first, and wait until that’s been confirmed.`,
        lanes('Core A|Core B', '0>1 I want to write|1 Mine is void|1>0 Confirmed|0 Writes'),
      ),
      page(
        'What does the wait cost?',
        `A normal write takes one cycle. And one like this?

If two cores keep writing to the same variable, the line flies back and forth like a ball. That’s what makes shared counters so slow.`,
        lengths(
          'Mine:1|Other core’s:80|Other chip’s:250',
          'cycles',
          'Only the first of these is what you’d expect from a write.',
        ),
      ),
    ],
    [
      page(
        'Does it have to wait?',
        `The core has a store buffer, after all. It can put the value in there and go on.

So the wait is mostly hidden. But it’s still there, and in the next unit, it’ll come back to haunt us.`,
        python(
          `list_ = False  # try True
answers_take = 30  # ticks

# The write waits on the list, and the core goes on.
done = answers_take if list_ else 0
print("done in the meantime:", done, "more instructions")`,
          'Put the write on a list: set `list_` to `True`.',
          'list_ = False ~> list_ = True',
          '30 more instructions',
        ),
      ),
      page(
        'Counting with four cores',
        `Four cores are supposed to count something together. The obvious idea: a single counter that everyone adds to.

Then they all wait for the same line, one after the other. In our test, that was *five times slower* than if one core did it all. It’s better if each one counts for itself, and the results are added at the end. That way, they share only once.`,
        bars('1 core|4, shared|4, one each', [1, 0.2, 3.7], 'Speed, measured'),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'Ask the person who changed it',
        `You want to know when the meeting is. The official calendar says 3 p.m. But a coworker moved it a minute ago and hasn’t entered it yet. Whom do you have to ask?

With write-back caches, that’s everyday life. If a line is [[modified]], memory is out of date. The core that has it must answer.`,
        bars('Core A|Memory', [42, 17], 'The same address'),
      ),
      page(
        'Everyone’s listening',
        `How does A know that B is looking for something?

This is called [[snooping]]. Every cache listens in and checks: *do I have that?* It takes a lot of comparisons, but it works without anyone in charge.`,
        walk(
          'B asks=B calls out: “I need address 80.”|A listens=A looks: “I have that one, and I’ve changed it!”|A answers=A sends the 42, faster than memory could.|Both share=A and B now have it as *shared*, and memory gets it, too.',
        ),
      ),
    ],
    [
      page(
        'Memory is too slow anyway',
        `Even if memory were up to date, it’d often be faster to ask a neighbor.

So many processors pass data directly from cache to cache, even when it hasn’t been changed.`,
        lengths('Neighbor:60|Memory:300', 'cycles', 'A neighbor is closer than the store.'),
      ),
      page(
        'What’s happening on your computer now',
        `You type a letter. One core receives it from the keyboard. Another one runs your text editor. A third one draws the window.

The letter moves from one cache to the next, perhaps ten times in all, and it may never even have been in main memory. The caches have become a conversation between the cores.`,
        lanes('Keyboard|Editor|Window', '0>1 k|1 Adds it|1>2 Line 7 is new|2 Draws'),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'The only copy of the manuscript',
        `You’re clearing out your desk. Most of the papers are copies, and the originals are in the archive. Off to the trash. But one sheet has your corrections on it, and they’re nowhere else.

A cache is in the same position. If a line has to go and it’s been changed, it has to be saved first. This is called a *writeback*.`,
        branch('Line has to go{unchanged~Just drop it;changed~Write it back}'),
      ),
      page(
        'Changed, shared or worthless',
        `What has to happen when a line is thrown out? It depends on its state.

So a small mark, two bits, decides whether 64 bytes have to travel or not.`,
        tiles(
          'Modified=**Write it back!** It’s the only correct copy.|Shared=**Just drop it.** The same is in memory.|Invalid=**Nothing.** There wasn’t anything there.',
        ),
      ),
    ],
    [
      page(
        'Two trips instead of one',
        `A new line is needed, and the old one has been changed. So: first write back the old one, then fetch the new one?

You’ll find this trick everywhere: do what somebody’s waiting for first, and tidy up later.`,
        flip(
          'In this order=The core waits for **both** trips.',
          'With a small buffer=The old one is put aside, the new one is fetched first. The core waits for only **one** trip.',
          runs('Old:out out out - - -|New:- - - in in in', [], true),
          runs('Old:- - - out out out|New:in in in - - -', [], true),
        ),
      ),
      page(
        'A question of timing',
        `What if someone else asks for exactly this line while it’s on its way out? It’s no longer in the cache, and not yet in memory.

It’s in the small buffer in between, so that has to be searched as well. Such gaps are the reason why designing these protocols is so difficult. They’re checked by computers, with every possible order of events. A person would surely miss one.`,
        strip('cache|on its way|memory', [1]),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'Two roommates, one notebook',
        `Two roommates share a notebook. One writes the shopping list in it, and the other a diary. They’re on different pages, and have nothing to do with each other. But only one of them can have the book at a time.

So it goes back and forth all day long. That’s [[false sharing]]: two cores want different things that happen to be on the same line.`,
        strip('count A|count B|-|-', [0, 1]),
      ),
      page(
        'How bad is it?',
        `Core A keeps changing x, and core B keeps changing y. They have nothing to do with each other, but both are on the same line. Let them work for a while, and count the messages.

A line apart, nobody's in anybody's way. In our test with 20 million additions, the version side by side was *7 times slower*. That's one of the meanest errors there is. The program is correct, the code looks perfectly fine, and still it crawls.`,
        sim(
          'cohere',
          { split: true },
          'Find an arrangement in which ten writes need only two messages.',
          'actions>=10 messages<=2',
        ),
      ),
    ],
    [
      page(
        'Is it one line or two?',
        `A counter is at byte 40. Where may the other one be, so that they don’t get in each other’s way?

So distance alone isn’t what counts. It’s about whether there’s a *border* in between.`,
        dial(
          'Byte',
          '0|48|56|*64|100',
          (n) =>
            'Byte {} is in line ' +
            Math.floor(n / 64) +
            ', and byte 40 is in line 0. **' +
            (n < 64 ? 'They fight.' : 'They leave each other alone.') +
            '**',
        ),
      ),
      page(
        'How to avoid it',
        `You give each counter a line of its own and leave 56 bytes empty. That feels wasteful, but it’s worth it.

In many languages, there’s a keyword for it. Java programmers write *@Contended*, and in C++, it’s *alignas(64)*. But don’t do it everywhere. Most variables are used by only one thread. It’s only for the few that several threads write to all the time.`,
        code('struct alignas(64) Counter {\n    long value;\n};\nCounter counters[8];', [0], 'C++'),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'Shout, or look it up?',
        `In an office with four people, you just call into the room: *who has the key?* With four hundred, that doesn’t work any more. Then you need a list at the front desk.

[[Snooping]] is calling into the room. A [[directory]] is the list. For each line, it says who has a copy.`,
        links('Line 80|Line 96', 'Core 1|Core 2|Core 3', '0>0|0>2|1>1', 'Which|Who has it'),
      ),
      page(
        'How the noise grows',
        `Each core asks once in a while. With shouting, everyone hears every question.

That’s why shouting is fine for up to eight or sixteen cores. For anything larger, you need a list.`,
        dial(
          'Cores',
          '4|8|*16|64',
          (n) =>
            'If each of {} cores asks all the others once, that’s ' +
            n +
            ' × ' +
            (n - 1) +
            ' = **' +
            (n * (n - 1)).toLocaleString('en-US') +
            '** messages.',
          (n) => bars('Shouting|With a list', [n * (n - 1), n * 3], 'Messages', '', 4032),
        ),
      ),
    ],
    [
      page(
        'What the list costs',
        `A bit for each core, for each line. How much is that?

So people get creative: one bit for four cores together, or only the first few names, and if there are more, everybody’s asked.`,
        python(
          `line = 64  # bytes, try 128
cores = 64

# One bit for each core, for every single line
extra = cores / 8 / line
print("extra memory:", round(100 * extra, 1), "%")`,
          'Use larger lines: `128` bytes.',
          'line = 64 ~> line = 128',
          '6.2 %',
        ),
      ),
      page(
        'Not everyone lives equally close',
        `In a large server, there’s memory in several places. Each processor has some of its own, and can reach that of the others only through a connection.

This is called *NUMA*: *non-uniform memory access*. The same instruction takes 90 nanoseconds, or 150, depending on where the data is. If you ignore it, you’ll wonder why your program is slower on the large server than on your laptop.`,
        links(
          'Core on chip 1|Core on chip 2',
          'Memory 1|Memory 2',
          '0>0|1>1|0>1',
          'Who|Near or far',
          [2],
        ),
      ),
    ],
    [],
  ),
  lesson(
    [
      page(
        'Play it through',
        `Let’s go through it once with another order: B starts with a read.

You need only two rules for this. Whoever writes gets M, and everyone else gets I. Whoever reads gets S, and if someone has an M, that turns into an S.`,
        walk(
          'B reads=A: I, B: **S**. It came from memory.|B writes=A: I, B: **M**. Nobody else had it.|A reads=A: **S**, B: **S**. B had to hand over its new value.|A writes=A: **M**, B: **I**. B’s copy is void.',
          (i) =>
            strip(
              [
                ['I', 'S'],
                ['I', 'M'],
                ['S', 'S'],
                ['M', 'I'],
              ][i].join('|'),
              [],
              'A|B',
            ),
        ),
      ),
      page(
        'The most expensive pattern',
        `You now know all the rules. So turn them around: which pattern makes the most trouble? You have eight reads or writes, and you may spread them over the three cores any way you like.

It's called *ping-pong*. The line has to be handed over every time, because the only correct copy is always at somebody else's place. You'll find it with locks, with counters, and with any flag that two threads keep changing.`,
        sim(
          'cohere',
          {},
          'Cause at least 15 messages with only eight actions.',
          'messages>=15 actions<=8',
        ),
      ),
    ],
    [
      page(
        'A table with all the answers',
        `A coherence protocol is just a table. For each state and each event, it says what to do next. Here’s a part of it.

Real ones have dozens of states, because a lot can happen while a message is on its way. That’s the reason why these tables are among the most carefully checked parts of a chip.`,
        table(
          'I have,I read,I write,Someone writes/M,fine,fine,give it up/S,fine,ask first,give it up/I,fetch it,fetch it,nothing',
        ),
      ),
      page(
        'What it means for your programs',
        `Sharing something that nobody changes is free. A thousand cores can read the same table at once.

It gets expensive when someone writes. So good parallel programs follow a simple rule: *share what’s read, and split what’s written*. It’s true for eight cores on a chip, and also for a thousand computers in a data center.`,
        versus('Cheap: read together; write alone', 'Expensive: write together'),
      ),
    ],
    [
      page(
        'They agree on each address',
        `The caches now behave as if they didn’t exist. At least for a single address.

But what about two? If A first writes x and then y, does B see it in the same order? You’d think so. You’d be wrong.`,
        tiles(
          'M=The **only** copy, and it’s been changed.|S=Several have it, and all may **only read**.|I=**Worthless.** Ask again.|False sharing=Different things on the **same line**.',
        ),
      ),
    ],
  ),
]
