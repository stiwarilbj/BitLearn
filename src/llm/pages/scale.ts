import { python } from '../../run/model.ts'
import { bars, budget, curve, fmt, heat, ribbon, swap, tune } from '../model.ts'
import { fill, match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  balance,
  box,
  choose,
  compare,
  dial,
  formula,
  labels,
  lengths,
  lines,
  machine,
  page,
  shelf,
  sim,
  steps,
  story,
  strip,
  teach,
  venn,
  versus,
  waffle,
} from '../../read/model.ts'

export const scale = [
  teach(
    [
      page(
        'You are what you read',
        `A model raised on tweets writes like tweets. One raised on law reports will object to your punctuation. The mix of text a model trains on shapes it as much as any design choice.

Building that mix is called [[data curation]], and it is unglamorous work: collecting, cleaning, sorting, and throwing away a great deal of what you collected.`,
        shelf('Web pages:7|Books:3|Code:2|Encyclopedias:1'),
      ),
      page(
        'Choosing the proportions',
        `Training reads text in batches, and you decide how often each source appears in them. Say that 10% of your text is code. You can stay with 10%, or show code more often because you want a better programmer.

Every choice has a price. The slots you give to code are taken from something else. Watch the prose shrink as the code grows.`,
        tune('Share of code, in tenths', 6, 1, (x) =>
          budget(
            'Prose|Code',
            [1000 - 100 * x, 100 * x],
            1000,
            'Out of 1,000 tokens read, ' + 100 * x + ' are code',
          ),
        ),
      ),
    ],
    [
      page(
        'More of the same has limits',
        `If your code collection is small, showing it often means showing the *same* code again and again. The model starts to memorize it. A few repeats are fine and even helpful. After that, you are paying for very little.

So teams test several mixtures on small models first, compare the results, and only then commit to the expensive run.`,
        dial('Times you repeat the same code', '1|*4|50', (n) =>
          n === 1
            ? 'Shown {} time, every page is new. That is the best kind of page.'
            : n === 4
              ? 'Shown {} times, it still helps. The model picks up what it missed.'
              : 'Shown {} times, it starts reciting. You pay fifty times for a page it knew after five.',
        ),
      ),
      page(
        'What "clean" throws away',
        `Most of the web is not prose. It's menus, prices, spam, half-loaded pages and text written for search engines. After filtering, often less than a tenth of what was collected is left.

Every filter has an opinion, though. A rule that keeps "well-written" text may quietly drop forums, dialects and small languages. The people who set the rules shape the model, whether they mean to or not.`,
        waffle('Kept:9|Copies:31|Spam and menus:44|Too short or broken:16'),
      ),
    ],
    [
      page(
        'Good text beats more text',
        `A few years ago the recipe was simply to collect as much as possible. Since then, several teams have trained small models on carefully chosen text and beaten much larger ones.

It makes sense if you think of a student. A hundred good textbooks will take you further than a million random web pages, and you'll be done sooner.`,
        lengths(
          'Chosen text:30|Everything:100',
          'days',
          'Example: how long two models train before they reach the same score.',
        ),
      ),
    ],
    [
      'What goes into the mix, and what is left out, is decided long before the first training step.',
      'Raising one source’s share lowers another’s, because the total number of tokens is fixed.',
    ],
    sort(
      'You are preparing training text. What would you do with each of these?',
      'Keep|Keep one copy|Leave out',
      'A well-edited encyclopedia>0|Forum answers with good explanations>0|A press release found on 400 websites>1|Menus and cookie banners>2|The questions from your final test>2',
      'Think about what the model should imitate, and about how you will test it later.',
      'Good writing stays. Repeats waste training, menus teach nothing, and including the test questions would make your results meaningless.',
    ),
  ),
  teach(
    [
      page(
        'The page that is everywhere',
        `The web repeats itself. A license text, a news agency story or a recipe intro can show up thousands of times. If you train on everything as it comes, those pages get thousands of votes.

[[Deduplication]] gives each document one vote. In practice, it also removes near copies that differ by a date or a headline.`,
        ribbon(
          'Ten documents, one copied nine times',
          'A|A|A|A|A|A|A|A|A|B',
          'B hardly gets a word in',
          [9],
        ),
      ),
      page(
        'Fingerprints for text',
        `Comparing every page with every other would take forever. Instead, each document is boiled down to a short fingerprint, called a [[hash]]. Equal documents have equal fingerprints, so finding copies is as quick as sorting a list.

Near copies need a gentler method, which compares many small overlapping snippets and asks how many they share.`,
        ribbon('Document fingerprints', 'A · 17|B · 42|C · 17|D · 63', 'Two of these match', []),
      ),
    ],
    [
      page(
        'Copies leak secrets and spoil tests',
        `There are two more reasons to care. Text that a model has seen hundreds of times is much more likely to be repeated word for word, including things that should have stayed private.

And if a test question has a copy in the training text, a good score proves only that the model remembered it. This is known as [[contamination]], and it has embarrassed plenty of impressive results.`,
        python(
          `training_text = ["What is 17 x 24? It's 408.", "Cats sleep a lot."]
test = "What is 17 x 24?"  # try "What is 18 x 23?"

seen = any(test in text for text in training_text)
# A right answer proves nothing if it was in the book.
print("it may just remember" if seen else "it had to work it out")`,
          'Test with a new question: use `"What is 18 x 23?"`.',
          'test = "What is 17 x 24?" ~> test = "What is 18 x 23?"',
          'it had to work it out',
        ),
      ),
      page(
        'Almost the same is the hard part',
        `Exact copies are easy. The trouble comes from near copies: the same article with another headline, a new date, or a different set of ads around it.

One solution is to cut each page into overlapping snippets of a few words and compare the sets. If two pages share 80% of their snippets, treat them as one. Where to draw that line is a judgment call.`,
        venn('New headline', 'Same article', 'Other ads', 'b'),
      ),
    ],
    [
      page(
        'How many votes should a page get?',
        `Not every repeat is junk. A famous poem appears often because people care about it, and a model should probably know it well.

So some teams don't remove all copies. They tone them down: a page that appears a thousand times gets two or three votes in place of a thousand. Popular things still count for more, only not absurdly more.`,
        dial(
          'Copies on the web',
          '1|10|*1000|100000',
          (n) =>
            `A page with {} ${n === 1 ? 'copy' : 'copies'} might get **${1 + Math.round(Math.log10(n))}** ${n === 1 ? 'vote' : 'votes'} in training.`,
        ),
      ),
    ],
    [
      'Without cleaning, a document’s influence grows with the number of its copies.',
      'Matching fingerprints reveal exact copies without comparing the full texts.',
    ],
    place(
      'A small collection has ten documents. Nine are copies of the same page. If training picks documents at random, how often does it read that page?',
      [0, 100, 90],
      '%',
      'Count how many of the ten are that page.',
      'Nine times out of ten. After removing the copies it would be one of two documents, or 50%.',
      5,
    ),
  ),
  teach(
    [
      page(
        'Empty seats on the bus',
        `Chips like tidy rectangles of numbers. Texts are not tidy. If one text has six tokens and another has one, the short one gets filled up with blanks until they match. This is called [[padding]].

The chip still does its sums on the blanks. A batch of very uneven texts can waste half of the work, like a bus making the trip with half its seats empty.`,
        heat(
          'Text 1|Text 2|Text 3',
          '1|2|3|4|5|6',
          [
            [1, 1, 1, 1, 1, 1],
            [1, 1, 1, null, null, null],
            [1, null, null, null, null, null],
          ],
          '10 real tokens, 8 blanks',
        ),
      ),
      page(
        'Pack them in',
        `[[Packing]] fills the empty seats by putting several short texts into one row. Almost nothing is wasted, but there is a new risk. The second text can now see the first, and a recipe should not be influenced by the tax form that happens to sit in front of it.

The fix is a mask that keeps each text to itself.`,
        ribbon('One packed row', 'A₁|A₂|A₃|B₁|B₂|C₁', 'Three texts, no blanks', [0, 3, 5]),
      ),
    ],
    [
      page(
        'What the mask looks like',
        `You know the staircase shape of a causal mask. For a packed row, it breaks into smaller staircases, one for each text. Inside a text, words look back as usual. Across a border, they see nothing.

Some teams skip this for ordinary pretraining, because the occasional peek does little harm. For conversations and for measuring quality, the borders matter.`,
        heat(
          'A₁|A₂|B₁|B₂',
          'A₁|A₂|B₁|B₂',
          [
            [1, null, null, null],
            [1, 1, null, null],
            [null, null, 1, null],
            [null, null, 1, 1],
          ],
          'Two staircases, one per text',
        ),
        compare(
          'One text=A single staircase. Every word sees all the words before it.',
          "Two texts, one row=Two small staircases. The second text can't see the first.",
          heat(
            'A1|A2|A3|A4',
            'A1|A2|A3|A4',
            [
              [1, null, null, null],
              [1, 1, null, null],
              [1, 1, 1, null],
              [1, 1, 1, 1],
            ],
            'One text of four words.',
          ),
          heat(
            'A1|A2|B1|B2',
            'A1|A2|B1|B2',
            [
              [1, null, null, null],
              [1, 1, null, null],
              [null, null, 1, null],
              [null, null, 1, 1],
            ],
            'Two texts of two words each.',
          ),
        ),
      ),
      page(
        'Sort them first',
        `There's a simpler trick you can use before packing. Put texts of similar length into the same batch. A row of 90 next to a row of 100 wastes little. A row of 5 next to a row of 100 wastes nearly everything.

It has a side effect, as always. If all the short texts come together, the model reads nothing but tweets for an hour. So you shuffle the batches afterward.`,
        dial(
          'Shortest text, when the longest has 100 tokens',
          '5|50|*90',
          (n) =>
            `Two texts of {} and 100 tokens waste **${Math.round((100 - n) / 2)}%** of the batch on blanks.`,
        ),
      ),
    ],
    [
      page(
        'Seams that matter',
        `When two texts share a row, positions need care as well as the mask. The second text should start counting at 1 again. Otherwise its first word believes it is word 812 of something.

It's the kind of detail that never causes an error. The program runs, the loss goes down, and the model is a little worse than it should have been.`,
        strip('cat|sat|END|once|upon|a|time', [3], '1|2|3|1|2|3|4'),
      ),
    ],
    [
      'Padding costs as much computing as real text but teaches the model nothing.',
      'Packing needs a mask with borders. The ordinary causal mask would let one text read another.',
    ],
    spot(
      'Three texts are padded to the same length. Tap every slot that costs work but teaches nothing.',
      'The|cat|sat|Hi|there|blank|Go|blank|blank',
      '578',
      3,
      'Real words teach something. What about the rest?',
      'Three of nine slots are blanks, so a third of this batch is wasted. With longer and more uneven texts it can easily be worse.',
    ),
  ),
  teach(
    [
      page(
        'Many hands',
        `One chip would need centuries to train a large model. So the work is shared: every chip gets its own copy of the model and its own slice of the text. Each works out its gradients, then they average the results and all take the same step.

This is [[data parallelism]]. The copies start out identical, and since they all apply the same update, they stay that way.`,
        machine('Chip 1|Chip 2|Chip 3|Chip 4', 'Average', 'One update'),
      ),
      page(
        'How big is one step?',
        `The [[global batch]] is everything that goes into a single update. Multiply the number of chips, the texts per chip, the tokens per text, and the number of rounds before each update.

Change the rounds and see the total climb. Memory use hardly moves, as each round reuses the space of the one before.`,
        tune(
          'Rounds before each update',
          4,
          1,
          (a) =>
            bars(
              'Per chip, per round|Global batch',
              [256, 1024 * a],
              '4 chips × 2 texts × 128 tokens × ' + a,
              '',
              4096,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Bigger isn’t free',
        `A larger batch gives a steadier estimate of the right direction, up to a point. If ten thousand examples already agree on which way to go, asking another ten thousand adds little. You have doubled the cost of the step without a better step.

Communication is the other limit. All those chips have to swap results every time, and a chip that is waiting is an expensive heater.`,
        lines(
          'Useful:10 19 34 52 63 67 68|Cost:5 10 20 40 80 160 320',
          'Batch size, doubling',
          'Per step',
        ),
      ),
      page(
        'Averaging is a conversation',
        `For all copies to take the same step, the chips have to combine their results. If each one sent everything to a single boss chip, that chip would drown.

So they pass numbers around in a ring. Every chip adds its part and hands the total to its neighbor. After two laps, everybody has the full sum, and no one ever had to handle more than their share.`,
        story(
          'Work alone=Each chip computes gradients on its own slice of text.|First lap=Partial sums travel around the ring and grow at each stop.|Second lap=The finished sums travel around once more.|Step=Every chip applies the same update. The copies still match.',
        ),
      ),
    ],
    [
      page(
        'The slowest one sets the pace',
        `Everybody waits until the last chip has finished. If one of a thousand is a bit slow, because it's warm or its cable is bad, the other 999 stand around.

That's why people who run large clusters are so interested in boring things like cooling. A single tired machine can cost more than it's worth.`,
        lengths(
          'Typical chip:100|One slow chip:140',
          'ms',
          'Every step takes 140 ms, because the step ends when the last chip is done.',
        ),
      ),
    ],
    [
      'The size of an update is the product of chips, texts, length and rounds.',
      'Extra rounds enlarge the update without adding chips or needing much more memory.',
    ],
    place(
      'Four chips each process 2 texts of 128 tokens before updating. How many tokens shape that update?',
      [0, 4096, 1024],
      '',
      'Work out one chip first.',
      'Each chip handles 256 tokens, and four of them handle 1,024. All of it is averaged into a single step.',
      256,
    ),
  ),
  teach(
    [
      page(
        'A ball, not a feather',
        `Each batch of text gives a slightly different idea of which way is downhill. If you follow every hint, you zigzag. A feather does that. A rolling ball doesn't, because it carries some of its past motion with it.

[[Momentum]] makes training behave like the ball. Every step blends the new hint with the direction it was already going.`,
        versus(
          'Without momentum: Reacts to each batch; Zigzags',
          'With momentum: Remembers its direction; Smooths out the noise',
        ),
      ),
      page(
        'Blend old and new',
        `Suppose the ball has been moving at +2 and a new hint says −3. How much should it listen? The history weight decides.

At 0, only the new hint counts, and the ball turns around at once. At 0.9, a common choice, one contrary hint barely slows it down. It takes several in a row to change its mind.`,
        tune('History weight, in tenths', 9, 0, (b) =>
          bars(
            'Old direction|New hint|Blend',
            [2, -3, (b * 2 - (10 - b) * 3) / 10],
            fmt(b / 10) + ' × 2 + ' + fmt(1 - b / 10) + ' × (−3)',
            '',
            3,
          ),
        ),
      ),
    ],
    [
      page(
        'The price of a memory',
        `Remembering costs space. The Adam optimizer keeps two running averages for every weight in the model: the direction, and how bumpy it has been. A model with a billion weights needs two billion more numbers just for that.

This is why training needs so much more memory than using a model. Remember it, because it comes back when we get to fine-tuning.`,
        budget(
          'Weights|Gradients|Direction|Bumpiness',
          [4, 4, 4, 4],
          16,
          'GB for a billion weights at 32 bits each',
        ),
        dial(
          'Billions of weights',
          '1|*7|70',
          (n) =>
            `A model with {} billion weights needs **${2 * n} billion** extra numbers for the averages. That is **${8 * n} GB** at 4 bytes each.`,
        ),
      ),
      page(
        'Why zigzags are wasteful',
        `Picture a long, narrow valley. The sides are steep and the floor slopes gently toward the sea. Follow the steepest direction and you bounce from wall to wall, and make almost no progress along the valley.

With momentum, the bounces cancel out because they keep changing sign. The gentle pull along the floor always points the same way, so it builds up. The Adam optimizer uses the same idea for every single weight.`,
        sim(
          'hill',
          { land: 'valley', rate: 0.7, push: 0, at: [-2.8, 1.6] },
          'Reach a height below 0.02 in 11 steps or fewer. Without momentum, no learning rate gets you there.',
          'height<=0.02 steps<=11',
        ),
      ),
    ],
    [
      page(
        'Too much of a good thing',
        `Give the past too much weight and the ball becomes a freight train. It rolls through the lowest point, up the other side, and takes its time coming back.

The common setting of 0.9 means that the last ten hints or so shape each step. It's a habit more than a law, and one of the first numbers you can leave alone.`,
        choose('0|0.9|0.999', [
          'A history weight of {} listens only to the latest hint. It zigzags.',
          'A history weight of {} averages over about **10** hints. It is steady and still quick to turn.',
          'A history weight of {} averages over about **1,000** hints. It is very smooth and slow to notice a bend.',
        ]),
      ),
    ],
    [
      'An optimizer with momentum follows a running average, so a single odd batch cannot turn it around.',
      'The history weight sets how strongly the past counts, and some value makes past and present cancel exactly.',
    ],
  ),
  teach(
    [
      page(
        'What does it cost?',
        `Before spending millions, you will want an estimate. A well-known rule of thumb says that training takes about 6 operations for each weight, for each token. Multiply three numbers and you have the total.

Two of these operations are for the forward pass and about four for the backward pass. It is a rough guide, but it is close enough to plan with.`,
        formula('6:fixed|×|N:weights|×|D:tokens|=|cost:operations'),
      ),
      page(
        'Spend it on size or on reading?',
        `With a fixed budget, you face a choice. A bigger model can read less, and a smaller one can read more. For a while, people put most of the money into size.

Then a 2022 study called [[Chinchilla]] compared many combinations and found that those giants were underread. For a given budget, a smaller model with about 20 tokens of text per weight did better.`,
        balance('More weights', 'More text', 0),
      ),
    ],
    [
      page(
        'When the rule changes',
        `The study looked for the best model per dollar of *training*. But a popular model is used billions of times, and every use costs less if the model is small. So many teams now train small models on far more text than the study suggests.

A rule of thumb always answers a particular question. Before following one, check that it was *your* question.`,
        python(
          `answers = 1e5  # try 1e9
models = {  # cost of training, cost of a single answer
    "large": (1_000_000, 0.01),
    "small": (1_500_000, 0.001),  # it read a lot more text
}

total = {name: train + answers * each
         for name, (train, each) in models.items()}
# Training is paid once, answers are paid every time.
print("cheaper:", min(total, key=total.get))`,
          'You’ll answer far more questions: set `answers` to `1e9`.',
          'answers = 1e5 ~> answers = 1e9',
          'cheaper: small',
        ),
      ),
      page(
        'Operations are not dollars',
        `The formula gives you a number of operations. To get from there to a bill, you need to know how many your chips really manage per second. It's usually around half of what the box says, sometimes less.

The rest goes into waiting: for memory, for other chips, for data. Improving that share can save as much as a better design would.`,
        dial(
          'How busy the chips really are, in %',
          '20|*40|60',
          (n) =>
            `A run that needs 1,000 perfect hours takes **${Math.round(100000 / n).toLocaleString('en-US')}** hours when the chips are {}% busy.`,
        ),
      ),
    ],
    [
      page(
        'What a curve can promise',
        `Why would anyone bet millions on a run that nobody has done before? Because the loss follows a surprisingly smooth curve as you scale up. Train a few small models, draw the line, and you can predict the large one quite well.

The curve predicts *loss*. It doesn't tell you which skills will show up along the way, and that part still surprises people.`,
        lines(
          'Measured:9 7.2 5.9 4.9|Predicted:9 7.2 5.9 4.9 4.1 3.5 3',
          'Compute, ×10 per step',
          'Loss',
        ),
      ),
    ],
    [
      'Cost is a product, so doubling both weights and text makes training four times as expensive.',
      'With the budget and the text fixed, the largest affordable model follows directly.',
    ],
    match(
      'The cost is 6 × weights × tokens. Match each change with what it does to the bill.',
      'Twice the weights=2×|Twice the weights and twice the text=4×|Half the text=½×|Twice the weights, three times the text=6×',
      'Multiply the changes together.',
      'Weights and tokens are multiplied, so their changes multiply as well. Growing both at once gets expensive in a hurry.',
    ),
  ),
  teach(
    [
      page(
        'Learning or memorizing?',
        `A student who has memorized last year's exam will score full marks on it. To find out what they understood, you need questions they have never seen.

So a piece of the text is kept aside, and the model never trains on it. Its loss on that text is the [[validation loss]], and it is the number you should trust.`,
        versus(
          'Training loss: On text it has studied; Almost always falls',
          'Validation loss: On text it has never seen; Falls, then may rise',
        ),
      ),
      page(
        'Watch for the turn',
        `Step through the checkpoints. For a while, both losses fall together. Then they part. Training loss goes on falling, while validation loss flattens out and starts to climb.

From there on, the model is learning the quirks of its training text and not the language behind it. This is called [[overfitting]].`,
        tune('Checkpoint', 6, 0, (i) =>
          curve(
            [2.9, 2.2, 1.9, 1.8, 1.85, 2, 2.2],
            i,
            'Validation loss ' +
              [2.9, 2.2, 1.9, 1.8, 1.85, 2, 2.2][i] +
              ' · training loss ' +
              [3, 2.1, 1.7, 1.4, 1.2, 1, 0.8][i],
            'Checkpoint',
          ),
        ),
      ),
    ],
    [
      page(
        'Save as you go',
        `Because you can only see the turn after you have passed it, training runs save copies along the way, called [[checkpoints|checkpoint]]. When it is over, you go back and pick the best.

There is a subtle trap here. If you try fifty versions and pick the one with the best validation score, that score is a little flattering, since you chose it for being high. Keep one last test that you look at only once.`,
        story(
          "Checkpoint 1=Both losses are high. Save a copy.|Checkpoint 3=Validation is at its lowest. You don't know that yet, so save a copy.|Checkpoint 5=Validation has gone up twice in a row. Now you know.|Go back=Load the copy from checkpoint 3. That is your model.",
        ),
      ),
      page(
        'Giants overfit differently',
        `A small model that reads the same thousand pages over and over will memorize them. A large language model usually reads each page about once, so this kind of overfitting is less of a problem in the first stage.

It comes back in fine-tuning. There you have a small set of examples and an enormous model, and three rounds can be one too many.`,
        versus(
          'Pretraining: Trillions of tokens; Each is read about once',
          'Fine-tuning: A few thousand examples; Easily memorized',
        ),
      ),
    ],
    [
      page(
        'Three piles of text',
        `The habit that comes out of this is simple. Divide your text into three piles before you start, and be strict about what each is for.

The strictness is the hard part. The third pile is always tempting. As soon as you use it to make a decision, it turns into another second pile, and you have nothing left to check with.`,
        labels(
          'row',
          'Training=The model learns from it. Use it as often as you like.|Validation=You learn from it. It helps you choose a checkpoint or a setting.|Test=Nobody learns from it. You open it once, at the very end.',
        ),
      ),
    ],
    [
      'Validation loss turns upward when a model starts to memorize, even though training loss still looks great.',
      'The best checkpoint is the one with the lowest validation loss, which may not be the last.',
    ],
    sketch(
      'Training loss falls the whole way. Sketch the validation loss of a model that is at its best at checkpoint 3 and then overfits, ending up about two thirds as high as it began.',
      '0|1|2|3|4|5',
      '964346',
      ['Checkpoint', 'Validation loss'],
      'It falls at first, reaches its lowest point at 3, then turns around.',
      'The U shape is the signature of overfitting. The right place to stop is the bottom, and training loss alone would never show it to you.',
      1,
    ),
  ),
  teach(
    [
      page(
        'Something will break',
        `A big training run uses thousands of chips for months. At that scale, a failure somewhere is not a risk. It is part of the schedule. So the run saves itself regularly, and when something dies, it picks up from the last save.

But what exactly should you save? "The model" is the obvious answer, and it isn't enough.`,
        box(
          '# Step 41,200|Saving checkpoint …|# Step 41,873|Chip 317 stopped responding.|Resuming from step 41,200',
        ),
      ),
      page(
        'A run is more than its weights',
        `Think of a runner who is paused halfway through a race. To carry on just as before, you need to know where they are, how fast they were moving and in which direction, and how much of the course is left.

For training, that means the weights, the optimizer's running averages, the position in the learning rate schedule, the place in the data, and the state of the random generator.`,
        steps('Weights|Optimizer averages|Place in the schedule|Place in the data|Random state'),
      ),
    ],
    [
      page(
        'What forgetting looks like',
        `Leave out the optimizer's averages and the loss jumps when you resume, then slowly recovers. Leave out the data position and the model reads the beginning again, while the rest may never get its turn.

These bugs are quiet. The run continues and the chart looks almost normal. A good habit is to stop a small run on purpose, resume it, and check that the next few steps match.`,
        curve(
          [5, 4.4, 3.9, 3.5, 4.3, 3.8, 3.5, 3.2],
          4,
          'A bump after resuming without the optimizer’s averages',
        ),
        dial(
          'Minutes between saves',
          '10|*60|240',
          (n) =>
            `Saving every {} minutes means a crash costs you **${n / 2}** minutes of work on average, on every chip you have.`,
        ),
      ),
      page(
        'Saving costs time too',
        `If losing work is bad, why not save after every step? Because a full save of a large run can take minutes and fill terabytes, and training may have to wait.

So there's a balance. Save too rarely and each crash hurts. Save too often and you spend your time saving. The more machines you have, the more often something breaks, and the more often you need to save.`,
        balance('Time lost to crashes', 'Time spent saving', 0),
      ),
    ],
    [
      page(
        'What pretraining gives you',
        `You have now seen the whole factory: curate the text, remove the copies, pack it, share the work, budget the run, watch the validation loss, and save everything.

What comes out is a [[base model]]. It has read an enormous amount and can continue nearly any text. Oddly enough, it is not yet much good at answering a question. Fixing that is what comes next.`,
        story(
          'Curate=Choose good text and remove the copies.|Pack=Cut it into equal pieces.|Train=Share the work and stay within the budget.|Watch=Follow the validation loss and save everything.',
        ),
      ),
    ],
    [
      'Weights are only part of a run’s state. Direction, data position and randomness count too.',
      'To continue as if nothing had happened, you must restore everything that influences the next step.',
    ],
    fill(
      'Complete the notes on resuming a training run.',
      'The weights say where the model [is]. The optimizer’s averages say which way it was [heading]. The data position says what it has already [read].',
      'forgotten|costing',
      'Think of the paused runner.',
      'All three affect the next step. Restore only the weights and you are putting the runner back on the track, standing still, with no idea how far they had come.',
    ),
  ),
]
