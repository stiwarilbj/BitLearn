import { python } from '../../run/model.ts'
import { bars, fmt, probs } from '../../llm/model.ts'
import {
  balance,
  branch,
  code,
  compare,
  dial,
  lengths,
  lesson,
  lines,
  loop,
  page,
  ruler,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  venn,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const practice = [
  lesson(
    [
      page(
        'Moving to another country',
        `You learned to drive in a small sunny town. Then you move to a place with snow, trams and roundabouts. You’re the same driver. The roads aren’t.

A model that goes into the world has the same experience. Its training data was a snapshot of one place and time, and the cases it gets now look different. That’s [[input drift]].`,
        compare(
          'What it trained on=Sunny streets, wide lanes, no snow.',
          'What it gets now=Dark at 3 p.m., snow on the signs, trams.',
          waffle('Sunny:92|Dark or snowy:8'),
          waffle('Sunny:31|Dark or snowy:69'),
        ),
      ),
      page(
        'Different doesn’t mean worse',
        `Drift alone tells you only that things have changed. If the model handles snow well, a month full of snow does no harm. If it never learned about snow, the same month is a disaster.

So there are two questions. *Has the mix changed?* and *how good is it on what’s now more common?*`,
        dial(
          'Share of snowy photos, in %',
          [0, 100, 10, 10],
          (n) =>
            `The model is right 95% of the time in the sun and 60% in snow. With {}% snow, that makes **${fmt(95 - 0.35 * n)}%** overall. The model is the same in every case.`,
        ),
      ),
    ],
    [
      page(
        'How to notice it',
        `You don’t need labels to see that the inputs have changed. Compare last week’s values with those from training, one column at a time. Is the average brightness lower? Are there words you’ve never seen?

It’s cheap, and you can do it every hour. It’s an early warning, though, and no proof that something is wrong.`,
        lines(
          'Brightness in training:4 14 30 28 16 6 2|Brightness this week:26 34 22 10 5 2 1',
          'Dark to bright',
          '% of photos',
        ),
      ),
      page(
        'Bring the new world into training',
        `Collect examples from the new situation, label them, and train again with those included. That’s the straightforward answer, and usually the right one.

Until then, be honest about where the model works. *Not tested in snow* is a perfectly good sentence, and it’s better than finding out at an intersection.`,
        python(
          `snow_photos = 0  # labeled and added to training, try 400

# A simple stand-in: the more examples, the smaller the error.
error = 40 / (1 + snow_photos / 60)

print("error in snow:", round(error), "%")
curve = [40 / (1 + n / 60) for n in range(0, 401, 20)]
chart(curve, "Error in snow, from 0 to 400 new photos")`,
          'Label a few snow photos: set `snow_photos` to `400`.',
          'snow_photos = 0 ~> snow_photos = 400',
          'error in snow: 5',
        ),
      ),
    ],
    [
      page(
        'Change is certain',
        `Your data starts aging the day you collect it. New products, new slang, new cameras, new habits. The model keeps answering as if nothing had happened.

So a model isn’t a building that you finish and leave standing. It’s more like a garden. If you can’t say who will look after it next year, think twice before planting it.`,
        lines('Right answers:9 8.8 8.4 7.9 7.2 6.4 5.5', 'Months after launch', 'Score'),
      ),
    ],
    [
      '',
      'A changed mix of inputs isn’t a problem by itself. Pick what would show whether the predictions got worse.',
    ],
    [
      'The inputs can change while both the model and the meaning of the labels stay the same.',
      'To know whether a shift hurts, you have to measure errors, best split by condition.',
    ],
    'There’s far more snow in Norway.|Winters are dark up there.|A car is a car everywhere.|Nobody touched the model.',
  ),
  lesson(
    [
      page(
        'The word stayed, the meaning moved',
        `In 2019, a person buying ten packs of toilet paper was probably running a hotel. In March 2020 it was your neighbor. The same purchase, and suddenly it meant something else.

That’s [[concept drift]]. The inputs look like before. The *right answer* for them has changed.`,
        compare(
          '2019=Ten packs of toilet paper: probably a hotel.',
          'March 2020=Ten packs of toilet paper: probably anyone.',
          probs('Hotel|Household', [0.9, 0.1], 'Who is buying?'),
          probs('Hotel|Household', [0.08, 0.92], 'Who is buying?'),
        ),
      ),
      page(
        'Two kinds of change',
        `With input drift, you get *other questions*, and the old answers are still right. With concept drift, you get the same questions, and the old answers have become wrong.

It matters because the first can be spotted by looking at the inputs. The second can’t.`,
        versus(
          'Input drift: New kinds of cases; Old answers still hold',
          'Concept drift: The same cases; Old answers are wrong',
        ),
      ),
    ],
    [
      page(
        'Why it’s hard to see',
        `All the charts of your inputs look normal. The same words, the same amounts, the same countries. The model is as confident as ever. And it’s wrong more often each week.

Only outcomes give it away. So you need a steady trickle of fresh labels, even a small one. Have someone check a hundred random cases every week.`,
        story(
          'January=Inputs normal, 94% right.|March=Inputs normal, 91% right.|May=Inputs still normal, 84% right.|June=A customer complains, and only then does somebody look.',
        ),
      ),
      page(
        'Some of it is done on purpose',
        `Spammers read their own rejections. As soon as the filter learns that *lottery* is bad, they write *l0ttery*. You’re not up against the weather here. You’re up against people who adapt.

In such a field, a model has a shelf life of weeks. Plan for training it again from the start, and make that boring and automatic.`,
        dial(
          'Months since training',
          [0, 12, 3],
          (n) =>
            `After {} ${n === 1 ? 'month' : 'months'}, this filter catches **${Math.round(96 * 0.94 ** n)}%** of the spam, if it loses 6% of its strength each month.`,
        ),
      ),
    ],
    [
      page(
        'Old data can hold you back',
        `When the meaning has changed, more history makes things worse. A thousand old examples say *hotel*, and fifty new ones say *household*. The model believes the thousand.

You can give recent examples more weight or simply leave out the old ones. How far back should you go? Try a few windows, and let a backtest decide.`,
        balance('1,000 old examples', '50 new ones', -1),
      ),
    ],
    [
      '',
      'Think about which of these compares a prediction with what really happened. That’s when you need the outcome.',
    ],
    [
      'With concept drift, the same input now deserves a different answer.',
      'You can’t see concept drift without fresh outcomes to compare with.',
    ],
    'The mix has changed. The meaning hasn’t.|The same word now means something else.|The world is fine. Your data isn’t.',
  ),
  lesson(
    [
      page(
        'The river is one meter deep on average',
        `And yet somebody drowned in it. An average tells you nothing about the deep part, and the deep part is what you need to know before you wade in.

A model’s overall accuracy is such an average. It can be excellent while the model fails completely for some of the people who depend on it.`,
        bars(
          'Overall|English|Spanish|Finnish',
          [94, 97, 93, 58],
          'Accuracy of a voice assistant',
          '%',
          100,
        ),
      ),
      page(
        'Large groups drown out small ones',
        `In the overall score, everybody counts once. That sounds fair. It means that a group with 2% of the people can only move the score by two points, *even if everything goes wrong for them*.

So you have to look at each [[subgroup]] separately. The overall number won’t tell you to.`,
        dial(
          'Accuracy for the small group, in %',
          [0, 100, 60, 20],
          (n) =>
            `The large group has 98% of the people and 95% accuracy. If the small group gets {}%, the overall score is **${fmt(0.98 * 95 + 0.02 * n)}%**.`,
        ),
      ),
    ],
    [
      page(
        'Which groups should you check?',
        `Age, region, language, device, time of day. Anything that could make the model’s job harder or that would be unfair if it did. And combinations: *old phone* and *poor light* may each be fine and terrible together.

You can’t check everything. Start with the groups for whom a mistake would hurt most.`,
        venn('Old phone', 'fails here', 'Poor light', 'b'),
      ),
      page(
        'Is it real or just bad luck?',
        `A group with 12 people and 50% accuracy means that six answers were wrong. It could be chance. With 1,200 people and 50%, it certainly isn’t.

Give each number a range. If the range is too wide to say anything, the answer is to get more data for that group. It isn’t to ignore them.`,
        dial(
          'People in the group',
          '12|*120|1200',
          (n) =>
            `Half of {} people got a wrong answer. The true rate could be anywhere within **±${Math.round(196 * Math.sqrt(0.25 / n))}** points.`,
        ),
      ),
    ],
    [
      page(
        'Why it goes wrong for some',
        `Usually the reason is dull. There were few examples of that group in training. Or the labels were worse, since the people who made them didn’t speak the language. Or the most useful column means something different for them.

Each of these has its own repair. “Collect more data from them” is the most common one, and it works remarkably often.`,
        tiles(
          'Few examples=Collect more, or give the ones you have more weight.|Bad labels=Have them checked by someone who knows the group.|A column that means something else=Add what’s missing, or build a separate model.',
        ),
      ),
    ],
    [
      'An average over everyone can hide a group for whom the model works badly. Count the right answers in each group, and then add them up.',
      'One group has far fewer people, so its numbers wobble more. Pick the steps that help you find out what’s going on.',
    ],
    [
      'An overall average is dominated by the largest group and can hide a failing one.',
      'A poor result in a small group calls for a closer look, not for leaving it out.',
    ],
  ),
  lesson(
    [
      page(
        'The recipe got lost in translation',
        `A baker writes *200* on the recipe and means grams. A colleague abroad reads 200 milliliters. The recipe is fine and the colleague is careful, and the bread comes out as a brick.

Models are full of such recipes: how to read a date, how to fill a gap, how to split text. If the live system does one of them differently, that’s [[training-serving skew]].`,
        versus(
          'In training: “03/04” is March 4; Day 63 of the year',
          'In the live system: “03/04” is April 3; Day 93 of the year',
        ),
      ),
      page(
        'How it creeps in',
        `Someone builds the model in a notebook, in Python. Someone else rebuilds the preparation for the website, in another language. They round differently. One of them treats an empty field as 0, the other as the average.

Nobody made a mistake, exactly. There are just two versions of the truth.`,
        table(
          'Raw input,In training,In the live system/ Oslo ,oslo,Oslo /(empty),41.5,0/1.234 €,1.23,1234',
        ),
      ),
    ],
    [
      page(
        'The silent failure',
        `Nothing crashes. No error, no red light. The model receives a number, and it returns a number. The answers are simply worse than they should be, and everybody blames the model.

A typical story: 92% in the lab, 79% live. Three weeks of retraining. Then someone compares the two inputs side by side.`,
        walk(
          'Lab=92%. Everyone is happy.|Live=79%. Everyone is confused.|Three weeks later=Four new models, all of them 79%.|One afternoon=Someone prints what the model really receives. The dates are in another time zone.',
        ),
      ),
      page(
        'How to prevent it',
        `Use *the same code* on both sides, as one package that you train and ship together. If that’s impossible, send a few hundred known inputs through both and compare the results, digit by digit.

Do this before every release. It takes a few minutes, and it catches what no amount of clever modeling will.`,
        code(
          'for row in known_inputs:\n    a = prepare_for_training(row)\n    b = prepare_live(row)\n    assert a == b, row',
          [3],
          'The dullest test you’ll write, and one of the most useful.',
        ),
      ),
    ],
    [],
    [
      'One side says 200 and the other says 2, for the very same two meters. Think about which part of the pipeline produced those numbers.',
      'You want both sides to do the same thing, and to be able to prove it. One of the options would ruin your test.',
    ],
    [
      'If training and real use prepare data differently, a good model gives bad answers.',
      'Shared code and replayed inputs catch a mismatch before your users do.',
    ],
  ),
  lesson(
    [
      page(
        '“I’m not sure, let me ask”',
        `The best doctors say it often. They treat the clear cases and send the odd ones to a specialist. Nobody thinks less of them for it.

A model can do the same. If its confidence is too low, it doesn’t answer and hands the case to a person. That’s called [[abstaining|abstain]], and it’s one of the simplest ways to make a system safer.`,
        branch('Confident enough?{yes~Answer;no~Ask a person}'),
      ),
      page(
        'What it buys you',
        `The mistakes aren’t spread evenly. Most of them are among the cases where the model hesitated. Take those out, and what’s left is a lot more reliable.

You pay with work. Every case it passes on takes somebody a few minutes.`,
        dial('Answer only above', '0.5|0.8|*0.9|0.99', (n) => {
          const [c, a] = { 0.5: [100, 91], 0.8: [86, 96], 0.9: [71, 98.5], 0.99: [38, 99.7] }[n] ?? [
            0, 0,
          ]
          return `Above a confidence of {}, the model handles **${c}%** of the cases itself and is right about **${a}%** of those.`
        }),
      ),
    ],
    [
      page(
        'Coverage and quality',
        `The share of cases that a model answers by itself is its [[coverage]]. Draw it against how often it’s wrong, and you get a curve that helps you decide.

Read it from the side of the people. If your team can look at 200 cases a day, that fixes the coverage, and the curve tells you what quality you’ll get.`,
        lines('Mistakes:0.3 0.6 1.2 2 3.2 5 9', 'Coverage', '%'),
      ),
      page(
        'It only works if confidence means something',
        `All of this rests on the model being unsure when it’s wrong. If it’s *confidently* wrong, those cases go straight through.

That happens most with things it has never seen. A model trained on cats and dogs can be 98% sure that a toaster is a dog. So also check whether a case looks like anything from training.`,
        python(
          `import math
# points for cat and dog
points = {"clear dog": (1, 6), "blurry dog": (2, 2.5),
          "toaster": (0.5, 4.5)}
photo = "blurry dog"  # try "toaster"

cat, dog = points[photo]
sure = math.exp(dog) / (math.exp(cat) + math.exp(dog))
print(photo, "-> dog,", round(100 * sure), "% sure")
print("answered" if sure > 0.9 else "passed on to a person")`,
          'Show it something odd: set `photo` to `"toaster"`.',
          'photo = "blurry dog" ~> photo = "toaster"',
          'answered',
        ),
      ),
    ],
    [
      page(
        'Don’t forget the person',
        `“A human checks the difficult ones” sounds good on a slide. Think about what it’s like, though. Eight hours of only hard cases, with no easy ones in between, and a clock running.

People get tired, or they start to agree with whatever the model suggests. Give them the reasons along with the case, mix in some easy ones, and measure how well *they* do as well.`,
        talk(
          'Model: 62% fraud. Please check|Person: Why 62%?|Model: New device, and 3 times the usual amount|Person: She’s on vacation. Approved',
        ),
      ),
    ],
    [
      'The rule says *below* 0.8. Compare each confidence with it, and take care with the one at the border.',
      'The bar is higher now. Keep the cases that the model may still answer by itself.',
    ],
    [
      'A model that passes on its uncertain cases makes fewer mistakes on the rest.',
      'A higher bar means fewer automatic answers and more work for people.',
    ],
  ),
  lesson(
    [
      page(
        'Planting trees',
        `You plant an apple tree and want to know whether it was a good choice. Come back tomorrow, and you’ll learn nothing. The answer takes five years.

Many predictions are like that. Will this loan be repaid? Will this patient be back within a month? The model speaks today, and the truth takes its time.`,
        lengths(
          'Ad click:0.01|Delivery delay:3|Loan default:365',
          'days',
          'How long you wait until you know whether the model was right.',
        ),
      ),
      page(
        'No news isn’t good news',
        `Here’s the trap. You look at last week’s loans, and *none* of them has failed. Wonderful! Except that they’ve had seven days to fail, and it usually takes months.

If you count open cases as successes, the newest model always looks best. It has simply had the least time to be proven wrong.`,
        dial(
          'Days since the loans were given',
          '7|90|*365',
          (n) =>
            `After {} days, **${{ 7: 0, 90: 1.1, 365: 4.8 }[n]}%** have failed. In the end it’ll be 5%.`,
        ),
      ),
    ],
    [
      page(
        'Compare groups of the same age',
        `The fix is to grade by [[cohort]]: all the predictions made in the same week, and only once *all* their answers are in. January against January, never January against yesterday.

It means that your freshest honest score is always a bit old. That’s uncomfortable, and there’s no way around it.`,
        strip('Jan|Feb|Mar|Apr|May|Jun', [4, 5], 'done|done|done|done|open|open'),
        python(
          `# loans that failed: known so far, and in the end (percent)
old_model = {"so far": 14, "in the end": 14}
new_model = {"so far": 3, "in the end": 12}  # started last week
wait_for_all = False  # try True

when = "in the end" if wait_for_all else "so far"
print("old model:", old_model[when], "% failed")
print("new model:", new_model[when], "% failed")`,
          'Wait for all answers: set `wait_for_all` to `True`.',
          'wait_for_all = False ~> wait_for_all = True',
          'new model: 12',
        ),
      ),
      page(
        'What you can watch in the meantime',
        `You aren’t blind while you wait. You can see whether the system answers at all, and how fast. You can compare today’s inputs with those from training. And you can watch the predictions themselves.

If the model usually flags 2% of the cases and today it’s 14%, something has happened. You don’t need any labels to know that.`,
        tiles(
          'Now=Is it running? Is it fast? Do the inputs look normal?|Within a day=Does it flag about as many cases as usual?|In a month=Was it right? Only now can you know.',
        ),
      ),
    ],
    [
      page(
        'Find an earlier sign',
        `Sometimes there’s a clue that arrives sooner. A missed first payment doesn’t mean that a loan has failed, but it tells you a lot after thirty days.

Such a stand-in lets you react faster. Just check now and then that it still goes along with the real outcome. Stand-ins have a way of drifting off.`,
        ruler('30:Missed payment|365:Real answer', 'days'),
      ),
    ],
    [
      '',
      'Think about what you know a second after the prediction, and what you’ll only know weeks later.',
    ],
    [
      'A prediction can only be graded once its outcome is known.',
      'Some signals are there at once, and quality has to wait for the labels.',
    ],
    'Its answer arrived on day 35.|Its answer arrived on day 50.|Day 60. Just in time.|One day short.|Its labels are due on day 75.|Fresh, and nothing is known yet.',
  ),
  lesson(
    [
      page(
        'Good enough at everything',
        `You need a car for a family of five with a big dog, and your garage is short. The fastest car on the market doesn’t help you. The one you want is *okay* at everything and too bad at nothing.

Models are chosen the same way. Accuracy, speed, memory, cost, fairness: each has a limit. First throw out what breaks a limit. Then compare what’s left.`,
        steps('List the limits|Drop what breaks one|Compare the rest'),
      ),
      page(
        'The average hides the slow ones',
        `A limit of 50 ms sounds clear. For whom? If the *average* is 40 ms, some requests may still take half a second, and those are the ones people remember.

So state it like this: *95 of 100 requests finish within 50 ms.* Then nobody can hide behind an average.`,
        bars('Average|Slowest 5%', [40, 480], 'Response time in ms. The average looks fine.'),
      ),
    ],
    [
      page(
        'Start with a trickle',
        `Don’t switch everyone over at once. Send 1% of the traffic to the new model and compare. Then 10%, then half. If something goes wrong at 1%, only a few people have noticed.

This is called a [[canary release]], after the birds that miners used to take underground.`,
        dial(
          'Share on the new model, in %',
          '1|10|*50|100',
          (n) =>
            `If the new model fails, {}% of 200,000 users means that **${(2000 * n).toLocaleString('en-US')}** people have a bad day.`,
        ),
      ),
      page(
        'Or let it run in the shadows',
        `You can be even more careful. The new model gets every request and writes down what it *would* have said. Users only ever see the old answers.

After a week, you compare. You learn how fast it is under real load and where the two disagree, and nobody was at risk.`,
        story(
          'Shadow=The new model answers in secret, and you compare.|1%=A few real users. Watch the errors and the speed.|50%=Half and half. Now a fair comparison is possible.|100%=Everyone. The old version stays on standby for a while.',
        ),
      ),
    ],
    [
      page(
        'Always keep the way back',
        `Before you launch, practice going back. A [[rollback]] should be one command that anyone on the team can run at three in the morning.

If going back needs a meeting, you’ll wait too long before you do it. And decide *in advance* what would make you go back, because in the heat of the moment everyone hopes that it’ll get better by itself.`,
        story(
          'Launch=Version 8 goes live.|Watch=Complaints go over the limit you set.|Go back=One command, and version 7 is live again.|Find out=Now there’s time to look for the reason.',
        ),
      ),
    ],
    [
      'Shipping a model means meeting every requirement at once, not winning on one. Check both numbers of each candidate against the two limits.',
      'A new model is a guess about the future. Pick what lets you notice trouble and get back quickly.',
    ],
    [
      'A model is ready when it meets all the requirements, not when it wins at one of them.',
      'A careful launch keeps the old version ready and watches the new one closely.',
    ],
    'Accurate enough, but 30 ms too slow.|It meets both limits.|Fast, and one point short.|Exactly on both limits, and that counts.',
  ),
  lesson(
    [
      page(
        'Everything in one story',
        `You’ve come a long way. Data becomes features and labels. Some rows are locked away. A model walks downhill until its loss is low. You stop before it memorizes, pick a threshold by its costs, and test it once.

Then it goes out into the world, and the work changes. Now it’s about noticing.`,
        loop('Ask|Gather|Train|Test|Launch|Watch'),
      ),
      page(
        'Limits first, then preferences',
        `Most decisions mix two kinds of wishes. *It must find 90%* is a limit. *Fewer false alarms would be nice* is a preference. If you stir them together into a single score, a model can buy its way out of a limit.

Keep them apart. Cross out what fails, and compare the rest. It’s easier to explain, too.`,
        compare(
          'One mixed score=Rule C wins with a score of 93, although it breaks the limit.',
          'Limits first=C is out. Of the two that are left, B raises fewer alarms.',
          bars('A|B|C', [78, 88, 93], 'Mixed score'),
          bars('A|B|C', [71, 19, 0], 'False alarms among the rules that pass. C didn’t.'),
        ),
      ),
    ],
    [
      page(
        'A month later',
        `Something always changes. When it does, resist the first impulse, which is to train everything again. You might be teaching the new model the same mistake.

Look first. Are the inputs different? Did the meaning change? Is the pipeline broken? You now know how to tell these three apart.`,
        tiles(
          'The inputs look different=Input drift. Check how well the model does on the new kind.|The inputs look normal, the errors rise=Concept drift. Get fresh labels.|The values make no sense=The pipeline. Compare training with live.',
        ),
      ),
      page(
        'What the numbers can’t decide',
        `How many false alarms are worth one more case found? Who has to live with the mistakes? Should this be done by a model at all? There’s no curve with the answer on it.

Those questions belong to people. Your part is to lay out the trade so clearly that they can decide it with open eyes.`,
        balance('More cases found', 'More false alarms', 0),
        python(
          `results = {"group A": (940, 1000), "group B": (186, 200),
           "group C": (71, 100)}  # right, people
show = "average"  # try "each group"

if show == "average":
    right = sum(r for r, people in results.values())
    everyone = sum(people for r, people in results.values())
    print("accuracy:", round(100 * right / everyone), "%")
else:
    for name, (right, people) in results.items():
        print(name, round(100 * right / people), "%")`,
          'Answer honestly: set `show` to `"each group"`.',
          'show = "average" ~> show = "each group"',
          'group C 71',
        ),
      ),
    ],
    [
      page(
        'Where to go from here',
        `Take some data you care about. Your own runs, your electricity bills, the birds at the window. Ask one question, split the rows, try the lazy answer, and then a small tree.

You’ll run into nearly everything from this course in a single afternoon, and you’ll remember it better than anything you’ve read here. That’s what machine learning would say, too: you learn from examples.`,
        steps(
          'Pick a question|Split the rows|Try the lazy answer|Try a small tree|Look at the mistakes',
        ),
      ),
    ],
    [
      'Recall is a hard limit, so apply it first. Only the rules that pass it get compared on false alarms.',
      'It’s a month later, and most of the labels are still on their way. Choose the steps that give you honest information now.',
    ],
    [
      'Filter by what you can’t give up, and then pick the best of what’s left.',
      'When things change, compare inputs, grade only what’s complete, and look at the groups.',
    ],
  ),
]
