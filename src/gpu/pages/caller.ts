import {
  cheat,
  choose,
  code,
  columns,
  compare,
  crew,
  dial,
  flip,
  labels,
  lesson,
  lengths,
  mosaic,
  note,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  table,
  tables,
  tiles,
  trolley,
  versus,
  walk,
  waffle,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1877: lesson(
    [
      page(
        'Nobody works alone here',
        `Until now, it sounded as if a thousand people each followed the sheet on their own. If you walk into the hall, you’ll see something else. Thirty-two people stand in a row, and in front of them is Nuri, who reads the sheet aloud.

“Lift.” Thirty-two arms go up. “Turn.” All 32 turn. There’s only one voice for the whole crew. In CUDA, such a crew is called a [[warp]], and it’s the smallest thing that a GPU can move.`,
        crew('Lift:all|coral# Turn:all|leaf# Lay:all', 'One call, 32 pairs of hands'),
      ),
      page(
        'Why share one voice?',
        `Reading an instruction, understanding it and finding out who’s next costs a lot of space on a chip. The adding itself is tiny next to it. If 32 share that effort, there’s room left for many more hands.`,
        dial(
          'People per caller',
          '1|4|8|16|*32|64',
          (n) =>
            `With {} pairs of hands per caller, a chip with room for 960 parts has **${Math.round((960 / (n + 8)) * n)} hands**, if a caller takes up as much space as 8 of them.`,
          (n) =>
            waffle(
              `Hands:${Math.round((100 * n) / (n + 8))}|Callers:${100 - Math.round((100 * n) / (n + 8))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Same word, different stone',
        `If all of them do the same, how can they lay different colors? The call only names the action: “add the number in pocket 3 to the one in pocket 4.” What’s in the pockets is different for everybody.

This has two names. The old one is [[SIMD]]: single instruction, multiple data. NVIDIA calls its version [[SIMT]], with a T for threads. The difference is mainly what it feels like to you. You write a program for one thread, and the hardware puts 32 of them together into a crew.`,
        tables(
          'Pocket 3:4x1:=5 8 2 0|Pocket 4:4x1:=1 1 7 4|After “add”:4x1:=6 9 9 4',
          '+|=',
          'Four people of the crew',
        ),
      ),
      page(
        'Always 32, never 20',
        `Crews can’t be cut smaller. If you order a block of 20 threads, 32 seats are taken, and 12 stay empty until the end. For 33 threads, two crews come.`,
        flip(
          '20 threads=12 seats stay empty. More than a third of the crew does nothing.',
          '33 threads=The second crew comes for one single person.',
          crew('Crew 0:0-19', '20 of 32 seats are taken'),
          crew('Crew 0:all|coral# Crew 1:0', '33 of 64 seats are taken'),
        ),
      ),
    ],
    [
      page(
        'Four callers in one room',
        `So a block of 256 threads is really eight crews. And the room isn’t quiet, because a core of a modern NVIDIA card has four callers, and all of them speak at the same time, each to a different crew.

That makes 4 × 32 = 128 people who do something in the same beat. Now you know where the number of “CUDA cores” on the box comes from: 132 rooms with 128 pairs of hands each are 16,896, and that’s an H100.`,
        lengths(
          'One crew:32|One room:128|A small card, 20 rooms:2560|An H100, 132 rooms:16896',
          'hands',
          'How many can work in the same beat',
        ),
      ),
    ],
  ),
  1878: lesson(
    [
      page(
        'Red ones to the left',
        `The sheet says: “If your stone is red, scratch a line into it. Otherwise, polish it.” For one single person, that’s easy. But Nuri has only one voice, and in front of Nuri, there are 13 red stones and 19 blue ones.

So Nuri does it one after the other. First: “All the red ones, please.” Thirteen people scratch, and 19 look at the ceiling. Then it’s the others’ turn. This is called [[divergence]], and it’s the most famous way to make a GPU slow.`,
        crew(
          'coral# Scratch:0 2 3 7 8 11 14 15 19 22 25 28 30|blue# Polish:1 4-6 9 10 12 13 16-18 20 21 23 24 26 27 29 31',
          'Two turns for one crew',
        ),
      ),
      page(
        'Both ways cost, for everyone',
        `On a CPU, you pay for the branch that you take. In a crew, you pay for every branch that anybody takes. One single red stone is enough.`,
        dial(
          'Red stones in the crew',
          [0, 32, 1],
          (n) =>
            `With {} red ones among 32, the crew hears **${(n ? 10 : 0) + (n < 32 ? 10 : 0)} calls**, with 10 for each branch. ${n && n < 32 ? 'Both branches are needed.' : 'One branch is enough.'}`,
          (n) => ({
            art: 'crew' as const,
            wide: 32,
            say: '',
            rows: [
              {
                name: 'Red',
                on: Array.from({ length: n }, (_, k) => (k * 13) % 32),
                tone: 'coral',
                say: '',
              },
              {
                name: 'Blue',
                on: Array.from({ length: 32 }, (_, k) => k).filter(
                  (k) => !Array.from({ length: n }, (_, j) => (j * 13) % 32).includes(k),
                ),
                tone: 'blue',
                say: '',
              },
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Not every if is bad',
        `After hearing that, some people try to remove every \`if\` from their kernels. That’s not necessary. What counts is whether the people in one crew disagree.

“Is this the last row of the wall?” The answer is the same for nearly everybody, so nearly no crew splits up. “Is my number odd?” That splits every crew in the world, always. So the question isn’t whether there’s an \`if\`, but who gives which answer.`,
        table(
          'The question,Who disagrees?/Is my block in the top half?,nobody!!/Am I at the edge of the wall?,a few crews/Is my stone red?,depends on the wall/Is my number odd?,every crew',
        ),
      ),
      page(
        'How the others wait',
        `The people who aren’t meant don’t leave the room. The hardware keeps a list with 32 switches, one for each place, and only those that are on may change something. Step through a short branch.`,
        walk(
          'All of them=“Look at your stone.” Everybody is on.|Only red=The switches of the blue ones go off. They hear the call, but their hands don’t move.|Only blue=Now it’s the other way around.|Together again=“Lay the stone.” Everybody is on again.',
          (i) =>
            crew(
              [
                'leaf# Look:all',
                'coral# Scratch:0 2 3 7 8 11 14 15 19 22 25 28 30',
                'blue# Polish:1 4-6 9 10 12 13 16-18 20 21 23 24 26 27 29 31',
                'leaf# Lay:all',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Short branches are often free',
        `If the branch is tiny, such as “otherwise take 0”, the compiler doesn’t split anybody up. It lets all of them work out both values and pick one at the end. Two or three wasted calls are cheaper than two separate turns.

So don’t worry about \`max\`, about \`a > 0 ? a : 0\`, or about the check at the edge. Start worrying when the branches are long, when there’s a loop inside, or when they go to the warehouse.`,
        code(
          `// nobody splits up here
wall[i] = a > 0 ? a : 0;

// this one is worth a thought
if (is_red[i]) wall[i] = long_recipe(i);
else           wall[i] = other_recipe(i);`,
          [4, 5],
        ),
      ),
    ],
  ),
  1879: lesson(
    [
      page(
        'Polish until it shines',
        `“Polish your stone until you can see yourself in it.” Most stones are done after three rounds. One has been lying outside for years, and it needs sixty.

Nuri keeps calling: “Once more. Once more.” Thirty-one people stand there with a finished stone and can’t go on to the next line, because the next line is only read when everybody is ready. A loop in a crew always runs as often as the slowest one needs.`,
        columns('0:3|1:2|2:3|3:4|4:60|5:3|6:2|7:3', '', 'Rounds for eight people of a crew'),
      ),
      page(
        'How much is wasted?',
        `You can work it out quickly: add up what everybody really needed, and divide by the number of people times the longest one.`,
        dial(
          'The hardest stone',
          '3|10|30|*60|100',
          (n) =>
            `31 stones need 3 rounds, and one needs {}. Then the crew is busy **${Math.round((100 * (93 + n)) / (32 * n))}%** of the time.`,
          (n) =>
            waffle(
              `Working:${Math.round((100 * (93 + n)) / (32 * n))}|Waiting:${100 - Math.round((100 * (93 + n)) / (32 * n))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Neighbors are often alike',
        `In the picture, you’ve seen that the shape of a crew makes a difference. A long, thin crew crosses the easy area, the edge and the dark middle, all at once. A compact tile usually sits in one of them.

That’s true for many things. Neighboring points of a photo look alike, neighboring spots in a room are equally warm, and neighboring rays of light hit the same wall. If you put neighbors into one crew, you often save half of the time without changing the sum.`,
        mosaic(
          'A long strip=disk 32x32;A tile=disk 32x32',
          'blocks 32x1|hot 9;blocks 8x4|hot 13',
          'The same number of stones, one time mixed and one time alike',
        ),
      ),
      page(
        'Or stop earlier',
        `Sometimes you can’t choose the neighbors. Then there’s a second way: after a fixed number of rounds, everybody stops. Whoever isn’t done yet writes their name on a list, and a new crew takes care of the list.`,
        flip(
          'All in one go=The crew needs 60 rounds, and most of them only stand around.',
          'Stop after 4=Four rounds for all. Then the few hard ones from many crews make up a new, full crew.',
          crew('Rounds 1-4:all|coral# Rounds 5-60:4', ''),
          crew('Rounds 1-4:all|leaf# The hard ones of 32 crews:all', ''),
        ),
      ),
    ],
    [
      page(
        'Averages lie here',
        `If somebody tells you that a loop takes five rounds on average, that’s good news for a CPU. For a GPU, it doesn’t say much. What matters is the longest one in every 32.

And that number is nearly always a lot larger. If only 2 in 100 stones are hard, that sounds like nothing. But the chance that a crew of 32 has at least one of them is about 48%. Every second crew has to wait for such a stone.`,
        waffle('Crews without a hard stone:52|Crews with at least one:48'),
      ),
    ],
  ),
  1880: lesson(
    [
      page(
        'The meeting point',
        `After the fork, the red ones and the blue ones went separate ways. Where do they meet again? At the first line that everybody has to read anyway. In a simple \`if\` with \`else\`, that’s the line right behind it.

The compiler looks for this point and writes it into the program. Up to there, the two groups take turns. From there on, one voice is enough again.`,
        wire(
          'Look:0:1|Red:1:0|Blue:1:2|Lay:2:1',
          '0>1 13 people|0>2 19 people|1>3 back together|2>3 back together',
          [3],
        ),
      ),
      page(
        'Watch out for the way out',
        `A few words in a kernel move the meeting point further away than you’d think, and somebody pays for it with waiting. Tap them.`,
        parts(
          'grid',
          '`return`=Whoever leaves early sits in the crew until the end. The seat stays empty.|`continue`=Skips the rest of this round. The others finish the round, and then all meet again at the top of the loop.|`break`=Whoever is done with the loop waits behind it, until the last one comes out.|Two long branches=If both call the same function, it’s read aloud twice.',
        ),
      ),
    ],
    [
      page(
        'What both do belongs outside',
        `Programs grow. First there’s one branch, then a second is copied from it, and after a year, both have 40 lines, 37 of which are the same. On a CPU, that’s only ugly. In a crew, it’s twice the time.

So go through the branches with a pencil. Whatever is the same at the start goes in front of the \`if\`. Whatever is the same at the end goes behind it. And if only a number is different, choose the number first and call the function once.`,
        code(
          `// before: a mixed crew bakes twice
if (red) x = bake(i, 4); else x = bake(i, 9);

// after: it bakes once
int heat = red ? 4 : 9;
x = bake(i, heat);`,
          [4, 5],
        ),
      ),
      page(
        'Newer cards are more patient',
        `Until 2017, a crew had one bookmark in the sheet, for all 32 together. Since Volta, every thread has its own. The caller can start with the blue ones, go on with the red ones and come back.`,
        choose(
          'one bookmark|32 bookmarks',
          [
            'With {}, the red ones have to finish first. If they wait for something that the blue ones do, the crew is stuck forever.',
            'With {}, the caller can switch between the groups. Nobody is stuck, but it still isn’t faster: it’s one voice.',
          ],
          (i) =>
            shifts(
              [
                'Red:0-4 ;4-8? waits|Blue:4-8 |Caller:0-4 red;4-8 blue',
                'Red:0-2 ;4-6 |Blue:2-4 ;6-8 |Caller:0-2 red;2-4 blue;4-6 red;6-8 blue',
              ][i],
              'beats',
              '',
              '',
              8,
            ),
        ),
      ),
    ],
    [
      page(
        'Don’t count on being in step',
        `The new bookmarks have a price. In the past, people relied on the crew being in step after an \`if\`, without saying so. That was never allowed, but it worked. Today, the caller may let the groups run separately for a while longer.

If your kernel needs the whole crew at one point, for example because neighbors exchange numbers, write \`__syncwarp()\` there. It means “wait until all 32 are here”, and it costs next to nothing.`,
        steps(
          'Red and blue go separate ways|Some are back early|__syncwarp() waits for all 32|Now they can exchange numbers',
        ),
      ),
    ],
  ),
  1881: lesson(
    [
      page(
        'The office has small crews, too',
        `It would be unfair to say that a CPU only lays one stone at a time. For more than 25 years, it has had special commands that take several numbers at once. They used to be 4, later 8, and on some processors, it’s 16.

These are [[vector instructions|vector instruction]], with names like SSE, AVX or NEON. The idea is the same as with Nuri’s crew: one call, several hands. Your videos wouldn’t run smoothly without them.`,
        columns('SSE:4|AVX2:8|AVX-512:16|A warp:32', '', 'Numbers with 32 bits per command'),
      ),
      page(
        'Who puts the crew together?',
        `The machines are more alike than the people who sell them would admit. What’s different is who thinks about the crew.`,
        flip(
          'CPU=You write a loop, and the compiler tries to bundle 8 rounds. If it’s not sure that this is safe, it doesn’t. Or you write the bundles yourself, with rather ugly commands.',
          'GPU=You write for one thread. The crew is put together by the hardware, always, even if there’s an if in it.',
          code(
            '__m256 a = _mm256_load_ps(x + i);\n__m256 b = _mm256_load_ps(y + i);\n_mm256_store_ps(x + i, _mm256_add_ps(a, b));',
          ),
          code('x[i] = x[i] + y[i];'),
        ),
      ),
    ],
    [
      page(
        'A list of ones and zeros',
        `What does a vector do with an \`if\`? It can’t send half of itself somewhere else. So it works out both results for all eight numbers. Then it takes a list of ones and zeros, a [[mask]], and picks the right one for each place.

A warp does the same behind the scenes. On a CPU, you see the mask, because you have to build it yourself. That’s why it’s worth having written one by hand once in your life.`,
        tables(
          'Price:4x1:=12 45 30 60|Half of it:4x1:=6 22 15 30|Over 20?:4x1:=0 1 1 1|Result:4x1:=12 22 15 30',
          'or|by|=',
          'The mask decides which one counts',
        ),
      ),
      page(
        'Sixteen cores with eight hands',
        `Let’s compare honestly. A processor with 16 cores, two vector units per core and 8 numbers each does 256 sums per beat, and its beats are quicker.`,
        race(
          'One core, one by one:2560|All cores, vectors:10|GPU:0.4',
          'ms',
          'An example with a large, simple job. Whoever compares a GPU with the first line is cheating by a factor of 256.',
        ),
      ),
    ],
    [
      page(
        'Where each of them is ahead',
        `So why not simply build CPUs with wider and wider vectors? People have tried. But a processor wants to be quick at everything, so most of its space goes to large caches and clever guesses.

For a few thousand numbers, take the vectors in your CPU. They’re right there, and no truck has to drive. For millions of numbers with the same recipe, take the crew in the hall. The border in between shifts a bit every year.`,
        versus(
          'Vectors on the CPU: no trip; quick for small lists; 4 to 16 at once',
          'Crews on the GPU: a trip there and back; for huge lists; thousands at once',
        ),
      ),
    ],
  ),
  1882: lesson(
    [
      page(
        'The great silence',
        `“Fetch the next stone.” The runner sets off for the warehouse across the yard, and it takes a while: 400 beats and more. Laying it down takes one.

If Nuri just waited, the hall would be quiet most of the time. A CPU has the same problem and solves it with a huge cache and clever guesses about what’s needed next. A GPU has a simpler answer: there are more people in the building than places at the wall.`,
        shifts('Crew 0:0-2! ;2-34? waits for stones;34-36! ', 'x 10 beats', '', 'One crew alone', 36),
      ),
      page(
        'Next crew, please',
        `When crew 0 waits for its stones, crew 1 is called. Then crew 2, crew 3 and so on. By the time the last one has had its turn, the stones for the first one are there.`,
        dial(
          'Crews',
          [1, 11, 3],
          (n) =>
            `Each crew has 4 beats of work and then waits for 36. With {} crews, the caller is busy **${Math.min(100, n * 10)}%** of the time.`,
          (n) => waffle(`Calling:${Math.min(100, n * 10)}|Silence:${100 - Math.min(100, n * 10)}`),
        ),
      ),
    ],
    [
      page(
        'Changing over costs nothing',
        `On a CPU, switching from one thread to another takes a few thousand beats. The operating system has to clear the desk, put everything into a box and unpack the other one.

In the hall, nobody clears anything. Every crew has its own pockets, and they keep their content while the crew waits. The caller just turns their head. That’s why it’s worth it even for a pause of four beats, and it happens all the time: billions of times per second in every card.`,
        lengths(
          'CPU, another thread:2000|GPU, another crew:1',
          'beats',
          'About how long it takes to switch',
        ),
      ),
      page(
        'What does a caller look at?',
        `In every beat, the caller goes through the crews and picks one that’s ready. There’s no plan and no fairness, only this quick look. Go through a few beats.`,
        walk(
          'Beat 1=All are ready. Crew 0 is first, and it’s sent to the warehouse.|Beat 2=Crew 0 waits. Crew 1 does a sum.|Beat 3=Crew 1 needs the result of its sum, which takes 4 beats. So it’s crew 2.|Beat 6=Crew 1 has its result and goes on. Crew 0 is still waiting for its stones.',
          (i) =>
            table(
              [
                'Crew,Now/0,called!!/1,ready/2,ready',
                'Crew,Now/0,waits for stones/1,called!!/2,ready',
                'Crew,Now/0,waits for stones/1,waits for a sum/2,called!!',
                'Crew,Now/0,waits for stones/1,called!!/2,ready',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'That’s why you need so much work',
        `Now something falls into place that sounds odd at first. A GPU isn’t happy with as many threads as it has hands. It wants ten or twenty times as many.

An H100 has 16,896 pairs of hands, but room for 270,336 threads at the same time. If you give it 16,896, most of them will be waiting, and the hall is silent. A problem with 5,000 elements is simply too small. It’s not that the card is slow. It’s bored.`,
        lengths('Hands:16896|Threads that fit in:270336', '', 'An H100 with all its rooms full'),
      ),
    ],
  ),
  1883: lesson(
    [
      page(
        'Pockets are sewn onto the wall',
        `Nuri can only turn to another crew because all of them are already in the room, with their stones in their pockets. These pockets are the [[registers|register]], and they’re the quickest memory there is.

But they aren’t made for each person. They hang on the wall of the room, 65,536 of them, and are shared out when a block comes in. If your kernel needs many, fewer people fit into the room. How full it is compared with the maximum is called [[occupancy]].`,
        columns(
          '16 each:64|32 each:64|64 each:32|128 each:16',
          '',
          'Crews that fit in a room, depending on the registers per thread',
        ),
      ),
      page(
        'Four things can run out',
        `Registers are only one of four limits. The one that’s reached first decides, and the others don’t matter. Tap them.`,
        parts(
          'grid',
          'Seats=64 crews per room on an H100, and 48 on many gaming cards.|Blocks=32 at most. Whoever takes tiny blocks of 32 threads only fills half of the seats.|Registers=65,536 per room. A thread with 64 of them takes up a lot of space.|Shared memory=About 228 KB per room. If a block wants 40 KB, only five blocks fit.',
        ),
      ),
    ],
    [
      page(
        'Who fills the pockets?',
        `You don’t write “use 40 registers” anywhere. The compiler counts how many values have to be kept at the same time, at the worst place in your kernel. A long formula with 20 intermediate results needs a lot. So does a loop that the compiler has unrolled.

What helps: work out values when you need them, not all at the start. Use \`float\` in place of \`double\`, because a double takes two registers. And cut one huge kernel into two.`,
        code(
          `// four values wait for their turn
float a = f(i), b = g(i), c = h(i), d = k(i);
wall[i] = a + b + c + d;

// only one value waits
float sum = f(i);
sum += g(i);
sum += h(i);
wall[i] = sum + k(i);`,
          [1],
        ),
      ),
      page(
        'What happens above the limit',
        `A thread may have 255 registers at most. If it needs more, the compiler puts some of them in memory. That’s called spilling, and it’s as if somebody kept their pencil in the warehouse.`,
        flip(
          'In the pocket=There in about one beat. A caller can be sure of that.',
          'Spilled=First the cache is asked, and if you’re unlucky, the warehouse. That takes hundreds of beats.',
          columns('Pocket:1|Cache:30|Warehouse:500', '', 'About how many beats it takes'),
          trolley('One pencil:4:one trip for one value', ''),
        ),
      ),
    ],
    [
      page(
        'Full isn’t always better',
        `Tools show occupancy as a percentage, and it’s tempting to chase 100. Don’t. More crews only help as long as the caller has silent moments.

If your kernel mainly calculates, 25% may be plenty. If it keeps running to the warehouse, more crews help, up to the point where the road is jammed. And sometimes it’s worth giving up half of the crews to keep a few more values in the pockets, and to save a trip.`,
        cheat(
          'Occupancy in short',
          'What is it? Crews in the room divided by seats|When does it help? If the caller has nothing to say|When not? If the road or the hands are the limit|First thing to try: Fewer registers per thread',
        ),
      ),
    ],
  ),
  1884: lesson(
    [
      page(
        'A wall with bad corners',
        `Lio has walked along the wall and counted. Most places are flat, and the stone is in after four beats. But around the windows, every place has to be chiseled first, and that takes 120.

The windows are spread over the whole wall. So nearly every crew has a few of these places, and nearly every crew needs 120 beats. The recipe is right, the hall is full, and still, most of the people are standing around.`,
        crew(
          'Flat, 4 beats:0-5 8-13 16-21 24-29|coral# Window, 120 beats:6 7 14 15 22 23 30 31',
          'A typical crew',
        ),
      ),
      page(
        'Put equals together',
        `Nobody can make a window easier. But you can choose who works next to whom. Sort the places by effort first, and only then hand them out.`,
        flip(
          'As they come=Four crews, and all of them need 120 beats.',
          'Sorted=Three crews are done after 4 beats, and one needs 120.',
          columns('Crew 0:120|Crew 1:120|Crew 2:120|Crew 3:120', '', '480 beats for the caller'),
          columns('Crew 0:4|Crew 1:4|Crew 2:4|Crew 3:120', '', '132 beats for the caller'),
        ),
      ),
    ],
    [
      page(
        'What sorting costs',
        `Sorting isn’t free. It’s a job for the crew as well, and moving things back and forth costs trips to the warehouse. So it’s worth it if the differences are large and the work is long.

Often, you don’t need to sort exactly. Two boxes are enough: easy and hard. And if the picture hardly changes, like in a film, you can use the order of the last frame. It’s nearly right, and nearly is good enough here.`,
        cheat(
          'Is sorting worth it?',
          'All stones alike: No|A few very hard ones: Yes, two boxes|All kinds, long work: Yes|All kinds, tiny work: Probably not',
        ),
      ),
      page(
        'Which tool fits when?',
        `When your crews split up, you now have a small toolbox. Which tool fits depends on what you know in advance.`,
        choose(
          'you know the effort|you only notice it while working|it depends on the place',
          [
            'If {}: sort by it, or make boxes, and start one kernel per box.',
            'If {}: stop after a few rounds, collect whoever isn’t done, and fill new crews with them.',
            'If {}: cut the wall into compact tiles, because neighbors are often alike.',
          ],
          (i) =>
            [
              steps('Sort by effort|Hand out|Lay'),
              steps('Four rounds for all|Make a list of the rest|New crews for the list|Repeat'),
              mosaic('disk 32x16', 'blocks 8x4|hot 5'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'One voice, many consequences',
        `Nearly everything in this unit follows from a single sentence: 32 people share one voice. That’s why blocks are multiples of 32, why an \`if\` can cost double, why the longest loop decides, and why it’s good to have more crews than hands.

There’s a second sentence like that, and it’s about the trolley from the warehouse. It also carries 32 of something. In the next unit, we’ll walk across the yard.`,
        tiles(
          'Warp=32 threads with one voice.|Divergence=The crew disagrees, so it takes turns.|Occupancy=How full the room is.|Switching=Free, because the pockets stay full.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
