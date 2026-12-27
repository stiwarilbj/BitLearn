import {
  cheat,
  choose,
  code,
  columns,
  compare,
  crew,
  dial,
  flip,
  formula,
  labels,
  lengths,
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
  trolley,
  versus,
  walk,
  waffle,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1885: lesson(
    [
      page(
        'Three places for a stone',
        `Lio has a stone in a pocket. It’s in the hand before Nuri has finished the word. In the middle of the room, there’s a shelf that the whole block shares, and that takes a few steps. Everything else is in the warehouse across the yard, and whoever goes there can have a coffee on the way.

A GPU is built like this. There are [[registers|register]] for each thread, [[shared memory]] for each block, and [[global memory]] for everybody. The further away it is, the more fits in.`,
        nest(
          'Warehouse: 80 GB for the whole chip|Shelf: 228 KB for one room|Pocket: about 1 KB for one person',
          2,
        ),
      ),
      page(
        'If a beat were a second',
        `Computer times are hard to feel. So let’s stretch them, and one beat of the chip becomes one second. How long does Lio have to wait for a stone then?`,
        choose(
          'pocket|shelf|warehouse|office',
          [
            'A look at the {} takes 1 second.',
            'A look at the {} takes about half a minute.',
            'A walk to the {} takes 8 to 10 minutes.',
            'A delivery from the {} by truck takes more than 5 hours.',
          ],
          (i) =>
            columns(
              [
                'Pocket:1|Shelf:30',
                'Pocket:1|Shelf:30',
                'Shelf:30|Warehouse:560',
                'Warehouse:560|Office:20000',
              ][i],
              ' s',
            ),
        ),
      ),
    ],
    [
      page(
        'Where things end up on their own',
        `If you simply write \`float sum\`, the compiler puts it in a pocket. If it runs out of pockets, it takes the warehouse, and you only notice because everything gets slow. With \`__shared__\` in front, the list lies on the shelf. And everything that’s come in through an address, such as \`float* wall\`, lies in the warehouse.

So you decide on it with every line, whether you think about it or not.`,
        code(
          `__global__ void lay(float* wall) {   // warehouse
  __shared__ float tile[256];        // shelf
  float sum = 0;                     // pocket
  sum += wall[0];                    // a long walk
}`,
          [3],
        ),
      ),
      page(
        'Who may look into it?',
        `The places also differ in who can see them. That’s just as important as the speed, because sooner or later, your threads want to exchange something.`,
        walk(
          'Pocket=Only the thread itself. Not even the neighbor in the same crew can look inside.|Shelf=All threads of the block. When the block goes home, the shelf is cleared.|Warehouse=All blocks, and the CPU can send a truck there. It’s the only place where a result survives the kernel.',
          (i) =>
            crew(
              ['coral# Who can see it:5', 'sun# Who can see it:0-7', 'blue# Who can see it:all'][i],
              ['One thread', 'One block', 'Everybody'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The rule that never gets old',
        `Fetch it once, keep it close, use it often, and bring it back once. That’s the whole art, and there’s nothing more to it, only many ways to forget it.

When you read a kernel, count the trips. Every bracket behind an address from outside, such as \`wall[i]\`, is a walk across the yard. If the same one is written there twice, you’ve found the first thing to improve.`,
        cheat(
          'Three questions for every value',
          'How often do I need it? Often means close|Who else needs it? The block means shelf|Does it have to survive? Then the warehouse, once at the end',
        ),
      ),
    ],
  ),
  1886: lesson(
    [
      page(
        'Nobody carries a single stone',
        `The way across the yard takes so long that nobody goes for one stone. A trolley goes, with 32 of them on it. They’re always the ones that stand side by side in the warehouse: 0 to 31, 32 to 63 and so on. You can’t order 5 to 36.

On the chip, that’s a [[cache line]] of 128 bytes. It has four trays with 32 bytes each, and if only one tray is needed, only that one is filled.`,
        trolley(
          'A full trolley:0-31:128 bytes|Only one tray:8-15:32 bytes',
          'Each square is a number with 4 bytes',
        ),
      ),
      page(
        'What a crew of 32 orders',
        `When Nuri calls “fetch”, 32 people say which stone they want. The hardware looks through the list and sums it up: how many trolleys and trays does it take? It’s called [[coalescing]], because many small wishes become a few large orders.`,
        dial(
          'Places to the next stone',
          '*1|2|4|8',
          (n) =>
            `From one person to the next, it’s {} places. So the crew needs **${4 * n} trays**, and ${Math.round(100 / n)}% of what’s on them is used.`,
          (n) =>
            trolley(
              Array.from(
                { length: Math.min(n, 4) },
                (_, k) => `Trolley ${k + 1}:0-31${n > 1 ? '/' + n : ''}:`,
              ).join('|'),
              n > 4 ? 'And four more like these' : '',
            ),
        ),
      ),
    ],
    [
      page(
        'The happiest line in the world',
        `Which kernel does it best? The simplest one that exists: \`wall[i]\`, with \`i\` as your own number. Thread 0 takes stone 0, thread 1 stone 1, and all 32 of them empty one trolley down to the last piece.

It gets bad when the place depends on something that nobody knows in advance, such as \`wall[order[i]]\`. Then each person may need a tray of their own. In the worst case, 32 trays with eight stones each have to come, and only 32 stones are used.`,
        trolley(
          'Place i:0-31|Place 4 × i:0-31/4|Somewhere:3 17 26',
          'Three ways to order, and what’s used of one trolley',
        ),
      ),
      page(
        'Start where a trolley starts',
        `Even with stones in a row, something can go wrong. If your row begins at place 5, it reaches over two trolleys and five trays, although four would do.`,
        flip(
          'From place 0=One trolley, four trays, all of them full.',
          'From place 5=Two trolleys and five trays. The first and the last one are only partly used.',
          trolley('Trolley 1:0-31', ''),
          trolley('Trolley 1:5-31|Trolley 2:0-4', ''),
        ),
      ),
    ],
    [
      page(
        'Why this matters so much',
        `Nobody calls it an error. A kernel that uses one stone in eight gives the right result, and the display says that the GPU is busy at 100%. It’s only eight times as slow as it could be, and you’ll never find out if you don’t look.

So after the question about the \`if\`, that’s the second one to ask about every kernel: do 32 neighbors in the crew also want 32 neighbors in the warehouse?`,
        columns(
          'Side by side:128|Every second:256|Every eighth:1024',
          ' B',
          'What’s moved for 32 stones that are needed',
        ),
      ),
    ],
  ),
  1887: lesson(
    [
      page(
        'A folder for each stone',
        `Lio is a tidy person and has made a folder for every stone: where it lies, how large it is, its red, its green, its blue. If you want to know everything about stone 17, you take folder 17. That’s how people think, and it’s how most programs are written.

Then Tove calls: “The red is too weak. A bit more of it, everywhere!” Now Lio needs one number from each of eight million folders.`,
        strip('x|y|size|red|green|blue|kind|age|x|y|size|red', [3, 11]),
      ),
      page(
        'Take the same data apart',
        `The other way is to make one long list per fact. All reds side by side, then all greens. It’s the same data, and it takes up the same space.`,
        flip(
          'One box per stone=x, y, size, red, green, blue, kind, age. Then the next stone. It’s called an array of structures.',
          'One box per fact=All x, then all y, then all sizes, all reds. It’s called a structure of arrays.',
          tables('8 facts for 4 stones:4x8:col 3', '', 'Red is in every row once'),
          tables('4 stones for 8 facts:8x4:row 3', '', 'Red is one row'),
        ),
      ),
    ],
    [
      page(
        'What the trolley thinks of it',
        `If a crew reads red from the folders, eight trolleys have to come, and seven eighths of the load ride along for nothing. From the long list, it’s one trolley, and it’s used completely.

People shorten the two to [[AoS]] and [[SoA]]. On a CPU, the folder is often fine, because one person looks at one stone and needs several facts about it. A crew looks at 32 stones and needs the same fact about all of them.`,
        trolley('Folders:3 11 19 27:4 of 32 are red|A list of reds:0-31:all of them are red', ''),
      ),
      page(
        'Something in between',
        `Do you always need red, green and blue together? Then you can cut the lists into short pieces: 32 reds, 32 greens, 32 blues, and then the next 32 stones.`,
        parts(
          'row',
          '32 reds=One full trolley.|32 greens=One more full trolley, right next to it.|32 blues=And a third one. Everything about these 32 stones lies close together.|32 reds=Here, the next 32 stones begin.',
        ),
      ),
    ],
    [
      page(
        'Decide it before you start',
        `The packing isn’t a detail for the end. It’s in every line of every kernel, and changing it later means touching all of them.

So ask at the start: which facts do my kernels need together? If they’re always all needed, folders are fine. If most kernels only want one or two, take lists. And if you’re not sure, take lists. That’s what nearly all GPU libraries do.`,
        table(
          'What the kernels need,Folders,Lists/One fact of many,bad,good!!/All facts at once,good!!,good!!/One stone here and there,good!!,bad',
        ),
      ),
    ],
  ),
  1888: lesson(
    [
      page(
        'What your teacher told you',
        `If you’ve ever learned C, you’ve heard this: go through a table row by row, never column by column. It’s true. The next number in the row is already there, because it has come along with the last one.

It’s good advice for one person who does one thing after the other. Now there are 32 people in front of Nuri, and all of them reach out at the same moment.`,
        mosaic('rows 32x8', 'laid 40', 'One person, one row after the other'),
      ),
      page(
        'Everybody in their own row',
        `The obvious way is to give everyone a row. Thread 0 takes row 0, thread 1 takes row 1. Each of them follows the good advice, and the crew as a whole does the worst thing possible.`,
        flip(
          'Each a row=At one call, 32 people take one stone from 32 rows. That’s 32 different trays.',
          'Each a column=At one call, 32 people take 32 stones from one row. That’s one trolley.',
          tables('One call:8x8:col 0', '', 'Eight people, eight rows'),
          tables('One call:8x8:row 0', '', 'Eight people, one row'),
        ),
      ),
    ],
    [
      page(
        'Look at one call, not one person',
        `Here’s the trick for your head. On a CPU, you follow one person through time: what do they need next? On a GPU, you freeze time and look along the crew: what do all 32 need right now?

If those 32 stones are side by side, it’s good, even if each person jumps far ahead for their next one. So the inner loop may jump. The crew mustn’t.`,
        versus(
          'CPU: follow one person; the next stone; should be close',
          'GPU: freeze one call; the neighbor’s stone; should be close',
        ),
      ),
      page(
        'Which formula does it?',
        `Say \`me\` is the number of the thread and \`k\` counts the loop. Look at what’s added alone, without a factor. That’s what runs through neighbors.`,
        choose(
          'me * 64 + k|k * 1024 + me',
          [
            'In {}, the loop stands alone. The next round is close, the neighbor is 64 places away. Good for a CPU.',
            'In {}, the thread stands alone. The neighbor is close, the next round is 1,024 places away. Good for a GPU.',
          ],
          (i) =>
            formula(
              [
                'me:the thread|×|64:far apart|+|k:side by side',
                'k:the round|×|1024:far apart|+|me:side by side',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Turning the table costs once',
        `What if the table comes from somebody else, and it’s the wrong way around? Then you can turn it, with a kernel of its own. We’ll build it at the end of this unit.

It takes about as long as reading the table twice. If you only go through it once, it isn’t worth it. But often, the same table is used a hundred times. Then you pay once and win 99 times.`,
        lengths(
          'Turn it once:2|100 times the wrong way:800|100 times the right way:100',
          '',
          'Trips to the warehouse, compared with one good pass',
        ),
      ),
    ],
  ),
  1889: lesson(
    [
      page(
        'Eight people, one stone',
        `Lio wants to smooth out a row. Every stone looks at its 16 neighbors, and that’s 17 trips per person. But the person next to Lio needs 16 of the same stones. And the next one 15.

If everybody goes alone, the same stone is carried across the yard 17 times. In between, it’s always put back, because nobody has said that somebody else might need it, too.`,
        crew(
          'Lio needs:0-16|sun# The neighbor needs:1-17|leaf# The next one needs:2-18',
          'The same stones, three times',
        ),
      ),
      page(
        'The table in the middle',
        `There’s a shelf in each room for exactly that. With \`__shared__\`, you reserve a place on it, and everybody in the block can put things there and take them. It works in four steps.`,
        walk(
          'Reserve=`__shared__ float shelf[80];` There’s one shelf for the block, not one for each thread.|Bring=Each person fetches one stone from the warehouse and puts it on the shelf.|Wait=`__syncthreads();` Nobody continues until everybody has put their stone down.|Use=Now everybody takes what they need from the shelf, as often as they like.',
          (i) =>
            crew(
              [
                'Shelf:',
                'sun# Shelf:0-6 9-14 17-27',
                'leaf# Shelf:all',
                'leaf# Shelf:all|coral# Lio takes:3-19',
              ][i],
              ['Empty', 'Some are still on their way', 'Now it’s complete', ''][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Don’t forget the edge',
        `The person at the end of the block looks at neighbors who belong to the next block. So the block has to fetch a little more than its own share: its tile, plus an edge all around. Such an edge is often called a [[halo]].

It’s the price for working in blocks. With small tiles, it’s mostly edge. The larger the tile, the less it matters. But a block only has 1,024 threads, and the shelf is small.`,
        columns(
          '4 × 4:6.3|8 × 8:3.1|16 × 16:1.9|32 × 32:1.4',
          '',
          'Stones fetched for each stone that’s laid, if everybody looks 3 places far',
        ),
      ),
      page(
        'Doesn’t a cache do that for me?',
        `Partly. There’s an automatic cache in the same room, and on today’s chips, it even shares its space with the shelf. If a stone is asked for twice in a short time, it’s often still there.`,
        flip(
          'Cache=It works on its own, but you can’t rely on it. When there’s a crowd, your stones may be thrown out right before you need them.',
          'Shelf=You have to say what goes there. In return, it stays until the block is done, for sure.',
          strip('?|stone 7|?|stone 3', [1, 3]),
          strip('stone 0|stone 1|stone 2|stone 3', [0, 1, 2, 3]),
        ),
      ),
    ],
    [
      page(
        'Where you’ll meet it',
        `Blurring pictures, simulating heat, multiplying tables, counting colors: nearly every kernel that got quick has a shelf inside. In OpenCL, it’s called local memory, and in the browser, it’s \`var<workgroup>\`.

One warning: what you take there reduces how many blocks fit into the room. 16 KB is generous. With 100 KB, only two blocks fit, and Nuri gets bored again.`,
        cheat(
          'The shelf',
          'Reserve: __shared__ float shelf[80];|Fill: One trip per thread|Wait: __syncthreads();|Lifetime: Until the block is done|Size: Up to 228 KB per room on an H100',
        ),
      ),
    ],
  ),
  1890: lesson(
    [
      page(
        'Two questions about a road',
        `How long does one trip take? And how much arrives per hour? People mix these two up all the time, and yet they have nothing to do with each other. A ship across the ocean takes three weeks and brings 20,000 containers.

The memory of a graphics card is such a ship. Its [[bandwidth]] is enormous: 3,350 GB per second for an H100, about 40 times as much as an ordinary PC. Its [[latency]] is worse than the PC’s. The very first number takes longer to arrive.`,
        table('Memory of,One trip,Per second/a desktop PC,90 ns!!,90 GB/an H100,330 ns,3350 GB!!'),
      ),
      page(
        'Build it wide',
        `How do you make a road that wide? Not with quicker cars, but with more lanes. The memory chips are stacked on top of each other, right next to the processor, and each stack has 1,024 wires. It’s called [[HBM]], for high-bandwidth memory.`,
        dial(
          'Stacks',
          [1, 6, 5],
          (n) =>
            `{} stacks with 1,024 wires each are **${(n * 1024).toLocaleString('en-US')} lanes**. A memory stick in a PC has 64.`,
          (n) => ({
            art: 'crew' as const,
            wide: 32,
            say: 'Each place stands for 32 lanes',
            rows: Array.from({ length: n }, (_, k) => ({
              name: `Stack ${k + 1}`,
              on: Array.from({ length: 32 }, (_, i) => i),
              tone: ['blue', 'coral', 'leaf', 'sun', 'plum', 'blue'][k],
              say: '',
            })),
          }),
        ),
      ),
    ],
    [
      page(
        'Who fills all these lanes?',
        `If a trip takes 330 nanoseconds and 3,350 bytes can leave in each of them, there’s room for 1.1 million bytes on the road at the same time. To use it fully, you need that many bytes in orders that are open at the same moment.

With one number of 4 bytes per thread, that’s about 276,000 threads. And how many fit in an H100? 270,336. That’s hardly a coincidence. The crowd in the hall is just large enough to keep this road full.`,
        formula('330 ns:one trip|×|3350:bytes per ns|=|1.1 MB:on the road'),
      ),
      page(
        'A chain is the worst case',
        `The opposite of a crowd is a treasure hunt: each note only says where the next one is. You can’t send anybody ahead, because nobody knows the way.`,
        race(
          'One after the other:330|All at once:0.33',
          'µs',
          'A thousand notes. As a chain, every trip has to wait for the one before. If all places are known, they go together.',
        ),
      ),
    ],
    [
      page(
        'Order early, order a lot',
        `What do you do with that? You can’t make a trip any shorter. But you can arrange your work so that nobody has to wait for a single one.

Avoid lists where each element points to the next. Work out all the places first, and then fetch everything at once. And if you only need one number from the warehouse, think about whether you couldn’t work it out again. For the time of one trip, a thread can do a few hundred sums.`,
        story(
          'Bad=Fetch, look, fetch, look, fetch. Every step waits for the one before.|Better=Work out all the places first.|Good=Fetch everything in one go, and talk to other crews in the meantime.',
        ),
      ),
    ],
  ),
  1891: lesson(
    [
      page(
        'A shelf with a will of its own',
        `Between the hall and the warehouse, there’s a storeroom that belongs to the whole building. Whatever comes from the warehouse is put down there for a while. If somebody else asks for it soon after, nobody has to cross the yard.

That’s the L2 [[cache]], with 50 MB on an H100. In each room, there’s a smaller one, L1. You don’t fill them yourself. They remember what’s been there lately, and when they’re full, the oldest goes out.`,
        wire('Room, L1:0:0|Building, L2:1:0|Warehouse:2:0', '0>1 not there?|1>2 not there either?', [1]),
      ),
      page(
        'One too many',
        `A cache looks like it would get a bit worse with every item that doesn’t fit. It doesn’t. If you go around in a circle, one item too many is enough.`,
        choose(
          '7 trolleys|8 trolleys|9 trolleys',
          [
            '{} on a shelf for 8: from the second round on, everything is there.',
            '{} on a shelf for 8: just enough. Everything is there.',
            '{} on a shelf for 8: number 9 throws out number 1. Then 1 is missing and throws out 2. Then 2 is missing. You never find anything.',
          ],
          (i) => waffle(['Found:100', 'Found:100', 'Found:0|Not there:100'][i]),
        ),
      ),
    ],
    [
      page(
        'Cut it into pieces',
        `Four coats of paint on a long wall. If you paint the whole wall four times, you fetch every pot four times. If you paint two meters four times, then the next two, each pot is fetched once.

It’s the same work in another order, and it’s called [[blocking]] or tiling. Whenever you go over the same data several times, ask yourself whether one round really has to be finished before the next one starts.`,
        shifts(
          'All at once:0-3 coat 1;3-6 coat 2;6-9 coat 3;9-12 coat 4|In pieces:0-4! piece 1;4-8! piece 2;8-12! piece 3',
          '',
          '',
          'Above, each coat needs every pot again. Below, the pots of one piece stay in the room',
          12,
        ),
      ),
      page(
        'Leave room for others',
        `On a CPU, a thread has its cache nearly to itself. Here, hundreds share a room, so there isn’t much left for each of them.`,
        dial(
          'Threads in the room',
          '32|256|1024|*2048',
          (n) =>
            `With {} threads in a room and 128 KB of cache, each one has **${(131072 / n).toLocaleString('en-US')} bytes**.`,
          (n) =>
            columns(
              `One on a CPU:1048576|One of ${n}:${131072 / n}`,
              '',
              'Bytes of cache for each thread',
            ),
        ),
      ),
    ],
    [
      page(
        'What it’s good for here',
        `So a cache in a GPU isn’t there to remember your things for later. It’s there because people of the same crew, or crews next to each other, want the same thing at nearly the same time. It catches repeated orders before they reach the road.

That’s also the way to use it: keep threads that need the same data close together, and do things one right after the other. If you need to be sure that something is still there, take the shelf.`,
        tiles(
          'L1=In every room. It’s small, and it catches what neighbors ask for.|L2=For the whole chip. All rooms share it.|Shelf=The part that you manage yourself.|Warehouse=Large and wide, and far away.',
        ),
      ),
    ],
  ),
  1892: lesson(
    [
      page(
        'The mayor’s idea',
        `“Could we have the fish standing up?” Of course. The picture has to be turned: what used to be a row becomes a column. In math, it’s called a [[transpose]], and it’s hidden in many things, from sound filters to neural networks.

As a kernel, it’s one line. As a job for the trolley, it’s the worst that can happen to you. If you read along the row, you write down the column. If you turn it around, you’ve only turned the problem around.`,
        mosaic(
          'Before=fish 32x32;After=fish 32x32',
          'laid 100;turn',
          'What used to be a row is now a column',
        ),
      ),
      page(
        'One side is always unhappy',
        `You could read along the rows, or you could read down the columns. Try both, and look at what leaves the room at the other end.`,
        flip(
          'Read rows=The crew reads one full trolley. Then every person writes into another row, and 32 trays leave with one stone each.',
          'Read columns=Now the writing is perfect. But for reading, 32 trays have to come, with one useful stone each.',
          trolley('In:0-31|Out:3', ''),
          trolley('In:3|Out:0-31', ''),
        ),
      ),
    ],
    [
      page(
        'Turn it on the table',
        `The way out goes over the shelf. A block takes a small square tile, 8 by 8 stones for example. It fetches eight full trays, puts them down in the room and turns them there, where every place is equally close. Then eight full trays leave.

Why eight? Because a tray holds eight stones. A tile must be at least as wide as a tray, in both directions. Then there’s no tray on either side that carries something nobody wants.`,
        tables(
          'Fetched by rows:4x4:row 1|Taken by columns:4x4:col 1',
          '→',
          'On the shelf, every place is equally near',
        ),
      ),
      page(
        'The unit in one kernel',
        `Everything that you’ve learned about the yard appears once more in this short job. Go through the four parts of it.`,
        walk(
          'Trolley=A tile has to be as wide as a tray, or air is moved.|Shelf=Turning needs a place where the direction doesn’t matter.|Wait=Nobody takes anything from the shelf before all 64 stones are there.|Wide road=All tiles are independent, so thousands of blocks can be on their way at the same time.',
          (i) =>
            [
              trolley('Tile:0-7:8 stones, one tray', ''),
              tables('On the shelf:4x4:col 2', '', ''),
              crew('leaf# Ready:0-20|coral# Still missing:21-31', ''),
              mosaic('fish 32x16', 'blocks 8x8'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The second sentence',
        `At the end of the last unit, there was one sentence: 32 people share one voice. Here’s its sister: 32 stones share one trolley. Nearly all the advice about quick kernels is one of these two in disguise.

Keep the crew together, and keep its stones together. Whoever does both is usually within reach of what the chip can do. In the next unit, the people get in each other’s way for the first time, because all of them want to reach into the same bowl.`,
        labels(
          'stack',
          'Pocket=For what you need all the time.|Shelf=For what the block shares.|Trolley=Always 32 stones, so take neighbors.|Tile=Small enough for the shelf, wide enough for the tray.',
        ),
      ),
    ],
  ),
} as Record<number, Told>
