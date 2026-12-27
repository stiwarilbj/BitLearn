import {
  cheat,
  choose,
  columns,
  compare,
  crew,
  dial,
  flip,
  formula,
  lengths,
  lesson,
  note,
  page,
  parts,
  shifts,
  steps,
  table,
  tables,
  tiles,
  trolley,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1917: lesson(
    [
      page(
        'Everything’s a table',
        `A picture is a table of stones. A sound is a long row of numbers. A sentence is a table too: one row per word, and in each row a few thousand numbers that say what the word is like.

If you want to turn a picture, mix three colors, or let a neural network answer you, you nearly always do the same thing. You multiply one table with another. That’s called a [[matrix multiplication]], and it’s the reason why the world is buying so many GPUs right now.`,
        tables(
          'Table A:3x3:=2 0 1 1 3 0 0 1 2|Table B:3x3:=1 2 0 0 1 1 3 0 1|Result:3x3:=5 4 1 1 5 3 6 1 3',
          '×|=',
          'Two tables go in, one comes out',
        ),
      ),
      page(
        'Row times column',
        `One field of the result needs one whole row and one whole column. You walk along both at the same time, multiply in pairs, and add everything up. Let’s follow the field in the middle.`,
        walk(
          'Pick a field=The field in row 2 and column 2 needs row 2 from the left and column 2 from the right.|First pair=The first number of the row times the first of the column: 1 × 2 gives 2.|Second pair=3 × 1 gives 3. Together, that’s 5 so far.|Third pair=0 × 0 gives nothing. So the field is 5, and we’re done with it.',
          (i) =>
            tables(
              `Left:3x3:${['row 1', 'cell 1 0', 'cell 1 1', 'cell 1 2'][i]}:=2 0 1 1 3 0 0 1 2|Right:3x3:${['col 1', 'cell 0 1', 'cell 1 1', 'cell 2 1'][i]}:=1 2 0 0 1 1 3 0 1|Result:3x3:cell 1 1:=· · · · ${['?', '2', '5', '5'][i]} · · · ·`,
              '×|=',
            ),
        ),
      ),
    ],
    [
      page(
        'It gets a lot very quickly',
        `A table with twice as many rows and columns has four times as many fields. And each field needs twice as many sums. So it’s eight times the work.`,
        dial(
          'Rows and columns',
          '100|*1000|2000|4000|8000',
          (n) =>
            `With {} in each direction, that’s **${((n / 1000) ** 3).toLocaleString('en-US')} billion** multiplications. ${n <= 100 ? 'You wouldn’t even notice.' : n < 4000 ? 'A good laptop needs a moment for this.' : 'And a language model does many of these for every word it writes.'}`,
          () =>
            columns('1,000:1|2,000:8|4,000:64|8,000:512', ' bn', 'Multiplications by size of the table'),
        ),
      ),
      page(
        'The middle has to match',
        `The tables don’t have to be square. But a row on the left must have as many numbers as a column on the right, because they’re taken in pairs. If that fits, the result gets its height from the left one and its width from the right one.

When a program with neural networks stops with an error, it’s very often this. Somebody has 64 rows of 512, and the next table wanted 256. So write the sizes next to each other before you start looking for anything more complicated.`,
        tables(
          'Two rows of three:2x3:row 0|Three rows of four:3x4:col 1|Two rows of four:2x4:cell 0 1',
          '×|=',
          'The two threes meet in the middle, and they’re gone in the result',
        ),
      ),
    ],
    [
      page(
        'Made for a crowd',
        `Each field of the result can be worked out on its own. Nobody has to know what the neighbor’s doing, and nobody waits for anybody. There’s no \`if\` either, so the whole crew walks in step.

And there’s something else. With 1,000 rows, every number you’ve fetched is needed a thousand times. So you have many sums for each trip to the warehouse, and that’s the thing GPUs have too few of otherwise. At least if you do it cleverly. That’s what comes next.`,
        tiles(
          'No waiting=Each field is a job of its own|No branches=The whole crew does the same|Lots to do=Every number is used a thousand times',
        ),
      ),
    ],
  ),
  1918: lesson(
    [
      page(
        'Rows are easy, columns aren’t',
        `The numbers of a table lie in the warehouse row by row. If you want a row, one trolley brings you 32 numbers at once. But if you want a column, each number lies on another trolley. You get 32 of them, take a single number from each, and send the rest back.

And it gets worse: the neighbor needs the next column, and calls the same 32 trolleys all over again.`,
        trolley(
          'Along the row:0-31:one trip|Down the column:0:one number per trip',
          'What lies next to each other in the warehouse',
        ),
      ),
      page(
        'Cut the table into tiles',
        `The sums stay exactly the same. Only the order changes: you take a small square from the left and one from the right, and do everything you can with them before you fetch the next pair. That’s [[blocking]] for tables.`,
        choose(
          'field by field|tile by tile',
          [
            'If you go {}, you fetch a row and a column, use each number once, and forget it.',
            'If you go {}, both squares lie on the shelf, and everybody in the room uses them.',
          ],
          (i) =>
            tables(
              [
                'Left:4x4:row 0|Right:4x4:col 0|Result:4x4:cell 0 0',
                'Left:4x4:tile 0 1 0 1|Right:4x4:tile 0 1 0 1|Result:4x4:tile 0 1 0 1',
              ][i],
              '×|=',
            ),
        ),
      ),
    ],
    [
      page(
        'How big may a tile be?',
        `Three of them have to fit on the shelf: one from the left, one from the right, and one for the result. A room usually has 48 KB of shared memory, and a number takes 4 bytes. With tiles of 64 by 64, that’s exactly full.

Bigger isn’t possible, and it wouldn’t bring much anymore either. A lot of programs take 16 or 32, so there’s some room for other things.`,
        lengths(
          '16 by 16:3|32 by 32:12|64 by 64:48|128 by 128:192',
          'KB',
          'Room for three tiles. There are 48 KB per block',
        ),
      ),
      page(
        'What it saves',
        `Without tiles, each sum needs two numbers from the warehouse. With tiles, a number that’s been fetched once is used as many times as the tile is wide.`,
        dial(
          'Side of a tile',
          '1|4|*16|32|64',
          (n) =>
            n < 2
              ? 'With tiles of {}, nothing changes. Two numbers are fetched for every sum.'
              : `With tiles of {}, there’s one trip for every **${n / 2} sums**. ${n < 16 ? 'That helps, but the road is still full.' : n < 64 ? 'Now the crews begin to be the limit.' : 'More doesn’t fit on the shelf.'}`,
          () => columns('1:2000|4:500|16:125|32:63|64:31', '', 'Numbers fetched for every 1,000 sums'),
        ),
      ),
    ],
    [
      page(
        'And then use the finished one',
        `It’s good to understand tiles. It’s less good to write them yourself for work. The people who build the cards have a library for it, called cuBLAS, and it knows the size of every shelf and every special unit in every card. It’s usually several times faster than anything you’d write in a week.

Your own version still has a purpose. You’ll recognize the same idea in every other problem where people run to the warehouse too often.`,
        note(
          'In real life',
          'NVIDIA: cuBLAS|AMD: rocBLAS|In Python: PyTorch calls them for you|Your own: to learn, or if your tables are special',
        ),
      ),
    ],
  ),
  1919: lesson(
    [
      page(
        'Fetching costs more than counting',
        `When a chip multiplies two numbers, the multiplication itself takes very little energy. Getting the numbers there takes a lot more. A trip to the memory outside costs several hundred times as much as the sum.

And even a normal core does a lot around it. It reads the command, finds out what it means, looks into three pockets, does the sum, and puts the result back into a pocket. Then it starts all over for the next one. For tables, all of this is always the same. Couldn’t you just leave it out?`,
        lengths(
          'One multiplication:4|From the cache:50|From the memory:1950',
          'picojoules',
          'Typical values for an older chip, from a well-known talk of 2014',
        ),
      ),
      page(
        'Numbers that hand themselves on',
        `Imagine small machines standing in a square. Each one multiplies two numbers, adds the result to what it already has, and gives both numbers to its neighbors. That’s a [[systolic array]], named after the heartbeat.`,
        walk(
          'Beat 1=Only the first machine has something to do. It works out 1 × 5.|Beat 2=It gets the next pair. And it has already handed its old numbers on, to the right and down.|Beat 3=Now the first one’s done. The others are still at it.|Beat 4=The last machine finishes. Nobody has read a number twice.',
          (i) =>
            tables(
              `Machines:2x2:${['cell 0 0', 'cell 0 0:cell 0 1:cell 1 0', 'cell 0 1:cell 1 0:cell 1 1', 'cell 1 1'][i]}:=${['5 0 0 0', '19 6 15 0', '19 22 43 18', '19 22 43 50'][i]}`,
            ),
        ),
      ),
    ],
    [
      page(
        '64 in one beat',
        `NVIDIA built the first units of this kind into the V100 and called them [[tensor cores|tensor core]]. Such a unit takes two tables of 4 by 4, multiplies them, and adds a third one. For that, it has to do 64 multiplications with 64 additions, and it starts with new tables in every beat.

There are eight of them in each room. An ordinary core manages a single one of these sums in the same time.`,
        formula('4:rows|×|4:columns|×|4:pairs for each field|=|64:sums in one beat'),
      ),
      page(
        'Three kinds of workers',
        `Tap the machines and compare them. The more different things a machine can do, the less it gets done in one beat.`,
        parts(
          'row',
          'Normal core=It can do anything: compare, branch, calculate addresses. One sum per beat.|Tensor core=It sits in a GPU, next to the normal cores. Small tables, and only with a few kinds of numbers.|TPU=A chip from Google that’s built around one big square. The first one had 256 by 256 machines for numbers with 8 bits.',
        ),
      ),
    ],
    [
      page(
        'What you pay for it',
        `A tensor core only helps if your problem is a table. It can’t sort, it can’t search, and it doesn’t care that half of your numbers are zero. It multiplies them all the same.

That’s why a card has two very different numbers on the box. An H100 does 67 trillion ordinary sums per second with 32 bits. With its tensor cores and 16 bits, it’s 990 trillion. If your program doesn’t multiply tables, you’ve paid for a hall that you never enter.`,
        lengths(
          'Normal cores, 32 bits:67|Tensor cores, 16 bits:990',
          'trillion',
          'The same H100, in one second. Multiply and add count as two',
        ),
      ),
    ],
  ),
  1920: lesson(
    [
      page(
        'A neuron goes shopping',
        `You have a list with amounts and a list with prices. You multiply them in pairs, add everything up, and get one number to pay. A neuron does nothing else.

The amounts are what comes in: the brightness of a pixel, for example. The prices are the [[weights|weight]], and they say how much each input matters to this neuron. They may be negative too, like a coupon. If a lot comes in where the weights are large, the sum gets large, and the neuron “has seen something”.`,
        formula('2 × 3:apples|+|1 × 4:bread|–|2 × 1:coupons|=|8:to pay'),
      ),
      page(
        'Many lists, many shoppers',
        `One neuron is a row times a column. Now put more neurons below each other, and more inputs next to each other.`,
        choose(
          'one neuron and one picture|three neurons and one picture|three neurons and four pictures',
          [
            'With {}, you have one row, one column, and one number.',
            'With {}, there are three rows of weights. That’s a layer, and it gives you three numbers.',
            'With {}, both sides are tables. The work is four times as much, but the weights only have to be fetched once.',
          ],
          (i) =>
            tables(
              [
                'Weights:1x4:row 0|Pictures:4x1:col 0|Out:1x1:cell 0 0',
                'Weights:3x4:row 0|Pictures:4x1:col 0|Out:3x1:cell 0 0',
                'Weights:3x4:row 0|Pictures:4x4:col 0|Out:3x4:cell 0 0',
              ][i],
              '×|=',
            ),
        ),
      ),
    ],
    [
      page(
        'The small bend in between',
        `Between two layers, there’s a tiny step that’s easy to miss: everything below zero becomes zero. It’s called [[ReLU]], and nearly every network has it, or something like it.

Without this bend, you could multiply all the tables with each other beforehand and would be left with only one. A hundred layers could do no more than a single one. With it, each layer can decide what it lets through.`,
        compare(
          'Before=The sums, as they come out.',
          'After=Nothing below zero gets through.',
          tables('Four neurons:1x4:cell 0 1:cell 0 3:=3 −1 5 −2'),
          tables('Four neurons:1x4:cell 0 1:cell 0 3:=3 0 5 0'),
        ),
      ),
      page(
        'How many prices are there?',
        `If a layer has as many outputs as inputs, it needs one weight for each pair. That’s the area of a square.`,
        dial(
          'Neurons in the layer',
          '256|1024|*4096|8192',
          (n) =>
            `With {} neurons, that’s **${n < 1000 ? '65,536' : `${Math.round((n * n) / 1e6)} million`}** weights, or ${n < 1000 ? '131 KB' : `${Math.round((n * n * 2) / 1e6)} MB`} with 2 bytes each. ${n >= 4096 ? 'And a model has dozens of such layers.' : 'That’s still small.'}`,
          () => columns('256:0.1|1,024:2|4,096:34|8,192:134', ' MB'),
        ),
      ),
    ],
    [
      page(
        'Even attention is only tables',
        `Language models have one more ingredient, and it’s called [[attention]]. For every word, it works out how much it should listen to each of the others. That sounds different, but look at how it’s done.

Every word gets a question, a label and a content, each a row of numbers. All questions times all labels gives a table with points: who fits to whom? Then these points, times all contents, give the result. So it’s two more multiplications of tables. That’s why the same card is good at pictures, sounds and chats.`,
        steps(
          'questions times labels|points for each pair|points times contents|a new row for each word',
        ),
      ),
    ],
  ),
  1921: lesson(
    [
      page(
        'Weights times bytes',
        `“Llama 3, 8B” means that this model has eight billion weights. Each of them is a number, and with 16 bits, a number takes 2 bytes. So the model needs 16 GB before it’s said a single word.

You should be able to do this in your head. Billions of weights times bytes per weight gives you gigabytes, without any conversion. Does it fit on your card? Then you still need some room for the conversation, and we’ll get to that.`,
        formula('8 billion:weights|×|2 bytes:for each of them|=|16 GB:in the memory of the card'),
      ),
      page(
        'What training brings along',
        `Now you don’t only want to ask the model something. You want to change it. Watch how the pile grows for a model with one billion weights, with 32 bits for each number.`,
        walk(
          'The weights=4 GB. That’s what everybody thinks of.|The slopes=For each weight, you work out in which direction it should move. Another 4 GB.|The notes=The usual optimizer is called Adam. It keeps two numbers for each weight: another 8 GB.|What the layers put out=To work out the slopes, you still need all results in between. This part grows with the batch.',
          (i) =>
            columns(
              [
                'Weights:4',
                'Weights:4|Slopes:4',
                'Weights:4|Slopes:4|Notes:8',
                'Weights:4|Slopes:4|Notes:8|Results:12',
              ][i],
              ' GB',
            ),
        ),
      ),
    ],
    [
      page(
        'Three ways to make room',
        `Work out again: you only keep the results of every few layers and do the rest a second time when you need them. In one experiment, 48 GB became 7, and it took 30% longer. This is called [[checkpointing|gradient checkpointing]].

Train only a small part: you freeze the big tables and put two narrow ones next to each of them. This is called [[LoRA]], and the slopes and notes nearly vanish.

And the third way is to use fewer digits, which gets a lesson of its own.`,
        tiles(
          'Work it out again=Less memory, some more time|Train a small add-on=The large tables stay as they are|Use fewer digits=Half the bytes, twice the speed',
        ),
      ),
      page(
        'Only asking is cheaper',
        `If you only want answers, there are no slopes and no notes. And you can shorten the weights a lot more, because nobody has to change them in small steps. That’s called [[quantization]].`,
        flip(
          '16 bits=Llama 3 with 70 billion weights takes 140 GB. You need two large cards for that.',
          '4 bits=The same model takes 35 GB. It fits on one large card, or on two gaming cards. The answers get slightly worse, and often nobody notices.',
          columns('Weights:140|One H100:80', ' GB'),
          columns('Weights:35|One H100:80', ' GB'),
        ),
      ),
    ],
    [
      page(
        'Out of memory, what now?',
        `You’ll meet this message sooner or later: “CUDA out of memory”. Go through the list from the top. The first entries cost you nothing but a try, and the last ones cost money.

And look at when it happens. If it’s right at the start, the model is too large. If it comes after three hours, something’s holding on to memory it doesn’t need anymore.`,
        cheat(
          'When the card is full',
          'Smaller batch: halves what the layers put out|16 bits: halves nearly everything|Work it out again: up to a third more time|Small add-on: if the model already knows most of it|Several cards: that’s the next unit',
        ),
      ),
    ],
  ),
  1922: lesson(
    [
      page(
        'Where the digits are cut off',
        `A [[float]] has 32 bits and keeps about seven digits. With 16 bits, there are two popular versions. The older one, FP16, keeps about three digits, and it can’t hold anything above 65,504. The newer one is called BF16. It keeps the large range of the long version, but only two to three digits.

Why would you do that? Because you fetch half as much, twice as many fit into the memory, and the tensor cores are several times faster with short numbers.`,
        table(
          'Kind,Bytes,Digits,Largest number/FP32,four,about seven,a 3 with 38 zeros/FP16,two,about three,!!65 thousand/BF16,two,two to three,a 3 with 38 zeros',
        ),
      ),
      page(
        'Two ways to lose a small step',
        `While a network learns, its weights move in tiny steps. With FP16, such a step can get lost in two different places.`,
        flip(
          'Too small=Below about 0.00000006, FP16 has nothing but zero. Many slopes are smaller than that, so they’re gone before anybody has used them.',
          'Rounded away=Next to a 1, the closest neighbor in FP16 is about 1.001. If you add less than half of that gap, you get 1 again.',
          formula('0.00000002:the slope|→|0:stored with 16 bits'),
          formula('1:the weight|+|0.0001:the step|=|1:stored with 16 bits'),
        ),
      ),
    ],
    [
      page(
        'One remedy for each',
        `Against numbers that are too small, you multiply. If the error at the end is a thousand times larger, all slopes are a thousand times larger too, and they survive. Before you use them, you divide by a thousand again, in 32 bits. This is [[loss scaling]].

Against rounding, you keep one exact copy of the weights with 32 bits. The steps are added up there. For the big multiplications, you make a short copy each time. Both together are called [[mixed precision]].`,
        steps(
          'exact weights, 32 bits|short copy, 16 bits|all the large tables|slopes times 1,024|divide, then add to the exact ones',
        ),
      ),
      page(
        'Finding the right factor',
        `Too small a factor doesn’t help, and with too large a one, the slopes burst through the ceiling of 65,504. So you let the program look for it. This is how PyTorch does it.`,
        walk(
          'Start high=The factor starts at 65,536. That’s often too much.|It bursts=One of the slopes becomes infinite. This step is thrown away, and the factor is halved.|Again=Still too much? Halve it once more. After a few steps, it’s found.|Dare more=After 2,000 good steps in a row, it’s doubled. Maybe it works now.',
          (i) =>
            columns(
              [
                'Step 1:65536',
                'Step 1:65536|Step 2:32768',
                'Step 1:65536|Step 2:32768|Step 3:16384',
                'Step 1:65536|Step 2:32768|Step 3:16384|Step 2,003:32768',
              ][i],
              '',
              'The factor',
            ),
        ),
      ),
    ],
    [
      page(
        'Why everybody likes BF16',
        `BF16 cuts the digits and keeps the range. The slopes don’t become zero, so you don’t need a factor at all. You still keep the exact copy of the weights, because the rounding is even coarser.

That’s why most large models are trained with it today. And it shows something that surprises many people: networks don’t mind if each number is a little off. What they can’t take is when it’s always off in the same direction, or when it’s gone.`,
        versus(
          'FP16: three digits; small range; needs a factor',
          'BF16: two to three digits; the large range; no factor needed',
        ),
      ),
    ],
  ),
  1923: lesson(
    [
      page(
        'An empty bus costs the same',
        `If you send a single question to a GPU, nearly the whole hall stays empty. All weights are fetched from the warehouse, used for this one question, and forgotten. With eight questions, the same weights are fetched once and used eight times.

So you put questions together into a [[batch]]. In our example, the ride takes 20 milliseconds, plus half a one for each passenger. With 64 passengers, it takes two and a half times as long, and it does 64 times the work.`,
        lengths(
          '1 question:20.5|8 questions:24|64 questions:52',
          'ms',
          'One ride in our example, with more and more passengers',
        ),
      ),
      page(
        'What one passenger costs',
        `Divide the time of the ride by the number of passengers. At first, each one makes it a lot cheaper. After a while, it hardly matters.`,
        dial(
          'Passengers',
          '1|8|*32|64|256',
          (n) =>
            `With {}, a ride takes ${20 + n / 2} ms. That’s **${((20 + n / 2) / n).toFixed(1)} ms** per question, or ${Math.round((n / (20 + n / 2)) * 1000).toLocaleString('en-US')} per second. ${n < 8 ? 'A waste.' : n < 64 ? 'That’s a good place to be.' : 'You hardly win anything now, and everybody sits there for longer.'}`,
          () => columns('1:20.5|8:3|32:1.1|64:0.8|256:0.6', ' ms', 'Time for one question'),
        ),
      ),
    ],
    [
      page(
        'The first one waits for the last',
        `A full bus has a price, and the first passenger pays it. They get on, look around, and then nothing happens, because 31 seats are still empty. The last one jumps on and leaves right away.

So the question isn’t how long a ride takes. It’s how long the unluckiest passenger is on the road, from getting on to getting off. And that’s what you promise your customers.`,
        shifts(
          'First:0-40? waits;40-76! ride|Middle:20-40? waits;40-76! ride|Last:39-40? ;40-76! ride',
          'ms',
          '40:the bus leaves',
          'The same ride, and very different journeys',
          80,
        ),
      ),
      page(
        'Two rules for the driver',
        `The driver leaves when the bus is full, or when a certain time has passed. Whatever happens first. You choose both numbers.`,
        choose(
          'leave at once|wait for 10 ms at most|wait until it’s full',
          [
            'If you {}, nobody waits at the stop. But with a lot of questions, the bus can’t keep up, and a line forms behind it.',
            'If you {}, there’s a group on board most of the time, and the wait has an end. That’s how most services do it.',
            'If you {}, the ride is as cheap as possible. At three in the morning, though, somebody sits there for half an hour.',
          ],
          (i) =>
            shifts(
              [
                'First:0-21! ride|Second:5-21? waits;21-42! ride',
                'First:0-10? waits;10-31! ride|Second:5-10? ;10-31! ride',
                'First:0-70? waits;70-91! ride|Second:5-70? waits;70-91! ride',
              ][i],
              'ms',
            ),
        ),
      ),
    ],
    [
      page(
        'Long and short passengers',
        `Sentences have different lengths, but a table needs straight edges. So the short ones are filled up with nothing until all of them are as long as the longest. This is called [[padding]], and the crews work through the nothing just as carefully.

Put sentences of similar length together, and most of it disappears. And there’s an even better idea for chats, where you don’t know the length beforehand. It’s coming up in the next lesson.`,
        crew(
          'One:0-29|Two:0-6|Three:0-11|Four:0-3|Five:0-31',
          'Gray is filled up with nothing, only because the last sentence is so long',
          32,
        ),
      ),
    ],
  ),
  1924: lesson(
    [
      page(
        'Reading and writing are two jobs',
        `When you ask a chat something, two very different things happen. First, it reads your question. All words go through the model at the same time, as one large table. The crews are busy, and the sums are the limit.

Then it writes the answer, and that goes word by word. For each new word, all weights have to come from the warehouse again, for a tiny bit of work. Now the road is the limit. So people watch two numbers: how long until the first word, and how quickly the others follow.`,
        versus(
          'Reading: all words at once; the sums are the limit; until the first word',
          'Writing: one word at a time; the road is the limit; the speed after that',
        ),
      ),
      page(
        'What a conversation weighs',
        `The model keeps notes about every word that’s been said, so it doesn’t have to work them out again. That’s the [[KV cache]]. For Llama 3 with 8 billion weights, it’s about 128 KB per [[token]].`,
        dial(
          'Tokens in each chat',
          '500|*2000|8000|32000',
          (n) =>
            `With {} tokens, one chat needs **${n < 8000 ? `${(n * 0.131).toFixed(0)} MB` : `${(n * 0.000131).toFixed(1)} GB`}**. After the weights, an H100 has about 60 GB left, so there’s room for ${Math.round(60000 / (n * 0.131)).toLocaleString('en-US')} of them at the same time.`,
          () => columns('500:916|2,000:229|8,000:57|32,000:14', '', 'Chats that fit on one card'),
        ),
      ),
    ],
    [
      page(
        'Nobody waits for the longest answer',
        `If you put chats into groups, somebody always gets the long answer. All the others are finished and still block their seats.`,
        flip(
          'Group by group=The next group only gets in when everybody in the first one is done. New questions wait outside, and half of the seats do nothing.',
          'Seat by seat=As soon as one answer is finished, the next question gets its seat, in the middle of the ride. This is called [[continuous batching]].',
          shifts(
            'Seat 1:0-3 A;3-9? empty;9-13 D|Seat 2:0-9 B;9-11 E|Seat 3:0-4 C;4-9? empty;9-15 F',
            's',
          ),
          shifts('Seat 1:0-3 A;3-7 D;7-9 G|Seat 2:0-9 B|Seat 3:0-4 C;4-6 E;6-12 F', 's'),
        ),
      ),
      page(
        'Notes on loose pages',
        `How much memory do you set aside for a new chat? You don’t know how long it’ll be. Older systems reserved the maximum for everybody, and most of it stayed empty. The authors of vLLM measured this: only 20 to 38% of that memory was really used.

Their idea comes from operating systems. The memory is cut into small pages, and each chat gets the next one when its last page is full. They lie wherever there’s room. So more chats fit on the same card, and it answers two to four times as many questions.`,
        lengths(
          'Reserved for the maximum:20|With perfect foresight:38|Page by page:95',
          '%',
          'How much of the memory for notes is really used. The last one is “nearly all”',
        ),
      ),
    ],
    [
      page(
        'The whole plan on one page',
        `You now know enough to talk about any chat service. Start with the memory, because it decides how many people fit. Then look at the first word, then at the ones after it.

And be careful with averages. If the first word takes half a second on average, one in a hundred might still wait for ten. That’s the person who’ll write you a message about it.`,
        cheat(
          'Answering a thousand people',
          'Will it fit? weights plus notes per chat|First word late? too many wait outside|Slow after that? too many on one card|Seats empty? fill them in the middle of the ride|Memory empty? hand it out page by page|Still too slow? shorter numbers, or more cards',
        ),
      ),
    ],
  ),
} as Record<number, Told>
