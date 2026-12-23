import { python } from '../../run/model.ts'
import { bars, curve } from '../../llm/model.ts'
import {
  balance,
  choose,
  cloud,
  compare,
  dial,
  fit,
  formula,
  guess,
  lengths,
  lesson,
  lines,
  machine,
  page,
  ruler,
  sim,
  steps,
  story,
  tiles,
  venn,
  versus,
} from '../../read/model.ts'

export const regression = [
  lesson(
    [
      page(
        'If you could say only one number',
        `A friend asks how long the bus takes. It has taken 12, 13 and 20 minutes. You have to answer with *one* number. Which?

It depends on what a wrong answer costs you. Machine learning starts with exactly this question, and it’s worth getting to know it with one number before there are thousands.`,
        ruler('12:Monday|13:Tuesday|20:Wednesday', 'min'),
      ),
      page(
        'Put a price on being wrong',
        `We need a rule for how bad a miss is. The most common one is to square it. Miss by 1 and you pay 1. Miss by 5 and you pay 25. Then add everything up and look for the guess with the smallest bill.

It’s a choice and not a law of nature. Other prices lead to other best guesses, as you’ll see in a moment.`,
        dial(
          'Your guess, in minutes',
          [12, 20, 13],
          (n) =>
            `Guess {}: you’re off by ${Math.abs(12 - n)}, ${Math.abs(13 - n)} and ${20 - n}. Squared and added, that makes **${(12 - n) ** 2 + (13 - n) ** 2 + (20 - n) ** 2}**.`,
        ),
      ),
    ],
    [
      page(
        'Why the average wins',
        `Think of the values as weights on a plank. The average is the point where the plank balances. Move your guess to the right, and the misses on the left grow faster than those on the right shrink.

That’s all there is to it. The next time somebody reports an average, you’ll know what it is: the best single guess, if you care about squared misses.`,
        python(
          `values = [1, 1, 10]  # try 28 at the end

balance = sum(values) / len(values)
left = sum(balance - v for v in values if v < balance)
right = sum(v - balance for v in values if v > balance)

print("balance point:", balance)
print("pull to the left: ", left)
print("pull to the right:", right)`,
          'Pull harder: turn the 10 into `28`.',
          'values = [1, 1, 10] ~> values = [1, 1, 28]',
          'balance point: 10',
        ),
      ),
      page(
        'The baseline to beat',
        `A model that always answers with the average is about as simple as it gets. That makes it very useful. If your clever model can’t beat *always say 15 minutes*, it has learned nothing.

You’ll be surprised how often this check gets skipped. Compute the error of the plain average first and write it down. Every model after that has something to prove.`,
        bars('Always the average|Your model', [18.2, 11.4], 'Average error in minutes. Example values.'),
      ),
    ],
    [
      page(
        'From one number to a line',
        `One guess for everything ignores what you know. On a rainy day the bus takes longer. During holidays it’s quicker.

So the next step is to let the guess *depend* on something. Not one number for all days, but a different one for each amount of rain. The simplest way to do that is a straight line.`,
        cloud(
          '1 3 day|2.4 3.6 day|4 4.8 day|5.6 5.4 day|7 6.8 day|8.4 7.4 day',
          [[0, 2.4, 10, 8.4]],
          'Rain',
          'Minutes',
        ),
      ),
    ],
    [
      '',
      'Squared errors have a balance point. Find the place where the pull from the left equals the pull from the right.',
    ],
    [
      'With squared errors, the best single guess for a set of numbers is their average.',
      'At the average, the errors above and below cancel out exactly.',
    ],
  ),
  lesson(
    [
      page(
        'A start and a rate',
        `Your phone plan costs $10 a month plus $2 for each gigabyte. Those two numbers tell you every bill you’ll ever get.

A line works the same way. Where it begins is the [[intercept]]. How much it climbs per step is the [[slope]]. Give me both, and I can draw the entire line.`,
        formula('10:start|+|2:per gigabyte|×|gigabytes|=|bill'),
      ),
      page(
        'Read the slope out loud',
        `A slope is easiest to understand as a sentence. *For every extra gigabyte, the bill goes up by two dollars.* The units come along for free.

A slope can also be negative. *For every year of age, the car loses $1,200.* And a slope of zero says that this input makes no difference at all.`,
        dial(
          'Dollars per gigabyte',
          [-2, 4, 2, 2],
          (n) =>
            `With a slope of {}, five gigabytes cost **$${10 + 5 * n}**. ${n < 0 ? 'The more you use, the less you pay. Unlikely.' : n === 0 ? 'A flat rate.' : 'Each one adds the same amount.'}`,
        ),
      ),
    ],
    [
      page(
        'What learning means here',
        `Nobody hands you the two numbers in real life. You have a pile of bills and want to work out the plan. So you guess a line, look at how far it misses each bill, and adjust.

That’s a [[linear model]] being trained. A program does it in a split second, and if there are a hundred inputs, it adjusts a hundred slopes at once.`,
        fit('line:2:3'),
      ),
      page(
        'Careful with zero',
        `The intercept is what the line says at zero, and sometimes zero makes no sense. Fit a line to adults’ weight against height, and the intercept tells you what a person weighs who is 0 cm tall. The answer is usually negative.

Don’t read meaning into it. The line was only ever fitted to people between 150 and 200 cm. Down at zero it’s simply holding up the other end.`,
        cloud(
          '7 4 adult|7.6 4.8 adult|8.2 5 adult|8.8 6 adult|9.4 6.4 adult',
          [[4.2, 0, 10, 7.4]],
          'Height',
          'Weight',
        ),
      ),
    ],
    [
      page(
        'Straight is a strong claim',
        `A line says that every step is worth the same. The first gigabyte costs as much as the hundredth. That’s often close enough and seldom exactly true.

Fertilizer helps a plant until it kills it. The first hour of practice teaches you more than the fiftieth. When you use a line, you’re accepting that kind of simplification. Just know that you are.`,
        compare(
          'What the line says=Each hour of practice adds the same amount, forever.',
          'What usually happens=The first hours help a lot, and then it levels off.',
          lines('Skill:1 2 3 4 5 6 7', 'Hours', 'Skill'),
          lines('Skill:1 3.4 4.8 5.6 6.1 6.4 6.6', 'Hours', 'Skill'),
        ),
      ),
    ],
    [
      'A line needs two facts: where it starts, and how steeply it climbs. With those two, you can work out the fare for any trip.',
      'The start is fixed. Look at how much the answer rises when x goes up by one, and set the slope to that.',
    ],
    [
      'The intercept is where a line starts, and the slope is what each step adds.',
      'Changing the slope tilts the whole line, so one number adjusts all its predictions.',
    ],
    'The price before the first mile.|What each extra mile adds.|2 + 3 × 1.|2 + 3 × 4.',
  ),
  lesson(
    [
      page(
        'The part the model missed',
        `You guess that a trip takes 30 minutes, and it takes 34. The 4 minutes left over are called the [[residual]]: what happened, minus what you said.

It’s the most useful number you can get after a prediction. The prediction tells you what the model thinks. The residual tells you what it doesn’t know yet.`,
        formula('34:what happened|−|30:what you said|=|+4:residual'),
      ),
      page(
        'Keep the sign',
        `It’s tempting to say “off by 4” and leave it at that. But *too low* and *too high* are different mistakes, with different consequences.

So we keep the plus or the minus. Plus means that reality was higher than the guess. Minus means it was lower.`,
        choose('+20 minutes|−20 minutes', [
          'A residual of {}: you told your guests 7:00, and dinner is ready at 7:20. Everyone is hungry.',
          'A residual of {}: you said 7:20, and it’s ready at 7:00. Everyone gets cold food.',
        ]),
      ),
    ],
    [
      page(
        'Look for a pattern in the leftovers',
        `If a model has understood everything there is to understand, its misses should look like static. Some plus, some minus, no order.

If they *do* follow a pattern, the model has left something on the table. Always too low in winter? Then the season matters, and you haven’t told it.`,
        compare(
          'Good leftovers=Above and below, with no order. There’s nothing left to learn here.',
          'Bad leftovers=Low, high, low. The data bends and your line doesn’t.',
          cloud(
            '1 5.6 miss|2 4.2 miss|3 5.9 miss|4 4.6 miss|5 5.4 miss|6 4 miss|7 5.8 miss|8 4.7 miss',
            [[0, 5, 10, 5]],
            'Input',
            'Miss',
          ),
          cloud(
            '1 2.4 miss|2 4 miss|3 5.8 miss|4 6.9 miss|5 7 miss|6 6.2 miss|7 4.2 miss|8 2.6 miss',
            [[0, 5, 10, 5]],
            'Input',
            'Miss',
          ),
        ),
      ),
      page(
        'Why not just add them up?',
        `Suppose one guess was 10 too high and another 10 too low. Add the residuals and you get zero, which sounds perfect. It isn’t. Both guesses were bad.

Before you add misses, you have to stop them from canceling. You can drop the sign or you can square them. The next two lessons try both, and they lead to surprisingly different models.`,
        balance('+10', '−10', 0),
      ),
    ],
    [],
    [
      '',
      'An underestimate means that reality came in higher than the model said. Compare the two numbers in each pair.',
    ],
    [
      'The sign of a residual shows the direction of the mistake: positive means the guess was too low.',
      'You find the underestimates by looking for observations above their predictions.',
    ],
    'Reality was 3 higher.|Reality was 1 higher.|A perfect hit.|Reality was 5 lower.',
  ),
  lesson(
    [
      page(
        'Big mistakes should hurt',
        `A pharmacist who is off by a tiny amount ten times is fine. One who is off by a lot, once, is a disaster. Sometimes a big mistake is much worse than many small ones that add up to the same.

Squaring builds that in. An error of 2 costs 4. An error of 10 costs 100. Average those costs and you have the [[mean squared error]].`,
        bars('Off by 1|Off by 2|Off by 5|Off by 10', [1, 4, 25, 100], 'What each miss costs'),
      ),
      page(
        'See it as area',
        `Draw each miss as the side of a square. The cost is the *area* of all the squares together. Make a side twice as long, and its area is four times as large.

Move the line up toward the stray point. Its huge square shrinks fast, while the small ones grow only a little. That's why squared loss chases after the worst miss. Shrinking the biggest square saves far more than shrinking a small one.`,
        sim(
          'curve',
          { points: '1,2.5 2.5,3 4,3.8 5.5,8.6 7,5.2 8.5,6', hand: [0, 4], loss: 'square', fixed: true },
          'Move the line by hand until the mean squared error is below 2.5.',
          'known<=2.5',
        ),
      ),
    ],
    [
      page(
        'Units that nobody understands',
        `There’s one annoying side effect. If your errors are in dollars, the squared error is in *square dollars*. Nobody has a feeling for those.

So people take the square root at the end. That brings you back to dollars, and the result is called RMSE. You can read it as a typical miss, with extra weight on the large ones.`,
        story(
          'Misses=$3, −$1 and $5.|Square=9, 1 and 25. The signs are gone.|Average=35 ÷ 3 = 11.7 square dollars. Hmm.|Root=√11.7 = $3.42. That’s a number you can say out loud.',
        ),
      ),
      page(
        'One bad row can run the show',
        `The strength of squared loss is also its weakness. Suppose someone typed 1,000,000 where 100,000 was meant. That single row now costs more than all others together, and the model bends over backward to please it.

So with squared loss, check your largest errors first. They’re either the most important cases you have, or typos.`,
        lengths(
          '999 normal rows:999|One typo:810000',
          'cost',
          'In thousands of dollars. The normal rows are off by about 1 each, and the typo is off by 900.',
        ),
      ),
    ],
    [
      page(
        'Why everyone uses it anyway',
        `Squared loss has a lovely property: it’s smooth. The cost curve is a clean bowl with one lowest point and no corners, so it’s easy to find the bottom.

It’s also what you get if you assume that errors follow a bell curve, which they often roughly do. So it’s a reasonable default. Just don’t forget that it was a choice.`,
        curve([16, 9, 4, 1, 0, 1, 4, 9, 16], 4, 'A smooth bowl with one lowest point', 'Guess'),
      ),
    ],
    [
      'Squaring an error makes big mistakes count far more than small ones. Square each pair, take the average, and see who suffers for one large miss.',
      'With squared errors, one far-off value counts a lot. Look for the spot where the total is smallest, and check whether it’s a number you recognize.',
    ],
    [
      'Squaring makes one large miss cost more than several small ones that add up to the same.',
      'The guess that minimizes squared error is the average, even though no value may sit there.',
    ],
    'The average is 1.|The average is 4.|The average is 8.|The average is 18.',
  ),
  lesson(
    [
      page(
        'Pay for the distance',
        `Here’s the other way to stop misses from canceling: drop the minus sign. Off by 3 costs 3, and off by 30 costs 30. Nothing gets blown up.

The average of these is the [[mean absolute error]]. It’s easy to explain to anybody. *On average, we’re off by four minutes.*`,
        versus(
          'Squared: Off by 3 costs 9; Off by 30 costs 900',
          'Absolute: Off by 3 costs 3; Off by 30 costs 30',
        ),
      ),
      page(
        'Where should the mailbox go?',
        `A street has houses at 1, 2 and 9. You want to place a mailbox so that the total walking distance is as short as possible. Try the average, 4, and then move left.

Each step to the left helps two houses and hurts one. So you keep going until you reach the house in the *middle*.`,
        dial(
          'Mailbox at',
          [1, 9, 4],
          (n) =>
            `At {}, the walks are ${Math.abs(1 - n)}, ${Math.abs(2 - n)} and ${Math.abs(9 - n)}. Together that’s **${Math.abs(1 - n) + Math.abs(2 - n) + Math.abs(9 - n)}**.`,
        ),
      ),
    ],
    [
      page(
        "The middle doesn't care about extremes",
        `Here's the flattest model there is: one height for all seven points. With squared errors, the best height is the *average*. The stray point at the end pulls it up to a place where nobody is.

With plain errors, the best height is the *middle* point, and the stray one could sit at a hundred without moving it. It gets *one vote for the upper side*, no matter how far out it is. That makes absolute loss a calm choice for messy data.`,
        sim(
          'curve',
          { points: '1,2 2.2,2.6 3.4,2.2 4.6,3 5.8,2.5 7,2.8 8.2,9', degree: 0, loss: 'square' },
          'Make the line ignore the stray point without removing it.',
          'known<=1.2 degree=0 points>=7',
        ),
      ),
      page(
        'So which one should you use?',
        `Ask what a large miss really costs you. If a delivery that’s two hours late is much worse than four that are half an hour late, squared loss says what you mean. If late is late and it just adds up, absolute loss does.

The model will faithfully chase whichever you pick. So the decision belongs to whoever has to live with the misses.`,
        tiles(
          'Dosing a medicine=One big miss is terrible. Squared.|Average delivery time=Every minute counts the same. Absolute.|Messy data with typos=You don’t want one row in charge. Absolute.',
        ),
      ),
    ],
    [],
    [
      'Being 10 off costs ten times as much as being 1 off, and not a hundred times. Try each candidate and add up the distances.',
      'Now a miss costs just its size. Watch what the far-away value can and cannot do.',
    ],
    [
      'If each miss costs its plain size, the best single guess is the middle value.',
      'The middle value stays the best guess, however far away the largest value moves.',
    ],
  ),
  lesson(
    [
      page(
        'More than one reason',
        `A used car’s price depends on its age *and* its mileage. One slope isn’t enough, so you use two. *Start at $20,000, take off $1,500 per year, take off $50 per thousand miles.*

That’s still a linear model. It just adds up more pieces. Each piece has its own rate, called a [[coefficient]].`,
        formula('20,000|−|1,500 × years:age|−|50 × thousand miles:mileage'),
      ),
      page(
        'Change one, hold the rest',
        `To read a coefficient, picture two cars that are identical, apart from one thing. Same mileage, one year older. The price differs by $1,500.

That’s what the number means, and it’s easy to forget the *identical* part. In real life older cars also have more miles, so the two usually change together.`,
        dial(
          'Age in years',
          [0, 8, 4],
          (n) =>
            `With 60,000 miles on it, a car that is {} ${n === 1 ? 'year' : 'years'} old comes to **$${(17000 - 1500 * n).toLocaleString('en-US')}**.`,
        ),
      ),
    ],
    [
      page(
        'Don’t compare them directly',
        `Is age more important than mileage because 1,500 is larger than 50? You can’t tell from that. One is per *year* and the other per *thousand miles*.

Change the unit and the coefficient changes with it, while the model stays the same. To compare fairly, scale the columns first.`,
        choose('per year|per month|per decade', [
          'Written {}, the age coefficient is **−1,500**.',
          'Written {}, it’s **−125**. The predictions are exactly the same.',
          'Written {}, it’s **−15,000**. It looks huge, and nothing has changed.',
        ]),
      ),
      page(
        'It isn’t a cause',
        `Suppose a model of ice cream sales has a large coefficient for *people wearing sunglasses*. Handing out sunglasses won’t sell a single cone. Both follow the sun.

A coefficient describes how things move together in your data. Whether pushing one would move the other is a separate question, and you usually need an experiment to answer it.`,
        python(
          `# doctor's visits, deaths in %
groups = {"mild": (5, 1), "serious": (40, 30)}
look_at = "everyone"  # try "mild"

for name, (visits, deaths) in groups.items():
    if look_at in ("everyone", name):
        print(name, "cases:", visits, "visits,", deaths, "% died")
if look_at == "everyone":
    print("More visits, more deaths. Who gets the visits?")
else:
    print("Inside one group, the visits explain nothing.")`,
          'Compare like with like: set `look_at` to `"mild"`.',
          'look_at = "everyone" ~> look_at = "mild"',
          'Inside one group',
        ),
      ),
    ],
    [
      page(
        'When two inputs say the same',
        `Give a model the temperature in Celsius *and* in Fahrenheit. They carry the same information, so the model can’t decide which one deserves the credit. It might give one +50 and the other −48.

The predictions stay fine. The coefficients become nonsense, and they jump around whenever you retrain. If you want to *read* a model, remove the twins first.`,
        venn('°C', 'same fact', '°F', 'b'),
      ),
    ],
    [
      'Two inputs, two rates and a starting value. Change one thing and hold the rest still.',
      'The two inputs have different rates, so you need different amounts of each to reach the same total.',
    ],
    [
      'A coefficient tells you what one more unit of its feature adds while the others stay fixed.',
      'Different features can move a prediction by the same amount, each at its own rate.',
    ],
  ),
  lesson(
    [
      page(
        'When a line isn’t enough',
        `Drop a ball. After one second it has fallen 5 meters, after two seconds 20, after three 45. Try to lay a ruler along those points and you’ll fail. The ball keeps getting faster.

A straight line would be too low at both ends and too high in the middle. You don’t need a new kind of model for this. You need a better input.`,
        lines('Ball:0 5 20 45 80|Best line:-10 10 30 50 70', 'Seconds', 'Meters'),
      ),
      page(
        'Feed it a new column',
        `Add a column to your table: *seconds squared*. The values become 1, 4 and 9, and the distances are 5, 20 and 45. Now it’s simple. The distance is 5 times the new column.

To the model it’s an ordinary straight line. To you, looking at seconds, it’s a curve. You bent the *input* and left the model alone.`,
        compare(
          'Against seconds=The points bend upward. No line fits.',
          'Against seconds squared=The same points, perfectly straight.',
          cloud('1 0.6 ball|2 2 ball|3 4.5 ball|4 8 ball', [], 'Seconds', 'Meters'),
          cloud(
            '0.6 0.6 ball|2 2 ball|4.5 4.5 ball|8 8 ball',
            [[0, 0, 10, 10]],
            'Seconds squared',
            'Meters',
          ),
        ),
      ),
    ],
    [
      page(
        'A small toolbox of bends',
        `Squares are only one option. If something doubles again and again, take the logarithm. If there’s a sudden jump at the weekend, add a column that says *weekend: yes or no*.

Which one to use comes from looking at the data and thinking about what’s behind it. Falling balls square. Money with interest doubles.`,
        tiles(
          'Grows faster and faster=Try the square, or a logarithm of the output.|Rises, then levels off=Try the logarithm or the square root of the input.|Jumps at one point=Add a yes-or-no column for “past that point”.',
        ),
      ),
      page(
        "Don't get carried away",
        `If one squared column helps, why not add the cube, the fourth power and a few more? Try it. With enough bends, the curve passes through *every* yellow point, and its error on those drops to zero.

Now look at the empty points, which the curve never got to see. Between the yellow ones it swings about wildly and misses them by a mile. You'll meet this problem again soon, under the name of overfitting.`,
        sim(
          'curve',
          {
            points:
              '0.4,1.5 1.2,3.2 2,4 2.8,5.8 3.6,6 4.4,7.4 5.2,7.1 6,7.6 6.8,6.6 7.6,6.3 8.4,4.6 9.2,3.4 9.7,2',
            hold: true,
            degree: 9,
          },
          'Get the error on the *empty* points below 0.15 with as few bends as possible.',
          'fresh<=0.15 degree<=2',
        ),
      ),
    ],
    [
      page(
        'Still linear, honestly',
        `It seems like cheating to call this a linear model. The word refers to the *coefficients*, though. The model still multiplies each column by a number and adds the results, whatever you put into the columns.

That matters because linear models are quick to fit and easy to understand. A good column lets you keep both and still draw a curve.`,
        machine('x|x²', 'Multiply and add', 'Prediction'),
      ),
    ],
    [
      '',
      'Square the first number and compare it with the second. Watch the sign, because squaring does something to it.',
    ],
    [
      'Give a linear model a transformed input, and it can follow a curve.',
      'Squaring removes the sign, so opposite inputs end up with the same value.',
    ],
  ),
  lesson(
    [
      page(
        'What you can do now',
        `You’ve built a regression model from the ground up. One number, then a line, then several inputs, then curves. At every step the question was the same: *how far off are we, and what does that cost?*

Before the challenge, it’s worth putting the pieces in order once.`,
        steps('Choose the inputs|Choose what a miss costs|Find the best numbers|Look at the leftovers'),
      ),
      page(
        'The cost decides who wins',
        `Two weather apps. One is off by 2 degrees every day. The other is perfect nine days out of ten, and on the tenth it’s off by 20. Added up, they’ve missed by the same amount.

Which app is better? You can’t answer that before you’ve said what a miss costs. And neither can a program.`,
        choose('absolute|squared', [
          'With {} loss, it’s a tie: 20 against 20.',
          'With {} loss, the steady app wins by a mile: **40** against **400**.',
        ]),
      ),
    ],
    [
      page(
        'Report it so people understand',
        `“The mean squared error is 11.7” helps nobody. Try this: *We’re usually within three minutes. One trip in twenty is off by more than ten, mostly on rainy Fridays.*

It has a typical miss, a worst case and a pattern. All of it comes straight from the residuals.`,
        story(
          'Typical=Half of all misses are below 3 minutes.|Worst=One in twenty is above 10.|Where=Those are mostly rainy Fridays.|Compared to what=Always saying 25 minutes would miss by 8 on average.',
        ),
      ),
    ],
    [
      page(
        'From fitting to searching',
        `So far, the best numbers were easy to find. You slid a handle, or you took an average. That works for one or two numbers.

A real model may have a million. Nobody slides a million handles. The next unit shows how a program finds its way to the bottom without ever seeing the whole landscape.`,
        curve(
          [9, 5.6, 3.4, 2, 1.2, 1, 1.4, 2.6],
          2,
          'Where is the lowest point, if you can only see your own feet?',
          'Weight',
        ),
      ),
    ],
    [
      'Add up the squares for each line. Two medium misses and one large one don’t cost the same.',
      'The offset is settled, so only the scale is yours to set. Slide it until the line meets the points.',
    ],
    [
      'Under squared loss, one large miss costs more than two medium ones with the same total.',
      'Fitting a line means choosing the numbers that bring its predictions closest to the data.',
    ],
  ),
]
