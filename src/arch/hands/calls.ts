import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, c } from '../../run/model.ts'

export default {
  601: [
    hands(
      'Leave a note before you go',
      'Before you jump into a function, you write down where to go on afterward. Without that note, nobody finds the way back.',
      python(
        `at = 80  # address of the call, try 120
size = 4
function = 200

return_to = at + size  # the instruction after the call
at = function
print("jump to", at, "and note down", return_to)

# ... here the function does its work ...

at = return_to
print("back at", at)`,
        'Call it from another place: `at = 120`.',
        'at = 80 ~> at = 120',
        'back at 124',
      ),
    ),
    hands(
      'Which call was it?',
      'A return leads to the instruction right after the call. So look for the call that comes just before.',
      lab('Choose the call that comes back at 96.'),
    ),
  ],
  602: [
    hands(
      'It grows downward',
      'The stack starts at a high address. Whatever you put on it lies below the last thing, so the address gets smaller.',
      python(
        `values = [3, 5]  # add 7
pointer, memory = 128, {}

for value in values:
    pointer -= 8  # make room first
    memory[pointer] = value
    print("push", value, "at", pointer)
print("pointer:", pointer)

while pointer < 128:
    # The last one in is the first one out.
    print("pop", memory[pointer])
    pointer += 8`,
        'Put on another one: add `7`.',
        'values = [3, 5] ~> values = [3, 5, 7]',
        'pointer: 104',
      ),
    ),
    hands(
      'Down to 96',
      'Each push takes eight bytes. The pointer starts at 128 and moves down.',
      lab('Push until the pointer is at 96.'),
    ),
  ],
  603: [
    hands(
      'A desk for every call',
      'Each call gets its own piece of the stack, with its own variables. If a function calls itself, there are several desks at the same time.',
      python(
        `start = 3  # try 5

def show(n):
    print("  " * (start - n) + "desk for", n)
    if n > 1:
        show(n - 1)
    # Every n is still there, each on its own desk.
    print("  " * (start - n) + "clear away", n)

show(start)
print("desks:", start, "at the same time")`,
        'Start at `5`.',
        'start = 3 ~> start = 5',
        'desks: 5',
      ),
    ),
    hands(
      'Three calls deep',
      'Every call moves the piece further down. The variable always lies at the same spot inside its piece.',
      lab('Get to the variable at byte 116.'),
    ),
  ],
  604: [
    hands(
      'May I borrow this?',
      'There are only a few registers, and everyone uses the same ones. So there’s an agreement about which of them a function may overwrite.',
      python(
        `my_place = "t0"  # try "s0"
registers = {"t0": 0, "s0": 0}

def function():
    registers["t0"] = 99  # t: anyone may overwrite it
    saved = registers["s0"]  # s: put it back when you're done
    registers["s0"] = 77
    registers["s0"] = saved

registers[my_place] = 42
function()
# Did my value survive?
print("after the call:", registers[my_place])`,
        'Keep it in a safe one: use `"s0"`.',
        'my_place = "t0" ~> my_place = "s0"',
        'after the call: 42',
      ),
    ),
    hands(
      'Save only what you need later',
      'Before a call, you put some values on the stack. Those you don’t need anymore can be overwritten, and saving them would be a waste.',
      js(
        `const inTemporary = ['a', 'b', 'c'] // may be overwritten
const neededLater = ['a'] // try ['a', 'b']

const save = inTemporary.filter((name) => neededLater.includes(name))
const skip = inTemporary.filter((name) => !neededLater.includes(name))

console.log('saved:', save.join(', '))
console.log('not saved:', skip.join(', ') || 'nothing')
// One trip to memory before the call and one after it
console.log('trips to memory:', save.length * 2)`,
        'Use `b` later as well.',
        "const neededLater = ['a'] ~> const neededLater = ['a', 'b']",
        'saved: a, b',
      ),
    ),
  ],
  605: [
    hands(
      'Close the gaps',
      'An int wants an address that’s divisible by 4. If a single byte comes right before it, the compiler leaves three bytes empty. The order of the fields decides how many holes there are.',
      c(
        `#include <stdio.h>

struct pet {
  char size;   // 1 byte
  int id;      // 4 bytes
  char color;  // 1 byte, try it above the int
};

int main() {
  printf("useful: 6 bytes\\n");
  printf("one pet takes %ld bytes\\n", sizeof(struct pet));
  printf("a million pets: %ld MB\\n",
         sizeof(struct pet) * 1000000 / 1000000);
  return 0;
}`,
        'Move `color` up, so that both small fields are next to each other.',
        'int id;      // 4 bytes\\n  char color;  // 1 byte, try it above the int ~>   char color;\\n  int id;',
        'one pet takes 8 bytes',
      ),
    ),
    hands(
      'Across the border',
      'Memory is read in blocks of four bytes. If a value starts in the wrong place, it lies in two of them.',
      lab('Find the first start at which the value touches both blocks.'),
    ),
  ],
  606: [
    hands(
      'A single door inside',
      'A program can’t just jump into the kernel. It rings, and where it comes in was decided by the kernel long ago.',
      python(
        `trap = True  # ring the bell, try False
door = 0x8000  # written down by the kernel at the start
wish = 0x9124  # where the program would like to go

if trap:
    # The number of the wish goes along, and gets checked inside.
    print("mode: kernel, start at", hex(door))
    print("the kernel looks: is this allowed?")
else:
    # Right after the check would be a nice place to come in ...
    print("jump to", hex(wish), "- stopped by the hardware")`,
        'Try to pick the door yourself: `trap = False`.',
        'trap = True ~> trap = False',
        'stopped',
      ),
    ),
    hands(
      'Follow the wish',
      'The program rings, the processor switches, the kernel checks, works and goes back.',
      lab('Stop at the step where the wish is checked.'),
    ),
  ],
  607: [
    hands(
      'Once more, or go on?',
      'After an interruption, the program goes on somewhere. If the instruction failed, it runs again. If it was done, the next one follows.',
      python(
        `event = "page missing"  # try "system call"
at, size = 100, 4

if event == "page missing":
    # It couldn't do its work, so it gets a second try.
    go_on = at
elif event == "system call":
    go_on = at + size  # otherwise it would ask again and again
else:
    go_on = None

print(event + ":", "the end" if go_on is None
      else "go on at " + str(go_on))`,
        'Let it be a finished system call: `"system call"`.',
        'event = "page missing" ~> event = "system call"',
        'go on at 104',
      ),
    ),
    hands(
      'Not too early, not too late',
      'The load at 100 didn’t work, because its page was missing. Now the page is here.',
      lab('Choose the address at which nothing is skipped and nothing runs twice.'),
    ),
  ],
  608: [
    hands(
      'One note isn’t enough',
      'Main calls A, and A calls B. If there’s only one place for the return address, the second call overwrites the first one.',
      python(
        `save = False  # try True
stack = []

link = "main"  # main calls A
if save:
    stack.append(link)
link = "A"  # A calls B, and the old note is gone

print("B is done, back in", link)
if save:
    link = stack.pop()
# A is done as well. Where does its note lead?
print("A is done, back in", link)
if link == "A":
    print("... and again, and again: it runs in a circle")`,
        'Save it on the stack: set `save` to `True`.',
        'save = False ~> save = True',
        'back in main',
      ),
    ),
    hands(
      'In and out',
      'Two nested calls, step by step. What’s saved last is needed first.',
      js(
        `const calls = ['A', 'B'] // add 'C'
const stack = []
let here = 'main'
let deepest = ''

for (const next of calls) {
  stack.push(here) // where we'll go on later
  if (stack.join(' ').length > deepest.length) deepest = stack.join(' ')
  here = next
  console.log('call', next, '| stack:', stack.join(' '))
}
while (stack.length) {
  here = stack.pop()
  console.log('back in', here, '| stack:', stack.join(' ') || 'empty')
}
console.log('deepest:', deepest)`,
        "Go one deeper: add `'C'`.",
        "const calls = ['A', 'B'] ~> const calls = ['A', 'B', 'C']",
        'deepest: main A B',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
