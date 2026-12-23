import { python, c } from '../../run/model.ts'
import {
  choose,
  code,
  compare,
  dial,
  formula,
  labels,
  lesson,
  links,
  machine,
  note,
  page,
  shelf,
  sim,
  stack,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

export const addresses = [
  lesson(
    [
      page(
        'Room 12 in two hotels',
        `*I’m in room 12.* That’s enough if you both know which hotel you mean. There’s a room 12 in every hotel, and different people are sleeping in them.

Programs talk about memory like this. Each one says *address 100* and means its own. Such an address is called a [[virtual address]].`,
        links(
          'A says 100|B says 100',
          'Real place 9100|Real place 2100',
          '0>0|1>1',
          'Program|Memory chips',
        ),
      ),
      page(
        'The translator in between',
        `On its way to the chips, every address passes through a translator in the processor. It turns the virtual address into a [[physical address]].

The program never sees the second number. It can’t even ask for it.`,
        choose(
          'A|B',
          [
            'Process {} is running. Address 100 becomes **9100**.',
            'Process {} is running. Address 100 becomes **2100**.',
          ],
          (i) => machine('100', 'TRANSLATOR for ' + 'AB'[i], ['9100', '2100'][i]),
        ),
      ),
    ],
    [
      page(
        'Three gifts at once',
        `Why all this effort? You get three things for it, and each would be worth it alone.

It’s one of the best ideas in the history of computing: a small detour that solves many problems.`,
        tiles(
          'Protection=A can’t read B’s memory. There’s **no address** for it.|Simplicity=Every program may act as if it were **alone** and start at the same place.|Freedom=The kernel can put things **wherever** there’s room, and move them later.',
        ),
      ),
      page(
        'An experiment',
        `You start the same program twice. Both print the address of a variable. You see the same number twice. Then one of them changes the variable.

In the early days, without translation, every program had to know in advance where in memory it would be. Two programs at the same place? You had to choose one.`,
        python(
          `private = True  # try False
first = {"number": 5}
# Each program gets a memory of its own.
second = dict(first) if private else first

first["number"] = 99  # one of them changes it
print("the other one sees", second["number"])`,
          'Turn off the private memory: set `private` to `False`.',
          'private = True ~> private = False',
          'the other one sees 99',
        ),
      ),
    ],
    [],
    ['', 'Each process adds its own number to the address. Which one turns 100 into 600?'],
    [
      'An address means something only together with the process that uses it.',
      'The program says 100. Where that is, the hardware decides, with a value for each process.',
    ],
    'Page 1 of A is in frame 7.|Page 1 of B is somewhere else.|There’s nothing behind this address.',
  ),
  lesson(
    [
      page(
        'A strip of land',
        `You’re given a piece of land: it starts at kilometer 400 and is 100 meters long. Within it, you may do as you like. One step farther, and you’re in your neighbor’s garden.

The simplest translator works like this. It knows two numbers per process: a *start* and a *length*. Such a piece of memory is a [[segment]].`,
        strip('Other|Yours|Yours|Other', [1, 2], '|start||'),
      ),
      page(
        'Two small steps',
        `For each access, the hardware does two things: it compares, and it adds.

Both take less than a nanosecond, and no program can skip them.`,
        dial(
          'Offset',
          '0|*20|49|50|90',
          (n) =>
            'Start 700, length 50. Offset {}: ' +
            (n < 50
              ? 'smaller than 50, so it’s **' + (700 + n) + '**.'
              : 'not smaller than 50. **Stop!**'),
        ),
      ),
    ],
    [
      page(
        'The most famous slip',
        `People count from 1, and computers from 0. With 50 seats, the last one is number 49. If you write \`<=\` in place of \`<\`, you reach for number 50.

Such errors have a name of their own: *off by one*. You’ll make some, too. Everyone does.`,
        code(
          'for i in range(0, 51):   # one too many\n    seats[i] = "free"',
          [0],
          'The last round touches seat 50',
        ),
        c(
          `#include <stdio.h>

struct { char name[4]; int pin; } m = {"", 4711};

int main() {
  int check = 0; // try 1
  char *typed = "abcdef"; // longer than the name may be
  char *to = m.name;

  for (int i = 0; typed[i]; i++) {
    if (check && i >= 3) break;
    to[i] = typed[i]; // without a check, it writes on and on
  }
  printf("pin: %d\\n", m.pin);
}`,
          'Check the length first: set `check` to `1`.',
          'int check = 0; ~> int check = 1;',
          'pin: 4711',
        ),
      ),
      page(
        'Simple and too rigid',
        `With one start and one length per program, everything has to be in one piece. If a program grows, there may be somebody behind it. Then it has to move, with everything it has.

And between the programs, gaps appear that are too small for anyone. We need something more flexible, and you’ll see it in a moment: small pieces of equal size.`,
        strip('A|A|-|B|B|B|-|C', [2, 6], '||gap||||gap|'),
      ),
    ],
    [],
    ['', 'Ten bytes, and the first one has the number 0. What number does the tenth one have?'],
    [
      'An offset is fine if it’s smaller than the length. The length itself is already too much.',
      'Counting from zero makes the last valid number one less than the length.',
    ],
    'The very first byte.|Somewhere in the middle.|The hundredth byte, and the last.|That would be the hundred and first.|An offset, not a real address. Far too large.',
  ),
  lesson(
    [
      page(
        'A house with rooms',
        `In the memory of a [[process]], things aren’t lying around at random. There are areas, each with a purpose, like the rooms in a house.

At the bottom, the program’s code. Above it, fixed data. Then the [[heap]], which grows upward, and at the very top the [[stack]], which grows downward. In between is a lot of nothing.`,
        stack('Stack (grows down)|Free|Heap (grows up)|Data|Code'),
      ),
      page(
        'Which room for what?',
        `Let’s look at a small program and ask where each thing is stored.

In Python or Java, you rarely choose. In C, you decide with every line.`,
        tiles(
          'The instructions=In the **code**. They’re read, never changed.|A variable inside a function=On the **stack**. It disappears when the function returns.|A list that grows while you type=On the **heap**. It stays until nobody needs it.|The text “Hello”=In the **constants**. It’s only read.',
        ),
      ),
    ],
    [
      page(
        'Doors with locks',
        `Each area has its own rules. Code may be read and run but not changed. The heap may be changed but not run.

It protects a program from itself as well. If you overwrite your own code by accident, you’d rather have a crash right away than strange behavior later.`,
        table(
          'Area,Read,Write,Run/Code,yes,no,yes/Constants,yes,no,no/Heap,yes,yes,no/Stack,yes,yes,no',
        ),
        python(
          `area = "code"  # try "data"
allowed = {"code": "read, run", "data": "read, write"}

# The hardware looks at the rule before every access.
if "write" in allowed[area]:
    print("fine, 7 is written")
else:
    print("refused, the program ends here")`,
          'Write into the area for data: use `"data"`.',
          'area = "code" ~> area = "data"',
          'fine',
        ),
      ),
      page(
        'So much empty space',
        `On a 64-bit computer, a program has room for 128 terabytes, though the whole machine may have only 16 gigabytes. How can that be?

These are only addresses, not memory. As long as nobody uses them, they cost nothing. It’s like phone numbers: there are billions of them, and most don’t belong to any phone.`,
        waffle('In use:1|Just numbers:99'),
      ),
    ],
    [
      page(
        'Never at the same place',
        `On modern systems, the areas start somewhere else each time you launch the program.

It’s a small effort with a large effect, and it has made many attacks much harder.`,
        compare(
          'Always the same=An attacker knows exactly where everything is and can prepare the attack at home.',
          'Shuffled=The attacker would have to guess the address. A wrong guess crashes the program, and that gets noticed.',
        ),
      ),
    ],
    [
      'Where does a program put something new whose size it only learns while running, and which should outlive the current function?',
      'Go through the regions and ask: does the running program have to change something there?',
    ],
    [
      'What’s created while the program is running lives on the heap.',
      'Code and constants never change, so they can be protected against writing.',
    ],
  ),
  lesson(
    [
      page(
        'Page 12, line 5',
        `In a book, you say *page 12, line 5*. You could also number all the lines from beginning to end. Then the same line would be number 485, if each page has 40 lines.

Both name the same place. Computers use the second kind and the hardware turns it into the first: a page and a position on it, the [[offset]].`,
        formula('page:12|×|lines:40|+|line:5|=|place:485'),
      ),
      page(
        'Pieces of equal size',
        `The memory of a program is cut into [[pages|page]], all of the same size. Real memory is cut into [[frames|frame]] of the same size. So any page fits into any frame.

Here, an address has eight bits. The four on the left say which page it is, and only those get translated. The four on the right are the place on the page, and they stay as they are. Flip a few of them and see what changes.`,
        sim(
          'translate',
          { address: 0x35 },
          'Flip bits until the address lands in frame 7, and look it up.',
          'frame=7 asked>=1',
        ),
      ),
    ],
    [
      page(
        'Why 4,096?',
        `With ten bytes per page, you can read page and offset from the digits: 13 is page 1, offset 3. No math at all.

For a computer, powers of two are the round numbers. A page of 4,096 bytes has 12 bits for the offset. The hardware just cuts the number in two pieces.`,
        labels(
          'row',
          '0000 0000 0000 0000 0010=The front part is the page: number 2.|0000 0000 0101=The last 12 bits are the offset: 5.',
        ),
      ),
      page(
        'What’s translated, and what isn’t',
        `The page gets a new number, and the offset stays as it is. If you’re on line 5 of page 12 and the page is moved to a different binder, you’re still on line 5.

That’s why the translator needs only one entry per page and not one per byte. With 4 KiB pages, that’s four thousand times less to remember.`,
        links('page 12|line 5', 'binder 3|line 5', '0>0|1>1', 'Virtual|Physical'),
      ),
    ],
    [],
    [
      'An address has two parts: which page, and where on that page. Divide by the page size and keep the remainder.',
      'How many bytes come before page 2 if each page has eight? Then add the position within the page.',
    ],
    [
      'Dividing gives you the page, and the remainder is the place on it.',
      'Page times size, plus offset: that’s how you put an address back together.',
    ],
  ),
  lesson(
    [
      page(
        'The coat check',
        `At the theater, you hand in your coat and get a number. Where your coat is hanging doesn’t matter to you. It’s in the attendant’s list.

For memory, this list is the [[page table]]. Each process has its own. Page 0 is in frame 4, page 1 in frame 9. Neighbors in the program can be far apart in real memory.`,
        links('Page 0|Page 1|Page 2', 'Frame 1|Frame 4|Frame 9', '0>1|1>2|2>0', 'Virtual|Physical'),
      ),
      page(
        'One address on its way',
        `Pages have 100 bytes each, to keep it simple. The program wants to read address 137.

It happens for *every* access, billions of times per second. We’ll soon see how that can be fast.`,
        story(
          'Split=137 is page 1, offset 37.|Look up=The table says: page 1 is in frame 9.|Combine=Frame 9 starts at 900. Plus 37 makes 937.|Read=The chips deliver the byte at 937.',
        ),
      ),
    ],
    [
      page(
        "If there's no entry",
        `The table can also say: *there's nothing here*. Then the hardware can't go on. It triggers a [[page fault]], and the kernel takes a look.

Perhaps the page is on the disk, and the kernel gets it. Perhaps it was only promised, and now it needs a real frame. Or perhaps the address is simply wrong, and the program is stopped. So a page fault isn't necessarily bad. It's a question for the kernel.`,
        sim(
          'translate',
          { address: 0x37 },
          'Find an address that causes a page fault. Then tap its page in the table, which loads it.',
          'fault=1',
        ),
      ),
      page(
        'Who writes the table?',
        `The table is in ordinary memory. Could a program simply change its own entries and point them at somebody else’s frames?

The kernel fills in the table, and the hardware reads it. The program stands in the middle and can’t touch it.`,
        python(
          `reach = 4  # pages the program can get to, try 9
table_is_on_page = 8

# If it could write here, no wall would be left.
if table_is_on_page < reach:
    print("now it can read everything")
else:
    print("its own table is out of reach")`,
          'Hang the table into the program’s reach: use `reach = 9`.',
          'reach = 4 ~> reach = 9',
          'now it can read everything',
        ),
      ),
    ],
    [],
    [
      'Two steps: find the start of frame 5, then go 3 bytes further. The number of the page isn’t needed for that anymore.',
      'Work backward. In which frame of eight bytes is byte 51? Then look for the page that leads there.',
    ],
    [
      'The table swaps the page for a frame, and the offset is added unchanged.',
      'You can also read the table backward: from the real place to the page.',
    ],
  ),
  lesson(
    [
      page(
        'A pass with stamps',
        `At a festival, your wristband says where you may go: stage, camping, backstage. It’s checked at each gate, not only once at the entrance.

Memory pages have such stamps. In the [[page table]], next to the frame number, there are a few bits: read, write, execute.`,
        note('Page 7', 'Frame: 12|Read: yes|Write: no|Execute: yes'),
      ),
      page(
        'Try the gates',
        `A page has the stamps *read* and *write*, but not *execute*.

The check happens in the same moment as the translation. So it costs no additional time.`,
        choose('read|change|run', [
          'You want to {} what’s there. **Go ahead.**',
          'You want to {} what’s there. **Go ahead.**',
          'You want to {} what’s there as a program. **Page fault.**',
        ]),
      ),
    ],
    [
      page(
        'How a letter became a weapon',
        `For years, there was a popular attack. Somebody sends a program a very long “name”. In truth it contains instructions. Through a bug, the program jumps right into them.

One bit per page has nearly wiped out this type of attack. The rule is: a page may be written or run, but not both.`,
        compare(
          'Without the bit=The “name” gets executed. The attacker’s code is running, with all the rights of the program.',
          'With the bit=The name is on a data page. The jump triggers a page fault, and the program ends. Unpleasant, but harmless.',
        ),
      ),
      page(
        'Useful for other things, too',
        `A kernel can use these stamps cleverly. It marks a page as *read only* although the program may write to it. When the program does, there’s a [[page fault]], and the kernel learns: *aha, something’s about to change*.

It then does what it has to do, corrects the stamp and lets the program continue. A tripwire, in other words. You’ll soon see what it’s good for.`,
        steps(
          'Mark it as read only|The program writes|Fault: the kernel notices|Fix the stamp, continue',
        ),
      ),
    ],
    [],
    [
      '',
      'For each action, look at the page’s permissions: is the letter for it missing? Text and heap have different ones.',
    ],
    [
      'Every access is checked against the page’s permissions, not just the first one.',
      'A page can be there and still say no.',
    ],
    'It’s allowed to be read.|Writing is one of its permissions.|There’s no permission to write.|Data isn’t supposed to run.',
  ),
  lesson(
    [
      page(
        'One room with two doors',
        `Usually, the kernel makes sure that the memory of two processes never overlaps. But sometimes they *want* to share something: a video player and its decoder, for example.

Then the kernel enters the same [[frame|frame]] in both tables. One room, two doors. It’s called [[shared memory]].`,
        links('A: page 3|B: page 8', 'Frame 5', '0>0|1>0', 'Virtual|Physical'),
      ),
      page(
        'What does the other one see?',
        `A writes *hello* on page 3. B looks at page 8.

Nothing was sent, nothing was copied. That’s why it’s the fastest way to exchange data.`,
        story(
          'Before=Frame 5 is empty. Both see an empty page.|A writes=The translator leads A to frame 5. “hello” is there now.|B reads=The translator leads B to frame 5 as well. B reads “hello”.',
        ),
      ),
    ],
    [
      page(
        'An address isn’t a common language',
        `A leaves a note for B in the shared memory: *the picture is at address 3,200*. B goes there and finds something completely different.

In shared memory, give directions from the beginning of the room, not from the street.`,
        python(
          `send = "address"  # try "distance"
start = {"A": 3000, "B": 8000}  # same room, different doors
room = {200: "photo"}  # 200 steps from the door

if send == "address":
    message = start["A"] + 200
    distance = message - start["B"]  # B counts from its own door
else:
    distance = 200  # means the same for both
print("found:", room.get(distance, "nothing"))`,
          'Send the distance instead: set `send` to `"distance"`.',
          'send = "address" ~> send = "distance"',
          'found: photo',
        ),
      ),
      page(
        'Sharing isn’t agreeing',
        `Both can see the page at any time. That means they can also see it while the other one is still writing. *Hel*, reads B, and wonders.

So you need the tools from the unit on locks here, too, even though these are two processes and not two threads. Shared memory solves the transport. It doesn’t solve the coordination.`,
        versus('Solved: No copying; No waiting', 'Not solved: Who writes when?; Is it complete?'),
      ),
    ],
    [
      page(
        'You use it all the time',
        `Even without a video player, dozens of frames on your computer have many doors.

Look at the memory of all your processes and add it up. The sum is often larger than what your computer has. Now you know one of the reasons.`,
        tiles(
          'The standard library=Nearly every program needs it. It’s in memory **once**.|Ten windows of one program=They share the **code**.|After a fork=Parent and child share **everything**, until somebody writes.',
        ),
      ),
    ],
    [
      'The address is only a name. What matters is which frame it leads to. Could two names lead to the same one?',
      'A’s second page leads to a certain frame. Which number does B’s first page need for both to see the same thing?',
    ],
    [
      'If two page tables name the same frame, a change by one is visible to the other.',
      'The page numbers may differ. Only the frame has to be the same.',
    ],
  ),
  lesson(
    [
      page(
        'Everything in one trip',
        `In this unit, you’ve collected all the pieces: pages, frames, a table, permissions, faults. Now let’s send a single instruction through all of it.

It says: *read address 20,500*. In the program, that’s one line. Underneath, there are four stations.`,
        steps('Split into page and offset|Look in the table|Check the permission|Fetch the byte'),
      ),
      page(
        'Three possible endings',
        `The same instruction can end in three very different ways, and it depends only on the entry in the [[page table]].

The first case happens billions of times per second. The second one is rare and slow. And the third one ought never to happen.`,
        links(
          'Valid|On the disk|No entry',
          'Read it, 80 ns|Fetch it, 100 μs|End the program',
          '0>0|1>1|2>2',
          'The table says|What happens',
        ),
        python(
          `where = "disk"  # try "memory"
takes = {"memory": 0.1, "disk": 100}  # microseconds

chart(takes, "How long the program waits")
# The disk is about a thousand times slower.
print("this time:", takes[where])`,
          'Put the page into memory: `"memory"`.',
          'where = "disk" ~> where = "memory"',
          '0.1',
        ),
      ),
    ],
    [
      page(
        'The rescue',
        `Let’s look at the second ending more closely. The page is on the disk, and the program knows nothing about it.

Note the last step. The instruction isn’t continued. It’s run *again*, from the start, and this time all goes well.`,
        story(
          'Fault=The hardware finds no valid entry and calls the kernel.|Check=Does this address belong to the program? Yes.|Fetch=The kernel finds a free frame and starts the disk. Meanwhile, others run.|Enter=The data is here. The kernel writes the frame into the table.|Retry=The same instruction runs again and gets its byte.',
        ),
      ),
      page(
        'More memory than you have',
        `Do you see what this makes possible? A program can use more memory than the computer has. Whatever isn’t needed at the moment stays on the disk and is fetched on demand.

It’s like a library with a small reading room and a huge basement. You ask for a book, and it’s brought up. As long as you don’t need too many at once, the basement doesn’t bother you.`,
        shelf('Reading room:4|Basement:10'),
      ),
    ],
    [
      page(
        'What’s still open',
        `Two questions remain, and they’re the topics of the next two units.

If one read takes three trips to memory in place of one, everything gets three times slower. And if the reading room is full, somebody has to choose which book goes back.`,
        tiles(
          'How can translation be fast?=With a **small notebook** in the processor that remembers recent answers.|Which page has to leave?=The kernel **guesses** which one will be needed last.',
        ),
      ),
    ],
    [
      '',
      'Before anything is fetched, somebody has to check whether the address is allowed at all. And the entry comes only after the data.',
    ],
    [
      'The program waits, but it never learns that something was missing.',
      'First check, then fetch, then enter it in the table, then try again.',
    ],
    'The table says: not there.|The block has to come from the disk.|Now there’s a frame for this page.|This time, it works.',
  ),
]
