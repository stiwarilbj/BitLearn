import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, c } from '../../run/model.ts'

export default {
  673: [
    hands(
      'Two notebooks, one number',
      'Each core has its own copy of x. If one of them writes something new, the other one doesn’t notice, unless somebody tells it.',
      python(
        `tell = False  # try True
memory = {"x": 0}
copy_a, copy_b = {"x": 0}, {"x": 0}

copy_a["x"] = 1  # A writes
memory["x"] = 1
if tell:
    copy_b.clear()  # "cross out your copy!"

# B looks in its own copy first.
seen = copy_b.get("x", memory["x"])
print("A wrote: 1")
print("B reads:", seen)`,
        'Tell the other one: set `tell` to `True`.',
        'tell = False ~> tell = True',
        'B reads: 1',
      ),
    ),
    hands(
      'B still has the old zero',
      'Three things could happen before A writes. Only one of them solves the problem.',
      lab('Keep B from reading the old value.'),
    ),
  ],
  674: [
    hands(
      'M, S and I',
      'Next to each line, there’s a letter: M means only I have it and I changed it, S means several have it, I means my copy is worthless.',
      python(
        `steps = ["1 writes", "2 reads"]  # add "2 writes"
state = {"1": "I", "2": "I"}

for step in steps:
    me, action = step.split()
    other = "2" if me == "1" else "1"
    if action == "writes":
        state[me], state[other] = "M", "I"  # all others lose theirs
    elif state[me] == "I":
        state[me] = "S"
        if state[other] == "M":
            state[other] = "S"  # shared from now on
    print(step, "-> core 1:", state["1"], "core 2:", state["2"])`,
        'Let core 2 write at the end: add `"2 writes"`.',
        'steps = ["1 writes", "2 reads"] ~> steps = ["1 writes", "2 reads", "2 writes"]',
        'core 1: I core 2: M',
      ),
    ),
    hands(
      'What may I do right now?',
      'The letter decides what a core may do without asking anyone. The program asks for all three.',
      js(
        `const wish = 'read' // try 'write'
const allowed = {
  M: ['read', 'write'], // it's all mine
  S: ['read'], // others have it, too
  I: [], // my copy doesn't count
}

for (const [letter, rights] of Object.entries(allowed)) {
  const ok = rights.includes(wish)
  console.log(letter, ok ? 'may ' + wish + ' right away' : 'has to ask')
}`,
        "Find out about writing: use `'write'`.",
        "const wish = 'read' ~> const wish = 'write'",
        'S has to ask',
      ),
    ),
  ],
  675: [
    hands(
      'May I have it for myself?',
      'Before a core writes to a shared line, it asks the others to cross out their copies. It only starts once all of them have answered.',
      python(
        `copies = ["B", "C", "D"]  # who else has it, try ["B"]

messages = 0
for core in copies:
    messages += 1
    print("A to", core + ": cross it out")
for core in copies:
    messages += 1  # and an answer from each of them
    print(core, "to A: done")

# Now nobody can read an old value anymore.
print("A writes")
print("messages:", messages)`,
        'Let only `B` have a copy.',
        'copies = ["B", "C", "D"] ~> copies = ["B"]',
        'messages: 2',
      ),
    ),
    hands(
      'When may A write?',
      'Go through the messages one at a time. The permission only comes at the very end.',
      lab('Stop at the first step at which A may write.'),
    ),
  ],
  676: [
    hands(
      'Who has the newest one?',
      'A has changed x, but memory doesn’t know yet. If B asks now, the answer has to come from A.',
      python(
        `ask_a = True  # try False
memory = 3
a = {"state": "M", "value": 9}

if ask_a and a["state"] == "M":
    answer = a["value"]
    memory = answer  # and memory learns about it, too
    a["state"] = "S"
else:
    answer = memory  # it doesn't know that it's out of date

print("B gets:", answer)
print("memory:", memory, " A is now:", a["state"])`,
        'Ask only the memory: set `ask_a` to `False`.',
        'ask_a = True ~> ask_a = False',
        'B gets: 3',
      ),
    ),
    hands(
      'Everyone has the same',
      'A has 9, and memory still says 3. After B has read, all three should agree.',
      lab('Get the latest value to both cores and to memory.'),
    ),
  ],
  677: [
    hands(
      'Don’t throw it away yet',
      'A line has to leave the cache. If it was changed, it’s the only copy of the new value. So it has to be written back first.',
      python(
        `write_back = True  # try False
memory = {"x": 3}
cache = {"x": (9, "changed")}

value, note = cache.pop("x")
if note == "changed" and write_back:
    memory["x"] = value  # the last chance to save it

print("cache:", cache or "empty")
print("memory:", memory["x"])
print("fine" if memory["x"] == 9 else "the 9 is lost forever")`,
        'Just throw it away: set `write_back` to `False`.',
        'write_back = True ~> write_back = False',
        'memory: 3',
      ),
    ),
    hands(
      'Only the changed ones cost something',
      'Six lines leave the cache. Those that were never changed can simply go.',
      lab('Cause exactly 192 bytes of traffic to memory.'),
    ),
  ],
  678: [
    hands(
      'Too close together',
      'Each core only adds to its own counter. But a cache moves whole lines of 64 bytes, and both counters are in the same one. So every write takes the line away from the other core.',
      c(
        `#include <stdio.h>

int main() {
  int distance = 4; // bytes between the counters, try 64

  int line_1 = 0 / 64;        // line of the first counter
  int line_2 = distance / 64; // line of the second one
  int owner[2] = {-1, -1};
  int moves = 0;

  for (int i = 0; i < 1000; i++) {
    int core = i % 2; // they take turns
    int line = core == 0 ? line_1 : line_2;
    if (owner[line] != core) moves++;
    owner[line] = core;
  }
  printf("the line moved %d times\\n", moves);
  return 0;
}`,
        'Put `64` bytes between them.',
        'distance = 4; // bytes between the counters, try 64 ~> distance = 64;',
        'the line moved 2 times',
      ),
    ),
    hands(
      'Far enough apart',
      'Two counters, and each belongs to another core. They only leave each other alone if they’re in different lines.',
      lab('Find the smallest distance that puts them in two lines.'),
    ),
  ],
  679: [
    hands(
      'A list of who has it',
      'With many cores, you can’t ask everybody each time. So there’s a list that says for each line who has a copy.',
      python(
        `use_list = True  # try False
cores = 64
has_copy = {1, 3}  # core 0 wants to write

if use_list:
    ask = has_copy - {0}
else:
    ask = set(range(1, cores))  # everyone, to be on the safe side

row = ["orange" if n in ask else "." for n in range(cores)]
grid([row[i:i + 16] for i in range(0, 64, 16)],
     "Orange gets a message")
print("messages:", len(ask))`,
        'Go without the list: set `use_list` to `False`.',
        'use_list = True ~> use_list = False',
        'messages: 63',
      ),
    ),
    hands(
      'One bit for each core',
      'The list is a simple number. If bit 3 is on, core 3 has a copy. That’s how 64 cores fit into eight bytes.',
      js(
        `let list = 0b001010 // try 0b101010
const writer = 0

const ask = []
for (let core = 0; core < 8; core++) {
  // Is the bit of this core on?
  if ((list >> core) & 1 && core !== writer) ask.push(core)
}
console.log('ask:', ask.join(', '))

list = 1 << writer // from now on, only the writer has it
console.log('new list:', list.toString(2).padStart(8, '0'))`,
        'Give core 5 a copy, too: `0b101010`.',
        'let list = 0b001010 ~> let list = 0b101010',
        'ask: 1, 3, 5',
      ),
    ),
  ],
  680: [
    hands(
      'A line on its journey',
      'A writes, B reads, B writes. Follow who has the line, and how often it has to move.',
      python(
        `writers = ["A"] * 5 + ["B"] * 5  # try ["A", "B"] * 5

owner, moved = None, 0
for core in writers:
    if core != owner:
        moved += 1  # the whole line changes sides
        owner = core

print(" ".join(writers))
print("moved:", moved, "times")
# Each move takes about as long as a hundred additions.
print("ticks:", moved * 100 + len(writers))`,
        'Let A and B take turns: `["A", "B"] * 5`.',
        'writers = ["A"] * 5 + ["B"] * 5 ~> writers = ["A", "B"] * 5',
        'moved: 10',
      ),
    ),
    hands(
      'Three steps, two letters',
      'The program goes through the steps and shows the letters after each one. In between, the memory learns the new value.',
      js(
        `// Try it without the read.
const steps = ['A writes', 'B reads', 'B writes']
let state = { A: 'I', B: 'I' }
let value = 0
let memory = 0

for (const step of steps) {
  const [me, what] = step.split(' ')
  const other = me === 'A' ? 'B' : 'A'
  // Whoever has the changed line has to hand it over first.
  if (state[other] === 'M') memory = value
  if (what === 'writes') {
    state = { [me]: 'M', [other]: 'I' }
    value++
  } else state = { [me]: 'S', [other]: 'S' }
  console.log(step, '-> A:', state.A, 'B:', state.B, 'memory:', memory)
}`,
        "Skip the read: take out `'B reads'`.",
        "['A writes', 'B reads', 'B writes'] ~> ['A writes', 'B writes']",
        '/memory: 0\\nB writes/',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
