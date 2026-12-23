import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  chips,
  choose,
  code,
  compare,
  dial,
  fit,
  formula,
  guess,
  labels,
  lesson,
  lines,
  machine,
  page,
  ruler,
  story,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const leakage = [
  lesson(
    [
      page(
        'Practice questions and the exam',
        `A teacher hands out twenty practice questions. On exam day, the exam contains the same twenty. Everybody gets full marks, and nobody has any idea who understood the material.

Testing a model on its own training rows is the same mistake. A program that simply memorizes every row would get a perfect score and be useless on Monday.`,
        versus(
          'Memorizing: 100% on old rows; Lost on new ones',
          'Learning: 90% on old rows; 88% on new ones',
        ),
      ),
      page(
        'Put some rows in an envelope',
        `The fix is simple. Before you begin, take some rows out and seal them away. This is the [[holdout]]. Train on the rest, and open the envelope once you’re finished.

The score on those rows is the honest one. The skill you’re measuring, doing well on something new, is what people mean when they say that a model [[generalizes|generalize]].`,
        dial(
          'Rows kept aside, in %',
          [10, 50, 20, 10],
          (n) =>
            `Of 1,000 rows, {}% makes **${n * 10}** for the test and leaves **${1000 - n * 10}** to learn from. ${n < 20 ? 'Your score will be a bit shaky.' : n > 30 ? 'The model may start to miss them.' : 'A common choice.'}`,
        ),
      ),
    ],
    [
      page(
        'Draw them at random',
        `Which rows go in the envelope? Not the last 200 in the file. Files are often sorted, by date or by name or by price. Take the last fifth of a price list, and you’ll test on nothing but villas.

Shuffle first, then cut. There are a few cases where shuffling is wrong, and you’ll meet them soon.`,
        compare(
          'The last rows=Train on cheap homes, test on villas. The score says more about the sorting than about the model.',
          'Shuffled=Both parts contain a bit of everything.',
          strip('low|low|mid|mid|high|high', [4, 5], 'train|train|train|train|test|test'),
          strip('mid|low|high|low|mid|high', [4, 5], 'train|train|train|train|test|test'),
        ),
      ),
      page(
        'How the envelope gets opened by accident',
        `Most people don’t cheat on purpose. They look at the test score, frown, change a setting and look again. After thirty rounds the setting that happened to suit those rows has won.

Nothing was memorized, and still the test is used up. It has become one more thing the model was fitted to, with you as the messenger.`,
        story(
          'First look=71%. Hmm. Let’s try a deeper tree.|Fifth look=74%. Better! Keep that.|Thirtieth look=79%. Time to celebrate.|Next month=On fresh data it scores 72%. The rest was luck, collected one look at a time.',
        ),
      ),
    ],
    [],
    [
      '',
      'The final test is a one-time event. Ask which of these jobs would change the model, because those have to be finished first.',
    ],
    [
      'Only cases the model has never seen can tell you how it will do on new ones.',
      'The test comes last, after every decision that could change the model.',
    ],
    'These are the rows it has memorized.|These rows are new to it, like the ones it will meet later.|Half useful, half flattering, and no longer about anything.',
  ),
  lesson(
    [
      page(
        'You need a rehearsal',
        `If you may open the final envelope only once, how do you choose between ten versions of your model? You need something in between, a dress rehearsal.

So the data is cut into three. The model learns from the first part. You compare versions on the second, the [[validation set]]. The third, the [[test set]], stays shut until the end.`,
        strip('train|train|train|train|train|train|check|check|test|test', [8, 9]),
      ),
      page(
        'Settings you have to pick',
        `Some numbers are found by the program, and some have to be set by you before it starts. How deep may the tree grow? How long should it train? Training can’t answer these, because on the training rows *deeper* and *longer* always look better.

That’s what the validation set is for. Try a few values, and keep the one that does best on rows the model didn’t learn from.`,
        story(
          'Depth 2=Training error 21%, validation error 22%.|Depth 6=Training error 9%, validation error 13%.|Depth 20=Training error 0%, validation error 24%.|Choose=Depth 6 wins. By training error alone, you’d have picked depth 20.',
        ),
      ),
    ],
    [
      page(
        'Why the curve turns',
        `A tree that may ask one question is too crude. Let it ask a few more and it picks up the real pattern, so both errors drop. At some point the pattern is used up, and there’s still room for more questions.

From then on it asks about accidents. *Is the customer number 4,117?* That helps with the training row it came from, and with nothing else.`,
        fit('capacity:6'),
        python(
          `rows = [(1, "stay"), (2, "stay"), (3, "leave"), (4, "stay"),
        (5, "leave"), (6, "leave")]  # customer, what they did
questions = 0  # try 6

def guess(customer):
    if customer <= questions:  # a private rule for this one
        return dict(rows)[customer]
    return "stay" if customer < 3.5 else "leave"

known = sum(guess(c) == real for c, real in rows)
print("right on training rows:", known, "of", len(rows))
print("what it says about customer 7:", guess(7))`,
          'Give it `6` questions. Which of the two numbers improves?',
          'questions = 0 ~> questions = 6',
          '6 of 6',
        ),
      ),
      page(
        'How big should each part be?',
        `There’s no magic split. With a million rows, 1% is plenty for validation, since ten thousand rows give a very steady number. With 300 rows, any part you take away hurts.

What counts is whether the validation score is steady enough to tell your versions apart. If two of them differ by half a point and the score wobbles by three, you haven’t chosen anything. You’ve flipped a coin.`,
        dial(
          'Rows in the validation set',
          '50|*500|5000|50000',
          (n) =>
            `With {} rows, an accuracy of 90% wobbles by about **±${(196 * Math.sqrt(0.09 / n)).toFixed(1)}** points.`,
        ),
      ),
    ],
    [
      page(
        'The validation score is a bit too kind',
        `Suppose you compare twenty versions and keep the best. Its validation score is partly skill and partly the luck of being the best of twenty.

So expect the final test to come in slightly lower. That’s normal, and it isn’t a sign that something broke. It’s also the reason why you want that third part at all.`,
        bars('Validation|Test', [87.4, 85.9], 'The winner of twenty versions. Example values.', '%'),
      ),
    ],
    [
      '',
      'You may look at some of the data as often as you like, and at one part only once. Which parts help you choose?',
    ],
    [
      'Validation error falls while a model learns the pattern and rises once it starts learning the noise.',
      'Choices are made with training and validation data. The test only confirms them.',
    ],
  ),
  lesson(
    [
      page(
        'Too good to be true',
        `A hospital builds a model that predicts pneumonia from a patient’s record, and it’s right 99% of the time. Everyone is thrilled, until somebody looks at which column it uses: *antibiotic given*.

The doctors had already found the pneumonia. The model just read their prescription. This is called [[leakage]], and it’s one of the most common reasons why a brilliant model turns out to be worthless.`,
        machine('Record|Antibiotic given', 'Model', 'Pneumonia!'),
      ),
      page(
        'Ask when, not what',
        `There is one question that catches most leaks. For every column, ask: *at the moment I need the prediction, is this already written down?*

The data won’t tell you. In the table, a value entered three weeks later sits right next to one from the first day. You have to find out how each column gets filled, and that usually means talking to someone.`,
        story(
          'Checkout=Price, category, country, day. All of it is known.|Two days later=The parcel arrives, and a delivery time appears.|Two weeks later=The customer sends it back. *Reason* and *refund date* get filled in.|A year later=You download the table. Everything is there, side by side, as if it had always been.',
        ),
      ),
    ],
    [
      page(
        'Leaks that wear a disguise',
        `The obvious leaks have names like *refund date*. The sneaky ones look harmless. A customer number, for example, can leak if refunds were moved to a separate system with its own numbering.

Or take photos of skin spots, where the serious ones had a ruler next to them. A model learned that rulers are dangerous.`,
        tiles(
          'Row number in the file=Someone sorted the file by outcome. The first half is all *yes*.|Number of support calls=Counted until today, including the calls about the refund.|Hospital department=The patient was moved to the lung ward because of the diagnosis.',
        ),
      ),
      page(
        'How to notice one',
        `Your best alarm is your own surprise. If a first attempt scores 99% on something that experts find hard, don’t celebrate. Look at which column the model leans on, take it away, and see what happens.

If the score crashes, you’ve either found the most valuable column in the company or a leak. It’s nearly always a leak.`,
        bars('With the column|Without it', [99, 71], 'Share of correct answers', '%', 100),
      ),
    ],
    [
      page(
        'The honest version is worth more',
        `It hurts to throw out a column that makes your score look great. But the leaky model would fail on its first day, in front of everybody, because at that point the column is still empty.

A model that’s right 71% of the time with information you really have is worth more than one that’s right 99% of the time with information from the future.`,
        compare(
          'With the leak=**99%** on paper. On the first day, the column is empty.',
          'Without it=**71%** on paper, and 71% on the first day as well.',
        ),
      ),
    ],
    ['', 'You’re standing in today and predicting tomorrow. Take only what is already on the table.'],
    [
      'A column that is filled in after the outcome gives the outcome away.',
      'A safe feature is one that is known at the moment you make the forecast.',
    ],
    'Known at the checkout.|Also known at the checkout.|There is only a date if a refund has already happened.|The calendar never leaks.|A reason exists only after a return.|Known from the delivery address.',
  ),
  lesson(
    [
      page(
        'Nearly the same row, twice',
        `You take ten photos of each friend in one afternoon. Same light, same sweater, same smile. Then you shuffle all the photos, train on most of them and test on the rest.

Every test photo has nine near twins in the training set. The model only has to remember the sweater.`,
        chips('Ana 1|Ana 2|Ana 3|Ben 1|Ben 2|Ben 3'),
      ),
      page(
        'Rows can be related',
        `We tend to treat every row as a fresh, separate fact. Often it isn’t. Several visits by the same patient, several readings from the same machine, several reviews by the same customer: they share something.

That shared thing is a *group*. If you want your model to work for new members, you have to test it on new members.`,
        labels(
          'nest',
          'Hospital=Patients in one hospital share its equipment and its habits.|Patient=All visits of one person share that person’s body.|Visit=Several measurements from one morning share the same mood and the same breakfast.',
        ),
      ),
    ],
    [
      page(
        'Split the names, not the rows',
        `The fix takes one extra step. First divide the *people* into two lists. Then send every row to the side where its person is.

The score usually drops when you do this, sometimes by a lot. That isn’t damage. It’s the first time you’re seeing the real number.`,
        compare(
          'Split by photo=Ana is on both sides. The test says 97%.',
          'Split by person=Ana is only in training, Cleo only in the test. It says 81%.',
          strip('Ana|Ana|Ben|Ben|Ana|Ben', [4, 5], 'train|train|train|train|test|test'),
          strip('Ana|Ana|Ben|Ben|Cleo|Cleo', [4, 5], 'train|train|train|train|test|test'),
        ),
      ),
      page(
        'It depends on the job',
        `Must you always keep people apart? No. Think about a phone that learns to recognize *you*. It’ll only ever see you, so testing on new photos of you is exactly right.

So the split should copy real use. Ask who or what will be new on the first day, and make sure the same things are new in your test.`,
        choose('your own phone|a door that must know any employee|a hospital in another city', [
          'For {}, new photos of the same person are a fair test.',
          'For {}, keep some *people* out of training.',
          'For {}, keep whole *hospitals* out of training.',
        ]),
      ),
    ],
    [],
    [
      'Look at who appears on each side of the split. A model could do well on this test in a way that has nothing to do with faces in general.',
      'The rule is about people and not about pictures. If somebody is on one side, all of their photos stay there.',
    ],
    [
      'If the same person is in training and test, the test measures recognition of that person.',
      'Rows that belong together have to stay on the same side of the split.',
    ],
  ),
  lesson(
    [
      page(
        'No reading ahead',
        `Imagine guessing the weather for a Tuesday when you already know Monday *and* Wednesday. It’s rather easy. You take something in between.

That’s what happens when you shuffle data that runs over time. The training set ends up with days on both sides of each test day, and the model fills in gaps. In real life there is no Wednesday yet.`,
        strip('Mon|Tue|Wed|Thu|Fri|Sat', [1, 4], 'train|test|train|train|test|train'),
      ),
      page(
        'Cut at a point in time',
        `So with anything that happens in order, don’t shuffle. Pick a date. Everything before it is for training, and everything after it is for testing.

You’re putting the model where it’ll stand later: with the past behind it and a blank page ahead.`,
        dial(
          'Cut after month',
          [6, 11, 9],
          (n) =>
            `Train on months 1 to {}, then test on **${12 - n}** later ${12 - n === 1 ? 'month' : 'months'}. ${n < 8 ? 'Lots to test on, not so much to learn from.' : n > 10 ? 'One month may be a fluke.' : 'A fair balance.'}`,
          (n) =>
            strip(
              Array.from({ length: 12 }, (_, i) => i + 1).join('|'),
              Array.from({ length: 12 - n }, (_, i) => n + i),
            ),
        ),
      ),
    ],
    [
      page(
        'Do it more than once',
        `A single cut can be unlucky. Perhaps your test month was December, and December is always strange. So you repeat it: predict April from the months before, then May, then June, and average the results.

This is called a [[backtest]]. It shows whether a method works in general or just had one good month.`,
        story(
          'Round 1=Train on January to March, predict April.|Round 2=Train on January to April, predict May.|Round 3=Train on January to May, predict June.|Average=Three honest forecasts, three errors, one fair score.',
        ),
      ),
      page(
        'Beat the lazy forecast first',
        `Before you admire a forecast, compare it with the laziest one: *tomorrow will be like today*. Or, for a shop, *this Saturday will be like last Saturday*. It costs nothing, and it’s annoyingly good.

Plenty of impressive models lose to it. If yours doesn’t win, the shop is better off with the lazy version.`,
        bars(
          'Same as last week|Fancy model',
          [8.1, 7.9],
          'Average error in %. Half a year of work for 0.2 points.',
        ),
      ),
    ],
    [
      page(
        'The past keeps getting older',
        `Time brings one more problem. Data from five years ago is *real*, but it describes a world that has moved on. Prices rose, habits changed, the shop next door closed.

More history isn’t always better. Try training on the last year only and on all ten, and let the backtest decide which one predicts better.`,
        lines('All ten years:9 7.8 7.1 6.9 6.8|Last year only:9 6.6 6 5.8 5.8', 'Rows used', 'Error'),
      ),
    ],
    [
      'In real use, the model will stand at the end of a month and look ahead. Your test should put it in the same position.',
      'To forecast June, you’d be sitting at the end of May. What could you have in your hands?',
    ],
    [
      'A forecast should be tested on a period that comes after everything it was trained on.',
      'Only months that are already over can be used to train a forecast.',
    ],
  ),
  lesson(
    [
      page(
        'Make columns comparable',
        `One column holds ages, from 0 to 100. Another holds incomes, from 0 to 200,000. Many methods treat a difference of 50 as a difference of 50, so the income column shouts and the age column whispers.

The usual cure is to [[standardize]]: subtract the average, then divide by the spread. After that, *2* means “far above average” in every column.`,
        formula('age 52:raw|−|40:average|÷|6:spread|=|2:standardized'),
      ),
      page(
        'Where does the average come from?',
        `It seems like an innocent detail. You compute the average of the whole column and subtract it. But the whole column includes the test rows, so a little bit of the test has now seeped into every training row.

The effect is usually small. In some cases, with few rows or many columns, it’s enough to make nonsense look like a discovery.`,
        choose('their own age|everyone, them included|the training rows', [
          'One new customer walks in, and you need an average to subtract. Taken from {}, age minus average is zero for everybody.',
          'One new customer walks in, and you need an average to subtract. Taken from {}, the ruler changes while you measure.',
          'One new customer walks in, and you need an average to subtract. Taken from {}, it’s the same ruler for every customer, today and tomorrow.',
        ]),
      ),
    ],
    [
      page(
        'Preparation is part of the model',
        `It helps to think of the model as more than the clever part at the end. The average you subtract, the words you keep, the value you fill in: all of that was *learned* from data.

So treat it as one package. Fit the package on the training rows, freeze it, and send everything else through unchanged.`,
        labels(
          'row',
          'Fill gaps=Learns a typical value for each column.|Scale=Learns an average and a spread.|Model=Learns the weights.',
        ),
      ),
      page(
        'The two verbs to remember',
        `Libraries make this easy to get right and easy to get wrong. There’s one call that *learns* the numbers and another that *applies* them. Use the first on the training rows only.

If you ever see the learning call used on test data, you’ve found a bug, even if everything runs.`,
        code(
          'scaler.fit(train)\ntrain = scaler.transform(train)\ntest = scaler.transform(test)',
          [0],
          'fit learns the average and the spread. It appears exactly once.',
        ),
      ),
    ],
    [
      page(
        'Values off the chart',
        `What if a new value lies outside anything you saw in training? After scaling, it might come out as 7, when everything before was between −2 and 2. That’s correct, and it’s useful.

The number is telling you that the model has no experience with such a case. Clip it, flag it or ask a person, but don’t adjust the scale to make the warning go away.`,
        ruler('-2:Usual low|2:Usual high|7:This one', ''),
      ),
    ],
    [
      '',
      'The number you subtract was fixed during training. Use that one, and leave the average of the new batch alone.',
    ],
    [
      'Whatever you measure to prepare the data has to be measured on the training rows.',
      'New data goes through the same preparation, with the same numbers, as the training data did.',
    ],
  ),
  lesson(
    [
      page(
        'Holes in the table',
        `Real tables have gaps. A sensor lost its battery, a form had an optional field, two systems were merged and one of them never asked for a birthday.

Most models can’t work with a hole. You could throw the row away, but if every row has some gap or other, nothing is left. So you fill it in with something reasonable. This is called [[imputation]].`,
        table('Age,Income,Visits/34,?,12/?,52000,3/61,48000,?'),
      ),
      page(
        'Which stand-in?',
        `The average is the obvious choice, and it has a weakness. One extreme value pulls it a long way. The [[median]] is the value in the middle once you’ve sorted them, and it hardly notices the [[outlier]].

Neither one is *true*. You don’t know the real value. You’re picking a number that does the least harm.`,
        dial(
          'The richest of five neighbors earns, in thousands',
          '60|100|*1000|100000',
          (n) =>
            `Four earn 30, 40, 50 and 55 thousand, and one earns {}. The average is **${Math.round((175 + n) / 5).toLocaleString('en-US')}** thousand, and the median is still **50**.`,
        ),
      ),
    ],
    [
      page(
        'Why is it missing?',
        `Before you fill anything, ask why the value isn’t there. If a sensor fails at random, the gaps mean nothing. But if people with high incomes tend to leave the income field blank, then the *blank itself* is a clue.

A cheap way to keep that clue is an extra column that says *was missing: yes or no*. The model can then decide whether it matters.`,
        tiles(
          'The scale’s battery died=Random. Fill it in and move on.|No blood test on file=The doctor saw no reason for one. The patient probably looked fine.|No “last login” date=This person has never logged in. That’s a fact and not a gap.',
        ),
      ),
      page(
        'Zero is not missing',
        `Some systems write a 0, a −1 or a 999 when they don’t know. The program can’t tell that from a real value. Now you’ve got newborns with an income of zero and a few people who are 999 years old.

So look at the most common value in every column before you begin. A suspicious spike at one number is often a gap in disguise.`,
        bars('18–30|31–50|51–80|999', [240, 410, 300, 50], 'Ages in a customer table'),
      ),
    ],
    [],
    ['', 'Filling a gap is easy to do and easy to do wrong. Pick the steps that keep it honest.'],
    [
      'The median is a safe stand-in, because a few extreme values can’t drag it away.',
      'How you fill a gap has to be learned from training rows, and the gap itself may mean something.',
    ],
  ),
  lesson(
    [
      page(
        'Three ways to fool yourself',
        `This unit was about one idea in several costumes. A test is only worth something if the model couldn’t have known the answers.

It can find out in three ways. The same *rows* are on both sides. *Related* rows are on both sides. Or a *column* carries the answer. Check for all three, every time.`,
        labels(
          'row',
          'Same rows=Testing on the training data. The model remembers.|Related rows=Same person, same machine, same afternoon.|Same knowledge=A column filled in too late, or an average taken over everything.',
        ),
      ),
      page(
        'Copy the first day',
        `When you’re not sure how to split, picture the first day of real use. What’s in front of the model? A stranger or a regular? A day in the future? A country it hasn’t seen?

Whatever is new on that day should be new in your test. It’s the only rule in this unit you need to remember, because all the others follow from it.`,
        table(
          'New on the first day,Keep out of training/New customers,whole customers/The next month,everything after a date/A new country,a whole country',
        ),
      ),
    ],
    [
      page(
        'An order that works',
        `Most leaks happen because things were done in the wrong order. Someone cleaned, scaled and picked columns first, using everything, and split at the end. By then it was too late.

Split first. It feels strange to cut up data you haven’t even looked at, and it saves you from nearly every mistake in this unit.`,
        walk(
          'Split=Decide who or what must be new, and put the test away.|Look=Explore the training part as much as you like.|Prepare=Learn averages and fillers from training only.|Choose=Compare versions on the validation part.|Test=Open the envelope once.',
        ),
      ),
      page(
        'When the honest score is lower',
        `You’ve fixed the leaks, and your score fell from 94% to 78%. It feels like you broke something. In fact you’ve repaired the measuring device.

Say that clearly when you report it. *The earlier number counted cases the model had already seen.* People take a lower number well if you explain it before they find out for themselves.`,
        bars(
          'Before the fix|After the fix|Real use',
          [94, 78, 77],
          'Only the second number matched what came later. Example values.',
          '%',
          100,
        ),
      ),
    ],
    [],
    [
      'The new device and the new day are both part of the job. A fair test has to be new in both ways.',
      'Two moments matter here: the time of the prediction, and the time when each value gets written down.',
    ],
    [
      'A good test copies real use: new devices and a later time.',
      'Anything recorded after the prediction has to stay out of the inputs.',
    ],
  ),
]
