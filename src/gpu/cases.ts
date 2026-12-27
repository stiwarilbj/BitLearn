import { money, n0, nice, per, type Case } from '../interview/model.ts'
import {
  cheat,
  code,
  columns,
  crew,
  mosaic,
  roof,
  shifts,
  sim,
  strip,
  table,
  tables,
  trolley,
  wire,
} from '../read/model.ts'

const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
const time = (s: number) =>
  s < 1e-6
    ? round(s * 1e9) + ' ns'
    : s < 1e-3
      ? round(s * 1e6) + ' µs'
      : s < 1
        ? round(s * 1000) + ' ms'
        : s < 90
          ? round(s) + ' s'
          : s < 5400
            ? round(s / 60) + ' min'
            : s < 172800
              ? round(s / 3600) + ' h'
              : s < 6.3e7
                ? n0(s / 86400) + ' days'
                : n0(s / 31557600) + ' years'
const room = (bytes: number) =>
  bytes < 1e6
    ? round(bytes / 1e3) + ' KB'
    : bytes < 1e9
      ? round(bytes / 1e6) + ' MB'
      : bytes < 1e12
        ? round(bytes / 1e9) + ' GB'
        : round(bytes / 1e12) + ' TB'
const large = (n: number) =>
  n < 1e6 ? n0(n) : n < 1e9 ? round(n / 1e6) + ' million' : round(n / 1e9) + ' billion'

