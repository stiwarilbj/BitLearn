import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql, shell } from '../../run/model.ts'

export default {
  489: [
    hands(
      'A number instead of a file',
      'When you open a file, you get back a small number. The real information stays with the kernel, and the number is your ticket.',
      python(
        `table = {0: "keyboard", 1: "screen", 2: "errors"}

def open_file(name):
    number = 0
    while number in table:
        number += 1  # always the smallest one that's free
    table[number] = name
    return number

def close(number):
    del table[number]

print("photo.png ->", open_file("photo.png"))
# close(3)
print("notes.txt ->", open_file("notes.txt"))`,
        'Close number 3 first: add `close(3)` before the last line.',
        '# close(3) ~> close(3)',
        'notes.txt -> 3',
      ),
    ),
    hands(
      'Which number leads to the notes?',
      'Each process has its own table. Go through the numbers of process P.',
      lab('Find the number that belongs to the notes.'),
    ),
  ],
  490: [
    hands(
      'One bookmark for two',
      'A copied number leads to the same open file. Both share the place where you’re reading. If you open the file again, you get a place of your own.',
      python(
        `copy = True  # try False
text = ["one", "two", "three"]

def read(file):
    line = text[file["place"]]
    file["place"] += 1  # the place moves on
    return line

first = {"place": 0}
second = first if copy else {"place": 0}

print("first:", read(first))
# Where does the second one go on?
print("second:", read(second))`,
        'Open it a second time: set `copy` to `False`.',
        'copy = True ~> copy = False',
        'second: one',
      ),
    ),
    hands(
      'Read with B, move A',
      'A and B share their place in the file. A has read three bytes already.',
      lab('Read with B until both of them are at byte eight.'),
    ),
  ],
  491: [
    hands(
      'Is somebody still writing?',
      'An empty pipe can mean two things: nothing yet, or nothing anymore. It depends on whether anyone still has the writing end open.',
      python(
        `pipe = ["hello"]
writers = 1  # who could still write, try 0

for turn in range(2):
    if pipe:
        print("read:", pipe.pop(0))
    elif writers:
        # More could come, so the reader sleeps.
        print("empty, I wait")
    else:
        print("empty, and that was all")`,
        'Close the writing end: set `writers` to `0`.',
        'writers = 1 ~> writers = 0',
        'that was all',
      ),
    ),
    hands(
      'Three empty and full pipes',
      'The same reader in front of three pipes. Only one of them tells it that it’s over.',
      lab('Let the reader reach the end.'),
    ),
  ],
  492: [
    hands(
      'Full, so please wait',
      'The writer is faster than the reader. The pipe fills up, and then the writer has to wait. Nothing gets lost.',
      python(
        `size = 8  # KB, try 16
writes, reads = 3, 1  # KB in each round

level, history, full = 0, [], None
for round_ in range(1, 13):
    level = min(size, level + writes)
    if level == size and full is None:
        full = round_
    history.append(level)
    level -= reads

chart(history, "KB in the pipe")
# A larger pipe only delays it.
print("full after", full, "rounds")`,
        'Make the pipe larger: `16`.',
        'size = 8 ~> size = 16',
        'full after 8 rounds',
      ),
    ),
    hands(
      'Round by round',
      'In each round, a little more comes in than goes out. The pipe has room for eight bytes.',
      lab('Stop at the first round in which the pipe is full.'),
    ),
  ],
  493: [
    hands(
      'The output of one is the input of the next',
      '`ls` doesn’t know about `wc`, and `wc` doesn’t know about `ls`. The shell connects them before they start.',
      shell(
        `# How many files are here? Try ls *.png
ls | wc -l`,
        'Count only the pictures: use `ls *.png`.',
        'ls | wc -l ~> ls *.png | wc -l',
        '2',
        `cat.png=x
dog.png=x
list.txt=x`,
      ),
    ),
    hands(
      'Four ends, two of them stay open',
      'After the fork, both children have both ends. Each needs only one, and the parent needs none. What’s left open keeps the reader waiting.',
      js(
        `// Everyone starts out with a writing end.
const writingEnd = new Set(['ls', 'wc', 'parent'])
writingEnd.delete('wc') // it only wants to read

const closes = ['ls', 'parent'] // try it without 'parent'
for (const who of closes) {
  writingEnd.delete(who)
  console.log(who, 'closes its end')
}
// The end only comes when nobody can write anymore.
if (writingEnd.size === 0) console.log('wc sees the end and counts')
else console.log('wc waits forever for', [...writingEnd].join())`,
        "Let the parent forget its end: remove `'parent'`.",
        "const closes = ['ls', 'parent'] ~> const closes = ['ls']",
        'wc waits forever',
      ),
    ),
  ],
  494: [
    hands(
      'First write, then ring',
      'Two programs share a piece of memory. The bell says when it’s ready. If you ring too early, the other one reads nonsense.',
      python(
        `shared = "???"  # nobody has written anything yet
steps = ["write", "ring"]  # try ["ring", "write"]

for step in steps:
    if step == "write":
        shared = "see you at 6"
    else:
        # The other one wakes up and reads right away.
        print("the other one reads:", shared)`,
        'Ring too early: put `"ring"` first.',
        'steps = ["write", "ring"] ~> steps = ["ring", "write"]',
        'reads: ???',
      ),
    ),
    hands(
      'Real shared memory',
      'JavaScript has it as well: two views of the same bytes. What you write through one, you can see through the other.',
      js(
        `const memory = new ArrayBuffer(4) // four bytes for both
const mine = new Int32Array(memory)

const other = new Int32Array(memory) // try new Int32Array(1)

mine[0] = 42
// Nothing was sent. It's the same place.
console.log('other sees:', other[0])

other[0]++
console.log('I see:', mine[0])`,
        'Give the second one its own memory: `new Int32Array(1)`.',
        'new Int32Array(memory) // try ~> new Int32Array(1) // try',
        'other sees: 0',
      ),
    ),
  ],
  495: [
    hands(
      'Listen to a hundred at once',
      'You don’t have to sit next to every phone. The kernel tells you which ones are ringing, and you only go to those.',
      python(
        `ask_kernel = True  # try False
lines = {n: "quiet" for n in range(100)}
lines[7] = lines[42] = "ringing"

if ask_kernel:
    checks = 1  # one question for all of them
    ready = [n for n in lines if lines[n] == "ringing"]
else:
    checks, ready = 0, []
    for n in lines:
        checks += 1  # one question for each
        if lines[n] == "ringing":
            ready.append(n)

print("ringing:", ready)
print("checks:", checks)`,
        'Ask each one yourself: set `ask_kernel` to `False`.',
        'ask_kernel = True ~> ask_kernel = False',
        'checks: 100',
      ),
    ),
    hands(
      'The phone stopped ringing',
      'You were told that a line is ringing. When you pick up, nobody’s there, because somebody else was faster.',
      lab('Find the reaction that also keeps the other lines served.'),
    ),
  ],
  496: [
    hands(
      'Who’s still holding the end?',
      'The reader hangs although the writer is done. So you look at who still has the pipe open for writing.',
      sql(
        `SELECT process, number, mode
FROM open_files
-- the reader waits at pipe 17
WHERE pipe = 17 -- add AND mode = 'w'
ORDER BY process;`,
        "Look only for the writing ends: `mode = 'w'`.",
        "WHERE pipe = 17 ~> WHERE pipe = 17 AND mode = 'w'",
        '/mode\\nshell . 5 . w$/',
        'open_files(process, number, pipe, mode): reader, 0, 17, r; shell, 5, 17, w; editor, 3, 21, w; mail, 4, 30, r',
      ),
    ),
    hands(
      'From the last letter to the end',
      'The writer writes, closes its end and goes home. Only then does the reader learn that nothing else is coming.',
      python(
        `steps = ["write a", "write b", "close"]  # try it without "close"
pipe, open_ends = [], 1

for step in steps:
    if step == "close":
        open_ends -= 1
    else:
        pipe.append(step[-1])

while pipe:
    print("reader:", pipe.pop(0))
# First everything that's left is read, and then comes the end.
print("reader:", "still waiting" if open_ends else "that's the end")`,
        'Forget to close it: remove `"close"`.',
        'steps = ["write a", "write b", "close"] ~> steps = ["write a", "write b"]',
        'still waiting',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
