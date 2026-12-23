import { python } from '../../run/model.ts'
import { bars, budget, fmt, heat, nums, ribbon, swap, tune } from '../model.ts'
import { memory } from '../math.ts'
import { build, match, place, rank, sort, spot } from '../../play/model.ts'
import {
  choose,
  compare,
  dial,
  formula,
  labels,
  lengths,
  live,
  machine,
  note,
  page,
  sim,
  story,
  talk,
  teach,
  tiles,
  versus,
} from '../../read/model.ts'

export const inference = [
  teach(
    [
      page(
        'A pause, then a stream',
        `You have probably noticed the rhythm of a chat assistant. You press enter, there is a short wait, and then the words come at a steady pace. Those are two different kinds of work.

First the model reads your entire prompt, which is called [[prefill]]. Then it writes, one token at a time, which is called [[decode]].`,
        versus(
          'Prefill: Reads the whole prompt; All tokens together; Causes the pause',
          'Decode: Writes the reply; One token at a time; Sets the pace',
        ),
      ),
      page(
        'Why reading is quicker',
        `Your prompt is already complete. All its tokens are known, so the chip can work on them side by side, just as in training. A thousand tokens may take barely longer than a hundred.

Writing has no such luck. Each token depends on the one before it, and nobody can work on word seven while word six is still unknown.`,
        tune(
          'Tokens written',
          6,
          1,
          (x) =>
            bars(
              'Prefill passes|Decode passes',
              [1, x - 1],
              'The last step of reading already gives the first new token',
              '',
              6,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Two numbers for speed',
        `Since there are two phases, one number won't describe the speed. People quote the [[time to first token]], which is mostly prefill, and the time per token after that, which is decode.

Which one matters depends on the job. In a chat, the first word should come quickly. For summarizing ten thousand documents overnight, nobody is watching, and total throughput is what counts.`,
        bars(
          'Time to first token|Each token after',
          [600, 25],
          'Example figures in milliseconds',
          ' ms',
        ),
        choose('chatting|summarizing overnight|autocompleting code', [
          'For {}, watch the **first word**. A pause of two seconds feels long.',
          'For {}, watch the **total**. Nobody is waiting for the first word.',
          "For {}, watch **both**. A suggestion that arrives after you've typed the line is worthless.",
        ]),
      ),
      page(
        'Why the stream has a steady beat',
        `Every step of the writing loop does roughly the same amount of work: read all the weights once, look at the notes, choose a token. So the tokens arrive like the ticks of a clock.

A person reads around five tokens a second. Anything beyond ten feels quick enough in a chat. If a program is reading, faster is always better, and it's rarely fast enough.`,
        lengths(
          'You reading:200|Slow model:80|Fast model:15',
          'ms per token',
          'Typical figures. The slow model already writes faster than you read.',
        ),
      ),
    ],
    [
      page(
        'Where the time goes',
        `Put numbers on it and you can predict how long a request will take. Reading 2,000 tokens at 5,000 per second takes 0.4 seconds. Writing 300 tokens at 50 per second takes 6 seconds.

So the *answer* costs far more time than the question, although it's much shorter. If you want speed, ask for a shorter answer. Trimming the prompt won't help nearly as much.`,
        dial(
          'Tokens in the answer',
          '50|*300|1000',
          (n) =>
            `Reading takes 0.4 seconds. Writing {} tokens takes **${n / 50}** ${n === 50 ? 'second' : 'seconds'}. Together that makes **${(n / 50 + 0.4).toFixed(1)}**.`,
        ),
      ),
    ],
    [
      'Reading a prompt can be done in parallel because all of its tokens are known. Writing cannot.',
      'The first new token comes out of prefill, so later tokens need one decode pass each.',
    ],
    sort(
      'Which phase does each of these belong to?',
      'Reading the prompt|Writing the reply',
      'All tokens are known at the start>0|A long document makes it slower>0|It decides how long you wait for the first word>0|Each step waits for the one before>1|It sets how fast the words stream>1',
      'Which phase already has all of its tokens?',
      'A long prompt lengthens the pause. The streaming that follows is a separate process, with its own speed.',
    ),
  ),
  teach(
    [
      page(
        'Don’t reread the book',
        `Imagine that after every word you wrote, you had to reread your letter from the beginning. By page two, you'd be spending nearly all your time reading.

A naive model does exactly this. Each new token needs the keys and values of all earlier tokens, and it would work them out again every time. But they don't change. So why not write them down?`,
        ribbon(
          'To write token 8, the naive way',
          '1|2|3|4|5|6|7|8',
          'All eight are computed again',
          nums(8),
        ),
      ),
      page(
        'Keep the notes',
        `The [[KV cache]] stores the keys and values of every token so far. For each new token, the model computes one new pair, adds it to the store and looks up the rest.

Step through both modes. After eight tokens, the naive way has done 36 pieces of work and the cache has done 8. The longer the text, the wider the gap.`,
        live('cache'),
      ),
    ],
    [
      page(
        'What the cache can’t skip',
        `The new token must still *look at* everything in the store. Its query is compared with every saved key, and that work grows with the text. The cache spares you from preparing the notes again. It doesn't spare you from consulting them.

In long chats, fetching those notes from memory often takes longer than the arithmetic. The chip ends up waiting for data.`,
        versus('Saved: Making old keys and values', 'Still needed: Comparing with every old key'),
        labels(
          'row',
          'Prepare=Make one new query, key and value. The cache keeps this small and constant.|Compare=Check the new query against every saved key. This grows with the text.|Collect=Fetch the values and mix them. This grows too.',
        ),
      ),
      page(
        'Why the notes never go stale',
        `This trick only works because of a rule you already know. A token can't see the future. So its key and value depend on what came before it, and nothing that you add later can change them.

In a model that looks both ways, every new word could change the notes of every earlier word. There would be nothing worth saving. The mask that seemed like a restriction turns out to be what makes writing affordable.`,
        python(
          `looks = "back"  # try "both ways"
text = ["the", "bank", "of"]

def note(i, words):
    # What this word knows about the others
    return words[:i + 1] if looks == "back" else list(words)

old = [note(i, text) for i in range(3)]
text = text + ["Scotland"]
new = [note(i, text) for i in range(3)]
changed = sum(a != b for a, b in zip(old, new))
print("notes to throw away:", changed)`,
          'Let it look both ways: set `looks` to `"both ways"`.',
          'looks = "back" ~> looks = "both ways"',
          'notes to throw away: 3',
        ),
      ),
    ],
    [
      page(
        'What it saves over a whole reply',
        `The gap looks small at eight tokens and becomes absurd over a real reply. Without the notes, the thousandth token means preparing a thousand keys again, all of them known already.

Add it all up and you get about half a million preparations where a thousand would do. Practically every service uses this cache. The only question is how to find room for it.`,
        dial(
          'Tokens in the reply',
          '8|100|*1000',
          (n) =>
            `For {} tokens: **${((n * (n + 1)) / 2).toLocaleString('en-US')}** preparations without the cache, **${n.toLocaleString('en-US')}** with it.`,
        ),
      ),
    ],
    [
      'Without a cache, the work adds up like 1 + 2 + 3 and so on. With one, each token is prepared once.',
      'A cache cuts the keys and values computed per step to one, while all earlier keys are still read.',
    ],
    place(
      'Without a cache, writing token 1 takes 1 unit of work, token 2 takes 2, and so on. How much work do 8 tokens take in total?',
      [0, 64, 36],
      ' units',
      'Add 1 + 2 + 3 + … + 8.',
      '36 units, compared with 8 if every token’s notes are kept. At 1,000 tokens it would be 500,500 against 1,000.',
    ),
  ),
  teach(
    [
      page(
        'The cache has a size',
        `Those notes aren't free. For every token, every layer stores a key and a value for each head. Multiply it out and a single long chat can fill gigabytes.

The 2 at the front is there because keys and values are both kept. Everything else is a matter of the model's design and the length of the text.`,
        formula(
          '2:key and value|×|layers:in the model|×|heads × width:in each layer|×|bytes:per number|×|tokens:in the text',
        ),
      ),
      page(
        'It grows with every word',
        `This small model needs 16 KiB per token. Lengthen the chat and see the memory fill up in a straight line. Double the text, double the cache.

The weights, by contrast, take up the same space all day. In a busy service, it is often the caches and not the weights that decide how many people can chat at once.`,
        tune(
          'Thousands of tokens',
          6,
          1,
          (x) =>
            budget(
              'Cache',
              [memory(16, 4, 64, 2, 1024 * x, 1)],
              64,
              fmt(memory(16, 4, 64, 2, 1024 * x, 1)) + ' MiB, with 64 MiB available',
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'When it runs out',
        `A service with no free cache memory has some unpleasant choices. It can make new users wait. It can push a sleeping chat out to slower memory and bring it back later. Or it can drop the notes and recompute them.

There is also a pleasant option. If a thousand chats begin with the same long instructions, they can share one copy of that part. This is called [[prefix caching]], and it is why repeated prompts are often cheaper.`,
        machine('Same instructions', 'One shared cache', 'chat 1|chat 2|chat 3'),
        tiles(
          "Make people wait=Simple and fair. Nobody's chat breaks, but the queue grows.|Move a sleeping chat=Its notes go to slower memory and come back when needed.|Drop and redo=Frees space at once. If the person returns, the prompt is read again.|Share the beginning=The best kind of saving. Everyone with the same instructions uses the same notes.",
        ),
      ),
      page(
        'Work it out for a real model',
        `Take a model with 32 layers and a width of 4,096, storing 2 bytes per number. One token needs 2 × 32 × 4,096 × 2 bytes. That's half a megabyte. For *one* token. So a single chat of 8,192 tokens fills 4 GB.

That is more than all the weights of this model, once they're rounded to 4 bits. Every further person who chats at the same time brings the same bill again. Now you know why long conversations and many users are hard to have together.`,
        sim(
          'build',
          { width: 4096, layers: 32, heads: 64, bits: 4, context: 8192, users: 1 },
          "A chip has 40 GB left for chats. Add people until it's full.",
          'users>=10 users<=10',
        ),
      ),
    ],
    [
      page(
        'The conversation is the cost',
        `This is why a long chat gets more expensive with every message, even if you only add *thanks*. The whole history is still there, and its notes take up memory for as long as the chat is active.

Starting a new chat for a new topic is good for more than tidiness. It's faster and cheaper, and the model has less old material to trip over.`,
        bars(
          'Message 1|Message 5|Message 20',
          [0.3, 2, 9],
          'Thousands of tokens carried along. Example values.',
        ),
      ),
    ],
    [
      'Cache memory depends on the total number of live tokens, however they are divided among chats.',
      'The memory per token is fixed by the design, so a limit on memory is a limit on length.',
    ],
    build(
      'There are 64 MiB for caches. Choose chats that fill it exactly.',
      'Note, 0.5K tokens:8|Chat, 1K tokens:16|Another chat, 1K tokens:16|Long chat, 2K tokens:32|Report, 3K tokens:48',
      64,
      ' MiB',
      'Every thousand tokens costs 16 MiB.',
      'Several combinations work, and each holds 4K tokens in total. The memory doesn’t care whether that is one long report or several short chats.',
    ),
  ),
  teach(
    [
      page(
        'Eight readers, two notebooks',
        `If the cache is the problem, store less. In ordinary attention, each head keeps its own keys and values. But do eight heads really need eight separate notebooks?

With [[grouped-query attention]], several heads share one. Each still asks its own question, but they look for the answer in the same notes.`,
        ribbon(
          'Which notebook each of the 8 heads uses',
          '1|1|1|1|2|2|2|2',
          'Eight questions, two notebooks',
          [],
        ),
      ),
      page(
        'Choose how much to share',
        `Compare the options. With 8 notebooks there is no sharing. With 1, all heads read the same notes, which is known as multi-query attention. That saves the most and hurts quality a little.

Most recent models choose something in between. The queries are never cut, so the model keeps asking just as many questions.`,
        swap('8 notebooks|4|2|1', 0, (i) =>
          bars(
            'Questions asked|Cache size',
            [100, [100, 50, 25, 12.5][i]],
            ['No sharing', 'Two heads per notebook', 'Four heads per notebook', 'Everyone shares one'][
              i
            ],
            '%',
            100,
          ),
        ),
      ),
    ],
    [
      page(
        'Not a switch you can flip',
        `You can't take a finished model and simply tell its heads to share. They were trained with their own notes, and mixing them up would be like swapping the labels in a filing cabinet. The sharing has to be part of the design, or be followed by more training.

Keep this apart from the tricks that come later in this unit, some of which you *can* apply to a model that is already done.`,
        python(
          `rounds = 0  # extra training after sharing, try 30
notes = [1.0, 5.0]  # two heads, each used to its own number
wanted = 6.0  # what both together should give

shared = sum(notes) / 2 + 2  # now they have to share one
for _ in range(rounds):
    error = 2 * shared - wanted
    shared -= 0.2 * error  # learn to live with it
print("error:", abs(round(2 * shared - wanted, 2)))`,
          'Train on after the change: set `rounds` to `30`.',
          'rounds = 0 ~> rounds = 30',
          'error: 0.0',
        ),
      ),
      page(
        'Why sharing hurts so little',
        `You'd expect a loss from cutting the notes to a quarter, and tests show surprisingly little of it. The heads were storing many similar things anyway.

Think of eight people taking notes in the same meeting. Two good notebooks between them would cover nearly everything. What they each need is the freedom to ask their own questions afterward.`,
        bars(
          '8 notebooks|4|2|1',
          [100, 99.6, 99.1, 97.4],
          'Quality compared with no sharing. Example values.',
          '%',
        ),
      ),
    ],
    [
      page(
        'What the savings buy',
        `Ten people are chatting with this model, and their notes take up 40 GB. Let two heads share one set of notes, then four, and see what happens to that number. The weights shrink a little as well.

You can spend the savings in several ways. You could serve four times as many people, or let each chat be four times longer. Or the chip spends less time fetching notes, and everyone's words come faster. Which one you pick is a business decision.`,
        sim(
          'build',
          { width: 4096, layers: 32, heads: 64, bits: 4, context: 8192, users: 10, share: 1 },
          'Keep all ten chats at full length and bring the memory of the chats down to 10 GB.',
          'cache<=10 users>=10',
        ),
      ),
    ],
    [
      'The cache shrinks in proportion to the number of key and value heads, whatever the number of query heads.',
      'Sharing notes cuts the cache while all eight heads go on asking their own questions.',
    ],
    match(
      'A model has 8 query heads. Match the number of key and value heads with the size of its cache.',
      '8 heads=Full size|4 heads=A half|2 heads=A quarter|1 head=An eighth',
      'The cache holds only keys and values.',
      'The cache follows the number of notebooks. The eight query heads don’t appear in it, as a query is used once and thrown away.',
    ),
  ),
  teach(
    [
      page(
        'A table for eight',
        `Picture a restaurant that seats people in groups of eight and gives no table away until all eight have finished. One slow eater keeps seven empty chairs.

Early AI services worked like this. Requests were processed in a [[batch]], which is efficient, but the batch ended only when its longest reply did.`,
        heat(
          'Seat 1|Seat 2|Seat 3',
          '1|2|3|4',
          [
            [1, 1, 1, 1],
            [1, 1, null, null],
            [1, null, null, null],
          ],
          'Five of twelve places stand empty',
        ),
      ),
      page(
        'Seat people as chairs free up',
        `Since the model writes one token at a time, there is a natural moment to change places after every step. [[Continuous batching]] uses it. When one reply is done, a waiting request takes its slot straight away.

Compare the two. The chip works through the same number of steps, but far more of it is useful.`,
        swap('Wait for all|Fill as you go', 0, (i) =>
          heat(
            'Slot 1|Slot 2|Slot 3',
            '1|2|3|4',
            i
              ? [
                  [1, 1, 1, 1],
                  [1, 1, 2, 2],
                  [1, 3, 3, 3],
                ]
              : [
                  [1, 1, 1, 1],
                  [1, 1, null, null],
                  [1, null, null, null],
                ],
            i ? 'Every slot is busy. New requests are 2 and 3' : 'Finished replies leave gaps',
          ),
        ),
      ),
    ],
    [
      page(
        'Fast for whom?',
        `A larger batch gets more done per second in total, but each person's words arrive a little more slowly, because the chip is shared among more of them. It is a trade between the crowd and the individual.

There is another wrinkle. When someone sends a huge prompt, reading it can hold up everybody else's stream. Good servers read such prompts in slices, between the writing steps.`,
        dial('Replies in the batch', '1|8|*32|64', (n) => {
          const each = Math.round(60 / (1 + n / 40))
          return `With {} at a time, this chip gives each person **${each}** tokens per second and produces **${(each * n).toLocaleString('en-US')}** in total.`
        }),
      ),
      page(
        'Why batches exist at all',
        `To write one token, the chip has to drag all of its weights out of memory. That's the slow part. Once they're there, using them for one person or for thirty makes little difference.

It's like a bus. The trip costs almost the same whether it carries one passenger or thirty, so you'd rather not drive it empty.`,
        lengths(
          'One person:20|Thirty people:26',
          'ms per step',
          'Example times. The second step serves thirty times as many people.',
        ),
      ),
    ],
    [
      page(
        'One step at a time',
        `Follow the same three seats through a few steps and you'll see the difference. Nobody is thrown out and nobody waits for a stranger to finish.

The scheduler only has to answer one small question after every step: *who's done, and who's next?*`,
        story(
          "Step 1=A, B and C each get a token.|Step 2=B is done. Its seat is free.|Step 3=D sits down in B's seat. A and C never noticed.|Step 4=C is done, and E takes over. The chip has been full the whole time.",
        ),
      ),
    ],
    [
      'In a fixed batch, a finished reply leaves its slot idle until the longest one is done.',
      'Admitting new work after every step keeps the slots full.',
    ],
    spot(
      'Three replies are processed together, and the batch ends when the longest is finished. Tap the slots where the chip does nothing useful.',
      'A₁|A₂|A₃|B₁|done|done|C₁|C₂|done',
      '458',
      3,
      'Reply B needs one step and reply C needs two.',
      'Three of nine slots go to waste. With continuous batching, waiting requests would have moved in as soon as B finished.',
      'Step 1|Step 2|Step 3',
    ),
  ),
  teach(
    [
      page(
        'Round to the nearest',
        `Prices end in cents, not in millionths of a cent. Beyond a certain point, extra digits aren't worth the paper. The same is true of weights.

[[Quantization]] stores each weight with fewer digits, by rounding it to the nearest step on a fixed scale. The model gets smaller, and every weight is very slightly wrong.`,
        machine('1.2073', 'Round', '1.25'),
      ),
      page(
        'Choose the step',
        `A weight of 1.2 has to land on a multiple of the step you choose. Finer steps land closer. Coarser steps need fewer digits and miss by more.

A single error is tiny. What matters is how billions of them add up. The surprising result of many experiments is that they mostly cancel, and models put up with rather coarse rounding.`,
        swap('Step 0.25|Step 0.5|Step 1', 0, (i) => {
          const q = [0.25, 0.5, 1][i],
            r = Math.round(1.2 / q) * q
          return bars(
            'Original|Rounded|Error',
            [1.2, r, Math.abs(1.2 - r)],
            'Off by ' + fmt(Math.abs(1.2 - r)),
            '',
            1.5,
          )
        }),
      ),
    ],
    [
      page(
        'A few weights matter more',
        `Most weights are small and forgiving. A handful are unusually large, and they have a big effect. If one scale has to stretch far enough to cover those giants, its steps become too coarse for everyone else.

So better methods use separate scales for small groups of weights, or treat the giants separately. That is most of what sets one quantization method apart from another.`,
        bars('A typical weight|An outlier', [0.1, 6], 'One scale has to cover both'),
        compare(
          'One scale for all=An outlier at 6 stretches the ruler. With 16 marks, each step is 0.8 wide, and a weight of 0.1 becomes 0.',
          'Small groups=The outlier only spoils its own group. Everyone else gets steps of 0.01.',
        ),
      ),
      page(
        'Counting the marks',
        `The number of bits decides how many marks fit on the ruler. Each extra bit doubles them.

At 16 bits the marks are so close that nobody notices the rounding. At 4 bits there are only sixteen marks for all weights in a group, and it's a small miracle that it works at all. At 2 bits there are four, and by then most models start to stumble.`,
        dial(
          'Bits per weight',
          '2|*4|8|16',
          (n) => `With {} bits you get **${(2 ** n).toLocaleString('en-US')}** marks to round to.`,
        ),
      ),
    ],
    [
      page(
        'Test it on your own task',
        `Averages can hide what rounding does. A model may lose half a percent on a general test and still become noticeably worse at one thing, often long calculations or rare languages.

So take twenty examples from your own work, run them on the full and the rounded model, and compare the answers side by side. It takes half an hour, and then you know.`,
        tiles(
          'Usually fine at 4 bits=Chat, summaries, rewriting, simple questions.|Check carefully=Math with many steps, code, rare languages, and anything with long numbers.',
        ),
      ),
    ],
    [
      'The rounding error depends on how far the value lies from the nearest step, and wide steps can miss by a lot.',
      'Finer steps allow a closer match, at the cost of more digits per weight.',
    ],
    rank(
      'You round 0.7 to the nearest multiple of each step size. Order the steps from smallest error to largest.',
      'Step 0.25|Step 0.5|Step 1|Step 2',
      ['Smallest error', 'Largest error'],
      'Find the nearest multiple for each, then compare it with 0.7.',
      'They give 0.75, 0.5, 1 and 0, so the errors are 0.05, 0.2, 0.3 and 0.7. With a step of 2, the weight disappears altogether.',
    ),
  ),
  teach(
    [
      page(
        'Will it fit on your laptop?',
        `There is a sum that will save you many failed downloads. Take the number of weights and multiply it by the bits per weight. Divide by 8, because there are 8 bits in a byte.

An 8 billion weight model at 16 bits comes to 16 GB. At 4 bits it is 4 GB, and suddenly an ordinary laptop is in the game.`,
        formula('8 billion:weights|×|4:bits|÷|8:bits per byte|=|4 GB:of memory'),
      ),
      page(
        'Leave room for the rest',
        `Weights aren't the only thing in memory. The cache needs space, so do the working buffers, and your computer would like to go on running its other programs.

Here 3 GB is set aside out of 8. Try each precision and see which one fits. A model that only just fits will fail as soon as the chat gets long.`,
        swap('16 bits|8 bits|4 bits', 0, (i) =>
          budget(
            'Weights|Everything else',
            [[16, 8, 4][i], 3],
            8,
            '8 billion weights at ' + [16, 8, 4][i] + ' bits, with 8 GB of memory',
          ),
        ),
      ),
    ],
    [
      page(
        'Smaller is often faster',
        `To write one token, the chip must read *all* of the weights from memory. With 4 GB of weights and a memory that delivers 40 GB per second, that is ten tokens per second at best, no matter how clever the chip is.

So halving the bits can almost double the speed, as well as halving the space. For running a model at home, memory speed is usually the number to look at.`,
        sim(
          'build',
          { width: 4096, layers: 32, heads: 64, bits: 16, context: 8192 },
          'Get the weights of this model below 4 GB without making the model any smaller.',
          'weights<=4 params>=6',
        ),
      ),
      page(
        'Read the name on the label',
        `Files for home use carry all of this in their names. *8B* means 8 billion weights. *Q4* means about 4 bits each. *Instruct* means it has been trained to follow requests.

So before you click download, you can do the sum in your head: 8 times 4 divided by 8 is 4 GB, plus something for the cache. If your computer has 8 GB in total, that's tight. With 16 it's comfortable.`,
        labels(
          'row',
          'model-8B=8 billion weights.|Instruct=Trained to answer, not only to continue text.|Q4=About 4 bits per weight.',
        ),
      ),
    ],
    [
      page(
        'Not every bit is equal',
        `Two files can both say 4 bits and still differ in quality. One may round everything the same way. Another keeps the most sensitive layers at 8 bits and pays for it with a slightly larger file.

If you have a choice, compare file sizes. The slightly bigger one of the two has usually spent its extra bits where they help the most.`,
        bars(
          'Plain 4-bit|Mixed 4-bit|8-bit',
          [4, 4.7, 8],
          'File size in GB for 8 billion weights. Example values.',
        ),
      ),
    ],
    [
      'The size of a model is its number of weights times the bits for each, divided by eight.',
      'The largest precision that fits is limited by what else has to share the memory.',
    ],
    match(
      'A model has 8 billion weights. Match each precision with the space it takes.',
      '32 bits=32 GB|16 bits=16 GB|8 bits=8 GB|4 bits=4 GB',
      'Eight bits make one byte.',
      'At 8 bits, a billion weights take one gigabyte. Every halving of the bits halves the download.',
    ),
  ),
  teach(
    [
      page(
        'The doorman’s problem',
        `You run a service with one chip. The weights take some memory, the working buffers take a bit more, and what remains is for caches. Requests keep arriving. How many can you let in?

Let in too few and an expensive chip sits idle. Let in too many and the memory runs out in the middle of somebody's answer.`,
        budget('Weights|Buffers|Free for caches', [256, 96, 160], 512, 'MiB on a very small chip'),
      ),
      page(
        'Plan for where they’ll end up',
        `A request starts small and grows as the reply is written. If you admit people based on how big they are *now*, they will all swell at once, and you are in trouble.

The careful approach reserves space for the full length from the beginning. It is safe, but it wastes room on replies that turn out short. Real schedulers take a calculated risk and have a plan for when it goes wrong.`,
        tune(
          'Requests admitted',
          6,
          1,
          (x) =>
            budget(
              'Weights|Buffers|Caches',
              [256, 96, 32 * x],
              512,
              x + (x === 1 ? ' request' : ' requests') + ' at full length, 32 MiB each',
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Length and crowd multiply',
        `Double the number of users and the caches double. Double the length each one may use and they double again. Do both and you need four times the memory.

That is why offering very long contexts to everyone is so expensive. It isn't the odd long chat that hurts. It is having to be ready for all of them to be long at once.`,
        heat(
          '4K tokens|8K tokens',
          '10 users|20 users',
          [
            [1, 2],
            [2, 4],
          ],
          'Relative cache memory',
        ),
        dial(
          'Length limit, in thousands of tokens',
          '4|*8|32|128',
          (n) =>
            `If 20 people may each use {} thousand tokens, you must be ready for **${(20 * n * 0.5).toLocaleString('en-US')} GB** of caches.`,
        ),
      ),
      page(
        'What to do when you guessed wrong',
        `Say you let in one request too many, and the memory fills up halfway through. You can't just stop someone in the middle of a word.

The usual way out is to pause the request that arrived last. Its notes are thrown away or moved, and it continues once there's room. The person sees a longer pause and nothing worse. It's a bit unfair, and much better than a crash.`,
        story(
          'Full=Memory is at 100%, and five replies want to grow.|Pick one=The newest request is paused. It has the least to lose.|Free=Its notes are dropped, and the other four carry on.|Resume=When somebody finishes, the paused request reads its text again and goes on.',
        ),
      ),
    ],
    [
      page(
        'What serving comes down to',
        `Training asks how good a model can be. Serving asks how many people can use it, how fast and at what price. Almost every trick in this unit is about memory: keep the notes, share them, shrink the weights, fill the empty slots.

The next unit pushes on the most stubborn part, which is the cost of length. What if the text is a whole book?`,
        talk('User: Here are all 900 pages.|Assistant: One moment, please.'),
      ),
    ],
    [
      'What fits is decided by the total cache, so a few big requests can crowd out many small ones.',
      'Reserving the full length up front gives a hard limit on how many requests can run safely.',
    ],
    build(
      'After weights and buffers, 160 MiB is free. Admit requests so that the memory is exactly full.',
      'Quick question:16|Email draft:32|Code review:48|Long chat:64|Contract:96',
      160,
      ' MiB',
      'The contract and one other large request will nearly fill it.',
      'Contract and long chat fill it with just two users. Swap the contract for the three smaller requests and four people fit in the same memory.',
    ),
  ),
]
