import { c, js, python, shell } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

export const examples: Examples = {
  401: [
    between(
      'A tiny operating system that shares one core',
      `Each program is a function that can pause. The loop is the operating system. It lets one program do a step, puts it back in line and picks the next one.`,
      python(
        `
def program(name, steps):
    for step in range(1, steps + 1):
        print(name, "step", step)
        yield  # give the core back

waiting = [program("music", 3), program("browser", 3)]
take_turns = True  # try False

while waiting:
    current = waiting.pop(0)
    try:
        next(current)  # run one step
        if take_turns:
            waiting.append(current)     # back of the line
        else:
            waiting.insert(0, current)  # keep the core
    except StopIteration:
        print("(one program is done)")`,
        'Turn off `take_turns`. The browser now has to wait until the music is over.',
        'take_turns = True  # try False ~> take_turns = False',
        '/music step 3[^]*browser step 1/',
      ),
    ),
  ],
  403: [
    first(
      'Make the program continue after its mistake, instead of being stopped by the division.',
      'Dividing by zero is a trap. The program’s own instruction causes it, and it happens at exactly the same line on every run. An interrupt comes from outside and could hit any line.',
      c(
        `
#include <stdio.h>

int main() {
  int cookies = 12;
  int people = 0; // try 4

  printf("before the division\\n");
  int each = cookies / people;
  printf("everyone gets %d\\n", each);
  return 0;
}`,
        'Divide by `4` people instead of 0.',
        'people = 0; // try 4 ~> people = 4;',
        'everyone gets 3',
      ),
      'The error always hits the same line, because the instruction itself causes it. With 4 people, there’s nothing to trap.',
      'A trap belongs to the instruction that’s running. An interrupt has nothing to do with it.',
    ),
  ],
  407: [
    between(
      'How many trips to the kernel?',
      `Writing one byte at a time means one call for each byte. A small buffer collects them first. The program compares both, with typical times for a call and for a byte.`,
      python(
        `
bytes_to_write = 100000
buffer_size = 1  # try 4096

trip = 200       # nanoseconds for one system call
per_byte = 1     # nanoseconds to copy one byte

calls = 0
buffered = 0
for b in range(bytes_to_write):
    buffered += 1
    if buffered == buffer_size:
        calls += 1        # the basket is full, so go
        buffered = 0
if buffered:
    calls += 1            # the rest

time = calls * trip + bytes_to_write * per_byte
print("calls:", calls)
print("time: ", time / 1000000, "ms")`,
        'Use a buffer of `4096` bytes, as most programs do.',
        'buffer_size = 1  ~> buffer_size = 4096  ',
        'calls: 25',
      ),
    ),
  ],
  410: [
    between(
      'Check a process’s diary',
      `A process can only take four roads between its states. The program follows a diary and complains when a step isn't possible.`,
      python(
        `
allowed = {
    "ready":   ["running"],
    "running": ["ready", "blocked"],
    "blocked": ["ready"],
}
diary = ["ready", "running", "blocked", "running"]
# try adding "ready" before the last one

state = diary[0]
for next_state in diary[1:]:
    if next_state not in allowed[state]:
        print("impossible:", state, "→", next_state)
        break
    print(state, "→", next_state)
    state = next_state
else:
    print("a valid life")`,
        'The disk is done, but the core may be busy. Put a `ready` between blocked and running.',
        '"blocked", "running"] ~> "blocked", "ready", "running"]',
        'a valid life',
      ),
    ),
  ],
  413: [
    between(
      'Exec replaces, it doesn’t return',
      `The command \`exec\` starts a new program in the same process. There's nobody left to come back to, so the line after it never runs.`,
      shell(
        `
echo "the shell is still here"

# exec replaces the shell, try deleting the word exec
exec echo "now I am echo"

echo "and what about me?"`,
        'Delete the word `exec` in front of echo. The shell now starts a child and continues afterward.',
        'exec echo "now ~> echo "now',
        'and what about me?',
      ),
    ),
  ],
  414: [
    between(
      'What does a finished program leave behind?',
      `When a program ends, it leaves a number for whoever started it. Zero means "all good", and everything else is a problem. The shell keeps the last one in \`$?\`.`,
      shell(
        `
grep apple shopping.txt  # try bread
code=$?

echo "exit code: $code"
if [ $code -eq 0 ]; then
  echo "found it"
else
  echo "it's not on the list"
fi`,
        'Search for something that isn’t there, such as `bread`.',
        'grep apple shopping.txt  # try bread ~> grep bread shopping.txt',
        'exit code: 1',
        `shopping.txt=milk\\napples\\npasta`,
      ),
    ),
  ],
  415: [
    between(
      'How much time do the switches eat?',
      `After every turn, the core needs a moment to change desks. With short turns, that moment comes up all the time. Find a turn length that wastes little.`,
      python(
        `
work = 1000        # microseconds of real work
switch = 5         # microseconds per switch
turn = 10          # try 1000

wasted = {}
for t in [5, 10, 50, 100, 1000]:
    switches = work / t
    lost = switches * switch
    wasted[t] = 100 * lost / (work + lost)
chart(wasted, "Percent of time lost, by length of a turn")

lost = work / turn * switch
print("turns of", turn, "→", round(100 * lost / (work + lost), 1),
      "% lost")
print("the last of 10 programs waits", 9 * (turn + switch))`,
        'Use turns of `1000`. Hardly anything is lost, but look at how long the last program waits.',
        'turn = 10          # try 1000 ~> turn = 1000',
        'waits 9045',
      ),
    ),
  ],
  418: [
    between(
      'One long job at the front',
      `Everyone in line needs a certain number of minutes. The program adds up how long each one waits. The work is the same in any order, but the waiting isn't.`,
      python(
        `
jobs = [("video", 30), ("mail", 1), ("photo", 2)]
shortest_first = False  # try True

if shortest_first:
    jobs = sorted(jobs, key=lambda job: job[1])

clock = 0
waits = {}
for name, minutes in jobs:
    waits[name] = clock
    clock += minutes

chart(waits, "Minutes each job waits")
print("average wait:", round(sum(waits.values()) / len(jobs), 1))
print("all done at:", clock)`,
        'Turn on `shortest_first`. The last job still ends at the same time.',
        'shortest_first = False  # try True ~> shortest_first = True',
        'average wait: 1.3',
      ),
    ),
  ],
  421: [
    first(
      'Shorten the turns until every program has had its first turn after 3 minutes at the latest.',
      'Three programs share a core. Each one gets a slice, and whoever isn’t done goes to the back of the line. The slice decides how soon the last one gets to say something.',
      python(
        `
slice = 4  # try 1

line = [("A", 5), ("B", 5), ("C", 5)]
clock = 0
first_turn = {}
order = ""
while line:
    name, left = line.pop(0)
    if name not in first_turn:
        first_turn[name] = clock
    work = min(slice, left)
    clock += work
    order += name * work
    if left > work:
        line.append((name, left - work))

print(order)
print("C first runs at minute", first_turn["C"])`,
        'C has to wait for two slices, A’s and B’s. Set `slice` to `1`.',
        'slice = 4  ~> slice = 1  ',
        'C first runs at minute 2',
      ),
      'With a slice of 1, C waits for only two minutes. In exchange, the core switches programs far more often.',
      'Short slices feel quick, because everyone gets a first turn soon. The price is more switching.',
    ),
  ],
  423: [
    between(
      'A lottery for the processor',
      `Each program holds some tickets. For every turn, one ticket is drawn. Over many turns, the shares come out right, without anyone keeping count.`,
      python(
        `
import random
tickets = {"video call": 3, "backup": 1}  # try 9 for the call
turns = 1000

pot = []
for name, count in tickets.items():
    pot += [name] * count

ran = {name: 0 for name in tickets}
for turn in range(turns):
    ran[random.choice(pot)] += 1

chart(ran, "Turns out of " + str(turns))
share = 100 * ran["video call"] / turns
print("about", 5 * round(share / 5), "% for the video call")`,
        'Your video call stutters. Give it `9` tickets.',
        '"video call": 3 ~> "video call": 9',
        'about 90 % for the video call',
      ),
    ),
  ],
  426: [
    between(
      'The part that nobody can share',
      `Some of the work has to be done alone, whatever you do. That small part decides how much faster a hundred cores can be.`,
      python(
        `
alone = 0.10  # part that can't be shared, try 0.01

def speedup(cores):
    return 1 / (alone + (1 - alone) / cores)

chart([speedup(cores) for cores in range(1, 101)],
      "How many times faster, for 1 to 100 cores")
print("10 cores: ", round(speedup(10), 1), "times")
print("100 cores:", round(speedup(100), 1), "times")
print("at most:  ", round(1 / alone), "times")`,
        'Cut the lonely part down to `0.01`. Compare that with buying 90 more cores.',
        'alone = 0.10  ~> alone = 0.01  ',
        'at most:   100 times',
      ),
    ),
  ],
  430: [
    between(
      'Same jobs, wrong order',
      `Two jobs, one oven, and each has a deadline. The program does them in the given order and checks the clock. Nothing gets faster here, only the order changes.`,
      python(
        `
jobs = [  # name, minutes, deadline
    ("cake for tomorrow", 40, 100),
    ("pizza for tonight", 20, 30),
]
most_urgent_first = False  # try True

if most_urgent_first:
    jobs = sorted(jobs, key=lambda job: job[2])

clock = 0
late = 0
for name, minutes, deadline in jobs:
    clock += minutes
    on_time = clock <= deadline
    late += not on_time
    print(name, "done at", clock, "✓" if on_time else "✗ late")
print("late:", late)`,
        'Sort by deadline with `most_urgent_first`.',
        'most_urgent_first = False  # try True ~> most_urgent_first = True',
        'late: 0',
      ),
    ),
  ],
  434: [
    between(
      'Every call puts a note on the pile',
      `The function calls itself, and each call needs its own piece of the stack for its variables. The pile has a limit, and this program goes far too deep.`,
      c(
        `
#include <stdio.h>

int deepest = 0;

void dive(int depth, int bottom) {
  int notes[100];        // each call gets its own 400 bytes
  notes[0] = depth;
  deepest = notes[0];
  if (depth < bottom) dive(depth + 1, bottom);
}

int main() {
  dive(1, 1000000); // try 1000
  printf("came back from depth %d\\n", deepest);
  return 0;
}`,
        'Dive only to `1000`. After that, look for the depth where it breaks.',
        'dive(1, 1000000); // try 1000 ~> dive(1, 1000);',
        'came back from depth 1000',
      ),
    ),
  ],
  435: [
    between(
      'Two people, one note on the fridge',
      `Both add 1 to the same number in three steps: read, add, write. The text in \`order\` decides who goes next. Some orders lose a cookie.`,
      python(
        `
order = "AAABBB"  # try "ABABAB"

number = 5        # cookies in the jar
head = {"A": None, "B": None}
steps = {"A": ["read", "add", "write"],
         "B": ["read", "add", "write"]}

for who in order:
    step = steps[who].pop(0)
    if step == "read":  head[who] = number
    if step == "add":   head[who] += 1
    if step == "write": number = head[who]
    print(who, step, "→ in mind:", head[who], "| note:", number)

print("right!" if number == 7 else "one cookie is missing")`,
        'Let them take turns: `ABABAB`. Then look for other orders that go wrong.',
        '"AAABBB"  # try "ABABAB" ~> "ABABAB"',
        'one cookie is missing',
      ),
    ),
  ],
  436: [
    between(
      'It only goes wrong sometimes',
      `This program plays a thousand random orders of two threads. Many of them are fine, and that's the trouble. You can test for days and never see the bug.`,
      js(
        `
const useLock = false // try true

function oneRun() {
  let count = 0
  const inMind = {}
  const turns = [...'AABB'] // each thread reads, then writes
  if (!useLock) turns.sort(() => Math.random() - 0.5)
  const seen = {}
  for (const thread of turns) {
    if (!seen[thread]) inMind[thread] = count // read
    else count = inMind[thread] + 1           // write
    seen[thread] = true
  }
  return count
}

let lost = 0
for (let i = 0; i < 1000; i++) if (oneRun() !== 2) lost += 1
console.log(lost > 0 ? 'lost updates:' : 'nothing lost:', lost)`,
        'A lock keeps read and write together. Turn on `useLock`.',
        'useLock = false // try true ~> useLock = true',
        'nothing lost: 0',
      ),
    ),
  ],
  438: [
    between(
      'Don’t open the box before it’s full',
      `The helper needs a moment. If the main program doesn't wait, it looks into an empty box. \`await\` is the JavaScript word for "wait until it's done".`,
      js(
        `
const box = []

async function helper() {
  await new Promise((done) => setTimeout(done, 100))
  box.push('cake')
  console.log('helper: the cake is in the box')
}

const work = helper()
// await work

console.log('main: I found', box[0] ?? 'nothing')`,
        'Remove the `//` in front of `await work`.',
        '// await work ~> await work',
        'main: I found cake',
      ),
    ),
  ],
  442: [
    between(
      'Swap only if it’s still the same',
      `Read the number, compute a new one, and then ask: is it still what I read? If not, someone was faster, and you start over. No lock needed.`,
      python(
        `
import random
seats = 10
other_is_busy = True  # try False

def swap_if_equal(expected, new):
    global seats
    if seats == expected:
        seats = new
        return True
    return False

tries = 0
while True:
    tries += 1
    seen = seats
    if other_is_busy and tries < 4:
        seats -= 1  # someone else books in between
    if swap_if_equal(seen, seen - 1):
        break
    print("try", tries, "failed, someone was faster")
print("booked on try", tries, "| seats left:", seats)`,
        'Send the other person home with `False`. How many tries does it take now?',
        'other_is_busy = True  # try False ~> other_is_busy = False',
        'booked on try 1',
      ),
    ),
  ],
  444: [
    between(
      'A counter at the garage',
      `The counter shows the free spaces. Whoever drives in takes one, and whoever leaves gives one back. At zero, the next car has to wait at the gate.`,
      python(
        `
spaces = 2  # try 3
events = "in in in out in"

free = spaces
waiting = 0
for event in events.split():
    if event == "in" and free > 0:
        free -= 1
    elif event == "in":
        waiting += 1
    elif waiting > 0:
        waiting -= 1  # the space goes to the next in line
    else:
        free += 1
    print(event, "→ free:", free, "waiting:", waiting)

print("nobody waits" if waiting == 0 else "cars at the gate")`,
        'Build one more space, so `3`.',
        'spaces = 2  ~> spaces = 3  ',
        'nobody waits',
      ),
    ),
  ],
  446: [
    between(
      'How large should the counter be?',
      `The kitchen puts plates down, and the waiter picks them up. When the counter is full, the kitchen stands still. Random busy moments make both sides wait.`,
      python(
        `
import random
places = 1  # try 20

on_counter = served = 0
kitchen_stops = 0
for minute in range(2000):
    if random.random() < 0.5:       # a plate is ready
        if on_counter < places:
            on_counter += 1
        else:
            kitchen_stops += 1
    if random.random() < 0.55 and on_counter > 0:
        on_counter -= 1             # the waiter comes by
        served += 1

print("plates served:", served)
print("kitchen stopped", kitchen_stops, "times")
print("runs smoothly" if kitchen_stops < 100 else "too small")`,
        'Give the counter `20` places. Then try 200. Is it worth it?',
        'places = 1  ~> places = 20  ',
        'runs smoothly',
      ),
    ),
  ],
  449: [
    between(
      'Who is waiting for whom?',
      `Each thread waits for the one that holds what it needs. Follow the arrows. If you come back to where you started, nobody will ever move again.`,
      python(
        `
waits_for = {"A": "B", "B": "C", "C": "A"}
# try None for "C"

path = ["A"]
while True:
    next_one = waits_for[path[-1]]
    if next_one is None:
        print(" → ".join(path))
        print(path[-1], "can run, so the others will follow")
        break
    path.append(next_one)
    if next_one in path[:-1]:
        print(" → ".join(path))
        print("deadlock!")
        break`,
        'C doesn’t wait for anyone anymore. Replace its `"A"` with `None`.',
        '"C": "A"} ~> "C": None}',
        'the others will follow',
      ),
    ),
  ],
  451: [
    first(
      'Both threads grab one lock and wait for the other forever. Give them the same order.',
      'Two people move money between the accounts X and Y at the same time. Each needs both locks. They take turns, one step at a time, and each step locks one account.',
      python(
        `
wants = {
    "Ann": ["X", "Y"],
    "Bo":  ["Y", "X"],  # try the same order as Ann
}
holder = {}  # lock → who holds it
done = []

for turn in range(8):
    who = "Ann" if turn % 2 == 0 else "Bo"
    if who in done:
        continue
    lock = [x for x in wants[who] if holder.get(x) != who][0]
    if lock in holder:
        print(who, "waits for", lock)
        continue
    holder[lock] = who
    print(who, "locks", lock)
    if list(holder.values()) == [who, who]:
        done.append(who)
        holder = {}  # done, so let go of both
print("finished:", done)`,
        'Let Bo take `X` first, too.',
        '["Y", "X"],  # try the same order as Ann ~> ["X", "Y"],',
        "finished: ['Ann', 'Bo']",
      ),
      'Now Bo waits at the first lock and holds nothing. So Ann can take both, finish and let Bo in.',
      'If everyone takes locks in the same order, no circle of waiting can form.',
    ),
  ],
  453: [
    between(
      'Let the waiting threads age',
      `New, important jobs keep arriving. The small print job never gets its turn, unless every minute of waiting raises its priority a little.`,
      python(
        `
raise_per_minute = 0  # try 1

print_job = 1         # its priority
urgent = 5            # a new one arrives every minute
printed_at = None

history = []
for minute in range(20):
    history.append(print_job)
    if print_job > urgent:
        printed_at = minute
        break
    print_job += raise_per_minute

chart({"print job": print_job, "urgent jobs": urgent},
      "Priority at the end")
print("printed at minute", printed_at)`,
        'Let the priority grow by `1` per minute.',
        'raise_per_minute = 0  ~> raise_per_minute = 1  ',
        'printed at minute 5',
      ),
    ),
  ],
  458: [
    between(
      'Reading one step too far',
      `The array has three places, but the loop asks for a fourth. C doesn't check. It reads whatever lies behind the array, and here that's something private.`,
      c(
        `
#include <stdio.h>

struct memory {
  int scores[3];
  int secret_pin; // lies right behind the array
};

int main() {
  struct memory m = {{10, 20, 30}, 4711};
  int count = 4; // try 3

  for (int i = 0; i < count; i++) {
    printf("scores[%d] = %d\\n", i, m.scores[i]);
  }
  printf("printed %d numbers\\n", count);
  return 0;
}`,
        'Stop at the border: use `3`.',
        'count = 4; // try 3 ~> count = 3;',
        'printed 3 numbers',
      ),
    ),
  ],
  459: [
    between(
      'Look at the addresses',
      `Global variables, the heap and the stack live in different rooms. Print a few addresses and compare them. Things from the same room are close together.`,
      c(
        `
#include <stdio.h>
#include <stdlib.h>

int global_a, global_b;

int main() {
  int local_a, local_b;
  int *heap_a = malloc(sizeof(int));
  int *heap_b = malloc(sizeof(int) * 100); // try 10000

  printf("globals: %p %p\\n", &global_a, &global_b);
  printf("heap:    %p %p\\n", heap_a, heap_b);
  printf("stack:   %p %p\\n", &local_a, &local_b);

  int *heap_c = malloc(sizeof(int));
  printf("gap on the heap: %ld bytes\\n",
         (long)((char *)heap_c - (char *)heap_b));
  return 0;
}`,
        'Ask for `10000` numbers. The next piece of the heap moves further away.',
        '* 100); // try 10000 ~> * 10000);',
        '/gap on the heap: 4\\d{4} bytes/',
      ),
    ),
  ],
  460: [
    between(
      'Split an address into page and line',
      `A page has 4,096 bytes. Divide the address by that number to get the page. The remainder tells you how far to go inside it.`,
      c(
        `
#include <stdio.h>

int main() {
  unsigned int address = 8200; // try 12287 and 12288
  unsigned int page_size = 4096;

  unsigned int page = address / page_size;
  unsigned int offset = address % page_size;
  printf("page %u, offset %u\\n", page, offset);

  // the hardware just cuts the bits apart
  page = address >> 12;
  offset = address & 0xFFF;
  printf("with bits: %u and %u\\n", page, offset);
  return 0;
}`,
        'What’s the last address in page 2? Try `12287`, then add 1.',
        'address = 8200; // try 12287 and 12288 ~> address = 12287;',
        'page 2, offset 4095',
      ),
    ),
  ],
  461: [
    between(
      'Look it up in the page table',
      `The program only knows page numbers. The table says which frame really holds the page. The offset stays the same, because a page moves in one piece.`,
      python(
        `
page_size = 4096
table = {0: 7, 1: 3, 2: None}  # None is on the disk

address = 4100  # try 8200

page = address // page_size
offset = address % page_size
print("page", page, "offset", offset)

frame = table.get(page)
if frame is None:
    print("PAGE FAULT, the kernel has to fetch it")
else:
    print("frame", frame, "→ real address",
          frame * page_size + offset)`,
        'Go to address `8200`. Its page isn’t in memory right now.',
        'address = 4100  ~> address = 8200  ',
        'PAGE FAULT',
      ),
    ),
  ],
  462: [
    between(
      'Check the permission bits yourself',
      `The same letters protect your files. A script is only text until someone stamps it with an x. Without the stamp, the kernel refuses to run it.`,
      shell(
        `
stat -c '%A %n' hello.sh

# chmod +x hello.sh

./hello.sh
echo "exit code: $?"`,
        'Remove the `#` in front of `chmod`, so that the script may run.',
        '# chmod +x hello.sh ~> chmod +x hello.sh',
        'Hello from a script!',
        `hello.sh=echo "Hello from a script!"`,
      ),
    ),
  ],
  465: [
    between(
      'How large would one flat table be?',
      `One entry for every page that could exist, used or not. With small addresses that's fine. With today's addresses, the table would be larger than the memory.`,
      python(
        `
address_bits = 32  # try 48
page_bytes = 4096
entry_bytes = 8

pages = 2 ** address_bits // page_bytes
table = pages * entry_bytes

mb = table / 1024 / 1024
print("possible pages:", pages)
if mb < 1024:
    print("table:", round(mb), "MB for each program")
else:
    print("table:", round(mb / 1024), "GB for each program")`,
        'Today’s computers use `48` bits. Only 16 more, right?',
        'address_bits = 32  ~> address_bits = 48  ',
        'table: 512 GB for each program',
      ),
    ),
  ],
  468: [
    first(
      'Read the memory in a friendlier order, so that at least 9 of 10 lookups are hits.',
      'The notebook has room for only four pages. Reading one number after another stays on a page for a long time. Jumping from page to page always needs a new entry.',
      python(
        `
jump = 1000  # try 10
page_size = 1000
notebook = []  # the 4 latest pages

hits = 0
address = 0
for i in range(200):
    page = address // page_size
    if page in notebook:
        hits += 1
        notebook.remove(page)
    notebook.append(page)
    notebook = notebook[-4:]
    address = (address + jump) % 50000

print("hits:", hits, "of 200")
if hits >= 180:
    print("The notebook does its job.")`,
        'A jump of `10` stays on the same page for 100 steps.',
        'jump = 1000  ~> jump = 10  ',
        'The notebook does its job.',
      ),
      'With a jump of 10, one entry serves a hundred reads. With a jump of 1,000, every read is on a new page.',
      'A small table is enough because programs stay in one place for a while. If they don’t, it’s useless.',
    ),
  ],
  472: [
    between(
      'Copy only what someone changes',
      `After a fork, both processes point to the same pages. The first one to write gets a private copy of that page. The rest stays shared.`,
      python(
        `
frames = ["intro", "photos", "notes"]   # real memory
parent = [0, 1, 2]   # page → frame
child = list(parent)  # a fork copies only this list

def write(table, page, text):
    others = child if table is parent else parent
    if table[page] == others[page]:   # still shared
        frames.append(frames[table[page]])
        table[page] = len(frames) - 1
        print("copied page", page)
    frames[table[page]] = text

write(child, 2, "my notes")
# write(child, 2, "more notes")
# write(child, 0, "new intro")

print("parent sees:", [frames[f] for f in parent])
print("child sees: ", [frames[f] for f in child])
print("pages in memory:", len(frames), "instead of 6")`,
        'Remove both `#`. Which of the two writes needs a new copy?',
        '# write(child, 2, "more ~> write(child, 2, "more\n# write(child, 0 ~> write(child, 0',
        'pages in memory: 5',
      ),
    ),
  ],
  474: [
    between(
      'Same sum, different path',
      `Both loops add up the same table. One goes along the rows, the way the table lies in memory. The other jumps to a new row every time. Count the blocks that have to be fetched.`,
      c(
        `
#include <stdio.h>
#define SIZE 64

int main() {
  int along_rows = 0; // try 1
  int fetched = 0, last_block = -1;

  for (int a = 0; a < SIZE; a++) {
    for (int b = 0; b < SIZE; b++) {
      int row = along_rows ? a : b;
      int column = along_rows ? b : a;
      int block = (row * SIZE + column) / 16; // 16 numbers each
      if (block != last_block) fetched++;
      last_block = block;
    }
  }
  printf("%d numbers, %d blocks fetched\\n", SIZE * SIZE, fetched);
  return 0;
}`,
        'Walk along the rows with `1`. The work is the same, but the trips aren’t.',
        'along_rows = 0; // try 1 ~> along_rows = 1;',
        '4096 numbers, 256 blocks fetched',
      ),
    ),
  ],
  476: [
    between(
      'Who has to leave the desk?',
      `Three pages fit in memory. FIFO throws out whoever came first. LRU throws out whoever wasn't needed for the longest time. Only one line is different.`,
      python(
        `
requests = "A B C A D A B A E A"
room = 3
least_recently_used = False  # try True

memory = []
faults = 0
for page in requests.split():
    if page in memory:
        if least_recently_used:
            memory.remove(page)   # move it to the end
            memory.append(page)
        print(page, "hit  ", memory)
        continue
    faults += 1
    if len(memory) == room:
        memory.pop(0)
    memory.append(page)
    print(page, "fault", memory)
print("faults:", faults)`,
        'A is needed all the time. Turn on `least_recently_used` and watch it stay.',
        'least_recently_used = False  # try True ~> least_recently_used = True',
        'faults: 6',
      ),
    ),
  ],
  480: [
    between(
      'More room, more faults',
      `It sounds impossible, but with FIFO it happens. The same requests cause more faults with four frames than with three. Try it yourself.`,
      python(
        `
requests = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
frames = 3  # try 4

def faults_with(room):
    memory, faults = [], 0
    for page in requests:
        if page not in memory:
            faults += 1
            if len(memory) == room:
                memory.pop(0)  # first in, first out
            memory.append(page)
    return faults

chart({n: faults_with(n) for n in range(1, 6)},
      "Faults for 1 to 5 frames")
print(frames, "frames:", faults_with(frames), "faults")`,
        'Add a frame, so `4`. The chart shows where the odd step is.',
        'frames = 3  ~> frames = 4  ',
        '4 frames: 10 faults',
      ),
    ),
  ],
  481: [
    between(
      'Enough space, but in pieces',
      `Dots are free, letters are taken. There are plenty of free seats, but a group wants to sit together. The program looks for one hole that's large enough.`,
      python(
        `
seats = "AA..BB...CC.DD.."
group = 4  # try 3

sizes = [0]
for seat in seats:
    if seat == ".":
        sizes[-1] += 1    # the hole goes on
    elif sizes[-1] > 0:
        sizes.append(0)   # a new hole may start

print("free seats:", sum(sizes), "in holes of", sizes)
if max(sizes) >= group:
    seat = seats.find("." * group)
    print("the group of", group, "gets seat", seat)
else:
    print("no hole for", group, "people")`,
        'Try a group of `3`.',
        'group = 4  ~> group = 3  ',
        'the group of 3 gets seat 6',
      ),
    ),
  ],
  482: [
    between(
      'Which hole should it take?',
      `First fit takes the first hole that works. Best fit takes the tightest one. The program places the same requests with both rules, one after the other.`,
      python(
        `
holes = [10, 4, 7]
requests = [4, 7, 9]
best_fit = False  # try True

for size in requests:
    fits = [i for i in range(len(holes)) if holes[i] >= size]
    if not fits:
        print("no room for", size, "| holes:", holes)
        break
    if best_fit:
        i = min(fits, key=lambda i: holes[i])
    else:
        i = fits[0]
    holes[i] -= size
    print("placed", size, "| holes:", holes)
else:
    print("everything fits")`,
        'Turn on `best_fit`. Can you find requests for which first fit does better?',
        'best_fit = False  # try True ~> best_fit = True',
        'everything fits',
      ),
    ),
  ],
  484: [
    between(
      'Find your buddy with one bit',
      `A block of size 8 at address 24 has exactly one buddy. Flip a single bit of the address and you know where it is. No list, no searching.`,
      c(
        `
#include <stdio.h>

int main() {
  int address = 24;
  int size = 8; // try 4

  int buddy = address ^ size; // flips one bit
  printf("block: %d to %d\\n", address, address + size - 1);
  printf("buddy: %d to %d\\n", buddy, buddy + size - 1);

  int start = address & ~size;
  printf("together: %d to %d\\n", start, start + 2 * size - 1);
  return 0;
}`,
        'Use blocks of `4`. The buddy is now on the other side.',
        'size = 8; // try 4 ~> size = 4;',
        'buddy: 28 to 31',
      ),
    ),
  ],
  485: [
    between(
      'Pay for the whole box',
      `A file takes up whole blocks, even if it needs only a few bytes of the last one. For one large file, nobody notices. For thousands of tiny ones, it adds up.`,
      python(
        `
file_bytes = 100  # try 1000000
block = 4096

blocks = (file_bytes + block - 1) // block  # round up
used = blocks * block
wasted = used - file_bytes

print("blocks:", blocks)
print("takes up", used, "bytes")
print("wasted:", round(100 * wasted / used, 1), "%")`,
        'Try a larger file with `1000000` bytes.',
        'file_bytes = 100  ~> file_bytes = 1000000  ',
        'wasted: 0.4 %',
      ),
    ),
  ],
  488: [
    before(
      'Borrow memory and give it back',
      `\`malloc\` asks for memory on the heap, and \`free\` returns it. This program counts what's still out. In a server that runs for months, a forgotten \`free\` becomes a real problem.`,
      c(
        `
#include <stdio.h>
#include <stdlib.h>

int main() {
  int still_out = 0;

  for (int visitor = 1; visitor <= 3; visitor++) {
    char *notes = malloc(1000);
    still_out += 1000;
    sprintf(notes, "visitor %d", visitor);
    printf("%s\\n", notes);
    // free(notes); still_out -= 1000;
  }

  printf("still out: %d bytes\\n", still_out);
  return 0;
}`,
        'Remove the `//`, so that every visitor’s notes are returned.',
        '// free(notes); ~> free(notes);',
        'still out: 0 bytes',
      ),
    ),
  ],
  489: [
    between(
      'Three doors that are always open',
      `Every program starts with input, output and errors. Results and complaints use different doors, so you can send them to different places.`,
      shell(
        `
# 2> sends the errors into a file
ls notes.txt missing.txt 2> errors.txt

echo "--- the file:"
cat errors.txt
# try &> to send both into the file`,
        'Send results and errors into the file with `&>`.',
        'missing.txt 2> errors.txt ~> missing.txt &> errors.txt',
        '/--- the file:\\n[^]*notes\\.txt$/',
        `notes.txt=buy milk`,
      ),
    ),
  ],
  491: [
    between(
      'Put small tools in a row',
      `Each tool does one thing. The \`|\` sends the output of one into the next. Together they answer a question that none of them could answer alone.`,
      shell(
        `
# Who visited most often?
cut -d ' ' -f 1 visits.txt |
  sort |
  uniq -c |
  sort -rn |
  head -n 1  # try 3`,
        'Show the top `3`. To understand a pipeline, take away the last tools one by one.',
        'head -n 1  # try 3 ~> head -n 3',
        '1 cy',
        `visits.txt=ann 9:00\\nbo 9:10\\nann 9:30\\ncy 9:45\\nbo 10:00\\nann 10:20`,
      ),
    ),
  ],
  492: [
    between(
      'Fill a pipe until it’s full',
      `The writer is twice as fast as the reader. The pipe fills up, and from then on the writer has to wait. In the end, both run at the reader's speed.`,
      python(
        `
writer = 4   # per second
reader = 2   # per second, try 4
room = 10

in_pipe = waited = 0
level = []
for second in range(12):
    fits = min(writer, room - in_pipe)
    if fits < writer:
        waited += 1
    in_pipe += fits
    in_pipe -= min(reader, in_pipe)
    level.append(in_pipe)

chart(level, "Fill level of the pipe")
print("the writer had to wait", waited, "times")`,
        'Make the reader as fast as the writer: `4`.',
        'reader = 2   # per second, try 4 ~> reader = 4',
        'had to wait 0 times',
      ),
    ),
  ],
  502: [
    between(
      'Fill one while the other drains',
      `With one bucket, you fill it and then carry it. With two, one gets filled while you carry the other. The slower of the two jobs sets the pace.`,
      python(
        `
fill = 3    # minutes
carry = 3   # minutes, try 9
rounds = 10

one_bucket = rounds * (fill + carry)
two_buckets = fill + (rounds - 1) * max(fill, carry) + carry

chart({"one bucket": one_bucket, "two buckets": two_buckets},
      "Minutes for " + str(rounds) + " rounds")
print("faster by", round(one_bucket / two_buckets, 2), "times")`,
        'Carrying takes `9` minutes now. How much do two buckets help?',
        'carry = 3   ~> carry = 9   ',
        'faster by 1.29 times',
      ),
    ),
  ],
  503: [
    between(
      'Truck against cable, in numbers',
      `Sending data takes a fixed delay plus the time for the bytes. For small things, the delay decides. For huge things, only the width of the road matters.`,
      python(
        `
size_gb = 1  # try 100000

def seconds(delay, gb_per_second):
    return delay + size_gb / gb_per_second

internet = seconds(0.05, 0.1)
truck = seconds(8 * 3600, 1000)   # a day at work, full of disks

print("internet:", round(internet / 3600, 2), "hours")
print("truck:   ", round(truck / 3600, 2), "hours")
print("take the", "truck" if truck < internet else "internet")`,
        'Send `100000` GB, a large archive.',
        'size_gb = 1  ~> size_gb = 100000  ',
        'take the truck',
      ),
    ),
  ],
  506: [
    first(
      'Let the arm serve its requests in a smarter order, so that it travels less than 300 tracks.',
      'The arm of a disk has to move to each requested track. In the order of arrival, it crosses the disk again and again. It could also always go to the nearest one.',
      python(
        `
requests = [98, 183, 37, 122, 14, 124, 65, 67]
arm = 53
nearest_first = False  # try True

path = [arm]
travelled = 0
while requests:
    if nearest_first:
        track = min(requests, key=lambda t: abs(t - arm))
    else:
        track = requests[0]
    requests.remove(track)
    travelled += abs(track - arm)
    arm = track
    path.append(arm)

chart(path, "Position of the arm")
print("travelled:", travelled, "tracks")`,
        'Turn on `nearest_first`.',
        'nearest_first = False  # try True ~> nearest_first = True',
        'travelled: 236 tracks',
      ),
      'The arm now finishes one area before it crosses the disk. The distance drops from 640 to 236 tracks.',
      'The order alone can save more than half of the trip. The catch is that a request at the far edge may wait for a long time.',
    ),
  ],
  512: [
    between(
      'Bring a dead disk back',
      `The parity disk holds the XOR of all the others. If one of them dies, XOR the rest, and the lost byte is back. It works for any of them.`,
      c(
        `
#include <stdio.h>

int main() {
  int disk[3] = {'B', 'i', 't'};
  int parity = disk[0] ^ disk[1] ^ disk[2];
  int broken = 1; // try 0 and 2

  int rescued = parity;
  for (int d = 0; d < 3; d++) {
    if (d != broken) rescued ^= disk[d];
  }

  printf("parity: %d\\n", parity);
  printf("disk %d held '%c'\\n", broken, rescued);
  return 0;
}`,
        'Break disk `2` instead.',
        'broken = 1; // try 0 and 2 ~> broken = 2;',
        "disk 2 held 't'",
      ),
    ),
  ],
  513: [
    between(
      'The file doesn’t know its name',
      `The number behind a file is its inode. Rename the file and look at that number again. The name is only an entry in the folder.`,
      shell(
        `
stat -c 'inode %i: %n' draft.txt
mv draft.txt final.txt
stat -c 'inode %i: %n' final.txt

# cp final.txt copy.txt
# stat -c 'inode %i: %n' copy.txt`,
        'Make a copy as well: remove both `#`. Does it share the number?',
        '# cp ~> cp\n# stat ~> stat',
        'copy.txt',
        `draft.txt=Dear Ann`,
      ),
    ),
  ],
  514: [
    between(
      'Follow a path, step by step',
      `A path that starts with \`/\` begins at the top. Every other path begins where you stand. The same short path can lead to different files.`,
      shell(
        `
cd home
cat note.txt

cd ../work  # .. means one folder up
cat note.txt

# Where are we?
pwd  # try cat ../home/note.txt`,
        'You’re in `work`. Read the note from home without going there.',
        'pwd  # try cat ../home/note.txt ~> cat ../home/note.txt',
        '/buy milk[^]*buy milk/',
        `home/note.txt=buy milk
work/note.txt=call the client`,
      ),
    ),
  ],
  515: [
    between(
      'A second name or a note with directions?',
      `A hard link is a second name for the same file. A symbolic link is a note that says where to look. Delete the original and see which one survives.`,
      shell(
        `
ln song.txt second-name.txt
ln -s song.txt note.txt
echo "names: $(stat -c %h song.txt)"

rm song.txt

cat second-name.txt
cat note.txt  # try readlink note.txt`,
        'The note points to nothing now. Look at what’s written on it with `readlink`.',
        'cat note.txt  # try readlink note.txt ~> readlink note.txt',
        '/\\nsong.txt$/',
        `song.txt=la la la`,
      ),
    ),
  ],
  517: [
    between(
      'How large can a file get?',
      `The inode has room for only a few addresses. The last ones point to blocks full of addresses, and those can point to more. Each level multiplies the reach.`,
      python(
        `
block = 4096
address = 4  # bytes for one address, try 8
direct = 12

per_block = block // address
blocks = {
    "direct": direct,
    "single indirect": per_block,
    "double indirect": per_block ** 2,
    "triple indirect": per_block ** 3,
}
for name, count in blocks.items():
    print(name, "→", round(count * block / 1024 ** 2, 2), "MB")

total = sum(blocks.values()) * block / 1024 ** 4
print("largest file: about", round(total, 1), "TB")`,
        'Use addresses of `8` bytes. The entries double in size, but how much reach is lost?',
        'address = 4  # bytes for one address, try 8 ~> address = 8',
        'largest file: about 0.5 TB',
      ),
    ),
  ],
  525: [
    between(
      'Read the diary after a crash',
      `Only entries with a commit mark count. The program replays those and ignores the rest, because nobody was ever promised that they were done.`,
      python(
        `
diary = [
    ("write", "balance", 80),
    ("write", "history", "paid 20"),
    ("commit",),  # try deleting this line
]
disk = {"balance": 100, "history": "empty"}

pending = {}
for entry in diary:
    if entry[0] == "write":
        pending[entry[1]] = entry[2]
    if entry[0] == "commit":
        disk.update(pending)  # now it counts
        pending = {}

print("on the disk:", disk)
print("ignored:", pending)`,
        'The power failed before the commit. Delete that line. Is the money still consistent?',
        '    ("commit",),  # try deleting this line\\n ~>',
        "'balance': 100, 'history': 'empty'",
      ),
    ),
  ],
  526: [
    between(
      'Can you play it twice?',
      `The computer might crash again while it repairs itself. So the diary has to be safe to repeat. "Add 10" isn't, but "set it to 60" is.`,
      python(
        `
diary = [("add", 10)]  # try ("set", 60)

def replay(balance):
    for action, amount in diary:
        if action == "add":
            balance = balance + amount
        if action == "set":
            balance = amount
    return balance

once = replay(50)
twice = replay(once)
print("once: ", once)
print("twice:", twice)
print("safe to repeat" if once == twice else "free money!")`,
        'Write down the result instead of the change: `("set", 60)`.',
        '("add", 10)]  # try ("set", 60) ~> ("set", 60)]',
        'safe to repeat',
      ),
    ),
  ],
  527: [
    between(
      'Swap a file in one step',
      `Overwriting a file starts by emptying it. A crash at that moment leaves you with nothing. Write a new file first, then rename it over the old one.`,
      shell(
        `
save_safely=no  # try yes

if [ $save_safely = yes ]; then
  echo "new settings" > settings.tmp
  # CRASH here would be harmless
  mv settings.tmp settings.txt
else
  : > settings.txt  # the old text is gone
  # CRASH here, before the new text arrives
fi

echo "after the crash: '$(cat settings.txt)'"`,
        'Save safely with `yes`.',
        'save_safely=no  # try yes ~> save_safely=yes',
        "after the crash: 'new settings'",
        `settings.txt=old settings`,
      ),
    ),
  ],
  529: [
    first(
      'Change the permissions so that the group may read the file, but others can’t.',
      'Nine letters say who may do what: three for the owner, three for the group and three for everyone else. As a number, r counts 4, w counts 2 and x counts 1.',
      shell(
        `
chmod 600 diary.txt  # try 640

# owner, group, others
stat -c '%a = %A' diary.txt

# The same with letters: chmod g+r diary.txt`,
        'The middle digit is for the group. Reading counts 4.',
        'chmod 600 diary.txt  # try 640 ~> chmod 640 diary.txt',
        '640 = -rw-r-----',
        `diary.txt=Dear diary`,
      ),
      'The middle digit went from 0 to 4, so the group’s part changed from --- to r--.',
      'Three digits, one for each kind of person. Every digit is the sum of what they may do.',
    ),
  ],
  533: [
    between(
      'Use up the budget',
      `A container may use 50 ms of processor time per 100 ms. Several threads burn that budget at the same time. Then everything stands still until the next period.`,
      python(
        `
budget = 50    # ms of core time per period
period = 100   # ms
threads = 4    # try 1

runs_for = min(period, budget / threads)
pause = period - runs_for

chart({"running": runs_for, "paused": pause},
      "Milliseconds in every period of 100")
print("all threads run for", runs_for, "ms")
print("then nothing happens for", pause, "ms")`,
        'Use a single thread. The budget is the same, but how long is the pause?',
        'threads = 4    # try 1 ~> threads = 1',
        'nothing happens for 50.0 ms',
      ),
    ),
  ],
  543: [
    between(
      'Where did the time go?',
      `The program follows one request through four layers and shows the largest part. Speed up the wrong one, and you'll hardly notice.`,
      python(
        `
ms = {
    "app": 3,
    "file system": 2,
    "waiting in line": 40,  # try 5
    "disk": 8,
}
chart(ms, "Milliseconds in each layer")

total = sum(ms.values())
largest = max(ms, key=ms.get)
print("total:", total, "ms")
print("look at", largest, "first")`,
        'A second disk shortens the line to `5` ms. Where should you look next?',
        '"waiting in line": 40,  # try 5 ~> "waiting in line": 5,',
        'look at disk first',
      ),
    ),
  ],
}