// Nine interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Three programs and one shopping list',
    brief:
      'We’re a tax office, and three of our programs take too long. One adds up 40 million receipts. One turns 3 million scanned pages into text. And one finds the best tour for our twelve inspectors. Somebody wants to buy graphics cards for all of it, for $200,000. Should we sign that?',
    aim: 'Do you look at each job before you buy anything? And can you explain which kind of work a crowd is good at?',
    asks: [
      [
        'What happens with a single receipt, a single page, and a single tour?',
        'A receipt: add five numbers and compare. A page goes through a neural network. The tour gets a small change, we see if it’s better, and then comes the next change.',
        'Pages are perfect for a crowd. Receipts are too, but there’s hardly anything to do. And the tour is one long chain of decisions.',
      ],
      [
        'How long does each of them take today?',
        'The receipts take 40 minutes, the tour two hours, and the pages nine days. We have 64 cores.',
        'Then there’s really only one problem, and it’s the pages.',
      ],
      [
        'Where’s the data?',
        'The receipts are in the database, about 2 TB. The scans are on a network drive, 3 TB.',
        'For the receipts, the trip to the card would take longer than adding them up right there.',
      ],
      [
        'Who’s waiting for the results?',
        'The pages are urgent, once a month. For the other two, nobody even notices when they’re done.',
        'Once a month sounds like renting, not like buying.',
      ],
    ],
    dials: [
      { name: 'Million pages', min: 0.5, max: 20, step: 0.5, start: 3 },
      { name: 'Seconds per page on one core', min: 1, max: 60, step: 1, start: 17 },
      { name: 'A card against all 64 cores: times as fast', min: 2, max: 200, step: 1, start: 50 },
      { name: 'Percent that stays with the processor', min: 1, max: 60, step: 1, start: 10 },
    ],
    math: ([pages, each, times, rest]) => {
      const now = (pages * 1e6 * each) / 64,
        card = (now * (1 - rest / 100)) / times
      return [
        ['Today, with 64 cores', time(now)],
        ['The network, on the card', time(card)],
        ['Loading and unpacking, as before', time((now * rest) / 100)],
        ['At best, this gets faster by', `${round(100 / rest)} times`],
      ]
    },
    say: ([pages, each, times, rest]) => {
      const now = (pages * 1e6 * each) / 64,
        card = (now * (1 - rest / 100)) / times,
        other = (now * rest) / 100
      return other > card
        ? `The card would be done in ${time(card)}. But loading and unpacking still takes ${time(other)}, so the card would mostly wait. Before anyone buys a second one, I’d let the 64 cores load the next pages while the card is busy.`
        : `The card needs ${time(card)}, and that’s longer than everything around it. In that case, a better card or a second one really helps.`
    },
    plan: wire(
      'Scans:0:0|Unpack:1:0|GPU:2:0|Text:3:0|Receipts:0:1|Database:1:1|Route:2:1|One quick core:3:1',
      '0>1 3 TB|1>2 64 pages at once|2>3 every page|4>5 stay where they are|6>7 one step after another',
      [2],
    ),
    steps: [
      [
        'The pages get the card',
        'Three million pages, all treated the same way, and none of them needs another one. That’s what these cards are made for. I’d send 64 pages at once, so that the hall is full. And while the card’s working, the processor already unpacks the next ones. One card is enough for a start.',
        4,
        3,
      ],
      [
        'The receipts stay at home',
        'Adding five numbers takes less time than carrying them over. 2 TB through the slot of a card, that’s more than a minute just for the trip, and before that, they’d have to get out of the database. I’d write one good query and an index. If the database works with columns, that’s seconds.',
        6,
        4,
      ],
      [
        'The tour needs a quick mind',
        'Each change depends on whether the last one was good. A crowd can’t help with that, because everybody would wait for the one before. A single quick core does it best. If we want more, we start twelve different searches on twelve cores and take the best tour. For two hours at night, I wouldn’t even do that.',
        8,
        5,
      ],
    ],
    looks: [
      shifts(
        'Processor:0-3 pages 1–64;3-6 65–128;6-9 129–192|Card:3-5! 1–64;6-8! 65–128;9-11! 129–192',
        's',
        '',
        'One unpacks while the other one thinks',
      ),
      table(
        'Program,Items,Work for each,Card?/Pages,3 million,a lot,yes!!/Receipts,40 million,five sums,no/Route,one,a long chain,no',
      ),
      columns(
        'Pages:216|Tour:2|Receipts:0.7',
        ' h',
        'What takes how long today. There’s only one problem here',
      ),
    ],
    twists: [
      {
        name: '16,384 against 64',
        ask: 'But the card has 16,384 cores, and our server has 64. So it should be 256 times as fast, right?',
        weak: 'In theory, yes. In practice, a bit less.',
        strong:
          'They count differently. What’s called a core on a card is a single seat in a crew. A core in your server also does 16 or 32 numbers at once and runs twice as fast. If I add that up, your server gets about 12 trillion sums per second, and the card gets 80. So it’s around seven times, for ordinary sums. For a neural network, it’s more, because the card has special units for that.',
        at: [2, 7],
        look: columns(
          'The server:12|The card:82|The card, with tables:330',
          ' T',
          'Sums per second, on the box',
        ),
      },
      {
        name: 'The slow drive',
        ask: 'We’ve just looked: the network drive only gives us 100 MB per second.',
        weak: 'Then we take a faster card.',
        strong:
          'Then the card is the wrong place to look. 3 TB at 100 MB per second, that’s more than eight hours, no matter what’s at the other end. I’d copy the scans to a quick disk in the same machine during the day, while they’re coming in anyway. A disk like that costs less than $300. It’s the cheapest speed you’ll ever buy.',
        at: [0, 1],
        look: columns('Network drive:500|Disk inside:10', ' min', 'Only for reading 3 TB'),
      },
      {
        name: 'Rent or buy',
        ask: 'Let’s say we only do the pages. Do we buy a card then?',
        weak: 'Yes, that pays off in the long run.',
        strong:
          'You need it for about a day per month. If I rent a card for $3 an hour, that’s about $75 a month. A large one of your own costs around $30,000, plus somebody who looks after it. That would take you more than 30 years. The real question is a different one: may tax data leave the building? If it may not, I’d buy a gaming card for $2,000 and leave the rest of the money in the bank.',
        at: [2],
        look: table(
          'Way,In the first year/Rent for one day a month,$900/Buy a gaming card,$2 thousand/The offer on your desk,$200 thousand!!',
        ),
      },
    ],
    more: [
      [
        'What would you do in the first week?',
        'Take 1,000 pages, rent a card for an afternoon, and measure. Then I’d know the real numbers for loading, for unpacking and for the network, and I wouldn’t have to guess in front of your boss.',
      ],
      [
        'Will this still be right in three years?',
        'The numbers won’t be, the question will. Is it the same work for many things, are they independent, and is it enough work to be worth the trip? If all three are true, take a card.',
      ],
      [
        'What if the network makes mistakes when it reads a page?',
        'It will. It also tells us how sure it is. The least certain two percent go to a person, and the receipts check themselves: if the sum on the page doesn’t match the numbers above it, something was misread.',
      ],
    ],
    sheet: cheat(
      'Does this need a card?',
      'Many: Thousands of the same|Alone: Nobody needs the neighbor|Enough: More work than the trip|Chain of steps: One quick core|Close by: Compute where the data is|The rest: It sets the limit|Once a month: Rent it',
    ),
    model: sim(
      'truckride',
      {},
      'Make the trip pay off with at most *20* sums for each stone.',
      'win=1 sums<=20',
    ),
  },
  {
    title: 'Softer skin for 2,000 wedding photos',
    brief:
      'We make a program for photographers. One filter softens a picture and makes the colors warmer. For one photo with 24 million pixels, it takes nine seconds on the processor. A photographer drops 2,000 of them in and goes to bed. Please write this for the GPU, and tell us what can go wrong.',
    aim: 'Can you turn a loop into a kernel, and do you think of the edges, the sizes, and the way back?',
    asks: [
      [
        'What does each pixel need?',
        'The 81 pixels around it, nine by nine. Then a small formula for the color.',
        'It’s a stencil. Nobody has to wait for anybody, as long as I write into a second picture.',
      ],
      [
        'What happens at the edge of the photo?',
        'Hm. At the moment, it gets a little darker there. We’ve had complaints.',
        'So somebody adds up fewer pixels and still divides by 81. I can repair that right away.',
      ],
      [
        'Which cards do your customers have?',
        'Everything. Laptops, gaming computers, a lot of Macs.',
        'Then CUDA alone won’t do. The idea stays the same, but we need it in a language that runs everywhere.',
      ],
      [
        'What happens with the picture after that?',
        'It’s shown on the screen, and at the end, it’s saved.',
        'To show it, it doesn’t have to leave the card at all.',
      ],
    ],
    dials: [
      { name: 'Million pixels', min: 1, max: 100, step: 1, start: 24 },
      { name: 'Width of the soft spot', min: 3, max: 31, step: 2, start: 9 },
      { name: 'Trillion sums per second', min: 1, max: 80, step: 1, start: 10 },
      { name: 'GB per second in the card', min: 50, max: 1000, step: 10, start: 200 },
    ],
    math: ([mega, wide, tera, road]) => {
      const n = mega * 1e6
      return [
        ['All the sums', time((n * wide * wide * 6) / (tera * 1e12))],
        ['Everybody fetches all neighbors', time((n * wide * wide * 4) / (road * 1e9))],
        ['Across, then down', time((n * 2 * wide * 4) / (road * 1e9))],
        ['To the card and back', time((n * 8) / 12e9)],
      ]
    },
    say: ([mega, wide, tera, road]) => {
      const n = mega * 1e6,
        sums = (n * wide * wide * 6) / (tera * 1e12),
        fetch = (n * wide * wide * 4) / (road * 1e9),
        trip = (n * 8) / 12e9
      return fetch > trip && fetch > sums
        ? `Fetching the neighbors is the brake here, with ${time(fetch)}. If I soften across first and then down, each pixel needs ${2 * wide} values and not ${wide * wide}. The picture is the same.`
        : trip > sums
          ? `The trip to the card and back takes ${time(trip)}, which is more than the work itself. So all steps should happen on the card, with one trip in and one out.`
          : `On this card, the sums are the brake, with ${time(sums)}. Going across and then down helps here too, because it saves most of them.`
    },
    plan: wire(
      'Photo:0:0|Memory of the card:1:0|Soften across:2:0|Soften down:3:0|Warm colors:3:1|Screen:2:1|File:1:1',
      '0>1 one trip|1>2 a thread for each pixel|2>3 second picture|3>4 same pixel|4>5 stays on the card|5>6 only when you save',
      [2, 3],
    ),
    steps: [
      [
        'One thread for each pixel',
        'The two loops over rows and columns disappear. What’s left is the inside: “I’m the pixel in column x and row y.” Blocks of 16 by 16 cover the photo. If its width isn’t a multiple of 16, some threads stand outside, and the first line sends them home. I count how many neighbors there really are and divide by that. No dark edge anymore.',
        3,
        2,
      ],
      [
        'First across, then down',
        'Softening nine by nine is the same as nine across and then nine down. That’s 18 values for each pixel and not 81. I need a picture in between for that, 96 MB. For a laptop, that’s the difference between “it’s there” and “I can see it working”.',
        5,
        4,
      ],
      [
        'Stay on the card',
        'The colors are done in the same place, right after it. The screen is connected to the card anyway, so we only bring the picture back if somebody saves it. And 2,000 photos in a row work like a kitchen: while one’s being softened, the next is already on its way in.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        `int x = blockIdx.x * 16 + threadIdx.x;
int y = blockIdx.y * 16 + threadIdx.y;
if (x >= wide || y >= high) return;   // outside

for (each neighbor inside the photo) { sum += …; many++; }
soft[y * wide + x] = sum / many;`,
        [2],
      ),
      mosaic('Before=fish 32x20;After=fish 32x20', 'laid 100;blur 2', 'Softened across, and then down'),
      shifts(
        'In:0-8 1;8-16 2;16-24 3|Card:8-11! 1;16-19! 2;24-27! 3|Out:11-19 1;19-27 2;27-35 3',
        'ms',
        '',
        'Three photos, one after the other. The roads are the brake now',
      ),
    ],
    twists: [
      {
        name: 'It’s black',
        ask: 'We’ve tried it. The picture that comes back is completely black.',
        weak: 'Then the driver’s broken.',
        strong:
          'It’s nearly always one of three things. Somebody passed the number of pixels where the number of bytes belongs, so only a quarter arrived. Or they looked before the kernel was done. Or they mixed up the two pointers in the copy. I’d let the kernel write plain red into every pixel first. If it comes back red, the way is fine, and the mistake is in the formula.',
        at: [1, 6],
        look: code(
          'cudaMemcpy(here, soft, n);                // a quarter!\ncudaMemcpy(here, soft, n * sizeof(int));  // all of it',
          [1],
        ),
      },
      {
        name: 'It only crashes for some people',
        ask: 'For about three in a hundred users, the program crashes. Not for us.',
        weak: 'They probably have an old card.',
        strong:
          'I’d ask for the size of their photos. If somebody has cropped a picture to 5,003 pixels, the blocks stick out over the edge, and without the check, threads write into memory that isn’t theirs. That may go well for years. The second suspect is memory: three pictures of 100 million pixels with four full numbers each are nearly 5 GB. A small laptop doesn’t have that, so we cut the photo into strips.',
        at: [1, 2],
        look: strip(
          '4,992|4,993|…|5,002|5,003|…|5,007',
          [4, 5, 6],
          'the last block|||last pixel|outside||',
        ),
      },
      {
        name: 'Half of them have a Mac',
        ask: 'And now please for the Macs, too.',
        weak: 'We’d have to write everything again.',
        strong:
          'Not everything. The kernel is about 20 lines, and in every one of these languages, it’s the same 20 lines with different names. The thread asks for its number, checks the edge, adds up, and writes. I’d keep the kernels in one place in a language that runs on all of them, such as WebGPU, or use a library that translates. The hard part isn’t the syntax. It’s testing on ten different cards.',
        at: [2, 3, 4],
        look: table(
          'CUDA,WebGPU,Metal/thread,invocation,thread/block,workgroup,threadgroup/shared memory,workgroup memory,threadgroup memory',
        ),
      },
    ],
    more: [
      [
        'Would you use the texture units?',
        'Yes, for something like this. They can look up pixels at any place, take care of the edge, and have their own cache that knows about squares. I’d start without them, though, because then everybody can read the code.',
      ],
      [
        'How do you know that it’s correct?',
        'I keep the slow version for the processor and compare both, pixel by pixel. A difference of one in 255 is fine, because of rounding. More than that is a mistake. And I’d test strange sizes: one pixel, one row, and 5,003 columns.',
      ],
      [
        'Is it worth it for a single photo?',
        'Nine seconds against a few milliseconds, so yes. Even if the first start of the card takes half a second. The photographer sees the change while moving the slider, and that’s a different program all of a sudden.',
      ],
    ],
    sheet: cheat(
      'A filter for the card',
      'Loops: They’re gone, the inside stays|Who am I?: Block times 16 plus thread|Edge: Check first, then count|Two pictures: Read one, write the other|Nine by nine: Across, then down|Bytes: Times the size of a number|Way back: Only if you save',
    ),
    model: sim(
      'softedges',
      {},
      'Soften the wall in *3* rounds, without a dark edge.',
      'rounds>=3 dark<=0 soft=1',
    ),
  },
  {
    title: 'Four thousand microphones in the forest',
    brief:
      'We have 4,000 microphones in the forest and look for rare birds. A kernel goes through the recordings. Mostly, there’s only wind, and it notices that quickly. When we moved it to the GPU, we hoped for fifty times the speed. We got four. The card says that it’s busy. What’s wrong?',
    aim: 'Do you see that 32 threads share one voice? And do you repair the plan, and not only the code?',
    asks: [
      [
        'What does one thread do?',
        'It takes one second of sound. A short test shows if there’s anything but wind. If there is, the long test starts, and that’s 800 steps.',
        'So most of them are done after ten steps, and a few need 80 times as long.',
      ],
      [
        'How many of the seconds have something in them?',
        'Around five in a hundred.',
        'Five percent sounds harmless. But in a group of 32, there’s nearly always one of them.',
      ],
      [
        'Are they next to each other?',
        'No, they’re anywhere. A bird here, a branch there.',
        'That’s the worst case. If they were neighbors, whole crews would be done early.',
      ],
      [
        'What does the profiler say about the lanes?',
        'It says 8% active. We thought that was a mistake in the display.',
        'It isn’t. 30 of 32 people watch while two of them work.',
      ],
    ],
    dials: [
      { name: 'Percent with something in them', min: 1, max: 60, step: 1, start: 5 },
      { name: 'Steps for the long test', min: 50, max: 3000, step: 50, start: 800 },
      { name: 'Steps for the short test', min: 1, max: 200, step: 1, start: 10 },
      { name: 'People in a crew', min: 4, max: 64, step: 4, start: 32 },
    ],
    math: ([hit, long, short, wide]) => {
      const any = 1 - (1 - hit / 100) ** wide,
        own = short + (hit / 100) * long,
        all = short + any * long
      return [
        ['Crews with at least one of them', any > 0.995 ? 'nearly all' : per(any * 100)],
        ['Steps one person needs', round(own)],
        ['Steps the crew needs', round(all)],
        ['Seats at work', per((own / all) * 100)],
      ]
    },
    say: ([hit, long, short, wide]) => {
      const any = 1 - (1 - hit / 100) ** wide,
        own = short + (hit / 100) * long,
        all = short + any * long
      return all / own < 1.5
        ? 'Here, the crews are fairly full already. Sorting the work would hardly bring anything, and it costs something too. I’d look for the problem somewhere else.'
        : `Nearly every crew has at least one long case in it, and all ${wide} wait for that one. If the long cases were in crews of their own, it would take ${round(own)} steps and not ${round(all)}. That’s up to ${round(all / own)} times faster.`
    },
    plan: wire(
      'Recordings:0:0|Short test:1:0|Scan:2:0|List of long cases:3:0|Long test:3:1|Bird calls:2:1|Rangers’ phones:1:1',
      '0>1 14 million seconds an hour|1>2 yes or no|2>3 everybody gets a place|3>4 full crews|4>5 with time and place|5>6 every morning',
      [2, 3],
    ),
    steps: [
      [
        'Cut the kernel in two',
        'The first kernel only does the short test and writes down “yes” or “no”. All 32 do the same thing there, and nobody waits. I wouldn’t start the long test inside of it, because that’s exactly what empties the seats.',
        2,
        1,
      ],
      [
        'Close the gaps',
        'A scan counts how many “yes” there are before each one. That’s the place in a new list. After this, the long cases stand next to each other without any gaps: 700,000 out of 14 million. It takes a few rounds, but they’re short, and all seats work.',
        4,
        3,
      ],
      [
        'Fill the crews with long cases only',
        'The second kernel goes through this list. Now all 32 people in a crew have something real to do. If some of the long tests are much longer than others, I’d let everybody take the next case from the list as soon as they’re done, and not wait for the rest.',
        7,
        6,
      ],
    ],
    looks: [
      crew('leaf# Short test:0-31|coral# Long test:5 19:the others wait', 'Two work, thirty watch', 32),
      tables(
        'Yes or no:1x8:cell 0 1:cell 0 4:cell 0 6:=0 1 0 0 1 0 1 0|Place:1x8:cell 0 1:cell 0 4:cell 0 6:=0 0 1 1 1 2 2 3',
        '→',
        'The scan tells everybody how many are before them',
      ),
      crew('coral# Long test:0-31', 'The same crew, with cases from the list', 32),
    ],
    twists: [
      {
        name: 'Smaller crews',
        ask: 'Can’t we just make the crews smaller? With eight people, fewer would have to wait.',
        weak: 'Yes, I’d set it to eight.',
        strong:
          'I can’t. The 32 are built into the chip, because they share one voice. On some cards by AMD, it’s 32 or 64, and Intel’s can go down to eight. But even with eight, there’d be a long case in every third crew. The plan with the two kernels works for any width, and that’s why I’d rather change the plan than the card.',
        at: [1, 4],
        look: columns(
          '8 people:34|16 people:56|32 people:81|64 people:96',
          '%',
          'Crews with at least one long case',
        ),
      },
      {
        name: 'It rains',
        ask: 'When it rains, 60 in 100 seconds are loud. Then your version is slower than the old one.',
        weak: 'We could turn it off when it rains.',
        strong:
          'That’s actually right. If most of them are long cases, the crews are full anyway, and my list is only extra work. The first kernel knows how many there were. So the program can decide each time: below 40 percent, use the list, and otherwise, start the long test directly. But I’d also talk to the people who know about birds. Rain isn’t a bird, and the short test should learn that.',
        at: [2, 3],
        look: columns('5% loud:13|20% loud:4.8|60% loud:1.7', ' times', 'How much full crews can save'),
      },
      {
        name: 'The list is different each time',
        ask: 'We ran it twice. The same birds, but in a different order. Is there a mistake in it?',
        weak: 'That’s normal on a GPU.',
        strong:
          'With my scan, it shouldn’t happen, because every case has a fixed place. If somebody has replaced it with a shared counter where each thread takes the next number, then whoever’s first gets the first place. The birds are still right, only the order isn’t. For the rangers, it doesn’t matter. For a test that compares two files, it does. So I’d either go back to the scan or sort the list at the end.',
        at: [2, 5],
        look: table(
          'Run 1,Run 2/owl at 3:12,crane at 4:40/crane at 4:40,owl at 3:12/owl at 5:01,owl at 5:01',
        ),
      },
    ],
    more: [
      [
        'Would you do the short test on the processor?',
        'If the recordings come in over the network anyway, that’s a good idea. Then only five percent have to go over to the card. I’d measure both, because the short test is also quick on the card, and there, it’s free.',
      ],
      [
        'What about a crew where one test takes ten times as long as the others?',
        'Then I’d cut the test into portions of 100 steps. After each portion, those who are done leave, and the list gets closed up again. That costs a scan every time, so the portions shouldn’t be too small.',
      ],
      [
        'How would you have noticed this earlier?',
        'By looking at the number of active lanes on the first day. It’s one line in the profiler. Below 50 percent, I always want to know why.',
      ],
    ],
    sheet: cheat(
      'Empty seats',
      'One voice: 32 wait for the slowest|5% long cases: 81% of the crews have one|Short test: A kernel of its own|Scan: Gives everybody a place|List: Only long cases, full crews|Too many of them: Leave out the list|Look here: Active lanes',
    ),
    model: sim(
      'sortfirst',
      {},
      'Find a case where a plan saves *two thirds* of the time, and one where it saves *nothing*.',
      'much=1 none=1',
    ),
  },
  {
    title: 'Tomorrow’s weather, too late',
    brief:
      'We calculate the weather for a small island, on one very good card. A run takes nine hours, but the ferry company wants it after two. The card can do 60 trillion sums per second, and we use not even one percent of that. Should we buy a better one?',
    aim: 'Do you calculate whether the sums or the road is the brake? And do you know what to do about it?',
    asks: [
      [
        'How large is the island, for the computer?',
        '400 million little cubes of air. And 20,000 steps, from tonight until tomorrow night.',
        'Then a step may take 360 milliseconds. At the moment, it’s 1.6 seconds.',
      ],
      [
        'What’s stored for each cube?',
        'Forty numbers in a row: temperature, wind, water, all of it. Then comes the next cube.',
        'If a kernel only wants four of them, the trolley still brings the other 36.',
      ],
      [
        'What does a cube need for one step?',
        'About 300 numbers, because it looks at many neighbors. And then it does around 1,000 sums.',
        'That’s three sums for each number. The card would like to have 80. So it’s the road, and not the sums.',
      ],
      [
        'Does the cube next to it need the same neighbors?',
        'Most of them, yes.',
        'So we bring nearly every number many times. There’s a lot to gain here.',
      ],
    ],
    dials: [
      { name: 'Million cubes', min: 10, max: 1000, step: 10, start: 400 },
      { name: 'Numbers fetched for each cube', min: 10, max: 600, step: 10, start: 300 },
      { name: 'Percent of a trolley that’s needed', min: 5, max: 100, step: 5, start: 10 },
      { name: 'Sums for each cube', min: 100, max: 100000, step: 100, start: 1000 },
    ],
    math: ([mega, many, used, sums]) => {
      const bytes = (mega * 1e6 * many * 4) / (used / 100),
        road = bytes / 3e12,
        work = (mega * 1e6 * sums) / 6e13
      return [
        ['Over the road, each step', room(bytes)],
        ['Time on the road', time(road)],
        ['Time for the sums', time(work)],
        ['The whole run, 20,000 steps', time(Math.max(road, work) * 20000)],
      ]
    },
    say: ([mega, many, used, sums]) => {
      const road = (mega * 1e6 * many * 4) / (used / 100) / 3e12,
        work = (mega * 1e6 * sums) / 6e13
      return work > road
        ? 'Now the sums are the brake, and the road has time to spare. This is where a card with more cores would help. It’s a rare thing to see.'
        : `The sums only need ${time(work)}, the road needs ${time(road)}. A card with twice the cores would be just as slow. So I’d bring less over the road, and I’d start with the trolleys that are ${n0(100 - used)}% empty.`
    },
    plan: wire(
      'Weather in lists:0:0|Memory of the card:1:0|Road:2:0|Shelf in the room:3:0|People in crews:3:1|New lists:2:1|Map for the ferry:1:1',
      '0>1 temperature, wind, …|1>2 full trolleys|2>3 once for the whole block|3>4 neighbors from the shelf|4>5 only what changes|5>6 every hour',
      [2, 3],
    ),
    steps: [
      [
        'One list for each kind of number',
        'All temperatures in one list, all wind speeds in another. If a crew asks for the temperature, all 32 numbers on the trolley are temperatures. The formula doesn’t change at all, only the place where a number lives. That brings us from nine hours to under one.',
        3,
        2,
      ],
      [
        'Fetch it once for the whole room',
        'Neighboring cubes need the same neighbors. So each block brings its piece of air into shared memory, with a rim around it, and all 256 people read from there. If I calculate generously, we’re at 60 numbers from outside for each cube, and not 300. That’s about 11 minutes.',
        5,
        4,
      ],
      [
        'Then look where the brake is now',
        'I’d draw it on the roof again. We’re still on the slope, but far up. The next steps would be to do two time steps in one go, or to store some numbers in 16 bits. But the ferry company wanted two hours. We’re at eleven minutes, so I’d stop here and test instead.',
        7,
        6,
      ],
    ],
    looks: [
      trolley(
        'Cube by cube:0-3:28 of 32 for nothing|List by list:0-31:all needed',
        'One trolley, 32 numbers',
      ),
      columns('Today:533|Own lists:53|With the shelf:11', ' min', 'The whole run'),
      roof(
        60000,
        3000,
        'Today:0.083:250|Own lists:0.83:2500|With the shelf:4.2:12500!',
        'Up the slope, step by step',
      ),
    ],
    twists: [
      {
        name: 'Everything in 64 bits',
        ask: 'Our professor insists that weather has to be calculated in 64 bits.',
        weak: 'Then we need a card that can do that well.',
        strong:
          'It’s twice as much on the road, so it takes twice as long. That would still work: 22 minutes. But I’d ask what it’s for. A thermometer is right to a tenth of a degree, and 32 bits have seven digits. The problem is in sums over all 400 million cubes, where small mistakes pile up. Those I’d do in 64 bits, and the rest in 32. Then I’d run the storm from last October both ways and show the professor the difference.',
        at: [1, 5],
        look: columns(
          'All in 32:11|Only the totals in 64:11.3|All in 64:22',
          ' min',
          'The whole run, estimated',
        ),
      },
      {
        name: 'Half the size, please',
        ask: 'Now they want cubes that are half as wide, so that they can see the harbor.',
        weak: 'That’s twice as much work.',
        strong:
          'It’s more than that. Half as wide, half as deep, half as high, that’s eight times as many cubes. And the steps have to be half as long, or the wind jumps over a cube. So it’s 16 times the work, and about three hours. It also needs 512 GB and no longer fits on one card. I’d suggest small cubes only around the harbor, and the large ones for the open sea. Nobody lives there.',
        at: [0, 1],
        look: table(
          'What,Now,Half as wide/Cubes,400 million,3.2 billion/Steps,20 thousand,40 thousand/Memory,64 GB,512 GB!!',
        ),
      },
      {
        name: 'Suddenly six times slower',
        ask: 'After the last update, it’s six times slower again. Nobody has changed the formula.',
        weak: 'Maybe the card’s broken.',
        strong:
          'I’d look at which direction the crews walk. If somebody has swapped two loops because it reads nicer, 32 neighbors in a crew now stand on top of each other and not side by side. In memory, they’re 2,000 numbers apart, so everybody needs a trolley of their own. The profiler shows it as bytes per step. I’d put this number into our tests, so that we hear about it before the ferry company does.',
        at: [2, 3],
        look: trolley(
          'Side by side:0-31:1 trolley for 32|On top of each other:0:32 trolleys for 32',
          'What one crew asks for',
        ),
      },
    ],
    more: [
      [
        'Would a card with more cores help?',
        'Not now. If it has the same road, it’s just as slow. For this program, I’d look at the GB per second in the brochure and ignore the cores.',
      ],
      [
        'How would you explain that to the boss?',
        'We’ve got a kitchen with 16,000 cooks and one door. The food comes through the door. More cooks don’t help. Fuller trays do.',
      ],
      [
        'How do you know that the weather’s still the same after your changes?',
        'I keep the old program and compare them after 100 steps. They may differ in the last digit, because the order of the sums is different. After a whole day, tiny differences grow in weather, so I’d compare averages there, not single cubes.',
      ],
    ],
    sheet: cheat(
      'When the road is the brake',
      'First: Sums divided by bytes|Trolley: 32 numbers, all needed?|Lists: One for each kind of number|Shelf: Fetch once for the whole block|Direction: The crew walks side by side|64 bits: Only where sums pile up|Buy: GB per second, not cores',
    ),
    model: sim('wideroad', {}, 'Fill the road of an *H100* to at least *95%*.', 'road=2 full>=95'),
  },
  {
    title: 'Nine hundred million votes',
    brief:
      'We count the votes for a singing contest, from all over the world. There are 12 songs. Our kernel gets a list with 900 million votes and adds one to the counter of the song, for each of them. Last Saturday, we ended up with 31 million. Somebody then made it safe, and now it’s right, but slower than on the processor. Please help before the final.',
    aim: 'Do you know why votes get lost? And do you find a way in which people hardly ever have to wait for each other?',
    asks: [
      [
        'What does the line in the kernel look like?',
        'votes[song] = votes[song] + 1. That’s it.',
        'Read, add, write. Thousands of people read the same number, and all of them write back the same number plus one.',
      ],
      [
        'How did you make it safe?',
        'With atomicAdd. Now the sum’s right.',
        'And everybody queues up at 12 counters. It’s correct, and it’s nearly one after the other.',
      ],
      [
        'Is there a favorite?',
        'Oh yes. One song gets about 40 percent.',
        'Then 40 percent of the crowd stands at one counter. The others don’t help.',
      ],
      [
        'What else do you want to know, apart from the 12 numbers?',
        'During the show, we’d like the current count every second.',
        'So we never start from the beginning. Each second, we only add what’s new.',
      ],
    ],
    dials: [
      { name: 'Million votes', min: 10, max: 5000, step: 10, start: 900 },
      { name: 'Percent for the favorite', min: 5, max: 100, step: 5, start: 40 },
      { name: 'Songs', min: 2, max: 200, step: 1, start: 12 },
      { name: 'Votes that a block counts', min: 256, max: 65536, step: 256, start: 16384 },
    ],
    math: ([mega, fav, songs, each]) => {
      const votes = mega * 1e6,
        blocks = Math.ceil(votes / each)
      return [
        ['Queue at the favorite’s counter', large((votes * fav) / 100)],
        ['One counter for everybody', time((votes * fav) / 100 / 1e9)],
        ['Trips to the counters, with own lists', large(blocks * songs)],
        ['With a list for each block', time(votes / 1e12 + blocks / 1e9)],
      ]
    },
    say: ([mega, fav, songs, each]) => {
      const votes = mega * 1e6,
        blocks = Math.ceil(votes / each),
        slow = (votes * fav) / 100 / 1e9,
        fast = votes / 1e12 + blocks / 1e9
      return `A single counter can take about a billion “plus one” per second, so the favorite needs ${time(slow)}. If each block counts for itself first, a counter only gets ${large(blocks)} visits${songs > 100 ? ', even with this many songs' : ''}. Then it’s ${time(fast)}, and that’s ${n0(slow / fast)} times faster.`
    },
    plan: wire(
      'Votes:0:0|Block 1:1:0|List on its shelf:2:0|The 12 counters:3:0|Picture for TV:3:1|New votes:0:1|Block 2:1:1|List on its shelf, too:2:1',
      '0>1 16,384 of them|1>2 atomic, in the room|2>3 12 numbers|5>6 every second|6>7 atomic, in the room|7>3 12 numbers|3>4 at eight o’clock',
      [2, 3, 7],
    ),
    steps: [
      [
        'Each room counts for itself',
        'A block gets 16,384 votes and a small list with 12 numbers on its own shelf, in shared memory. Its people still have to be careful, because 256 of them write into the same list. But they’re only 256, not a hundred thousand, and the shelf is right next to them.',
        3,
        2,
      ],
      [
        'Take only the results outside',
        'When a room is done, everybody waits at a barrier. Then 12 people carry one number each to the big counters. That’s 660,000 trips and not 900 million. With atomicAdd, of course, because many rooms arrive at the same time.',
        4,
        3,
      ],
      [
        'Keep going instead of starting over',
        'New votes come in each second. A kernel counts only those and adds them to the same 12 counters. For the TV picture, I copy the 12 numbers into a second list between two kernels. That way, nobody sees a count that’s half old and half new.',
        8,
        7,
      ],
    ],
    looks: [
      crew(
        'sun# Room 1:0-31:its own list|blue# Room 2:0-31:its own list',
        'Nobody from room 1 waits for room 2',
        32,
      ),
      columns('One counter:360|Own lists:0.95', ' ms', 'For 900 million votes'),
      shifts(
        'New votes:0-10 for 8:00:01;10-20 for 8:00:02|Counting:10-12! ;20-22! |TV:12-22 shows 8:00:01;22-30 8:00:02',
        '',
        '',
        'The picture always shows a finished count',
      ),
    ],
    twists: [
      {
        name: 'It just stands still',
        ask: 'We’ve built it like you said. It starts, and it never comes back.',
        weak: 'We could wait a bit longer.',
        strong:
          'Somebody has probably put the barrier inside an if. “If your vote is valid, count it, and then wait for the others.” Those with an invalid vote never get to the barrier, and everybody else waits for them forever. The barrier belongs behind the if, where all 256 pass by. It’s the first thing I look at when a kernel hangs.',
        at: [1, 2],
        look: code(
          `if (valid) {
  atomicAdd(&mine[song], 1);
  __syncthreads();           // not everybody comes here
}
__syncthreads();             // everybody does`,
          [2],
        ),
      },
      {
        name: 'One phone, 4,000 votes',
        ask: 'We’ve seen a phone that has voted 4,000 times. Only 20 are allowed.',
        weak: 'We could keep a list of all phones and check each vote.',
        strong:
          'A list that everybody writes to would bring the queue right back. I’d sort the votes by phone number first. Then all votes of one phone stand side by side, and each one can see its place in the row. Number 21 and everything after that gets thrown out. A good card sorts 900 million short keys in well under a second. We don’t need that for the live picture, only for the final result.',
        at: [0, 1],
        look: strip('5521|5521|…|5521|5521|…|7004', [4, 5], '1st|2nd||20th|21st, out|out|1st'),
      },
      {
        name: 'And for each country',
        ask: 'The producers want to see it for each of the 200 countries.',
        weak: 'Then we run it 200 times.',
        strong:
          'Once is enough. The counters just become a table with 200 rows and 12 columns, 2,400 numbers. That’s less than 10 KB, so it still fits on the shelf of each room. But every room would carry 2,400 numbers outside at the end. So I’d let a room count more votes before it does that. If it were a million cities, I’d change the plan and sort instead.',
        at: [2, 3, 7],
        look: table(
          'What we count,Room it takes,Where/12 songs,48 bytes,on the shelf/… for 200 countries,10 KB,on the shelf/… for a million cities,48 MB,sort first!!',
        ),
      },
    ],
    more: [
      [
        'Why did you only get 31 million before?',
        'Because so many of them read the same old number. A thousand people read 500, and all of them write 501. That’s one vote instead of a thousand. The result is different each time, too, which is a nice way to recognize it.',
      ],
      [
        'Would a lock help?',
        'It would be right, but terribly slow. And with 32 people who share one voice, it can even get stuck, because the one with the key can’t go on while the others are asking for it. For “plus one”, the card has a special unit. I’d use that.',
      ],
      [
        'How do you check it?',
        'The 12 numbers have to add up to the number of votes. That’s one line, and it would have found the mistake on Saturday. I’d also run it with a list in which all votes are for one song. That’s the worst case for the queue.',
      ],
    ],
    sheet: cheat(
      'Counting in a crowd',
      'Plus one: Read, add, write. It gets lost|Atomic: Right, but everybody queues|Own list: One per block, on the shelf|Outside: Only 12 numbers per room|Barrier: Where everybody comes by|Check: Does it add up?|Very many counters: Sort first',
    ),
    model: sim(
      'linebowl',
      {},
      'Count everything in at most *3,100* beats, without a long line at the bowl.',
      'beats<=3100',
    ),
  },
  {
    title: 'Two million vans, every minute',
    brief:
      'We know where 2 million delivery vans are. Each of them tells us its place and its speed, once a second. For every street, we want to know how fast it’s moving right now, and a list of the 100 slowest. Every minute, please. Our database needs 14 minutes for one of these minutes. Can a GPU do that?',
    aim: 'Do you see known patterns in a new problem? And can you put them in the right order?',
    asks: [
      [
        'What does a van send us?',
        'Its number, its position, its speed and the time. That’s 16 bytes. And about 8 in 100 are garbage, for example in a tunnel.',
        'So first, throw some out. That’s a pattern I know: mark, count, move together.',
      ],
      [
        'How many streets are there?',
        '30 million pieces of street, from one corner to the next.',
        'Too many for a small list in each room. So they’ll have to line up by street.',
      ],
      [
        'How do you get from a position to a street?',
        'There’s a map with small squares. In each square, there are only a few streets.',
        'Then every van can look that up by itself. Nobody needs the others for this.',
      ],
      [
        'What happens to the result?',
        'It goes to a website. The 100 slowest are shown on a big screen in our office.',
        'So the 120 million lines never have to leave the card. Only the result does.',
      ],
    ],
    dials: [
      { name: 'Million vans', min: 0.1, max: 20, step: 0.1, start: 2 },
      { name: 'Reports in a minute', min: 1, max: 60, step: 1, start: 60 },
      { name: 'Percent garbage', min: 0, max: 60, step: 1, start: 8 },
      { name: 'Billion lines sorted per second', min: 0.2, max: 15, step: 0.2, start: 3 },
    ],
    math: ([vans, reports, bad, rate]) => {
      const lines = vans * 1e6 * reports,
        good = lines * (1 - bad / 100),
        all = ((lines * 16) / 25e9 + (good / (rate * 1e9)) * 1.5) / 0.6,
        share = all < 0.05 ? 'under 0.1%' : per(all)
      return [
        ['Lines in a minute', large(lines)],
        ['To the card, at 25 GB/s', time((lines * 16) / 25e9)],
        ['Sorting the good ones', time(good / (rate * 1e9))],
        ['Everything, as part of a minute', share],
      ]
    },
    say: ([vans, reports, bad, rate]) => {
      const lines = vans * 1e6 * reports,
        trip = (lines * 16) / 25e9,
        sort = (lines * (1 - bad / 100)) / (rate * 1e9)
      return trip > sort
        ? `The trip to the card takes ${time(trip)}, longer than the sorting with ${time(sort)}. I’d send the reports as they come in, a bit every second. When the minute is over, everything’s already there.`
        : `Sorting is the largest part here, with ${time(sort)}. It’s still a tiny part of a minute. I’d use a ready-made library for it, because nobody writes a better sort in an afternoon.`
    },
    plan: wire(
      'Vans on the road:0:0|Find the street:1:0|Throw out garbage:2:0|Sort by street:3:0|Add up each street:3:1|100 slowest:2:1|Website:1:1',
      '0>1 a bit every second|1>2 good or bad|2>3 no gaps|3>4 neighbors belong together|4>5 one line per street|5>6 once a minute',
      [3, 4],
    ),
    steps: [
      [
        'First everybody alone, then the garbage',
        'Each report looks up its street and marks itself as good or bad. That’s one thread per report, and nobody waits. Then a scan tells every good one its new place, and they move together. After that, there are 110 million lines without any gaps.',
        3,
        2,
      ],
      [
        'Sort, so that friends stand together',
        'I sort by the number of the street. Now all reports for one street are neighbors. A radix sort does that with counting and scans, eight bits at a time, so four rounds are enough. I’d take the one from a library. It takes a few hundredths of a second.',
        4,
        3,
      ],
      [
        'One line for each street',
        'Where the number of the street changes, a new group starts. Each group gets added up: speeds and how many there are. Divide, and there’s the average. For the 100 slowest, I don’t have to sort all streets. Every block keeps its own 100, and then we throw them together.',
        7,
        6,
      ],
    ],
    looks: [
      tables(
        'Good?:1x8:cell 0 0:cell 0 2:cell 0 3:cell 0 6:=1 0 1 1 0 0 1 0|New place:1x8:cell 0 0:cell 0 2:cell 0 3:cell 0 6:=0 1 1 2 3 3 3 4',
        '→',
        'The scan counts how many good ones came before',
      ),
      strip('7|7|7|12|12|30|30|30', [0, 3, 5], 'new|||new||new||'),
      table('Street,Reports,Speed/Station Road,412,3 mph/Harbor Bridge,980,4 mph/Mill Lane,95,6 mph'),
    ],
    twists: [
      {
        name: 'Why sort at all?',
        ask: 'We could just make a table with 30 million rows, and everybody adds their speed to their street.',
        weak: 'No, everybody would have to wait for each other there.',
        strong:
          'That’s a good idea, and for an average, it’s probably even faster. With 30 million rows, two people hardly ever want the same one. Only on a highway with a traffic jam, there’s a queue. The table needs 240 MB, and that’s nothing. I’d measure both with real data. Sorting wins as soon as you want more than a sum, for example the middle value.',
        at: [3, 4],
        look: columns(
          'Table with 30 million rows:19|Sort first:55',
          ' ms',
          'A rough guess. Measure it with real streets',
        ),
      },
      {
        name: 'One parked van',
        ask: 'On a street, 40 vans drive at 30 miles per hour, and ten are parked with the engine on. We show 24. That’s nonsense.',
        weak: 'Then we leave out everybody with zero.',
        strong:
          'Then we’d also leave out the traffic jam. I’d take the one in the middle instead of the average. If I sort by street and by speed at once, the middle one is easy to find: start of the street plus half of its reports. Here, that’s 30. It costs one more round of sorting, and it’s the reason why I’d rather sort than use a table.',
        at: [3, 4],
        look: columns('Average:24|Middle:30', ' mph', 'The same street, with ten parked vans'),
      },
      {
        name: 'Who’s closest?',
        ask: 'Customers want to see the three vans that are closest to them.',
        weak: 'For each customer, we calculate the distance to all vans.',
        strong:
          'With 2 million vans and 100,000 customers, that’s 200 billion distances. The card could do it, but it’s silly. I’d lay a grid over the map and sort the vans by square. Then a customer only looks into their own square and the eight around it. If there aren’t three vans in there, they look one ring further. That’s some hundred comparisons and not two million.',
        at: [1, 3],
        look: tables('Map:7x7:tile 2 4 2 4:cell 3 3', '', 'Only look into nine squares'),
      },
    ],
    more: [
      [
        'What if a minute has twice as many reports?',
        'Then it takes a quarter of a second and not an eighth. I’m more worried about the memory: sorting needs a second list of the same size. That’s 4 GB for a minute, and it would be 8. Still fine.',
      ],
      [
        'Would you write the sort yourself?',
        'For fun, yes. For you, no. The people who write these libraries have been at it for ten years. In 2022, theirs sorted 29 billion short keys per second on an A100.',
      ],
      [
        'What if the card fails?',
        'Then the screen shows the last minute and says how old it is. Everything we need for the next one is in the reports. So a second computer can take over within a minute, without knowing anything about the past.',
      ],
    ],
    sheet: cheat(
      'Patterns, in the right order',
      'Alone: Map. Everybody finds their street|Garbage: Mark, scan, move together|Together: Sort by what you group by|Groups: They start where the number changes|Few groups: A table with atomics|Middle value: Sort by street and speed|Close by: A grid, nine squares',
    ),
    model: sim(
      'keepgood',
      {},
      'Make a list of exactly *8* good stones, without a gap.',
      'kept=8 step>=3',
    ),
  },
  {
    title: 'Forty cards at one hundred percent',
    brief:
      'People upload short videos to our site, and a neural network describes them for blind users. We rent 40 cards for that, and all of them show 100 percent. It costs over a million dollars a year. Finance says: half of it, or we switch it off. Where would you start?',
    aim: 'Do you believe a number before you know what it means? And do you repair the largest part first?',
    asks: [
      [
        'What exactly shows 100 percent?',
        'The normal tool, nvidia-smi. In the column “GPU-Util”.',
        'It only says that something was running. One person in the hall is enough for that.',
      ],
      [
        'What happens to one video, step by step?',
        'The processor unpacks 16 pictures, that’s 30 milliseconds. Then they go over, the network runs for 12, and the result is saved, another 12.',
        'So the card works for 12 out of 54 milliseconds. The rest of the time, it waits.',
      ],
      [
        'How many videos do you get?',
        'About 700 per second in the evening. Half of that at noon, and hardly any at night.',
        'Then 40 cards are only needed for a few hours, even as it is now.',
      ],
      [
        'How long may somebody wait for the description?',
        'A minute is fine. Most people look at it much later.',
        'That’s good news. We may collect them and work in larger portions.',
      ],
    ],
    dials: [
      { name: 'Cards', min: 1, max: 400, step: 1, start: 40 },
      { name: 'Dollars per card and hour', min: 0.5, max: 12, step: 0.5, start: 3 },
      { name: 'Milliseconds around the network', min: 0, max: 200, step: 1, start: 42 },
      { name: 'Milliseconds in the network', min: 1, max: 100, step: 1, start: 12 },
    ],
    math: ([cards, price, around, inside]) => {
      const need = Math.ceil((cards * inside) / (inside + around) - 1e-9)
      return [
        ['Really at work', per((inside / (inside + around)) * 100)],
        ['Videos per second', n0((cards * 1000) / (inside + around))],
        ['Cards, if none of them ever waited', n0(need)],
        ['The difference in a year', cards > need ? money((cards - need) * price * 8760) : 'nothing'],
      ]
    },
    say: ([cards, price, around, inside]) => {
      const need = Math.ceil((cards * inside) / (inside + around) - 1e-9)
      return around > inside
        ? `Each card waits for ${around} milliseconds and works for ${inside}. If the work around it overlaps, ${need} of your ${cards} ${cards === 1 ? 'card does' : 'cards do'} the same job. I don’t have to touch the network for that.`
        : `The network itself takes most of the time. Overlapping still helps, but after that, I’d have to make the network faster: 16 bits, larger portions, fewer kernels.`
    },
    plan: wire(
      'Videos:0:0|Unpackers:1:0|Portions of 32:2:0|GPU:3:0|Save:3:1|Descriptions:2:1|Clock:1:1',
      '0>1 waiting line|1>2 many at a time|2>3 the next one is ready|3>4 while it goes on|4>5 a minute later at most|5>6 how many a second',
      [1, 2],
    ),
    steps: [
      [
        'First a clock, then a plan',
        'I’d let one card run for ten seconds and look at the timeline. I expect short kernels with long gaps in between. Then I’d write down one number that finance understands: videos per second and card. At the moment, it’s 18. Whatever we change has to make this number larger.',
        2,
        1,
      ],
      [
        'Fill the gaps',
        'Eight processes unpack videos all the time, and the next portion of 32 is always waiting at the door. The card also has special units that can unpack video, and many programs don’t use them. Saving happens on the side. Now one portion follows the other, and a card gets through 80 a second.',
        4,
        3,
      ],
      [
        'Only now the network',
        'With 16 bits and not 32, the numbers fit through the road twice as fast, and the special units for tables can help. That roughly doubles it again. We compare 2,000 descriptions before and after, with people who really use them. And then I’d switch off cards: 12 of them for the evening, two at night.',
        7,
        6,
      ],
    ],
    looks: [
      shifts(
        'Processor:0-30 unpack;42-54 save;54-84 unpack|Card:30-42! ',
        'ms',
        '',
        'One card, one video. The display says 100%',
        84,
      ),
      columns('Today:18|Without gaps:83|With 16 bits:160', '', 'Videos per second, on one card'),
      columns('Today:1051|12 in the evening, 2 at night:180', ' k', 'Dollars in a year, in thousands'),
    ],
    twists: [
      {
        name: 'But it says 100 percent!',
        ask: 'Our administrator says that a card with 100 percent can’t do any more. Is that person wrong?',
        weak: 'The display is broken.',
        strong:
          'The display is right, but it answers a different question. It asks: was there any kernel running in the last moment? If one small kernel starts every few milliseconds, the answer’s always yes. I’d show them two other numbers: how many watts the card uses, and how many of its rooms are taken. If a card that can do 700 watts sits at 150, it isn’t working hard.',
        at: [3, 6],
        look: table('What we see,Value/GPU-Util,100%/Rooms taken,14%/Power,150 of 700 W!!'),
      },
      {
        name: 'Two in a thousand',
        ask: 'With 16 bits, two out of 1,000 descriptions are different. One says “dog”, and it was a wolf.',
        weak: 'That’s so few, it doesn’t matter.',
        strong:
          'Different isn’t the same as worse. I’d let people compare the pairs without knowing which is which. If they like both equally often, we take it. If the new ones are worse, I’d look for the step that can’t stand 16 bits. It’s often a single one at the end, where a lot is added up. That one stays at 32, and the rest remains fast.',
        at: [2, 3],
        look: table(
          'Descriptions,Out of a thousand/The same,998/Different and just as good,1/Worse,1!!',
        ),
      },
      {
        name: 'Eight o’clock',
        ask: 'On Sunday at eight, we get 2,000 videos a second for half an hour. With 12 cards, that’s impossible.',
        weak: 'Then we need the 40 cards after all.',
        strong:
          'For half an hour a week? 12 cards do 1,900 a second, so it’s nearly enough. The rest goes into the line, about 200,000 videos, and it’s gone a few minutes later. But then somebody waits for two minutes and not one. Let’s decide if that’s all right. If it isn’t, I’d rent four more on Sundays, from seven to nine. That’s $24.',
        at: [0, 2],
        look: columns('Without help:120|Four more on Sundays:1', ' s', 'The longest anybody waits'),
      },
    ],
    more: [
      [
        'Why didn’t you start with the network?',
        'Because it only takes 12 of 54 milliseconds. If I make it twice as fast, a video takes 48. If I close the gaps, it’s over four times as much for the same money. The largest part first.',
      ],
      [
        'What would be too large for a portion?',
        'When people wait too long until it’s full, or when the memory’s used up. With 700 videos a second, 32 are there in no time. At night, I’d send it after two seconds, however many there are.',
      ],
      [
        'How do we make sure that it stays like this?',
        'Videos per second and card goes on the wall, next to the bill. And each change to the program has to run for a minute with the same 5,000 videos. If the number falls by more than five percent, somebody has to look at it.',
      ],
    ],
    sheet: cheat(
      'A card that seems busy',
      '100%: At least one kernel was running|Clock: Look at the timeline first|Gaps: Unpack and save on the side|Portions: The next one waits at the door|16 bits: Compare with real people|Peak: Let it queue, or rent for an hour|On the wall: Videos per second and card',
    ),
    model: sim(
      'findbrake',
      {},
      'Make it at least *7* times faster with *3* repairs.',
      'faster>=7 repairs<=3',
    ),
  },
  {
    title: 'A helper for 6,000 nurses',
    brief:
      'We’re a group of hospitals. Our nurses spend an hour a day looking for instructions: how to change this pump, who to call for that. We want a language model they can ask. Nothing may leave our cellar. How many cards do we need down there? And please don’t just say “it depends”.',
    aim: 'Can you turn a wish into gigabytes? And do you remember that a chat needs memory too, not only the model?',
    asks: [
      [
        'How large should the model be?',
        'Somebody suggested one with 70 billion weights. It was good in the test.',
        'In 16 bits, that’s 140 GB. In eight bits, 70. And that’s before anybody has asked anything.',
      ],
      [
        'How many nurses will ask at the same time?',
        'About 60, around seven in the morning when the shifts change. Otherwise, ten.',
        'So I plan for 60 chats at once.',
      ],
      [
        'How long is a chat?',
        'The question’s short. But we’d add the right pages from the handbook. So maybe 6,000 words with everything.',
        'The model keeps notes on each of these words, and they need a lot of room.',
      ],
      [
        'How long may it take?',
        'They’re standing next to the patient. The first word within two seconds.',
        'Then the page has to be read quickly, and nobody may block the others.',
      ],
    ],
    dials: [
      { name: 'Billion weights', min: 1, max: 400, step: 1, start: 70 },
      { name: 'Bits per weight', min: 4, max: 32, step: 4, start: 8 },
      { name: 'Chats at the same time', min: 1, max: 1000, step: 1, start: 60 },
      { name: 'Words in a chat', min: 500, max: 60000, step: 500, start: 6000 },
    ],
    math: ([billions, bits, chats, words]) => {
      const model = (billions * 1e9 * bits) / 8,
        layers = billions < 20 ? 32 : billions < 150 ? 80 : 126,
        notes = layers * 4096 * words
      return [
        ['The model', room(model)],
        ['Notes for one chat', room(notes)],
        ['Notes for all chats', room(notes * chats)],
        ['Cards with 80 GB', n0(Math.ceil((model + notes * chats) / 72e9))],
      ]
    },
    say: ([billions, bits, chats, words]) => {
      const model = (billions * 1e9 * bits) / 8,
        layers = billions < 20 ? 32 : billions < 150 ? 80 : 126,
        notes = layers * 4096 * words * chats
      return notes > model
        ? `The notes for the chats need ${room(notes)}, more than the model with ${room(model)}. So a smaller model alone won’t do it. It helps more if the chats share what’s the same in all of them.`
        : `The model is the largest part, with ${room(model)}. Fewer bits per weight help the most here. The chats only add ${room(notes)}.`
    },
    plan: wire(
      'Nurse’s phone:0:0|Search in the handbook:1:0|Seats:2:0|Model on four cards:3:0|Notes in pages:3:1|Answer with source:1:1|Log without names:0:1',
      '0>1 a question|1>2 the right pages|2>3 a new one whenever a seat is free|3>4 for each word|3>5 word by word|5>6 good or bad?',
      [3, 4],
    ),
    steps: [
      [
        'Look it up first, then ask the model',
        'The model shouldn’t know the handbook by heart. A normal search finds the three pages that fit, and the model gets them together with the question. If a page changes tomorrow, the answer changes too, and nobody has to train anything.',
        2,
        1,
      ],
      [
        'The model on four cards',
        'In eight bits, the model has 70 GB. The notes for 60 chats come to 118 GB. That’s 188, so three cards with 80 GB just about do. I’d take four: the model can be cut into four equal slices, and there’s room for Monday mornings. All four in one box, because they talk after every layer.',
        5,
        4,
      ],
      [
        'Seats, and an answer you can check',
        'Whoever’s done gets up, and the next question sits down right away. Nobody waits for a full bus. The words show up one by one, so the first one’s there in a second. Below the answer, there’s the page from the handbook. A nurse should never have to believe a machine.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        `Answer only with the pages below.
If it isn't in there, say so.

Page 212: Changing the filter of pump B …
Question: Which clamp do I close first?`,
        [1],
      ),
      columns('Model:70|60 chats:118|Four cards:320', ' GB', 'What we need, and what we have'),
      shifts(
        'Seat 1:0-6 A;6-14 D|Seat 2:0-10 B;10-16 E|Seat 3:0-4 C;4-16 F',
        's',
        '',
        'Nobody waits until the last one is done',
      ),
    ],
    twists: [
      {
        name: 'The same two thousand words',
        ask: 'We’ve written 2,000 words of rules, and they’re in front of every single chat.',
        weak: 'Then every chat is 2,000 words longer.',
        strong:
          'They’re the same words in the same place, so the notes on them are the same too. We only need them once. That’s 0.7 GB, and not 39 GB for 60 chats. And the model doesn’t have to read them again, so the first word comes sooner. The rules just have to be right at the beginning, before the name of the ward or the time. If something different comes first, nothing can be shared.',
        at: [2, 4],
        look: columns('Each chat for itself:39|Shared:0.7', ' GB', 'Notes on the 2,000 words of rules'),
      },
      {
        name: 'Ninety pages at once',
        ask: 'A doctor has pasted a report with 90 pages. For four seconds, everybody’s answer stood still.',
        weak: 'We forbid long texts.',
        strong:
          'The model read the whole report in one go, and the others had to wait for it. I’d cut the reading into portions of 500 words. After each portion, everybody else gets their next word. The doctor waits a little longer, and the nurses don’t notice anything. I’d also limit how much of the memory a single chat may take.',
        at: [2, 3],
        look: shifts(
          'Before:0-12! 90 pages;12-13 ;13-14 ;14-15 |After:0-2! ;2-3 ;3-5! ;5-6 ;6-8! ;8-9 ;9-11! ;11-12 ',
          '',
          '',
          'Red: reading the report. Between the pieces, everybody gets a word',
          15,
        ),
      },
      {
        name: 'It made up a dose',
        ask: 'In the test, it once gave a dose that isn’t in the handbook. It sounded very sure.',
        weak: 'We tell it to be more careful.',
        strong:
          'It can’t tell what it knows from what sounds good. So numbers shouldn’t come from the model at all. If somebody asks for a dose, the program shows the line from the handbook, word for word, and the model only says where it is. Before we start, pharmacists write 300 questions with the right answers. Each new version has to pass them. And if a page isn’t found, the answer is “I don’t know, call the pharmacy”, with the number.',
        at: [1, 5],
        look: table(
          'Question,Who answers?/Where’s the spare filter?,the model with the page/How much for 70 kilos?,the line itself!!/Not in the handbook,the pharmacy',
        ),
      },
    ],
    more: [
      [
        'Couldn’t we take a much smaller model?',
        'Maybe. I’d let one with 8 billion weights answer the same 300 questions. It only has to understand three pages, not the whole world. If it’s as good, one card is enough, and a second one for when the first one breaks.',
      ],
      [
        'What if a card dies at seven in the morning?',
        'Then all four stand still, because each has a slice of every layer. If the hospitals rely on it, we need a second box. Until then, the search still works without the model and shows the pages. That’s half the value.',
      ],
      [
        'How do you know that it saves time?',
        'I’d give it to two wards and leave two others as they are. After four weeks, we ask both how long they looked for things. The log shows which questions stayed without an answer. That’s where the handbook has holes.',
      ],
    ],
    sheet: cheat(
      'How many cards for a model?',
      'Model: Weights times bytes|Notes: Layers, words, and chats|Same beginning: Keep it only once|Seats: A new one sits down at once|Long texts: Read them in portions|Four cards: In one box|Numbers: From the book, not from the model',
    ),
    model: sim(
      'chathall',
      {},
      'With at most *2* cards, let nobody wait longer than *3 seconds* for the first word.',
      'wait<=3 cards<=2',
    ),
  },
  {
    title: 'A thousand cards, and three hundred times faster',
    brief:
      'We’re looking for new medicines and train a model that predicts how molecules fold. With one card, it would take years. So we’ve rented 1,024 of them. But it’s only about 325 times as fast. The company that rents them to us says that’s normal. Is it?',
    aim: 'Do you find out where the other 700 cards have gone? And do you know which roads there are between them?',
    asks: [
      [
        'What does a step look like?',
        'Every card gets different molecules and works for 400 milliseconds. Then all of them add up what they’ve learned.',
        'So everybody has a full copy. The sums are easy to share, and the adding up isn’t.',
      ],
      [
        'How much does each card have to share?',
        '20 GB. It’s a model with 10 billion weights, in 16 bits.',
        'In a ring, everybody sends nearly twice that. That’s 40 GB, over a network, after each step.',
      ],
      [
        'What are the roads like?',
        'Eight cards in a box. Every card has its own plug for the network, 50 GB per second.',
        'And inside the box, it’s nine times as fast. Do you use that?',
      ],
      [
        'Are all cards equally quick?',
        'Nearly. A few are about 15% slower. They’re in the back, where it’s warm.',
        'Then all of them are 15% slower, because everybody waits for the last one.',
      ],
    ],
    dials: [
      { name: 'Cards', min: 8, max: 16384, step: 8, start: 1024 },
      { name: 'Milliseconds of work in a step', min: 50, max: 3000, step: 50, start: 400 },
      { name: 'GB that each card shares', min: 1, max: 200, step: 1, start: 20 },
      { name: 'Percent the slowest card is behind', min: 0, max: 100, step: 5, start: 15 },
    ],
    math: ([cards, work, gb, slow]) => {
      const talk = ((2 * (cards - 1)) / cards) * gb * 20,
        step = work * (1 + slow / 100) + talk
      return [
        ['Work, until the last one is done', time((work * (1 + slow / 100)) / 1000)],
        ['Adding up, around the big ring', time(talk / 1000)],
        ['Share of real work', per((work / step) * 100)],
        [`${n0(cards)} cards are worth`, n0((cards * work) / step)],
      ]
    },
    say: ([cards, work, gb, slow]) => {
      const talk = ((2 * (cards - 1)) / cards) * gb * 20,
        wait = (work * slow) / 100
      return talk > work
        ? `Adding up takes longer than the work itself. That isn’t normal, it’s a plan that doesn’t fit the roads. In this ring, ${n0(cards)} cards behave as if there were only the slow network.`
        : talk > wait
          ? `Adding up takes ${time(talk / 1000)} in every step. It can be hidden behind the work, because the first layers are done long before the last ones. Then most of it is gone.`
          : `Here, the slowest card costs more than the network: ${time(wait / 1000)} in every step. I’d look for it, and I’d start with the temperature.`
    },
    plan: wire(
      'Disks:0:0|Loaders:1:0|Eight cards in a box:2:0|Cable network:3:0|127 other boxes:3:1|Save next door:2:1|Watcher:1:1',
      '0>1 many files at once|1>2 the next portion is ready|2>3 an eighth of the list each|3>4 rings between boxes|2>5 every ten minutes|5>6 who’s slow?',
      [2, 3],
    ),
    steps: [
      [
        'Look at one step under the clock',
        'Before I change anything, I’d look at a single step on all 1,024 cards. When does the work start, when is the first one done, when’s the last? I expect 400 milliseconds of work, 60 of waiting, and 800 for the adding up. If the loaders were too slow, I’d see a gap at the beginning.',
        3,
        2,
      ],
      [
        'Add up in the box first',
        'Inside the box, the cards add up over their direct roads. After that, each of the eight has a finished eighth of the list, 2.5 GB, and sends only this one to the other boxes, over its own plug. In the end, they share everything in the box again. The network carries an eighth of what it did before. From 800, we’re down to about 180 milliseconds.',
        5,
        4,
      ],
      [
        'Hide the rest, and watch the slowest',
        'The model works backwards through its layers. As soon as a layer’s done, its list can start its journey while the next one’s being worked on. So the adding up happens on the side. What’s left is the slowest card, and a small program watches for it. The warm ones get swapped, and then 1,024 cards are worth nearly 1,000.',
        7,
        6,
      ],
    ],
    looks: [
      shifts(
        'Most cards:0-0.4 work;0.4-0.46? ;0.46-1.26! adding up|Slowest card:0-0.46 work;0.46-1.26! adding up',
        's',
        '',
        'One step today. Only 400 of 1,260 milliseconds are real work',
      ),
      columns('One big ring:800|In the box first:180', ' ms', 'Adding up 20 GB'),
      columns(
        'Today:325|In the box first:640|On the side:890|Without the warm ones:1000',
        '',
        'What 1,024 cards are worth',
      ),
    ],
    twists: [
      {
        name: 'Twice the network',
        ask: 'They’re offering us a network that’s twice as fast. It costs 20% more. Should we take it?',
        weak: 'Yes, the network’s the brake.',
        strong:
          'With your plan from today, it would help a lot: from 325 to 476. With the new plan, the adding up is already hidden behind the work, and a faster network has nothing left to save. So it would be 20% more for nothing. I’d change the plan first, measure, and then answer them. This may change if the model gets much larger.',
        at: [3],
        look: columns(
          'Old plan:325|Old plan, twice the network:476|New plan:890',
          '',
          'What 1,024 cards are worth',
        ),
      },
      {
        name: 'It got worse overnight',
        ask: 'On day six, the error suddenly shot up and never came down again. Nothing crashed.',
        weak: 'That happens in training. We just go on.',
        strong:
          'If it’s that sudden, I don’t believe in chance. One card that counts wrong is enough, because its numbers are added to everybody’s. I’d go back to the last save from before the jump and run the same step on all boxes. They must all get the same result. The one that doesn’t is taken out. That’s why we keep several old saves and not only the newest. And each step, we check one number: how large the sum is.',
        at: [2, 5, 6],
        look: table('Box,Test sum/41,0.4182/42,0.4182/43,7.9e+11!!/44,0.4182'),
      },
      {
        name: 'Every hour, twelve minutes',
        ask: 'Every hour, everything stands still for 12 minutes because the model’s being saved.',
        weak: 'Then we only save once a day.',
        strong:
          'That’s 20% of the rent. But saving once a day is worse: with this many cards, something breaks every few days, and then we’d lose up to a day. I’d let each box write its part into the memory of the box next door. That takes seconds, so we can do it every ten minutes. From there, it wanders to the disks on its own while the cards go on. The disks are only for the day when both boxes die.',
        at: [2, 5],
        look: columns(
          'Every hour, to the disks:20|Every ten minutes, next door:2',
          '%',
          'Time that goes into saving',
        ),
      },
    ],
    more: [
      [
        'So is 325 normal?',
        'It’s common, but it isn’t a law of nature. When the big companies train, they reach more than 90% of the time on real work. For a model of your size, 1,024 cards should be worth at least 800.',
      ],
      [
        'Would you rather take 256 cards for four times as long?',
        'If time doesn’t matter, yes. There’s less to go wrong, and it costs about the same. I’d also ask if the model still learns well when 1,024 cards read something different at once. Very large portions don’t always help.',
      ],
      [
        'What if the model doesn’t fit on a card anymore?',
        'Then I’d cut each layer into eight slices, one box per copy. The direct roads in the box are quick enough for that. The network between the boxes only adds up, as it does now. So the plan stays, only the box becomes one very large card.',
      ],
    ],
    sheet: cheat(
      'Where did the cards go?',
      'Worth: Real work divided by the whole step|Ring: Everybody sends nearly twice the list|In the box: Add up here first|On the side: Send while others work|Slowest: Everybody waits for it|Save: Next door, every ten minutes|Sudden jump: One of them counts wrong',
    ),
    model: sim(
      'ringsum',
      {},
      'Give *all* halls the whole sum, without any of them sending more than *2* lists.',
      'done=1 most<=2',
    ),
  },
]

export const cases: Case[] = nice(all)
