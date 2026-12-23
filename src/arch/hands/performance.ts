import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  609: [
    hands(
      'How long is one tick?',
      'Four billion ticks per second mean that one tick takes a quarter of a billionth of a second. The more ticks, the shorter each one.',
      python(
        `ghz = 4  # try 1

tick = 1 / ghz
print("one tick:", tick, "ns")
print("light gets", round(tick * 30, 1), "cm far in that time")

line = {str(g) + " GHz": round(1 / g, 2) for g in (1, 2, 3, 4, 5)}
# From 1 to 2 is a big step, from 4 to 5 a small one.
chart(line, "Length of one tick in ns")`,
        'Set the clock to `1` GHz.',
        'ghz = 4 ~> ghz = 1',
        'one tick: 1.0 ns',
      ),
    ),
    hands(
      'Fast enough',
      'A tick may take a quarter of a nanosecond at most. A slower clock would also use less power.',
      lab('Find the slowest clock that still makes it.'),
    ),
  ],
  610: [
    hands(
      'Instructions, ticks, seconds',
      'Three numbers decide how long a program takes: how many instructions there are, how many ticks each one needs, and how long a tick is.',
      python(
        `instructions = 1_000_000_000
ticks_each = 3  # on average, try 1.5
ghz = 3

ticks = instructions * ticks_each
seconds = ticks / (ghz * 1e9)
print("ticks:", ticks / 1e9, "billion")
# Improve any one of the three, and it all gets faster.
print("time:", seconds, "s")`,
        'Get by with fewer ticks: `1.5`.',
        'ticks_each = 3 ~> ticks_each = 1.5',
        'time: 0.5 s',
      ),
    ),
    hands(
      'Exactly 180',
      'The number of instructions and the clock are given. Only the ticks for each instruction are up to you.',
      lab('Find the value that leads to 180 ns.'),
    ),
  ],
  611: [
    hands(
      'A few slow ones are enough',
      'Most instructions need one tick, and some need five. The mix decides what the average looks like.',
      python(
        `slow = 5  # out of 10 instructions, try 1
quick_ticks, slow_ticks = 1, 5

row = ["green"] * (10 - slow) + ["orange"] * slow
grid([row], "Green is quick, orange is slow")

ticks = (10 - slow) * quick_ticks + slow * slow_ticks
print("ticks for ten:", ticks)
print("average:", ticks / 10)
# How much of the time goes to the slow ones?
print("slow ones take:", round(100 * slow * slow_ticks / ticks), "%")`,
        'Only `1` slow one out of ten.',
        'slow = 5 ~> slow = 1',
        'average: 1.4',
      ),
    ),
    hands(
      'Thirty ticks for ten',
      'Swap quick instructions for slow ones, one at a time, and watch the sum.',
      lab('Mix them so that ten instructions take 30 ticks.'),
    ),
  ],
  612: [
    hands(
      'How long, and how many?',
      'A car wash takes four minutes for each car. But if the next one may drive in after a minute, a car comes out every minute.',
      python(
        `takes = 4  # minutes for one car
next_after = 1  # when the next one may drive in, try 4
cars = 6

done = []
for n in range(cars):
    start = n * next_after
    done.append(start + takes)

print("done at:", done)
print("each car:", takes, "minutes")
# This is the number that changes.
print("last one done:", done[-1])`,
        'Let them wait until the car wash is empty: `4`.',
        'next_after = 1 ~> next_after = 4',
        'last one done: 24',
      ),
    ),
    hands(
      'Six in nine ticks',
      'Each job takes four ticks, but one can start in every tick.',
      lab('Get exactly six of them done within nine ticks.'),
    ),
  ],
  613: [
    hands(
      'The slower clock wins',
      'A fast clock doesn’t help much if each instruction takes many ticks. Only the time at the end counts.',
      python(
        `chips = {"A": (5, 5), "B": (3, 2), "C": (4, 3)}
# (GHz, ticks for each instruction), try (5, 2) for A

times = {}
for name, (ghz, ticks) in chips.items():
    # A thousand instructions of the same program
    times[name] = round(1000 * ticks / ghz)

chart(times, "ns for the same program")
print("highest clock:", max(chips, key=lambda c: chips[c][0]))
print("fastest:", min(times, key=times.get))`,
        'Improve the first one: 2 ticks for each instruction.',
        '"A": (5, 5) ~> "A": (5, 2)',
        'fastest: A',
      ),
    ),
    hands(
      'Made it in time?',
      'Three cores and 120 instructions. Look at both numbers before you decide.',
      lab('Find the only core that’s done within 50 ns.'),
    ),
  ],
  614: [
    hands(
      'What’s left over in the end',
      'Part of the work gets faster and faster, the rest stays as it was. In the end, almost only the rest is left.',
      python(
        `faster = 5  # try 100
rest, part = 25, 75  # seconds

times = {}
for f in (1, 2, faster):
    times[str(f) + "x"] = rest + part / f

chart(times, "Seconds in total")
total = times[str(faster) + "x"]
# The rest is a wall that you can't get past.
print("total:", round(total, 1), "s, never below", rest)`,
        'Make it `100` times as fast.',
        'faster = 5 ~> faster = 100',
        'total: 25.8',
      ),
    ),
    hands(
      'Cut it in half',
      'A quarter of the 100 ms stays as it is. Speed up the rest until you’re at half of the time.',
      lab('Get down to exactly 50 ms.'),
    ),
  ],
  615: [
    hands(
      'The voltage counts twice',
      'Each switch that flips costs energy. How much depends on the clock, and even more on the voltage.',
      python(
        `volts, ghz = 0.5, 4  # try 1.0, 2

# At 1 volt and 4 GHz, this chip needs 80 watts.
power = 80 * volts ** 2 * ghz / 4
print("power:", power, "W")

chart({str(v / 10): 80 * (v / 10) ** 2 for v in range(5, 13)},
      "Watts for each voltage at 4 GHz")`,
        'Halve the clock and not the voltage: `volts, ghz = 1.0, 2`.',
        'volts, ghz = 0.5, 4 ~> volts, ghz = 1.0, 2',
        'power: 40.0',
      ),
    ),
    hands(
      'Down to 64 percent',
      'Lower the voltage and watch the power. It falls faster than you’d think.',
      lab('Find the voltage at which 64% of the power is left.'),
    ),
  ],
  616: [
    hands(
      'Fast or thrifty?',
      'Energy is power times time. A fast core needs more power, but it’s done sooner. What comes out isn’t obvious.',
      python(
        `cores = {"eco": (30, 2), "balanced": (12, 5), "sprint": (5, 20)}
# (seconds, watts), try 9 watts for the sprint

energy = {}
for name, (seconds, watts) in cores.items():
    energy[name] = seconds * watts

chart(energy, "Joules for the same task")
# The battery only cares about this number.
print("least energy:", min(energy, key=energy.get))`,
        'Speed it up at `9` watts.',
        '"sprint": (5, 20) ~> "sprint": (5, 9)',
        'least energy: sprint',
      ),
    ),
    hands(
      'In time, and within the budget',
      'There’s a deadline, and there’s a limit for the energy. Try all three cores.',
      lab('Find the core that meets both.'),
    ),
  ],
} as Record<number, [Page, Page]>
