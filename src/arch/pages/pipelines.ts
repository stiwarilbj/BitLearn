import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  flip,
  labels,
  lesson,
  lines,
  links,
  page,
  ruler,
  runs,
  sim,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

const mark = (n: number) => 'F D E M W'.split(' ')[n]
const lane = (from: number, n: number) =>
  Array.from({ length: n }, (_, i) => (i >= from && i < from + 5 ? mark(i - from) : '-')).join(' ')
export const pipelines = [
  lesson(
    [
      page(
        'Laundry day',
        `Three loads of laundry. Washing, drying and folding take half an hour each. If you finish one load before starting the next, you’re busy for four and a half hours.

But the washer is free while the first load is in the dryer. So you put the next one in right away. Now it takes only two and a half hours, with the same machines.`,
        runs('Load 1:wash dry fold - -|Load 2:- wash dry fold -|Load 3:- - wash dry fold', [], true),
      ),
      page(
        'Five stations',
        `A classic processor splits each instruction into five [[stages|stage]]. All of them are at work at the same time, each on a different instruction. That’s a [[pipeline]].

Between the stages, there are registers. They hold what the next one needs, so that nobody gets mixed up.`,
        labels(
          'row',
          'F=**Fetch**: get the instruction from memory.|D=**Decode**: work out what it wants, and read its registers.|E=**Execute**: calculate.|M=**Memory**: read or write a value, if needed.|W=**Writeback**: put the result into a register.',
        ),
      ),
    ],
    [
      page(
        'With and without',
        `Here are three instructions, first one after another and then overlapping.

Each instruction still takes five cycles. What’s changed is how many are under way at the same time.`,
        flip(
          'Without a pipeline=After 10 cycles, only **two** are finished.',
          'With a pipeline=After 7 cycles, **all three** are finished.',
          runs('First:F D E M W - - - - -|Second:- - - - - F D E M W', [], true),
          runs('First:' + lane(0, 7) + '|Second:' + lane(1, 7) + '|Third:' + lane(2, 7), [], true),
        ),
      ),
      page(
        'Look at one column',
        `Take the middle column in the picture. In this cycle, the first instruction is in E, the second in D and the third in F.

The columns show you what the machine is doing. The rows show you what happens to one instruction. Most people read only the rows at first. If you look at both, you’ve understood pipelines.`,
        runs('First:' + lane(0, 7) + '|Second:' + lane(1, 7) + '|Third:' + lane(2, 7), [2], true),
      ),
    ],
    [],
    [
      '',
      'The index starts at 0, not at 1. Follow the first instruction through its five stages. In which cycle does it reach the last one?',
    ],
    [
      'A single instruction takes just as long as before. But one gets done in every cycle.',
      'The first result makes you wait. From then on, there’s one in each cycle.',
    ],
    'It has to pass all five.|They’re right behind each other.|Then one waits for the other.',
  ),
  lesson(
    [
      page(
        'Water in a hose',
        `You turn on the faucet, and at the other end of the garden, nothing happens. The hose has to fill up first. Then the water keeps flowing, just as fast as you put it in.

And when you turn it off, a bit more comes out. A [[pipeline]] fills and drains in exactly this way.`,
        runs(
          'First:' +
            lane(0, 8) +
            '|Second:' +
            lane(1, 8) +
            '|Third:' +
            lane(2, 8) +
            '|Fourth:' +
            lane(3, 8),
          [4, 5, 6, 7],
          true,
        ),
      ),
      page(
        'Is it really five times as fast?',
        `Without overlap, three instructions would take 15 cycles. In this pipeline, it's 7. With five stages, you'd hope for five times the speed. For such a short program, you don't get it.

Each additional instruction costs only one more cycle. The four cycles at the start are always lost, but the longer the program runs, the less they matter. So it gets closer and closer to 5, and it never quite reaches it.`,
        sim(
          'pipe',
          {
            code: `OR R1, R0, 1
OR R2, R0, 2
OR R3, R0, 3`,
            forward: true,
          },
          'Add instructions until ten of them need only 14 cycles together.',
          'count>=10 cycles<=14',
        ),
      ),
    ],
    [
      page(
        'What if it runs dry?',
        `In a perfect world, the hose is always full. In reality, there are gaps again and again: something isn’t there yet, or somebody guessed wrong.

So the rest of this unit and the next one are only about this: keeping the pipeline full.`,
        python(
          `gap = 3  # ticks lost each time, try 1
every = 10  # instructions between two gaps

# One tick for each instruction, plus the empty ones
print(round(100 * gap / every), "% slower")`,
          'Shorten the gap: `gap = 1`.',
          'gap = 3 ~> gap = 1',
          '10 % slower',
        ),
      ),
      page(
        'Fewer stages, or more?',
        `You can cut the work into 5 pieces, 10 or 20. More pieces mean shorter ones, and a faster clock.

But the hose gets longer, too. Each time it runs dry, it takes longer to fill. With a perfect program, 20 stages would be wonderful. With a real one, full of jumps, somewhere between 10 and 15 is usually best.`,
        lines('Speed:2 5 8 10 10.5 10 9 7.5', 'Stages', 'Speed'),
      ),
    ],
    [],
    ['', 'The first one takes five cycles, and each further one takes one more. How many fit into 13?'],
    [
      'After a short start, one instruction is done per cycle.',
      'The cycles for filling up are paid once, no matter how many instructions follow.',
    ],
  ),
  lesson(
    [
      page(
        'The slowest station',
        `At a sandwich shop, three people work in a row. One slices the bread, one adds the filling, one wraps it up. If the filling takes twice as long as the rest, the wrapper stands around waiting.

It doesn’t help to hire a faster bread slicer. The only thing that helps is giving some of the filling to the others.`,
        bars('Bread|Filling|Wrapping', [10, 25, 10], 'Seconds'),
      ),
      page(
        'Shift the work',
        `Two stages share 10 nanoseconds of work. How do you divide it up?

In the end, it’s about where you put the registers. You move them a bit to the left or to the right until both sides are even.`,
        dial(
          'First stage, ns',
          [1, 9, 3],
          (n) =>
            'With {} ns in the first and ' +
            (10 - n) +
            ' ns in the second, the tick has to be **' +
            Math.max(n, 10 - n) +
            ' ns**.',
          (n) => bars('First|Second', [n, 10 - n], 'Nanoseconds', '', 10),
        ),
      ),
    ],
    [
      page(
        'Each border has its price',
        `Between two stages, there’s a register, and it takes a bit of time as well. Say half a nanosecond.

At some point, the registers take up more time than the work. Then further cutting brings only heat.`,
        walk(
          '1 stage=10 ns of work + 0.5 = 10.5 ns per tick.|2 stages=5 + 0.5 = 5.5 ns.|5 stages=2 + 0.5 = 2.5 ns.|20 stages=0.5 + 0.5 = 1 ns. Half of it is just registers.',
        ),
      ),
      page(
        'Some things can’t be split',
        `You can cut an addition into two halves. But how do you cut *wait for memory* in half?

That’s where designers get creative. A slow stage can be built twice, and they take turns. Or it’s given three ticks, but accepts something new at each of them. In a modern chip, reading from the fastest memory takes four or five ticks, and still a new request can start every time.`,
        runs('Read 1:M M M M - -|Read 2:- M M M M -|Read 3:- - M M M M', [], true),
      ),
    ],
    [],
    [
      'All stages move on at the same tick. So who decides how long that tick has to be?',
      'Take the slowest stage of each design and add the half nanosecond for the registers. Which one stays within 4.5 ns?',
    ],
    [
      'It’s the slowest stage that counts, not the average.',
      'If you even out the work, the clock can run faster, although there’s just as much to do.',
    ],
  ),
  lesson(
    [
      page(
        'One bathroom',
        `A family of four gets up at seven. There’s one bathroom. Everybody would be ready on time, if only they didn’t all need it at the same moment.

In a [[pipeline]], that’s called a [[hazard]], more precisely a *structural* one. Two instructions need the same part in the same cycle. One of them has to wait.`,
        runs(
          'LOAD:' + lane(0, 8) + '|2nd:' + lane(1, 8) + '|3rd:' + lane(2, 8) + '|4th:' + lane(3, 8),
          [3],
          true,
        ),
      ),
      page(
        'Where does it get crowded?',
        `Look at the highlighted cycle in the picture. The LOAD is in M and wants to read its data. The fourth instruction is in F and wants to be fetched. Both go to memory.

If the fourth one waits for a cycle, all the ones behind it wait as well. It’s the same as in a line at the checkout.`,
        python(
          `first = "load"  # who goes through the door first? try "fetch"
line = ["add 4", "add 3", "add 2", "load"]  # the front is on the right

# If the one at the front waits, the whole line waits with it.
waits = "load" if first == "fetch" else "add 4"
print("stuck behind it:", len(line[:line.index(waits)]))`,
          'Let the load wait: `first = "fetch"`.',
          'first = "load" ~> first = "fetch"',
          'stuck behind it: 3',
        ),
      ),
    ],
    [
      page(
        'Two ways out',
        `You can wait, or you can build more.

That’s why every modern processor has two small memories right next to the core: one for instructions and one for data.`,
        compare(
          'Wait=A gap of one cycle for every LOAD. If a third of all instructions are LOADs, that’s 33% more time.',
          'Build=A second door costs space and power, but nobody waits any more.',
        ),
      ),
      page(
        'Not everything is worth doubling',
        `Couldn’t you simply have two of everything? In principle, yes. But a divider is large, and it’s rarely needed.

So there’s only one, and if two divisions come along, the second waits. That’s not laziness. It’s arithmetic: a part that’s idle 99% of the time takes up space that could do more good elsewhere.`,
        table(
          'Part,Used,How many/Adder,all the time,four or more/Multiplier,often,two/Divider,rarely,one',
        ),
      ),
    ],
    [],
    [
      'Two stages want the same thing in the same cycle, and there’s only one of it. What kind of trouble is that?',
      'One request is for an instruction, the other for data. How many doors do they need so that neither has to wait?',
    ],
    [
      'The program isn’t to blame. There’s simply too little hardware for everyone.',
      'If each one has its own door, the conflict is gone.',
    ],
  ),
  lesson(
    [
      page(
        'The recipe with a catch',
        `*Whisk the eggs. Pour the eggs into the pan.* You can’t do these two at the same time, no matter how many cooks you have. The second step needs what the first one makes.

In programs, it’s the same all the time: one instruction calculates something, and the next one wants to use it. That’s a [[data dependency]].`,
        code('R3 = R1 + R2\nR4 = R3 - R5   # needs R3\nR6 = R7 + R8   # doesn’t', [0, 1]),
      ),
      page(
        'Too early',
        `The first instruction writes its result in W. The second one reads its registers in D. When you look at when each of these happens, you see the problem.

Nothing would crash. It would simply calculate with an old number. That’s the worst kind of error, because nobody notices.`,
        walk(
          'Cycle 1=ADD is being fetched.|Cycle 3=ADD is calculating. SUB is reading R3 **now**. The old value is still there!|Cycle 5=ADD writes R3. Too late for SUB.|So=SUB has to wait in D until cycle 5.',
          (i) => runs('ADD:F D E M W -|SUB:- F D E M W', [[0], [2], [4], [2, 4]][i], true),
        ),
      ),
    ],
    [
      page(
        'Holding on',
        `The simplest solution is to wait. SUB stays where it is until the value of R3 has arrived. Such a pause is a [[stall]]. In the picture, that's the part where D gets longer.

The empty slots that arise from it move on through the pipeline like air in a water pipe, and they're called [[bubbles|bubble]]. But why should everyone wait for SUB? The other two lines have nothing to do with R3.`,
        sim(
          'pipe',
          {
            code: `ADD R3, R1, R2
SUB R5, R3, R4
OR R6, R1, R2
AND R7, R1, R4`,
            forward: false,
          },
          'Tap a line and move it, until nobody has to wait anymore.',
          'stalls=0 count=4',
        ),
      ),
      page(
        'Who’s watching out?',
        `In early processors, nobody was. The programmer had to know how many instructions to leave in between. One famous design was even named after it: *Microprocessor without Interlocked Pipeline Stages*, or MIPS.

Today, the hardware does it. In each cycle, it compares register names: *does anyone in front of me still have to write what I want to read?* It takes only a handful of XORs.`,
        links('SUB reads R3|SUB reads R5', 'ADD writes R3|OR writes R9', '0>0', 'I need|Still to come'),
      ),
    ],
    [],
    [
      '',
      'The register is written in the first half of the cycle and read in the second. So in which cycle does ADD get to W? The index starts at 0.',
    ],
    [
      'Only those who really need the result have to wait. Everyone else could go ahead.',
      'Until the value has arrived in the register, waiting is the only safe thing to do.',
    ],
    'It’s the one that makes the value.|It reads R3 right away.|None of its registers is R3.|It reads R3 as well.',
  ),
  lesson(
    [
      page(
        'Don’t put it on the shelf',
        `A carpenter saws a board. The next person needs it right away. Does the carpenter put it on the shelf, so that the other one can get it from there? Of course not. They hand it over.

In a [[pipeline]], this is called [[forwarding]]. The result goes from the output of the ALU straight back to its input. At the same time, it’s also put away properly.`,
        links('Result of ADD', 'ALU input|Register R3', '0>0|0>1', 'Just calculated|Goes to', [0]),
      ),
      page(
        'What it saves',
        `In this program, each line needs the result of the one before. Without the shortcut, everyone waits for two cycles, again and again. Moving the lines doesn't help either, because the order matters here.

With the shortcut, the gaps are gone. Every third or fourth instruction uses the result of the one right before it. So this small wire is one of the best investments in the whole chip.`,
        sim(
          'pipe',
          {
            code: `ADD R3, R1, R2
SUB R5, R3, R4
OR R6, R5, R1
AND R7, R6, R4`,
            forward: false,
          },
          'Get rid of all six lost cycles without touching the program.',
          'stalls=0 count=4',
        ),
      ),
    ],
    [
      page(
        'Who gets what from whom?',
        `In front of the ALU, there’s a multiplexer that chooses from three sources.

And if two instructions in front both write R3? Then the one closest to it counts, since it’s the most recent.`,
        labels(
          'stack',
          'From the register=The normal case. The value was written long ago.|From E, one ahead=The instruction right in front of me has just calculated it.|From M, two ahead=The one before that has it, but hasn’t put it away yet.',
        ),
      ),
      page(
        'The price',
        `Couldn’t you do that between all the stages? With five of them, it’s easy. With a wide, modern core, it isn’t.

If six instructions can run at once, each of them might need the result of any other one from the last few cycles. That makes hundreds of wires, crossing the entire width of the core. The wiring takes up more space than the ALUs themselves.`,
        bars('1 ALU|2 ALUs|4 ALUs|6 ALUs', [2, 8, 32, 72], 'Shortcuts needed, roughly'),
      ),
    ],
    [],
    [
      'The sum exists at the end of the calculation. Everything after that is only storing it. Which way gets it to the next instruction soonest?',
      'The ADD calculates in the cycle with the index 2. For the SUB to go right after it, how does the result have to get there?',
    ],
    [
      'The value is there long before it’s in the register.',
      'With a shortcut, an addition can follow an addition without any pause.',
    ],
    'It’s handed over right away.|It takes two more stages.|That’s a long detour.',
  ),
  lesson(
    [
      page(
        'When the shortcut isn’t enough',
        `The carpenter can hand the board to the next person. But what if the board still has to be delivered by the lumberyard? Then no handing over helps. Everybody waits.

An addition has its result after E. A LOAD has it only after M, because it has to go to memory first. That’s one cycle later, and exactly one cycle too late.`,
        runs('LOAD:F D E M W - -|SUB:- F D - E M W', [3], true),
      ),
      page(
        'No time machine',
        `Let’s see why there’s no way around it.

That’s called a *load-use hazard*. The gap is always one cycle here. On a deeper pipeline, it’s four or five.`,
        python(
          `between = 0  # other instructions after the load, try 1

# The gap is there anyway. It might as well be useful.
print("lost:", max(0, 1 - between))`,
          'Put something else in between: `between = 1`.',
          'between = 0 ~> between = 1',
          'lost: 0',
        ),
      ),
    ],
    [
      page(
        'With another one in between',
        `Here, the shortcut is already built in, and still one cycle is lost. SUB wants R3 at the same moment in which LOAD is still getting it from memory. But look at the third line. It has nothing to do with R3.

The bubble hasn't disappeared. It's been *filled* with useful work. Remember this trick: you'll do it yourself in the next lesson, with a longer program.`,
        sim(
          'pipe',
          {
            code: `LOAD R3, 4
SUB R5, R3, R4
OR R6, R1, R2`,
            forward: true,
          },
          'Change the order so that no cycle is lost.',
          'stalls=0 count=3',
        ),
      ),
      page(
        'That’s the good case',
        `We’ve assumed that memory answers within a single cycle. That’s true only if the value is in the small, fast memory right next to the core.

If it isn’t there, it takes 10 cycles, or 40, or even 300. Then it’s no longer about one bubble, but about a whole ocean of them. The second half of this course deals with that.`,
        ruler('1:in the pipeline|4:fast memory|40:further away|300:main memory', '', true),
      ),
    ],
    [],
    [
      'The load has its value only at the *end* of the cycle. The next instruction needs it at the *beginning*. What’s missing?',
      'Follow the load: F, D, E, M. The index starts at 0. In which cycle is it reading from memory while the other one waits?',
    ],
    [
      'The shortcut can carry a value through space, but not back in time.',
      'One pause is left, even with the best wiring.',
    ],
  ),
  lesson(
    [
      page(
        'Wait for the water to boil',
        `A bad cook puts the pasta water on, waits until it’s boiling, and only then chops the onions. A good one chops the onions *while* the water heats up.

It’s the same recipe, with the same steps. Only the order is smarter. This is what a [[compiler]] does with your program, and it never forgets to think of it.`,
        runs(
          'Bad cook:water water water onion onion|Good cook:water water water - -|and also:- onion onion - -',
        ),
      ),
      page(
        'A bit of puzzling',
        `You write two sums, one below the other. Translated literally, it looks like this. After each second LOAD, there's a gap, because the ADD needs the number that's only just arriving.

With all four LOADs first, there's no gap at all. You wrote it one way, and the machine does it in another. As long as the result is the same, that's allowed. This is what a compiler does for you all day long.`,
        sim(
          'pipe',
          {
            code: `LOAD R1, 0
LOAD R2, 1
ADD R3, R1, R2
LOAD R4, 2
LOAD R5, 3
ADD R6, R4, R5`,
            forward: true,
          },
          'Two cycles are lost. Rearrange the lines until none are.',
          'stalls=0 count=6',
        ),
      ),
    ],
    [
      page(
        'What may be swapped?',
        `Not everything. Go through a pair and ask: does one of them read or write something that the other one writes?

With memory, it’s tricky. If two addresses are in registers, a compiler often can’t tell whether they’re the same. If in doubt, it leaves the order alone.`,
        tiles(
          'a ← b + c, then d ← a × 2=**No.** The second needs the result of the first.|a ← b + c, then b ← 7=**No.** The first still needs the old b.|a ← b + c, then d ← e + f=**Yes.** They have nothing in common.|STORE to x, then LOAD from y=**Maybe.** Is it the same address?',
        ),
      ),
      page(
        'Two are smarter than one',
        `The compiler sees the whole program, but it doesn’t know what will happen. Will this value be in fast memory or not? It can only guess.

The processor sees only a small section, but it knows exactly what’s there right now. That’s why both do it nowadays. The compiler arranges things roughly, and the chip rearranges them once more while it’s running. You’ll see how in two units.`,
        versus(
          'Compiler: Sees everything; Has to guess',
          'Processor: Sees 500 instructions; Knows what’s ready',
        ),
      ),
    ],
    [
      page(
        'A well-filled pipeline',
        `Three kinds of trouble, and three answers.

But one kind is still missing, and it’s the worst: what if we don’t even know *which* instruction comes next?`,
        tiles(
          'Two want the same part=Build it **twice**, or wait.|A value isn’t there yet=**Forward** it as soon as it exists.|A load is too slow=Put **something else** in the gap.',
        ),
      ),
    ],
    [
      'If an instruction would have to wait, a clever compiler puts something useful in the gap. Which of these can do without R1?',
      'The load has to be first and the store last. Two are left. Which one shouldn’t come right after the load?',
    ],
    [
      'If something doesn’t need the value, it can move into the gap.',
      'Same work, different order: that alone saves a cycle.',
    ],
    'It has nothing to do with R1.|It works with other registers.|It wants to read R1.|It wants it, even twice.',
  ),
]
