import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  compare,
  dial,
  flip,
  formula,
  labels,
  lesson,
  lines,
  page,
  ruler,
  runs,
  story,
  table,
  tiles,
  versus,
  waffle,
  walk,
  waves,
} from '../../read/model.ts'

export const performance = [
  lesson(
    [
      page(
        'The metronome',
        `A pianist sets the metronome to 60. That’s one beat per second. At 120, it’s two per second, so there’s half a second between them.

On a processor, it’s called [[frequency]], and it’s given in gigahertz. One gigahertz is a billion beats per second. Between two of them, there’s a billionth of a second: one *nanosecond*.`,
        waves('1 GHz:0000111100001111|2 GHz:0011001100110011|4 GHz:0101010101010101'),
      ),
      page(
        'A second is an eternity',
        `You can’t imagine a nanosecond. So let’s stretch time a bit: say one tick lasts a whole second.

From this perspective, it’s easier to understand why processors do so much to avoid waiting.`,
        walk(
          'Tick=A simple addition: 1 second.|Memory=Fetching a value from main memory: 4 minutes.|SSD=Reading from the drive: about 3 days.|Internet=A message to another continent and back: 13 years.',
        ),
      ),
    ],
    [
      page(
        'The end of the race',
        `For decades, the clock got faster every year. Around 2005, it stopped.

Since then, chips have become better in other ways: more work per tick, and more cores.`,
        python(
          `volts = 1.4  # try 0.8
ghz = 5

# The voltage counts twice, because it's squared.
heat = 16.3 * volts * volts * ghz
print("heat:", round(heat), "watts")`,
          'Use a lower voltage: `0.8`.',
          'volts = 1.4 ~> volts = 0.8',
          'heat: 52',
        ),
      ),
      page(
        'Forty years in one picture',
        `Around 1980, a PC ran at about 5 megahertz. In 1990, it was 25, in 2000 already 1,000, and five years later almost 4,000.

And today? Around 5,000. If it had gone on as before, we’d be past a million by now. This bend in the curve has changed the entire industry, and you’ll keep meeting its consequences in the second half of this course.`,
        ruler('5:1980|25:1990|1000:2000|5000:today', '', true),
      ),
    ],
    [],
    [
      'A faster clock leaves less time for each tick. One gigahertz means a billion ticks per second, so how long is one of them?',
      'A quarter of a nanosecond per tick. How many of those fit into one whole nanosecond?',
    ],
    [
      'Twice the rate, half the time. The two always go hand in hand.',
      'One divided by the other: that’s how you get from ticks per nanosecond to nanoseconds per tick.',
    ],
    'One billion ticks share one second.|Twice as many, so half as long.|Four fit into a nanosecond.|Half a billion, so twice as long.',
  ),
  lesson(
    [
      page(
        'Three knobs',
        `How long do you need to climb the stairs of a tower? It depends on how many steps there are, how many breaths each step takes, and how fast you breathe.

A program is no different. *How many instructions* are there, *how many ticks* does each take, and *how long* is one tick? The middle one is called [[CPI]], cycles per instruction.`,
        formula('200:instructions|×|2:ticks each|×|0.5:ns per tick|=|200:ns'),
      ),
      page(
        'Turn the middle one',
        `A program with a billion instructions runs at 4 GHz. Only the average number of ticks changes.

Below 1? Yes, that’s possible. A modern core can finish several instructions per tick. You’ll see how.`,
        dial('CPI', '0.25|0.5|*1|2|4', (n) => 'With a CPI of {}, it takes **' + n / 4 + ' seconds**.'),
      ),
    ],
    [
      page(
        'Who’s in charge of what?',
        `Each of the three knobs belongs to somebody else.

They’re also connected. If you simplify the instructions, you need more of them. If you raise the clock, many of them take more ticks.`,
        labels(
          'row',
          'How many instructions=The **programmer** and the compiler. A better algorithm needs fewer.|Ticks for each=The **design** of the chip. Pipelines and caches live here.|Length of a tick=The **factory** and the circuits. Smaller transistors, shorter paths.',
        ),
      ),
      page(
        'Beware of nice numbers',
        `*MIPS* used to be a popular figure: millions of instructions per second. More sounds better, doesn’t it?

But a chip with very simple instructions needs more of them for the same job. It has more MIPS and might still be done later. Someone once translated the abbreviation as *Meaningless Indicator of Processor Speed*. In the end, only one thing counts: how long do *you* have to wait?`,
        table(
          'Chip,Instructions,Per second,Time/A,300 million,300 million,1 second/B,100 million,200 million,½ second',
        ),
      ),
    ],
    [],
    [
      'CPI is the average number of cycles for each instruction. Lower is better. First count the cycles, then turn them into time.',
      '180 ns at 2 GHz: how many ticks is that? Then share them among the 120 instructions.',
    ],
    [
      'The number of instructions, the ticks for each, and the length of a tick: that’s all there is to it.',
      'If you know the time, you can work your way back to the CPI.',
    ],
  ),
  lesson(
    [
      page(
        'The expensive minority',
        `On your grocery bill, there are ten items. Eight of them cost 1 dollar, two cost 16. Where does the money go? Not to the eight.

With instructions, it’s the same. A program may consist mostly of quick additions. If a few of the others have to go to memory, they’re the ones that decide how long it takes.`,
        bars('8 cheap items|2 expensive ones', [8, 32], 'Dollars'),
      ),
      page(
        'Weigh each kind',
        `To get an average, you multiply each cost by how often it occurs, and add it all up.

80% of the instructions, and only 40% of the time. The other 20% take up the rest.`,
        story(
          'Quick ones=80% take 1 tick: 0.8 × 1 = 0.8.|Memory=20% take 6 ticks: 0.2 × 6 = 1.2.|Add up=0.8 + 1.2 = **2 ticks** on average.',
        ),
      ),
    ],
    [
      page(
        'Which one would you improve?',
        `You could make the quick ones twice as fast, or the slow ones. Both take equally long to develop.

This one rule has shaped the history of processors: *make the common case fast*. And *common* means: where the time goes.`,
        flip(
          'The quick ones=0.4 + 1.2 = **1.6 ticks**. It’s 1.25 times as fast.',
          'The slow ones=0.8 + 0.6 = **1.4 ticks**. It’s 1.43 times as fast.',
          bars('Quick|Memory', [0.4, 1.2], 'Ticks per instruction'),
          bars('Quick|Memory', [0.8, 0.6], 'Ticks per instruction'),
        ),
      ),
      page(
        'Each program is different',
        `A chip isn’t simply *fast*. It’s fast for a certain mix. A game does a lot of arithmetic with decimals, a database keeps jumping and going to memory, and a video uses a third kind of instruction.

That’s why a [[benchmark]] that fits somebody else’s program may tell you nothing about yours. The best test is always your own program.`,
        table(
          'Program,Mostly needs/Game,decimal arithmetic/Database,memory and jumps/Video,many equal steps',
        ),
      ),
    ],
    [],
    [
      'Imagine ten instructions: five take 1 tick, and five take 5. What’s the total, and what’s the average?',
      'Ten instructions should take 30 ticks. The cheap ones take 1, the slow ones 5. How many slow ones can there be?',
    ],
    [
      'A few slow instructions can take up most of the time.',
      'It’s the mix that counts, not only what each kind costs.',
    ],
  ),
  lesson(
    [
      page(
        'A pizza oven with a conveyor belt',
        `A pizza takes three minutes to get through the oven. On the belt, one follows another, and one comes out every minute.

*How long does one take?* Three minutes. *How many per hour?* Sixty. These are two different questions, and they have two names: [[latency]] and [[throughput]].`,
        runs('Pizza A:a a a - -|Pizza B:- b b b -|Pizza C:- - c c c'),
      ),
      page(
        'Which one do you need?',
        `Sometimes, you care about one, and sometimes about the other.

Graphics chips are built for the second kind, and normal processors for the first. That’s the main difference between them.`,
        tiles(
          'A mouse click=You’re waiting for this one answer. **Latency** counts.|A video to convert=A million equal pictures. Only the end counts: **throughput**.|A phone call=Half a second of delay is unbearable. **Latency** counts.',
        ),
      ),
    ],
    [
      page(
        'The more, the better it pays off',
        `A unit takes 5 ticks for each result and accepts one job per tick.

With a single job, you gain nothing. With a hundred, the five ticks at the start hardly matter.`,
        dial(
          'Jobs',
          '1|2|*10|100',
          (n) =>
            'With {} job' +
            (n > 1 ? 's' : '') +
            ', it takes ' +
            (4 + n) +
            ' ticks. That’s **' +
            ((4 + n) / n).toFixed(n > 9 ? 2 : 1) +
            ' for each**.',
        ),
      ),
      page(
        'A truck full of hard drives',
        `How do you get a huge amount of data from Boston to Los Angeles as quickly as possible? With a truck.

It takes three days until the first byte arrives. That’s a terrible latency. But then ten thousand terabytes are there all at once, and hardly any cable can beat that. Large companies have really done this to move their data centers.`,
        versus(
          'Cable: First byte in 0.05 s; Everything after 3 years',
          'Truck: First byte in 3 days; Everything after 3 days',
        ),
      ),
    ],
    [],
    [
      'The unit takes in a new job every tick, although each one takes four. So when’s the entrance free again?',
      'The first result takes four ticks. After that, one is finished in every tick. How many are there after nine?',
    ],
    [
      'The second job doesn’t have to wait until the first is done, only until the entrance is free.',
      'The long wait is paid only once, at the beginning.',
    ],
  ),
  lesson(
    [
      page(
        'Small steps, quick feet',
        `A dachshund and a horse are walking side by side. The dachshund takes four steps for each one the horse takes. Who’s faster? You can’t tell from the number of steps. You have to know how long they are.

The [[frequency]] only counts the steps. How far each one gets you is told by the [[CPI]].`,
        bars('Core A at 4 GHz|Core B at 3 GHz', [1, 3], 'Billion instructions per second'),
      ),
      page(
        'Set the tempo',
        `Core A needs 4 ticks for each instruction, and core B needs only 1. B runs at 2 GHz. How fast would A have to run just to keep up?

Eight gigahertz, and that’s been achieved only with liquid nitrogen. It would be easier to design a better core.`,
        dial(
          'Core A, GHz',
          '2|4|6|*8',
          (n) =>
            'At {} GHz, A manages ' +
            n / 4 +
            ' billion per second. B manages 2 billion. ' +
            (n < 8 ? '**B wins.**' : '**A tie.**'),
        ),
      ),
    ],
    [
      page(
        'A lesson from history',
        `In 2000, one manufacturer bet everything on the clock. The chips had impressive numbers on the box, but they did little per tick.

In the end, the manufacturer went back to an older, slower design and developed it further. Its descendants are in laptops to this day.`,
        python(
          `ghz = 2
per_tick = 1  # instructions, try 3

# The other one ran at 4 GHz, with 1 per tick.
print("billion per second:", ghz * per_tick / 1, "against 4.0")`,
          'Do more per tick: `per_tick = 3`.',
          'per_tick = 1 ~> per_tick = 3',
          '6.0',
        ),
      ),
      page(
        'How do you compare honestly?',
        `Take the program you need. Run it on both. Stop the time.

It sounds too simple, but that’s the only method that nobody can argue with. All the other numbers, be it gigahertz, cores or megabytes, only explain *why* one was faster. They don’t predict it reliably.`,
        table(
          'What it says,What you learn/5.2 GHz,how fast it ticks/16 cores,how many can work/12 seconds for your program,how long you wait',
        ),
      ),
    ],
    [],
    [
      '',
      'For each core, divide the cycles for one instruction by its clock rate. Then multiply by 120.',
    ],
    [
      'A high clock rate is worth nothing if each instruction takes many ticks.',
      'Only both numbers together tell you how long you’ll have to wait.',
    ],
    'Two billion instructions per second.|One and a half billion per second.|One billion, despite the 4 GHz.|Only half a billion per second.',
  ),
  lesson(
    [
      page(
        'Fast food, slow line',
        `At a burger place, you wait in line for 5 minutes, and then it takes 5 minutes to cook. They buy a miracle grill that takes only *one second*. How long do you wait now? 5 minutes and one second.

The grill is 300 times faster, but your lunch is only twice as fast. This is known as [[Amdahl’s law]], and it applies far beyond computers.`,
        versus(
          'Before: 5 minutes in line; 5 minutes cooking',
          'After: 5 minutes in line; 1 second cooking',
        ),
      ),
      page(
        'More and more cooks',
        `A program takes 100 seconds. 90 of those can be split among several cores, and 10 can’t.

The [[speedup]] says how many times faster it gets. Ten cores bring 5.3. With a thousand, it’s only 9.9.`,
        dial(
          'Cores',
          '1|2|*10|100|1000',
          (n) =>
            'With {} core' +
            (n > 1 ? 's' : '') +
            ', it takes 10 + ' +
            fmt(90 / n) +
            ' = ' +
            fmt(10 + 90 / n) +
            ' seconds. The speedup is **' +
            (100 / (10 + 90 / n)).toFixed(1) +
            '**.',
        ),
      ),
    ],
    [
      page(
        'How large is the rest?',
        `Everything depends on this one part. Even a small one has a big effect.

The limit is one divided by the rest. 10% makes 10, and 1% makes 100.`,
        python(
          `rest = 5  # percent, try 1

# Imagine that everything else took no time at all.
print("at most", 100 // rest, "times as fast")`,
          'Bring the rest down to `1` percent.',
          'rest = 5 ~> rest = 1',
          'at most 100',
        ),
      ),
      page(
        'The more optimistic view',
        `If you have ten times as many cores, do you really want to solve the *same* problem, only faster? Mostly, you solve a *larger* one.

A weather forecast doesn’t get done in a second. It still takes an hour, but its grid is finer. The part that can’t be split hardly grows with it, so its share gets smaller. That’s why supercomputers with millions of cores make sense after all.`,
        compare(
          'The same problem=1 hour becomes 10 minutes, and then it stops getting better.',
          'A larger problem=It’s still 1 hour, but the forecast is **ten times as detailed**.',
        ),
      ),
    ],
    [],
    [
      '',
      '25 of the 100 ms always stay. So how long may the other 75 take if everything should be done in 50?',
    ],
    [
      'The part that can’t be sped up is a floor. You can get close to it, but never below it.',
      'It’s enough to compare what’s left over with the time you have.',
    ],
  ),
  lesson(
    [
      page(
        'Filling buckets',
        `Every time a wire changes from 0 to 1, a tiny bucket is filled with charge. Going back to 0, it’s emptied. This is where the [[dynamic power]] goes.

Three things count: how many buckets are filled, how often per second, and how high the water is. And the height counts twice, because you need more water *and* you have to lift it higher.`,
        formula('buckets:how many|×|voltage²:how high|×|clock:how often'),
      ),
      page(
        'A bit less makes a big difference',
        `Leave the clock alone and change only the voltage.

Unfortunately, there’s a catch. At a lower voltage, transistors switch more slowly, so the clock usually has to go down, too.`,
        dial(
          'Voltage, percent',
          '100|95|*90|70|60',
          (n) => 'At {}% voltage, the power drops to **' + Math.round((n * n) / 100) + '%**.',
          (n) => bars('Voltage|Power', [n, Math.round((n * n) / 100)], 'Percent', '', 100),
        ),
      ),
    ],
    [
      page(
        'Dark silicon',
        `On a modern chip, there are so many transistors that not all of them may be on at once. It would melt.

So large parts are always dark. That’s led to an odd idea: if you can’t use everything anyway, you can fill the space with specialists. One for video, one for photos, one for neural networks. Each of them sleeps until it’s needed.`,
        waffle('Switched on:30|Dark right now:70'),
      ),
    ],
    [
      page(
        'Two slow ones beat a fast one',
        `Here’s why your phone has eight cores. Take one core and cut its clock and voltage by 20%.

Nearly the same power, 60% more work. If the work can be split, that is. You’ve just seen what happens if it can’t.`,
        walk(
          'One core=100% speed at 100% power.|Slower=80% speed. Power: 0.8 × 0.8 × 0.8 = 51%.|Two of them=160% speed at 102% power.',
        ),
      ),
    ],
    [
      '',
      'With the clock unchanged, only the voltage counts, squared. Which number, multiplied by itself, gives 0.64?',
    ],
    [
      'Half the voltage means half times half, and that’s a quarter.',
      'A little less voltage already saves a lot. That’s what the square does.',
    ],
  ),
  lesson(
    [
      page(
        'Two ways to the airport',
        `The taxi takes 20 minutes and burns 3 liters. The bus takes an hour and burns 1 liter for each passenger. Which one’s better? It depends on when your plane leaves.

*Watts* say how much is burned right now. *Joules* say how much was burned in total. Your battery only cares about the joules.`,
        formula('5:watts|×|6:seconds|=|30:joules'),
      ),
      page(
        'Race to sleep',
        `One strategy sounds paradoxical: go full speed, so that you can go back to sleep as soon as possible.

It doesn’t always work out. If the fast mode needs *much* more voltage, it’s better to take it slow.`,
        flip(
          'Slow and steady=10 seconds at 3 watts, no sleep: **30 joules**.',
          'Fast=4 seconds at 6 watts, then 6 seconds asleep at 0.2 watts: about **25 joules**.',
          lines('Watts:3 3 3 3 3 3', 'Time', 'Power'),
          lines('Watts:6 6 6 0.2 0.2 0.2', 'Time', 'Power'),
        ),
      ),
    ],
    [
      page(
        'Large and small in one chip',
        `Phones have two kinds of cores. Which jobs go where?

The operating system decides, many times per second. If it’s done well, you don’t notice a thing, except that the battery lasts all day.`,
        tiles(
          'Scrolling a page=It has to react at once, for a moment. **Large core**.|Checking for mail=Nobody’s waiting. **Small core**.|Music with the screen off=For hours, but easy. **Small core**.|Opening an app=You’re waiting for it. **Large core**.',
        ),
      ),
      page(
        'It isn’t only about phones',
        `In a data center, power is one of the largest costs. And every watt that goes in comes out as heat, which has to be cooled, and that costs power again.

So big companies no longer ask *how fast is it?* They ask *how much work do I get per watt?* That’s why processors that began in phones are now taking over data centers.`,
        bars('Computing|Cooling and the rest', [100, 30], 'Power in a data center, compared'),
      ),
    ],
    [
      page(
        'Know what you’re measuring',
        `You can now see through an ad for a processor.

And you know the goal: less time per instruction, without more heat. The best idea for that comes from the factory.`,
        tiles(
          'Clock rate=How often it **ticks**. It says little on its own.|CPI=How many **ticks** an instruction needs.|Latency=How long **one** thing takes.|Amdahl=The part you **can’t** speed up sets the limit.',
        ),
      ),
    ],
    [
      'Energy is power times time. The task draws four watts for ten seconds, so how much does it use in total?',
      'Two conditions have to be met: done in time, and within the energy budget. Check each core against both.',
    ],
    [
      'A strong engine that’s done quickly can use less than a weak one that runs for ages.',
      'Neither the fastest nor the most economical wins here. It’s the one that meets both conditions.',
    ],
  ),
]
