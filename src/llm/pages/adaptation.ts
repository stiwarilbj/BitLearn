import { python } from '../../run/model.ts'
import { bars, budget, fmt, plane, probs, ribbon, tune } from '../model.ts'
import { fill, match, place, rank, sort } from '../../play/model.ts'
import {
  box,
  choose,
  compare,
  dial,
  formula,
  labels,
  lengths,
  machine,
  map,
  page,
  stack,
  steps,
  story,
  talk,
  teach,
  tiles,
  venn,
  versus,
  walk,
} from '../../read/model.ts'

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
        lengths(
          'Pretraining:10000000|SFT:10000',
          'million tokens',
          'Example sizes. The second stage is a rounding error next to the first, and it changes the behavior completely.',
        ),
      ),
      page(
        'Whose voice is it?',
        `A base model can write as anyone: a professor, a troll, a cookbook. It doesn't have a voice of its own. It continues whichever voice the text suggests.

Fine-tuning picks one of them and makes it the default. The other voices don't disappear. Ask for a pirate and you'll still get a pirate, but without the request you get the assistant.`,
        tiles(
          'Base model, given "Dear Sir or Madam"=…I am writing to complain about the noise from your rooftop bar.|Assistant, given "Dear Sir or Madam"=It looks like you\'re starting a formal letter. What is it about?',
        ),
      ),
    ],
    [
      page(
        "What examples can't give it",
        `It's tempting to pack new facts into those examples. Be careful with that. If you train a model to answer questions it doesn't know the answer to, part of what it learns is the *habit* of answering confidently without knowing.

Good example sets include some honest replies such as "I'm not sure" or "I can't see that file". The model copies those too.`,
        python(
          `replies = ["It's Paris.", "It was 1969.",
           "Definitely Tuesday."]  # try "I don't know"

honest = [r for r in replies if "don't know" in r]
# It copies the tone of the examples, not just the facts.
print("honest replies:", len(honest))
print("it learned to admit it" if honest else "it always sounds sure")`,
          'Add an honest reply: use `"I don\'t know"` as the last one.',
          '"Definitely Tuesday." ~> "I don\'t know"',
          'it learned to admit it',
        ),
      ),
    ],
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
    [
      page(
        'The question still teaches',
        `Even without marks, the question shapes the update. The model wrote its reply *because of* the question, so the correction flows back through the parts that read it.

Change the question and keep the reply, and the weights would move in a different way. All that's missing is the pressure to predict the question itself.`,
        story(
          'Read=The model reads *Add 2+3* in full.|Guess=It gives *5* a chance of 60%.|Correct=The push starts at *5* and flows back.|Reach=It also adjusts how the model read *Add*, *2* and *3*.',
        ),
      ),
      page(
        'Grading by the token',
        `A long reply has more graded tokens than a short one, so it pulls harder on the weights. Mix a few essays with many one-line answers and the essays will do most of the teaching.

That may be fine, or it may be why your model has become so talkative. Some teams balance it out by averaging within each reply first.`,
        bars('Essay|Answer 1|Answer 2|Answer 3', [400, 12, 8, 15], 'Graded tokens in one small batch.'),
      ),
    ],
    [
      page(
        'Don’t forget the ending',
        `Look at the end marker in that example. It is graded too, and that matters more than you might guess. Leave it out and the model never learns when to stop. It gives a fine answer and then cheerfully carries on, sometimes inventing your next question for you.

If a fine-tuned model rambles, check whether the end marker was part of what it was graded on.`,
        compare(
          'End marker graded="The answer is 5." And then it stops.',
          'End marker left out="The answer is 5. USER: Add 7+1. ASSISTANT: 8. USER: Add …"',
        ),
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
        python(
          `labels = ["negative", "negative", "negative"]  # change the last one

# The model notices what your examples have in common,
# even if you didn't mean it.
pull = 100 * labels.count("negative") / len(labels)
print("pull toward negative:", round(pull), "%")`,
          'Mix them: change the last label to `"positive"`.',
          '"negative", "negative", "negative"] ~> "negative", "negative", "positive"]',
          'pull toward negative: 67 %',
        ),
      ),
      page(
        "Examples say what rules can't",
        `Try to write down how your team likes its summaries. *Short, but not too short. Friendly, but professional.* Such instructions leave the model guessing.

Two good summaries settle it at once. They show the length, the tone, where the numbers go and what gets left out. When you catch yourself adding a fifth rule, try an example.`,
        versus(
          'Rule: Be concise and friendly; Means something else to everyone',
          'Example: Shows the length; Shows the tone; Shows the format',
        ),
      ),
    ],
    [
      page(
        'Learning without learning',
        `It's a bit odd when you think about it. The model seems to learn a task from three lines, and yet nothing inside it has changed.

What happens is closer to recognition. Somewhere in training it met many lists that go *input, output, input, output*. Your examples tell it which pattern it is looking at, and it carries on.`,
        choose('No examples|Three examples', [
          '{}: the model has to guess your labels. It might say *good*, *5 stars* or *The customer seems happy*.',
          '{}: it sees that you use *positive* and *negative*, in lower case, and nothing else.',
        ]),
      ),
    ],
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
    [
      page(
        'A full copy for every task',
        `There's a cost after training too. Each fully tuned model is as large as the original. Ten customers with their own versions means ten complete copies to store, load and keep up to date.

And if the original gets a new version, you start again with all ten.`,
        dial(
          'Customers',
          '1|*10|100',
          (n) =>
            `With {} fully tuned ${n === 1 ? 'copy' : 'copies'} of a 16 GB model, you store **${(16 * n).toLocaleString('en-US')} GB**.`,
        ),
      ),
      page(
        'Which blocks would you train?',
        `If you can only afford a few blocks, the usual choice is the last ones. The early blocks do general work that every task needs, such as sorting out grammar. The late ones are closer to the answer and to its style.

It's a rule of thumb, and you can test it cheaply: train the last two, then the first two, and compare.`,
        labels(
          'stack',
          'Output=Turns the final vector into scores.|Block 4=Closest to the answer. A common choice for training.|Block 3=Next in line if you have the memory.|Block 2=General work. Usually left frozen.|Block 1=Basic patterns that every task needs.',
        ),
      ),
    ],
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
        choose('two sliders|every pixel', [
          'With {}, you can make the photo warmer or brighter. That covers most of what people want.',
          'With {}, you can repaint the sky. You also need far more examples and memory to do it well.',
        ]),
      ),
      page(
        'The saving at real size',
        `The 8 × 8 grid is a toy, and it makes LoRA look like a modest trick. Real grids are thousands of numbers wide, and there the difference is enormous.

This is why you can adapt a large model on a single graphics card, and why the result fits in an email attachment.`,
        dial(
          'Width of the grid',
          '8|512|*4096',
          (n) =>
            `For a grid of {} × ${n.toLocaleString('en-US')}, rank 8 trains **${(16 * n).toLocaleString('en-US')}** numbers in place of ${(n * n).toLocaleString('en-US')}. That is **${fmt(1600 / n)}%**.`,
        ),
      ),
    ],
    [
      page(
        'Where do the notes go?',
        `You don't have to put notes on every page. The common choice is to add them to the attention grids, where the model decides what to look at, and often to the feed-forward grids too.

More notes in more places can do more. If a small adapter doesn't get you there, try adding it to more layers before you raise the rank.`,
        labels(
          'stack',
          'Feed-forward=A good second place. Helpful when the content itself has to change.|Attention=The usual first place. A small change here shifts what the model pays attention to.|Embedding table=Usually left alone, unless you add new tokens.',
        ),
      ),
    ],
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
        compare(
          'Side road=Two extra multiplications for each layer. You can switch the notes for every request.',
          "Folded in=No extra work at all. You can't easily take the notes out again.",
          machine('x', 'Frozen W|Thin × thin', 'Sum'),
          machine('x', 'New W', 'Output'),
        ),
      ),
      page(
        'It starts as nothing',
        `At the beginning of training, one of the two thin grids is filled with zeros. Multiply anything by zero and you get zero, so the side road adds nothing at first.

That's on purpose. The adapted model begins as an exact copy of the original and moves away from it step by step. You never start from something broken.`,
        story(
          'Step 0=The side road adds [0, 0]. This is the original model.|Step 100=It adds something small. The tone starts to shift.|Step 2,000=The notes are complete, and the frozen weights have not moved at all.',
        ),
      ),
    ],
    [
      page(
        'One model, many hats',
        `Think of a service with a hundred customers, each with their own tone and format. With adapters you load one big model and keep a hundred small files next to it.

Requests from different customers can even share a batch. Everyone uses the same main road, and each takes their own side road.`,
        dial(
          'Customers',
          '1|10|*100',
          (n) =>
            `With {} ${n === 1 ? 'adapter' : 'adapters'} of 50 MB each on one 16 GB model, you store **${(16 + n * 0.05).toFixed(1)} GB**. Full copies would take ${(16 * n).toLocaleString('en-US')} GB.`,
        ),
      ),
    ],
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
      page(
        'Why does it forget?',
        `The model has no drawer marked *letters* and another marked *code*. The same weights take part in both. When training on code nudges them, letters get nudged as well, and nobody checks in which direction.

If some letters are in the mix, any nudge that hurts them gets pushed back in the next batch. Without them, nothing pushes back.`,
        venn('Letters', 'Shared weights', 'Code', 'b'),
      ),
    ],
    [
      page(
        'Other ways to hold on',
        `Mixing in old examples isn't the only remedy. You can take smaller steps, so nothing moves far. You can stop earlier. You can use an adapter, which leaves the original weights untouched.

They all do the same thing in the end: they limit how far the model can move from where it started. That's also their price, because sometimes you *want* it to move.`,
        tiles(
          'Smaller learning rate=Everything shifts a little less. Cheap to try.|Fewer steps=Stop when the new skill is good enough.|An adapter=The old model is still there underneath, and you can switch back.',
        ),
      ),
    ],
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
        walk(
          'Measure=The format breaks in 18 of 100 test replies.|Train=Use 2,000 good examples, none of them from the test.|Measure again=It breaks in 3 of the same 100.|Check the rest=Everyday tasks score the same as before. Now you can say it helped.',
        ),
      ),
      page(
        'The ladder',
        `Think of these tools as a ladder. Every rung costs more, takes longer and is harder to undo. You climb only when the rung you're on has clearly failed.

People often skip to the top, because training sounds like the serious option. Many weeks have been spent on tuning a model that needed one better sentence.`,
        labels(
          'stack',
          'Full fine-tuning=Weeks and many examples. For a large and lasting change.|LoRA=Days. For a steady habit or style.|Lookup=Hours or days. For facts that change.|Examples in the prompt=Minutes. For a format that is hard to describe.|A clearer instruction=Seconds. Always try this first.',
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
