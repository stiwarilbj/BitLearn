import { python } from '../../run/model.ts'
import { bars, curve, fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  code,
  compare,
  dial,
  fit,
  formula,
  lengths,
  lesson,
  lines,
  loop,
  page,
  ruler,
  sim,
  story,
  strip,
  tiles,
  versus,
} from '../../read/model.ts'

export const optimization = [
  lesson(
    [
      page(
        'Turn the search into a picture',
        `Think of tuning a radio. You turn the knob, the hiss gets quieter, you go a bit further, and it gets louder again. So you go back. The best spot is where the hiss is lowest.

Draw *how bad it is* against *where the knob is*, and you get a curve. In machine learning the knob is a weight, and how bad it is has a name: the [[loss]].`,
        curve([9, 4, 1, 0, 1, 4, 9], 3, 'Quietest in the middle', 'Knob'),
      ),
      page(
        'Where does the curve come from?',
        `Each point on the curve is a complete test. You set the weight to some value, run every training example through the model, and add up the misses. That gives you a single number, the height at that spot.

So the curve is made of your data. Other examples would give you another curve with its bottom somewhere else.`,
        story(
          'Weight 1=Every prediction is far too low. Loss 16.|Weight 3=Closer. Loss 4.|Weight 5=Nearly perfect. Loss 0.2.|Weight 7=Too high now. Loss 4 again.',
        ),
      ),
    ],
    [
      page(
        'The curve you never get to see',
        `In a picture, you simply look for the lowest point. A program can’t look. It only knows the height at the spots it has tried, and every try means running all the examples.

With one weight you could try a hundred values. With two you’d need a hundred times a hundred. It gets out of hand immediately.`,
        dial(
          'Weights',
          [1, 6, 2],
          (n) =>
            `Trying 100 values for each of {} ${n === 1 ? 'weight' : 'weights'} takes **${(100 ** n).toLocaleString('en-US')}** runs.`,
        ),
      ),
      page(
        'Bowls, and other shapes',
        `A bowl is the friendly case. It has one bottom, and every slope leads there. Linear models with squared loss always give you a bowl.

Neural networks give you a mountain range, with ridges, valleys and flat plains. You may never find *the* lowest point. It turns out that a reasonably low valley is good enough, and there are plenty of those.`,
        compare(
          'A bowl=One lowest point. You can’t go wrong for long.',
          'A mountain range=Many valleys. Some are deeper, and most of the deep ones work about equally well.',
          lines('Loss:9 5 2 1 2 5 9', 'Weight', 'Loss'),
          lines('Loss:8 4 5.5 2.4 4.2 1.8 3.8 7', 'Weight', 'Loss'),
        ),
      ),
    ],
    [
      page(
        'What we need instead',
        `So trying everything is out. What we need is a way to stand at one spot and know which way to go, without seeing the rest.

There is such a way, and it’s the same thing you’d use on a hill at night. You feel which way the ground tilts.`,
        lines('Loss:9 7 5.4 4 2.8 1.9 1.3 1', 'Steps downhill', 'Height'),
      ),
    ],
    ['', 'The curve is drawn for you now. Move along it until no direction takes you lower.'],
    [
      'Training means searching for the weight where the loss is lowest.',
      'The bottom of the bowl can sit between the points you happened to try.',
    ],
  ),
  lesson(
    [
      page(
        'Feel the ground with your foot',
        `You’re on a hillside at night and want to go down. You can’t see the valley. But you can put a foot out and feel whether the ground rises or falls.

That tilt is the [[gradient]]. It’s a single number per weight, and it says two things: which way is *up*, and how steep it is.`,
        curve([9, 5, 2.4, 1, 0.6, 1, 2.4], 1, 'Here the ground falls to the right', 'Weight'),
      ),
      page(
        'Up, so go the other way',
        `A positive slope means that the loss rises if you increase the weight. You want it to fall, so you decrease the weight. A negative slope means the opposite.

It trips everybody up at first. The gradient points toward *more* loss, and you always walk away from where it points.`,
        choose('+3|−3|0', [
          'Slope {}: more weight means more loss. **Decrease** the weight.',
          'Slope {}: more weight means less loss. **Increase** the weight.',
          'Slope {}: level ground. **Stay**, and check that you’re in a valley.',
        ]),
      ),
    ],
    [
      page(
        'How a program feels a slope',
        `You could measure the tilt by taking a tiny step and looking at how the loss changes. That works, and it’s slow, since every weight needs a step of its own.

Calculus gives you the same number from a formula, for every weight at once. That shortcut is what made training large models possible.`,
        story(
          'Stand=At weight 7, the loss is 16.|Tiny step=At weight 7.01, the loss is 16.08.|Divide=0.08 ÷ 0.01 = 8. That’s the slope.|Decide=It’s positive, so the weight should go down.',
        ),
      ),
      page(
        "Level ground isn't always the bottom",
        `A slope of zero means that nothing changes if you take a tiny step. The bottom of a valley is like that. So is the top of a hill, and so is a pass between two valleys, where this ball has been dropped.

It barely moves at first, because the ground is nearly level. Then it finds a way down and picks up speed. Where it ends up depends on the side it leaves on, so try dropping it somewhere else on the map, too.`,
        sim(
          'hill',
          { land: 'two', at: [-0.2, 0], rate: 0.2 },
          'This ball ends in the shallow valley on the left. Drop one that ends in the deep valley.',
          'height<=0.45',
        ),
      ),
    ],
    [],
    ['', 'Seven is too far right. Follow the slope down, and stop where the ground is level.'],
    [
      'The slope points uphill, so a lower loss is always in the opposite direction.',
      'At the lowest point of a smooth curve, the slope is zero.',
    ],
    'The ground rises to the right, so go left.|Also rising to the right, only gently.|It falls to the right, so go right.|This is level ground.',
  ),
  lesson(
    [
      page(
        'One rule, over and over',
        `Here’s the whole recipe for [[gradient descent]]. Feel the slope. Take a step downhill, larger if it’s steep. Repeat.

As a formula it fits on one line, and it’s the line behind nearly every model you’ve heard of.`,
        formula('new weight|=|old weight|−|rate:how bold|×|slope:how steep'),
      ),
      page(
        'Try it with small numbers',
        `Say the weight is 10 and the slope there is 4. With a rate of 0.5, the step is 2, and you land at 8. There you feel the slope again, and it has become gentler.

So the steps shrink by themselves as you get close to the bottom. Nobody has to tell the program to slow down.`,
        story(
          'Start=Weight 10, slope 4. The step is 0.5 × 4 = 2.|Step 1=Weight 8, slope 2. The step is 1.|Step 2=Weight 7, slope 1. The step is 0.5.|Step 3=Weight 6.5. The bottom is at 6, and each step covers half of what’s left.',
        ),
      ),
    ],
    [
      page(
        'Why multiply by the slope?',
        `You could take steps of the same size every time. But far from the bottom you'd be too slow, and near it you'd keep stepping over.

Watch the marks get closer together. Nobody told the program to slow down. Steep ground means you're probably far away, so the step is long. Nearly level ground means you're close, so it treads softly. Multiplying by the slope does both.`,
        sim(
          'hill',
          { land: 'bowl', rate: 0.3 },
          'Take single steps until the height is below 0.1, and compare the first step with the last.',
          'height<=0.1',
        ),
      ),
      page(
        'All the weights at once',
        `With a million weights, the program feels a million slopes and moves every weight by its own small amount, all in the same step.

It’s the same line of arithmetic, repeated a million times. That sounds like a lot of work, and it is. But a graphics chip can do these in parallel, and a step takes a few thousandths of a second.`,
        code(
          'for step in range(1000):\n    slope = gradient(weights, examples)\n    weights = weights - rate * slope',
          [2],
          'The entire idea. Everything else in a training script is housekeeping.',
        ),
      ),
    ],
    [
      page(
        'Landing in one step is luck',
        `In the exercise you could jump straight to the bottom. That worked because the bowl was perfect and you knew its shape.

Real landscapes change under your feet, and the slope only describes the spot where you’re standing. So we take many modest steps and check again after each one. How modest? That’s the next question.`,
        compare(
          'One big jump=Works on a perfect bowl whose shape you know.',
          'Many small steps=Works on a landscape that you only see one spot at a time.',
          lines('Loss:9 1', 'Step', 'Loss'),
          lines('Loss:9 6.6 4.8 3.5 2.5 1.8 1.3 1', 'Step', 'Loss'),
        ),
      ),
    ],
    [
      '',
      'The step is the learning rate times the slope. You know how far you have to go and how steep it is, so work out the rate.',
    ],
    [
      'New weight equals old weight minus learning rate times slope.',
      'With the right learning rate, a single step can land exactly at the bottom of a simple bowl.',
    ],
  ),
  lesson(
    [
      page(
        'The shower problem',
        `You know the shower in an old hotel. You turn the tap a little, and nothing happens. You turn it further, and suddenly it’s scalding. You yank it back and freeze.

How strongly you react to being wrong is the [[learning rate]]. React too little and you stand there shivering. React too much and you never settle.`,
        balance('Too cautious', 'Too bold', 0),
      ),
      page(
        'Try it on a bowl',
        `Here is a bowl whose lowest point is at 2, and you start at 10. Choose a rate and see where a single step takes you.

Too small a rate barely moves you. The perfect one lands at 2. Go beyond it and you end up on the other side, and at some point even further away than you started.`,
        fit('rate:10:2:2'),
      ),
    ],
    [
      page(
        'Going up instead of down',
        `The strangest thing about a rate that's too large is that each step makes things *worse*. The ball jumps across the bowl and lands higher than it started. On that side it's even steeper, so the next jump is longer still.

We say that the training [[diverges|diverge]]. If your loss turns into a huge number or into NaN within the first minutes, this is the first thing to suspect. Halve the rate and try again.`,
        sim(
          'hill',
          { land: 'valley', rate: 1 },
          'This one flies off the map. Find a learning rate that reaches a height below 0.05.',
          'height<=0.05',
        ),
      ),
      page(
        'How to pick one',
        `Start with a common value such as 0.01 and look at the loss for a few hundred steps. If it falls smoothly, try one three times larger. When it starts to jump or explode, go back a notch.

That takes ten minutes, and it often helps more than a week of trying out new model designs.`,
        python(
          `rate = 0.001  # try 0.1

weight = 10.0
losses = []
for step in range(30):
    losses.append(weight ** 2)
    weight -= rate * 2 * weight

print("loss after 30 steps:", round(losses[-1], 2))
fell = 1 - losses[-1] / losses[0]
print("too slow" if fell < 0.5 else "good pace")
chart(losses, "Loss")`,
          'The loss barely moves. Set `rate` to `0.1`.',
          'rate = 0.001 ~> rate = 0.1',
          'good pace',
        ),
      ),
    ],
    [
      page(
        'Big steps first, small steps later',
        `One rate doesn’t have to last the whole run. At the beginning you’re far away, and long steps save time. Near the bottom, long steps keep bouncing you around the lowest point.

So many people start high and lower the rate as they go. It’s a bit like parking a car. You drive to the street quickly, and take the last meter slowly.`,
        lines('Learning rate:10 9.6 8.6 7 5 3 1.4 0.4', 'Steps', 'Rate'),
      ),
    ],
    [
      '',
      'The slope is five times the distance this time. See what that means for a step that should cover the distance exactly.',
    ],
    [
      'Too small a learning rate crawls, and too large a one jumps over the bottom and climbs.',
      'The steeper the bowl, the smaller the learning rate has to be.',
    ],
    'Hardly any progress in three steps.|Quick at first, then settling down.|It lands on the same two spots forever.|Every step makes things worse.',
  ),
  lesson(
    [
      page(
        'Ask everyone, or ask a few?',
        `You want to know whether people like a new recipe. You could ask all 500 guests and be certain. Or you could ask 10, get a rough answer within a minute, adjust the salt, and ask 10 others.

By the time the first method has its answer, the second has improved the recipe fifty times.`,
        lengths(
          'Ask ten guests:1|Ask all 500:50',
          'minutes',
          'Fifty rough answers beat one perfect answer.',
        ),
      ),
      page(
        'A rough slope is good enough',
        `Computing the exact slope means running *every* example for a single step. With a million examples that's painfully slow. So we take a handful at random and use their slope. It's a bit off each time, and it points roughly downhill. This is [[stochastic gradient descent]], and the handful is a [[mini-batch]].

The path wobbles like someone walking home from a party, and still it ends up near the bottom. Each of these steps costs a tiny fraction of a careful one.`,
        sim(
          'hill',
          { land: 'bowl', rate: 0.2, noise: 1 },
          'Make the slope twice as rough and still get below a height of 0.2.',
          'height<=0.2 steps>=3',
        ),
      ),
    ],
    [
      page(
        'How large a handful?',
        `A batch of one is as rough as it gets. A batch of all is as slow as it gets. Somewhere between 32 and a few hundred is common, partly because a chip can process that many side by side in the time it takes for one.

Going larger does help, but less and less. Four times the examples only make the slope about twice as precise.`,
        dial(
          'Batch size',
          '1|*32|128|512',
          (n) =>
            `Batches of {}: the error in the slope is about **${Math.round(100 / Math.sqrt(n))}%** of what a single example gives, and 10,000 rows make **${Math.ceil(10000 / n).toLocaleString('en-US')}** steps.`,
        ),
      ),
      page(
        'Counting in epochs',
        `One full pass over the training data is called an [[epoch]]. With 10,000 rows and batches of 100, that’s 100 steps. Then you shuffle and start again.

The shuffling matters. If all cats come first and all dogs second, the model forgets cats while it’s learning about dogs.`,
        strip('batch|batch|batch|batch|shuffle|batch|batch|batch|batch', [4], '1|2|3|4||1|2|3|4'),
      ),
    ],
    [
      page(
        'The wobble has an upside',
        `You’d think that a noisy path is only a price you pay. Often it helps. A bit of shaking can knock the model out of a narrow little valley, and it tends to settle in a wide one.

Wide valleys are good news. They mean that the model still works if things are slightly different, and with new data, things always are.`,
        compare(
          'A narrow valley=A small change in the data, and the loss shoots up.',
          'A wide valley=A small change in the data hardly matters.',
          lines('Loss:9 8.8 8.5 1 8.5 8.8 9', 'Weight', 'Loss'),
          lines('Loss:9 5 2 1 2 5 9', 'Weight', 'Loss'),
        ),
      ),
    ],
    [
      'Compare how many examples each method looks at before it moves. One of them is content with a single one.',
      'Divide the number of rows by the size of a batch. That tells you how many steps fit into one pass.',
    ],
    [
      'Stochastic gradient descent takes a step after looking at only one random example, or a few.',
      'The number of updates in an epoch is the number of rows divided by the batch size.',
    ],
  ),
  lesson(
    [
      page(
        'Don’t forget where you were going',
        `A shopping cart keeps rolling a bit after you let go. If you give it many small pushes in the same direction, it gets quite fast. A push from the side hardly changes its course.

[[Momentum]] gives training the same quality. Each step is part new information and part old direction.`,
        formula('velocity|=|half:keep|×|old velocity|+|slope:new push'),
      ),
      page(
        'Why the zigzag disappears',
        `Many loss landscapes look like a long gutter: steep sides, and a floor that tilts only slightly. Plain gradient descent bounces from wall to wall and hardly moves along.

With momentum, the bounces cancel each other out, because they keep changing sign. The gentle tilt always points the same way, so it adds up. That's how the ball gets to the end of the gutter in half the steps.`,
        sim(
          'hill',
          { land: 'valley', rate: 0.4, push: 0, at: [-2.7, 1.3] },
          'Plain steps need 25 to get below 0.05. Do it in 10 or fewer.',
          'height<=0.05 steps<=10',
        ),
      ),
    ],
    [
      page(
        'Building up speed',
        `How fast can it get? Say every push is worth 1 and you keep half of the old speed. The speed goes 1, 1.5, 1.75 and creeps toward 2. Keep 90%, and it climbs toward 10.

So the share you keep matters a great deal. It decides how long the past stays with you.`,
        dial(
          'Share you keep, in %',
          [0, 90, 50, 10],
          (n) =>
            `Keep {}% of the old speed, and steady pushes of 1 build up to **${fmt(100 / (100 - n))}**.`,
        ),
      ),
      page(
        'It can roll too far',
        `A heavy cart is hard to stop. When it reaches the bottom it still has speed, so it rolls up the other side, comes back, and swings around before it rests. Here it keeps 95% of its speed in every step.

In a training run, this shows up as a loss that rises and falls in slow, wide waves. Now you know which knob to turn: keep a little less of the old speed.`,
        sim(
          'hill',
          { land: 'bowl', rate: 0.2, push: 0.95 },
          'This cart is still swinging after 40 steps. Find a momentum that rests below 0.05 within 25.',
          'height<=0.05 steps<=25 steps>=20',
        ),
      ),
    ],
    [],
    [
      'The next velocity is half of the old one plus what the ground says now. Put in the numbers and watch the sign.',
      'Half of the old velocity carries on. To turn around, the new push has to be stronger than that.',
    ],
    [
      'With momentum, part of the last step carries over into the next one.',
      'One opposing push reverses the direction only if it outweighs what is carried over.',
    ],
  ),
  lesson(
    [
      page(
        'Cooked just right',
        `Pasta gets better for nine minutes and worse after that. Nobody says that more cooking is always better. You taste, and at some point you take the pot off the stove.

Training is similar. For a while the model gets better at the *job*. Then it only gets better at the *training rows*.`,
        lines('Training:9 6 4 2.8 2 1.4 1|Validation:9 6.4 4.8 4.2 4.6 5.2 6', 'Epochs', 'Loss'),
      ),
      page(
        'Taste as you go',
        `After each epoch, check the loss on the validation rows. If it’s the best so far, save a copy of the model. If it isn’t, carry on for a while.

When there has been no new best for some time, stop and go back to the saved copy. This is [[early stopping]].`,
        story(
          'Epoch 3=0.48. A new best, so save it.|Epoch 4=0.41. New best, save.|Epoch 5=0.44. Not better. Wait.|Epoch 6=0.52. Still not better. Stop, and load the copy from epoch 4.',
        ),
      ),
    ],
    [
      page(
        'How long should you wait?',
        `Validation loss wobbles. One bad epoch can be chance, and the next may be the best of all. If you stop at the first bump, you’ll often stop too early.

So you give it some *patience*, a number of epochs without improvement that you’re willing to sit through. The price is a bit of wasted computing.`,
        dial('Patience, in epochs', '1|*5|50', (n) =>
          n === 1
            ? 'With a patience of {}, the first random bump ends the run. You may miss the best model.'
            : n === 5
              ? 'With a patience of {}, small bumps are forgiven, and a real rise ends it soon enough.'
              : 'With a patience of {}, you’ll never stop too early, and you’ll pay for **fifty** useless epochs.',
        ),
      ),
      page(
        'Why it works at all',
        `Early in training, a model picks up the broad pattern, because that’s what lowers the loss most. The quirks of single rows come later, when there’s nothing bigger left to fix.

Stopping early lets you keep the first and skip most of the second. It’s one of the cheapest ways to get a better model, because it means doing *less*.`,
        versus(
          'Learned early: “Big homes cost more.”; True everywhere',
          'Learned late: “The one on Elm Street costs $312,400.”; True exactly once',
        ),
      ),
    ],
    [
      page(
        'Read both curves together',
        `One curve tells you half the story. If both are still falling, keep going. If validation has turned while training keeps falling, you’ve passed the best point. If neither moves, the learning rate or the model itself is the problem.

Make it a habit to plot both. It takes a minute, and it answers most of the questions you’ll have about a run.`,
        branch('Validation loss?{falling~Keep going;flat~Change the rate;rising~Go back to the best}'),
      ),
    ],
    [
      '',
      'One of these data sets has to stay closed until the very end. The other curves you may watch all day.',
    ],
    [
      'The model worth keeping is the one with the lowest validation loss, not the last one.',
      'You can watch training and validation as often as you like, as long as the test stays untouched.',
    ],
    'It’s still learning here.|It’s still improving fast.|Close, but not the best.|The lowest point of all.|Slightly worse than the last one.|Clearly on the way up.',
  ),
  lesson(
    [
      page(
        'The whole unit in one loop',
        `Measure how bad it is. Feel which way it gets better. Take a step. Check that it still works on fresh data. Repeat until it stops helping.

You now know what happens inside when somebody says “the model is training”. It isn’t thinking. It’s walking downhill, one careful step at a time.`,
        loop('Loss|Slope|Step|Check'),
      ),
      page(
        'Mind the double minus',
        `The formula has a minus in it, and the slope can be negative as well. Two minuses make a plus, so the weight goes *up*. It’s worth doing once slowly.

If you ever get lost, skip the algebra and ask the hill: does the ground fall to the right? Then go right.`,
        choose('+6|−6', [
          'Weight 5, rate 0.5, slope {}: 5 − 0.5 × 6 = **2**. A step to the left.',
          'Weight 5, rate 0.5, slope {}: 5 − 0.5 × (−6) = **8**. A step to the right.',
        ]),
      ),
    ],
    [
      page(
        'Steep one way, flat the other',
        `Real landscapes are steep in some directions and flat in others. One rate has to serve them all. Choose it for the steep direction and you crawl along the flat one. Choose it for the flat one and you explode.

Methods like Adam get around this by giving every weight its own step size, based on how steep things have been for that weight lately.`,
        compare(
          'One rate for all=Perfect for weight A, much too slow for weight B.',
          'A rate for each=Both arrive at about the same time.',
          bars('Weight A|Weight B', [95, 12], 'Distance covered after 100 steps', '%', 100),
          bars('Weight A|Weight B', [95, 90], 'Distance covered after 100 steps', '%', 100),
        ),
      ),
      page(
        'If training fails, check in this order',
        `When a run goes wrong, it’s tempting to blame the model. The boring causes are more likely, and quicker to check.

Try to make it memorize ten examples first. A healthy setup reaches almost zero loss on those within a minute. If it can’t even do that, there’s a bug, and more data won’t help.`,
        tiles(
          'The loss explodes=The learning rate is too high. Divide it by ten.|The loss doesn’t move=The rate is too low, or the labels don’t line up with the inputs.|Training falls, validation rises=It’s memorizing. Stop earlier, or get more data.',
        ),
      ),
    ],
    [
      page(
        'Next: answers that aren’t amounts',
        `Everything here worked with a loss that’s smooth, so there was always a slope to follow. But what if the answer is *cat* or *dog*? There’s no slope between a cat and a dog.

The solution is neat. We don’t predict the name. We predict a *probability*, and that can slide up and down as smoothly as you like.`,
        ruler('0:Dog|50:No idea|100:Cat', '%'),
      ),
    ],
    [
      'Watch the minus sign in the formula. The slope here is negative, and subtracting something negative moves you to the right.',
      'This bowl is even steeper: ten times the distance. Think about what that does to the best rate.',
    ],
    [
      'Minus a negative slope is a step to the right, and the rate sets its length.',
      'The same learning rate can be perfect in one bowl and far too large in another.',
    ],
  ),
]
