import {
  cheat,
  choose,
  code,
  compare,
  crew,
  dial,
  flip,
  formula,
  labels,
  lesson,
  mosaic,
  nest,
  page,
  parts,
  race,
  shifts,
  steps,
  story,
  strip,
  table,
  tables,
  tiles,
  versus,
  walk,
  waffle,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1869: lesson(
    [
      page(
        'One sheet on the wall',
        `Tove can’t explain to a thousand people, one by one, what they should do. So there’s a single sheet of paper, and it hangs where everybody can see it. It says what one person does, from the first step to the last.

Such a sheet is called a [[kernel]]. It’s a normal function in C, with \`__global__\` in front, which means: this runs on the GPU, and the CPU starts it. There’s no “for all stones” anywhere on it. The sheet only talks about you.`,
        code(
          `__global__ void lay(int* wall) {
  int i = threadIdx.x;     // my number
  wall[i] = BLUE;          // my stone
}`,
          [1],
        ),
      ),
      page(
        'Only the number is different',
        `If everybody does the same, why don’t they all lay the same stone? Because each worker has a number on their back. In the kernel, it’s called \`threadIdx.x\`, and it’s already there when you start. Whoever follows the sheet and has a number is a [[thread|gpu thread]].`,
        dial(
          'Thread',
          [0, 47, 7],
          (i) =>
            `Thread {} reads “if my number divided by 3 leaves nothing, take blue” and thinks: ${i} divided by 3 leaves ${i % 3}. So it takes **${i % 3 ? 'sand' : 'blue'}** for place ${i}.`,
          (i) => ({
            art: 'crew' as const,
            wide: 48,
            say: '',
            rows: [
              {
                name: 'Takes blue',
                on: Array.from({ length: 16 }, (_, k) => k * 3),
                tone: 'blue',
                say: '',
              },
              { name: 'This thread', on: [i], tone: 'coral', say: '' },
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Think like one of them',
        `This is the change that takes the longest to get used to. In a normal program, you’re the boss: go through all the stones, take the next one, take the next one. In a kernel, you’re one of the workers. You only know your number.

When you write one, play a single thread in your head. I’m number 7. What do I read? What do I work out? Where do I write it? If that works for 7, it works for all the others as well.`,
        versus(
          'As the boss: for i from 0 to 999; take stone i; lay stone i',
          'As a worker: my number is i; take stone i; lay stone i',
        ),
      ),
      page(
        'The order to start',
        `The sheet alone does nothing. The office has to start it, and for that, CUDA has a strange-looking piece of grammar with three angle brackets. Tap the parts.`,
        parts(
          'row',
          'lay=The name of the sheet.|`<<<10, 64>>>`=Ten blocks with 64 threads each. So 640 people read the sheet.|(wall)=What’s on the slip for everybody: here, the address of the wall. All of them get the same one.',
        ),
      ),
    ],
    [
      page(
        'Nobody promises an order',
        `You’ve seen it when the blocks said hello. Block 1 was there before block 0, and next time, it may be the other way around. The hardware takes the blocks as they fit, and it would be slower if it had to care about an order.

So never write a kernel that only works if number 5 is done before number 6. Such a mistake is nasty, because it may work a hundred times, on your desk, with your card. And then somebody else runs it.`,
        table(
          'What you may count on,Is it so?/Every thread runs once,yes!!/Every thread has its own number,yes!!/Lower numbers go first,no/All of them are done together,no',
        ),
      ),
    ],
  ),
  1870: lesson(
    [
      page(
        'Crowds need groups',
        `A thousand people on one large pile, and nobody could talk to anyone. That’s why the workshop splits them up. A group works on one section of the wall, has its own table with tools, and is small enough that everybody can hear each other. Such a group is a [[block]].

All blocks together are the [[grid]]. So there are three levels: the grid is the whole order, a block is a team in one room, and a thread is one pair of hands. A block can have 1,024 threads at most.`,
        nest('Grid:the whole wall|Block:one room, one section|Thread:one stone', 1),
      ),
      page(
        'Two numbers make an address',
        `Your number on your back only counts inside your room. In every room, there’s a number 0. To find your stone on the whole wall, you need the number of the room as well, just like a street and a house number.`,
        dial(
          'Block',
          [0, 9, 3],
          (b) =>
            `Thread 5 of block {} skips the ${b} blocks in front of it, with 64 stones each, and goes 5 further: ${b} × 64 + 5 = **${b * 64 + 5}**.`,
          (b) => ({
            art: 'crew' as const,
            wide: 10,
            say: 'Each place is a block of 64',
            rows: [
              {
                name: 'Skipped',
                on: Array.from({ length: b }, (_, k) => k),
                tone: 'sun',
                say: '',
              },
              { name: 'My block', on: [b], tone: 'coral', say: '' },
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'The most common line of all',
        `This formula stands at the start of nearly every kernel you’ll ever read. \`blockDim.x\` is the number of threads in a block, so it stays right when you change the size later.

If you forget the first part, something typical happens: every block works on the first section, a hundred times over, and the rest of the wall stays empty. There’s no error message, because nothing forbidden has happened.`,
        formula('blockIdx.x:my room|×|blockDim.x:people per room|+|threadIdx.x:my number|=|i:my stone'),
      ),
      page(
        'Rooms with two sides',
        `A wall is flat, so it’s handy to have flat rooms, too. You can give blocks and grids two or even three sizes. For the GPU, it makes no difference, because in the end it’s only numbers. For your head, it’s a relief.`,
        flip(
          'In one line=`lay<<<24, 64>>>(wall)`. Each block gets a strip of 64 stones, one after the other.',
          'As tiles=`lay<<<dim3(6, 4), dim3(8, 8)>>>(wall)`. Each block gets a tile of 8 by 8 stones, and x and y are there without any conversion.',
          mosaic('fish 64x24', 'blocks 64x1|hot 7'),
          mosaic('fish 48x32', 'blocks 8x8|hot 14'),
        ),
      ),
    ],
    [
      page(
        'Why rooms at all?',
        `You might ask why you can’t simply say: a million threads, please. In fact, you can on some systems. But the rooms have a reason.

The people in one room share a table and can wait for each other. Between rooms, there’s neither. In return, the hardware can put every room wherever there’s space, on a small chip or a huge one. The same program runs with 10 cores and with 100, and you don’t have to change a line.`,
        compare(
          'Inside a block=You can share a table and wait for each other.',
          'Between blocks=You know nothing about each other, and you can’t wait.',
          crew('Together:all', '', 8),
          crew('Block 0:0 1|sun# Block 1:3 4|coral# Block 2:6 7', '', 8),
        ),
      ),
    ],
  ),
  1871: lesson(
    [
      page(
        'It never comes out even',
        `Two hundred stones, and the crews have 64 people. Three crews make 192, four make 256. There’s no number of crews that fits.

In school, you’d say three and a bit. A computer can’t send a bit of a crew. And C makes it worse: 200 / 64 with whole numbers is 3, and the rest vanishes without a word. Eight stones are missing at the end of the wall, and it can take weeks until somebody notices.`,
        mosaic(
          'Three crews=fish 40x20',
          'laid 96',
          'The last few stones are missing, and nobody has said a word',
        ),
      ),
      page(
        'Round up without a comma',
        `So you need to round up, and there’s an old trick for it that works with whole numbers: first add one less than the size of a crew, then divide.`,
        dial(
          'Stones',
          '192|193|*200|256|257',
          (n) =>
            `For {} stones: ${n} + 63 is ${n + 63}, and divided by 64, that’s **${Math.floor((n + 63) / 64)} crews**. Without the trick, it would be ${Math.floor(n / 64)}.`,
          (n) =>
            waffle(
              `Stones:${Math.round((100 * n) / (64 * Math.floor((n + 63) / 64)))}|Nothing to do:${100 - Math.round((100 * n) / (64 * Math.floor((n + 63) / 64)))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'The people who are too many',
        `Now the last crew has 56 people without a stone. They don’t know that. They follow the sheet, and the sheet says: lay your stone at place i. So they lay it beyond the end of the wall.

In memory, there’s always something beyond the end. Maybe it’s another picture, maybe a list of prices. It’s overwritten, and the program goes on as if nothing had happened. This is called writing [[out of bounds]], and it’s among the worst mistakes there are, because it shows up in quite another place.`,
        strip('stone 198|stone 199|price list|price list|price list', [2, 3, 4], '198|199|200|201|202'),
      ),
      page(
        'One line that saves you',
        `The cure is so short that you can write it without thinking. Everybody looks first whether their stone exists. Tap the sentence and see who does what.`,
        choose(
          'thread 7|thread 199|thread 200|thread 255',
          [
            'With `if (i < n)`, {} asks: is 7 less than 200? Yes, so it lays its stone.',
            'With `if (i < n)`, {} asks: is 199 less than 200? Yes. This is the last stone of the wall.',
            'With `if (i < n)`, {} asks: is 200 less than 200? No. It does nothing and waits for the others.',
            'With `if (i < n)`, {} asks: is 255 less than 200? No. It has come along for nothing, and that’s fine.',
          ],
          (i) =>
            crew(
              [
                'Crew 0:7:lays stone 7',
                'Crew 3:7:lays stone 199',
                'coral# Crew 3:8:does nothing',
                'coral# Crew 3:31:does nothing',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Is that a waste?',
        `56 of 256 people do nothing. That’s 22%, and it looks bad. But with a real wall, the sum is different: for eight million stones, the last crew is one of 129,600. Nobody will ever measure these few idle hands.

So don’t try to be clever here. Round up, check the edge, done. These two things belong together. Whoever rounds up and forgets the check has traded a small mistake for a large one.`,
        cheat(
          'Two lines that belong together',
          'Blocks: (n + size - 1) / size|In the kernel: if (i < n) …|Without the first: The end is missing|Without the second: Somebody else’s memory breaks',
        ),
      ),
    ],
  ),
  1872: lesson(
    [
      page(
        'Two houses, two warehouses',
        `The office has its own shelves, and the hall has its warehouse. They’re two different buildings. A stone that lies in one of them isn’t in the other, even if it looks exactly the same.

In a computer, that’s [[host memory]] for the CPU and [[device memory]] for the GPU. Before a kernel can do anything, its numbers have to be on the right side. And its result stays there until somebody picks it up.`,
        wire(
          'Office:0:0|Its shelves:0:1|Hall:2:0|Warehouse:2:1',
          '0<>1 reads and writes|2<>3 reads and writes|1<>3 by truck',
          [1, 3],
        ),
      ),
      page(
        'Four steps, always the same',
        `Nearly every program with a GPU has the same shape. Once you know it, you’ll recognize it everywhere, even in a library with 100,000 lines.`,
        walk(
          'Get a room=`cudaMalloc` asks for space on the GPU and tells you where it is. It’s empty, but nobody has swept it: old numbers are still lying around.|Bring the numbers=`cudaMemcpy` with `cudaMemcpyHostToDevice` loads the truck. The office keeps its own copy.|Do the work=`lay<<<blocks, threads>>>(wall)` starts the crew. It only changes what’s in the hall.|Take the result back=`cudaMemcpy` with `cudaMemcpyDeviceToHost`. Now both sides have the new numbers. With `cudaFree`, you give the room back.',
          (i) =>
            table(
              'Office,' +
                (i < 3 ? '1,2,3,4' : '2,4,6,8') +
                '/Hall,' +
                ['?,?,?,?', '1,2,3,4', '2,4,6,8', '2,4,6,8'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'An address isn’t a stone',
        `In C, \`int* wall\` is a [[pointer]], and a pointer is nothing but a note with an address on it. “Shelf 4,711.” The trouble is that the note doesn’t say which house it’s about.

If the office goes to its own shelf 4,711 with a note from the hall, there’s nothing there, or something else. On a real machine, the program crashes with a [[segmentation fault]]. The other way around, a kernel that gets an address of the office can’t find anything either.`,
        story(
          'Tove has a note=It says: shelf 4,711. Tove got it from cudaMalloc.|Tove goes to the shelf=But in the office, where shelf 4,711 is something else.|Crash=The program stops. The note was fine, only the house was wrong.',
        ),
      ),
      page(
        'Can’t the machine do it?',
        `It can. With \`cudaMallocManaged\`, you get an address that works in both houses. When the crew touches a piece that’s still in the office, the hardware stops, fetches that piece and goes on. It’s called [[managed memory]], and it’s wonderful for a first version.

You don’t save the trip, though. You only don’t see it anymore. If both sides touch the same piece all the time, it travels back and forth, and the program gets slow for no visible reason.`,
        flip(
          'By hand=More to write, but you see every trip, and you decide when it happens.',
          'Managed=One address for both sides. The trips are hidden, and small ones add up.',
          code(
            'cudaMemcpy(there, here, …);\nlay<<<4, 64>>>(there);\ncudaMemcpy(here, there, …);',
            [0, 2],
          ),
          code('lay<<<4, 64>>>(wall);\ncudaDeviceSynchronize();\nprintf("%d", wall[0]);', [2]),
        ),
      ),
    ],
    [
      page(
        'A small habit that helps',
        `Give your addresses names that tell the house. Many people write \`wall_h\` for the host and \`wall_d\` for the device. Others say \`here\` and \`there\`, as in our program.

That sounds like a trifle. But the compiler can’t tell the two apart, because both are just \`int*\`. The name is the only thing that will warn you, or whoever reads your code next year.`,
        code(
          `int here[4] = {1, 2, 3, 4};      // in the office
int* there;                      // will be in the hall
cudaMalloc(&there, sizeof(here));

lay<<<1, 4>>>(there);            // looks right
lay<<<1, 4>>>(here);             // now you can see it`,
          [5],
        ),
      ),
    ],
  ),
  1873: lesson(
    [
      page(
        'The slip goes through the hatch',
        `Between office and hall, there’s a hatch in the wall. Tove writes a slip, pushes it through and goes back to the desk. That takes a few microseconds. Whether the crew needs a millisecond or an hour for it, Tove doesn’t notice.

A kernel start works exactly like this. It’s [[asynchronous]]: the line with \`<<<…>>>\` only hands over the order. The next line of your program runs right after it, while the crew is just picking up the tools.`,
        shifts(
          'Office:0-1 slip;1-8 other work|Crew:1-7! lays stones',
          'ms',
          '',
          'The office doesn’t wait',
        ),
      ),
      page(
        'Why that’s a good thing',
        `Both have something to do, at the same time. If the office waited after every slip, it would have nothing to do most of the time, and so would the crew: between two slips, the hall would be empty.`,
        flip(
          'Waiting after each slip=Hand over, wait, prepare the next one, hand over, wait. There’s a gap between two jobs every time.',
          'Slips in advance=The office prepares while the crew works. The next slip already lies in the hatch when they’re done.',
          shifts(
            'Office:0-1 ;1-4? waits;4-5 ;5-8? waits;8-9 ;9-12? waits|Crew:1-4! ;5-8! ;9-12! ',
            'ms',
            '',
            '',
            12,
          ),
          shifts('Office:0-1 ;1-2 ;2-3 ;3-10 other work|Crew:1-4! ;4-7! ;7-10! ', 'ms', '', '', 12),
        ),
      ),
    ],
    [
      page(
        'Until somebody looks',
        `It goes well as long as nobody wants to see the result. If you do want it, you have to wait first. There are three ways to do that, and one of them has been helping you without your noticing.

A normal \`cudaMemcpy\` waits on its own until all the slips before it are done. That’s why simple programs are right although nobody has thought about it. As soon as you use the quick version, \`cudaMemcpyAsync\`, the waiting is up to you.`,
        table(
          'Call,What it waits for/cudaMemcpy,everything before it/cudaDeviceSynchronize,until the hall is empty/cudaStreamSynchronize,one line of orders/cudaMemcpyAsync,nothing',
        ),
      ),
      page(
        'Wait late, not early',
        `The simple solution is to wait after every single slip. Then everything is right, and you’ve given away the best part. It’s better to push the waiting back as far as you can, up to the line that really needs the result.`,
        race(
          'Wait at once:110|Wait late:70',
          'µs',
          'The same work in both cases: 60 for the crew, 40 for the office, and a few for the slip and for looking.',
        ),
      ),
    ],
    [
      page(
        'Mistakes arrive late, too',
        `There’s one more thing you should know, because it confuses everybody at first. If something goes wrong in the kernel, the office is already somewhere else. So the error is reported by the next line that happens to talk to the GPU, and that line is often perfectly innocent.

When you’re looking for a mistake, set \`CUDA_LAUNCH_BLOCKING=1\`. Then the office waits after every slip. It’s slow, but the error shows up where it was made.`,
        steps('Start kernel A, which has a bug|Start kernel B|Copy the result|“Error!”, says the copy'),
      ),
    ],
  ),
  1874: lesson(
    [
      page(
        'Memory is a long line',
        `You see a wall with rows and columns. Memory doesn’t. It only knows one long line of places, numbered from 0 to the end. So the wall has to be rolled out: first the top row, behind it the second one, then the third.

This way of storing it is called [[row-major order]], and C uses it. Fortran and a few math libraries do it the other way around, column after column. Neither is wrong. But both sides have to know which one is meant.`,
        tables('Each stone’s place in the line:3x4:row 1:=0 1 2 3 4 5 6 7 8 9 10 11'),
      ),
      page(
        'Down is far, right is near',
        `One step to the right is one place further in the line. One step down is a whole row further. That sounds harmless, but it’s going to be the most important thing in unit 4.`,
        choose(
          'right|down|down and right|left',
          [
            'On a wall that’s 48 wide, the neighbor to the {} is 1 place away.',
            'On a wall that’s 48 wide, the neighbor {} is 48 places away.',
            'On a wall that’s 48 wide, the neighbor {} is 49 places away: one row and one more.',
            'On a wall that’s 48 wide, the neighbor to the {} is 1 place back. In the first column, that’s the end of the row above!',
          ],
          (i) =>
            strip(['i|i + 1', 'i|…|i + 48', 'i|…|i + 48|i + 49', 'i - 1|i'][i], [[1], [2], [3], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'There and back',
        `From x and y to the place in the line, you know the formula: y times the width, plus x. The way back is just as short. Divide the place by the width, and you have the row. What’s left over is the column.

You’ll need it whenever a block has been started in one line but works on a picture. And if a picture tips over or shows three pale copies next to each other, you know where to look first.`,
        cheat(
          'Four little formulas',
          'Place: y * wide + x|Row: i / wide|Column: i % wide|Neighbor below: i + wide',
        ),
      ),
      page(
        'Sometimes the rows are longer',
        `Images often have rows that are a bit longer in memory than on the screen. A few empty places are added at the end, so that each row starts at a round address. The full length is called [[pitch]] or stride.`,
        flip(
          'What you see=60 stones per row.',
          'What’s in memory=64 places per row, and the last 4 are empty. So the formula is y * 64 + x, not y * 60 + x.',
          mosaic('fish 30x12', 'gray'),
          strip('60 stones|4 empty|60 stones|4 empty', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'Write it once',
        `The formula is easy, and still people get it wrong all the time, at two in the morning, in the 14th place where it’s needed. So write a tiny function for it and use that everywhere.

With \`__device__\` in front, a function belongs to the GPU and can be called inside a kernel. It costs nothing, because the compiler puts its content right into the place where you use it.`,
        code(
          `__device__ int at(int x, int y) {
  return y * WIDE + x;
}

wall[at(x, y)] = old[at(x, y + 1)];`,
          [1],
        ),
      ),
    ],
  ),
  1875: lesson(
    [
      page(
        'Many names for a crew',
        `CUDA only runs on cards from one company. Everybody else has the same idea and other words for it. If you read “work-group” or “threadgroup” somewhere, don’t be scared. It’s a block.

It gets confusing when the same word means different things. In CUDA, “local memory” is private memory of a thread that has been moved far away. In OpenCL, “local memory” is the shelf in the room, which CUDA calls shared. If you’re not sure, look at who can see it.`,
        table(
          'CUDA,OpenCL,WebGPU/thread,work-item,invocation/block,work-group,workgroup/warp,sub-group,subgroup/shared,local,workgroup',
        ),
      ),
      page(
        'Who runs what',
        `Which language you need depends on where your program should run. Tap through them. For a first course, it hardly matters, because the thinking is the same.`,
        parts(
          'grid',
          'CUDA=Only for NVIDIA. The oldest, with the most libraries, and that’s why nearly everybody in machine learning uses it.|HIP=By AMD, and on purpose nearly word for word like CUDA. Often a tool can translate a program on its own.|Metal=For Macs, iPhones and iPads.|WebGPU=For the browser. One program for all cards, but with fewer special features.|OpenCL and SYCL=Open standards by a group of companies. They run on GPUs, processors and special chips.',
        ),
      ),
    ],
    [
      page(
        'What’s different after all',
        `The languages are alike, but the machines aren’t quite. A crew has 32 people at NVIDIA. At AMD, it’s 64 on the cards for data centers and mostly 32 on the ones for games. In the browser, you often don’t know in advance.

So don’t write 32 into your program in twenty places. Ask for the size, or write the kernel so that it doesn’t matter. A block with 64 threads is a good start on nearly every machine.`,
        compare(
          'Crews of 32=Two crews, all of them busy.',
          'Crews of 64=One crew, all of them busy.',
          crew('Crew 0:0-31|sun# Crew 1:32-63', '', 64),
          crew('Crew 0:all', '', 64),
        ),
      ),
      page(
        'You don’t always have to write kernels',
        `Most people who use a GPU never write one. In Python, a line like \`a @ b\` multiplies two huge tables, and a library picks a kernel that experts have polished for years.`,
        walk(
          'Use a finished tool=PyTorch, a video editor, a game engine. You don’t notice the GPU at all.|Use a library=cuBLAS for tables, cuDNN for networks, CUB for sorting and sums. You call it, and somebody else has written the kernel.|Write in Python=With Numba, CuPy or Triton, you write kernels that look like Python.|Write your own kernel=In CUDA C++ or another language. This is where you learn why all the others work the way they do.',
          (i) =>
            code(
              [
                'model.to("cuda")',
                'c = a @ b',
                '@cuda.jit\ndef lay(wall): …',
                '__global__ void lay(int* wall) { … }',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Take the ideas along',
        `Languages come and go. In ten years, the one you’re using may have another name. What stays is the shape of the machine underneath, and that has hardly changed since 2007.

There’s a crowd that works in small crews. The crews have a table in their room, and a long way to the warehouse. Whoever has understood that can read a kernel in any of these languages within an afternoon.`,
        tiles(
          'Thread=One pair of hands with a number.|Block=A room with a table. People can wait for each other.|Grid=The whole order.|Kernel=The sheet that everybody reads.',
        ),
      ),
    ],
  ),
  1876: lesson(
    [
      page(
        'The first real job',
        `The mayor has seen the design and finds the edges a bit hard. Could it be softer? In image editing, that’s called a [[blur]], and it’s the first kernel of many people that does something useful.

The recipe: each stone looks at itself and its eight neighbors, adds up the nine colors and divides by nine. Where all nine are blue, blue stays. Only where two colors meet, something in between comes out.`,
        mosaic('Before=fish 48x30; After=fish 48x30', 'laid 100; blur 2'),
      ),
      page(
        'What to look out for',
        `Everything from this unit is in this one job. Go through it as if you were thread 7 of block 3.`,
        walk(
          'Who am I?=Work out x and y from the block and the thread.|Who are my neighbors?=Two short loops, from x - 1 to x + 1 and from y - 1 to y + 1.|Do they exist?=At the edge, some of them don’t. Skip them, and count how many you’ve really added.|Where do I read, where do I write?=Read from the old wall and write to the new one. Otherwise, some neighbors would already be blurred.',
          (i) =>
            [
              formula('3:my block|×|48:stones per row|+|7:my number|=|151:my place'),
              crew('Row above:2-4|Mine:2-4|Row below:2-4', '', 7),
              crew('Row above:|Mine:0-1|Row below:0-1', '6 that are there become 4 in a corner', 7),
              strip('old wall|→|new wall', [2]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Why two walls',
        `Suppose there’s only one wall, and thread 100 is quicker than thread 101. Then 101 reads a neighbor that has already been blurred and blurs it once more. The next time, it’s the other way around, and the picture looks slightly different.

With two walls, that can’t happen. The old one is only read, the new one is only written. If you want several rounds, swap the two addresses after each one. No stone has to be moved for that.`,
        wire('Old wall:0:0|Kernel:1:0|New wall:2:0', '0>1 only read|1>2 only written', [1]),
      ),
      page(
        'One recipe, a hundred effects',
        `If the neighbors don’t all count the same, the same kernel suddenly does something else. The little table of weights is called a [[convolution kernel]], and it has nothing to do with the kernel that you start, except for the name.`,
        choose(
          'all 1|center 9, others -1|center 8, others -1',
          [
            'With {}, the picture gets softer. That’s the average.',
            'With {}, it gets sharper: whatever differs from its neighbors is made to differ even more.',
            'With {}, only the edges are left, because in a plain area, everything cancels out.',
          ],
          (i) =>
            tables(
              'Weights:3x3:cell 1 1:=' +
                ['1 1 1 1 1 1 1 1 1', '-1 -1 -1 -1 9 -1 -1 -1 -1', '-1 -1 -1 -1 8 -1 -1 -1 -1'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What you can do now',
        `You’ve written a kernel that finds its place, checks the edges, reads neighbors and stays correct no matter who’s quicker. That’s the skeleton of a photo filter, a weather model and a layer in a neural network that sees.

So far, we’ve pretended that every thread is a person of its own who does as they like. That’s not quite true. Thirty-two of them follow one single voice, and in the next unit, you’ll hear it.`,
        labels(
          'stack',
          'Number=Block times size plus thread.|Edge=Round up, and check whether the place exists.|Two houses=Bring it, work, take it back.|Two walls=Read the old one, write the new one.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
