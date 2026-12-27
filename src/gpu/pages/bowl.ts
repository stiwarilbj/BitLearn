import {
  cheat,
  choose,
  code,
  columns,
  compare,
  crew,
  dial,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  strip,
  table,
  tables,
  tiles,
  versus,
  walk,
  waffle,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1893: lesson(
    [
      page(
        'One shelf, many hands',
        `The shelf in the room is quick, and everybody can use it. That’s what makes it dangerous. Lio puts stone 5 down and wants to pick up stone 6, which the person on the right is about to bring. But is it there yet?

People don’t work equally fast. One crew has just been called, the other one is waiting for a trolley. If Lio reaches out too early, there’s nothing there, or an old stone from the last job. Lio takes it anyway, and nobody notices.`,
        crew(
          'sun# Already there:0-9 14-20 25-31|coral# Still on the way:10-13 21-24',
          'The shelf at the moment when Lio reaches out',
        ),
      ),
      page(
        'Everybody here?',
        `In CUDA, there’s a line that settles this: \`__syncthreads();\`. Whoever gets there stops. When the last one of the block has arrived, all of them go on together. Such a meeting point is called a [[barrier]].`,
        walk(
          'Working=Everybody puts their stone on the shelf, at their own pace.|The first ones arrive=They stop at the line and wait.|The last one arrives=Now everything is on the shelf, for sure.|Go on=All of them take what they need.',
          (i) =>
            crew(
              [
                'blue# Working:all|sun# At the line:',
                'blue# Working:3 9 14-20 28|sun# At the line:0-2 4-8 10-13 21-27 29-31',
                'blue# Working:|sun# At the line:all',
                'leaf# Taking:all',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where to put it',
        `There’s one simple rule. If somebody has written on the shelf and somebody else is going to read it, the line belongs in between. Not before both, and not after both.

If the block then uses the shelf again for the next tile, you need one more: everybody has to be done reading before the old stones are overwritten. So in a loop, you often see it twice.`,
        code(
          `shelf[me] = wall[i];
__syncthreads();              // all have put
sum = shelf[me] + shelf[me + 1];
__syncthreads();              // all have taken
shelf[me] = sum;`,
          [1, 3],
        ),
      ),
      page(
        'All of them, or nobody',
        `The barrier counts heads. If only some people of the block come to it, the others wait for them until the building is torn down. Look at which \`if\` is fine.`,
        choose(
          'if (blockIdx.x == 0)|if (threadIdx.x < 10)',
          [
            'With {} around the barrier, everything is fine: all threads of block 0 go in, and in the other blocks, nobody does.',
            'With {} around the barrier, ten people wait for 54 others who will never come. The kernel hangs.',
          ],
          (i) =>
            crew(['leaf# At the barrier:all', 'sun# At the barrier:0-9|coral# Never come:10-31'][i]),
        ),
      ),
    ],
    [
      page(
        'What it costs',
        `A barrier isn’t expensive in itself, only a few beats. What it costs is the waiting for the slowest one. If one crew has to fetch a trolley and the others don’t, seven crews look at the ceiling.

So bring the work to a similar length before a barrier, and don’t put one in just to be safe. If nobody reads what somebody else has written, there’s nothing to wait for.`,
        shifts(
          'Crew 0:0-3 ;3-9? waits;9-12 |Crew 1:0-9 fetches a trolley;9-12 |Crew 2:0-4 ;4-9? waits;9-12 ',
          'beats',
          '9 barrier',
          'The slowest one sets the pace',
          12,
        ),
      ),
    ],
  ),
  1894: lesson(
    [
      page(
        'Forty-one stones',
        `There’s a note on the bowl, and it says 41. Lio brings a stone, reads 41, thinks “42” and writes that down. At the same moment, somebody on the other side brings a stone, reads 41 as well, and also writes 42.

Two stones came, and the note went up by one. Neither of them has made a mistake. The plan was wrong, because reading, adding and writing are three steps, and anybody can come in between. It’s called a [[race condition]].`,
        story(
          'Lio reads=The note says 41.|The other one reads=The note still says 41.|Both write 42=Two stones came, and one is counted.',
        ),
      ),
      page(
        'Here, it happens every time',
        `On a normal computer, such a mistake is rare, and that’s why it’s so hard to find. In a crew, it isn’t rare at all: 32 people read at the same call, and they write at the same call.`,
        dial(
          'People at the same bowl',
          [1, 32, 32],
          (n) =>
            `{} people of a crew each add one. Without protection, the bowl has **1** more at the end.` +
            (n > 1
              ? ` ${n - 1} ${n === 2 ? 'stone is' : 'stones are'} lost.`
              : ' With only one, nothing goes wrong.'),
          (n) => ({
            art: 'crew' as const,
            wide: 32,
            say: '',
            rows: [
              { name: 'Counted', on: [0], tone: 'leaf', say: '' },
              {
                name: 'Lost',
                on: Array.from({ length: n - 1 }, (_, i) => i + 1),
                tone: 'coral',
                say: '',
              },
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'One step that can’t be split',
        `The way out is a command that does all three in one go, right in the memory. Nobody can come in between, because there’s no in-between. That’s an [[atomic]] operation, and in CUDA, it looks like \`atomicAdd(&bowl, 1)\`.

There are a few more of them: subtract, the larger one, the smaller one, swap. What’s missing is a command for your very own idea. If you can say your job in one of these words, you’re safe.`,
        cheat(
          'What memory can do in one step',
          'atomicAdd: Count, add up|atomicMax: The largest so far|atomicMin: The smallest so far|atomicExch: Put something in, get the old one back|atomicCAS: Swap only if it’s still what I saw',
        ),
      ),
      page(
        'What you get back',
        `An atomic command has a second gift that’s easy to miss: it tells you what was there before. If you count with \`atomicAdd\`, you get a number that nobody else gets.`,
        parts(
          'row',
          'Lio gets 0=So Lio may use place 0 of the list.|Nuri gets 1=And Nuri place 1. Nobody has to ask anybody.|Tove gets 2=In this way, a crowd can fill a list without gaps, and nobody writes over anybody else.',
        ),
      ),
    ],
    [
      page(
        'It’s the same place that hurts',
        `Atomics are for the case where several people want the same place. If everybody has their own, you don’t need them at all. \`wall[i] = …\` with your own \`i\` is always safe, with a million threads.

So before you write an atomic, ask whether the bowl really has to be shared. Often, everybody can work on their own first, and only the results have to meet. That idea is behind the next three lessons.`,
        versus(
          'Your own place: no protection needed; everybody at once; always right',
          'The same place: atomic command; one after the other; right, but a line forms',
        ),
      ),
    ],
  ),
  1895: lesson(
    [
      page(
        'Correct and slow',
        `All of them now use the atomic command, and the note on the bowl is right. Lio is pleased. Tove looks at the clock and isn’t: the whole thing takes longer than counting it alone in the office.

An atomic command puts people in a line. That’s its job. If a thousand of them want the same bowl, the last one waits for 999 others. It’s called [[contention]], and it can turn a hall with 16,000 people into a single person.`,
        lengths(
          'A bowl for each:1|One bowl for 1,000:1000',
          'turns',
          'Until the last one has put their stone in',
        ),
      ),
      page(
        'The popular color',
        `If you count colors, not all bowls have the same line. A sea is mostly blue, so the blue line is long, and nobody stands at the red bowl. The longest one decides.`,
        flip(
          'Many colors=Eight lines of about the same length. That’s all right.',
          'Mostly blue=One line has nearly everybody in it, and the seven others are empty.',
          columns('0:12|1:13|2:12|3:13|4:12|5:13|6:12|7:13', '', 'People per bowl, out of 100'),
          columns('0:2|1:3|2:81|3:2|4:4|5:3|6:3|7:2', '', 'People per bowl, out of 100'),
        ),
      ),
    ],
    [
      page(
        'Give every room a bowl',
        `The way out is always the same. First, everybody counts in their own room. There, the bowl stands on the shelf, the line is short, and nobody has to cross the yard. At the end, one person per room carries the result to the large bowl.

From 65,536 trips across the yard, you’re down to 256. This is so useful that it has names everywhere: privatization, local aggregation, or in databases, a two-step GROUP BY.`,
        wire(
          'Room 1:0:0|Room 2:0:1|Room 3:0:2|Large bowl:2:1',
          '0>3 one number|1>3 one number|2>3 one number',
          [3],
        ),
      ),
      page(
        'How many bowls are right?',
        `One bowl means a long line, and one per person means a lot of adding up. The best is in between, and you can even work it out.`,
        dial(
          'Bowls',
          '1|4|16|*64|256',
          (n) =>
            `With {} bowls for 4,096 people, the line is ${(4096 / n).toLocaleString('en-US')} long, and ${n} ${n === 1 ? 'number has' : 'numbers have'} to be added up. Together: **${(4096 / n + n).toLocaleString('en-US')}** turns.`,
          (n) => columns(`In line:${4096 / n}|Adding up:${n}`),
        ),
      ),
    ],
    [
      page(
        'A question for every atomic',
        `So an atomic isn’t bad. It’s a question: how many people want this place at the same moment? If the answer is “hardly ever two”, leave it alone. If it’s “all of them”, change the plan.

The same goes for a crew. If all 32 want to add something to the same bowl, they can add it up among themselves first and send only one. How they do that without a shelf is up next.`,
        table(
          'Who wants the same place?,What to do/Nearly never two,just use an atomic/A room full,count on the shelf first/The whole crew,add up in the crew first',
        ),
      ),
    ],
  ),
  1896: lesson(
    [
      page(
        'Why walk to the shelf?',
        `Nuri’s crew stands shoulder to shoulder. If Lio wants to know what the person next to them has in their pocket, they could both walk to the shelf: one puts it down, wait for everybody, the other picks it up. Or Lio could just ask.

Since 2012, there have been commands for this. \`__shfl_down_sync\` means: “Give me what the one so and so many seats further has.” All 32 ask in the same beat, and nobody leaves their place. It’s called a [[shuffle]].`,
        crew(
          'coral# Everybody asks:0-23|sun# and hears seat + 8:8-31',
          'One call, no shelf, no barrier',
        ),
      ),
      page(
        'Doubling what you know',
        `With one question, you know two numbers. Then you ask somebody who also knows two already, and now you know four. That’s why a crew of 32 needs only five questions.`,
        walk(
          '16 further=Everybody asks the person 16 seats away and adds it. Now each of the first 16 knows two numbers.|8 further=Now it’s four.|4 further=Eight.|2 further=Sixteen.|1 further=Person 0 knows the sum of all 32.',
          (i) =>
            crew(
              [
                'coral# Counted at seat 0:0 16',
                'coral# Counted at seat 0:0 8 16 24',
                'coral# Counted at seat 0:0-31/4',
                'coral# Counted at seat 0:0-31/2',
                'coral# Counted at seat 0:all',
              ][i],
              `${2 ** (i + 1)} numbers`,
            ),
        ),
      ),
    ],
    [
      page(
        'Hands up!',
        `A crew can also vote. “Is anybody not finished yet?” \`__any_sync\` gives all of them the same answer in one call. \`__all_sync\` asks whether everybody agrees.

The third one is the most clever: \`__ballot_sync\` returns a number with 32 bits, one for each person. If bit 5 is set, person 5 has raised their hand. Count the bits before your own, and you know how many are in front of you. That’s how a crew fills a list without a line.`,
        crew('leaf# Hands up:1 2 5 9 14 15 21 28', 'One number with 32 bits: that’s the whole vote'),
      ),
      page(
        'Which way is the shortest?',
        `There are now three ways to get a number from one person to another. Take the closest one that reaches far enough.`,
        choose(
          'the same crew|the same room|somewhere else',
          [
            'If the other one is in {}, ask directly. That takes a few beats, and there’s no need for the shelf.',
            'If the other one is in {}, use the shelf and a barrier.',
            'If the other one is {}, it goes through the warehouse, and usually into the next kernel.',
          ],
          (i) =>
            columns(
              ['Shuffle:4|Shelf:60|Warehouse:1000', 'Shelf:60|Warehouse:1000', 'Warehouse:1000'][i] +
                (i === 2 ? '|A new kernel:3000' : ''),
              '',
              'Roughly, in beats',
            ),
        ),
      ),
    ],
    [
      page(
        'Before the atomic, a word',
        `Remember the crew in which all 32 wanted to put a stone into the same bowl. They now add up among themselves in five calls, and one of them goes to the bowl with the total. The line gets 32 times shorter.

The libraries do that everywhere, in sums, in sorting, in counting. You rarely have to write it yourself. But if you see a \`__shfl\` or a \`__ballot\` in somebody else’s code, you now know what it is: a word within the crew.`,
        steps(
          '32 people have a number|Five questions within the crew|One person knows the total|One trip to the bowl',
        ),
      ),
    ],
  ),
  1897: lesson(
    [
      page(
        'The key to the bowl',
        `If you’ve programmed with threads before, you know the usual solution. There’s one key. Whoever has it may go to the bowl, and the others wait. It’s called a [[lock]], and on a CPU, it works very well.

So Lio writes: try to get the key, do your work, give it back. On a CPU with eight threads, it’s done in a moment. In the hall, there’s silence. Not slow, not wrong. Nothing happens anymore.`,
        code(
          `while (atomicCAS(&key, 0, 1) != 0);   // wait for the key
bowl = bowl + 1;
key = 0;                               // give it back`,
          [0],
        ),
      ),
      page(
        'One voice for two groups',
        `Follow the caller through the next few calls. Person 3 is about to get the key, and the 31 others will stay in the loop.`,
        walk(
          'Who gets the key?=All 32 try. Person 3 is first.|Two groups=31 people want to go around the loop again. One wants to go on to the bowl.|Whom do I call?=The caller has one voice and chooses the loop. “Try again.” Nobody gets it.|And again=“Try again.” Person 3 stands there with the key and isn’t called. It never ends.',
          (i) =>
            crew(
              [
                'sun# Trying:all',
                'sun# In the loop:0-2 4-31|leaf# Has the key:3',
                'sun# Called:0-2 4-31|coral# Waits:3',
                'sun# Called:0-2 4-31|coral# Still waits:3',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Even if it works, it’s bad',
        `On cards since 2017, each person has their own bookmark, and the caller makes sure that nobody is forgotten forever. The program ends. But what you’ve got is a line in front of a single door, with 270,000 people in it.

A lock says: only one at a time. A GPU says: all at once. The two don’t fit together. If you need a lock in a kernel, it’s nearly always a sign that the job was cut the wrong way.`,
        waffle('Has the key:1|Waits:99'),
      ),
      page(
        'What to do in its place',
        `There’s a better idea for nearly every lock. Which one fits depends on what you want to do while you hold the key.`,
        parts(
          'grid',
          'One command=If it’s about adding, the largest or the smallest, use an atomic. No key needed.|Look, then swap=`atomicCAS` writes only if nobody has changed the value since you looked. Otherwise, you try again.|Own bowls=Everybody has their own, and they’re added up at the end.|Sort first=If all stones of one color stand together, one person per color is enough.',
        ),
      ),
    ],
    [
      page(
        'Look, work out, swap',
        `For jobs of your own, \`atomicCAS\` is the tool. The name means [[compare and swap]]. You read the old value, work out a new one in peace, and then say: “Put it there, but only if the old one is still there.”

If somebody was quicker, you get the current value back and start over. Nobody holds a key, so nobody can block anybody else. In every round, at least one gets through.`,
        steps(
          'Read the old value|Work out the new one|Swap, if it’s still the old one|Otherwise, once more',
        ),
      ),
    ],
  ),
  1898: lesson(
    [
      page(
        'Not everybody is in yet',
        `The wall has 8,000 blocks, and the hall has 132 rooms. So at any moment, most blocks are still standing outside. When a room gets free, the next one goes in. Which one that is, nobody promises.

Now block 7 has done its part and would like to have a result from block 12. It could wait. But maybe block 12 isn’t in yet. Maybe it can only come in when block 7 goes out. Then both of them wait forever.`,
        shifts(
          'Room 1:0-3 7;3-12? waits for 12|Room 2:0-3 8;3-12? waits for 12|Outside:0-12? 12 waits for a room',
          '',
          '',
          'A circle that nobody can break',
          12,
        ),
      ),
      page(
        'Why the hardware doesn’t promise it',
        `It sounds like a flaw, but it’s a deal. Because blocks don’t know about each other, the same program runs on any chip.`,
        flip(
          'A small card=20 rooms. The blocks go in one after the other, and at some point, all are done.',
          'A large card=132 rooms. The same blocks, without any change, only sooner.',
          columns('20 rooms:400', '', 'Rounds until 8,000 blocks are done'),
          columns('20 rooms:400|132 rooms:61', '', 'Rounds until 8,000 blocks are done'),
        ),
      ),
    ],
    [
      page(
        'The end of a kernel is a barrier',
        `So how do you wait for everybody? You make two kernels out of it. When the second one starts, the first one is done, with all its blocks, and everything they’ve written is in the warehouse.

That’s the only meeting point for the whole hall, and it’s cheap enough: a few microseconds. Many programs are built like this. Each step is a small kernel, and between two of them, everybody may rely on what was there before.`,
        steps(
          'Kernel 1, every block works on its own|All of them are done|Kernel 2, now everybody can read everything',
        ),
      ),
      page(
        'What the rooms may share',
        `Blocks aren’t completely cut off from each other. They all see the same warehouse. They just can’t wait for one another. What works, and what doesn’t?`,
        choose(
          'add to a common bowl|read something that another block writes|wait until another block is ready',
          [
            'They may {}. With an atomic, the order doesn’t matter, and nobody waits for anybody.',
            'They shouldn’t {}. Sometimes it’s the old value, sometimes the new one.',
            'They can’t {}. It may work on your card today and hang on the next one.',
          ],
          (i) =>
            table(
              [
                'The bowl,correct?/in any order,yes!!',
                'You get,when?/the old value,sometimes/the new value,sometimes',
                'Your card,Result/132 rooms,worked today/20 rooms,hangs',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Cut along the waiting',
        `If you plan a program for the GPU, look for the places where everybody has to have finished something. These are the borders between your kernels. Between them, everybody works alone.

This is how you get from an idea to a design. First find the largest stone. Border. Then divide all of them by it. Border. Then lay them. Three small kernels, each of them simple, and none of them can hang.`,
        shifts('Hall:0-4 find;4.3-8 divide;8.3-12 lay', '', '', 'Three kernels, two borders', 12),
      ),
    ],
  ),
  1899: lesson(
    [
      page(
        'It was 4,071.338 yesterday',
        `Lio adds up the weight of all the stones and gets 4,071.338. Then the same program runs again, with the same stones, and it’s 4,071.341. Lio looks for the mistake for two hours.

There isn’t one. Numbers with a decimal point are stored in a [[float]], and that has about seven digits. After every sum, the rest is cut off. If you add in another order, something else is cut off. And with atomics, the order is different every time.`,
        columns('Monday:4071.338|Tuesday:4071.341|Wednesday:4071.336'),
      ),
      page(
        'A large one eats the small ones',
        `The trouble starts when a large and a tiny number meet. The tiny one has to be written with the same digits after the point, and there’s no room for them.`,
        dial(
          'The sum so far',
          '1000|1000000|*16777216|100000000',
          (n) => {
            const got = Math.fround(n + 1)
            return `{} plus 1 gives **${got.toLocaleString('en-US')}** in a float. ${got === n ? 'The 1 has vanished.' : 'All right so far.'}`
          },
          (n) =>
            strip(
              [...String(n)].join('|'),
              [...String(n)].map((_, i) => i).filter((i) => i > 6),
            ),
        ),
      ),
    ],
    [
      page(
        'Brackets matter',
        `In school, you learned that (a + b) + c is the same as a + (b + c). With real numbers, that’s true. With rounded ones, it isn’t.

A loop adds up from left to right: one large sum, and one small number after the other. A crowd adds in pairs, like in a tournament. So the GPU’s result differs from the CPU’s, and people then often say that the GPU is less exact. In fact, it’s usually the other way around: in pairs, small ones meet small ones.`,
        lengths(
          'From left to right:4.8|In pairs:0.8|Small ones first:0.2',
          'off',
          'How far the 16 numbers from the next page miss the exact sum',
        ),
      ),
      page(
        'What can you do about it?',
        `First, decide whether it bothers you at all. For a picture, nobody sees the seventh digit. For a bank, everybody does.`,
        parts(
          'grid',
          'Compare with tolerance=Never ask whether two such numbers are equal. Ask whether they’re close enough.|Use more digits=A `double` has about 16 of them. It takes twice the space, and on gaming cards, it’s much slower.|Keep the order fixed=Add in pairs that always stay the same, without atomics. Then you get the same digits every time.|Whole numbers=Count cents, not dollars. Whole numbers don’t round, and the order doesn’t matter.',
        ),
      ),
    ],
    [
      page(
        'Same every time, or as fast as possible?',
        `Some people need the exact same result every time, for example because a test compares it or because an auditor asks. That can be done, but it costs something: no atomics on floats, fixed groups, and the same number of threads on every card.

In machine learning, most people do without it. If you train the same network twice, the two are slightly different at the end. The libraries have a switch for it, and it’s usually off, because it makes things slower.`,
        compare(
          'Repeatable=The same digits on every run. Slower.',
          'Quick=The last digits may change. Faster.',
        ),
      ),
    ],
  ),
  1900: lesson(
    [
      page(
        'A bill with six lines',
        `The supplier wants to know: how many blue ones, how many red ones, how many of each? There are 8.3 million stones on the wall, and the answer fits on a small piece of paper.

That’s a [[histogram]]: many things, a few bowls. It’s in every camera that shows you how bright a photo is, and in every database that counts orders per city. And it puts together everything from this unit, because everybody wants to reach into the same few bowls.`,
        columns(
          'Blue:3.1|Dark blue:1.6|Coral:1.1|Red:0.5|Yellow:0.7|Sand:1.3',
          ' M',
          'Stones for the station wall, in millions',
        ),
      ),
      page(
        'From idea to plan',
        `Go through it as you’d do it in an interview: start with the simplest thing that’s right, find the brake, take it out.`,
        walk(
          'Right, but slow=Every stone is an atomic on a bowl in the warehouse. 8.3 million trips, and half of them to the blue bowl.|A set per room=Each block counts on its shelf. The lines are short, and no trolley is needed.|Together at the end=Each block adds six numbers to the large bowls. That’s 48 trips for eight blocks.|What about 65,536 colors?=Then the bowls don’t fit on the shelf. In that case, sort first and count what stands together.',
          (i) =>
            [
              columns('Stones:8.3|Trips:8.3', ' M', 'One trip for each stone'),
              crew('sun# On the shelf:0-5', 'Six bowls for one room'),
              columns('Before:8300|Now:195', ' k', 'Trips across the yard, with 32,500 blocks'),
              table('Colors,Way/6,shelf!!/4096,shelf!!/65536,sort first'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Three meeting points',
        `Read the kernel from top to bottom, and look at the barriers. First, the bowls are emptied. Wait, or somebody puts a stone in before it’s been cleared. Then everybody counts. Wait, or somebody carries away a bowl that isn’t complete. Then the results go out.

Every time, one group writes and another one reads what they’ve written. It’s the same rule as in the first lesson of this unit.`,
        steps(
          'Empty the bowls|Wait|Everybody counts, with an atomic|Wait|Carry the bowls to the warehouse',
        ),
      ),
      page(
        'How good is it now?',
        `The answer depends on the picture, and that’s something you should always say. For a wall in many colors, a single set of bowls would nearly do. For a night sky, it’s a disaster.`,
        race(
          'One set, colorful:1360|One set, one color:2650|A set per room:760',
          '',
          'Beats for a small wall of 64 by 32 stones. The set per room hardly cares what the picture looks like.',
        ),
      ),
    ],
    [
      page(
        'What you’ve learned about crowds',
        `Two sentences came before: one voice for 32, one trolley for 32. The third one is about meeting. In the crew, you can talk. In the room, there’s a shelf and a barrier. Between the rooms, there’s only the next kernel.

With that, you can cut nearly any job. In the next unit, we’ll look at the ones that thousands of people have cut before you: adding up, sorting, choosing, asking neighbors. They’re always the same few patterns.`,
        labels(
          'stack',
          'Crew=Ask directly, five calls for a total.|Room=Shelf and barrier.|Hall=Atomics, or a new kernel.|Bowl=Own ones first, the shared one last.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
