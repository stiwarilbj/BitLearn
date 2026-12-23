import { python, c } from '../../run/model.ts'
import {
  code,
  compare,
  dial,
  labels,
  lanes,
  lengths,
  lesson,
  page,
  runs,
  sim,
  stack,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const calls = [
  lesson(
    [
      page(
        'A finger between the pages',
        `You’re reading a thriller, and there’s a footnote on page 57. You leaf to the back, but you keep one finger between the pages. Otherwise, you’d never find your place again.

A processor that calls a function does the same. It jumps to another place, but first it notes where it should go on afterward. That’s the [[return address]].`,
        lanes('Your program|Function', '0>1 Call from 500|1 Does its work|1>0 Back to 504'),
      ),
      page(
        'Why not a normal jump?',
        `A function like *print* is called from hundreds of places. If it ended with a fixed jump, it could go back to only one of them.

So the way back has to be handed over with each call. A function doesn’t know who’s calling. It only gets a note.`,
        python(
          `note = False  # try True
callers = [84, 124]  # two places that call the same function

here = callers[1]
# A normal jump always goes to the same address.
print("back to", here if note else callers[0], "expected", here)`,
          'Write it down: set `note` to `True`.',
          'note = False ~> note = True',
          'back to 124',
        ),
      ),
    ],
    [
      page(
        'Three moments',
        `Let's watch the machine while a function is being called. *CALL* does two things: it writes down which line comes next, and then it jumps. The note goes to the last cell of the memory.

*RET* reads the note and jumps back. If you call the function from three places, there's a different line number on the note each time. So the same function finds its way home from anywhere.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 3
CALL double
HALT
double:
ADD R1, R1, R1
RET`,
          },
          'Call the function from two more lines, so that R1 ends at 24.',
          'r1=24 halted=1',
        ),
      ),
      page(
        'Notes can be forged',
        `What if someone changes the note while the function is running? Then the return leads somewhere else entirely.

This is one of the oldest tricks of attackers. They send a text that’s too long for its place, so that it overwrites the return address behind it. Today, processors keep a second, protected copy and compare the two.`,
        strip('t|e|x|t|!|504', [5], '||||too long|return'),
      ),
    ],
    [],
    [
      '',
      'The return leads to the instruction *after* the call. So where does the call itself have to be if it goes on at 96?',
    ],
    [
      'What’s noted is where the call would have gone on, not where it was.',
      'How far away the function is doesn’t matter. The way back depends only on the call.',
    ],
  ),
  lesson(
    [
      page(
        'A pile of plates',
        `In the kitchen, there’s a pile of plates. You put a new one on top, and you take one from the top as well. The one at the bottom has been there the longest and comes off last.

A [[stack]] in memory works in the same way. One register always knows where the top is: the [[stack pointer]].`,
        stack('Third: comes off first|Second|First: comes off last', 0),
      ),
      page(
        'Upside down',
        `Now for the odd part: on most machines, the pile grows *downward*, toward smaller addresses. As if you were hanging plates from the ceiling.

The reason is historical. The program’s other data grows upward, and both could use the same free space in the middle.`,
        dial(
          'Values on it',
          [0, 5, 1],
          (n) =>
            'With {} on it, 4 bytes each, the pointer is at 200 − ' +
            4 * n +
            ' = **' +
            (200 - 4 * n) +
            '**.',
          (n) =>
            strip(
              Array.from({ length: 6 }, (_, i) => (i >= 6 - n ? 'data' : '-')).join('|'),
              n ? [6 - n] : [],
              '176|180|184|188|192|196',
            ),
        ),
      ),
    ],
    [
      page(
        'Push and pop',
        `There are only two operations. *PUSH* puts something on it, and *POP* takes the top one off. Step through the program and watch the blue cells: the pile grows from the back of the memory toward the front.

It's always the last one that goes first, so no one has to search. That's why it's so quick. It also means you have to take things off in the opposite order. If you don't, they end up in the wrong place, and here that's exactly what we want.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 7
MOV R2, 9
PUSH R1
PUSH R2
POP R2
POP R1`,
          },
          'Use the stack to swap the two numbers. R1 should end at 9, and R2 at 7.',
          'r1=9 r2=7 halted=1',
        ),
      ),
      page(
        'What happens to the old plate?',
        `After the pop, the 9 is still in memory. Nobody has erased it. It’s just that nobody considers it part of the pile any more, and the next push will write over it.

This saves time, but there’s a catch: secrets like passwords can lie around there for a while. So careful programs overwrite them before they let go.`,
        strip('-|-|9|7', [3], '184|188|192|196'),
      ),
    ],
    [],
    [
      'A stack grows downward in memory on most machines, so each push makes the address smaller. Three pushes, 8 bytes each: how far down is that?',
      'It starts at 128 and should be at 96. How far is that, and how many steps of 8 bytes does it take?',
    ],
    [
      'Each push moves the pointer down, by exactly the size of what’s put there.',
      'The pointer is the only thing that moves. Nothing is copied or cleared.',
    ],
  ),
  lesson(
    [
      page(
        'A desk for each call',
        `In a library, every visitor gets a desk of their own. They all use *the same numbering*: drawer 1 on the left, drawer 2 on the right. Still, nobody finds someone else’s papers.

Each call of a function gets such a desk on the stack: the [[stack frame]]. It holds the variables, the return address, and whatever has to be saved.`,
        labels(
          'stack',
          'Return address=Where it goes on after this call.|Saved registers=What has to be restored later.|Local variables=The ones that belong to this call only.',
        ),
      ),
      page(
        'A function that calls itself',
        `*fact* multiplies a number by everything below it. It does that by calling itself with a number that's one smaller. Before each call, it puts its own number on the stack.

The same lines run over and over, but each time with a different number. Without a place for each call, this would be impossible. Try it with 9 as well: the 16 cells aren't enough, and the program breaks off.`,
        sim(
          'cpu',
          {
            code: `MOV R1, 3
CALL fact
HALT
fact:
CMP R1, 1
BLE done
PUSH R1
SUB R1, R1, 1
CALL fact
POP R2
MUL R1, R1, R2
done:
RET`,
          },
          'Let it calculate 5 × 4 × 3 × 2 × 1, which is 120.',
          'r1=120 halted=1',
        ),
      ),
    ],
    [
      page(
        'No end in sight',
        `What if a function calls itself and never stops? Each call takes another frame, and the pile gets longer and longer.

A certain website for programmers is named after this error. You’ve probably been there.`,
        python(
          `def down(n):
    if n == -1:  # it skips this one, try n == 0
        return "done"
    # Two steps at a time, starting from 10
    return down(n - 2)

try:
    print(down(10))
except RuntimeError:
    print("the space for the desks ran out")`,
          'Give it an end: use `n == 0`.',
          'if n == -1: ~> if n == 0:',
          'done',
        ),
      ),
      page(
        'Thrown away in one go',
        `A frame can hold a hundred variables. When the function ends, the stack pointer jumps back by the size of the frame. One single addition, and everything’s gone.

That’s why variables inside a function are so cheap. And it’s why you must never pass on a pointer to one of them: a moment later, somebody else’s data is there.`,
        compare(
          'While it’s running=The frame of *draw* is on top, with its 48 bytes.',
          'After the return=The pointer moves up by 48. The space is free again.',
          stack('draw: 48 bytes|main: 32 bytes', 0),
          stack('main: 32 bytes', 0),
        ),
      ),
    ],
    [],
    [
      '',
      'The first frame begins at 160, and each one takes up 16 bytes. How many frames down is the one with the cell 116?',
    ],
    [
      'Each call has its own frame, so its variables can’t disturb anyone else’s.',
      'The position within a frame is always the same. Only where the frame starts changes.',
    ],
    'It waits until everything’s over.|It’s waiting for the next one.|This one is waiting, too.|It has nothing left to wait for.',
  ),
  lesson(
    [
      page(
        'The shared kitchen',
        `In a shared apartment, there are rules. *If you use the big pot, wash it afterward.* And: *whatever’s on the counter may be used by anyone, so put away what you need.*

Functions share the registers in the same way. The rules for it are called a [[calling convention]]. Without it, a function written by one person couldn’t work with one written by another.`,
        versus('The big pot: Whoever uses it cleans it', 'The counter: Put your things away first'),
      ),
      page(
        'Two groups of registers',
        `Roughly half of them belong to each group.

Why not just one kind? Because it depends on the function which one is cheaper. A mix gives the compiler a choice.`,
        tiles(
          'Caller-saved=The function you call **may overwrite them**. If you still need the value, save it before.|Callee-saved=The function you call must **leave them as they were**. If it needs them, it has to save them first.',
        ),
      ),
    ],
    [
      page(
        'What does saving cost?',
        `Each saved register is one trip to memory before the call and another one after it.

That’s why compilers like to copy tiny functions straight into the place where they’re called. It’s called *inlining*: no call, no saving, nothing.`,
        dial(
          'Registers to save',
          [0, 8, 3],
          (n) => 'With {} of them, it’s **' + 2 * n + ' trips** to memory for each call.',
        ),
      ),
      page(
        'Who gets what?',
        `The agreement settles more than that. It also says where a function finds what it’s given.

On ARM, the first eight arguments are in the registers x0 to x7, and the result comes back in x0. If there are more, they’re put on the [[stack]]. It’s all so well-defined that a program in Python can call one in C and another in Rust.`,
        table(
          'ARM registers,Purpose/x0 to x7,arguments and result/x9 to x15,may be overwritten/x19 to x28,must be restored/x30,return address',
        ),
      ),
    ],
    [],
    [
      'Functions share the registers, so they need an agreement about who tidies up. For each place, ask who’s allowed to write there.',
      'Two questions for each value: is it still needed later? And might the function overwrite it? Only if both are true does it have to be saved.',
    ],
    [
      'Whether a value survives depends on the agreement, not on luck.',
      'What nobody needs any more doesn’t have to be saved. That’s the cheapest solution of all.',
    ],
    'The other side has to restore it.|Nobody else writes there.|The function may use it freely.',
  ),
  lesson(
    [
      page(
        'Two parking spaces',
        `You’ve probably seen it: someone has parked right across the line and takes up two spaces. The car isn’t any larger. It’s only in the wrong place.

Memory is delivered in blocks as well. A value of 4 bytes that starts at 0, 4 or 8 fits into one block. It’s [[aligned]]. If it starts at 2, it takes up two.`,
        strip('A|A|A|A|-|-|-|-', [], '0|1|2|3|4|5|6|7'),
      ),
      page(
        'Move the car',
        `The blocks here are 4 bytes long. Where should a value of 4 bytes start?

On some processors, it simply takes longer. On others, the program is stopped.`,
        dial(
          'Start',
          [0, 4, 2],
          (n) => 'If it starts at {}, it touches **' + (n % 4 ? 'two blocks' : 'one block') + '**.',
          (n) =>
            strip(
              Array.from({ length: 8 }, (_, i) => (i >= n && i < n + 4 ? 'A' : '-')).join('|'),
              [],
              '0|1|2|3|4|5|6|7',
            ),
        ),
      ),
    ],
    [
      page(
        'Holes in your data',
        `A record has one letter, with 1 byte, and one number, with 4 bytes. How large is it?

You can’t see these holes in your program. The compiler puts them in without telling you.`,
        c(
          `#include <stdio.h>

struct pair {
  char a; // one byte, try int
  int b;  // wants to start at a multiple of four
};

int main() {
  int needed = sizeof(((struct pair *)0)->a) + sizeof(int);
  int size = sizeof(struct pair);
  printf("size: %d, unused: %d\\n", size, size - needed);
  return 0;
}`,
          'Make the first one larger: use `int a`.',
          'char a; ~> int a;',
          'size: 8, unused: 0',
        ),
      ),
      page(
        'Order saves space',
        `If you know about the holes, you can avoid them. Put the large things first and the small ones after that.

With a million records, that’s 4 megabytes for free. All it takes is swapping two lines.`,
        compare(
          'Mixed up=Letter, number, letter: **12 bytes**, and 6 of them are empty.',
          'Large first=Number, letter, letter: **8 bytes**, and only 2 are empty.',
          runs('Bytes:a - - - N N N N b - - -', [], true),
          runs('Bytes:N N N N a b - -', [], true),
        ),
      ),
    ],
    [],
    [
      'Draw the borders in your mind: 0 to 3, 4 to 7, 8 to 11. The read starts at 3 and is four bytes long. Which blocks does it touch?',
      'The four bytes should stick out over a border. What’s the first starting point for which that’s true?',
    ],
    [
      'A value that crosses a border costs two trips instead of one.',
      'If you start at the beginning of a block, you never cross a border.',
    ],
  ),
  lesson(
    [
      page(
        'The counter at the bank',
        `You can’t walk into the vault yourself. You go to the counter and say what you’d like. Behind the glass, someone checks your ID, goes to the vault, and brings the money.

A program that wants to open a file does the same. It asks the [[operating system]], with a special jump: the [[trap]].`,
        lanes(
          'Program|Operating system',
          '0>1 Please open notes.txt|1 Is it allowed?|1 Opens the file|1>0 Here you are',
        ),
      ),
      page(
        'Two modes',
        `A single bit in the processor says who’s in charge right now.

There’s only one way to switch from the first to the second, and it leads straight to the counter.`,
        compare(
          'User mode=Your programs run here. Many commands are **forbidden**, such as talking to the disk directly.',
          'Supervisor mode=Only the operating system runs here. **Everything** is allowed.',
        ),
      ),
    ],
    [
      page(
        'The trap, step by step',
        `Notice how little the program can influence.

The address of the entrance was set when the computer started. No program can get at it later.`,
        walk(
          'Ask=The program puts a number in a register. 56 stands for “open”.|Trap=The processor notes the PC and switches the mode.|Entrance=It jumps to a **fixed** address, always the same one.|Check=The operating system looks: is the request okay?|Back=Mode and PC are restored.',
        ),
      ),
      page(
        'What does it cost?',
        `Such a round trip takes much longer than a normal function call. Registers have to be saved, and for safety, some memories inside the chip are cleared.

So good programs don’t ask for each letter separately. They collect 8,000 of them and make a single trip. That’s why files are read in blocks.`,
        lengths('Function call:2|Trap:200', 'nanoseconds', 'There and back, roughly.'),
      ),
    ],
    [],
    [
      'If a program could choose the address itself, it could jump anywhere inside the operating system. So who’d better decide?',
      'First comes the jump, then the look at the request, then the work. In which phase is the request checked?',
    ],
    [
      'A program can knock on the door, but it can’t choose where it comes in.',
      'Being inside isn’t enough. The request itself still has to be checked.',
    ],
  ),
  lesson(
    [
      page(
        'The phone rings',
        `You’re reading, and the phone rings. Afterward, you go back to your book. Do you go on with the next sentence, or do you read the last one again? It depends on whether you’d finished it.

A processor faces this question after every [[exception]]. So it has to know exactly which instruction it stopped at.`,
        versus('Interrupted midway: Read it again', 'Finished it: Go on with the next one'),
      ),
      page(
        'Three kinds of interruptions',
        `They all lead into the operating system, but they come from different directions.

The first and the third come from the program itself. The second one comes from outside and could hit any instruction.`,
        tiles(
          'A missing page=The data isn’t in memory yet. It’s fetched, and then the instruction is **repeated**.|A key is pressed=It has nothing to do with the program. It just **goes on** afterward.|A division by zero=There’s no way to repair it. The program is usually **ended**.',
        ),
      ),
    ],
    [
      page(
        'Nothing may be half done',
        `Imagine an instruction that changes two registers, and in the middle, there’s an interruption. One is new, the other is old.

The rule for it is simple: an instruction is either done completely, or it hasn’t happened.`,
        python(
          `undo = False  # try True
pointer = 0

pointer += 1  # first half: move on
# ... then the page is missing, and the instruction starts over
if undo:
    pointer -= 1
pointer += 1
print("pointer:", pointer, "as it should be" if pointer == 1
      else "- moved twice!")`,
          'Undo the first half: set `undo` to `True`.',
          'undo = False ~> undo = True',
          '1 as it should',
        ),
      ),
      page(
        'The invisible pause',
        `Here’s the remarkable part: the program notices *nothing*. While you’re reading this, every program on your device is interrupted hundreds of times per second.

All registers are saved, someone else gets their turn, and later everything’s put back just as it was. For the program, it’s as if you’d fallen asleep for a second and gone on reading right in the middle of the sentence.`,
        runs('Program:A A A - - A A|Operating system:- - - B B - -', [3, 4]),
      ),
    ],
    [],
    [
      '',
      'The load at 100 didn’t get its data. Which address leads to exactly this instruction, not to the one before or after it?',
    ],
    [
      'If the work wasn’t done, it’s repeated. If it was, the program goes on.',
      'One instruction too early repeats something, and one too late skips it.',
    ],
    'It hasn’t done its work yet.|Its work is already done.|There’s nothing to go back to.',
  ),
  lesson(
    [
      page(
        'One sticky note',
        `Suppose you own a single sticky note. Your boss gives you a task, and you write down: *report back to room 12*. Then you need help from a coworker and write on the same note: *wait for room 30*. Now room 12 is gone.

Many processors have such a note: the [[link register]]. It’s quick because it needs no memory. But it holds only one address.`,
        compare(
          'After the first call=The note says **12**. That’s where you have to go in the end.',
          'After the second call=The note says **30**. The 12 has been overwritten.',
          strip('12', [0], 'note'),
          strip('30', [0], 'note'),
        ),
      ),
      page(
        'Off to the stack',
        `The solution is a pile. Before you write on the note, you put its old content on the [[stack]].

And since the stack can hold as many as you like, it works with a hundred calls inside each other.`,
        walk(
          'Call A=The note says: back to 24.|A saves=24 goes on the stack.|Call B=The note now says: back to 310.|B ends=It uses the note and returns to 310.|A ends=It takes 24 from the stack and returns to Main.',
        ),
      ),
    ],
    [
      page(
        'Not everyone has to save',
        `A function that doesn’t call anybody else is called a *leaf*, like the outermost end of a tree.

Many calls end in a leaf. That’s why the link register is worth it, although it can hold only one address.`,
        python(
          `calls = {"A": ["B"], "B": []}  # try ["C"] for B

# Whoever calls nobody keeps the note in the register.
print("have to save:", [f for f in calls if calls[f]])`,
          'Let B call someone, too: `"B": ["C"]`.',
          '"B": [] ~> "B": ["C"]',
          "['A', 'B']",
        ),
      ),
      page(
        'A trail of breadcrumbs',
        `If a program crashes, you often get a list: *in draw, called by update, called by main*. Where does it come from?

It’s read from the stack. All the return addresses are there, one below the other. The debugger looks at them and translates each one back into the name of a function. You’ll read such a list differently from now on.`,
        code(
          'Error: division by zero\n  in average   line 12\n  in report    line 40\n  in main      line 3',
          [1],
          'From the inside to the outside',
        ),
      ),
    ],
    [
      page(
        'Finding the way home',
        `Now programs can be as nested as they like.

The machine is complete. It’s correct, and it’s slow. From here on, it’s all about time. But before you can make something faster, you have to be able to measure it.`,
        tiles(
          'Return address=**Where** it goes on after the call.|Stack=A pile that grows **downward**.|Frame=The space of **one** call.|Trap=The only door into the **operating system**.',
        ),
      ),
    ],
    [
      'There’s only one place for the note, and the next call writes over it. So what does A have to put somewhere safe?',
      'Before A calls anyone, it saves its way back. Then it goes in and out like nested brackets: last in, first out.',
    ],
    [
      'A single place for the note is enough only as long as nobody else calls.',
      'The calls close in the opposite order in which they were opened.',
    ],
  ),
]
