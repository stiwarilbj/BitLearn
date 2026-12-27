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
  note,
  page,
  parts,
  race,
  roof,
  shifts,
  steps,
  table,
  tiles,
  trolley,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1909: lesson(
    [
      page(
        'Two ways to be slow',
        `Lio’s kernel is slow, and there are two possible reasons. Either the crews have too much to work out. Or they stand around because the trolleys don’t come quickly enough. In the first case, you’d need fewer sums. In the second, fewer sums wouldn’t change a thing.

So before you change anything, you have to know which of them it is. For that, there’s a drawing that fits on a napkin, and it’s called the [[roofline]].`,
        roof(
          82600,
          1008,
          'Copy a wall:0.25|Blur:4|Weather:20|Many sums:120',
          'An RTX 4090: 1,008 GB per second and 82.6 trillion sums per second',
        ),
      ),
      page(
        'One number for every kernel',
        `All you need to know is how many sums you do for each byte that you fetch. A kernel that only copies has zero. One that thinks about each stone for a long time has a hundred.`,
        dial(
          'Sums per byte',
          '1|4|*16|64|128',
          (n) =>
            n * 1008 < 82600
              ? `With {}, the road brings enough for **${(n * 1.008).toFixed(0)}** trillion sums per second. The card could do 82.6. The road is the brake.`
              : `With {}, the road would allow ${(n * 1.008).toFixed(0)} trillion, but the crews only manage **82.6**. Now the sums are the brake.`,
          (n) => columns(`The road allows:${Math.round(n * 1.008)}|The crews can do:83`, ' T'),
        ),
      ),
    ],
    [
      page(
        'What to do under which roof',
        `If you’re under the slope, look at your stones. Fetch fewer of them, make them smaller, keep them on the shelf, or join two kernels so that you only fetch them once. Everything from the unit about the warehouse helps here.

If you’re under the flat part, look at your sums. Is there an easier formula? Do all seats work? And if you’re far below both, something else is wrong, and you haven’t found it yet.`,
        versus(
          'Under the slope: fetch less; smaller numbers; use the shelf; join kernels',
          'Under the flat part: an easier formula; no empty seats; two sums in one',
        ),
      ),
      page(
        'Sums are cheap, stones are dear',
        `On this card, you need more than 80 sums for each byte to keep everybody busy. That’s over 300 for a single \`float\`.`,
        choose(
          'adding two pictures|blurring with 81 neighbors|multiplying large tables',
          [
            'When {}, you do one sum for 12 bytes. The hall is nearly empty.',
            'When {}, you get about 160 sums for 8 bytes, if the neighbors are on the shelf. That’s a lot better, and still under the slope.',
            'When {}, one stone is used thousands of times. That’s why this job fits GPUs like no other.',
          ],
          (i) =>
            columns(
              ['Needed:82|You have:0.1', 'Needed:82|You have:20', 'Needed:82|You have:500'][i],
              '',
              'Sums per byte',
            ),
        ),
      ),
    ],
    [
      page(
        'An honest ceiling',
        `The best thing about the roof is that it tells you when to stop. If your kernel gets 9 trillion sums per second and the roof above it is at 10, you’re done. No trick in the world will make it ten times faster, unless you change the plan itself.

And if the roof is at 60, you know there’s something to find. Without that number, people either give up too early or spend three weeks on the last two percent.`,
        lengths(
          'What you get:9|The roof above you:10|The number on the box:82.6',
          'trillion',
          'You’re at 90% of what’s possible here, not at 11%',
        ),
      ),
    ],
  ),
  1910: lesson(
    [
      page(
        'What’s in 82.6 trillion?',
        `On the box of an RTX 4090, you’ll find this number: 82.6 trillion sums per second. It isn’t a lie, and nobody has ever measured it with a normal program either. Take it apart, and you’ll see why.

There are 16,384 cores. Each of them ticks 2.52 billion times per second. And in each beat, a core can multiply and add in one go, which counts as two. That’s it. It’s the number for a hall in which nobody ever waits, not even for a moment.`,
        formula(
          '16,384:cores|×|2.52 billion:beats per second|×|2:times and plus|=|82.6 trillion:sums per second',
        ),
      ),
      page(
        'Where it goes',
        `Follow the number through a normal kernel, step by step. Nothing that happens here is a mistake. It’s only everyday life.`,
        walk(
          'On the box=Everybody works in every beat, always with “times, then plus”.|Only additions=This kernel doesn’t multiply much. Half is gone.|Empty seats=There’s an `if`, and 40% of the people sit it out.|The road=In the end, the trolleys only bring enough for nine.',
          (i) =>
            columns(
              ['The box:82.6', 'The box:82.6|Now:41.3', 'The box:82.6|Now:24.8', 'The box:82.6|Now:9'][
                i
              ],
              ' T',
            ),
        ),
      ),
    ],
    [
      page(
        'The small print on the label',
        `If you compare two cards, look at which kind of sum they’re talking about. The same H100 can do 34, 67 or nearly 1,000 trillion per second, depending on whether it works with 64, 32 or 16 bits, and whether it uses the special units for tables.

On gaming cards, sums with 64 bits are extra slow, at 1/64 of the speed. If your program says \`double\` somewhere by accident, that alone explains why it crawls.`,
        table(
          'Kind of number,H100,Good for/64 bits,34 T,weather and physics/32 bits,67 T,pictures and games/16 bits in tables,990 T,neural networks',
        ),
      ),
      page(
        'Cores that aren’t cores',
        `One more word that sounds larger than it is. A CPU has 16 cores and a GPU has 16,384. So is that a thousand times more?`,
        flip(
          'What the ad counts=Every single seat is called a core.',
          'What’s fair to compare=A core of a CPU decides on its own what to do next. On a GPU, only a whole room does that, and there are 128 of them.',
          columns('CPU:16|GPU:16384', '', 'Cores, according to the box'),
          columns('CPU cores:16|GPU rooms:128', '', 'Places with a caller of their own'),
        ),
      ),
    ],
    [
      page(
        'So which number helps you?',
        `Take the label as a border, not as a promise. For a kernel that fetches a lot, the more useful number is the other one: how many gigabytes per second. Two cards with the same trillions can differ by a factor of three there, and your program will notice.

What’s a good result? For multiplying large tables, 80% of the label is normal. For a simulation, 20% can be excellent. And for a graph with tunnels in all directions, 2% may be all there is.`,
        columns(
          'Tables:80|Simulation:20|Graphs:2',
          '%',
          'What good programs get out of the number on the box, roughly',
        ),
      ),
    ],
  ),
  1911: lesson(
    [
      page(
        'Four microseconds!',
        `Lio runs in with a piece of paper: the new kernel only takes four microseconds! Tove looks at it and asks, “Did you wait?” Lio didn’t. The clock stopped as soon as the slip had been handed over. At that moment, nobody in the hall had touched a single stone.

A GPU works on its own. The office gives it a job and goes on at once. That’s good, because both can work at the same time. But if you measure like that, you’ve measured the slip.`,
        shifts(
          'Office:0-1 slip;1-9 does something else|Hall:1-9! lays stones',
          'ms',
          '1 stop',
          'The clock stops, and the work has only just begun',
          10,
        ),
      ),
      page(
        'Wait, warm up, repeat',
        `Measuring isn’t hard, but it takes a bit of care. With these habits, which take a minute, your numbers can be trusted.`,
        parts(
          'grid',
          'Wait=Call `cudaDeviceSynchronize()` before you start the clock, and once more before you stop it.|Warm up=The first run also sets everything up, and that can take a fifth of a second. Throw it away.|Repeat=Measure at least five times. If the numbers jump around, find out why.|Take the middle=The median doesn’t mind if one run was disturbed. The average does.',
        ),
      ),
    ],
    [
      page(
        'What exactly are you timing?',
        `“The GPU is ten times faster” can mean very different things. Did you count the ride on the truck? Did you count loading the picture from the disk? If the kernel takes 2 milliseconds and the truck 20, both numbers are true, and only one of them helps the person who’s waiting.

So always say where your clock starts and where it stops. And compare with a good CPU program, one that uses all its cores. Against a slow one, everybody wins.`,
        shifts(
          'All of it:0-4 load;4-14 truck there;14-16! kernel;16-26 truck back',
          'ms',
          '',
          'Two milliseconds or 26? It depends on what you ask',
          26,
        ),
      ),
      page(
        'Better clocks',
        `A clock in the office always sees the slip and the way back, too. For short kernels, there are better ones.`,
        choose(
          'a clock in the office|a mark in the line of jobs|a profiler',
          [
            'With {}, you’re fine if the job takes longer than a millisecond and you wait for the end.',
            'With {}, the GPU itself notes when it passed. In CUDA, that’s an event, and it’s exact to about half a microsecond.',
            'With {}, you don’t only get the time but also the reasons: empty seats, half-empty trolleys, crews that wait.',
          ],
          (i) =>
            shifts(
              [
                'Office:0-1 slip;1-7? waits|Hall:1-6 kernel',
                'Marks:1-1.4! A;6-6.4! B|Hall:1.4-6 kernel',
                'Seats:1-6 62% busy|Trolleys:1-6 half empty|Hall:1-6 kernel',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A result that’s too good',
        `When a measurement makes you happy, that’s exactly the moment to be suspicious. A speedup of 1,000 is nearly always a mistake: no waiting, a kernel that crashed right away, or a compiler that noticed that nobody uses the result and left out the work.

So check the result as well, not only the time. A kernel that gives the wrong picture in two milliseconds is no faster than one that gives none.`,
        note(
          'Before you believe it',
          'Did I wait: at the start and at the end|Is it right: compare the result|Is it stable: five runs, similar numbers|Is it fair: a good CPU version next to it',
        ),
      ),
    ],
  ),
  1912: lesson(
    [
      page(
        'How exact does a stone have to be?',
        `A normal number takes 4 bytes, and with seven digits, it can say 0.7314159. But we’re talking about the brightness of a stone. Would anybody see the difference between 0.7314159 and 0.73?

If you store it in one byte, you get 256 steps of brightness. That’s what every photo on your phone does. And a trolley with 128 bytes now brings 128 stones instead of 32. For a kernel that waits for trolleys, nothing helps as much as this.`,
        lengths('4 bytes each:32|2 bytes each:64|1 byte each:128', 'stones', 'What fits on one trolley'),
      ),
      page(
        'What a number is made of',
        `A [[float]] is stored like in a science book: a few digits, and how far to move the point. With 32 bits, there’s room for both. With 16, you have to choose.`,
        choose(
          'float|half|bfloat16',
          [
            '{} has 8 bits for the size and 23 for the digits. That’s seven digits and numbers up to 10³⁸.',
            '{} has 5 bits for the size and 10 for the digits. That’s three digits, and it ends at 65,504.',
            '{} has 8 bits for the size and only 7 for the digits. It’s rough, but it never runs out of room.',
          ],
          (i) => columns(['Size:8|Digits:23', 'Size:5|Digits:10', 'Size:8|Digits:7'][i], ' bits'),
        ),
      ),
    ],
    [
      page(
        'Small when stored, large when used',
        `There’s a trick that nearly everybody uses. In the warehouse, the numbers are small. When a crew takes them into its pockets, it turns them into full 32 bits, does its sums, and only rounds at the very end.

So the rounding happens once and not after every step. The trolleys are full, the sums are exact, and you get the best of both. In CUDA, it’s only a conversion on the way in and one on the way out.`,
        steps('One byte in the warehouse|A float in the pocket|Ten exact sums|One byte again'),
      ),
      page(
        'Where it goes wrong',
        `Fewer digits aren’t always harmless. It depends on what you do with the numbers later on, and these four cases come up again and again.`,
        parts(
          'grid',
          'Long sums=Add up a million numbers with three digits, and the small ones vanish. Keep the total in 32 bits.|Small differences=10.01 minus 10.00 is 0.01. With three digits, it’s 0.|Large numbers=A `half` ends at 65,504. A price in cents gets there quickly.|Pictures=Brightness from 0 to 1 is fine with 8 bits. That’s how screens work.',
        ),
      ),
    ],
    [
      page(
        'Why the special units like it small',
        `It isn’t only about the trolleys. Multiplying two numbers with 16 bits takes about a quarter of the space on the chip that 32 bits need. So for the same price, you get more of these units, and that’s what the makers did.

On an H100, a sum with 32 bits runs at 67 trillion per second. In tables with 16 bits, it’s nearly 1,000. That’s the main reason why every neural network today is trained with half the digits. How that works without losing anything is a lesson of its own.`,
        columns('32 bits:67|16 bits, in tables:990', ' T', 'Sums per second on an H100'),
      ),
    ],
  ),
  1913: lesson(
    [
      page(
        'Three nice little kernels',
        `Lio has cleaned up. There’s now one kernel that makes the wall brighter, one that gives it a tint, and one that makes sure that no value is above 255. Each of them is easy to read and has its own test. As a programmer, you’d nod.

But for a crew, the day looks like this: walk to the warehouse, fetch a stone, add 1, walk back. Then walk to the warehouse, fetch the same stone, multiply by 2, walk back. The sums take a moment. The rest is walking.`,
        shifts(
          'Three kernels:0-4 fetch;4-4.5! ;4.5-8 back;8-12 fetch;12-12.5! ;12.5-16 back;16-20 fetch;20-20.5! ;20.5-24 back',
          '',
          '',
          'The three thin lines are the work',
          24,
        ),
      ),
      page(
        'Do it while you hold it',
        `The way out sounds almost too simple. When you have the stone in your hand, do everything that you’re going to do with it. That’s called [[fusion]].`,
        flip(
          'Three kernels=Six walks for each stone.',
          'One kernel=Two walks for each stone, and the same three sums.',
          columns('Walks:6|Sums:3'),
          columns('Walks:2|Sums:3'),
        ),
      ),
    ],
    [
      page(
        'What can’t be joined',
        `As soon as a step looks at the neighbors, it gets tricky. A blur needs the finished value of the stone next door. If you do “brighten” and “blur” in one go, the neighbor may not be bright yet.

You could work out the neighbor’s brightness yourself, too. Then nine people work out the same value, but nobody has to walk. That can still pay off, because sums are cheap and walks are dear. Decide it by measuring.`,
        crew(
          'blue# Brightened:0-14|coral# Not yet:15 16|sun# Wants to blur now:14',
          'Person 14 needs number 15, and it isn’t ready',
        ),
      ),
      page(
        'How many steps are worth it?',
        `The more small steps there are, the more you gain, because each of them brings its own two walks. With one step, there’s nothing to join.`,
        dial(
          'Small steps in a row',
          [1, 10, 3],
          (n) =>
            `{} ${n === 1 ? 'step' : 'steps'} as single kernels take ${n * 200} beats, joined ${200 + (n - 1) * 8}. That’s **${((n * 200) / (200 + (n - 1) * 8)).toFixed(1)}** times faster.`,
          (n) =>
            columns(
              `Single kernels:${n * 200}|One kernel:${200 + (n - 1) * 8}`,
              '',
              'Beats, if fetching takes 200 and a step takes 8',
            ),
        ),
      ),
    ],
    [
      page(
        'Let somebody else join them',
        `Do you have to give up your nice little functions for that? No. Write the steps as small functions for one stone, and call them one after the other in a single kernel. It stays readable, and each one can be tested on its own.

Or let a compiler do it. In PyTorch, \`torch.compile\` looks at your whole model, finds steps like these, and writes a joined kernel for you. The old rule still helps you understand why it’s faster: it’s not the sums, it’s the walks.`,
        code(
          `int stone = wall[me];
stone = brighten(stone);
stone = tint(stone);
stone = clamp(stone);
wall[me] = stone;`,
          [0, 4],
        ),
      ),
    ],
  ),
  1914: lesson(
    [
      page(
        '“We need a second card”',
        `The team wants to buy another GPU. The display for the old one shows 100%, day and night, so it’s clearly full. Tove walks over to the hall and opens the door. Inside, there’s one single person with a broom.

Both are true. The number on the display answers one question only: was any kernel running just now? It doesn’t matter whether that kernel has a million people at work or one.`,
        waffle('At work:1|Empty:99'),
      ),
      page(
        'What the number means',
        `The tool is called \`nvidia-smi\`, and its number is the share of time in which at least one kernel was running. NVIDIA writes it like that in its documents, too.`,
        walk(
          'One crew, all the time=A kernel with 32 people runs without a pause.|A full hall, half of the time=Everybody works, and then the office thinks for a while.|A full hall, all the time=That’s what you wanted. And the display says the same as at the start.',
          (i) =>
            columns(
              [
                'Display:100|Really at work:0.03',
                'Display:50|Really at work:50',
                'Display:100|Really at work:100',
              ][i],
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'A low number tells you more',
        `So is the number useless? Not at all. If it’s low, that’s a clear sign. The GPU is waiting for the office. Maybe pictures are being loaded from the disk, maybe a single CPU core is cutting them to size, one after the other.

In that case, no better kernel helps you, because the brake isn’t in the hall. Load ahead, use more workers, or move the cutting onto the GPU as well.`,
        shifts(
          'Office:0-3 loads;4-7 loads;8-11 loads|Hall:0-3? ;3-4! ;4-7? ;7-8! ;8-11? ;11-12! ',
          '',
          '',
          'The hall is empty for three quarters of the time',
          12,
        ),
      ),
      page(
        'Better questions',
        `If the display says 100% and you’d still like to know whether the hall is full, ask further. These four take you a minute each.`,
        parts(
          'grid',
          'How many watts?=A hall in which everybody works draws hundreds. If a 700-watt card draws 150, hardly anybody is there.|How many rooms?=The profiler shows which share of the rooms had a crew at all.|How many seats?=And how many of the 32 were at work in each call.|How full is the road?=If the memory is at its limit, more people won’t help.',
        ),
      ),
    ],
    [
      page(
        'Three layers of idle',
        `Think of it as three doors, one behind the other. Is there a kernel at all? If so, are all rooms used? And if they are, does everybody in them do something?

The display only looks through the first door. The profiler opens the other two. And what you find there usually has a name that you already know: pauses for the truck, blocks that are too small, crews that split up at an \`if\`.`,
        labels(
          'stack',
          'Time=Is a kernel running? The display sees this.|Rooms=Are there enough blocks for all of them?|Seats=Do all 32 work in each call?|Sums=Do they work something out, or do they wait for trolleys?',
        ),
      ),
    ],
  ),
  1915: lesson(
    [
      page(
        'Why is it so warm in here?',
        `A large card draws 700 watts. That’s a small heater, and in a data center, there are eight of them in a box the size of a suitcase. In the end, everything that comes in through the plug goes out as heat, and somebody has to get rid of it.

What needs so much power? You’d think it’s the sums. But an addition costs next to nothing. What costs a lot is getting the two numbers there.`,
        lengths(
          'Add two numbers:0.9|From nearby memory:10|From the large memory:650',
          'pJ',
          'Energy per operation in an older kind of chip, in trillionths of a joule',
        ),
      ),
      page(
        'Every way has its price',
        `The numbers are from a well-known talk by Mark Horowitz in 2014. Chips have become better since, but the order has stayed the same: the farther away, the dearer.`,
        choose(
          'in the pocket|on the shelf|in the warehouse',
          [
            'If the number is {}, the sum itself is the largest part of the bill.',
            'If the number is {}, fetching it costs about ten times as much as the sum.',
            'If the number is {}, you pay for one sum and 700 more that you didn’t get.',
          ],
          (i) => waffle(['The sum:60|The way:40', 'The sum:9|The way:91', 'The sum:1|The way:99'][i]),
        ),
      ),
    ],
    [
      page(
        'Fast and thrifty are friends',
        `There’s good news in this. What makes your kernel faster nearly always saves power as well: fewer trolleys, smaller numbers, more work on the shelf. You don’t have to choose between the two.

It also explains why the special units for tables are so thrifty. They fetch a number once and use it many times on the spot. The sum isn’t cheaper. The walks are gone.`,
        tiles(
          'Fewer walks=Keep on the shelf what you need twice.|Smaller numbers=Half the bits, half the load.|Use it again=One fetch, many sums.',
        ),
      ),
      page(
        'Slower beats, same time',
        `A chip that ticks faster needs a higher voltage, and that makes every single beat more expensive. If your kernel waits for trolleys anyway, you can turn down the clock, and nobody notices.`,
        flip(
          'Full speed=The crews wait at 2 billion beats per second. It doesn’t help, but it’s warm.',
          'Half speed=The road is as fast as before. The kernel takes the same time and needs about a quarter less energy.',
          columns('Time:100|Watts:526'),
          columns('Time:100|Watts:384'),
        ),
      ),
    ],
    [
      page(
        'What power decides',
        `Power is the real border for large halls. A hall with 16,000 cards needs more than 11 megawatts for the cards alone, as much as a small town. You can’t simply plug that in.

So people ask more and more often for sums per watt, not for sums per second. If two kernels are equally quick, the one that fetches less is better. It leaves room for more cards on the same cable.`,
        formula('16,000:cards|×|700:watts each|=|11.2:megawatts'),
      ),
    ],
  ),
  1916: lesson(
    [
      page(
        'Ten times too slow',
        `The preview of the wall takes 100 milliseconds per picture. It has to be ten, or people will notice that it stutters. Lio already has an idea: “I’ll write the inner loop in a cleverer way!” Tove asks how much time the inner loop takes. Lio doesn’t know.

That’s where all bad days begin. Don’t guess. First, look at the whole picture from far away, and only then go closer.`,
        steps(
          'Is the hall busy at all?|Which kernel takes the longest?|Does it wait for stones or for sums?|Now change one thing|Measure again',
        ),
      ),
      page(
        'From far to near',
        `There are two tools for this, one for the view from far away and one for a close look. People often reach for the wrong one first.`,
        walk(
          'The timeline=Look at the whole program: truck, kernels, pauses. In CUDA, that’s Nsight Systems.|The largest one=Pick the bar that takes the most time. Ignore the rest for now.|The kernel=Now look inside: seats, trolleys, waiting. That’s Nsight Compute.|One change=Repair the largest thing, measure, and start again at the top.',
          (i) =>
            [
              shifts('Truck:0-6 ;14-18 |Hall:6-14! '),
              columns('Truck:62|Kernel A:30|Kernel B:8', ' ms'),
              table(
                'Kernel A,Measured/seats at work,91% of 32/trolley space used,only 12%!!/waiting for memory,78% of the time!!',
              ),
              columns('Before:100|After:39', ' ms'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Reading the table',
        `A profiler shows you a hundred numbers, and that can be scary. You only need a few of them, and you know them all already.

Which share of the seats was at work? How much of what the trolleys brought was used? How long did the crews wait, and for what? If one of these numbers is terrible, you’ve got your suspect. If they’re all fine, the problem is outside the kernel, and you should go back to the timeline.`,
        cheat(
          'What does the number say?',
          'Seats at work: Low? Crews split up at an if|Trolley space: Low? The stones are scattered|Waits for memory: High? Fetch less, or keep it|Rooms in use: Low? Too few or too small blocks|Pauses: Many? The office is too slow',
        ),
      ),
      page(
        'What a repair can bring at most',
        `Before you start, work out what you’d gain if the part took no time at all. That’s the upper limit, and you’ve got it in ten seconds.`,
        dial(
          'Share of the time',
          '5|10|25|*50|90',
          (n) =>
            `If something takes {}% of the time and you make it disappear, everything is at most **${(100 / (100 - n)).toFixed(n < 50 ? 2 : 0)}** times as fast.${n < 20 ? ' Leave it for a rainy day.' : ''}`,
          (n) => columns(`Before:100|After:${100 - n}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Your toolbox against the brake',
        `You’ve got a real skill now: you can tell a slow kernel why it’s slow. Under which roof is it? What does the clock really say? Are the numbers too large, the walks too many, the seats empty?

Next comes the job that fits this hall like no other, and that has made these cards famous: multiplying tables. It’s behind every picture that a computer recognizes and behind every answer from a chatbot.`,
        lengths(
          'As it was:100|Without the truck:39|Neighbors together:18|One path per crew:14',
          'ms',
          'One picture after each repair, in the order of the pain. The first repair brought more than all others together.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
