import {
  cheat,
  choose,
  code,
  columns,
  dial,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  mosaic,
  note,
  page,
  parts,
  shifts,
  steps,
  story,
  table,
  tables,
  tiles,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1925: lesson(
    [
      page(
        'Three places, one busy',
        `Tove sends the sketch over, the crews lay the wall, and the finished one comes back. Then it starts again with the next wall. That sounds sensible. But look at the drawing: while the truck’s being unloaded, the hall is empty. And while the hall is working, both ramps are empty.

A GPU has separate machines for all three jobs. One copies in, one copies out, and the cores do the sums. They could all work at the same time. They just need to be told that they don’t have to wait for each other.`,
        shifts(
          'Unload:0-4 1;14-18 2;28-32 3|Lay:4-10! 1;18-24! 2;32-38! 3|Load:10-14 1;24-28 2;38-42 3',
          'ms',
          '',
          'Three walls, one after the other. Each place is empty most of the time',
        ),
      ),
      page(
        'What’s in the same line stays in order',
        `A [[stream]] is a line at the ramp. Whatever stands in the same line happens in order. But two lines don’t know about each other, so their jobs may run side by side.`,
        choose(
          'one stream|two streams|three streams',
          [
            'With {}, three walls take 42 milliseconds.',
            'With {}, wall 2 comes in while wall 1 is being laid. That’s 28 milliseconds.',
            'With {}, it’s 26. All three places overlap now, and the hall is the brake.',
          ],
          (i) =>
            shifts(
              [
                'Unload:0-4 1;14-18 2;28-32 3|Lay:4-10! 1;18-24! 2;32-38! 3|Load:10-14 1;24-28 2;38-42 3',
                'Unload:0-4 1;4-8 2;14-18 3|Lay:4-10! 1;10-16! 2;18-24! 3|Load:10-14 1;16-20 2;24-28 3',
                'Unload:0-4 1;4-8 2;8-12 3|Lay:4-10! 1;10-16! 2;16-22! 3|Load:10-14 1;16-20 2;22-26 3',
              ][i],
              'ms',
              '',
              '',
              42,
            ),
        ),
      ),
    ],
    [
      page(
        'The office has to let go',
        `There’s a small catch. Normally, the operating system may move the pages of your memory around whenever it likes. So the truck can’t just drive up and load from there on its own. Somebody from the office has to stand next to it.

Reserve [[pinned memory]] for your data, with \`cudaMallocHost\`. These pages stay where they are, the truck finds them by itself, and Tove can already write the next slip. Without it, \`cudaMemcpyAsync\` looks as if it were running on the side, but it isn’t.`,
        code(
          `int* sketch;
cudaMallocHost(&sketch, bytes);   // pages that stay put

cudaMemcpyAsync(hall, sketch, bytes,
                cudaMemcpyHostToDevice, line[0]);`,
          [1],
        ),
      ),
      page(
        'Wait only for what you need',
        `Sometimes, one line needs something from another. You could stop everything until all are done. Or you put up a flag.`,
        flip(
          'Wait for all=With `cudaDeviceSynchronize`, the office waits until every line is empty. That’s safe, and it tears a hole into everything.',
          'Wait for a flag=Line 1 raises an [[event]] when the frame is ready. Line 2 waits for this flag, and nobody else has to stop.',
          shifts(
            'Line 1:0-4 frame;4-10 more|Line 2:0-10? waits;10-14! wall|Line 3:0-6 other;6-10? ;10-14 other',
          ),
          shifts('Line 1:0-4 frame;4-10 more|Line 2:0-4? waits;4-8! wall|Line 3:0-6 other;6-10 other'),
        ),
      ),
    ],
    [
      page(
        'When it’s worth the trouble',
        `Streams help if the copies take about as long as the sums, and if you have several independent portions. A video is perfect for that: while one picture is being sharpened, the next is already on the truck.

If your copies only take 2% of the time, leave it. You’d get more lines, more flags, and more ways to use something before it’s there. And if your data never has to leave the GPU at all, that beats every clever plan for the ramp.`,
        versus(
          'Worth it: many portions; copies as long as the sums; pinned memory',
          'Not worth it: one large job; tiny copies; data that could stay',
        ),
      ),
    ],
  ),
  1926: lesson(
    [
      page(
        'A box with eight halls',
        `One hall isn’t enough anymore, so somebody buys a box with eight of them. That’s how these machines are usually sold: eight large GPUs, two processors, and a fan you can hear in the next room.

Now it matters where your numbers are. Within a card, they move at 3,350 GB per second. Over the direct roads between the cards, which are called [[NVLink]], it’s 450 in each direction. To the office, it’s 63. And out onto the street, to the next box, only 50.`,
        lengths(
          'Inside a card:3350|To the card next door:450|To the office:63|To the next box:50',
          'GB per second',
          'H100, in one direction. Each step costs you a lot',
        ),
      ),
      page(
        'How long does it take?',
        `Take the size of what you want to move and divide it by the road. That’s all you need for a good guess.`,
        dial(
          'Gigabytes',
          '1|*10|40|80',
          (n) =>
            `{} GB take **${(n / 0.45).toFixed(0)} ms** over the direct road. Through the office, it’s two trips, so **${((n * 2) / 0.063).toFixed(0)} ms**. ${n < 10 ? 'You might get away with that once in a while.' : 'If this happens in every step of your program, the office is out of the question.'}`,
          (n) =>
            columns(
              `Direct:${Math.round(n / 0.45)}|Through the office:${Math.round((n * 2) / 0.063)}`,
              ' ms',
            ),
        ),
      ),
    ],
    [
      page(
        'You have to say it',
        `Each GPU has its own memory, and by default, none of them may reach into another one’s. With \`cudaSetDevice\`, you say which one you’re talking to. Everything after that, be it memory or kernels, belongs to that one.

To move something over, there’s \`cudaMemcpyPeer\`. If there’s a direct road, it takes it. If there isn’t, the driver quietly goes through the office, and your program works just as well, only several times slower. Nobody tells you. So measure.`,
        code(
          `cudaSetDevice(0);
lay<<<blocks, 256>>>(here);        // runs on GPU 0

cudaMemcpyPeer(there, 1, here, 0, bytes);

cudaSetDevice(1);
polish<<<blocks, 256>>>(there);    // runs on GPU 1`,
          [3],
        ),
      ),
      page(
        'Who should be neighbors?',
        `Imagine two halls that talk to each other in every single step, all day long. You can choose where they stand. Where do you put them?`,
        choose(
          'in the same box|in two boxes of the same room|in two different cities',
          [
            'If they’re {}, they have the direct road. That’s the place for everybody who talks all the time.',
            'If they’re {}, there’s only the network. That’s fine for a sum at the end of each step.',
            'If they’re {}, even light needs a few milliseconds. They should hardly talk at all.',
          ],
          (i) =>
            columns(
              ['10 GB take:22', '10 GB take:200', '10 GB take:8000'][i],
              ' ms',
              ['Over the direct road', 'With 400 Gbit/s', 'With 10 Gbit/s between the cities'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Look at the map first',
        `You can ask the machine how its halls are connected. The command \`nvidia-smi topo -m\` prints a table, and in each field, it says which kind of road leads from one card to the other.

In a cheap machine, some cards share one road to the office. In a big one, everybody can reach everybody at full speed, because there’s a switch in the middle. It’s worth looking before you decide who gets which job.`,
        table(
          'What it says,What it means/NV with a number,direct roads. The more the better/PIX or PXB,over a small switch and not through the processor/PHB or NODE,through the processor/SYS,through both processors: the longest way',
        ),
      ),
    ],
  ),
  1927: lesson(
    [
      page(
        'Cut it, and something’s missing',
        `Two halls share the wall, and each one gets half of it. As long as everybody only looks at their own stone, that’s easy. But we want to soften it, and for that, every stone needs its eight neighbors.

For the stones at the cut, some of these neighbors are in the other hall. It’s only one row, out of thousands. But without this row, you can’t go on. People call it the [[halo]].`,
        mosaic(
          'Hall A=fish 32x20;Hall B=fish 32x20',
          'laid 50;from 50',
          'Each hall lays its half. At the cut, both need a row from the other one',
        ),
      ),
      page(
        'One round, step by step',
        `Each hall keeps an extra row at its edge, only for the stones of its neighbor. In every round, the same thing happens.`,
        walk(
          'Send=Hall A sends its last row, and hall B its first one. Both at the same time.|Keep=The rows end up in the spare places. They’re only there to look at.|Work=Now each hall softens its own rows, as if there were no cut at all.|Swap=The new wall becomes the old one, and the spare rows are out of date again.',
          (i) =>
            tables(
              [
                'Hall A:4x5:row 2|Hall B:4x5:row 1',
                'Hall A:4x5:row 3|Hall B:4x5:row 0',
                'Hall A:4x5:tile 0 2 0 4|Hall B:4x5:tile 1 3 0 4',
                'Hall A:4x5|Hall B:4x5',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Borrow more, drive less',
        `Each trip costs a few microseconds, no matter how little is on the truck. So borrow four rows at once. In the first round, you use all of them. In the second, the outermost one is out of date, but the other three are still fine if you’ve worked them out yourself. After four rounds, you need new ones.

You do a bit of work twice, because the neighbor does these rows too. In exchange, you only drive a quarter as often. If the road is slow to start, that’s a bargain.`,
        lengths(
          '1 row, every round:12|2 rows, every 2 rounds:6|4 rows, every 4 rounds:3',
          'trips',
          'For 12 rounds. The result is the same in all three cases',
        ),
      ),
      page(
        'Hide the trip behind the work',
        `Nobody in the middle of the wall needs the neighbor’s row. So why should they stand around and wait for it?`,
        flip(
          'First send, then work=The rows travel, and both halls wait for them. With every hall you add, the share of waiting grows.',
          'Edges first=Work out the edges first and send them off right away. While they’re on the road, you do the middle. When that’s done, the new rows are there.',
          shifts('Hall:0-3? waits;3-13! all rows|Road:0-3 rows', 'ms', '', '', 14),
          shifts('Hall:0-1! ;1-10! middle|Road:1-4 rows', 'ms', '', '', 14),
        ),
      ),
    ],
    [
      page(
        'The thinner, the worse',
        `With two halls, the wall has one cut. With 64, it’s 63 cuts, and every hall only has a thin strip left. The strip gets thinner, but its edges stay just as long. At some point, everybody mostly works for the neighbors.

That’s why people cut into squares and not into strips as soon as there are many halls. And it’s why you can’t make a small job quick with more and more cards. A large one, on the other hand, gives everybody enough to do.`,
        columns(
          '2 halls:1|8 halls:4|64 halls:34|256 halls:135',
          '%',
          'Borrowed rows per own rows, with 1,000 rows and a halo of 2',
        ),
      ),
    ],
  ),
  1928: lesson(
    [
      page(
        'Eight opinions, one step',
        `Eight cards train the same model, and each of them has read different sentences. So each one has its own idea of how the weights should change. Before anybody takes a step, they have to agree. You add up all eight ideas, and everybody gets the total.

It’s a simple request, and it’s got a name: [[all-reduce]]. The hard part is the size. For a model with 8 billion weights, each of these ideas is a list of 16 GB. And it happens in every step, thousands of times a day.`,
        steps('everybody has a list|add them up, place by place|everybody gets the total'),
      ),
      page(
        'Pass it to the next one',
        `The halls stand in a circle. Each list is cut into as many pieces as there are halls. Here are four halls. A box shows how many of them are already in a piece.`,
        walk(
          'At the start=Everybody only has their own numbers. Each piece has seen one hall.|Round 1=Everybody sends one piece to the next hall, and each a different one. The next hall adds it to its own.|Round 3=After three rounds, every hall has one piece in which all four are included.|Second lap=Now these finished pieces go around once more. They’re only copied, not added. After three more rounds, everybody has everything.',
          (i) =>
            tables(
              [
                'Pieces:4x4:=1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1',
                'Pieces:4x4:cell 0 3:cell 1 0:cell 2 1:cell 3 2:=1 1 1 2 2 1 1 1 1 2 1 1 1 1 2 1',
                'Pieces:4x4:cell 0 1:cell 1 2:cell 2 3:cell 3 0:=1 4 3 2 2 1 4 3 3 2 1 4 4 3 2 1',
                'Pieces:4x4:row 0:row 1:row 2:row 3:=4 4 4 4 4 4 4 4 4 4 4 4 4 4 4 4',
              ][i],
              '',
              'One row per hall, one column per piece',
            ),
        ),
      ),
    ],
    [
      page(
        'It doesn’t get more',
        `Here’s the beautiful part. If one hall collects everything, it has to send the total to all the others. In a ring, each hall sends a little less than two lists, however many there are.`,
        dial(
          'Halls',
          '4|*8|64|1024',
          (n) =>
            `With {} halls, the one in the middle would send **${(n - 1).toLocaleString('en-US')}** lists. In the ring, everybody sends **${((2 * (n - 1)) / n).toFixed(2)}**.`,
          (n) =>
            columns(
              `One for all:${n - 1}|Ring:${((2 * (n - 1)) / n).toFixed(1)}`,
              '',
              'Lists that the busiest hall sends',
            ),
        ),
      ),
      page(
        'The whole family',
        `All-reduce has a few relatives, and you’ll meet them again and again. They’re all about the same question: who has what, and who needs what?

It pays to know their names, because you never write them yourself. There’s a library for it. On cards by NVIDIA, it’s called NCCL. It looks at the map of the roads and decides on its own whether a ring or a tree is quicker.`,
        table(
          'Name,Before,After/Broadcast,one hall has it,everybody has it/Gather,everybody has a piece,one hall has them all/All-gather,everybody has a piece,everybody has them all/All-reduce,everybody has a list,everybody has the sum',
        ),
      ),
    ],
    [
      page(
        'One slow hall holds up all of them',
        `In the ring, everybody waits for the one before them. If a single hall is 10% slower, because it’s a bit warm in there, all of them are 10% slower. With eight halls, you’ll hardly notice this. With 8,000, there’s always one.

So people who run such rings watch the slowest hall and not the average one. If you ever see that all the cards wait at the same time, look for the one that doesn’t. That’s your culprit.`,
        shifts(
          'Hall A:0-8! work;8-12? waits|Hall B:0-8! work;8-12? waits|Hall C:0-12! work|Hall D:0-8! work;8-12? waits',
          'ms',
          '12:now they add',
          'Three of them stand around because of one',
        ),
      ),
    ],
  ),
  1929: lesson(
    [
      page(
        'Too slow, or too big?',
        `There are two reasons to put a model onto several cards, and they aren’t the same. Either it fits onto one card, but it would take you a year. Or it doesn’t even fit.

In the first case, you give every card a copy and let each of them read something else. In the second, that doesn’t help at all, because the copy is too large for each of them. So you have to cut the model itself. And there are two directions in which you can do that.`,
        versus(
          'Too slow: every card gets a copy; each one reads something else; add up after each step',
          'Too big: every card gets a part; all of them read the same; pass on what’s in between',
        ),
      ),
      page(
        'Three ways to do it',
        `Think of the model as a tall building in which the data walks from floor to floor. Tap the three ways.`,
        parts(
          'row',
          'A copy each=Data parallel. Simple, and everybody works on their own. But each card needs room for the whole thing.|A few floors=Pipeline parallel. Card 1 does the lower floors and hands its result to card 2. Little talk, but the upper floors have to wait at first.|A slice of each=Tensor parallel. Every floor is cut through the middle. Nobody waits for a turn, but they have to talk after every floor.',
        ),
      ),
    ],
    [
      page(
        'The gap in the pipeline',
        `If you cut by floors and send one large batch through, only one card has something to do at any time. The others watch. That’s not worth the money.

So you cut the batch into small portions. While card 2 works on the first one, card 1 already does the next. There’s still a gap at the beginning and one at the end, and it’s called the bubble. With 4 cards and 32 portions, it’s less than a tenth of the time.`,
        shifts(
          'Card 1:0-2 1;2-4 2;4-6 3;6-8 4;8-14? |Card 2:0-2? ;2-4 1;4-6 2;6-8 3;8-10 4;10-14? |Card 3:0-4? ;4-6 1;6-8 2;8-10 3;10-12 4;12-14? |Card 4:0-6? ;6-8 1;8-10 2;10-12 3;12-14 4',
          'ms',
          '',
          'Four portions. The dashed parts are the bubble',
        ),
      ),
      page(
        'Which cut fits which road?',
        `The three ways don’t need the same roads. So before you pick one, look at how your cards are connected with each other.`,
        choose(
          'direct roads|a normal network|hardly any connection',
          [
            'With {}, you can cut slices. They talk after every layer, and that’s only quick enough here.',
            'With {}, cut by floors, or give everybody a copy. Both only talk now and then.',
            'With {}, train separate models, or let the copies agree only every few hundred steps.',
          ],
          (i) =>
            steps(
              ['layer|talk|layer|talk', 'many layers|talk|many layers', 'hundreds of steps|talk'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'In the end, you mix them',
        `For the largest models, no single way is enough. So they’re nested. Inside a box with eight cards, where the roads are good, each layer is cut into eight slices. Several boxes in a row take a few floors each. And this whole group exists many times, and every copy reads something else.

One model with 530 billion weights was trained like this in 2021. A single copy of it was spread over 280 cards. That’s the kind of plan people draw on a whiteboard before they switch on anything.`,
        formula('8:slices in a box|×|35:groups of floors|=|280:cards for one copy'),
      ),
    ],
  ),
  1930: lesson(
    [
      page(
        'A hall for one tiny question',
        `Not everybody trains giant models. Many programs only need a GPU now and then: a small network that sorts photos, a notebook that somebody forgot over the weekend. Each of them takes a whole card, and most of the time, the card does nothing.

That’s like renting the entire workshop to frame one picture. So it’d be good if several customers could share it. The question is how, and what happens if one of them misbehaves.`,
        waffle('Working:8|Rented and empty:92'),
      ),
      page(
        'Take turns, or all at once?',
        `If two programs use the same card, the driver lets their kernels take turns. There’s a service that lets them in at the same time, and it’s called [[MPS]].`,
        flip(
          'Take turns=Only one program is in the hall. If its kernel is small, the rest of the hall stays empty until it’s done.',
          'All at once=The kernels of several programs share the cores. The hall is used better, and the small ones don’t have to wait for the large one.',
          shifts('Loud:0-8! a large job;12-20! a large job|Quiet:0-8? waits;8-12 small'),
          shifts('Loud:0-9! a large job;9-18! a large job|Quiet:0-5 small;9-14 small'),
        ),
      ),
    ],
    [
      page(
        'Put up walls',
        `Some large cards can be divided for real. NVIDIA calls it [[MIG]]. An H100 can become up to seven small GPUs, and each of them has its own cores, its own shelves and 10 GB of its own memory. To a program, it looks like a card of its own.

If your neighbor lets something crash or fetches stones like crazy, you don’t notice anything. The price is that the walls are fixed. If six of the seven rooms are empty, the seventh doesn’t get any quicker.`,
        labels(
          'stack',
          'Customer 1=its own cores, 10 GB|Customer 2=its own cores, 10 GB|… and five more=seven rooms, no shared doors',
        ),
      ),
      page(
        'How many rooms do you need?',
        `The rooms don’t have to be the same size. If one customer needs more than the others, you can also give them several.`,
        dial(
          'Rooms',
          '1|2|*3|7',
          (n) =>
            n === 1
              ? 'With {} of the 7, you get about **10 GB** and one seventh of the cores. That’s plenty for a small model that recognizes pictures.'
              : n === 2
                ? 'With {} of the 7, it’s about **20 GB** and two sevenths of the cores. A model with 7 billion weights fits in there.'
                : n === 3
                  ? 'With {} of the 7, it’s about **40 GB** and three sevenths of the cores. Now there’s room for long chats too.'
                  : 'With all {}, you have the whole card with **80 GB**, and there are no walls anymore.',
          () =>
            columns(
              '1 room:10|2 rooms:20|3 rooms:40|All 7:80',
              ' GB',
              'Memory for each customer on an H100',
            ),
        ),
      ),
    ],
    [
      page(
        'Who gets which kind?',
        `Ask two questions. Do you trust the others? And does it matter if you’re slow for a moment?

Colleagues who try things out can take turns. It’s annoying sometimes, but nobody loses money. Many small helpers of the same program fit into the hall together. And if they’re strangers who pay you, they get walls. You don’t want to explain to a customer that somebody else’s program has just crashed theirs.`,
        table(
          'Who shares it,What fits,Why/Colleagues with notebooks,take turns,simple. Nobody’s in a hurry/Helpers of one program,all at once,the hall gets full/Strangers who pay,walls,nobody can disturb the others',
        ),
      ),
    ],
  ),
  1931: lesson(
    [
      page(
        'Every three hours',
        `Meta trained its largest Llama 3 model on 16,384 cards and wrote a report about it. Over 54 days, the training stopped unexpectedly 419 times, so once every three hours. More than half of the stops came from a card or its memory.

And these weren’t bad cards. If one of them only breaks down every five or six years, that’s excellent. But if you have 16,000 of them, five years are over very quickly. And a training run is like the ring: if one’s missing, all of them stop.`,
        formula('54 days:of training|÷|419:interruptions|=|3 hours:between two of them'),
      ),
      page(
        'More halls, less peace',
        `Divide the lifetime of one card by the number of cards. In this example, a single one lasts for almost six years on average.`,
        dial(
          'Cards',
          '1|8|1024|*16384',
          (n) => {
            const h = 50800 / n
            return `With {} card${n > 1 ? 's' : ''}, something breaks every **${h > 9000 ? `${(h / 8766).toFixed(1)} years` : h > 100 ? `${Math.round(h / 24)} days` : h > 24 ? `${(h / 24).toFixed(0)} days` : `${h.toFixed(0)} hours`}**. ${n < 9 ? 'You can forget about that.' : n < 2000 ? 'A run over a few weeks will get hit.' : 'Now a breakdown isn’t an accident anymore. It’s part of the plan.'}`
          },
          () => columns('1:50800|8:6350|1,024:50|16,384:3', ' h', 'Hours between two breakdowns'),
        ),
      ),
    ],
    [
      page(
        'Take a picture of everything',
        `All the learned weights and the notes of the optimizer are in the memory of the cards. If one goes dark, that part is gone, and the rest is worth nothing without it. So you write everything down from time to time. That’s a [[checkpoint]].

How often? If you save too often, you spend your days writing. If you do it too rarely, you lose half a day each time. The best time in between comes from a formula by John Young from 1974. You multiply the time for saving by the time between two breakdowns, double it, and take the root.`,
        formula(
          '√:root of|2:twice|×|1 min:to save|×|180 min:until something breaks|=|19 min:between two saves',
        ),
      ),
      page(
        'What happens at 3 a.m.',
        `Nobody wants to get up for this every three hours, all night long. So everything has to happen on its own.`,
        walk(
          'Dark=Card 9,731 doesn’t answer anymore. All others wait for it in the ring.|Notice=After a set time, the program gives up waiting and stops everywhere.|Replace=Its box is taken out, and a spare one that has been standing around takes its place.|Load=Everybody loads the last checkpoint and goes on from there.',
          (i) =>
            shifts(
              [
                'Cards:0-6! work;6-8? wait',
                'Cards:0-6! work;6-10? wait|Program:10-11 stops',
                'Cards:0-6! work;6-13? wait|Program:10-11 stops;11-13 spare',
                'Cards:0-6! work;6-14? wait;14-20! again|Program:10-11 stops;11-13 spare;13-14 load',
              ][i],
              'min',
              '',
              '',
              20,
            ),
        ),
      ),
    ],
    [
      page(
        'The quiet ones are worse',
        `A card that goes dark is honest. You see it right away. It’s worse if a card keeps running and counts wrong once in a while. The training doesn’t stop then, it only gets a little strange, and you may notice it a week later.

That’s why these systems watch more than “is it still on?”. They look for cards that are slower than the others, for weights that suddenly jump, and for memory that has to correct more and more errors. And they keep older checkpoints, in case the last one is already spoiled.`,
        tiles(
          'It goes dark=You notice at once, and load the last copy|It gets slow=It holds up everybody. Compare it with the others|It counts wrong=Watch for sudden jumps, and keep older copies',
        ),
      ),
    ],
  ),
  1932: lesson(
    [
      page(
        'First, count the sums',
        `Somebody comes in and says: “We want to train a model with 70 billion weights, and it should read 15 trillion words. What does that cost?” You could shrug. Or you take a pencil.

For each word and each weight, a training run needs about six sums: two on the way in, and four on the way back. That’s a rule of thumb, but a good one. So here we get 6.3 with 24 zeros. Whether you need a thousand cards or ten thousand all follows from this number.`,
        formula('6:sums|×|70 billion:weights|×|15 trillion:words|=|6.3 × 10²⁴:sums in all'),
      ),
      page(
        'From the sums to the bill',
        `Now you only have to divide a few times, and be honest about what you lose on the way. Follow it with 8,192 cards.`,
        walk(
          'On the box=An H100 promises nearly 1,000 trillion sums per second, with its special units and 16 bits.|In real life=You get about 40% of that. The road, the gaps, everything you’ve seen in this course.|Talking and breaking=The cards have to agree after each step, and now and then, one goes dark. Another fifth is gone.|The result=It takes about a month. With 8,192 cards at $2.40 per hour, that’s roughly 14 million dollars.',
          (i) =>
            columns(
              [
                'The box:989',
                'The box:989|Real life:396',
                'The box:989|Real life:396|In the crowd:312',
                'Days:29|Million dollars:14',
              ][i],
              '',
              i < 3 ? 'Trillion sums per second and card' : '',
            ),
        ),
      ),
    ],
    [
      page(
        'What you decide, and in which order',
        `Start with the memory: does a copy fit onto one card, one box, or several? That gives you the way to cut it. Then come the roads, because the cut decides how much the cards have to talk. After that, you look at how many cards you can really keep busy.

Only then does the date come in. People like to do it the other way around, start with the date, and order cards. Then they stand there with 16,000 of them and find out that a third of the time goes into waiting.`,
        steps(
          'does it fit?|how do you cut it?|which roads does that need?|how many cards stay busy?|when is it done?',
        ),
      ),
      page(
        'More cards, fewer days, more money',
        `If you double the cards, it takes half as long. Nearly. The small rest that’s missing is what you pay extra.`,
        dial(
          'Cards',
          '2048|4096|*8192|16384',
          (n) =>
            `With {} cards, it takes about **${({ 2048: 108, 4096: 55, 8192: 29, 16384: 15 } as Record<number, number>)[n]} days** and costs **$${({ 2048: 12.7, 4096: 13.1, 8192: 13.5, 16384: 14.1 } as Record<number, number>)[n]} million**. ${n < 4000 ? 'Cheap, but by then, somebody else has a better model.' : n > 9000 ? 'Half a month less, and it hardly costs more. If you can get that many cards.' : 'That’s the plan from the last page.'}`,
          () => columns('2,048:108|4,096:55|8,192:29|16,384:15', ' days'),
        ),
      ),
    ],
    [
      page(
        'The wall is finished',
        `The train station opens on a Monday. People hurry past the wall with their coffee, and hardly anybody knows that eight million stones are in it, or that it took a crowd that walked in step.

You do now. You know why a crowd beats a genius, why an \`if\` costs seats, why the road is nearly always the brake, and why you measure before you change anything. That holds for a mosaic, for a game, and for the largest computers in the world. The next time something’s slow, don’t ask for a faster hall. Ask who’s waiting, and for what.`,
        story(
          'A crowd=Thousands of simple workers, one slip of paper|In step=32 people, one voice|Close by=Fetch it once, use it often|Together=Many halls, and good roads between them',
        ),
      ),
    ],
  ),
} as Record<number, Told>
