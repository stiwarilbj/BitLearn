import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  chips,
  choose,
  cloud,
  compare,
  dial,
  formula,
  guess,
  labels,
  lesson,
  lines,
  page,
  sim,
  steps,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const generalization = [
  lesson(
    [
      page(
        'Two thermometers',
        `You can measure a model in two places. On the rows it learned from, and on rows it has never seen. Either number alone tells you little. Together they make a diagnosis.

It’s like checking a student’s homework *and* their exam. Great homework with a bad exam means one thing. Bad homework with a bad exam means another.`,
        versus(
          'Homework: Rows it has seen; Can be memorized',
          'Exam: Rows it has never seen; Has to be understood',
        ),
      ),
      page(
        'Read the pair',
        `First look at the training error. Is it low enough to be useful? If not, the model hasn’t even learned the examples. Then look at the gap. Is validation much worse?

Two questions, and you know which way to go. It takes ten seconds, and it can save you weeks.`,
        branch('Training error low?{no~Too simple;yes~Validation close?{yes~Healthy;no~Memorizing}}'),
      ),
    ],
    [
      page(
        'Each problem has its own cure',
        `The two problems need *opposite* treatment. This curve is too stiff for its points, so both errors are bad. Give it more freedom, and both fall together. Give it too much, and only the one on the left keeps falling.

Get the diagnosis wrong and you'll make things worse. More data for a model that is too stiff is money thrown away. A more flexible model won't help one that already memorizes.`,
        sim(
          'curve',
          {
            points:
              '0.4,6.8 1.2,5.1 2,4.6 2.8,3 3.6,3.1 4.4,2 5.2,2.7 6,2.4 6.8,4.1 7.6,4.4 8.4,6.4 9.2,7.1 9.7,8.6',
            hold: true,
            degree: 1,
          },
          'Bring *both* errors below 0.25.',
          'known<=0.25 fresh<=0.25',
        ),
      ),
      page(
        'How low is low?',
        `Is an error of 20% bad? It depends on what’s possible. If two doctors disagree on 18% of the X-rays, a model at 20% is about as good as it can get.

Find out early what a careful person achieves, or what the simplest rule does. Without such a mark, you don’t know whether you’re close to the ceiling or haven’t left the floor.`,
        dial(
          'Error of a careful person, in %',
          '1|10|*18',
          (n) =>
            `Your model is wrong 20% of the time, and a person {}%. That leaves room for **${20 - n}** ${20 - n === 1 ? 'point' : 'points'} of improvement. ${n < 5 ? 'Keep working.' : n < 15 ? 'There’s something to gain.' : 'You’re nearly there.'}`,
        ),
      ),
    ],
    [],
    [
      'The gap between training error and validation error says a lot about a model. Look at the first number, then at how far away the second one is.',
      'Follow the validation curve and ignore the training curve. Stop where validation is at its lowest.',
    ],
    [
      'The gap between training error and validation error tells you what is wrong with a model.',
      'Training error keeps falling, so it can’t tell you when to stop adding complexity.',
    ],
    'Great on old rows, poor on new ones.|Poor on both.|Low, and nearly the same on both.',
  ),
  lesson(
    [
      page(
        'A ruler can’t draw a circle',
        `Hand somebody a ruler and ask them to trace a circle. They can try all afternoon. The result will be a straight line, and it’ll be wrong nearly everywhere.

A model can be in the same spot. If its shape doesn’t allow for the pattern, it’s [[underfitting]]. You can spot it quickly, because it does badly even on the data it was trained on.`,
        cloud(
          '1 7.6 point|2 4.8 point|3 2.8 point|4 1.8 point|5 1.6 point|6 2 point|7 3.2 point|8 5 point|9 7.8 point',
          [[0, 4.6, 10, 4.6]],
          'Hour',
          'Traffic',
        ),
      ),
      page(
        'Room to bend',
        `How complicated a shape a model can follow is called its [[capacity]]. For a neural network, it grows with the number of neurons. This one has a single neuron in the middle, and one neuron can only draw one straight stripe.

A circle needs at least three stripes around it, so with one or two the network keeps getting some wrong, however long you train it. You want enough capacity to follow the pattern and not much more.`,
        sim(
          'net',
          { data: 'circle', layers: [1] },
          'Give it just enough neurons to get 98% right.',
          'accuracy>=98 neurons<=4',
        ),
      ),
    ],
    [
      page(
        'Why more data won’t help',
        `It’s the first thing people try, and here it does nothing. A line fitted to a thousand points on a curve is wrong. A line fitted to a million points is wrong too, just with more certainty.

There’s a simple sign. If training error and validation error are both high and close together, more data has nothing left to teach *this* model.`,
        lines(
          'Training error:14 19 21 21.6 21.8 22|Validation error:34 27 24 22.8 22.4 22.2',
          'Amount of data',
          '%',
        ),
      ),
      page(
        'Look at what it gets wrong',
        `Before you reach for a bigger model, look at the mistakes. Always wrong at noon? Then the model may not *know* what time it is. The data was too poor, and the model was fine.

A single good column can do more than a hundred times the capacity.`,
        bars('Start|Bigger model|One more column', [22, 21, 9], 'Error on new data', '%', 30),
      ),
    ],
    [
      page(
        'Simple isn’t the same as bad',
        `An underfit model has one good side. It’s predictable. Train it again on other data, and you’ll get almost the same model.

Sometimes that’s worth a lot. For ten rows of data, a constant or a line may be the best you can responsibly do. Being a little wrong everywhere can beat being wildly wrong somewhere.`,
        compare(
          'A simple model=Three trainings give three similar lines.',
          'A flexible model=Three trainings give three different curves.',
          lines('A:3 4 5 6 7|B:3.5 4.4 5.3 6.2 7|C:2.6 3.7 4.8 5.9 7', 'Input', 'Prediction'),
          lines('A:3 7 2 8 5|B:6 2 7 4 9|C:1 5 8 3 6', 'Input', 'Prediction'),
        ),
      ),
    ],
    [
      '',
      'Pick the changes that let a model bend more. One of the options takes away the little freedom it has.',
    ],
    [
      'A model that is too stiff needs more shape, not more data or more time.',
      'Extra features and extra splits both give a model more ways to bend.',
    ],
    'Now it can draw a curve.|It has room for the curve.|More points on a curve, and still only a line.|The best line is already as good as a line gets.',
  ),
  lesson(
    [
      page(
        'The tailor who went too far',
        `A tailor makes you a jacket that fits perfectly while you stand there, one arm slightly raised, holding your breath. Then you move, and it's useless. It was cut for that one moment.

This curve has been cut the same way. It goes through every yellow point and swings around in between. A model that follows every little wobble in its data has the same problem. It's [[overfitting]].`,
        sim(
          'curve',
          {
            points: '0.5,1.3 1.5,0.9 2.5,1.8 3.5,1.7 4.5,3.1 5.5,3.2 6.5,4.9 7.5,5.2 8.5,7.3 9.5,8',
            hold: true,
            degree: 6,
          },
          'Take bends away until the error on the empty points is below 0.2.',
          'fresh<=0.2',
        ),
      ),
      page(
        'Pattern plus accident',
        `Every set of data is a mix. There’s a pattern that will still be there tomorrow, and there are accidents that won’t. The bus was late because of a parade. Someone typed 71 instead of 17.

A model can’t tell the two apart by looking at one set. If it has room left after learning the pattern, it learns the accidents as well.`,
        labels(
          'stack',
          'The pattern=Will be there tomorrow. You want this.|The accidents=Won’t come back. Learning them makes tomorrow’s predictions worse.',
        ),
      ),
    ],
    [
      page(
        'How to catch it',
        `From the training data alone, you can’t. Everything looks wonderful. You only notice when you check on rows that the model hasn’t seen.

A large gap between the two errors is the sign to look for. If training says 1% and validation says 24%, the model has learned a lot about its examples and little about the world.`,
        dial('Questions the tree may ask', '2|*6|500', (n) =>
          n === 2
            ? 'With {} questions: training error 21%, validation 22%. **Too simple**, but honest.'
            : n === 6
              ? 'With {} questions: training error 9%, validation 13%. **A good balance.**'
              : 'With {} questions: training error 0%, validation 24%. It knows every row **by heart**.',
        ),
      ),
      page(
        'Three ways to rein it in',
        `You can take away freedom, with fewer questions or smaller weights. You can bring in more data, because accidents don’t repeat and so they average out. Or you can stop training before it gets to the accidents.

They all follow one idea: make memorizing harder than understanding.`,
        story(
          '10 rows=A model with 100 adjustable numbers can memorize these ten times over.|1,000 rows=Now memorizing gets difficult. Patterns are cheaper.|100,000 rows=The same model has no chance to memorize. All that’s left is the pattern.',
        ),
      ),
    ],
    [
      page(
        'People do it too',
        `“I wore the green socks, and we won.” One game, one accident, one rule. Superstition is overfitting to a very small dataset.

So are many confident explanations after the fact. If you find a rule in a handful of cases, treat it like a model fresh from training. It might be good. You won’t know until it meets a case it wasn’t built from.`,
        chips('Green socks|Won|Green socks|Won|Green socks|?'),
      ),
    ],
    ['', 'The orange curve looks better and better as you go right. Follow the other one.'],
    [
      'With enough freedom, training error can fall to zero without the model being any good.',
      'The model with the lowest training error is often not the one that does best on new data.',
    ],
  ),
  lesson(
    [
      page(
        'Two bad archers',
        `Two archers shoot at a target. The first puts every arrow in the same spot, a hand’s width to the left. The second scatters them all over, some high, some low, some in the middle.

Both miss, for different reasons. The first one is off in the same way every time: that’s [[bias]]. The second is all over the place: that’s [[variance]].`,
        versus(
          'Bias: Always off the same way; Steady but wrong',
          'Variance: Off in every direction; Right only on average',
        ),
      ),
      page(
        'Where the arrows come from',
        `In machine learning, one arrow is one *training run*. Imagine you could collect the data again and again, train a new model each time, and ask all of them the same question.

If their answers agree with each other and miss the truth, you have bias. If they contradict each other, you have variance. Usually you only get to shoot one arrow, so you never see the spread.`,
        choose('a stiff model|a wild model|a good model', [
          'Five training runs of {} for a home worth 300: 251, 249, 252, 250, 248. Steady, and wrong.',
          'Five training runs of {} for a home worth 300: 210, 390, 305, 260, 341. Which one did you get?',
          'Five training runs of {} for a home worth 300: 296, 304, 299, 307, 295. That’s what you’re after.',
        ]),
      ),
    ],
    [
      page(
        'You trade one for the other',
        `A stiffer model is steadier, and it misses more of the pattern. A more flexible one can hit the pattern, and it reacts to every accident in the data.

The total error is made of both. It’s lowest somewhere in the middle, which is the bottom of the U that you’ve seen a few times now.`,
        lines(
          'Bias:9 5.5 3.2 1.8 1 0.6 0.4|Variance:0.3 0.5 0.9 1.8 3.2 5.4 8.4|Total:9.3 6 4.1 3.6 4.2 6 8.8',
          'Flexibility',
          'Error',
        ),
      ),
      page(
        'What more data does',
        `More data calms a model down. With ten rows, one odd row can throw it off completely. With ten thousand, no single row has much of a say.

So more data cuts variance. Against bias it does nothing. If your archer always hits a hand’s width to the left, a thousand more arrows just make a larger hole.`,
        python(
          `import random
rows = 9  # try 900
crooked = 3  # this scale always shows 3 too much

def study():
    data = [random.gauss(50, 10) + crooked for _ in range(rows)]
    return sum(data) / rows

studies = [study() for _ in range(6)]
print("with", rows, "rows:", [round(s, 1) for s in studies])
print("the truth is 50")`,
          'Collect more: set `rows` to `900`.',
          'rows = 9 ~> rows = 900',
          'with 900 rows',
        ),
      ),
    ],
    [
      page(
        'Averaging is a free lunch',
        `If several models scatter around the truth, their average is closer to it than most of them are. The errors to the left cancel the errors to the right.

It does nothing if they’re all wrong in the same way. Ask five friends who read the same wrong newspaper, and you’ve asked one friend. You’ll see this again with random forests.`,
        bars(
          'Run 1|Run 2|Run 3|Run 4|Run 5|Average',
          [90, 90, 5, 40, 41, 1.2],
          'Distance from the true value of 300',
        ),
      ),
    ],
    [
      'The target is ten for all three. Don’t ask which one is best on average. Ask which one you could rely on the least.',
      'Take the average of each estimator’s three answers. Being right on average is only half of the story.',
    ],
    [
      'Variance is how much the answers jump around when the training data changes.',
      'Two estimators can have the same average and still differ in how much they swing.',
    ],
  ),
  lesson(
    [
      page(
        'Pay for your suitcase',
        `On a cheap flight, every bag costs extra. So you think twice. The rain jacket is worth it, and the third pair of shoes stays home. Nobody forbids the shoes. They just have to be worth the price.

[[Regularization]] does that to a model. Large weights cost extra, so it only uses them if they really improve the predictions.`,
        formula('total|=|loss:how wrong|+|charge:how extreme'),
      ),
      page(
        'Why large weights are suspicious',
        `To bend sharply around single points, a model needs large weights that fight each other, +500 here and −498 there. A smooth curve gets by with small ones. So the size of the weights is a rough measure of how hard the model is straining. The [[L2 penalty]] squares each one and adds them up.

You didn't take a single bend away. The curve still has all of them, and it simply can't afford to use them wildly anymore.`,
        sim(
          'curve',
          {
            points:
              '0.4,1.5 1.2,3.2 2,4 2.8,5.8 3.6,6 4.4,7.4 5.2,7.1 6,7.6 6.8,6.6 7.6,6.3 8.4,4.6 9.2,3.4 9.7,2',
            hold: true,
            degree: 9,
            penalty: 0,
          },
          'Leave the shape alone. Calm the curve with the penalty until the empty points are below 0.6.',
          'fresh<=0.6 degree>=9',
        ),
      ),
    ],
    [
      page(
        'How strict should it be?',
        `One knob sets the price. At zero, there’s no charge, and you’re back where you started. Turn it up very high, and the model is afraid to use any weight at all. It ends up as a constant.

You can’t find the right setting on the training data, because there the answer is always *zero*. Use validation.`,
        dial(
          'Price',
          '0|0.1|*1|100',
          (n) =>
            ({
              0: 'At a price of {}: training error 2%, validation 19%. **Memorizing.**',
              0.1: 'At a price of {}: training error 5%, validation 12%. Better.',
              1: 'At a price of {}: training error 8%, validation 9%. **About right.**',
              100: 'At a price of {}: training error 31%, validation 31%. Too scared to do **anything**.',
            })[n] ?? '{}',
        ),
      ),
      page(
        'Many small beats one big',
        `Squaring has a side effect. One weight of 4 costs 16. Four weights of 1 cost only 4 together, and they can do much the same job if their inputs agree.

So L2 likes to *spread* the work. If two columns say nearly the same thing, both get a share. It’s a bit like not trusting everything to a single witness.`,
        python(
          `weights = [4, 0]  # try 2, 2
# Two columns that say exactly the same thing
columns = [5, 5]

prediction = sum(w * c for w, c in zip(weights, columns))
fine = sum(w ** 2 for w in weights)

print("prediction:", prediction)
print("fine:", fine)`,
          'Share the work: change `[4, 0]` to `[2, 2]`.',
          '[4, 0] ~> [2, 2]',
          'fine: 8',
        ),
      ),
    ],
    [
      page(
        'Scale your columns first',
        `The charge looks at the size of the weights. If you measure a distance in kilometers instead of meters, its weight becomes a thousand times larger for the same effect. Suddenly that column is punished for its *unit*.

So put all the columns on the same scale before you add a penalty. Otherwise you’re charging by the label on the suitcase and not by its weight.`,
        versus(
          'In meters: Weight 0.002; Almost no charge',
          'In kilometers: Weight 2; A million times the charge',
        ),
      ),
    ],
    [
      '',
      'Square each weight, and forget about the sign. Keep the ones where the result stays below five.',
    ],
    [
      'With a penalty on large weights, the model with the best fit isn’t always the best model.',
      'The L2 penalty looks only at how large a weight is, not at its sign.',
    ],
    '3 + 4 = 7.|8 + 1 = 9.|1 + 16 = 17.|0 + 25 = 25.',
  ),
  lesson(
    [
      page(
        'Charge by the plain size',
        `Instead of squaring the weights, you can simply add up their sizes. A weight of 3 costs 3, and one of −3 costs 3 as well. This is the [[L1 penalty]].

It looks like a tiny change. The effect is surprisingly different: many weights end up at *exactly* zero.`,
        versus(
          'L2, squared: Weights get small; Hardly any are zero',
          'L1, plain size: Weak ones become zero; A few stay',
        ),
      ),
      page(
        'Why the last bit matters',
        `Think about shrinking a weight from 0.1 to 0. With squares, you save 0.01. That’s hardly worth the trouble, so the weight stays tiny and never goes away.

With plain sizes, you save the full 0.1. The saving per step is the same all the way down, so if the weight isn’t pulling its own, it goes to zero.`,
        dial(
          'Shrink a weight by 0.1, starting from',
          '1|0.5|*0.1',
          (n) =>
            `From {}: with squares you save **${(n * n - (n - 0.1) ** 2).toFixed(2)}**, and with plain sizes you save **0.10**.`,
        ),
      ),
    ],
    [
      page(
        'A model you can read',
        `When most weights are zero, the model is called [[sparse]]. It uses 6 columns out of 400 and ignores the rest. You could print it on a card.

That’s handy when measuring things costs money. If a blood test isn’t used by the model, you don’t have to do it.`,
        compare(
          'L2 keeps everyone=All ten columns get a weight, most of them tiny.',
          'L1 picks a few=Three columns do the work. Seven are exactly zero.',
          bars(
            'a|b|c|d|e|f|g|h|i|j',
            [2.4, 1.6, 0.9, 0.3, 0.3, 0.2, 0.2, 0.1, 0.1, 0.1],
            'Size of each weight',
          ),
          bars('a|b|c|d|e|f|g|h|i|j', [2.6, 1.7, 0.7, 0, 0, 0, 0, 0, 0, 0], 'Size of each weight'),
        ),
      ),
      page(
        'Don’t read too much into the choice',
        `Suppose two columns say almost the same thing. L1 keeps one and drops the other, and which one survives can be pure chance. Train on slightly different data, and it may pick the twin.

So *the model dropped it* doesn’t mean *it doesn’t matter*. It may only mean that something else was already saying it.`,
        python(
          `# How well each column explains the data in two samples
fit = {
    "Monday": {"years in school": 0.71, "highest degree": 0.70},
    "Tuesday": {"years in school": 0.69, "highest degree": 0.70},
}
sample = "Monday"  # try "Tuesday"

# With twins, L1 keeps the one that's a hair better.
scores = fit[sample]
print("keeps:", max(scores, key=scores.get))`,
          'Train on other rows: set `sample` to `"Tuesday"`.',
          'sample = "Monday" ~> sample = "Tuesday"',
          'keeps: highest degree',
        ),
      ),
    ],
    [],
    [
      'Drop the minus signs, add up the sizes, and compare. It doesn’t matter how the total is spread over the two weights.',
      'Same rule again. Add the sizes of both numbers and look for a total of four.',
    ],
    [
      'The L1 penalty adds up plain sizes, so a total can be spread in many ways at the same price.',
      'Opposite signs don’t cancel under L1, because each weight is charged for its size.',
    ],
  ),
  lesson(
    [
      page(
        'One lucky split',
        `You set aside 100 rows for validation and score 91%. A colleague shuffles the same data differently and gets 84%. Same model, same data. Which number is right?

Neither one, really. Each was measured on 100 rows that happened to be easy or hard. With little data, a single split is a roll of the dice.`,
        bars(
          'Your split|Another split|A third',
          [91, 84, 88],
          'Same model, different validation rows',
          '%',
          100,
        ),
      ),
      page(
        'Take turns',
        `So use every row for validation, just not at the same time. Cut the data into five parts, called [[folds|fold]]. Train on four, test on the fifth. Then rotate, until each part has been the test once.

That’s [[cross-validation]]. You end up with five scores, and every row has been tested by a model that never saw it.`,
        walk(
          'Round 1=Part 1 is the test. Train on 2, 3, 4 and 5.|Round 2=Part 2 is the test. Train on the others.|Round 3=And so on.|Finish=Five scores: 88, 91, 84, 90 and 87. The average is 88.',
          (i) =>
            strip(
              '1|2|3|4|5',
              i < 3 ? [i] : [0, 1, 2, 3, 4],
              i < 3
                ? Array.from({ length: 5 }, (_, j) => (j === i ? 'test' : 'train')).join('|')
                : '88|91|84|90|87',
            ),
        ),
      ),
    ],
    [
      page(
        'Look at the spread as well',
        `Five scores tell you more than one. If they’re 88, 87, 88, 89 and 88, you can rely on that number. If they’re 95, 70, 88, 99 and 88, something is going on.

Maybe the data is too small, or one part contains a kind of case the others don’t. Either way, the average alone would have hidden it.`,
        compare(
          'Steady=88, 87, 88, 89, 88. The average is 88, and you can trust it.',
          'Jumpy=95, 70, 88, 99, 88. The average is 88 as well. Go and look at part 2.',
          bars('1|2|3|4|5', [88, 87, 88, 89, 88], 'Score of each fold', '%', 100),
          bars('1|2|3|4|5', [95, 70, 88, 99, 88], 'Score of each fold', '%', 100),
        ),
      ),
      page(
        'What it costs',
        `Five folds mean training five times. For a small model that’s nothing. For one that takes a week, nobody does it, and a single large validation set has to do.

It works out rather well. With little data you need cross-validation, and you can afford it. With a huge amount you don’t need it, because a single split is steady enough.`,
        dial(
          'Folds',
          '2|*5|10',
          (n) =>
            `With {} folds, you train **${n}** times, and each model learns from **${100 - 100 / n}%** of the data.`,
        ),
      ),
    ],
    [
      page(
        'What do you ship?',
        `After five rounds, you have five models, and none of them is the final one. They were built to answer a single question: *how well does this recipe work?*

Once you like the answer, train the recipe one more time on all the data. That model goes out, and the 88% is your best guess about how it will do.`,
        steps('Five trial models|One honest score|Train once on everything'),
      ),
    ],
    [
      '',
      'Anything that learns from data has to be learned again in every round. Look for the steps that learn something.',
    ],
    [
      'Each part of the data serves as validation once, and the spread of the scores matters too.',
      'Whatever is learned from the data has to be learned inside each training fold.',
    ],
  ),
  lesson(
    [
      page(
        'The best of a hundred coins',
        `Give a hundred people a coin each and let them toss it ten times. Somebody will get 8 or 9 heads. Would you hire that person as a coin expert?

Now replace the people with model versions and the tosses with validation rows. The winner of a hundred versions is probably good. It was also probably lucky.`,
        dial(
          'People tossing a coin ten times',
          '1|10|*100|1000',
          (n) =>
            `With {} ${n === 1 ? 'person' : 'people'}, you’d expect about **${Number((n * 0.0107).toPrecision(2))}** to get 9 or 10 heads by pure luck.`,
        ),
      ),
      page(
        'The score that slips',
        `That’s why a winner’s score usually drops when you measure it again. The skill is still there, and the luck isn’t.

It’s the same with athletes on magazine covers. They got there after an exceptional season, and the next one is often a bit more ordinary. The cover isn’t cursed.`,
        story(
          'Try 1=Validation says 81%.|Try 40=A lucky setting gets 86%. It’s the new best.|Try 200=Another one hits 87%. You choose it.|Final test=84%. That was its real level all along.',
        ),
      ),
    ],
    [
      page(
        'What to do about it',
        `You can’t avoid choosing, and you don’t have to. Just don’t report the number you chose by. Report the one from data that had no part in the choice.

It also helps to try fewer things with a reason behind them, rather than hundreds at random. Each try is one more ticket in a lottery you don’t want to win.`,
        tiles(
          '“Our best run reached 87%.”=Best of how many? Ask before you’re impressed.|“We chose on validation and got 84% on the test.”=That’s an honest sentence.|“We tuned until the test score was good.”=Then it isn’t a test score anymore.',
        ),
      ),
      page(
        'When two models are nearly tied',
        `Model A scores 87.2% and model B scores 87.0%. Is A better? On 1,000 rows, that’s a difference of two rows. Shuffle again, and B may be ahead.

In a tie, take the simpler one. It’s easier to explain, cheaper to run and less likely to surprise you later.`,
        python(
          `rows = 1000  # try 100000
score_a, score_b = 0.872, 0.870

# How much a score wobbles just by luck
wobble = (0.87 * 0.13 / rows) ** 0.5
gap = score_a - score_b

print("gap:", round(100 * gap, 2), "points")
print("luck:", round(100 * wobble, 2), "points")
print("a real difference" if gap > 1.5 * wobble else "a tie")`,
          'Test on more rows: set `rows` to `100000`.',
          'rows = 1000 ~> rows = 100000',
          'a real difference',
        ),
      ),
    ],
    [
      page(
        'The unit in one picture',
        `Too simple on the left, too eager on the right, and a sweet spot between them. Everything in this unit is a way to find that spot or to widen it.

Flexibility isn’t the enemy, and neither is simplicity. The only real mistake is judging a model by how well it does on what it has already seen.`,
        lines('Training:9 6 4 2.6 1.6 0.9 0.4|New data:9.4 6.8 5.2 4.6 5 6.2 8', 'Flexibility', 'Error'),
      ),
    ],
    [
      'One of these numbers was picked because it was high. The other one was measured once. Think about which has more luck in it.',
      'Choose with the validation curve, then stop choosing. Only after that may the test set be opened.',
    ],
    [
      'The best of many scores is partly luck, so it tends to be too optimistic.',
      'Model choices belong to the validation set, and the test set only confirms the final one.',
    ],
  ),
]
