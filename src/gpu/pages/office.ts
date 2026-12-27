import {
  cheat,
  choose,
  code,
  columns,
  compare,
  crew,
  dial,
  die,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  mosaic,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
  waffle,
  wire,
  type Told,
} from '../../read/model.ts'

const n = (x: number) => x.toLocaleString('en-US')

export default {
  1861: lesson(
    [
      page(
        'An order that’s far too large',
        `The new train station gets a mosaic, and the workshop Small Stones has won the order. It’s going to be 3,840 stones wide and 2,160 stones high. That’s over eight million.

Tove, who runs the office, does a quick sum. A trained hand lays one stone in four seconds. Without a break and without sleep, that’s 384 days. The station opens in May.

“Then I’ll work faster,” says Lio, the apprentice. Tove shakes the head. Nobody becomes a hundred times as quick. But there can be a hundred of you.`,
        mosaic('fish 64x36', 'laid 4', 'After two weeks of work by one person'),
      ),
      page(
        'Your screen has the same problem',
        `3,840 by 2,160 isn’t a random size. It’s what a 4K screen shows, and every stone is a [[pixel]]. In a game, the picture isn’t needed in May. It’s needed sixty times per second, and each time, all eight million colors have to be worked out again.

That’s about 500 million stones per second. Each one takes hundreds or thousands of small sums, for the light, the shadows and the fog. For exactly this job, somebody built a chip with thousands of hands: the [[GPU]].`,
        lengths(
          'Pixels in one 4K picture:8.3|Pixels in one second of a game:498',
          'million',
          'At 60 pictures per second',
        ),
      ),
    ],
    [
      page(
        'Hire some help',
        `So let’s add people. Nobody gets a better tool, and nobody works any faster: everyone still needs four seconds for a stone. Only the number of hands changes.`,
        dial(
          'People',
          '1|10|*100|1000|10000',
          (p) =>
            `With {} at the wall, it takes **${{ 1: '384 days', 10: '38 days', 100: 'nearly 4 days', 1000: '9 hours', 10000: '55 minutes' }[p]}**. ${{ 1: 'The station opens without a mosaic.', 10: 'That could work, if nobody gets sick.', 100: 'The mayor is happy.', 1000: 'Nobody has become any quicker, and it’s done in one shift.', 10000: 'It’s crowded now, but nobody has to wait for anybody else.' }[p]}`,
          (p) => mosaic('fish 64x36', 'dots ' + Math.min(100, (p * 100) / 9216), 'After one hour'),
        ),
      ),
      page(
        'Why this works so well',
        `It only works because the stones leave each other alone. Nobody has to know what color the neighbor has laid. There’s a plan, everybody looks up their own place, and that’s it.

People call such a job [[embarrassingly parallel]]. It sounds rude, but it’s a compliment: it’s almost embarrassing how easy it is to share it out.

Keep an eye on this one property. Nearly everything in this course is about keeping it, or getting it back once it’s lost.`,
        crew(
          'Look at the plan:all|sun# Take a stone:all|coral# Lay it:all',
          'Everybody does the same, on another place',
          16,
        ),
      ),
    ],
    [
      page(
        'Who’s who in this course',
        `The workshop will stay with us for 72 lessons. Tove, Nuri and Lio have names, but behind each of them there’s a part of a real computer.

Whenever a word feels too technical, come back to this picture. A thousand people in a hall, one road to the warehouse, and somebody who calls out what to do next. Tap them to see who they are.`,
        parts(
          'grid',
          'Tove in the office=The CPU. One quick mind that decides what happens next.|The hall=The GPU. Thousands of hands, each of them slower.|A crew of 32=A warp. Its threads do the same thing at the same moment.|Nuri, who calls=The scheduler of a core. Nuri picks a crew and says what comes next.|The warehouse=The memory of the GPU, on the other side of the yard.|The truck=The cable between CPU and GPU, called PCIe.',
        ),
      ),
    ],
  ),
  1862: lesson(
    [
      page(
        'Two kinds of quick',
        `Lio takes a sports car to the station and is there in ten minutes. The bus takes thirty. Which one is quicker?

That depends on what you ask. How long does it take one person? That’s [[latency]], and the car wins. How many people arrive per hour? That’s [[throughput]], and nobody stands a chance against the bus.

A CPU core is a sports car. It gets one single task done as soon as possible. A GPU is a line of buses.`,
        compare(
          'Latency=How long does one person wait?',
          'Throughput=How many are there after an hour?',
          columns('Car:10|Bus:30', ' min'),
          columns('Car:3|Bus:50', ''),
        ),
      ),
      page(
        'What’s on the chip',
        `Both kinds of chip are made of the same silicon. They only spend the space differently.

A CPU core guesses which way the program will go, reorders instructions, and keeps large stores close by, all so that one task never has to wait. A GPU does without most of it and fills the space with arithmetic. If somebody has to wait there, another one takes over.`,
        die('cpu|gpu', 'Simplified. Green is the part that calculates.'),
      ),
    ],
    [
      page(
        'Real numbers, both with a point',
        `Look at a desktop processor and a graphics card from the same shop. Tap through what each of them is good at.`,
        flip(
          'A CPU core=It runs at about 5.7 GHz, so one step takes 0.18 nanoseconds. Of these cores, there are 8 to 24. For a single chain of thoughts, there’s nothing better.',
          'A GPU=It runs at 2.5 GHz, not even half as fast, but an RTX 4090 has 16,384 places that calculate. All together, they manage 82.6 trillion sums per second, if you can keep all of them busy.',
          versus(
            'Per core: 5.7 GHz; guesses ahead; large stores',
            'All together: 8 to 24 cores; 32 threads or so',
          ),
          versus(
            'Per lane: 2.5 GHz; no guessing; hardly any store',
            'All together: 128 cores; 16,384 lanes; many thousands of threads',
          ),
        ),
      ),
      page(
        'Don’t compare the word “core”',
        `“16,384 cores” sounds like a thousand times a normal processor. It isn’t. What a graphics card calls a [[CUDA core]] is only one place that calculates, a pair of hands. It can’t decide anything on its own.

If you want to compare, look at the parts with a head of their own, the ones that fetch instructions and choose what’s next. An RTX 4090 has 128 of them. And a CPU core has several pairs of hands, too: with wide instructions, it adds eight or sixteen numbers in one go.`,
        table(
          'What,CPU,GPU/Cores with a head of their own,16,128/Numbers per instruction,8 to 16,32/What the label says,16 cores,16384 cores',
        ),
      ),
    ],
    [
      page(
        'Full buses, please',
        `From now on, there’s one question for every job: is there enough for everybody to do?

For a GPU, enough means thousands of equal tasks at the same time, better hundreds of thousands. With ten tasks, most seats stay empty, and the sports car has long been there. That’s not a weakness that goes away with the next model. It’s the bargain the whole chip is built on.`,
        dial(
          'Tasks at the same time',
          '10|1000|*16384|1000000',
          (t) =>
            `With {} tasks, **${{ 10: 'less than 1%', 1000: '6%', 16384: '100%', 1000000: '100%' }[t]}** of the 16,384 lanes have something to do. ${{ 10: 'The rest of the chip only makes the room warm.', 1000: 'Better, but most of them still watch.', 16384: 'Everybody has one task. Then they’re done and wait for you.', 1000000: 'Everybody is busy, and there’s more for whenever someone has to wait for memory.' }[t]}`,
          (t) => waffle(t < 16384 ? `Busy:${t < 100 ? 1 : 6}|Idle:${t < 100 ? 99 : 94}` : 'Busy:100'),
        ),
      ),
    ],
  ),
  1863: lesson(
    [
      page(
        'Thousands of triangles',
        `In 1999, a graphics card had one job. A game told it: here are three corners, here’s a color, please fill in the triangle. A whole world was made of such triangles, and the chip filled them, pixel by pixel.

NVIDIA’s GeForce 256 from that year had four pipelines, so it worked on four pixels at the same time. It was the first chip that was sold under the name GPU, for “graphics processing unit”. And it could only do what had been built into it. You could choose a few settings, but you couldn’t program it.`,
        steps(
          'Three corners arrive|Move them to the right place|Which pixels are inside?|Color each of them|Show the picture',
        ),
      ),
      page(
        'Then the games wanted more',
        `Water should ripple, skin should shimmer, and every game wanted its own kind of shadow. You can’t build all of that into a chip. So in 2001, the GeForce 3 let programmers write tiny programs, one for the corners and one for the pixels. They’re called [[shaders|shader]], because they used to do the shading.`,
        walk(
          '1999=A chip that fills triangles, four pixels at a time. Everything is built in.|2001=Small programs for corners and pixels. At first, a pixel gets only a handful of instructions.|2006=One kind of core for everything. It doesn’t matter anymore whether it works on a corner or a pixel.|2007=CUDA: the same cores, without any triangles. You program them in C.|2012=A neural network learns to recognize photos, on two graphics cards for games.',
          (i) =>
            [
              columns('Pixels at a time:4'),
              code('color = texture(wood) * light', [0]),
              strip('core|core|core|core|core|core|core|core', [0, 2, 3, 6]),
              code('__global__ void add(…)', [0]),
              columns('Errors of the others:26|With two GPUs:15', '%'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The clever detour',
        `Around 2002, some researchers looked at these chips with other eyes. A picture is a table of numbers, with one number for how bright each point is. If you lay two pictures on top of each other and let the chip add the brightness, it has just added two tables. It doesn’t have to know that there’s no picture at all.

So they disguised their problems. Weather, flowing water and proteins became textures and triangles, and the result was read back from the screen. It was terribly awkward, and often ten times as quick as a processor.`,
        flip(
          'What the researchers meant=The temperature at 24 places, now and the change in the next hour. Add them, please.',
          'What the chip saw=Two gray pictures, one half see-through. Lay them on top of each other, please.',
          table('15,16,18,21/14,15,17,19/12,14,15,16'),
          mosaic('fish 24x15', 'gray'),
        ),
      ),
      page(
        'Take off the disguise',
        `At Stanford, a group around Ian Buck built a language that hid the triangles, called Brook. NVIDIA hired Buck, and in 2007 the first version of [[CUDA]] came out. Since then, you write down in C what one worker does, and the graphics part of the chip can sleep.

Other companies have their own names for it: AMD has HIP, the browser has WebGPU, Apple has Metal. The idea behind them is the same, and so you’ll understand all of them after this course. We’ll use CUDA, because most examples in the world are written in it.`,
        code(
          `// 2003: hide it in a picture
draw_triangle(corners, texture_a, texture_b);

// 2007: just say it
out[i] = a[i] + b[i];`,
          [4],
        ),
      ),
    ],
    [
      page(
        'Why it still matters',
        `You can still see the old job in the modern chip. It loves pictures, neighbors and simple sums with thousands of equal steps. Its memory brings whole groups of numbers at a time, because pixels always come in groups.

And then came a job that nobody had planned for. Neural networks are made of huge tables that are multiplied, each number on its own. In 2012, two gaming cards with 3 GB of memory each were enough to win the best-known competition in image recognition by a wide margin. The network was called AlexNet, and they had to split it in two because it didn’t fit on one card.`,
        tiles(
          'Pictures=Millions of pixels, and all get the same treatment.|Physics=Every drop of water looks at its neighbors.|Networks=Millions of small multiplications, in any order.',
        ),
      ),
    ],
  ),
  1864: lesson(
    [
      page(
        'Two ways to describe a picture',
        `You can paint a circle like this: take a brush, start at the top, follow the line, fill it in. That’s a list of steps, and you can’t jump into the middle.

Or you go to every single stone and ask: how far are you from the center? Less than ten? Then you’re yellow. This is a [[formula|pure function]], a recipe that needs only one thing to start, the place of the stone. And because no stone needs another one, you can ask all of them at the same moment.`,
        compare(
          'Paint=Start at the top. Then go on from where you are.',
          'Ask=Where are you? Then this is your color.',
          mosaic('sun 30x18', 'laid 45'),
          mosaic('sun 30x18', 'dots 45'),
        ),
      ),
      page(
        'What a stone knows',
        `A stone gets two numbers: x, how far to the right it is, and y, how far down. More isn’t needed for circles, stripes, checkers and waves. Pick a question that every stone asks itself.`,
        choose(
          'x is below 16|x + y is even|the center is near|x and y have a common 1',
          [
            'If {}, take blue. Half of the wall is blue, and you didn’t have to draw a line.',
            'If {}, take blue. That gives you a checkerboard.',
            'If {}, take blue. That’s a disk. “Near” is the square root of a² + b², as in school.',
            'If {}, take blue. This one compares the binary digits of x and y, and nobody expects what comes out: a triangle full of triangles.',
          ],
          (i) => mosaic(['half', 'checks', 'disk', 'triangles'][i] + ' 32x32'),
        ),
      ),
    ],
    [
      page(
        'From place to number and back',
        `In memory, the wall isn’t flat. It’s a long line of numbers: first row, second row, third row. So a thread that wants to lay the stone at x and y has to work out where that is in the line.

There’s one little formula for it, and you’ll see it in nearly every kernel: skip y whole rows, then go x steps further.`,
        formula('y:the row|×|wide:stones per row|+|x:the column|=|place:in the line'),
      ),
      page(
        'Small formulas, whole worlds',
        `There are people who paint entire landscapes like this, with mountains, clouds and a setting sun, and there isn’t a single picture file involved. Only one function that says for each pixel: if you look in this direction, what do you see?

On the website Shadertoy, you can watch them do it. For 4K at sixty pictures per second, such a function is called half a billion times per second. On a processor, that’s a slide show. On the GPU, it’s a film.`,
        race(
          'GPU, all at once:16|CPU, one core:4000',
          'ms',
          'One 4K picture with a formula of about 1,500 sums per pixel (rounded)',
        ),
      ),
    ],
    [
      page(
        'When the formula isn’t enough',
        `Of course, not everything fits into this scheme. As soon as a stone has to know what the others have done, it gets interesting. Has the red run out? How many blue ones are there? Is there already a stone in this place?

You’ll meet all of these questions again, and for each of them, there’s a good answer. But try the simple way first. If you can write your problem as “ask every place on its own”, you’ve already won.`,
        cheat(
          'Ask before you start',
          'Only its own number? Perfect, start right away|Old numbers of the neighbors? Still fine, use two walls|New numbers of others? Think again, there may be a formula|Everybody writes into one place? See unit 5',
        ),
      ),
    ],
  ),
  1865: lesson(
    [
      page(
        'One scarf, a thousand people',
        `A thousand people can knit a thousand scarves in the time one person needs for one. But they can’t knit a single scarf a thousand times as quickly. Each row hangs on the one before it.

It’s the same with programs. Some work consists of many separate pieces, and some is a chain. The chain is called a [[dependency]]: this step needs the result of that one. A GPU can’t do anything about it. A crowd that waits is no quicker than one person who knits.`,
        wire(
          'Row 1:0:0|Row 2:1:0|Row 3:2:0|Row 4:3:0|Scarf A:0:1|Scarf B:1:1|Scarf C:2:1|Scarf D:3:1',
          '0>1 then|1>2 then|2>3 then',
          [4, 5, 6, 7],
        ),
      ),
      page(
        'Look at what a step reads',
        `You can find out with one question: does any step read something that another one writes? Go through these loops and look for it.`,
        walk(
          '`b[i] = a[i] * 2`=Reads its own place, writes to another list. Nobody needs anybody. Share it out.|`b[i] = a[i-1] + a[i+1]`=Reads the neighbors, but only their old numbers. The list a doesn’t change. Share it out.|`a[i] = a[i-1] + 1`=Reads what the step before has just written. That’s a chain.|`total = total + a[i]`=Everybody reads and writes the same place. It looks like a chain, but it can be saved, because the order doesn’t matter for a sum.',
          (i) =>
            [
              crew('Everybody:all', '', 8),
              crew('Everybody:all', '', 8),
              crew('One after the other:0', '', 8),
              crew('In pairs, then pairs of pairs:0 2 4 6', '', 8),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Old list, new list',
        `Suppose every stone should take the color of its neighbor on the right. If all of them write into the same wall, some will read a color that has already been changed. The result depends on who was quicker.

The cure is simple: two walls. Everybody reads from the old one and writes to the new one. In the end, you swap their names. This is called [[double buffering|double buffer]], and you’ll see it in every simulation of water, heat or fire.`,
        flip(
          'One wall=Somebody has already changed the stone that you’re about to read. The next run gives another picture.',
          'Two walls=The old wall stays as it is until everybody is done. The order doesn’t matter at all.',
          code('wall[i] = wall[i + 1];', [0]),
          code('after[i] = before[i + 1];\nswap(before, after);', [0]),
        ),
        1,
      ),
      page(
        'Is it really a chain?',
        `Sometimes only the recipe is a chain. “Take last year’s money and add 5%” sounds like one step after the other. But you can also say: 100 times 1.05 to the power of the year. Now year 40 doesn’t have to wait for year 39.

Or take the running total of a list. It looks hopeless, and still there’s a way to do it in a few rounds with everybody busy. You’ll build it in unit 6. So don’t give up too early. Ask what you want to know, not how you’ve always worked it out.`,
        versus(
          'As a chain: 100; then × 1.05; then × 1.05; then × 1.05',
          'As a formula: year 1: 100 × 1.05¹; year 2: 100 × 1.05²; year 3: 100 × 1.05³',
        ),
      ),
    ],
    [
      page(
        'Four kinds of work',
        `In the end, nearly every job belongs to one of these four kinds. The first two feel at home on a GPU at once. The third needs a trick, and for the last one, you’d better ask Tove in the office.`,
        labels(
          'stack',
          'Separate=Every piece on its own: pixels, passwords, prices.|Neighbors=Read a few old numbers around you: blur, heat, water.|Gather=Many numbers become one: sums, maxima, counting.|Chain=The next step can’t even be guessed: follow a trail, unpack an old file format, play chess move by move.',
        ),
      ),
    ],
  ),
  1866: lesson(
    [
      page(
        'A hundred times, and nobody notices',
        `Lio has rewritten the arithmetic for the GPU. That part is a hundred times as quick now! Lio starts the whole program, looks at the clock, and it’s not even five times as quick.

What has happened? The program also loads files, unpacks them and saves the result. These parts still take just as long. Before, they were hidden behind the big one. Now they’re all that’s left.`,
        compare(
          'Before=100 seconds, and 80 of them are arithmetic.',
          'After=20.8 seconds. The arithmetic is the thin line that you can hardly see.',
          columns('Load:5|Unpack:10|Compute:80|Save:5', ' s'),
          columns('Load:5|Unpack:10|Compute:0.8|Save:5', ' s'),
        ),
      ),
      page(
        'The limit is what stays behind',
        `You know this rule if you’ve taken the course on concurrency: [[Amdahl’s law]]. For a GPU, it’s even stricter, because its part gets so much quicker that everything else sticks out.`,
        dial(
          'Percent of the time that the GPU takes over',
          '50|80|*90|95|99',
          (p) =>
            `If the GPU takes over {}% and does it a hundred times as quickly, the program is **${(100 / (100 - p + p / 100)).toFixed(1)} times** as quick. With an infinitely quick GPU, it would be ${100 / (100 - p)} times.`,
          (p) => ({
            art: 'columns' as const,
            unit: ' s',
            say: 'Out of 100 seconds',
            bars: [
              ['Stays behind', String(100 - p)],
              ['On the GPU', (p / 100).toFixed(1)],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Where people look first',
        `When a program with a GPU is too slow, people tend to polish the kernel. In most cases, that’s the wrong end. Watch the whole trip of the data once, from the disk to the screen, and write the time next to each part.

Typical finds: photos are unpacked one by one on the CPU. The CPU puts numbers into the right order for ages. Or the GPU has nothing to do for half of the time, because nobody brings anything.`,
        lengths(
          'Read from disk:30|Unpack and sort:45|Bring to the GPU:5|Compute:8|Save:12',
          's',
          'A real find: the kernel that everybody talks about takes 8 of 100 seconds',
        ),
      ),
      page(
        'Three ways to push the limit',
        `Once you know which part holds you up, there are only three things you can do about it. Tap them. They work for the workshop just as well as for a program.`,
        parts(
          'row',
          'Take it along=Move that part to the GPU as well. Unpacking photos, sorting, filtering: there are good libraries for all of it.|Overlap it=Fetch the next batch while the crew works on this one. The total is then only as long as the slower of the two.|Skip it=Load once and use it many times. Or save only every tenth result.',
        ),
      ),
    ],
    [
      page(
        'A sum on the back of an envelope',
        `Before you write a single kernel, do this. It takes two minutes, and it has saved many people a wasted month.

Measure the program as it is. Take the part that could move to the GPU, and assume that it takes no time at all. What’s left is the best you can ever get. If that’s good enough, start. If it isn’t, look for another part first.`,
        code(
          `total      = 100 s
for the GPU =  80 s
best case  = 100 / (100 - 80) = 5 times`,
          [2],
        ),
      ),
    ],
  ),
  1867: lesson(
    [
      page(
        'The truck stands in between',
        `Office and hall aren’t next door. The GPU has its own memory, and the numbers are in the memory of the CPU. So before the crew can start, a truck has to bring everything over, and in the end, it brings the result back.

The road is called [[PCIe]]. In one direction, the fifth generation carries up to 63 GB per second. That sounds like a lot, but the memory of the GPU itself delivers a thousand or more. The truck is the narrowest place in the whole workshop.`,
        lengths(
          'PCIe 4, one direction:32|PCIe 5, one direction:63|Memory of an RTX 4090:1008|Memory of an H100:3350',
          'GB/s',
        ),
      ),
      page(
        'What costs time, and when',
        `Every trip has two prices. One is fixed: somebody has to call the driver, open the gate, fill in a form. That’s a few millionths of a second, no matter whether you send one stone or a million. The other one grows with the load.`,
        dial(
          'Stones, 4 bytes each',
          '1|1000|*100000|10000000',
          (k) =>
            `For {} stones, the trip takes about **${{ 1: '10', 1000: '10.2', 100000: '26', 10000000: '1,610' }[k]} microseconds**. ${{ 1: 'Practically all of it is paperwork.', 1000: 'The stones hardly count, only the paperwork.', 100000: 'Now more than half of it is driving.', 10000000: 'Nobody notices the paperwork anymore.' }[k]}`,
          (k) => ({
            art: 'columns' as const,
            unit: ' µs',
            say: 'At 25 GB per second and 10 µs for getting started',
            bars: [
              ['Paperwork', '10'],
              ['Driving', String(+((k * 4) / 25000).toPrecision(2))],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Many sums per stone, or many rounds',
        `So when is it worth it? There has to be enough work waiting at the other end. There are two ways to get there.

Either each stone needs a lot of arithmetic, like in a neural network or a ray of light that bounces through a room. Then the trip hardly matters. Or each round is short, but there are many of them, and the stones stay in the hall between the rounds. Then the trip is paid once and used a thousand times.`,
        versus(
          'Not worth it: bring the wall; brighten it once; take it back',
          'Worth it: bring the wall; simulate 10,000 steps of water; take back one picture',
        ),
      ),
      page(
        'The most common mistake',
        `It’s so easy to miss, because every single line looks right. In a loop, the wall is brought, changed, and taken back, a hundred times. Each round is correct. Together, they mostly drive around.

It happens by accident, too. Somebody just wants to print a number in each round to see whether things are going well. For that, everything has to stop, and the truck fetches a single number.`,
        flip(
          'With the truck in the loop=The GPU works for a tenth of the time. The rest is road.',
          'Truck before and after=The same work, and the crew never puts the tools down.',
          shifts(
            'Truck:0-3 there;4-7 back;7-10 there;11-14 back;14-17 there;18-21 back|Crew:3-4! ;10-11! ;17-18! ',
            '',
            '',
            '',
            21,
          ),
          shifts('Truck:0-3 there;6-9 back|Crew:3-4! ;4-5! ;5-6! ', '', '', '', 21),
        ),
        1,
      ),
    ],
    [
      page(
        'Same house, no truck',
        `In a phone, and in many laptops, the GPU sits on the same chip as the CPU, and both use the same memory. Nothing has to be driven anywhere. It’s called [[unified memory]] there, or integrated graphics.

This sounds ideal, but it has its price: the shared memory is much slower than the one on a large card, and there’s less space for arithmetic. For a small job, the little one next door wins. For a large one, it’s worth calling the truck.`,
        table(
          'Question,Card of its own,On the same chip/How do numbers get there?,By truck,They’re already there/Memory per second,1000 GB and more,50 to 500 GB/Good for,Large jobs that stay,Small jobs back and forth',
        ),
      ),
    ],
  ),
  1868: lesson(
    [
      page(
        'Monday morning, six orders',
        `The workshop opens. In the office, there’s one person with a quick mind. In the hall, there’s a thousand people with time on their hands. And on the desk, there are six orders.

It’s tempting to send everything to the hall, because it looks so impressive. But you know better now. Each order gets three questions, and the answers tell you where it belongs.`,
        story(
          'Is there enough?=A thousand equal pieces, better a hundred thousand.|Does anyone have to wait?=Then it’s a chain, and it stays in the office.|Is it worth the trip?=Much work per stone, or many rounds in the hall.',
        ),
      ),
      page(
        'Practice on real programs',
        `These aren’t mosaics anymore. They’re jobs that real programs have to do, and each has its reason to go to one side or the other. Tap them, and look for the three questions in the answers.`,
        parts(
          'grid',
          'Sharpen a photo=GPU. Twelve million pixels, and each one only looks at its neighbors.|Read a web page=CPU. What a sign means depends on everything that came before it.|Train a network=GPU. Large tables, multiplied millions of times, and the data stays there.|Look up one customer=CPU. One question, one answer, and it’s done before the truck has started.|Weather for tomorrow=GPU. A billion little boxes of air, thousands of rounds.',
        ),
      ),
    ],
    [
      page(
        'Both of them, please',
        `The best answer is often “both”. The office reads the file, decides what has to be done, and writes the slips. The crew does the heavy part. In the meantime, the office doesn’t sit around. It gets the next order ready.

That’s how nearly every large program with a GPU works. The CPU is the boss who thinks in steps, the GPU is the crowd that works in width. Neither replaces the other.`,
        race(
          'Office alone:1135|Crew alone:244|Both together:31',
          'ms',
          'The six orders from the simulator. Alone, neither of them comes close.',
        ),
      ),
      page(
        'What you’d say in an interview',
        `“Would you use a GPU for this?” is a popular question, and “yes, GPUs are fast” isn’t an answer.

Talk about the shape of the work instead. How many equal pieces are there? What do they need from each other? How much arithmetic is there per byte that has to be moved? And what stays behind on the CPU? With these four, you can talk about almost any problem, even one you’ve never seen.`,
        cheat(
          'Four questions',
          'How many pieces? Thousands or more|What do they need from each other? Nothing, or old numbers|How much work per byte? The more, the better|What stays behind? That decides how quick it gets',
        ),
      ),
    ],
    [
      page(
        'What you know after this unit',
        `A GPU isn’t a better CPU. It’s a bargain: every single hand is slower, and in return, there are thousands of them. It pays off if there’s enough to do, if nobody has to wait for others, and if the trip is worth it.

So far, we’ve only watched from the outside. In the next unit, you’ll write the sheet that every worker gets, and you’ll find out how stone number 77 knows that it’s number 77.`,
        tiles(
          'Latency=How long one task takes. The office wins.|Throughput=How much gets done per second. The crew wins.|The slow part=Whatever stays behind decides in the end.|The truck=Load it well, and don’t send it often.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
