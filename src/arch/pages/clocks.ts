import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  compare,
  dial,
  flip,
  labels,
  lesson,
  links,
  loop,
  page,
  runs,
  sim,
  story,
  strip,
  tiles,
  versus,
  walk,
  waves,
} from '../../read/model.ts'

export const clocks = [
  lesson(
    [
      page(
        'The turnstile',
        `A turnstile counts visitors. Each time, it receives exactly the same signal: *click*. And still it shows 41 one time and 42 the next.

So the output doesn’t depend only on the input. Something inside remembers. Such circuits are called [[sequential]]. The ones you’ve seen so far, which only calculate, are called [[combinational]].`,
        versus('Combinational: Same input; Same output', 'Sequential: Same input; It depends'),
      ),
      page(
        'How does a wire remember?',
        `Feed the output back to the input. Then the circuit talks to itself. Here, two gates are connected in a circle, and each one holds the other one in place. At the moment, the lamp is on, although no switch is.

The switches only give a push. What's stored is in the circle, and as long as there's power, it stays there. That's the principle of the fast memory in your processor.`,
        sim(
          'gates',
          { circuit: 'latch' },
          'Turn the lamp off, and make it *stay* off when all the switches are off again.',
          'lit=0 on=0',
        ),
      ),
    ],
    [
      page(
        'Try to change it',
        `The circle holds its bit very well. Too well, perhaps?

It’s the same with a light switch that has a spring: it stays on either side, but you can push it over.`,
        python(
          `strength = 1  # of the wire from outside, try 2
circle = 1  # the circle holds on this strongly
stored, new = 0, 1

if strength > circle:
    stored = new  # and from now on, the circle holds this one
print("stored:", stored)`,
          'Push harder: `strength = 2`.',
          'strength = 1 ~> strength = 2',
          'stored: 1',
        ),
      ),
      page(
        'Where memory is needed',
        `A pocket calculator has to remember the first number while you’re typing the second. A video game has to know how many lives you have left.

Nearly everything interesting has a *before*. Without memory, a computer would be a very fast formula, and nothing more.`,
        loop('State|Calculate|New state'),
      ),
    ],
    [],
    [
      'Some circuits only calculate, and others remember. Ask whether the same input could need a different answer next time.',
      'Follow the counter tick by tick. It has only two bits, so at some point it starts again from the beginning.',
    ],
    [
      'If the answer depends on what was before, something has to remember it.',
      'The next state comes from the old one. That’s why the counter moves on, although nothing changes at its input.',
    ],
    'The digits are all it needs.|Both bits are right there.|It has to know the last count.|It has to know what’s been pressed so far.|The same press has two effects.',
  ),
  lesson(
    [
      page(
        'Door or camera?',
        `A door that’s open lets through everybody who comes. A camera shows what it saw at the moment of the click.

There are storage cells of both kinds. A [[latch]] is a door: as long as the [[clock]] is high, the output follows the input. A [[flip-flop]] is a camera: it takes a picture at the edge.`,
        waves('Clock:00110011|Data:00011000|Latch:00011100|Flip-flop:00000000'),
      ),
      page(
        'Read the picture',
        `In the picture on the last page, the data rises at 3. Who notices it, and when?

Look at 2: that’s when the clock rises, and the data is still 0. So that’s what the camera has on its photo.`,
        walk(
          'At 2=The clock rises. The camera clicks and sees a 0. The door opens.|At 3=The data rises. The door is open, so the latch follows.|At 4=The door closes. The latch keeps its 1.|At 6=The next click. By now, the data is 0 again. The camera missed it all.',
          (i) =>
            waves('Clock:00110011|Data:00011000|Latch:00011100|Flip-flop:00000000', [[2, 3, 4, 6][i]]),
        ),
      ),
    ],
    [
      page(
        'Why cameras are popular',
        `Imagine a chain of open doors. Whoever enters the first one runs right through all of them. With cameras, it’s one step per click.

That’s why nearly everything in a chip works at the edge. It’s much easier to think in steps.`,
        compare(
          'Three latches in a row=As long as the clock is high, a value runs all the way through.',
          'Three flip-flops in a row=At each edge, every value moves exactly one place.',
          runs('First:A A A|Second:A A A|Third:A A A', [], true),
          runs('First:A B C|Second:- A B|Third:- - A', [], true),
        ),
      ),
      page(
        'Built from doors',
        `How do you build a camera? From two doors that are never open at the same time.

It’s like an airlock on a spaceship. There’s never a direct way from outside to inside.`,
        python(
          `clock = 1  # try 0

# One of the two is always closed, so nothing runs through.
print("first door:", "closed" if clock else "open")
print("second door:", "open" if clock else "closed")`,
          'Look at it while the clock is `0`.',
          'clock = 1 ~> clock = 0',
          'first door: open',
        ),
      ),
    ],
    [],
    [
      '',
      'The latch is closed, and still the input is already high. Look for the first moment at which both are true.',
    ],
    [
      'A latch passes everything on while it’s open. A flip-flop only looks for a moment.',
      'A closed latch keeps its old value, whatever happens outside.',
    ],
    'The door is still open.|The camera has already clicked.|There’s nothing to hold it back.',
  ),
  lesson(
    [
      page(
        'Photos of a race',
        `A photographer stands at the finish line and presses the button once per second. What happens in between isn’t on any picture. That’s not a flaw. It’s the whole idea.

At a [[flip-flop]], the input may flicker, bounce and calculate as long as it likes. It only has to be right at the next click.`,
        waves('Clock:001100110011|Data:000101110000|Output:000000111100', [2, 6, 10]),
      ),
      page(
        'Which edge?',
        `A clock goes up and it goes down. A normal flip-flop reacts only to one of the two.

There are also flip-flops for the falling edge. What matters is that everybody in the same circuit agrees.`,
        tiles(
          'The clock rises=**Click!** The input is taken in.|The clock is high=Nothing. The output stays as it is.|The clock falls=Nothing.|The clock is low=Nothing. Time to calculate.',
        ),
      ),
    ],
    [
      page(
        'Eight in a row',
        `One flip-flop holds one bit. If you put 64 of them side by side on the same clock, you have a [[register]] that holds a whole number.

All the bits change at the same instant. You’ll never see a number that’s half old and half new.`,
        dial(
          'Bits',
          '1|8|*64',
          (n) =>
            'A register with {} flip-flop' +
            (n > 1 ? 's' : '') +
            ' can hold **' +
            (n === 1 ? '2' : n === 8 ? '256' : '18 quintillion') +
            '** different values.',
        ),
      ),
      page(
        'What does the clock speed mean?',
        `Your processor has *4 gigahertz*. How long is the time between two clicks?

In this time, light travels about 7 centimeters. That’s one of the reasons why chips are small.`,
        python(
          `ghz = 4  # try 1

tick = 1 / ghz  # in billionths of a second
print("one tick:", tick, "billionths of a second")
# That's how far light gets in this time.
print("light travels", round(tick * 30, 1), "cm")`,
          'Slow it down to `1` GHz.',
          'ghz = 4 ~> ghz = 1',
          '30.0 cm',
        ),
      ),
    ],
    [
      page(
        'The calm between the clicks',
        `Between two edges, there’s a lot going on. Values run through gates, arrive at different times, and flicker for a moment. If you looked, you’d see nonsense.

But nobody looks. The next click comes only when everything has calmed down. That’s the great gift of the clock: the chaos in between doesn’t matter.`,
        waves('Clock:001111000011|Gates:000101101111|Output:000000000011', [3, 4, 5, 6, 7]),
      ),
    ],
    [
      'The camera clicks only when the clock *rises*. What does it do at every other moment?',
      'Go through the rising edges one by one, and look at the data at each of them. When is it a 1 for the first time?',
    ],
    [
      'Between two edges, the input may do what it likes. Nobody’s looking.',
      'Only what’s there at the edge counts. A change right after it has to wait.',
    ],
  ),
  lesson(
    [
      page(
        'Please don’t write now',
        `You have a whiteboard in the hallway. Every second, a clock ticks. Should someone wipe it and write something new each time? Only if there’s something to write.

A [[register]] ticks along all the time, too. So it has a second input, the [[write enable]]. If it’s off, everything stays as it was.`,
        waves('Clock:01010101|Data:00111100|Enable:00001100|Output:00000111', [5]),
      ),
      page(
        'What’s behind it?',
        `You don’t stop the clock. That would be dangerous. You let the register save its *own* value once more.

It’s a [[multiplexer]] in front of the register: new or old? The enable signal is its select bit.`,
        compare(
          'Enable is 1=The new value goes in.',
          'Enable is 0=The old value goes around in a circle and is saved again.',
          links('New value|Old value', 'Register', '0>0'),
          links('New value|Old value', 'Register', '1>0'),
        ),
      ),
    ],
    [
      page(
        'Many share one clock',
        `A processor has dozens of registers. The same data wire leads to all of them. How does a number get into the right one only?

That’s how an instruction says: *put the result in register 5*. In the end, a number has become a single lit wire.`,
        walk(
          'Number=The instruction says: register 5.|Decoder=It turns the 5 into a signal on wire 5.|Enable=Only register 5 gets its permission.|Edge=The clock ticks for everyone. Only one takes in the new value.',
        ),
      ),
      page(
        'Why not stop the clock?',
        `If a register shouldn’t change, couldn’t you simply cut off its clock?

In fact, it’s done for large parts of the chip that have nothing to do for a while. It saves a lot of power, and it needs great care.`,
        python(
          `clock = [0, 0, 0, 0, 1, 1, 1, 1]
cut_at = 5  # hold the clock at 0 for a moment, try 2

line = [0 if i == cut_at else c for i, c in enumerate(clock)]
# Cutting into the high part makes a second edge.
edges = sum(1 for a, b in zip(line, line[1:]) if (a, b) == (0, 1))
print("edges:", edges, "(there should be just one)")`,
          'Cut it off at a safe moment: `cut_at = 2`.',
          'cut_at = 5 ~> cut_at = 2',
          'edges: 1',
        ),
      ),
    ],
    [],
    [
      'The edge comes, but nobody has given permission to write. What does the register do with the new value?',
      'Two things have to come together: an edge, and permission. Find the first edge at which both are there and the data is 0.',
    ],
    [
      'Without permission, an edge is just a tick. The old value stays.',
      'The first edge with a 0 is wasted if writing isn’t allowed yet.',
    ],
  ),
  lesson(
    [
      page(
        'Hold still, please',
        `In old photographs, people look stiff. They had to hold still for seconds, or their faces were blurred.

A [[flip-flop]] is quick, but not infinitely quick. The input has to be calm a little *before* the edge, which is the [[setup time]], and a little *after* it, the [[hold time]].`,
        runs('Data:free calm calm calm free|Phase:- setup setup hold -'),
      ),
      page(
        'What if it moves?',
        `The input changes at exactly the wrong moment. The flip-flop doesn’t know what it’s seen.

This state is called [[metastable]]. It usually ends after a tiny moment, but nobody can say when, or on which side.`,
        compare(
          'Calm=A clean picture. The output is 0 or 1.',
          'In motion=The output hangs somewhere in between and falls to one side at some point.',
          waves('Clock:0011|Data:0111|Output:0011'),
          waves('Clock:0011|Data:0011|Output:00?1', [2]),
        ),
      ),
    ],
    [
      page(
        'Two different mistakes',
        `If the data comes too *late*, setup is violated. If it changes too *early* after the edge, it’s hold.

Remember: a slow chip can be saved by a slower clock. A chip with a hold problem goes in the trash.`,
        tiles(
          'Setup violated=The data was too slow. A **slower clock** helps.|Hold violated=The new data was too fast and ran over the old. A slower clock **doesn’t help**.',
        ),
      ),
      page(
        'Why doesn’t it help?',
        `A hold problem happens right after the edge, and it doesn’t matter when the next one comes.

It sounds odd: sometimes you have to slow down a path on purpose so that the chip works.`,
        python(
          `extra = 0  # ns through some additional gates, try 0.2
way, hold = 0.1, 0.2  # ns

# Both sides belong to the same edge, whatever the clock speed.
arrives = way + extra
print("too early" if arrives < hold else "fine")`,
          'Put gates in the way: `extra = 0.2`.',
          'extra = 0 ~> extra = 0.2',
          'fine',
        ),
      ),
    ],
    [
      page(
        'A budget of nanoseconds',
        `Setup, hold and the time through the gates share one clock period. If it’s 5 nanoseconds long and setup takes 1, only 4 are left for the actual work.

So a faster clock doesn’t only shorten the calculating. The fixed parts stay just as large, and at some point they eat up most of it.`,
        runs('5 ns:work work work work setup|3 ns:work work setup - -'),
      ),
    ],
    ['', 'The edge comes at 8. How long before that does the data have to be calm? Count back.'],
    [
      'The moment of the picture has a small width, before and after the edge.',
      'If you arrive in time and then stay calm, you’re safe. One tick later is too late.',
    ],
    'Long before the picture is taken.|The picture has long been taken.|In the middle of getting ready.|The picture is still being taken.',
  ),
  lesson(
    [
      page(
        'The slowest hiker',
        `A group is hiking and agrees to meet at each signpost. How long does a stage take? As long as the slowest one needs.

On a chip, the signposts are the [[registers|register]]. Between two of them, there are thousands of paths. The slowest is called the [[critical path]], and it sets the pace for everyone.`,
        bars('Path A|Path B|Path C|Path D', [3, 8, 4, 5], 'Nanoseconds'),
      ),
      page(
        'One after the other, or side by side?',
        `Delays in a row add up. Side by side, only the longest one counts.

Keep this picture in mind. In programs, projects and kitchens, it’s exactly the same.`,
        compare(
          'In a row=1 + 2 + 5 = **8 ns**',
          'Side by side=1, 2 and 5 at the same time: **5 ns**',
          runs('Path:a b b c c c c c'),
          runs('First:a - - - -|Second:b b - - -|Third:c c c c c'),
        ),
      ),
    ],
    [
      page(
        'From a delay to a frequency',
        `If the longest path takes 5 nanoseconds, a click can come every 5 nanoseconds.

So a faster processor isn’t one where someone turned a knob. It’s one with shorter paths.`,
        dial(
          'Longest path, ns',
          '10|5|*2|0.25',
          (n) => 'With {} ns, the clock can run at **' + fmt(1 / n) + ' GHz**.',
        ),
      ),
      page(
        'Where would you start?',
        `You make path A twice as fast, with a lot of effort. The slowest one is path B.

Then B becomes shorter and somebody else is the slowest. It never ends. Engineers spend months on this.`,
        python(
          `slow = 9  # ns, the critical path, try 5
others = [6, 3]  # try 1 instead of the 3

# Only the longest one counts.
print("tick:", max([slow] + others), "ns")`,
          'Improve the slow one: `slow = 5`.',
          'slow = 9 ~> slow = 5',
          'tick: 6 ns',
        ),
      ),
    ],
    [],
    [
      'The next edge may come only when everyone has arrived. So which of the paths decides how long that takes?',
      'Three delays come one after the other. Add them up. The clock can’t be any shorter.',
    ],
    [
      'One slow path is enough to slow down the entire chip.',
      'Not only the calculating counts. The storage cell at each end needs its time as well.',
    ],
  ),
  lesson(
    [
      page(
        'The vending machine',
        `A drink costs 2 dollars, and the machine accepts only 1-dollar coins. Does it have to remember when you threw in which coin? No. It needs to know just one thing: how much is in there already.

This is a [[state machine]]. It has a few states, and for each one there’s a rule about what comes next.`,
        loop('0 dollars|1 dollar|Drink'),
      ),
      page(
        'Three questions',
        `When you design one, you ask the same three questions each time.

You could draw it on a napkin. And that drawing can be turned into gates and flip-flops, almost by itself.`,
        labels(
          'stack',
          'Which states are there?=No money, one dollar, drink.|What happens at each input?=A coin moves you on. *Cancel* gives the money back.|What does it do in each state?=Show the amount, or hand out the drink.',
        ),
      ),
    ],
    [
      page(
        'In hardware',
        `The state is stored in a [[register]]. Everything else is ordinary logic.

Look at the circle: state, logic, new state. A processor is nothing else, only with a few more states.`,
        story(
          'State=Two flip-flops hold: “one dollar”.|Input=A coin falls.|Logic=Gates look at both and work out: next comes “drink”.|Edge=The clock ticks. The register takes in the new state.',
        ),
      ),
      page(
        'How many bits for the state?',
        `In many countries, a traffic light has four states: red, red with yellow, green, yellow. How many flip-flops does it need?

If you have five states, you need three, and three patterns are left over. A careful designer decides what should happen there, too, just in case.`,
        python(
          `states = 3  # try 6

bits = 0
while 2 ** bits < states:
    # Each additional bit doubles what you can tell apart.
    bits += 1
print("bits:", bits, " unused patterns:", 2 ** bits - states)`,
          'Give it `6` states.',
          'states = 3 ~> states = 6',
          'bits: 3',
        ),
      ),
    ],
    [],
    [
      '',
      'You need two presses that lead from Idle to Open. Which key takes you to the state in between?',
    ],
    [
      'The state is a very short summary of everything that’s happened so far.',
      'The same key does different things, depending on where you are.',
    ],
  ),
  lesson(
    [
      page(
        'Two drummers',
        `Within one band, everyone follows the same drummer. But what if a second band is playing next door, at its own tempo, and wants to send you a signal?

A phone has dozens of parts, each with its own [[clock]]. If a signal goes from one to the other, it’ll arrive at any moment, sometimes at the very worst one.`,
        waves('Clock A:0110011001100110|Clock B:0001110001110001'),
      ),
      page(
        'It has to happen at some point',
        `A change right at the edge, and a flip-flop becomes [[metastable]]. With one clock, you can prevent it by careful planning. With two, you can’t.

So the question isn’t how to avoid it. It’s how to live with it.`,
        python(
          `per_second = 100_000_000  # signals, try 1000
window = 1e-6  # part of the time that's a bad moment

hits = per_second * window * 86400
# Rare for one signal, but there are so many of them.
print("bad moments a day:", round(hits))`,
          'Use a much slower clock: `per_second = 1000`.',
          'per_second = 100_000_000 ~> per_second = 1000',
          '/a day: 86$/',
        ),
      ),
    ],
    [
      page(
        'Give it a moment',
        `The solution is surprisingly simple: two [[flip-flops|flip-flop]] in a row. It’s called a [[synchronizer]].

Each additional stage makes a mistake a billion times less likely, roughly. It’ll never be zero.`,
        story(
          'Catch=The first one takes in the signal. Perhaps it hangs in between.|Wait=One whole clock period passes. It nearly always falls to one side.|Look again=The second one takes in what’s there now: a clean 0 or 1.|Use=Only now may the rest of the chip see it.',
        ),
      ),
      page(
        'One bit at a time',
        `What if you want to send a whole number across, say from 7 to 8? In binary, 0111 becomes 1000. All four bits change.

That’s why people send only a single bit across, *new data is ready*, and leave the number standing still in the meantime.`,
        flip(
          'Every bit on its own=Some arrive one tick later than others. For a moment, the other side sees 1111, or 0000.',
          'Only one signal=The number stands still. A single bit says: “you can read it now.”',
          strip('1|1|1|1', [0, 1, 2, 3]),
          strip('1|0|0|0'),
        ),
      ),
    ],
    [
      page(
        'Now it can remember',
        `You have everything a computer is made of: gates that calculate, and flip-flops that remember.

What’s still missing is a proper calculator. We’ll build one in the next unit, from the parts you already have.`,
        tiles(
          'Latch=A **door**. It follows as long as it’s open.|Flip-flop=A **camera**. It looks only at the edge.|Critical path=The **slowest** route. It sets the pace.|State machine=A few states and the **rules** between them.',
        ),
      ),
    ],
    [
      'The two clocks know nothing of each other. So the signal may change at exactly the wrong moment. What does the second stage give it?',
      'First catch the signal, then wait, and only then look again. When may the rest of the chip use it?',
    ],
    [
      'The first flip-flop may hesitate. By the time the second one looks, it’s usually made up its mind.',
      'The waiting is the actual protection, not the second flip-flop.',
    ],
  ),
]
