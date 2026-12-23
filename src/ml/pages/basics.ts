import {
  branch,
  chips,
  choose,
  cloud,
  compare,
  dial,
  flip,
  guess,
  labels,
  lesson,
  lines,
  loop,
  machine,
  page,
  ruler,
  stack,
  steps,
  story,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const basics = [
  lesson(
    [
      page(
        'Rules you can’t write down',
        `How do you tell a cat from a dog? You know at a glance, but try writing the rule down. Pointed ears? Some dogs have them. Smaller? Not always. Every rule you come up with has an exception walking around somewhere.

[[Machine learning]] takes another route. You collect plenty of examples, and the program works out the rule from those.`,
        versus(
          'Usual program: You write the rule; It follows the rule',
          'Machine learning: You give examples; It finds the rule',
        ),
      ),
      page(
        'Turn things into numbers',
        `A program can’t look at a leaf and get a feeling for it. It needs measurements. Say you measure the length and the width of every leaf you find. Now each leaf is a point on a page.

That is the first trick of the whole field. Once things are points, “which kind is it?” turns into “where on the page is it?”`,
        story(
          'Pick a leaf=It is 9 cm long and 3 cm wide.|Plot it=It goes to the spot 9 across and 3 up.|Add more=After forty leaves, oaks gather in one corner and willows in another.|Ask=A new leaf lands among the willows. So the program says *willow*.',
        ),
        cloud(
          '3 5 oak|3.6 6 oak|4.2 5.4 oak|4 6.8 oak|7 2 willow|8 2.4 willow|7.6 1.5 willow|8.6 1.8 willow',
          [],
          'Length',
          'Width',
        ),
      ),
    ],
    [
      page(
        'The rule is just a number',
        `After all that talk about learning, the result can look surprisingly modest. For two groups like these, the entire [[model]] is one number: the place where the line goes.

Bigger models are the same thing with more numbers. A model that recognizes faces has millions of them. Each was set the same way, by checking examples and adjusting.`,
        dial(
          'Boundary, in cm',
          [3, 8, 5.5, 0.5],
          (n) =>
            `“If the leaf is longer than {} cm, call it a willow.” That rule gets **${[3, 3.6, 4.2, 4].filter((x) => x <= n).length + [7, 8, 7.6, 8.6].filter((x) => x > n).length} of 8** leaves right.`,
        ),
      ),
      page(
        'Learned, not told',
        `Notice who did what. You chose the measurements and collected the leaves. The program found the line. Nobody told it that oaks are short and wide.

That division has a downside. If you only collected leaves from one park, the program will quietly assume that the rest of the world looks like that park. It has no way of knowing what you left out.`,
        labels(
          'row',
          'You=Choose what to measure, and gather the examples.|Program=Finds the numbers that fit those examples best.|New case=Gets measured in the same way and run through the rule.',
        ),
      ),
    ],
    [
      page(
        'More than one line fits',
        `You may have noticed that several positions worked. All of them agree with every example so far, and yet they’d disagree about a leaf that falls into the gap.

Which one is right? The examples can’t say. More examples in that gap would help, and so would a sensible habit, such as staying as far from both groups as possible. You’ll meet that habit again later in this course.`,
        ruler('2:Oaks|4.2:Last oak|7:First willow|8.6:Willows', 'cm'),
      ),
    ],
    [
      'Every point is one example with two measurements, a width and a height. Look for the measurement that lets you tell the shapes apart without ever being wrong.',
      'The model now needs a number, a place to draw its line. Slide it until nothing sits on the wrong side.',
    ],
    [
      'A useful feature is one whose values differ between the groups you want to tell apart.',
      'Learning from examples means adjusting a rule until it agrees with them.',
    ],
  ),
  lesson(
    [
      page(
        'What you know, what you want',
        `A doctor reads a chart: age, blood pressure, temperature. From those, she tries to name the illness. What’s on the chart are the clues, and the illness is the answer.

Data for machine learning has the same two parts. The clues are called [[features|feature]] and the answer is called the [[label]]. One row with its clues and its answer is an [[example]].`,
        table('Age,Temperature,Cough,Illness/34,39.2,yes,flu/51,36.8,no,none/8,38.9,yes,flu'),
      ),
      page(
        'Not every column is a clue',
        `A table usually holds more than you need. Patient number, name of the nurse, color of the folder. They’re all columns, and a program will happily look for patterns in every one.

It may even find some. If the folders happened to be red on Mondays, and Mondays happened to be busy, the program could decide that red causes flu. So picking the columns is part of the work.`,
        tiles(
          'Blood pressure=A real clue. It changes with the illness.|Folder color=No clue at all. Any pattern in it is a coincidence.|Medicine prescribed=Careful! It was chosen *because* of the illness, so it gives the answer away.',
        ),
      ),
    ],
    [
      page(
        'Better clues beat clever programs',
        `You can often help more by thinking about features than by switching to a fancier method. Suppose you want to predict whether a café will be busy. The date as it stands, *2025-07-12*, says little.

Turn it into *Saturday*, *July* and *no public holiday*, and the pattern is right there. Making such columns is called feature engineering. Mostly it means asking someone who knows the subject.`,
        machine('2025-07-12', 'Think', 'Saturday|July|No holiday'),
      ),
      page(
        'Labels cost money',
        `Features tend to come for free. The thermometer writes them down. Labels often need a person: somebody has to look at the X-ray and say *broken*.

And that somebody can be wrong, or tired, or in disagreement with a colleague. A model that learns from sloppy labels becomes sloppy with great precision.`,
        dial(
          'Photos to label',
          '100|*10000|1000000',
          (n) =>
            `At ten seconds each, {} photos take one person about **${n === 100 ? '17 minutes' : n === 10000 ? '28 hours' : '2,800 hours, which is well over a year of work'}**.`,
        ),
      ),
    ],
    [
      page(
        'The same table, three questions',
        `Take one table of homes. Ask *what will it sell for?* and price is the label. Ask *how many rooms does it have?* and rooms is the label, while price becomes a clue. Ask *which street is it in?* and everything shifts again.

So don’t look for the label in the data. Look for it in the question.`,
        tiles(
          'What will it sell for?=The label is the **price**.|How many rooms does it have?=The label is **rooms**, and the price is a clue.|Which street is it in?=The label is the **street**.',
        ),
      ),
    ],
    [
      '',
      'The job has changed, so the roles change with it. Ask what you’d know before you make the guess, and what you’re trying to find out.',
    ],
    [
      'Features are what you know beforehand, and the label is what you want to predict.',
      'A column is not a label by nature. It becomes one because of the question you ask.',
    ],
    'Known before the sale, and larger homes cost more.|Also known, and also useful.|This is the answer you’re after.|It’s in the data, and it has nothing to do with the home.',
  ),
  lesson(
    [
      page(
        'One example proves nothing',
        `You see a cab cover 3 km for $9. What’s the rule? It could be $3 per km. It could be a flat $9. It could be $6 plus $1 per km. All of them fit perfectly.

With a single example, almost any rule fits. The second example is where most of them fall over.`,
        table('Rule,3 km,7 km/$3 per km,$9,$21/Flat $9,$9,$9/$6 plus $1 per km,$9,$13'),
      ),
      page(
        'Let the examples vote rules out',
        `A good way to find a pattern is to try to break it. Think of a rule, then check it against every example you have. One miss, and the rule needs another look.

What’s left after that isn’t *proven*. It has simply survived so far, and that is as much as examples can ever give you.`,
        choose('$3 per km|a flat $9|$6 plus $1 per km', [
          'Ride one was 3 km for $9, and ride two 7 km for $13. With {}, ride two would cost $21, so this rule is out.',
          'Ride one was 3 km for $9, and ride two 7 km for $13. With {}, both rides would cost the same. They don’t, so this rule is out.',
          'Ride one was 3 km for $9, and ride two 7 km for $13. With {}, you get $9 and then $13. Both fit, and this rule stays.',
        ]),
      ),
    ],
    [
      page(
        'Real data never sits still',
        `In a textbook, points fall exactly on the line. In real life the cab hits a red light, someone rounds a number, a sensor drifts. This scatter is called [[noise]].

So a real pattern is allowed to miss a little. What you want is a rule that is close everywhere, and whose misses look random. If it’s always too low on Mondays, you haven’t finished looking.`,
        compare(
          'Exact rule=Every point is on the line. You mostly see this in math class.',
          'Real data=The points scatter around the line, some above and some below. The pattern is still there.',
          cloud('1 1.5 ride|3 3.5 ride|5 5.5 ride|7 7.5 ride', [[0, 0.5, 9, 9.5]], 'Distance', 'Time'),
          cloud(
            '1 2.1 ride|3 3 ride|5 6.1 ride|7 7 ride|8 8.9 ride',
            [[0, 0.5, 9, 9.5]],
            'Distance',
            'Time',
          ),
        ),
      ),
      page(
        'A pattern that isn’t there',
        `People are good at finding patterns. We see faces in clouds and lucky numbers in lottery draws. Programs are worse still, because they never get embarrassed.

Look at enough columns and something will line up by pure luck. The cure is cheap: check the pattern on data that you didn’t use to find it.`,
        dial(
          'Columns of pure nonsense',
          '1|20|*100|1000',
          (n) =>
            `Test {} meaningless ${n === 1 ? 'column' : 'columns'} and you should expect about **${(n * 0.05).toLocaleString('en-US')}** to look interesting at the usual 1-in-20 level.`,
        ),
      ),
    ],
    [
      page(
        'When a rule breaks, look closer',
        `A miss isn’t always bad news. If one ride out of a hundred takes twice as long, you could shrug and call it noise. Or you could look it up and find that there was a parade.

Then you’ve learned something the rule didn’t know. The odd cases are often the most interesting rows in the table, so look at them before you delete them.`,
        branch('Does the row fit?{yes~Keep the rule;no~Typo?{yes~Fix the row;no~Learn from it}}'),
      ),
    ],
    [
      '',
      'One rule, three measurements. Work out what the rule says for each distance and see which measurements disagree with it.',
    ],
    [
      'A pattern has to explain every example, not only the first one you check.',
      'A single observation that disagrees is enough to show that an exact rule is wrong.',
    ],
  ),
  lesson(
    [
      page(
        'Fill in the next one',
        `A plant was 10 cm tall on Monday, 13 on Tuesday and 16 on Wednesday. You’d guess 19 for Thursday without much thought.

You did two things there. First you noticed the step, 3 cm a day. Then you applied it to a day that hasn’t happened. The first part is called [[training]] and the second is [[prediction]]. Every model does both.`,
        lines('Plant:10 13 16 19', 'Day', 'cm'),
      ),
      page(
        'Once learned, it’s quick',
        `Learning can take hours or months. Predicting takes a moment, because the rule is already there. You put in a number and get one back.

That’s why your phone can recognize your face in an instant, although training that model kept a room full of computers busy for days.`,
        machine('Day', '10 + 3 × day', 'Height'),
        dial('Days from Monday', [0, 10, 3], (n) => `On day {}, the rule says **${10 + 3 * n} cm**.`),
      ),
    ],
    [
      page(
        'How far can you go?',
        `Follow the plant’s rule for a year and you get eleven meters. For ten years, taller than a skyscraper. The arithmetic is fine. The assumption behind it, that things go on as before, is what breaks.

Going beyond the range you’ve seen is called [[extrapolation]]. Going between two points you’ve seen is much safer.`,
        dial('Day', '*4|8|30|60', (n) =>
          n === 4
            ? 'You measured days 1, 2, 3, 5 and 6. Day {} has a measurement on both sides, so there isn’t much room for surprises.'
            : `You measured days 1, 2, 3, 5 and 6. Day {} is ${n - 6} days past the last one. ${n > 20 ? 'Plants slow down long before that.' : 'It’s close, but nobody has seen it yet.'}`,
        ),
      ),
      page(
        'Say how sure you are',
        `A bare *19 cm* sounds more certain than it should. A better answer carries a range: *19, give or take 1*. If your guesses have been off by about 1 cm so far, say so.

The range should also get wider the further ahead you look. Weather forecasts do this well. Tomorrow is a number, and next week is a cloudy shape.`,
        versus(
          'One number: “You will sell 24.”; You sell 21 and people are upset',
          'With a range: “Probably 20 to 28.”; You sell 21 and nobody panics',
        ),
      ),
    ],
    [
      page(
        'What the model is betting on',
        `Every prediction is a bet that tomorrow works like yesterday. Often that’s a fine bet. Now and then the world changes: a competitor opens next door, a holiday falls on a Tuesday, a virus shuts the city.

The model can’t know. It has never seen such a thing, so it goes on drawing its line. It’s your job to ask whether the bet still makes sense.`,
        story(
          'Yesterday=The bus was late whenever it rained.|Today=It rains, so the model says **late**.|Tomorrow=The city builds a bus lane. The model still says **late**.',
        ),
      ),
    ],
    [
      '',
      'Adjust the slope until the line passes through what was measured. Then read off what it says about the point that hasn’t happened yet.',
    ],
    [
      'To predict, a model takes the relationship it learned and applies it to a new input.',
      'Once the slope is learned, the same line gives an answer for any input you like.',
    ],
  ),
  lesson(
    [
      page(
        'How much, or which one?',
        `Ask a weather app two things. *How warm will it be?* gets you a number, and 21 is close to 22. *Will it rain or snow?* gets you a word, and there’s no such thing as nearly snow on a list with two entries.

Predicting an amount is called [[regression]]. Picking a name is called [[classification]]. Nearly every prediction problem is one or the other.`,
        versus(
          'Regression: 21.4 degrees; $320,000; 17 minutes',
          'Classification: Rain or snow; Cat, dog or fox; Spam or not',
        ),
      ),
      page(
        'Why it matters to the model',
        `The two are graded differently. If the true temperature is 21 and the model says 22, it was off by a little. If it says 40, it was off by a lot.

With names, there’s no *little* or *lot*. *Dog* is just as wrong for a cat as *teapot*. So classifiers are usually trained on something finer, the probability they gave to the right name.`,
        table(
          'Truth,Guess,How wrong?/21 degrees,22 degrees,a little/21 degrees,40 degrees,a lot/cat,dog,wrong/cat,teapot,just as wrong',
        ),
      ),
    ],
    [
      page(
        'Numbers in disguise',
        `A zip code is written in digits, but nobody would say that 90210 is *more* than 10001. A shoe size, on the other hand, really is an amount.

There’s an easy test. Take the average of two values and see whether it means something. The average of two temperatures does. The average of two zip codes is somebody’s house in another state.`,
        tiles(
          'Bus line 4 and bus line 8=The average is line 6. That goes somewhere else entirely. A category.|4 minutes and 8 minutes=The average is 6 minutes. Perfectly sensible. An amount.|Rated 2 stars and 4 stars=The average is 3 stars. It’s in between, and people treat it either way.',
        ),
      ),
      page(
        'You can often choose',
        `Some questions can be put either way. *How many days until this machine fails?* is regression. *Will it fail this week?* is classification, about the same machine.

The second one is easier to learn and often all you need. If the only decision is whether to send a technician, nobody cares about day 41 versus day 43.`,
        flip(
          'How many days?=Hard to learn. You may only need it if you plan spare parts months ahead.',
          'This week, yes or no?=Easier, and it matches the decision: send someone, or don’t.',
        ),
      ),
    ],
    [],
    [
      '',
      'Ask of each target whether halfway between two answers would mean anything. If it wouldn’t, you’re looking at a category.',
    ],
    [
      'The kind of answer decides: an amount means regression, a name from a list means classification.',
      'A target with a fixed set of possible values is a class, even if there are only two of them.',
    ],
    'Halfway between 10 and 20 minutes makes sense.|Temperatures lie on a scale.|Two names, yes or no.|One name from a list of birds.|Halfway between a 3 and an 8 isn’t a digit.',
  ),
  lesson(
    [
      page(
        'Learning with an answer key',
        `Picture a pile of flash cards. A question on the front, the answer on the back. You guess, turn the card over, and find out how wrong you were. Do that a thousand times and you get good.

[[Supervised learning]] works like that pile of cards. The answers do the supervising. No teacher stands by, and nobody explains why.`,
        loop('Guess|Turn the card|Adjust'),
      ),
      page(
        'What happens to a wrong guess',
        `The program begins with random numbers, so its first guesses are silly. That’s fine. Each comparison with the right answer says which way to adjust, and by how much.

It’s a slow and patient way to learn. Nothing is ever understood in one flash. The mistakes just keep getting smaller.`,
        walk(
          'Guess=The message says *You won a prize*. The model says 20% spam.|Compare=The answer on the back of the card is *spam*. Not good.|Adjust=The word *prize* gets a bit more weight.|Next=The next message with *prize* gets 35%. Better, and there are many cards to go.',
        ),
      ),
    ],
    [
      page(
        'Where do all the answers come from?',
        `Some come for free, because life supplies them. You predicted the bus would be late, and an hour later you know. Every sale, click and delivery makes its own label.

Others have to be made by hand. And a few arrive after years, like whether a loan was paid back. The cheaper and faster the answers, the easier the project.`,
        tiles(
          'Will the bus be late?=Free, and you know within the hour.|Is this mole harmless?=A specialist has to look, and perhaps two of them.|Will this loan be repaid?=Free, if you can wait ten years.',
        ),
      ),
      page(
        'The answers set the ceiling',
        `If the cards themselves are wrong, the program learns the mistakes. Suppose one label in ten was a slip of the finger. Even a perfect model will *seem* to be wrong 10% of the time.

It can get worse. If the people who made the labels had a habit, such as marking every message in a foreign language as spam, the model picks up that habit and applies it at full speed.`,
        waffle('Labels that are right:90|Slips:10'),
      ),
    ],
    [
      page(
        'Answers for free',
        `There’s a clever trick that gets around the cost. Take a sentence, hide a word, and ask the program to guess it. The answer was there all along.

You can do the same with pictures by hiding a patch, or with sound by hiding a second. This is how today’s large language models get trillions of practice cards that nobody ever had to write.`,
        chips('The|cat|sat|on|the|?'),
      ),
    ],
    [
      'To learn, a program has to be able to check its guesses. See which collection contains something to check against.',
      'A target can be a word, a number or a whole text. The only thing that matters is whether it’s there.',
    ],
    [
      'A model can only be corrected if each example comes with the answer.',
      'Any known outcome can supervise a model, whether it is a name, a number or a sentence.',
    ],
  ),
  lesson(
    [
      page(
        'Sorting a drawer nobody labeled',
        `Empty a drawer of old buttons on the table. Without any instructions you’d start making piles: big ones, blue ones, the ones with four holes. Nobody told you the right piles, and there aren’t any.

A program can do that with data. It’s called [[unsupervised learning]], and the piles are [[clusters|cluster]].`,
        cloud('2 7 a|2.6 7.8 a|1.7 8 a|7 2 b|7.8 2.6 b|7.2 3 b|6 8 c|6.8 7.6 c', [], 'Size', 'Color'),
      ),
      page(
        'Resembling in what way?',
        `Two buttons can match in color and differ in size. So the piles depend on what you look at. A tailor and a child would sort that drawer quite differently, and both would be right.

The program sorts by whatever numbers you hand it. If you give it only sizes, it’ll never notice that some buttons are blue.`,
        choose('by size|by color|by number of holes', [
          'Sort {} and you get big, medium and small. Useful for a coat.',
          'Sort {} and the blue ones come together, large or small. Useful for a costume.',
          'Sort {} and you get two holes and four. Useful if you sew by machine.',
        ]),
      ),
    ],
    [
      page(
        'What you can do with groups',
        `A shop with a million customers can’t think about each of them. It *can* think about six groups. One buys at night, one only ever buys gifts, one returns half of what it orders.

The groups are a starting point for a conversation. Someone still has to look at them and ask whether they make sense.`,
        story(
          'Collect=A million rows of purchases, and no labels.|Group=The program finds six piles.|Look=Someone reads twenty customers from each pile.|Name=“These are the gift buyers.” The name comes from a person, not from the program.',
        ),
      ),
      page(
        'No answer key, no score',
        `Here’s the uncomfortable part. With labels, you can say that a model is right 92% of the time. Without labels, there’s nothing to be right about.

You can check whether the groups are tight, and whether you get the same ones tomorrow. You can’t check whether they’re *true*. Be suspicious of anyone who says they are.`,
        choose('sending offers|planning staff|saving postage', [
          'Two programs split the same customers in different ways. For {}, the split by taste is the useful one.',
          'Two programs split the same customers in different ways. For {}, the split by shopping hours is the useful one.',
          'Two programs split the same customers in different ways. For {}, the split by neighborhood is the useful one.',
        ]),
      ),
    ],
    [
      page(
        'Good first, good together',
        `In practice the two kinds of learning often work as a team. You group a million unlabeled photos, look at a handful from each pile, and label those. Now you’ve got a small, varied set of labels, and the supervised part can begin.

It beats labeling the first thousand photos in the folder, which all turn out to be of the same dog.`,
        stack('Group everything|Label a few of each|Train on those', 1),
      ),
    ],
    [
      '',
      'Compare what each customer buys most. Two of them clearly belong together, although no column says so.',
    ],
    [
      'Without labels you can find who resembles whom, but not facts that nobody recorded.',
      'The data suggests the group. Naming it, and deciding whether it matters, is up to you.',
    ],
    'The purchases themselves show it.|It takes nothing but the baskets.|Nobody wrote down who is a student.|That hasn’t happened yet, and no example shows it.',
  ),
  lesson(
    [
      page(
        'Two questions to begin with',
        `When someone hands you a new problem, two questions sort out most of it. *Do we have the answers for past cases?* If not, you can look for groups. If so, ask the second: *is the answer an amount or a name?*

That’s the unit in two lines. It’ll tell you which half of the toolbox to open.`,
        branch(
          'Answers known?{no~Look for groups;yes~Amount or name?{amount~Regression;name~Classification}}',
        ),
      ),
      page(
        'Try it on a few',
        `Real requests rarely come with the words *regression* or *cluster* in them. They sound like “can you tell me which customers are unhappy?” The skill is in the translation.

Often you’ll have to ask something back. *Unhappy* according to what? If nobody can say how you’d recognize the answer, there’s nothing to train on yet.`,
        tiles(
          '“How long will this repair take?”=Past repairs have times, and time is an amount. Supervised regression.|“Is this photo upside down?”=Known answers, two names. Supervised classification.|“What kinds of visitors do we get?”=No answer key. Look for groups.',
        ),
      ),
    ],
    [
      page(
        'The question about time',
        `There’s a third question that people forget, and it’s about *when*. A table shows all columns next to each other, as if you had learned everything at once. In reality, some of them were filled in later.

If a clue only shows up after the answer is known, you can’t use it, however well it works on paper. That mistake has a name, and the next unit is about it.`,
        walk(
          '7:55=You know the route, the weather and the day of the week.|8:00=You need the prediction. This is the moment that counts.|8:20=The road is suddenly blocked.|8:47=You arrive. Now the arrival time is known, and it’s no use anymore.',
        ),
      ),
    ],
    [
      page(
        'What a whole project looks like',
        `Here is the path you’ll follow through this course. Most of the effort goes into the first two steps, whatever the movies say.

If a project fails, it’s rarely because someone chose the wrong method. Usually the question was vague, or the data didn’t match the world it was meant for.`,
        steps(
          'Ask a clear question|Gather and split the data|Fit a model|Check it honestly|Use it and keep watching',
        ),
      ),
    ],
    [
      'Go through the questions of this unit. Are the answers known for past trips? And is the thing you want an amount, or a name?',
      'Put yourself at the front door with your keys in your hand. Which of these could you write down right now?',
    ],
    [
      'Known answers make it supervised, and an amount as the answer makes it regression.',
      'A feature is only usable if you have it at the moment you need the prediction.',
    ],
  ),
]
