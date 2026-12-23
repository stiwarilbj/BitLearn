import { python } from '../../run/model.ts'
import { bars, curve, fmt, heat, pct, swap, tune } from '../model.ts'
import { match, place, sketch, sort, spot } from '../../play/model.ts'
import {
  balance,
  box,
  choose,
  compare,
  dial,
  labels,
  lengths,
  lines,
  machine,
  page,
  steps,
  story,
  strip,
  talk,
  teach,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

const lost = [0.96, 0.88, 0.7, 0.52, 0.65, 0.82, 0.94]
export const evaluation = [
  teach(
    [
      page(
        'Did it study, or did it see the exam?',
        `A student scores 98% on an exam. Impressive, until you learn that the paper had been lying in the library for a year.

Models have read a large part of the public web, and that includes a lot of public tests along with their answers. A high score on such a test may show skill, or it may show memory. This is [[contamination]], and from the score alone you can't tell which.`,
        machine('A test from the web', 'Model that read the web', '98%?'),
      ),
      page(
        'Copies in disguise',
        `Looking for identical questions is a start. It misses the ones that were reworded, translated or given new names. *What is 17 times 24?* and *Compute 17 × 24* are the same question in different clothes.

So a careful check compares by similarity and flags anything too close. A flag is not a conviction. Someone still has to look.`,
        bars(
          'Question A|Question B|Question C|Question D',
          [0.21, 0.98, 0.44, 0.93],
          'Similarity to the closest training text',
          '',
          1,
        ),
      ),
    ],
    [
      page(
        'Write your own',
        `The most convincing test is one that couldn't have leaked. Write new questions after the model was trained, or keep them private. Better still, use real cases from your own work.

Fifty questions that look like your actual problems will tell you more than a famous benchmark with ten thousand questions about something else.`,
        versus(
          'Public benchmark: Easy to compare; May have leaked',
          'Your own test: Fits your work; Stays secret',
        ),
        dial(
          'Test questions of your own',
          '10|*50|200',
          (n) =>
            `With {} questions, one lucky answer moves your score by **${100 / n}** ${100 / n === 1 ? 'point' : 'points'}. ${n === 10 ? 'That is too coarse for close calls.' : n === 50 ? 'Good enough to see real differences.' : 'Now small improvements become visible.'}`,
        ),
      ),
      page(
        'How leaks happen',
        `Nobody has to cheat for this to go wrong. A teacher posts a test online. A student posts the solutions. A blog quotes both. A year later all three are in the training text, and no one involved ever thought about a language model.

The more popular a test is, the faster it wears out. That's a bit sad, because the good ones are the ones that get popular.`,
        story(
          'Published=A new test appears, and models score 40%.|Discussed=Blogs and forums quote the questions with their answers.|Collected=The next models train on those pages.|Solved=Scores hit 90%. How much of that is skill, nobody knows.',
        ),
      ),
    ],
    [
      page(
        'Read the small print',
        `When a score looks impressive, two questions help. When was the test published, and when did the model stop reading? If the test is older, some doubt remains.

It doesn't make the score worthless. It means you should look for a second, fresher test. If the two agree, fine. If the new one is far lower, you have learned something about the old one.`,
        compare(
          'Test from 2021=The model scores 94%. It may have read the answers.',
          'Similar test from last month=The same model scores 71%. This is closer to the truth.',
          waffle('Right:94|Wrong:6'),
          waffle('Right:71|Wrong:29'),
        ),
      ),
    ],
    [
      'A reworded copy leaks the answer just as an exact copy does.',
      'A similarity threshold picks out the items that need a second look.',
    ],
    spot(
      'The training text contains the question “What is 17 × 24?” with its answer. Tap every test question that no longer tells you anything about multiplication skill.',
      'What is 17 × 24?|Compute 17 times 24.|What is 31 × 16?|What is 58 × 7?',
      '01',
      1,
      'Would remembering the training text be enough to answer it?',
      'The second question is worded differently, but the answer the model memorized still works. The last two need actual multiplication.',
    ),
  ),
  teach(
    [
      page(
        'Marking is harder than it looks',
        `The reference answer is *New York City*. The model says *NYC*. Any person would accept it. A program that compares letter by letter gives zero points.

Every automatic score has a definition of "correct" built in. If the definition is too strict, good answers fail. If it is too loose, bad ones pass.`,
        talk('Model: NYC|Checker: Expected “New York City”. Zero points.'),
      ),
      page(
        'Loosen it one notch at a time',
        `Start strict and see what gets rejected unfairly, then add a rule for it. Ignoring capitals is safe nearly everywhere. A list of accepted nicknames takes some work but stays under control.

"Contains the right words somewhere" sounds handy and is risky. *It is not New York City* would pass.`,
        swap('Letter by letter|Ignore capitals|Accept nicknames', 0, (i) =>
          bars(
            'New York City|new york city|NYC',
            [
              [1, 0, 0],
              [1, 1, 0],
              [1, 1, 1],
            ][i],
            '1 means accepted',
            '',
            1,
          ),
        ),
      ),
    ],
    [
      page(
        'Read what it got wrong',
        `Before trusting any score, open twenty answers that were marked wrong and read them. You will often find that some are fine and the checker is at fault.

It's dull work, and it is the best use of an hour in the whole process. A team that skips it can spend weeks improving a model on mistakes that it never made.`,
        steps('Collect the failures|Read twenty of them|Fix the checker if it was unfair|Score again'),
        python(
          `answers = [("4", "4"), ("4.", "4"), ("Paris.", "Paris")]

points = 0
for reply, right in answers:
    ok = reply == right  # try reply.strip(".") == right
    points += ok
    if not ok:
        # Always look at these before you blame the model.
        print("marked wrong:", reply)
print("score:", round(100 * points / len(answers)), "%")`,
          'Fix the checker: let it ignore the final dot.',
          'reply == right ~> reply.strip(".") == right',
          'score: 100 %',
        ),
      ),
      page(
        'Let a program check a program',
        `Some tasks come with a perfect marker. For code, run it against a set of tests. For arithmetic, compute the answer. For a chess move, ask whether it's legal.

Wherever you have a check like that, use it. It doesn't care about style, it can't be flattered, and it can mark ten thousand answers while you get a coffee. The hard part starts with everything else.`,
        tiles(
          'Code=Run the tests. Passing or failing leaves little to argue about.|A date=Convert both to the same format, then compare.|A summary=No exact check exists. Use a checklist, a careful judge, and some human eyes.',
        ),
      ),
    ],
    [
      page(
        'Ask for answers you can check',
        `Often the easiest way to better marking is a better question. *When was the bridge built?* may get you a paragraph. *Give only the year* gets you four digits that any program can compare.

If you want the reasoning too, ask for it, followed by the final answer on a line of its own. You mark the last line and keep the rest for reading.`,
        box('The foundation was laid in 1928.|Work took about four years.|> ANSWER: 1932'),
      ),
    ],
    [
      'Every rule for marking accepts some variations and rejects others, so the rule is part of the result.',
      'An approved list accepts a known abbreviation while keeping the check strict.',
    ],
    match(
      'The reference answer is “New York City”. Match each reply with the gentlest rule that would accept it.',
      'New York City=Compare letter by letter|new york city=Ignore capital letters|NYC=Keep a list of nicknames|Probably the one with the Statue of Liberty=Ask a person',
      'Start with the strictest rule and see what it lets through.',
      'Every step accepts more and costs more. No simple rule handles the last reply, and that is where people or a judge model come in.',
    ),
  ),
  teach(
    [
      page(
        'When it says 80%',
        `A forecaster says there's an 80% chance of rain on ten different days. If it rains on eight of them, you have a good forecaster. If it rains on four, you should stop trusting the number, however certain it sounds.

[[Calibration]] is this match between stated confidence and actual results. It's not about being right. It's about knowing how often you are.`,
        bars('Said|Happened', [80, 80], 'A well-calibrated forecaster', '%', 100),
      ),
      page(
        'Sort by confidence, then check',
        `To test it, gather all the answers given with about 80% confidence and count how many were right. Do the same for 60%, 70% and so on.

Slide the number of correct answers and watch the gap. Too few and the model is overconfident, which is the usual finding. Too many and it is underrating itself.`,
        tune('Right out of 10', 10, 4, (x) =>
          bars(
            'It said|It got',
            [80, 10 * x],
            x < 8
              ? 'Overconfident by ' + (80 - 10 * x) + ' points'
              : x > 8
                ? 'Underconfident by ' + (10 * x - 80) + ' points'
                : 'Well calibrated',
            '%',
            100,
          ),
        ),
      ),
    ],
    [
      page(
        'Don’t ask it how sure it is',
        `You could just ask the model, *How confident are you?* It will answer with a number, since a number is what usually follows such a question. That doesn't mean it looked inward and measured anything.

You also can't take a token's chance as confidence in the whole answer. Both can be useful signals. But treat them as claims, and check them against results before you rely on them.`,
        talk('You: How sure are you?|Model: 95% sure.|You: Based on what?'),
        choose('"I\'m 95% sure."|A token\'s chance of 95%|Ten tries, nine agree', [
          '{} is a sentence the model wrote. Sentences like that are common, and they cost nothing.',
          '{} is about one word and not about the whole answer.',
          "{} is often the best of the three. If it keeps giving the same answer, that means something. It still isn't proof.",
        ]),
      ),
      page(
        'Right and calibrated are different things',
        `Imagine a forecaster in the desert who says *2% chance of rain* every single day. They're almost never wrong, and nearly perfectly calibrated. They're also useless on the one day you wanted a warning.

The reverse exists as well: somebody who is right 90% of the time and claims to be certain every time. You'd do well to listen to that person, just not to their confidence.`,
        lines('Says:10 10 10 10 10|Is right:9 9 8 7 6', 'Harder and harder questions', 'Out of 10'),
      ),
    ],
    [
      page(
        'Turning the dial back',
        `Overconfidence often follows a pattern, and patterns can be corrected. If the model says 90% and turns out to be right 75% of the time, you can simply translate: whenever it says 90, read 75.

You need a set of answers you've checked to work out the translation, and it only holds for similar questions. Move from trivia to tax law and you'll have to check again.`,
        dial(
          'The model says, in %',
          '60|80|*90|99',
          (n) =>
            `When it says {}%, this example model is right **${{ 60: 55, 80: 68, 90: 75, 99: 83 }[n]}%** of the time. Read it that way.`,
        ),
      ),
    ],
    [
      'For a calibrated model, stated confidence and actual accuracy rise together, step for step.',
      'Calibration for one group means that its share of correct answers matches the confidence it stated.',
    ],
    sketch(
      'Sketch the line for a perfectly calibrated model: how often it is right, for each level of confidence it states.',
      '10%|30%|50%|70%|90%',
      '13579',
      ['It says', 'It is right'],
      'When it says 50%, how often should it be right?',
      'A straight diagonal. An overconfident model’s line sags below it, especially at the right end, where it claims 90% and gets maybe 70.',
      1,
    ),
  ),
  teach(
    [
      page(
        'The value of “I don’t know”',
        `Two assistants each face ten questions. One answers all of them and gets six right. The other answers eight, gets six right, and says "I'm not sure" twice. Which would you want?

It depends on what a wrong answer costs. When the stakes are high, an honest pass is worth a great deal.`,
        versus('Always answers: 10 answered; 4 wrong', 'Knows its limits: 8 answered; 2 wrong'),
      ),
      page(
        'Two numbers, always together',
        `[[Coverage]] is the share of questions it answers. *Selective accuracy* is how often it is right when it does. Lower the bar for answering and coverage goes up while accuracy tends to go down.

Quote one without the other and you can make any model look good. A model that answers a single easy question and refuses everything else has perfect accuracy.`,
        tune(
          'Questions answered, surest first',
          10,
          4,
          (x) => {
            const right = [1, 1, 1, 1, 0, 1, 1, 0, 0, 1].slice(0, x).reduce((s, v) => s + v, 0)
            return bars(
              'Coverage|Accuracy when answering',
              [10 * x, (100 * right) / x],
              right + ' right out of ' + x,
              '%',
              100,
            )
          },
          1,
        ),
      ),
    ],
    [
      page(
        'Where to set the bar',
        `Suppose that a wrong answer costs you ten times as much as passing the question to a person. Then you'd want the model to answer only if it is right more than nine times out of ten.

Set the bar with one group of questions and test it with another. If you choose and test on the same questions, the result will look better than it is.`,
        balance('Cost of asking a person', 'Cost of being wrong', 1),
        dial(
          'A wrong answer costs … times as much as passing',
          '2|*10|100',
          (n) =>
            `At {} times the cost, the model should only answer when it is right more than **${pct(1 - 1 / n)}** of the time.`,
        ),
      ),
      page(
        'What a pass looks like',
        `Passing doesn't have to mean *I can't help you*. A good pass tells the person what's missing and where to go next. *I couldn't find the closing date. The city office will know, and here is the number.*

People forgive that easily. What they don't forgive is the confident wrong answer they acted on.`,
        compare(
          'A bad pass="I am unable to assist with that request."',
          'A good pass="The notice doesn\'t give a closing date. The city office would know."',
        ),
      ),
    ],
    [
      page(
        'A curve in place of a number',
        `Since the bar can sit anywhere, a single pair of numbers never tells the full story. It's better to draw the whole curve: for every level of coverage, how accurate is it?

A good model has a line that stays high for a long time. A model that doesn't know when it's unsure has a flat one. Skipping questions doesn't help it, because it skips the wrong ones.`,
        lines(
          "Knows its limits:10 10 9.8 9.4 8.8 7.6|Doesn't:7.6 7.6 7.6 7.6 7.6 7.6",
          'Coverage',
          'Accuracy',
        ),
      ),
    ],
    [
      'Skipped questions don’t count against accuracy, so accuracy alone hides how much was skipped.',
      'Answering more cases raises coverage, and at some point accuracy falls below what you can accept.',
    ],
    place(
      'Out of ten questions, a model answers six correctly, gets two wrong and skips two. How accurate is it on the questions it answered?',
      [0, 100, 75],
      '%',
      'It answered eight.',
      'Six of eight is 75%. Of all ten questions it got 60%. Both numbers are honest, as long as you say which one you are quoting.',
      5,
    ),
  ),
  teach(
    [
      page(
        'Same question, different clothes',
        `*What's the capital of Peru?* and *Peru's capital city is which?* ask for the same thing. You would answer both alike. A model may not.

If small changes in wording flip the answer, then the score you measured was partly a score for your *wording*. The ability to give the same answer to the same question is called [[robustness]].`,
        talk(
          'You: What’s the capital of Peru?|Model: Lima.|You: Peru’s capital city is which?|Model: Cusco.',
        ),
      ),
      page(
        'Averages hide flips',
        `Here are four questions, each asked in two ways. Both versions score 50%. By the averages, nothing has changed.

Look at the rows, though. Two of the four flipped, in opposite directions. When you test rewordings, always compare question by question. The average can sit perfectly still while everything underneath it moves.`,
        heat(
          'Q1|Q2|Q3|Q4',
          'Original|Reworded',
          [
            [1, 1],
            [1, 0],
            [0, 1],
            [0, 0],
          ],
          '1 is right, 0 is wrong. Each column averages 50%',
        ),
      ),
    ],
    [
      page(
        'Small change, big swing',
        `How large is the effect? In some published tests, merely changing the order of the answer options moved scores by several points. That's as much as the gap between two generations of a model.

So a result with a single wording is one draw from a hat. Use five wordings and report the average along with the spread. If the spread is wider than the gap you're excited about, calm down a little.`,
        python(
          `used = 1  # how many wordings you try, try 5
a = [74, 70, 69, 72, 68]  # one score for each wording
b = [72, 73, 71, 74, 70]

mean_a, mean_b = sum(a[:used]) / used, sum(b[:used]) / used
# One wording is one draw from a hat.
print("A:", round(mean_a, 1), "B:", round(mean_b, 1))
print("ahead:", "A" if mean_a > mean_b else "B")`,
          'Test with every wording: set `used` to `5`.',
          'used = 1 ~> used = 5',
          'ahead: B',
        ),
      ),
      page(
        'Real people type like this',
        `Test questions are clean. Real ones come with typos, missing question marks, three questions in one and a story about the weekend. *hi so my thing doesnt work again, same as last time??*

If your test only has tidy questions, you're measuring how your system does with users you don't have. Take a few hundred real messages, with permission and without names, and test on those.`,
        tiles(
          'In the test=How do I reset my password?|In real life=cant log in AGAIN|Also in real life=pasword reset pls, its for my moms account',
        ),
      ),
    ],
    [
      page(
        'What to vary',
        `Change one thing at a time and keep the meaning fixed: politeness, word order, the order of the options, a typo or two. Those are the changes real users will make.

Being consistent isn't the same as being right. A model that always answers *Cusco* is wonderfully robust and always wrong. You need both numbers.`,
        versus('Consistent: Same answer each time', 'Correct: The right answer'),
      ),
    ],
    [
      'Only by keeping the task fixed and changing the wording can you blame the wording for a change.',
      'Two flips in opposite directions cancel in the average, so you have to look at each item.',
    ],
  ),
  teach(
    [
      page(
        'Lost in the middle',
        `Listen to a list of twenty names and you'll probably remember the first few and the last few. Models often show something similar with long prompts.

They may accept an entire book and still be worse at using a fact from the middle than one from either end. Researchers named the effect [[lost in the middle]].`,
        curve(
          lost.map((v) => v * 100),
          3,
          'Example: how often a fact was used, by where it was placed',
          'Position',
        ),
      ),
      page(
        'Hide a needle, look for it',
        `You can test this yourself. Take a long text, slip in one odd fact, and ask about it. Then move the same fact somewhere else and ask again. Nothing changes except the position.

This is the needle in a haystack test. Slide the needle along and see where this example model has trouble.`,
        tune('Position of the fact', 6, 0, (i) =>
          curve(
            lost.map((v) => v * 100),
            i,
            'Used ' + fmt(lost[i] * 100) + '% of the time',
            'Position',
          ),
        ),
      ),
    ],
    [
      page(
        'What you can do about it',
        `A long context window is a promise about *capacity*, not about attention. Newer models are better at this, and still, some placements work better than others.

Put the most important material near the beginning or the end. Repeat the question after a long document. And if you only need two pages of a book, send two pages.`,
        box('> Question first|… 80 pages of report …|> Question again, at the end'),
        tiles(
          'Put it at the edge=Key facts go first or last, never buried in the middle.|Say it twice=Repeat the question after a long document.|Send less=Two relevant pages beat a complete book.|Ask for a quote=Have the model copy the relevant line first and answer after that.',
        ),
      ),
      page(
        'One needle is the easy version',
        `Finding a single odd sentence is a fairly kind test. *The secret color is teal* stands out in a history book. Real questions are harder. They need two or three facts from different places, put together.

Many models that find one needle nearly every time do much worse at that. So if your task needs several facts at once, test exactly that.`,
        lengths(
          'One fact:97|Two facts together:81|Three facts:62',
          '%',
          'Found in a long text. Example values for one model.',
        ),
      ),
    ],
    [
      page(
        'Why the ends do better',
        `Part of the reason lies in the text these models learn from. Beginnings and endings carry more: a title, a summary, a conclusion, the question being asked. The middle is where digressions live.

There's also the mask. The first words can be seen from everywhere, and the last ones are closest to the answer. Something in the middle has neither advantage.`,
        strip(
          'title|main point|detail|detail|KEY FACT|detail|detail|question',
          [0, 7],
          'easy|easy|·|·|hard|·|·|easy',
        ),
      ),
    ],
    [
      'Fitting in the window doesn’t mean being used. Position can decide whether a fact gets noticed.',
      'Moving one fact while everything else stays the same shows where the model is weakest.',
    ],
    sketch(
      'You hide one fact at different places in a long prompt. Sketch how often the model you just saw finds it: nearly always at the start, about half the time in the middle.',
      'Start|A quarter in|Middle|Three quarters|End',
      '97579',
      ['Where the fact is', 'How often it is used'],
      'Think of the twenty names. Which ones did you remember?',
      'The line dips in the middle and recovers. How deep the dip is depends on the model and the task, so measure your own.',
      1,
    ),
  ),
  teach(
    [
      page(
        'Best of how many?',
        `A headline says that a model solved 90% of the problems. The small print says it had 32 attempts at each. That is a different claim.

If each try is a coin flip, one try succeeds half of the time. With two tries, at least one works 75% of the time. The model hasn't improved. It just got more tickets in the raffle.`,
        bars(
          'One try|Two tries|Four tries',
          [50, 75, 93.75],
          'Chance that at least one works, at 50% each',
          '%',
          100,
        ),
      ),
      page(
        'Count the failures',
        `The easy way to work this out is backward. For "at least one success", find the chance that *all* tries fail, then subtract it from 100%.

Add attempts and see the failures shrink by half each time. The gains are large at first and then fade away, while the cost of each attempt stays the same.`,
        tune(
          'Attempts',
          6,
          1,
          (k) =>
            bars(
              'At least one works|All fail',
              [100 * (1 - 0.5 ** k), 100 * 0.5 ** k],
              '50% chance per attempt',
              '%',
              100,
            ),
          1,
        ),
      ),
    ],
    [
      page(
        'Which one was right?',
        `Many attempts help only if you can recognize the good one. For code, you can run the tests. For a math proof, you might check each step. For a travel plan or a legal opinion, you may be holding eight confident answers and no way to choose.

"One of its answers was right" and "it gave me the right answer" are far apart. Ask which one was measured.`,
        versus('Easy to check: Code with tests; A sudoku', 'Hard to check: Advice; A summary'),
        choose('code|a math answer|legal advice', [
          'For {}, run the tests and keep whatever passes. Many attempts pay off.',
          'For {}, let the attempts vote. The most common result is often the right one.',
          'For {}, you need an expert to pick. Extra attempts mostly mean extra reading.',
        ]),
      ),
      page(
        'Letting the answers vote',
        `Here is a way to use many attempts without a perfect checker. Ask ten times and count the final answers. Wrong answers tend to be wrong in different ways, and right ones all agree.

It works well for questions with one short answer. It fails when the model is consistently wrong, because then the mistake wins the vote.`,
        bars('42|41|44|24', [6, 2, 1, 1], 'Ten attempts at the same problem. The vote goes to 42.'),
      ),
    ],
    [
      page(
        "Tries that aren't independent",
        `The coin flip assumes that each attempt is a fresh start. In reality they share the same model with the same blind spots. If it misunderstands the question, it will misunderstand it all ten times.

So real gains are smaller than the simple sum suggests. For some problems a hundred attempts won't help, because not one of them starts out in the right direction.`,
        lines(
          'If tries were independent:5 7.5 8.75 9.4 9.7 9.8|In practice:5 6.4 7 7.3 7.5 7.6',
          'Attempts',
          'At least one right',
        ),
      ),
    ],
    [
      'More attempts raise the chance of at least one success without making any single attempt better.',
      'Failures shrink by the same factor with each attempt, so reaching 90% takes several.',
    ],
    place(
      'Each attempt succeeds half the time. You allow two attempts. What is the chance that at least one succeeds?',
      [0, 100, 75],
      '%',
      'What is the chance that both fail?',
      'Both fail 25% of the time, so at least one works 75% of the time. Adding 50% and 50% would promise certainty, which two coin flips can’t give you.',
      5,
    ),
  ),
  teach(
    [
      page(
        'One point apart',
        `Model A gets 80 out of 100 and model B gets 81. Is B better? Ask 100 *different* questions and it could easily go the other way. With so few questions, a gap of a point or two is mostly luck.

Before calling a winner, ask how much the result would wobble if you repeated it. That wobble is the [[uncertainty]].`,
        bars(
          'Model A|Model B',
          [80, 81],
          'With 100 questions, either could be up to about 8 points off',
          '%',
          100,
        ),
      ),
      page(
        'Same conditions, or no contest',
        `A fair race has one track and one starting gun. For models, that means the same questions, the same number of attempts, the same amount of room to think, and prompts that got equal care.

It also pays to look below the average. Here B wins on easy questions and loses on hard ones. Which model is better depends on which kind you have.`,
        heat(
          'Easy questions|Hard questions',
          'A|B',
          [
            [96, 99],
            [64, 63],
          ],
          'Accuracy in percent. The averages are 80 and 81',
        ),
      ),
    ],
    [
      page(
        'Look at the disagreements',
        `When both models answer the same questions, most answers tell you nothing, because both are right or both are wrong. The information is in the cases where they differ.

If B wins 12 of those and A wins 11, you have a tie. If B wins 20 and A wins 3, you have something. This is called a [[paired comparison]], and it gets much more out of the same number of questions.`,
        bars(
          'Both right|Only A right|Only B right|Both wrong',
          [69, 11, 12, 8],
          '100 questions, and only 23 of them can tell the models apart',
        ),
        dial(
          'Questions in the test',
          '100|*1000|10000',
          (n) =>
            `With {} questions, a score near 80% wobbles by about **±${(196 * Math.sqrt(0.16 / n)).toFixed(1)}** points. A gap smaller than that means little.`,
        ),
      ),
      page(
        'The average has more than one story',
        `Two models can share an average and have almost nothing else in common. One is steady everywhere. The other is brilliant at code and hopeless at letters.

So cut the results into groups that mean something to you: short and long questions, each language, each kind of customer. It takes minutes, and it's often where the actual decision hides.`,
        compare(
          'Overall=A scores 80 and B scores 80. It is a tie.',
          'By group=A gets 80 on both. B gets 95 on code and 65 on letters. Which do you write more of?',
          bars('A|B', [80, 80], 'All questions', '%', 100),
          bars('A · code|A · letters|B · code|B · letters', [80, 80, 95, 65], 'Split by kind', '%', 100),
        ),
      ),
    ],
    [
      page(
        'Honest numbers',
        `Fresh questions, a fair marker, stated confidence that means something, coverage beside accuracy, rewordings, positions, attempts and uncertainty. That's a long list, and any one of them can turn a good score into a misleading one.

In the last unit you'll put this to use. Something is broken, and you have to find out where.`,
        labels(
          'grid',
          'The questions=Fresh, and asked in more than one wording.|The marker=Fair, and checked against people.|The confidence=Matches how often it’s right.|The number=Comes with its uncertainty.',
        ),
      ),
    ],
    [
      'A comparison is fair only if everything except the model is held the same.',
      'Matching questions and budgets, and showing the parts behind the average, makes a small gap interpretable.',
    ],
    sort(
      'You want to know which of two models is better. Which choices help, and which spoil the comparison?',
      'Makes it fair|Spoils it',
      'Both answer the same questions>0|Both get the same number of attempts>0|You report how much the result could wobble>0|One gets a prompt you spent a week on>1|You keep testing until your favorite wins>1',
      'Would the losing side call it fair?',
      'The first three hold conditions equal and admit the uncertainty. The last two measure your effort and your patience, not the models.',
    ),
  ),
]
