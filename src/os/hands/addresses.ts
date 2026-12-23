import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql, c } from '../../run/model.ts'

export default {
  457: [
    hands(
      'The same number, two different places',
      'Both programs use address 100. Each of them has its own table, so the same number leads to two different places in memory.',
      python(
        `memory = {}
page_size = 256
table_a = {0: 7}
table_b = {0: 3}  # page 0 lies in frame 3, try 7

def place(table, address):
    page, offset = divmod(address, page_size)
    return table[page] * page_size + offset

memory[place(table_b, 100)] = "hello from B"
memory[place(table_a, 100)] = "hello from A"

print("A's 100 is really", place(table_a, 100))
print("B's 100 is really", place(table_b, 100))
print("B reads:", memory[place(table_b, 100)])`,
        'Let B point to the same frame as A: `7`.',
        'table_b = {0: 3} ~> table_b = {0: 7}',
        'B reads: hello from A',
      ),
    ),
    hands(
      'Who ends up at 600?',
      'All three use address 100. Only one of them really reads from place 600.',
      lab('Find the process whose address 100 leads to 600.'),
    ),
  ],
  458: [
    hands(
      'Is this still yours?',
      'Every access is checked first, and only then moved to its real place. The check costs almost nothing, because the hardware does it.',
      python(
        `base = 400  # where your piece of memory starts
size = 100  # how long it is
offset = 99  # try 100

# Counting starts at 0, so the last one is size - 1.
if 0 <= offset < size:
    print("offset", offset, "-> address", base + offset)
else:
    print("offset", offset, "-> stopped, not yours")`,
        'Go one step too far: `100`.',
        'offset = 99 ~> offset = 100',
        'stopped',
      ),
    ),
    hands(
      'The last one that works',
      'This piece is only ten bytes long. Walk toward the edge and see where the check says no.',
      lab('Find the last offset that’s still allowed.'),
    ),
  ],
  459: [
    hands(
      'Four neighborhoods',
      'A program’s memory has areas with different rules. Local variables come and go with their function. What’s on the heap stays until you give it back.',
      c(
        `#include <stdio.h>
#include <stdlib.h>

int visitors = 7; // global: there from start to end

int main() {
  int pieces = 1; // local, on the stack, try 3

  for (int i = 0; i < pieces; i++) {
    int *note = malloc(4); // on the heap, until you free it
    *note = i * 10;
    printf("heap piece %d holds %d\\n", i, *note);
    free(note);
  }
  printf("global: %d, local: %d\\n", visitors, pieces);
  return 0;
}`,
        'Ask for `3` pieces of the heap.',
        'int pieces = 1; ~> int pieces = 3;',
        'heap piece 2',
      ),
    ),
    hands(
      'A variable that forgets',
      'A local variable starts over with every call. Write `static` in front of it, and it moves into the area that lives as long as the program.',
      c(
        `#include <stdio.h>

void enter() {
  int visits = 0; // try static int
  visits++;
  printf("visit %d\\n", visits);
}

int main() {
  enter();
  enter();
  enter(); // same function, same line, but which number?
  return 0;
}`,
        'Let it remember: use `static int visits`.',
        'int visits = 0; ~> static int visits = 0;',
        'visit 3',
      ),
    ),
  ],
  460: [
    hands(
      'Page and line',
      'An address is like “page 2, line 5” in a book. Division gives you the page, and the remainder gives you the line.',
      python(
        `address = 37  # try 64
page_size = 16

page = address // page_size
line = address % page_size

rows = [["." for _ in range(16)] for _ in range(5)]
if page < 5:
    rows[page][line] = "blue"
grid(rows, "One row for each page")
print("page", str(page) + ", line", line)
# With a power of two, it's just a cut between the bits.
print("in bits:", bin(address))`,
        'Look for address `64`.',
        'address = 37 ~> address = 64',
        'page 4, line 0',
      ),
    ),
    hands(
      'Put one together',
      'Here it goes the other way: you know the page and the line, and you’re looking for the address. Pages have eight bytes.',
      lab('Find the address for page 2, line 5.'),
    ),
  ],
  461: [
    hands(
      'Swap the page, keep the line',
      'The table says which frame holds a page. Only the first part of the address changes. The line stays the same.',
      python(
        `page_size = 8
table = {0: 1, 1: 4, 2: 5}  # page: frame, try 0 for page 2
address = 19

page, line = divmod(address, page_size)
frame = table[page]
print("address", address, "is page", page, "line", line)
# The program never notices where its page really lies.
place = frame * page_size + line
print("frame " + str(frame) + ", line", line, "-> place", place)`,
        'Move page 2 to frame `0`.',
        '2: 5} ~> 2: 0}',
        'frame 0, line 3 -> place 3',
      ),
    ),
    hands(
      'Look for place 51',
      'You know where the byte really lies. Which page of the program leads there?',
      lab('Choose the page that ends up at place 51.'),
    ),
  ],
  462: [
    hands(
      'May I read? May I write?',
      'Next to each frame, the table keeps a few bits: read, write, run. They’re checked on every single access.',
      python(
        `rights = {0: "r-x", 1: "rw-", 2: "r--"}  # try "rwx" for page 0
wishes = [("read", 0), ("write", 0), ("write", 1), ("run", 1)]

letter = {"read": "r", "write": "w", "run": "x"}
for wish, page in wishes:
    # Allowed only if the letter is there
    ok = letter[wish] in rights[page]
    print(wish, "page", page, "->", "ok" if ok else "fault")`,
        'Allow writing on page 0: use `"rwx"`.',
        '0: "r-x" ~> 0: "rwx"',
        'write page 0 -> ok',
      ),
    ),
    hands(
      'Never both',
      'Many systems have one more rule: a page may be written to or run, but not both. That stops attackers from bringing their own code.',
      sql(
        `SELECT page, holds
FROM pages
-- 1 means allowed
WHERE run = 1 -- try write = 1 AND run = 1
ORDER BY page;`,
        'Look for pages that break the rule: `write = 1 AND run = 1`.',
        'WHERE run = 1 ~> WHERE write = 1 AND run = 1',
        '/holds\\n4 /',
        'pages(page, holds, read, write, run): 0, program, 1, 0, 1; 1, texts, 1, 0, 0; 2, variables, 1, 1, 0; 3, stack, 1, 1, 0; 4, old plugin, 1, 1, 1',
      ),
    ),
  ],
  463: [
    hands(
      'One room, two doors',
      'A and B reach the same frame under different addresses. What one of them writes, the other can read right away.',
      python(
        `frames = ["empty"] * 6
table_a = {3: 2}  # A's page 3 lies in frame 2
table_b = {9: 2}  # B's page 9 does, too, try 4

frames[table_a[3]] = "picture"  # A writes to its page 3

# Nothing gets copied. It's the same place.
print("B sees:", frames[table_b[9]])
print("frames in use:", len({table_a[3], table_b[9]}))`,
        'Give B a frame of its own: `4`.',
        'table_b = {9: 2} ~> table_b = {9: 4}',
        'B sees: empty',
      ),
    ),
    hands(
      'Hang up a second door',
      'A’s second page lies somewhere in memory. B may use it, too.',
      lab('Let B’s first page lead to the same frame as A’s second.'),
    ),
  ],
  464: [
    hands(
      'One read, three endings',
      'Is the page in memory? On disk? Or doesn’t it exist at all? The program asks the same question each time, but the way to the answer is very different.',
      python(
        `page = 2  # try 1, 2 and 7
table = {1: "memory", 2: "disk"}

where = table.get(page)
if where == "memory":
    print("read it right away: 0.1 microseconds")
elif where == "disk":
    # The program sleeps, and others get the core.
    print("fault: fetch it, 100 microseconds")
    table[page] = "memory"
    print("start the same instruction again: works")
else:
    print("fault: not your memory, the program ends")`,
        'Ask for a page that nobody has: `7`.',
        'page = 2 ~> page = 7',
        'the program ends',
      ),
    ),
    hands(
      'The same line, twice',
      'After the page has been fetched, the instruction isn’t continued in the middle. It simply runs again, and this time it finds everything.',
      js(
        `const program = ['read a', 'print a']
const memory = {}
const disk = { a: 42 }
let position = 0
let value = 'nothing'

while (position < program.length) {
  console.log('line', position + 1 + ':', program[position])
  if (position === 0 && !('a' in memory)) {
    console.log('  not here, fetching it')
    memory.a = disk.a
    // stay on this line, or try position++
    continue
  }
  if (position === 0) value = memory.a
  position++
}
console.log('a =', value)`,
        'Skip the retry: use `position++` in both cases.',
        '// stay on this line, or try position++ ~> position++',
        'a = nothing',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
