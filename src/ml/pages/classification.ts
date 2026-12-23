import { python } from '../../run/model.ts'
import { bars, fmt, probs, sigmoid, softmax } from '../../llm/model.ts'
import {
  balance,
  choose,
  cloud,
  code,
  compare,
  dial,
  formula,
  lengths,
  lesson,
  lines,
  machine,
  page,
  ruler,
  sim,
  steps,
  story,
  table,
  talk,
  versus,
  waffle,
} from '../../read/model.ts'

export const classification = [
  lesson(
    [
      page(
        'A score is not a decision',
        `A spam filter reads an email and says *0.83*. It hasn’t decided anything yet. It has only told you how suspicious it finds the message.

Then a second, much simpler step takes over: *if the score is 0.8 or more, move it to spam.* That number is the [[threshold]], and somebody picked it.`,
        machine('Email', 'Classifier', '0.83|Spam folder'),
      ),
      page(
        'Two parts, two owners',
        `It pays to keep the two apart. The [[classifier]] learns its scores from data. The threshold comes from what you want: how annoying is a lost email compared to a spam message in your inbox?

So you can change the behavior of a model without training it again. Just move the line.`,
        dial(
          'Spam if the score is at least',
          [0.2, 0.9, 0.5, 0.1],
          (n) =>
            `Scores in today’s inbox: 0.1, 0.3, 0.4, 0.6, 0.8, 0.9. At a threshold of {}, **${[0.1, 0.3, 0.4, 0.6, 0.8, 0.9].filter((x) => x >= n - 0.001).length}** of the six ${[0.1, 0.3, 0.4, 0.6, 0.8, 0.9].filter((x) => x >= n - 0.001).length === 1 ? 'goes' : 'go'} to spam.`,
        ),
      ),
    ],
    [
      page(
        'Close calls look like clear ones',
        `Once the decision is made, the score is gone. An email at 0.81 and one at 0.99 are both simply *spam*, and one at 0.79 sits in the inbox next to your grandmother’s birthday wishes.

That’s why it’s often worth storing the score along with the decision. If someone later asks why, *it was a very close call* is a useful answer.`,
        table('Score,Decision/0.99,spam/0.81,spam/0.79,inbox/0.05,inbox'),
      ),
      page(
        'Halfway is just a habit',
        `Many programs cut at 0.5 unless you say otherwise. Half sounds fair, and there's nothing special about it. Here, five of a hundred patients are sick. The model gives them higher scores than most, but the habit of cutting in the middle lets one of them slip through.

Nothing about the model has changed. You've only moved the line, and that was enough. A cutoff is a decision about what you can live with, so it deserves more thought than *let's say half*.`,
        sim(
          'piles',
          { cut: 60, gap: 40, rare: 5 },
          'Move the cutoff until all five sick patients are caught, with 15 false alarms at most.',
          'misses<=0 alarms<=15',
        ),
      ),
    ],
    [
      page(
        'What about ties?',
        `Is a score of exactly 0.6 above the line or not? It depends on whether the rule says *at least 0.6* or *more than 0.6*. Trivial, until two programs disagree about it.

One is written in Python and says \`>=\`. The other lives in the app and says \`>\`. Now some customers are approved on one screen and rejected on the other. Write down which one you mean.`,
        code(
          'if score >= 0.6:\n    alarm()',
          [0],
          'At least 0.6. The equals sign is part of the decision.',
        ),
      ),
    ],
    [
      '',
      'The scores are fixed, and only the cutoff is yours. Find the lowest whole number that keeps the two groups on different sides.',
    ],
    [
      'A threshold turns a smooth score into a hard yes or no.',
      'The model supplies the score, and a separate choice decides where yes begins.',
    ],
    'Far below the line.|Exactly at the line, and that counts.|A hair too low.|Clearly above the line.|Nowhere near the line.|Above the line, so it rings.',
  ),
  lesson(
    [
      page(
        'Points for and against',
        `Should you take the job? You could give each thing points. *+3* for every friend who works there, *−2* for each ten minutes of commuting, *−4* to begin with, because moving is a pain. If the total is above zero, take it.

That’s a linear classifier. It adds up evidence, and the sign of the sum is the answer.`,
        formula('3 × friends:for|−|2 × commute:against|−|4:to begin with|=|score'),
      ),
      page(
        'Where the answer flips',
        `Somewhere the total is exactly zero. On one side of that spot the answer is yes, and on the other it’s no. That’s the [[decision boundary]].

With one input it’s a point. With two it’s a straight line on the page, and with three a flat sheet in a room.`,
        dial(
          'Friends who work there',
          [0, 4, 2],
          (n) =>
            `With a commute of ten minutes, {} ${n === 1 ? 'friend gives' : 'friends give'} a score of 3 × ${n} − 2 − 4 = **${String(3 * n - 6).replace('-', '−')}**. ${3 * n - 6 > 0 ? 'Take the job.' : 3 * n === 6 ? 'You’re standing exactly on the boundary.' : 'Better not.'}`,
        ),
      ),
    ],
    [
      page(
        'The line in two dimensions',
        `Give the model two inputs and draw every case as a point. The boundary is where the evidence for and against is in perfect balance, and you see it as the white stripe on this map.

Changing a weight *tilts* the stripe. Turn one down to zero, and the line stands upright or lies flat, because the other input decides alone. That's all a linear model can do. It can tilt and shift, and it can't bend.`,
        sim(
          'net',
          { data: 'halves', layers: [], inputs: [0, 1] },
          'Tap a connection, change the weights yourself, and get at least 98% right.',
          'accuracy>=98',
        ),
      ),
      page(
        'Far from the line, sure of itself',
        `The score does more than pick a side. A point far from the line has a large score, positive or negative. A point near it has a score close to zero.

So the size tells you how strong the evidence is. In the next lesson, we’ll turn it into a proper probability.`,
        python(
          `applications = {"Ada": 0.1, "Bo": 7.0, "Cem": -3.0}
nudge = 0.2  # a tiny change in the inputs

for name, points in applications.items():
    before = points >= 0
    after = points - nudge >= 0
    note = "flips!" if before != after else "stays"
    print(name, points, "->", note)`,
          'Nudge harder: set `nudge` to `8`. Who flips now?',
          'nudge = 0.2 ~> nudge = 8',
          'Bo 7.0 -> flips!',
        ),
      ),
    ],
    [
      page(
        'What a line can’t do',
        `Some groups can’t be separated by a straight line. Imagine that very young and very old passengers get a discount, and everyone in the middle pays. No single cut on age works, because you need two.

You know a way out already. Give the model a new column, such as *distance from age 40*, and one cut is enough again.`,
        ruler('5:Discount|40:Full price|80:Discount', 'years'),
      ),
    ],
    [
      'Set the score to zero and see where that happens. Everything on one side of that point counts as positive.',
      'The boundary is now given in the units of the input. Slide it until no shape is on the wrong side.',
    ],
    [
      'A linear score changes its sign at one place, and that place is the boundary.',
      'You can describe the same boundary by a score of zero or by a value of the input.',
    ],
  ),
  lesson(
    [
      page(
        'From points to percent',
        `A score of 7 is strong evidence. But how likely does that make it? 7 isn’t a probability. Scores can be −20 or 300, and probabilities have to stay between 0 and 1.

We need something that squeezes the entire number line into that small space, without changing the order. The [[sigmoid]] does it.`,
        machine('Any score', 'Sigmoid', '0 to 1'),
      ),
      page(
        'Read the curve',
        `At zero, the evidence is balanced, so you get 50%. A few points to the right, you’re close to certain. A few points to the left, close to certain that it’s *not*.

The interesting part is the middle. There, one more point changes a lot. Out at the ends, one more point hardly matters, because you were already sure.`,
        dial(
          'Score',
          [-5, 5, 1],
          (n) =>
            `A score of {} becomes a probability of **${(100 * sigmoid(n)).toFixed(1)}%**. One more point of evidence would add another ${(100 * (sigmoid(n + 1) - sigmoid(n))).toFixed(1)}.`,
        ),
      ),
    ],
    [
      page(
        "This has a name you've heard",
        `Add up weighted inputs, then push the sum through the sigmoid. That's [[logistic regression]], and it's what runs below. The colors are its probabilities: deep blue is nearly certain, and white is a coin flip.

The name is confusing, since it's used for classification. It's older than machine learning and still everywhere. Banks like it, and so do hospitals, because you can read it. Every input has one weight, and you can say what it does.`,
        sim(
          'net',
          { data: 'moons', layers: [], inputs: [0, 1] },
          'Train it until at least 85% are right. Which points does the straight stripe never get?',
          'accuracy>=85',
        ),
      ),
      page(
        'Never quite certain',
        `However large the score gets, the sigmoid never reaches 1. That’s more than a technical detail. A model that says 100% claims that it can’t be wrong, and nothing in the data supports that.

Look at how slowly it closes the gap. Every extra 2.3 points cut the remaining doubt to about a tenth.`,
        story(
          'Score 2.3=91% sure. The doubt is 9%.|Score 4.6=99% sure. The doubt is 1%.|Score 6.9=99.9% sure. The doubt is 0.1%.|Score 9.2=99.99% sure. There’s always a little left.',
        ),
      ),
    ],
    [
      page(
        'Why not cut off a line?',
        `You could take a straight line and simply clip it at 0 and 1. It would even work for guessing. It’s bad for *learning*, though.

Where the line is clipped, it’s flat. No slope means that gradient descent has nothing to follow, so the worst mistakes would never get fixed. The sigmoid always has a bit of slope, even far out.`,
        lines('Sigmoid:2 5 12 27 50 73 88 95 98|Clipped line:0 0 0 25 50 75 100 100 100', 'Score', '%'),
      ),
    ],
    ['', 'Zero is the point of balance. Ask on which side of it each score lies.'],
    [
      'The sigmoid turns any score into a value between 0 and 1, with zero mapped to one half.',
      'A higher score always gives a higher probability, and above zero it’s more than one half.',
    ],
  ),
  lesson(
    [
      page(
        'More than yes or no',
        `A photo app has to choose between cat, dog, fox, rabbit and a few thousand more. One yes-or-no score won’t do. So the model gives *every* class a score of its own.

Think of a talent show with one judge per candidate. Each judge holds up a number, and nobody has agreed on a scale.`,
        bars('Cat|Dog|Fox', [3.1, 1.2, 0.4], 'Raw scores. They don’t add up to anything in particular.'),
      ),
      page(
        'Share out 100 percent',
        `To compare them, we turn the scores into shares of one whole. The [[softmax]] does that. All the values become positive, they add up to 1, and the order stays the same.

Now a gain for one class is always a loss for the others. If *cat* goes up, something else has to come down.`,
        dial(
          'Score for cat',
          [0, 6, 3],
          (n) =>
            `With cat at {}, dog at 2 and fox at 1, cat gets **${Math.round(100 * softmax([n, 2, 1])[0])}%**, dog ${Math.round(100 * softmax([n, 2, 1])[1])}% and fox ${Math.round(100 * softmax([n, 2, 1])[2])}%.`,
        ),
      ),
    ],
    [
      page(
        'Winning isn’t the same as knowing',
        `The app shows one name, so it takes the largest value. That’s called [[argmax]]. It throws away everything else, including the fact that the winner had 34%.

You’ll want to keep the runner-up in many cases. *Probably a cat, maybe a fox* is more honest, and often more useful.`,
        probs('Cat|Dog|Fox', [0.34, 0.33, 0.33], 'The app will say “cat”, and leave out the rest'),
      ),
      page(
        'None of the above',
        `Show this app a picture of a toaster. It has to share 100% among cat, dog and fox, because that’s all it knows. So it’ll tell you, perhaps quite firmly, that the toaster is a fox.

The probabilities only compare the options *on the list*. They never say whether the right answer is on the list at all.`,
        python(
          `import math
# Points for a photo of a toaster
points = {"cat": 0.2, "dog": 0.1, "fox": 1.5}
other = 0  # try 9: trained on toasters and other things
if other:
    points["something else"] = other

power = {name: math.exp(p) for name, p in points.items()}
total = sum(power.values())
shares = {n: round(100 * p / total) for n, p in power.items()}
print("it says:", max(shares, key=shares.get))
chart(shares, "Shares in %")`,
          'Add a fourth option: set `other` to `9`.',
          'other = 0 ~> other = 9',
          'something else',
        ),
      ),
    ],
    [
      page(
        'Can two be true at once?',
        `A photo can show a cat *and* a dog. Then the classes don’t exclude each other, and sharing out 100% would be wrong.

In that case you ask separate yes-or-no questions, with one sigmoid for each. *Is there a cat? 97%. Is there a dog? 95%.* They don’t add up to 1, and they shouldn’t.`,
        versus(
          'Exactly one is true: Shares of 100%; Use softmax',
          'Several can be true: Separate questions; Use sigmoids',
        ),
      ),
    ],
    [
      '',
      'Two things have to be true of a probability distribution. No value may be negative, and together they have to make 1.',
    ],
    [
      'The most likely class wins, even if it’s only just ahead.',
      'Probabilities for classes that exclude each other have to add up to exactly 1.',
    ],
    'Nearly everything is on cat.|One point ahead means very little.|The top two are almost level.',
  ),
  lesson(
    [
      page(
        'Two friends and the weather',
        `One friend says, “It’ll probably rain, 60%.” The other says, “No chance, 1%.” It rains. Both can’t be graded as simply *right* or *wrong*. The second one deserves a lot more blame.

A fair grade for a forecast has to look at how sure it was. That’s the job of [[log loss]].`,
        talk('Ana: 60% rain|Ben: 1% rain, trust me|Sky: It rains'),
      ),
      page(
        'Pay for being surprised',
        `The penalty depends on one number, the probability you gave to *what really happened*. If you gave it 100%, you pay nothing. The less you gave it, the more you pay.

And it doesn’t grow evenly. It climbs slowly at first and then shoots up as you get close to zero.`,
        dial(
          'Probability you gave to what happened',
          '0.99|0.8|*0.5|0.2|0.01',
          (n) =>
            `You gave it {}. The penalty is **${(-Math.log(n)).toFixed(2)}**.${n === 0.01 ? ' That’s nearly seven times the price of a coin toss.' : n === 0.5 ? ' That’s what a coin toss costs.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Why you can’t say never',
        `What if you give something a probability of exactly 0, and it happens? The penalty is infinite. No amount of good forecasts can make up for it.

It sounds harsh, but it’s fair. You said that it was *impossible*. So a model trained this way learns never to be completely sure of anything.`,
        story(
          'Day 1=“90% sun.” Sun. The penalty is 0.11.|Day 2=“90% sun.” Sun again. 0.11.|Day 3=“99.99% sun.” Rain! The penalty is 9.2.|Total=One reckless forecast cost as much as 87 good ones.',
        ),
      ),
      page(
        'It rewards telling the truth',
        `Here’s a nice property. If something really happens 70% of the time, which forecast has the lowest loss in the long run? Saying 70%. Exaggerating to 90% costs you, and so does hiding at 50%.

There’s no trick that beats honesty. That’s why log loss is the standard for training classifiers.`,
        choose('50%|70%|90%', [
          'It rains 70% of the time and you always say {}. Average penalty: **0.69**.',
          'It rains 70% of the time and you always say {}. Average penalty: **0.61**, the best you can get.',
          'It rains 70% of the time and you always say {}. Average penalty: **0.76**. Exaggerating backfires.',
        ]),
      ),
    ],
    [
      page(
        'It’s smooth, so it can teach',
        `You could grade a classifier by counting mistakes. But a count jumps. Move a weight a tiny bit, and usually nothing changes at all, so there’s no slope to follow.

Log loss reacts to *every* small change in the probability. From 0.51 to 0.52 the count stays the same, while the loss goes down a little. That little bit is what gradient descent needs.`,
        versus(
          'Counting mistakes: Jumps or stays put; Nothing to follow',
          'Log loss: Moves with every change; Always a slope',
        ),
      ),
    ],
    ['', 'It’s a no this time. A good forecast for a no is one that puts little on yes.'],
    [
      'Log loss punishes confident mistakes far more than hesitant ones.',
      'For a case that is really negative, lowering the predicted probability lowers the loss.',
    ],
    'Confident and right.|Leaning the right way.|Leaning the wrong way.|Nearly ruled out what then happened.',
  ),
  lesson(
    [
      page(
        'The smoke alarm in the kitchen',
        `A sensitive smoke alarm goes off whenever you make toast. Turn it down, and the toast is left in peace. So is the small fire behind the curtain, for a few more minutes.

There’s no setting that avoids both. You’re trading [[false alarms|false alarm]] against [[misses|miss]], and all you can do is choose the exchange rate.`,
        balance('False alarms', 'Missed fires', 0),
      ),
      page(
        'Why you can’t have both',
        `The scores of the two groups overlap. Some toast looks very much like fire. Wherever you draw the line in that overlap, some cases land on the wrong side.

Moving the line only changes *which* ones. To get fewer mistakes of both kinds, you need a better model, one that pulls the groups further apart.`,
        cloud(
          '1 3 toast|2 5 toast|3 4 toast|4 6 toast|5.4 3.6 toast|4.6 7 fire|6 5 fire|7 3 fire|8 6 fire|9 4 fire',
          [[5, 0, 5, 10]],
          'Score',
          '',
        ),
        dial(
          'Alarm from a score of',
          [1, 9, 5],
          (n) =>
            `At {}: **${[1, 2, 3, 4, 5.4].filter((x) => x >= n).length}** false ${[1, 2, 3, 4, 5.4].filter((x) => x >= n).length === 1 ? 'alarm' : 'alarms'} from toast, and **${[4.6, 6, 7, 8, 9].filter((x) => x < n).length}** missed ${[4.6, 6, 7, 8, 9].filter((x) => x < n).length === 1 ? 'fire' : 'fires'}.`,
        ),
      ),
    ],
    [
      page(
        'Which way each number moves',
        `Raise the bar, and fewer cases get over it. That goes for real cases and false ones alike. So the number of flags can only fall, and the number of misses can only rise.

What you can't know in advance is *how much*. Around the middle, a small move changes a lot, because that's where the piles overlap. Out at the edges, you can slide the line for a long time and nothing happens.`,
        sim(
          'piles',
          { cut: 20, gap: 26, rare: 40, curve: true },
          'Bring the false alarms down to 10 without missing more than 10 real cases.',
          'alarms<=10 misses<=10',
        ),
      ),
      page(
        'Start from what you can’t accept',
        `Here’s a practical way to choose. Don’t look for the best threshold. Look for the one thing you can’t live with, and fix that first.

*We must catch 95% of the fraud.* Good. Now push the line as high as that allows, and take whatever false alarms remain.`,
        python(
          `scores = [0.91, 0.12, 0.67, 0.44, 0.83, 0.3, 0.58, 0.05]
checks_per_day = 3  # what your team can do, try 5

# Take the most suspicious ones first.
worst_first = sorted(scores, reverse=True)
to_check = worst_first[:checks_per_day]

print("check:", to_check)
print("cutoff:", to_check[-1])`,
          'Hire someone: raise `checks_per_day` to `5`. Where does the cutoff land?',
          'checks_per_day = 3 ~> checks_per_day = 5',
          'cutoff: 0.44',
        ),
      ),
    ],
    [
      page(
        'See all the settings at once',
        `Instead of arguing about one threshold, you can draw what happens at *every* threshold. Each one gives you a pair of numbers, and all the pairs together form a curve.

You’ll meet two of those curves in the unit on evaluation. They let you compare two models without having to agree on a threshold first.`,
        lines('Fires caught:100 100 98 92 80 58 30|False alarms:90 62 38 20 9 3 1', 'Threshold', '%'),
      ),
    ],
    [
      'Moving the threshold trades one kind of mistake for the other. Picture the bar going up, and ask who can still get over it.',
      'Every real positive has to stay on the yes side. See how far up you can push the cutoff before you lose the first one.',
    ],
    [
      'Raising the threshold trades false alarms for missed cases.',
      'The lowest-scoring positive decides how high the cutoff can go without missing any.',
    ],
    'Fewer cases reach a higher bar.|Some of them drop out too.|Real cases can drop out as well.|What isn’t caught is missed.',
  ),
  lesson(
    [
      page(
        'Forgetting your umbrella',
        `If you carry an umbrella and it stays dry, you’ve lugged it around for nothing. If you leave it at home and it pours, your day is ruined. Both are mistakes, and you’d never treat them as equal.

So you take the umbrella when there’s only a 30% chance of rain. You’ve just made a decision with *unequal costs*.`,
        versus('Carried it for nothing: A bit annoying; Costs 1', 'Got soaked: Ruins your day; Costs 5'),
      ),
      page(
        'Put a price on each mistake',
        `Try to say it in one currency. Dollars work, and so do minutes. A false alarm costs a technician two hours. A missed failure stops the factory for a day.

It feels crude, and people like to avoid it. But if you don’t name a price, you’re still using one. You’re claiming that both cost the same.`,
        dial(
          'Cost of a miss, in false alarms',
          '1|5|*20|100',
          (n) =>
            `If one miss is as bad as {} false ${n === 1 ? 'alarm' : 'alarms'}, it pays to raise the alarm from a probability of about **${Math.round(100 / (n + 1))}%**.`,
        ),
      ),
    ],
    [
      page(
        'Compare the bills',
        `Two rules for a factory. The strict one makes 3 mistakes a month, all of them misses. The nervous one makes 40, all false alarms. By counting mistakes, strict wins easily.

Now add prices. A miss costs $8,000 and a false alarm costs $150. The picture turns around.`,
        lengths(
          '40 false alarms:6000|3 misses:24000',
          'dollars',
          'The rule with thirteen times as many mistakes costs a quarter as much.',
        ),
      ),
      page(
        'Prices depend on who pays',
        `So put a price on each mistake and let the total decide. Here, a miss costs as much as twenty false alarms. Look for the cheapest cutoff, then set that price down to $1 and look again.

The best spot jumps to the right, although the model and the cases are the same. Also ask who pays. A bank that blocks a good payment loses a few cents. The customer at the register, with a full cart, sees that differently.`,
        sim(
          'piles',
          { cut: 60, miss: 20 },
          'A miss costs $20 here. Find a cutoff with a total bill of $40 or less.',
          'cost<=40',
        ),
      ),
    ],
    [],
    [
      '',
      'Work out the total bill for each option. The number of mistakes doesn’t tell you who is cheapest.',
    ],
    [
      'A price on each kind of mistake turns “which model is better?” into simple arithmetic.',
      'The option with the fewest mistakes isn’t always the cheapest one.',
    ],
  ),
  lesson(
    [
      page(
        'What does it cost on average?',
        `You’re not sure, and you have to act anyway. So imagine ten cases just like this one. If the score says 0.2, two of them are real and eight aren’t.

Now add up what each action would cost over those ten and divide by ten. That’s the [[expected cost]]. Pick the lower one.`,
        waffle('Real:2|Harmless:8'),
      ),
      page(
        'Work it out once',
        `Say a miss costs 6 and a false alarm costs 1, and the score is 0.2. Flag all ten, and you pay for eight false alarms: 8. Ignore all ten, and you pay for two misses: 12.

Flagging is cheaper, although each single case is probably harmless. That feels odd, and it’s the same logic that makes people buy insurance.`,
        dial(
          'Score',
          [0, 0.5, 0.2, 0.1],
          (n) =>
            `At a score of {}, flagging costs **${fmt(1 - n)}** on average and ignoring costs **${fmt(6 * n)}**. ${6 * n > 1 - n ? 'So flag it.' : 'So leave it.'}`,
        ),
      ),
    ],
    [
      page(
        'The line moves with the prices',
        `There’s a point where both actions cost the same. That’s where the threshold belongs. If misses and false alarms cost the same, you end up at 0.5. The more a miss costs, the lower the line.

So a threshold isn’t a property of the model. It’s a property of your *situation*, and it should change when the situation does.`,
        choose('the same|3 times as much|9 times as much', [
          'If a miss costs {}, draw the line at **50%**.',
          'If a miss costs {}, draw the line at **25%**.',
          'If a miss costs {}, draw the line at **10%**.',
        ]),
      ),
      page(
        'But can you trust the score?',
        `All this arithmetic leans on one assumption: that 0.2 really means two in ten. Plenty of models put their scores in the right *order* and still get the size wrong.

If it says 0.2 where the truth is five in ten, your careful calculation gives a confident wrong answer. You’ll learn how to check that in the unit on evaluation.`,
        compare(
          'The score is honest=0.2 means two in ten. The arithmetic works.',
          'The score is too timid=0.2 stands for five in ten. You ignore cases that you should have flagged.',
          bars('Model says|Reality', [20, 21], 'Real cases among those scored 0.2', '%', 100),
          bars('Model says|Reality', [20, 50], 'Real cases among those scored 0.2', '%', 100),
        ),
      ),
    ],
    [
      page(
        'From score to action',
        `You’ve now got the full path. Inputs turn into a score, the score turns into a probability, and the probability turns into a decision through prices that *people* have set.

When a decision goes wrong, look at which of the three failed. Retraining the model won’t help if the prices were never right.`,
        steps('Add up the evidence|Turn it into a probability|Weigh the costs|Decide'),
      ),
    ],
    [
      'Compare what each action costs on average. A score of 0.3 means three real cases among ten that look like this.',
      'False alarms are now what you can’t accept. Find the lowest cutoff that leaves none, and notice what gets lost on the way.',
    ],
    [
      'If a miss is expensive, it can pay to flag a case that is probably harmless.',
      'A cutoff above the highest negative removes all false alarms and may drop real cases too.',
    ],
  ),
]
