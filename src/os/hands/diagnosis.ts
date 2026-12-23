import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql, shell } from '../../run/model.ts'

export default {
  537: [
    hands(
      'Where did the 20 ms go?',
      'You press a key, and the letter shows up late. Don’t guess, measure each step. Mostly, a single one is to blame.',
      python(
        `steps = {
    "keyboard": 1,  # ms
    "wait for a core": 16,  # try 1
    "editor": 2,
    "screen": 1,
}
chart(steps, "ms for each step")

slowest = max(steps, key=steps.get)
print("total:", sum(steps.values()), "ms")
# A faster editor would hardly change anything.
print("look here first:", slowest)`,
        'Fix the slow one: set `"wait for a core"` to `1`.',
        '"wait for a core": 16 ~> "wait for a core": 1',
        'total: 5',
      ),
    ),
    hands(
      'How long may it wait?',
      'The editor wakes up at 2. When it gets the core depends on the others in the line.',
      lab('Find the latest start that still makes it wait at most four ticks.'),
    ),
  ],
  538: [
    hands(
      'Busy, but not working',
      'All the cores are at 100%, and still nothing gets done. Then it’s worth asking what they’re busy with.',
      python(
        `holds = 10  # microseconds, try 1
works = 10  # microseconds without the lock
cores = 8

# Only one at a time can be inside.
fit = (holds + works) / holds
waiting = max(0, cores - fit)
print("cores that can work:", min(cores, round(fit, 1)))
print("at the door:", round(waiting, 1))
print("busy in total: 100 %")`,
        'Hold the lock for less time: `1`.',
        'holds = 10 ~> holds = 1',
        'at the door: 0',
      ),
    ),
    hands(
      'More isn’t always more',
      'With more workers, more gets done, but they also bump into each other more often.',
      lab('Get as much done as possible with fewer than ten retries.'),
    ),
  ],
  539: [
    hands(
      'Look at the numbers over time',
      'Everything was fine, and suddenly nothing works. Put the numbers side by side and look for what changed first.',
      sql(
        `SELECT minute, programs, faults, answers
FROM log
-- faults: pages that had to come from the disk
WHERE minute > 0 -- try faults > 1000
ORDER BY minute;`,
        'Show only the bad minutes: use `WHERE faults > 1000`.',
        'WHERE minute > 0 ~> WHERE faults > 1000',
        '/answers\\n4 /',
        'log(minute, programs, faults, answers): 1, 3, 12, 900; 2, 3, 15, 910; 3, 4, 40, 1180; 4, 5, 9400, 70; 5, 5, 9900, 55',
      ),
    ),
    hands(
      'One customer too many?',
      'Next to the kernel, there’s a limited amount of memory. Each customer brings a fixed amount.',
      lab('Keep as many customers as really fit.'),
    ),
  ],
  540: [
    hands(
      'Which one never gives back?',
      'After each round, everything should be as it was before. The one whose line climbs is keeping something.',
      python(
        `cleans_up = False  # try True
kept = []
history = []

for round_ in range(8):
    kept.append("visitor " + str(round_))  # remember them
    if cleans_up:
        kept.clear()  # and forget them again
    history.append(20 + len(kept) * 5)

chart(history, "MB after each round")
# One high value is fine. A line that keeps climbing isn't.
grows = history[-1] > history[0]
print("probably a leak" if grows else "no leak")`,
        'Clean up: set `cleans_up` to `True`.',
        'cleans_up = False ~> cleans_up = True',
        'no leak',
      ),
    ),
    hands(
      'Three lines to compare',
      'Reserving a lot at once isn’t a leak. Neither is a pool that’s used again and again.',
      lab('Find the line that shows more and more objects piling up.'),
    ),
  ],
  541: [
    hands(
      'Who else can write?',
      'Both workers are gone, but the reader is still waiting. A forgotten end is somewhere, often in a process nobody thinks of.',
      python(
        `ends = {
    "worker 1": set(),  # it has ended, so all is closed
    "worker 2": set(),
    "supervisor": {"write"},  # try set()
    "reader": {"read"},
}

holders = [who for who in ends if "write" in ends[who]]
if holders:
    # It never uses it, but the kernel can't know that.
    print("the reader waits, because of:", ", ".join(holders))
else:
    print("the reader is done")`,
        'Close the supervisor’s end: use `set()`.',
        '"supervisor": {"write"} ~> "supervisor": set()',
        'the reader is done',
      ),
    ),
    hands(
      'A helper inherits everything',
      'Whoever starts another program passes on all the open files, unless you say no. That’s how an end gets into a process that doesn’t need it.',
      js(
        `const pipeEnd = { name: 'write end', passOn: true } // try false

function start(name, parentFiles) {
  // A child gets a copy of everything that may be passed on.
  const files = parentFiles.filter((f) => f.passOn)
  console.log(name, 'starts with', files.length, 'extra files')
  return files
}
const helper = start('helper', [pipeEnd])

const mine = [] // I closed my own end
const canWrite = [...mine, ...helper].length
console.log('reader:', canWrite ? 'waits forever' : 'done')`,
        'Don’t pass it on: set `passOn` to `false`.',
        'passOn: true ~> passOn: false',
        'reader: done',
      ),
    ),
  ],
  542: [
    hands(
      'A test that measures the wrong thing',
      '“My disk writes ten GB per second!” Probably it was only memory. The stopwatch was stopped before the data got to the disk.',
      python(
        `until = "in memory"  # try "on disk"
mb = 1000

time = mb / 10_000  # copying it into memory is fast
if until == "on disk":
    time += mb / 520  # this is what takes long

# The same program, the same data, another moment to stop.
print("stopwatch:", round(time, 2), "s")
print("result:", round(mb / time), "MB per second")`,
        'Stop later: set `until` to `"on disk"`.',
        'until = "in memory" ~> until = "on disk"',
        '494 MB per second',
      ),
    ),
    hands(
      'Not before it’s safe',
      'Copied, handed over, confirmed. You’re supposed to measure how long it takes until the text is really safe.',
      lab('Stop at the first moment at which the text is safe on the disk.'),
    ),
  ],
  543: [
    hands(
      'Work or wait?',
      'A request took 20 ms. Add up separately how long somebody worked on it, and how long it only stood in a line.',
      python(
        `parts = [
    ("wait for a core", 2, "wait"),
    ("compute", 3, "work"),
    ("line at the disk", 9, "wait"),  # ms, try 2
    ("disk reads", 6, "work"),
]

total = {"work": 0, "wait": 0}
for name, ms, kind in parts:
    total[kind] += ms

chart({name: ms for name, ms, kind in parts}, "ms")
print(total)
# Twice as fast a processor would save just 1.5 ms.
print("total:", total["work"] + total["wait"], "ms")`,
        'Shorten the line: set `"line at the disk"` to `2`.',
        '("line at the disk", 9, "wait") ~> ("line at the disk", 2, "wait")',
        'total: 13',
      ),
    ),
    hands(
      'One change is enough',
      'You can speed up the processor, shorten the line or get a faster disk. Only one of them reaches the target.',
      lab('Find the change that gets it down to 15 ms.'),
    ),
  ],
  544: [
    hands(
      'From the key to the disk',
      'You type a letter and save. All the parts of this course are in between, and only the last one makes it safe.',
      python(
        `power_fails_after = 4  # try 6
steps = [
    "the keyboard interrupts",
    "the editor wakes up and gets the core",
    "the letter is in the editor's memory",
    "write: the letter is in the kernel's memory",
    "fsync: the kernel sends it to the disk",
    "the disk confirms: it's safe",
]

for number, step in enumerate(steps[:power_fails_after], 1):
    print(number, step)
# "Saved" may only be shown after the last step.
safe = power_fails_after >= len(steps)
print("the letter is", "still there" if safe else "gone")`,
        'Let the power fail later: after step `6`.',
        'power_fails_after = 4 ~> power_fails_after = 6',
        'the letter is still there',
      ),
    ),
    hands(
      'Save it like a real editor',
      'A new file, a check, a new name. This is how your editor protects your text, and you can try it right here.',
      shell(
        `echo "my new text" > new.txt  # try printf ''

# Swap the names only if there's something in it.
if [ -s new.txt ]; then
  mv new.txt text.txt
fi
cat text.txt`,
        "Let the check fail: make `new.txt` empty with `printf ''`.",
        'echo "my new text" > new.txt ~> printf \'\' > new.txt',
        'my old text',
        'text.txt=my old text',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
