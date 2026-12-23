import { python } from '../../run/model.ts'
import { bars, heat } from '../../llm/model.ts'
import {
  dial,
  formula,
  lengths,
  lesson,
  lines,
  page,
  sim,
  steps,
  story,
  table,
  tiles,
  versus,
} from '../../read/model.ts'

export const evaluation = [
  lesson(
    [
      page(
        'Four things can happen',
        `A metal detector at the airport either beeps or it doesn’t. And you either carry something or you don’t. Two times two makes four different stories.

Counting how often each one happens gives you a small table with a grim name, the [[confusion matrix]]. Nearly every number in this unit is read from it.`,
        heat(
          'Knife|No knife',
          'beep|no beep',
          [
            [9, 1],
            [40, 950],
          ],
          'A thousand bags, sorted by what was in them and what the detector said',
        ),
      ),
      page(
        'How to read the names',
        `The names sound harder than they are. The *second* word is what the model said: positive for yes, negative for no. The *first* word says whether it was right about that. So a [[false negative]] is a no that was wrong. Something was there, and the model missed it.

Watch cases walk from one box to the next as you slide. A missed case turns into a caught one, and at some point harmless ones start to ring the alarm, too. The four boxes always add up to 100.`,
        sim(
          'piles',
          { cut: 70 },
          'Move the cutoff until there are fewer than five false negatives.',
          'misses<=4',
        ),
      ),
    ],
    [
      page(
        'What counts as positive?',
        `*Positive* doesn’t mean good. It means the thing you’re looking for. In a cancer test, positive is bad news. You decide what the model is searching for, and that’s the positive class.

Swap it, and all the names change places. So always say it out loud: *positive means the bag is dangerous*.`,
        table(
          'Positive means,A missed knife is a/the bag is dangerous,false negative/the bag is safe,false positive',
        ),
      ),
      page(
        'Four numbers are better than one',
        `*Our model makes 41 mistakes per 1,000 bags.* Is that good? You can’t tell. Forty belts and one knife is a different airport from one belt and forty knives.

When someone gives you a single number, ask for the four behind it. If they don’t have them, they haven’t looked.`,
        python(
          `# belts stopped by mistake, knives missed
detectors = {"A": (40, 1), "B": (1, 40)}
belt_costs = 1
knife_costs = 1000  # try 1

for name, (belts, knives) in detectors.items():
    print(name, "makes", belts + knives, "mistakes")
    bill = belts * belt_costs + knives * knife_costs
    print(name, "costs", bill)`,
          'Make a missed knife cost `1`, like a belt. Which one wins?',
          'knife_costs = 1000 ~> knife_costs = 1',
          'A costs 41',
        ),
      ),
    ],
    [
      page(
        'More than two classes',
        `With ten kinds of animals, the table becomes ten by ten. The diagonal holds what went right, and everything else is a particular mix-up: *how often was a wolf called a husky?*

That’s often the quickest way to find out what to fix. If wolves and huskies are the only trouble, get more photos of those two and leave the giraffes alone.`,
        heat(
          'Wolf|Husky|Giraffe',
          'said Wolf|said Husky|said Giraffe',
          [
            [70, 29, 1],
            [24, 75, 1],
            [0, 0, 100],
          ],
          'Only one pair gets mixed up',
        ),
      ),
    ],
    ['', 'An error is any cell where the truth and the guess disagree. Compare the two signs.'],
    [
      'There are two ways to be right and two ways to be wrong, and each has its own name.',
      'In a confusion matrix, all the mistakes are off the diagonal.',
    ],
    'It rang, and it was right.|It rang, and it was wrong.|It said no, and it was wrong.|It said no, and it was right.',
  ),
  lesson(
    [
      page(
        'The world’s best earthquake detector',
        `Here’s a detector for you: *there will be no earthquake today.* In a quiet town, it’s right 9,990 days out of 10,000. That’s 99.9%, better than any scientist.

It’s also completely useless. It fails on exactly the ten days that you bought it for.`,
        bars('Quiet days|Earthquakes', [9990, 10], 'Out of 10,000 days'),
      ),
      page(
        'What accuracy measures',
        `[[Accuracy]] is the share of answers that are right. Every case counts the same. If nearly all cases are of one kind, the score is mostly about *that* kind.

It works well when the classes are about equally common and both mistakes hurt the same. That’s rarer than you’d think.`,
        dial(
          'Share of rare cases, in %',
          '50|10|*1|0.1',
          (n) =>
            `If {}% of the cases are positive, always saying no gives you **${100 - n}%** accuracy.`,
        ),
      ),
    ],
    [
      page(
        'Compare it with the lazy answer',
        `So a bare accuracy means nothing. You need to know what the laziest model would get. If 97% of your emails are fine, then 97% accuracy is what you get for *doing nothing*.

Report both, side by side. *The lazy answer gets 97.0%, and ours gets 98.6%.* Now it’s clear that you’ve removed about half of the mistakes.`,
        lengths(
          'Lazy answer:3|Your model:1.4',
          '% wrong',
          'Looking at mistakes makes the difference much easier to see.',
        ),
      ),
      page(
        'Give each class its own score',
        `One simple repair is to work out the accuracy *for each class* and average those. Now the rare class has the same say as the common one.

The earthquake detector gets 100% on quiet days and 0% on the others. Average: 50%. That’s the score of a coin, and it’s what this detector deserves.`,
        bars(
          'Plain accuracy|Average over classes',
          [99.9, 50],
          'Two ways to score the same detector',
          '%',
          100,
        ),
      ),
    ],
    [
      page(
        'Rare is the normal case',
        `Fraud, defects, diseases, break-ins: most things worth detecting are rare. So this isn’t a trick question from a textbook. It’s the situation you’ll usually be in.

You need two better questions. *When it rings, is it right? And did it find what was there?* They’re called precision and recall, and they come next.`,
        versus(
          'Precision asks: It rang; Was it right?',
          'Recall asks: Something was there; Did it ring?',
        ),
      ),
    ],
    ['', 'The classifier never says yes. Work out what that means for each of these numbers.'],
    [
      'With rare events, always saying no gives high accuracy and finds nothing.',
      'A model that never says yes has zero recall and also zero false alarms.',
    ],
  ),
  lesson(
    [
      page(
        'When it rings, is it right?',
        `Your friend calls at midnight and says it’s an emergency. The first time, you jump out of bed. After five calls about a missing charger, you put the phone on silent.

People stop listening to an alarm that’s often wrong. The share of alarms that turn out to be real is called [[precision]].`,
        formula('real alarms|÷|all alarms|=|precision'),
      ),
      page(
        'Work it out',
        `A filter marks 50 emails as spam. You look through them, and 45 really are. So the precision is 45 out of 50, which is 90%.

Notice what you didn’t need to know: how much spam is in the inbox that the filter *didn’t* catch. Precision never looks there.`,
        dial(
          'Real ones among 50 alarms',
          [0, 50, 45, 5],
          (n) =>
            `With {} real ones, precision is **${2 * n}%**. The other ${50 - n} wasted somebody’s time.`,
        ),
      ),
    ],
    [
      page(
        'How to cheat at precision',
        `If precision is all you care about, there's an easy way to get 100%. Raise the alarm only for the cases you're most sure about. They're right. Done.

Now look at what you've missed. Most of the real cases stay quiet on the left, and precision doesn't say a word about them. So when someone shows you a precision without a recall next to it, you should get suspicious.`,
        sim(
          'piles',
          { cut: 40 },
          'Reach a precision of 100%, and then look at the recall.',
          'precision>=100',
        ),
      ),
      page(
        'Rare things make it hard',
        `Here’s a surprise. Take a very good test, one that’s wrong about healthy people only 1% of the time. Use it for something that one person in a thousand has.

Among 100,000 people, you’ll find nearly all of the 100 sick ones. You’ll also alarm about 1,000 healthy ones. When the test says *yes*, it’s most likely wrong.`,
        dial(
          'Out of 100,000 people, truly sick',
          '100|*1000|10000',
          (n) =>
            `With {} sick people, an alarm is right about **${Math.round((100 * 0.95 * n) / (0.95 * n + 0.01 * (100000 - n)))}%** of the time. The test is the same in every case.`,
        ),
      ),
    ],
    [
      page(
        'When it matters most',
        `Go for precision when an alarm is expensive or unpleasant. Blocking a customer’s card. Deleting a file. Accusing somebody of cheating.

If you’re going to act on a yes, you want the yes to be right. If a yes only means *have a closer look*, you can afford to be wrong more often.`,
        tiles(
          'Blocking a card=The customer stands at the checkout without money.|Deleting a file=It may be gone for good.|Accusing somebody=An apology won’t undo it.',
        ),
      ),
    ],
    [
      'Precision answers one question: when the alarm rings, how often is it right? Work out how many true alarms 80% of ten would be.',
      'Perfect precision means no false alarm at all. Find the lowest cutoff where that’s the case and something still gets flagged.',
    ],
    [
      'Precision looks only at the alarms and asks how many of them were real.',
      'A stricter cutoff can raise precision and lose real cases at the same time.',
    ],
  ),
  lesson(
    [
      page(
        'Did you find them all?',
        `You hid twelve eggs in the garden. The children come back with nine. Nobody asks how many stones they picked up by mistake. The question is: *where are the other three?*

That’s [[recall]]. Of everything there was to find, how much did you find?`,
        formula('found|÷|all there was|=|recall'),
      ),
      page(
        'Someone has to know the total',
        `There’s a catch, and it’s a practical one. You hid the eggs, so you know it was twelve. With fraud or disease, nobody knows the total. The cases you missed don’t call to complain.

So you often have to go looking. Take a random sample of the cases your model waved through, and check them by hand.`,
        dial(
          'Eggs found, out of 12',
          [0, 12, 9],
          (n) =>
            `Finding {} of 12 is a recall of **${Math.round((100 * n) / 12)}%**. ${n === 12 ? 'Every last one.' : 'Still out there: ' + (12 - n) + '.'}`,
        ),
      ),
    ],
    [
      page(
        'How to cheat at recall',
        `This one is even easier to cheat. Say yes to *everything*. You'll find all the eggs if you carry the entire garden into the house.

Recall is at 100%, and the alarm rings for nearly everybody. The two numbers keep each other honest, so always look at both.`,
        sim(
          'piles',
          { cut: 60 },
          'Catch every single case. What does it do to precision?',
          'recall>=100',
        ),
      ),
      page(
        'When finding everything comes first',
        `Go for recall when missing something is terrible and checking is cheap. A first screening for a disease. A search for a missing child. A scan for security holes.

Often you combine two steps. A cheap first test with high recall lets nothing slip through, and a careful second one sorts out the false alarms.`,
        steps(
          '100,000 people|Quick test, high recall: 1,100 left|Careful test, high precision: 96 left',
        ),
      ),
    ],
    [
      page(
        'Precision and recall pull apart',
        `Lower the bar, and you’ll find more, along with more junk. Raise it, and the junk disappears along with some of what you wanted. You already know this from the smoke alarm.

So nobody can promise you *more of both* by moving a slider. That takes a better model, or better data.`,
        lines('Recall:100 99 96 88 74 52 24|Precision:12 24 41 60 76 89 97', 'Threshold', '%'),
      ),
    ],
    [
      '',
      'Look at the lowest score among the real positives. The cutoff can go that high and no higher.',
    ],
    [
      'Recall counts how many of the real cases were found, and only misses lower it.',
      'To keep every real case, the cutoff can’t go above the lowest-scoring one.',
    ],
    'This one was found.|Missed, so it lowers recall.|This one was found.|This one was found.|Missed, so it counts against you.|Another one that got away.|This one was found.|This one was found.|Missed, the fourth and last.|This one was found.',
  ),
  lesson(
    [
      page(
        'One number, please',
        `Your boss wants a single number. You have two, precision and recall. The ordinary average seems natural: 100% and 2% make 51%. Sounds acceptable.

It isn’t. That’s the model that raises one alarm and misses nearly everything. We need an average that can’t be fooled by one excellent half.`,
        versus('Plain average: 100% and 2%; Makes 51%', 'F1: 100% and 2%; Makes 4%'),
      ),
      page(
        'An average that sides with the weaker one',
        `The [[F1 score]] is made for that. It multiplies the two, doubles the result and divides by their sum. If either one is near zero, so is F1.

Think of a car trip. Drive the way there at 100 and the way back at 10, and your average speed isn’t 55. You’ve spent nearly all of the time crawling.`,
        dial(
          'Recall in %, with precision at 90%',
          [10, 100, 10, 10],
          (n) =>
            `With recall at {}%, the plain average is ${(90 + n) / 2}% and F1 is **${Math.round((2 * 90 * n) / (90 + n))}%**.`,
        ),
      ),
    ],
    [
      page(
        'What F1 doesn’t tell you',
        `An F1 of 0.6 could be a cautious model or a nervous one. Precision 0.9 with recall 0.45, or the other way around. For the people who use it, those are two entirely different products.

It also says nothing about the cases that were correctly left alone. That’s fine when they’re the boring majority.`,
        versus(
          'Cautious: Precision 90%; Recall 45%; F1 60%',
          'Nervous: Precision 45%; Recall 90%; F1 60%',
        ),
      ),
      page(
        'Is equal weight what you want?',
        `F1 treats precision and recall as equally important. So its best cutoff sits where neither of the two is weak. Look for it with the slider, and watch the smaller number hold it back each time.

That balance is a decision, and somebody made it for you. If a miss is much worse than a false alarm, there are versions that weigh recall more. Better still, use the actual costs if you know them.`,
        sim('piles', { cut: 75 }, 'Find a cutoff with an F1 of at least 83%.', 'f1>=83'),
      ),
    ],
    [],
    [
      'Put the two values into the formula. The result lies closer to the smaller one than the ordinary average would.',
      'Work out two times P times R, divided by P plus R, for each pair. Different pairs can meet at the same value.',
    ],
    [
      'F1 is pulled toward the smaller of precision and recall, so one can’t hide the other.',
      'The same F1 can come from very different mixes of precision and recall.',
    ],
  ),
  lesson(
    [
      page(
        'One curve for every threshold',
        `Each threshold gives you one pair of numbers. Slide it from strict to generous, and the dot walks along a curve. Now you can see everything the model can do in a single picture. This one is the [[ROC curve]]: how many real cases you catch, against how many harmless ones you disturb.

Pull the piles further apart, and the whole curve moves into the corner. That's a better model. Moving the cutoff only picks another spot on the same curve. The [[PR curve]] does the same with precision and recall.`,
        sim(
          'piles',
          { cut: 50, gap: 10, curve: true },
          'No cutoff is good here. Improve the model until you reach an F1 of 95%.',
          'f1>=95',
        ),
      ),
      page(
        'A single number for the whole curve',
        `The area under the ROC curve has a lovely meaning. Pick a random real case and a random harmless one. The area is the chance that the model gives the real one the higher score.

So 0.5 is a coin and 1.0 never mixes them up. It measures the *order* of the scores and nothing else.`,
        dial(
          'Area under the curve',
          '0.5|0.7|*0.9|1',
          (n) =>
            `An area of {} means that in **${100 * n} of 100** random pairs, the real case gets the higher score.${n === 0.5 ? ' You could toss a coin.' : n === 1 ? ' Never a mix-up. Go and look for a leak.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'When the ROC curve flatters you',
        `A 1% [[false-positive rate]] sounds excellent. But one percent *of what*? If there are 100 frauds among a million payments, 1% of the harmless ones is almost ten thousand alarms.

On the ROC curve that point hugs the left edge and looks great. On the PR curve it lies at the very bottom.`,
        lengths(
          'Real frauds caught:90|False alarms:9999',
          'alerts',
          'Same model, same threshold. Only one alert in 112 is real.',
        ),
      ),
      page(
        'Which one should you look at?',
        `If the thing you’re looking for is rare and people have to check each alert, look at the PR curve. It speaks about what lands on their desk.

The ROC curve is good for comparing models across datasets, since it doesn’t change with how rare the positives are. Which is exactly why it can’t warn you about that.`,
        tiles(
          'Fraud, 1 in 10,000=PR curve. False alarms are the whole problem.|Cat or dog, half and half=Either one. They’ll tell the same story.|Same test in two hospitals=ROC curve. It doesn’t depend on how many patients are sick.',
        ),
      ),
    ],
    [
      page(
        'Curves can cross',
        `Model A may be better when you’re strict and model B when you’re generous. The areas are equal, and they’re still not the same thing.

So look at the part of the curve where you’ll really be working. If your team can handle 40 alerts a day, only that corner matters. What happens at 4,000 alerts is somebody else’s problem.`,
        lines(
          'Model A:0 62 70 75 80 84 88 93 100|Model B:0 34 56 74 87 94 97 99 100',
          'Harmless cases disturbed',
          'Caught %',
        ),
      ),
    ],
    [
      'Read what is on the axes of each plot. One of them has the quality of the alerts right there.',
      'The false-positive rate is about the harmless cases. Which two boxes hold all the harmless cases together?',
    ],
    [
      'For rare events, precision shows false alarms that the false-positive rate makes look tiny.',
      'The false-positive rate divides false alarms by all the cases that are truly negative.',
    ],
  ),
  lesson(
    [
      page(
        'When 70% means 70%',
        `A good weather service has a boring superpower. On the days when it says 70% rain, it rains on about seven out of ten. Not eight, not five. You can plan a wedding with that.

A model whose percentages mean what they say is [[calibrated]].`,
        bars(
          'Said 10%|Said 40%|Said 70%|Said 90%',
          [11, 38, 71, 89],
          'How often it really rained',
          '%',
          100,
        ),
      ),
      page(
        'You can’t check a single forecast',
        `It said 70%, and it stayed dry. Was the forecast wrong? You can’t say. Three out of ten such days *should* be dry.

So you need many. Collect all the forecasts of about 70%, and count how often it came true. Do that for each level, and you’ll see where the model exaggerates.`,
        story(
          'Collect=1,000 forecasts with their outcomes.|Group=All those near 10%, all near 20%, and so on.|Count=In the 70% group, it rained on 52 of 100 days.|Conclude=This model is too sure of itself around 70%.',
        ),
      ),
    ],
    [
      page(
        'Sure of itself and wrong',
        `Many modern networks are overconfident. They say 99% and are right 90% of the time. The ranking is good and the numbers aren’t.

There’s a simple repair. On held-out data, learn one number to divide all the scores by before they become probabilities. The order stays the same, and the percentages calm down.`,
        bars(
          'Said before|Says now|Is right',
          [99, 91, 90],
          'The same answers, only more modest',
          '%',
          100,
        ),
      ),
      page(
        'Calibrated isn’t the same as good',
        `A model that says *30% rain* every single day, in a place where it rains 30% of the time, is perfectly calibrated. And it’s useless, because it never tells you anything about *today*.

You want both. Forecasts that differ from day to day, and percentages that hold up.`,
        python(
          `rain = [0, 0, 1, 0, 0, 0, 1, 0, 1, 0]
forecasts = {"A": [30] * 10,
             "B": [5, 5, 90, 5, 90, 5, 90, 5, 90, 5]}
model = "A"  # try "B"

# Take an umbrella from 30% up.
taken = [chance >= 30 for chance in forecasts[model]]
wasted = sum(t and not r for t, r in zip(taken, rain))
print("umbrellas carried for nothing:", wasted)`,
          'Use the other forecast: set `model` to `"B"`.',
          'model = "A" ~> model = "B"',
          'umbrellas carried for nothing: 1',
        ),
      ),
    ],
    [
      page(
        'Honest for whom?',
        `A model can be calibrated on average and off for a part of the people. It says 70% for everyone, and it’s 85% for one hospital and 55% for the other.

The average looks perfect. For anyone in the second hospital, every number is too high. Check the groups you care about one by one.`,
        bars(
          'Everyone|Hospital A|Hospital B',
          [70, 85, 55],
          'What happened when the model said 70%',
          '%',
          100,
        ),
      ),
    ],
    ['', 'Compare each estimate with 0.4. A miss by up to 0.05 is fine, in either direction.'],
    [
      'A model is well calibrated when its stated confidence matches how often it’s right.',
      'Calibration is about the distance between the forecast and the observed rate.',
    ],
    'Only 1 off from 70.|It’s 6 points off.|15 off, and too modest is a miss too.|30 off, the worst of the four.',
  ),
  lesson(
    [
      page(
        'Which number for which question',
        `You’ve collected quite a few numbers in this unit. None of them is *the* score. Each one answers a question, so start with the question and pick the number after that.

If somebody asks “How good is your model?”, a fair reply is “At what?”`,
        table(
          'Question,Look at/When it rings can I trust it?,precision/Are we finding them all?,recall/Can I take 80% literally?,calibration/Does it rank them well?,area under the ROC curve',
        ),
      ),
      page(
        'A good report fits on one page',
        `Say what was tested and on whom. Give the four counts. Compare with the lazy answer. Show the numbers for the groups that matter. Then say what you *didn’t* test.

That last line takes the most courage, and it’s what builds the most trust.`,
        story(
          'Data=2,000 cases from March, none of them seen in training.|Counts=81 found, 19 missed, 60 false alarms.|Compare=The old rule found 64, with 210 false alarms.|Groups=Recall is 83% in cities and 66% in rural areas.|Not tested=Night photos. We have only eleven of them.',
        ),
      ),
    ],
    [
      page(
        'How sure are you of the score?',
        `You measured 81% on 100 cases. With another 100, it might have been 75 or 88. The score itself has some wobble, and it gets smaller with more cases.

If two models are three points apart and the wobble is eight, you don’t know which one is better. Say that, and collect more data.`,
        dial(
          'Cases tested',
          '100|*1000|10000',
          (n) =>
            `With {} cases, a measured 81% means somewhere around **81 ± ${(196 * Math.sqrt((0.81 * 0.19) / n)).toFixed(1)}%**.`,
        ),
      ),
      page(
        'When a number becomes the goal',
        `Once people are rewarded for a number, they get very good at the number. A support team measured by *tickets closed* will close tickets. Whether the problems are solved is another matter.

Models are even more literal. They’ll find any shortcut that raises the score. So look at real examples from time to time, with your own eyes.`,
        python(
          `closed = {"May": 60, "June": 95}  # a bonus was added in June
reopened = {"May": 8, "June": 61}
count_reopened = False  # try True

for month in closed:
    print(month, "tickets closed:", closed[month])
    if count_reopened:
        # A ticket that comes back wasn't solved.
        print("really solved:", closed[month] - reopened[month])
chart(closed, "Tickets closed")`,
          'Look closer: set `count_reopened` to `True`.',
          'count_reopened = False ~> count_reopened = True',
          'really solved: 34',
        ),
      ),
    ],
    [],
    [
      'Turn both kinds of mistakes into one currency, with a miss worth ten false alarms. Then compare the totals.',
      'No false alarms allowed this time. Move the cutoff to just above the highest harmless case.',
    ],
    [
      'With prices on the mistakes, the model with the most errors can still be the best one.',
      'A new policy calls for a new threshold, even though the model stays the same.',
    ],
  ),
]
