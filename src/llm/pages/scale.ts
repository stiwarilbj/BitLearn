import { bars, budget, curve, fmt, heat, ribbon, swap, tune } from '../model.ts'
import { fill, match, place, sketch, sort, spot } from '../../play/model.ts'
import { balance, box, formula, machine, page, shelf, steps, teach, versus } from '../../read/model.ts'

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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [],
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
      ),
    ],
    [
      page(
        'What pretraining gives you',
        `You have now seen the whole factory: curate the text, remove the copies, pack it, share the work, budget the run, watch the validation loss, and save everything.

What comes out is a [[base model]]. It has read an enormous amount and can continue nearly any text. Oddly enough, it is not yet much good at answering a question. Fixing that is what comes next.`,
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
