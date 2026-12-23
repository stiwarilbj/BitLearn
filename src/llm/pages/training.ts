import { python } from '../../run/model.ts'
import { bars, curve, fmt, nums, ribbon, sigmoid, swap, tune } from '../model.ts'
import { match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  balance,
  choose,
  code,
  compare,
  dial,
  formula,
  lengths,
  lines,
  live,
  loop,
  machine,
  page,
  ruler,
  sim,
  stack,
  steps,
  story,
  teach,
  tiles,
  versus,
} from '../../read/model.ts'

const drop = (() => {
  let w = -1
  return nums(9).map(() => {
    const loss = Math.log(1 + Math.exp(-w))
    w += 1.2 * (1 - sigmoid(w))
    return loss
  })
})()
export const training = [
  teach(
    [
      page(
        'A patient piano teacher',
        `Picture a teacher who stops you at every wrong note, puts your finger on the right key and has you carry on from there. You never get lost, because one mistake doesn't lead to the next.

Models are trained in the same way. Whatever the model guesses, its next guess starts from the *real* text. This is called [[teacher forcing]].`,
        ribbon(
          'Guess, get corrected, carry on',
          'The|cat|sat|down',
          'The model guessed “dog”, but it reads “cat” from here on',
          [1],
        ),
      ),
      page(
        'Training and writing differ',
        `Switch between the two modes. In training, a wrong guess is noted, and the original word takes its place. When the model is writing for you, no original exists. Its own word goes into the text, right or wrong.

So a model spends its training reading good text and then has to live with its own. One odd word can take it somewhere that its training rarely prepared it for.`,
        swap('Training|Writing', 0, (i) =>
          ribbon(
            'The model guessed “dog”',
            ['The|cat|?', 'The|dog|?'][i],
            ['Next guess builds on the real text', 'Next guess builds on its own word'][i],
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'Why bother with this?',
        `Partly because it is kinder, but mainly because it is fast. If every position reads the real text, no position has to wait for another one's guess. A passage with a thousand words gives a thousand lessons in a single pass.

Writing can't work that way. Each word depends on the last, so they come one at a time. That difference will matter a great deal when we get to speed.`,
        lengths(
          'Training pass:1|Writing it out:1000',
          'passes',
          'For a text of 1,000 words. Training handles every position in one go, and writing needs a pass for each.',
        ),
      ),
      page(
        'Learning only from good company',
        `There's a cost to this kindness. The model has seen a huge amount of clean text, and almost none that starts from its own mistakes.

So when it slips, it's in unfamiliar territory. Some of that heals by itself, because the web is full of messy text too. Later training stages help more. There the model writes complete answers and gets judged on the result, mistakes included.`,
        lines(
          'Real text ahead:1 1 1 1 1 1|Own text ahead:1 1.2 1.6 2.3 3.2 4.4',
          'Words written',
          'Errors',
        ),
      ),
    ],
    [
      page(
        'Wrong, and still useful',
        `A wrong guess in training isn't a failure. It's the whole point. If the model guessed everything right, there would be nothing to correct and nothing to learn.

What's needed now is a way to say *how* wrong. *Dog* instead of *cat* is a better miss than *seventeen*. The next lesson puts a number on that.`,
        ruler('0:cat|2:dog|9:seventeen'),
      ),
    ],
    [
      'In training, the input is always the original text, whatever the model guessed along the way.',
      'When a model writes, its own mistakes become part of what it reads next.',
    ],
    spot(
      'Training text on top, the model’s guesses below. Tap the words it reads before making its fourth guess.',
      'The|cat|sat|A|dog|ran',
      '012',
      3,
      'Does a wrong guess ever go back in during training?',
      'It reads “The cat sat”, the real text. The guesses are only graded. They never become input.',
    ),
  ),
  teach(
    [
      page(
        'How surprised were you?',
        `If the forecast says 99% chance of sun and the sun comes out, you shrug. If it says 1% and the sun comes out, you want a word with the forecaster.

A model is graded on just that feeling. [[Loss]] measures its surprise at the word that really came next. The more chance it gave that word, the smaller the loss.`,
        versus('It said 90%: Barely surprised; Tiny loss', 'It said 1%: Shocked; Large loss'),
      ),
      page(
        'Put a number on it',
        `Move the slider and feel how the loss behaves. Going from 100% down to 50% costs one [[bit]]. Halve the chance again and it costs one more. It gets steep near zero, where a confident mistake lives.

There is a neat side to this. The model is never told to be right. It is told not to be surprised, and the best way to avoid surprise is to give honest odds.`,
        live('surprise'),
      ),
    ],
    [
      page(
        'Why not just count errors?',
        `You could simply mark each guess right or wrong. But consider two students who both miss a question. One said "it's either A or B, I went with A", and the other was certain it was Z. They don't deserve the same mark.

[[Cross-entropy]], the technical name for this loss, sees the difference. It gives credit for coming close, and that gives training something to improve bit by bit.`,
        formula('loss:in bits|=|−log₂(p):p is the chance given to the real word'),
        choose('B at 45%|Z at 99%', [
          'The answer was B. A student who gave {} pays **1.2 bits**. They were close, and it shows.',
          'The answer was B. A student who gave {} left B with almost nothing, and pays around **10 bits**.',
        ]),
      ),
      page(
        'Honest odds win',
        `Could a model cheat by always saying 100%? Try it. When it's right it pays nothing. When it's wrong, even once, the price is infinite.

Playing it safe with 50% on everything is no good either. Over many guesses, the lowest average price goes to whoever states the odds as they are. If something happens 7 times out of 10, the best thing to say is 70%.`,
        dial(
          'Chance you state, in %',
          [10, 90, 70, 10],
          (n) =>
            `Something happens 7 times out of 10, and you say {}%. Your average price is **${(-(0.7 * Math.log2(n / 100) + 0.3 * Math.log2(1 - n / 100))).toFixed(2)} bits**.`,
        ),
      ),
    ],
    [
      page(
        'Confidence has to be earned',
        `Every word a model learns to predict well makes its loss smaller, and every overconfident mistake makes it larger. Over billions of tokens, that pressure teaches it something subtle: when to be sure.

After *The sky was*, it should be fairly open. After *Once upon a*, it should be close to certain. A model with good loss has learned the difference, although nobody ever explained it.`,
        compare(
          'The sky was=Many good endings. Spread your bets.',
          'Once upon a=One ending. Bet nearly everything.',
          bars('blue|dark|gray|clear', [30, 22, 20, 12], 'After “The sky was”. Example shares.', '%'),
          bars('time|hill|dream|star', [98, 1, 0.5, 0.5], 'After “Once upon a”. Example shares.', '%'),
        ),
      ),
    ],
    [
      'Loss is small when the real word was given a good chance, and it climbs steeply as that chance nears zero.',
      'Each halving of the chance adds one more bit of loss.',
    ],
    sketch(
      'Sketch the loss for different chances the model gave to the word that actually came next.',
      '1%|25%|50%|75%|100%',
      '93110',
      ['Chance given to the real word', 'Loss'],
      'At 100% there is no surprise at all. At 50% it is one bit.',
      'The loss is about 6.6 bits at 1%, then 2, 1 and 0.4, and zero at 100%. The steep left end is where confident mistakes are punished.',
      1,
    ),
  ),
  teach(
    [
      page(
        'One grade for a whole page',
        `A page of text gives you hundreds of losses, one per token. To get a single grade, you average them. Easy words such as *the* pull the average down, and names or surprising turns push it up.

An average of "2.3 bits" is not something most people have a feel for, so there is a friendlier version.`,
        bars('the|fox|vanished|.', [0.4, 4.1, 6, 0.7], 'Example losses, averaging 2.8 bits', ' bits'),
      ),
      page(
        'How many doors?',
        `[[Perplexity]] turns the average into a picture. A perplexity of 8 means the model was as unsure, on average, as someone facing 8 equally likely doors.

Move the last loss and see both numbers respond. Perplexity is 2 raised to the average, so it climbs quickly: one extra bit of average loss doubles the number of doors.`,
        tune('Third token’s loss', 8, 0, (x) =>
          bars(
            'Token 1|Token 2|Token 3|Average|Perplexity',
            [1, 3, x, (4 + x) / 3, 2 ** ((4 + x) / 3)],
            'Average ' + fmt((4 + x) / 3) + ' bits, or ' + fmt(2 ** ((4 + x) / 3)) + ' doors',
            '',
            16,
          ),
        ),
      ),
    ],
    [
      page(
        'Compare like with like',
        `A perplexity of 12 is better than 20, *provided* both models were tested on the same text and cut it into tokens the same way. A model with longer tokens has fewer, harder guesses to make, so its number is not on the same scale.

The text matters as well. Legal documents are predictable and poetry is not. Without knowing what was tested, a perplexity figure says very little.`,
        python(
          `scores = {("A", "news"): 12, ("B", "news"): 14,
          ("A", "contracts"): 7, ("B", "contracts"): 9}
test_a = "news"
test_b = "contracts"  # try "news"

print("A:", scores["A", test_a])
print("B:", scores["B", test_b])
# Lower is better, but only on the same text.
print("fair" if test_a == test_b else "you can't compare these")`,
          'Test B on the news as well: `test_b = "news"`.',
          'test_b = "contracts" ~> test_b = "news"',
          'B: 14',
        ),
      ),
      page(
        'Averages hide the hard parts',
        `Take a page of simple prose with one phone number in it. Most tokens cost next to nothing, and the ten digits cost a lot, because nobody can guess a phone number.

The average looks fine either way. If you want to know where a model struggles, look at the losses one by one. The peaks tend to sit on names, numbers and the first word of a new idea.`,
        bars(
          'Call|me|at|5|5|5|0|1|4',
          [2, 1, 0.5, 3.3, 3.2, 3.1, 3.3, 3.3, 3.3],
          'Surprise per token, in bits. Example values.',
        ),
      ),
    ],
    [
      page(
        'How low can it go?',
        `Perplexity can never reach 1 on real text. Some of the surprise belongs to the text and not to the model. Nobody can know in advance which name a novelist will pick for the dog.

So the curve flattens out over the course of training. Part of what remains is ignorance that more training could fix, and part of it is just what makes language worth reading.`,
        lines(
          'Perplexity:90 40 22 15 12 10.5 9.8 9.5|What nobody could guess:7 7 7 7 7 7 7 7',
          'Text read',
          'Doors',
        ),
      ),
    ],
    [
      'Perplexity is the number of equally likely choices that would feel just as uncertain.',
      'You average the losses first and convert afterward, so one hard token can lift the whole result.',
    ],
    match(
      'Match each average loss with how it feels: a choice between that many equally likely doors.',
      '0 bits=1 door|1 bit=2 doors|2 bits=4 doors|3 bits=8 doors',
      'Each extra bit doubles the number of doors.',
      'Two to the power of the loss gives the doors. One door means no doubt at all, and that is a loss of zero.',
    ),
  ),
  teach(
    [
      page(
        'Which way should each score go?',
        `The model gave *tea* 50%, *juice* 30% and *water* 20%. The real word was *water*. What should change?

Common sense says to raise water and lower the other two. The math agrees, and it even tells you how much. For each word, take the chance it was given and subtract what it should have been: 1 for the right word, 0 for the rest.`,
        formula('0.2:chance for water|−|1:should have been|=|−0.8:push up hard'),
      ),
      page(
        'Read the arrows',
        `These differences are called [[gradients|gradient]]. The sign gives the direction. Training moves *against* the gradient, so a negative value means "raise this score" and a positive one means "lower it".

Change the right answer and watch. The correct word always gets the only negative number, and the bigger the mistake, the harder the push. A word that already had 99% would hardly be touched.`,
        swap('Answer: tea|Answer: juice|Answer: water', 2, (i) =>
          bars(
            'tea|juice|water',
            [0.5, 0.3, 0.2].map((p, j) => p - Number(i === j)),
            'Chance minus target. The three always add up to 0',
            '',
            1,
          ),
        ),
      ),
    ],
    [
      page(
        'Everybody else pays',
        `Notice that the pushes cancel out: −0.8 for the right word, +0.5 and +0.3 for the others. Chances have to add up to 100%, so what one word gains, the rest must give up.

The words that lose most are those the model was most wrongly sure about. *Tea* had 50%, so it takes the biggest hit. Unlikely words barely move, which is only fair, as they weren't causing trouble.`,
        balance('water +0.8', 'tea and juice −0.8', 0),
      ),
      page(
        'The better it gets, the softer the push',
        `Say the model gave the right word 20%. The push is 0.8. At 90%, it is only 0.1. At 99%, you'd hardly notice it.

So training settles down by itself. Easy lessons stop having any influence once they've been learned, and the effort goes to whatever is still going wrong.`,
        dial(
          'Chance of the right word, in %',
          [10, 90, 20, 10],
          (n) =>
            `The model gave it {}%. The push upward is **${((100 - n) / 100).toFixed(1)}**, and the others share the same amount downward.`,
        ),
      ),
    ],
    [
      page(
        'From scores to weights',
        `You now know which way every *score* should move. But a score isn't something you can adjust. It's the result of a long calculation, and the only things you can change are the weights that went into it.

So the question has to travel backward, through every layer, until it reaches the numbers you can actually touch.`,
        stack('Weights|Layers|Scores|Loss', 0),
      ),
    ],
    [
      'The right word is pushed up and all others are pushed down, each in line with its error.',
      'The label decides which score has the negative gradient, and so which one rises.',
    ],
    sort(
      'The model said tea 50%, juice 30%, water 15%, soda 5%. The real next word was water. Which way does training push each score?',
      'Up|Down',
      'tea>1|juice>1|water>0|soda>1',
      'Only one of them should have had 100%.',
      'Water goes up by the largest push, 0.85. The others all go down, and tea falls hardest because it took the most share it didn’t deserve.',
    ),
  ),
  teach(
    [
      page(
        'Who is to blame?',
        `The scores were wrong, but nobody can edit the scores directly. They came out of billions of weights in dozens of layers. Which ones caused the mistake, and by how much?

[[Backpropagation]] answers that by working backward. Each layer receives a complaint from the layer above, figures out its own part in it, and passes the rest down.`,
        stack(
          'Loss: “too high!”|Last layer takes its share|Middle layers take theirs|First layer takes the rest',
          0,
        ),
      ),
      page(
        'Multiply along the way',
        `Say that nudging a weight by 1 moves a feature by 3, and moving that feature by 1 changes the loss by −2. Then nudging the weight changes the loss by 3 × −2 = −6. Effects multiply along a path. This is the [[chain rule of calculus]].

If a weight affects the loss by two routes, you add the two results. Slide the second route and see how the pair can help or cancel each other.`,
        tune('Second path', 9, 0, (x) =>
          bars('First path|Second path|Total', [-6, x, x - 6], 'Total effect ' + (x - 6), '', 9),
        ),
      ),
    ],
    [
      page(
        'Cheap for what it does',
        `The naive approach would be to nudge each weight in turn and see what happens. With a billion weights, you'd run the model a billion times to take one step.

Backpropagation gets every weight's share of the blame in a single backward sweep that costs only a few times as much as a forward one. It is not an exaggeration to say that modern AI rests on that saving.`,
        bars(
          'Nudge each weight|One sweep back',
          [1000, 3],
          'Relative cost for a model with just 1,000 weights',
          '×',
        ),
        dial(
          'Weights',
          '1000|1000000|*1000000000',
          (n) =>
            `Nudging {} weights one at a time takes **${n.toLocaleString('en-US')}** runs. One backward sweep costs about as much as **2 or 3**.`,
        ),
      ),
      page(
        'Follow the complaint',
        `A restaurant gets a bad review for a salty soup. The manager asks the chef, the chef asks the cook, and the cook looks at the spoon. At each step, the complaint is translated into something the next person can act on.

In this network, the complaint starts at the right, where the answer comes out, and travels to the left. After each pass, every line has been changed a little, according to its own share of the blame. That's why they all get thicker or thinner at the same time.`,
        sim(
          'net',
          { data: 'xor', layers: [4], act: 'tanh', rate: 0.3 },
          'Make ten single passes and watch which lines grow.',
          'epochs>=10',
        ),
      ),
    ],
    [
      page(
        'You have to remember the way',
        `To go backward, each layer needs to know what it did on the way forward. How big was the signal? Which units were switched off? So training keeps all those values in memory until the sweep comes back.

That's one of the reasons training takes far more memory than using a model. When you only want an answer, each layer can forget its input as soon as it has passed the result on.`,
        versus(
          "Training: Keep every layer's values; Then go back through them",
          'Using the model: Keep nothing extra; Only go forward',
        ),
      ),
    ],
    [
      'Along a single path, the effects multiply.',
      'Separate paths add up, so two strong effects can still cancel out.',
    ],
    place(
      'Raising a weight by a little raises a feature 3 times as much. Each unit of that feature changes the loss by −2. How fast does the loss change with the weight?',
      [-10, 10, -6],
      '',
      'Multiply the two effects, and mind the sign.',
      '3 × −2 = −6. Raising this weight lowers the loss, so training will raise it.',
    ),
  ),
  teach(
    [
      page(
        'Downhill in the fog',
        `You are on a hillside in thick fog and want to reach the valley. You can't see it, but you can feel which way the ground slopes. So you take a step downhill, feel again, and repeat.

That is [[gradient descent]]. The slope is the gradient, and the length of your stride is the [[learning rate]]. Nobody needs a map of the whole mountain.`,
        curve(
          nums(11).map((i) => ((10 - i) / 10) ** 2 * 9 + 1),
          3,
          'Height is the loss. Each step heads downhill',
        ),
      ),
      page(
        'Teach a tiny model',
        `This model knows four words and starts out clueless, giving each a 25% chance. In its training text, *the* is followed by *cat* three times out of four, and by *dog* the rest of the time.

Take one step, then ten. The chances slide toward the real proportions, quickly at first and then more slowly. When the model has little left to correct, the slope is almost flat.`,
        live('train'),
      ),
    ],
    [
      page(
        'Smarter strides',
        `Plain descent treats every weight alike. In practice, some slopes are steep and some are gentle, so one stride does not suit them all.

Optimizers such as [[Adam]] keep a running record for each weight: which way it has been heading, and how bumpy the ride has been. Steady directions get confident steps, and shaky ones get careful steps. Almost every large model is trained with a relative of it.`,
        versus(
          'Plain descent: One stride for all; No memory',
          'Adam: A stride for each weight; Remembers recent slopes',
        ),
        tiles(
          'Steady slope=Every batch says "down". The optimizer grows confident and takes a proper step.|Bumpy slope=One batch says "up", the next "down". They cancel out, and the step stays small.|Rare feature=It hardly ever gets a signal, so the few it gets are taken seriously.',
        ),
      ),
      page(
        'A million dimensions at once',
        `The hillside has two directions you can walk in. A real model has one for every weight, so billions of them. Nobody can picture that, and nobody has to. The slope still tells you which way is down in each of them.

Strangely, all those directions seem to help. In a small landscape you can get stuck in a hollow. With so many ways to turn, there's nearly always one that still leads down.`,
        curve(
          [9, 6, 4.4, 3.6, 3.2, 3.6, 4.6],
          4,
          'One slice through the landscape. A real one has a direction for every weight.',
          'One weight',
        ),
      ),
    ],
    [
      page(
        'One batch is a rough guide',
        `The slope you feel isn't the true one. It comes from a small batch of text, maybe a few hundred pages out of billions. The next batch would point somewhat elsewhere, so the path down looks a bit drunk.

That sounds like a flaw. But a thousand rough steps beat one perfect step, because reading everything before you move would take months. And near the bottom, a smaller learning rate calms the wobble.`,
        sim(
          'hill',
          { land: 'valley', rate: 0.4, noise: 1.5, at: [-2.6, 1.6] },
          'Get below a height of 0.1, although every slope is a rough guess.',
          'height<=0.1',
        ),
      ),
    ],
    [
      'Each update moves a weight against its gradient, by the gradient times the learning rate.',
      'Repeated steps keep improving the prediction, but each one helps less as the error shrinks.',
    ],
  ),
  teach(
    [
      page(
        'Too timid, too bold',
        `Back on the foggy hillside, how long should your stride be? Shuffle along by inches and you'll still be there tomorrow. Take giant leaps and you may jump clean over the valley and land higher up on the other side.

The learning rate has the same two ways to go wrong, and only one of them is easy to spot.`,
        versus(
          'Too small: Safe; Painfully slow; Looks like it is working',
          'Too large: Bounces around; Can get worse each step; Fails loudly',
        ),
      ),
      page(
        'Pick a stride',
        `This valley is a simple bowl, and we start partway up one side. Compare the rates. A small one creeps down, 1 lands right at the bottom, 2 hops from one side to the other forever, and 2.5 climbs out of the bowl.

The perfect stride exists only because this bowl is so simple. Real loss surfaces are steep in some directions and flat in others.`,
        swap('0.2|1|2|2.5', 0, (i) => {
          const r = [0.2, 1, 2, 2.5][i]
          return curve(
            nums(7).map((s) => (2 * (1 - r) ** s) ** 2 / 2),
            6,
            ['Slow but steady', 'There in one step', 'Same height every time', 'Getting worse'][i] +
              ' · loss after each step',
          )
        }),
      ),
    ],
    [
      page(
        'Start gently, end gently',
        `Large models rarely use a single rate. They begin with tiny steps while everything is still random and touchy, build up to full stride, then ease off to settle down. The plan is called a [[schedule]], and the gentle start is its warm-up.

When training suddenly goes wrong, the learning rate is the first thing most people check, and often the last.`,
        curve(
          [0, 3, 6, 9, 8.8, 8.2, 7.2, 6, 4.6, 3.2, 2, 1.1, 0.5],
          3,
          'A typical shape: warm up, then ease off',
        ),
        story(
          'Warm-up=Tiny steps while everything is random. One wild jump here can ruin the run.|Full stride=Most of the learning happens now.|Easing off=Smaller and smaller steps, so it can settle into place.|Done=The rate is close to zero, and the weights hardly move.',
        ),
      ),
      page(
        'Signs that the stride is wrong',
        `You can read most of it from the loss curve. If it falls, but painfully slowly, your steps are too small. If it bounces up and down without getting anywhere, they're too big. If it shoots up and turns into NaN, they were *far* too big.

The tricky case is the first one. A run with timid steps looks healthy, and you only notice when somebody else's run finishes in half the time.`,
        lines(
          'Too small:9 8.5 8 7.6 7.2 6.9|About right:9 6 4 3 2.5 2.2|Too big:9 6 8 5 9 7',
          'Steps',
          'Loss',
        ),
      ),
    ],
    [
      page(
        'Finding a good rate cheaply',
        `Nobody can work out the right rate on paper. So people try a few on a small model for a short time and look at what happens. Do the same here. Go up in steps until the ball flies out of the valley, and then go back a little.

The best rate usually sits just below the point where things blow up. Small models have one more use here. If you scale the design carefully, the best rate for the small one also works for the large one, and that saves you some very expensive guessing.`,
        sim(
          'hill',
          { land: 'valley', rate: 0.1, at: [-2.7, 1.3] },
          'At this rate, it takes 99 steps to get below 0.05. Do it in 15 with a better one.',
          'height<=0.05 steps<=15',
        ),
      ),
    ],
    [
      'The same slope can lead to progress, endless bouncing or runaway growth, depending on the stride.',
      'In this bowl, one particular rate cancels the distance exactly, which real problems never allow.',
    ],
    match(
      'You are 2 away from the bottom of a simple bowl. Match each learning rate with what happens.',
      'Rate 0.2=Creeps down slowly|Rate 1=Lands on the bottom in one step|Rate 2=Hops from side to side forever|Rate 2.5=Climbs higher every step',
      'After each step, the distance is multiplied by 1 minus the rate.',
      'The distance is multiplied by 0.8, 0, −1 or −1.5. If the size of that number is below 1 you get closer, and above 1 you get further away.',
    ),
  ),
  teach(
    [
      page(
        'The whole loop',
        `Put the unit together and you have a training step. The model guesses, the loss says how bad the guess was, backpropagation shares out the blame, and the optimizer nudges the weights. Then comes the next batch of text.

A large model goes around this loop hundreds of thousands of times or more. Nothing cleverer is hiding in there.`,
        loop('Guess|Measure the loss|Share the blame|Nudge the weights'),
      ),
      page(
        'When the batch won’t fit',
        `Averaging over a big batch gives a steadier direction, but a big batch may not fit in memory. The solution is to cut it into small pieces, add up their gradients, and take one step at the end. This is [[gradient accumulation]].

The model must not move between the pieces. If it did, the later pieces would be judging a different model from the earlier ones.`,
        machine('8 examples|8 examples|8 examples|8 examples', 'Add up', 'One step'),
      ),
    ],
    [
      page(
        'The forgotten reset',
        `In most software, gradients pile up until you clear them. That is just what you want for the trick on the last page, and just what you don't want otherwise.

Forget to clear them and every step gets dragged along by old complaints. The run won't crash. It will just learn poorly, and you may spend a day looking for the reason. So a training step starts by wiping the slate.`,
        steps(
          'Clear the old gradients|Run the model forward|Work out the loss|Run backward|Update the weights',
        ),
        choose('clear|forget to clear', [
          'If you {} the gradients, this step answers only for this batch.',
          'If you {} the gradients, this step also answers for every batch before it, and learning gets sluggish.',
        ]),
      ),
      page(
        'Read it as code',
        `Written down, a training step is five lines long. The hard work hides inside the calls, but the order is all there.

Whenever you meet a training script, find these five first. Everything around them is bookkeeping: loading text, saving copies, printing numbers.`,
        code(
          'for batch in text:\n    optimizer.zero_grad()\n    scores = model(batch)\n    loss = surprise(scores, batch)\n    loss.backward()\n    optimizer.step()',
          [1, 2, 3, 4, 5],
        ),
      ),
    ],
    [
      page(
        'What training is',
        `Strip away the scale and it is a modest idea: guess the next word, notice your surprise, adjust a little. Whatever a language model knows, it learned through that loop.

The next unit is about the scale you have just stripped away. How much text, how many weights, and what do you do when one computer is nowhere near enough?`,
        curve(drop, 8, 'Loss falling over the first few steps of a tiny example'),
      ),
    ],
    [
      'Gradients from several small batches can be added together before a single update.',
      'The order matters: clear, predict, measure, trace back, then update.',
    ],
    place(
      'Memory only fits 8 examples at a time. You add up the gradients of 4 such pieces before updating. How many examples shape each step?',
      [0, 100, 32],
      '',
      'All four pieces count toward one update.',
      '4 × 8 = 32. The step is the same as with one batch of 32, as long as the weights stay put until all four are done.',
      4,
    ),
  ),
]
