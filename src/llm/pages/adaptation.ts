import { bars, budget, plane, probs, ribbon, tune } from '../model.ts'
import { fill, match, place, rank, sort } from '../../play/model.ts'
import { box, formula, machine, map, page, stack, steps, talk, teach, versus } from '../../read/model.ts'

export const adaptation = [
  teach(
    [
      page(
        'It answers with more questions',
        `Ask a base model *What is the capital of France?* and you may get *What is the capital of Spain? What is the capital of Italy?* It isn't being difficult. It has seen many quizzes, and in a quiz, a question is usually followed by another question.

It does exactly what it learned to do, which is to carry on the text. Being helpful was never part of the job.`,
        box(
          '> What is the capital of France?|What is the capital of Spain?|What is the capital of Italy?',
        ),
      ),
      page(
        'Show it the job',
        `The cure is surprisingly plain. You train it a little more, this time on examples of the behavior you want: a request, a good reply, and a marker for the end. This is [[supervised fine-tuning]], or SFT.

The mechanism has not changed at all. It still predicts the next token. But now, the text that tends to follow a question is an answer.`,
        talk('User: What is the capital of France?|Assistant: Paris.'),
      ),
    ],
    [
      page(
        'A few examples go a long way',
        `Pretraining may use trillions of tokens. This step often needs only thousands of good examples, or tens of thousands. The model already knows about Paris, grammar and politeness. What it needs is a hint about which of its many voices to use.

Quality beats quantity here. A small set of careful examples can do better than a large set of sloppy ones, because the model copies sloppiness just as faithfully.`,
        bars('Pretraining|Fine-tuning', [100, 1], 'Not to scale. The real gap is far larger'),
      ),
    ],
    [],
    [
      'A model continues whatever kind of text it was trained on, so the training examples decide how it responds.',
      'A complete demonstration shows both how to answer and where to stop.',
    ],
    match(
      'You ask the same question of three models. Match what each one was trained on with how it carries on.',
      'Pages of quiz questions=Writes another question|Forum arguments=Disagrees with you|Requests with good replies=Answers you',
      'Each model continues the way its training text usually continues.',
      'All three do the same thing: predict what usually comes next. Only the examples are different.',
    ),
  ),
  teach(
    [
      page(
        'Grade the reply, not the question',
        `A training example contains a question and an answer. Should the model be graded on both? Not usually. You want it to get better at *answering*, not at guessing what people will ask.

So the loss is switched off for the question and left on for the reply. This is called [[loss masking]].`,
        ribbon(
          'What gets graded',
          'USER|2 + 3?|ASSISTANT|5|END',
          'Only the reply and its ending',
          [3, 4],
        ),
      ),
      page(
        'Ungraded is not unseen',
        `Two kinds of masking are easy to mix up here. An attention mask hides text, so the model can't read it. A loss mask hides nothing. The model reads the question in full and uses it to write the answer. It just isn't scored on those words.

Think of an exam. You read the questions carefully, and nobody gives you marks for the questions.`,
        versus('Attention mask: Text cannot be read', 'Loss mask: Text is read but not graded'),
      ),
    ],
    [],
    [
      page(
        'Don’t forget the ending',
        `Look at the end marker in that example. It is graded too, and that matters more than you might guess. Leave it out and the model never learns when to stop. It gives a fine answer and then cheerfully carries on, sometimes inventing your next question for you.

If a fine-tuned model rambles, check whether the end marker was part of what it was graded on.`,
      ),
    ],
    [
      'The question shapes the answer even though it is not graded, because the model still reads it.',
      'The end marker belongs to the reply, so it must be graded as well.',
    ],
  ),
  teach(
    [
      page(
        'Teach by example, on the spot',
        `You can adapt a model without training it at all. Put a few worked examples in the prompt, then your real question. This is [[few-shot prompting]].

It works because the model is so good at spotting patterns in text. Show it three reviews with labels and it will label the fourth. No weight moves, and the effect ends along with the conversation.`,
        box(
          '> Great film! → positive|> I left halfway. → negative|> Can’t wait to see it again. →|positive',
        ),
      ),
      page(
        'Examples take up room',
        `Every example uses tokens, and all of them share the window with your question and the reply. Here, each one costs 8 tokens out of 48.

Add examples and watch the free space vanish. The first one or two usually help the most. After that you are mainly paying for more of the same, on every single request.`,
        tune('Examples', 4, 0, (x) =>
          budget(
            'Task|Examples|Reply',
            [12, 8 * x, 12],
            48,
            x + ' examples, ' + (24 + 8 * x) + ' tokens in total',
          ),
        ),
      ),
    ],
    [
      page(
        'It copies more than you think',
        `A model picks up everything your examples have in common, including things you didn't mean. If all three are positive reviews, it may decide that everything is positive. If all your replies are short, expect short replies.

Order can matter as well, with the last example often counting for more. When results look odd, shuffle the examples and see if the answers change.`,
      ),
    ],
    [],
    [
      'A pattern in the prompt is enough to steer the answer, with no training involved.',
      'Examples compete with the question and the reply for the same limited space.',
    ],
    fill(
      'No rule is given, only examples. Finish the last line.',
      'If happy → HAPPY! and slow → SLOW! then quiet → [QUIET!]',
      'quiet|LOUD!|Quiet!',
      'What happened to each word on its way across the arrow?',
      'Nobody told you to use capitals and an exclamation point. You worked it out from two examples, which is just what a model does with a few-shot prompt.',
    ),
  ),
  teach(
    [
      page(
        'Changing everything at once',
        `The most thorough way to adapt a model is [[full fine-tuning]]: carry on training and let every weight move. It is powerful, because nothing is off-limits.

It is also heavy. For each weight that can move, training has to keep the weight itself, its gradient, and two running averages for the optimizer.`,
        budget('Weights|Gradients|Averages', [4, 4, 8], 16, 'GB per billion weights at 32 bits'),
      ),
      page(
        'Freeze most of it',
        `You can save a lot by freezing parts of the model. A frozen weight still takes part in every calculation, so it must stay in memory, but it needs no gradient and no averages.

Choose how many of the four blocks to train. The weights always take 60 units. Only the extra baggage grows.`,
        tune('Blocks being trained', 4, 1, (x) =>
          budget('Weights|Training extras', [60, 15 * x], 120, x + ' of 4 blocks can change'),
        ),
      ),
    ],
    [],
    [
      page(
        'Is it worth it?',
        `Full fine-tuning suits a large and lasting change, such as teaching a model a new language or a specialized field, when you have plenty of good examples and the machines to match.

For a change in tone or format, it is like rebuilding the house to repaint a door. The next two lessons show a lighter tool that gets surprisingly close.`,
        stack('Block 4: trained|Block 3: frozen|Block 2: frozen|Block 1: frozen', 0),
      ),
    ],
    [
      'Training a weight costs several times more memory than merely using it.',
      'Freezing blocks removes their training extras but not the weights themselves.',
    ],
    place(
      'With Adam, training keeps four numbers for every weight: the weight, its gradient and two averages. At 4 bytes each, how much memory does a model with one billion weights need?',
      [0, 40, 16],
      ' GB',
      'One billion numbers at 4 bytes each take 4 GB.',
      'Four sets of 4 GB make 16 GB, before counting any text. Just running the same model needs 4 GB or less.',
      2,
    ),
  ),
  teach(
    [
      page(
        'Sticky notes on a textbook',
        `You don't rewrite a textbook to add your own remarks. You put sticky notes on it. [[LoRA]] adapts a model in the same spirit. The original weights are frozen, and a small set of new weights sits beside them, holding only the *change*.

The files are tiny. You can keep one big model and swap in different notes for different tasks.`,
        formula('W:frozen original|+|B × A:small change|=|W′:adapted'),
      ),
      page(
        'Why the change can be small',
        `A full change to an 8 × 8 grid needs 64 numbers. LoRA writes it as a tall thin grid times a short wide one. With a [[rank]] of 1, that is 8 + 8 = 16 numbers.

Raise the rank and the saving shrinks, until at rank 4 there is none left. Real grids are thousands wide, so a rank of 8 or 16 is still a tiny fraction.`,
        tune(
          'Rank',
          6,
          1,
          (r) =>
            bars(
              'Full change|LoRA',
              [64, 16 * r],
              '8 × ' + r + ' and ' + r + ' × 8, or ' + 16 * r + ' numbers',
              '',
              96,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'What you give up',
        `A low-rank change can only push in a few directions at once. Imagine adjusting a photo with two sliders and nothing else. You can make it warmer or brighter, but you can't repaint the sky.

For many tasks, two sliders are plenty. Adapting to a new style or format turns out to need only a few directions. Learning a large body of new facts may need more.`,
        versus(
          'Fits LoRA: New tone; New format; A narrow task',
          'May need more: A new language; A big new field',
        ),
      ),
    ],
    [],
    [
      'Two thin grids can describe a change with far fewer numbers, as long as the rank stays low.',
      'The saving disappears once the rank gets close to half the width of the grid.',
    ],
    rank(
      'The grid is 8 × 8, and a LoRA of rank r uses 16 × r numbers. Order these by how many numbers they train.',
      'LoRA of rank 1|LoRA of rank 2|A full change to the grid|LoRA of rank 6',
      ['Fewest numbers', 'Most numbers'],
      'Work out 16 × r for each one, then compare with 8 × 8.',
      'They need 16, 32, 64 and 96. LoRA only pays off when the rank is low. At rank 6, it would cost more than changing the grid directly.',
    ),
  ),
  teach(
    [
      page(
        'A side road',
        `Follow a vector as it reaches an adapted layer. It goes down the main road, through the frozen weights, exactly as before. A copy goes down a side road, through the two thin grids. Where the roads meet, the results are added.

You have seen this shape before. It is a residual connection again, wrapped around the weights this time.`,
        machine('x', 'Frozen + LoRA', 'main result + small change'),
      ),
      page(
        'Turn it up, turn it off',
        `The side road has a volume control. At 0, you get the original model back, untouched. Turn it up and the output shifts along a direction that was learned in training.

This makes LoRA easy to undo, and easy to compare. If the adapted model misbehaves, switch off the notes and check whether the original does the same.`,
        tune('Adapter strength', 4, 0, (x) =>
          plane(
            'Original|Adapted',
            [
              [1, 2],
              [1 + x, 2 - x],
            ],
            '[1, 2] + ' + x + ' × [1, −1]',
          ),
        ),
      ),
    ],
    [
      page(
        'Paste it in for good',
        `Once you are happy with an adapter, you can fold it in. Multiply the two thin grids, add the result to the frozen weights, and throw the side road away. The model runs as fast as it did before.

If you serve many customers, you may prefer to keep the notes separate. One copy of the big model stays in memory, and each request brings its own small file.`,
      ),
    ],
    [],
    [
      'The adapter’s result is added to the frozen layer’s result, so the original is always recoverable.',
      'Changing the strength slides the output along the one direction the adapter learned.',
    ],
  ),
  teach(
    [
      page(
        'Good at one thing, worse at another',
        `Spend a summer speaking only Spanish and your French may get rusty. Models have it worse. Train one on nothing but code and it can lose some of its skill at writing letters, although nobody asked it to forget.

This is [[catastrophic forgetting]]. The weights that did one job are being reused for another.`,
        bars('Code|Writing', [94, 64], 'After training on code alone', '%', 100),
      ),
      page(
        'Keep some of the old',
        `A simple remedy is to mix some general examples back in, so that old skills get some practice too. Slide the share upward. Writing recovers, and code slips a little.

You can't have the maximum of both. What you can do is decide how much writing quality you need, then give the rest to code.`,
        tune('General examples, in tenths', 5, 0, (x) =>
          bars(
            'Code|Writing',
            [[94, 92, 89, 85, 80, 74][x], [64, 71, 76, 79, 81, 82][x]],
            'Example scores with ' + 10 * x + '% general text',
            '%',
            100,
          ),
        ),
      ),
    ],
    [
      page(
        'You find what you look for',
        `The nasty part is that nobody gets a warning. Your code tests go up, everyone is pleased, and the damage shows up weeks later in a complaint about clumsy emails.

So measure the things you *didn't* mean to change. A short list of everyday tasks, scored before and after, will catch most of these surprises.`,
        versus('Before: Code 70%; Writing 82%', 'After: Code 94%; Writing 64%'),
      ),
    ],
    [],
    [
      'Damage to an old skill is invisible unless you test that skill.',
      'Mixing in general text buys back the old skill at some cost to the new one.',
    ],
    sort(
      'A model was fine-tuned on code, and its everyday writing got worse. Which of these checks would tell you?',
      'Would reveal it|Would miss it',
      'Writing tasks scored before and after>0|People comparing old and new emails>0|A higher score on code tests>1|A lower loss on the code examples>1|The number of training steps>1',
      'Does the check look at writing at all?',
      'Only a test of the old skill can show that it has slipped. Good news about code says nothing about letters.',
    ),
  ),
  teach(
    [
      page(
        'Reach for the lightest tool',
        `By now you have several ways to change what a model does. They range from a sentence in the prompt to weeks of training. Start with the cheapest one that could work.

Try a clear instruction. If that isn't enough, add examples. If facts are missing, give the model a way to look them up. Train only when all of that falls short.`,
        steps('Write a clearer instruction|Add a few examples|Let it look things up|Fine-tune'),
      ),
      page(
        'Facts or habits?',
        `One question settles most cases. Is the model missing a *fact*, or does it have the wrong *habit*?

Facts that change, such as prices, schedules or yesterday's news, belong in something you can look up and correct. Habits, such as a format it should follow in every reply, suit training. Trying to train in a daily price list means that you will be training every day.`,
        versus(
          'Missing fact: Look it up; Easy to update',
          'Wrong habit: Show examples; Train if it persists',
        ),
      ),
    ],
    [
      page(
        'Prove it helped',
        `Suppose you decide to fine-tune. Measure first. Write down how often the problem happens now, on a set of examples you will not train on. Then train, and measure again on that same set.

Without the first number, you'll be left with "it feels better". That feeling is unreliable, especially right after you have spent a week on something.`,
        map(
          'Before:1.5:3|After prompt:5:5.6|After training:8.5:8',
          'Before>After prompt|After prompt>After training',
        ),
      ),
    ],
    [
      page(
        'From examples to preferences',
        `Fine-tuning needs somebody to write down the right answer. For many tasks, that is hard. What is *the* right poem, or *the* right apology?

Yet you can usually tell which of two is better. The next unit builds on that small observation, and it is how most assistants got their manners.`,
        probs(
          'I can write the best answer|I can tell which is better',
          [0.3, 0.9],
          'A guess at how often each is true for you',
        ),
      ),
    ],
    [
      'The right tool depends on what is missing: a fact, an instruction, a habit or a skill.',
      'A baseline comes first, because improvement can only be measured against something.',
    ],
    match(
      'Match each problem with the first thing you would try.',
      'It doesn’t know today’s prices=Let it look them up|It got your tone wrong once=Say what you want in the prompt|It breaks your format in thousands of replies, whatever you ask=Fine-tune on good examples|It slips up on long multiplications=Give it a calculator',
      'Is it missing a fact, an instruction, a habit or a tool?',
      'Each problem has its own cause. Training could be pushed to help with several of these, but it would be the slowest and most expensive route.',
    ),
  ),
]
