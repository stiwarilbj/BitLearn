import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  branch,
  chips,
  choose,
  cloud,
  compare,
  dial,
  guess,
  lengths,
  lesson,
  lines,
  loop,
  page,
  sim,
  steps,
  story,
  tiles,
  versus,
  waffle,
} from '../../read/model.ts'

// The chance, in percent, that a majority of n independent voters is right if each is right 70% of the time.
const crowd = (n: number) => {
  let total = 0
  for (let k = (n + 1) / 2; k <= n; k++) {
    let ways = 1
    for (let i = 0; i < k; i++) ways = (ways * (n - i)) / (i + 1)
    total += ways * 0.7 ** k * 0.3 ** (n - k)
  }
  return 100 * total
}
export const trees = [
  lesson(
    [
      page(
        'Twenty questions',
        `You know the game. *Is it alive? Is it bigger than a chair? Does it bark?* Every answer rules out a part of the world, and after a few questions only one thing is left.

A [[decision tree]] plays that game with data. It asks one question about one column at a time, and it ends at a [[leaf]] with an answer.`,
        branch('Raining?{yes~Take the bus;no~Under 3 km?{yes~Walk;no~Bike}}'),
      ),
      page(
        'Follow one case down',
        `To predict, start at the top and answer until you can’t go any further. That’s it. No sums, no weights, and you can do it with your finger on the paper.

Notice that you never answer *all* the questions. On a rainy day, nobody asks how far it is.`,
        story(
          'Case=Dry day, 5 km to go.|Raining?=No. Take the right branch.|Under 3 km?=No again.|Answer=Bike. Two questions and done.',
        ),
      ),
    ],
    [
      page(
        'The program picks the questions',
        `You could write the questions yourself. The program does something simpler: it tries every possible cut, keeps the one that separates the colors best, and then does the same again inside each half.

After a few cuts, the map is a patchwork of boxes, and each box has one answer. Growing a tree is nothing more than that. The next lessons look at what *best* means here, and at when to stop.`,
        sim(
          'cuts',
          {},
          'Make cuts of your own until at least 90% of the known points are right.',
          'known>=90',
        ),
      ),
      page(
        'People like trees',
        `You can print a tree and hang it on a wall. When someone asks why their loan was turned down, there’s a real answer: *your income is below 30,000, and you moved twice this year.*

That only works while the tree is small. One with four hundred leaves is technically readable, in the way a phone book is.`,
        python(
          `unit = 1  # 1 for dollars, try 100 for cents
incomes = {"Ann": 25000, "Bo": 41000, "Cy": 29500}

limit = 30000 * unit
print("the question: below", limit, "?")
for name, income in incomes.items():
    answer = "declined" if income * unit < limit else "approved"
    print(name, answer)`,
          'Use cents for everything: set `unit` to `100`. Does any decision change?',
          'unit = 1 ~> unit = 100',
          'below 3000000',
        ),
      ),
    ],
    [
      page(
        'The world in boxes',
        `Draw what a tree does on a map with two columns. Each question is a cut, straight across or straight down. In the end the map is divided into boxes, and every box has one answer.

So trees are great with sharp rules and clumsy with slopes. A diagonal border turns into a staircase.`,
        cloud(
          '1.6 7.6 yes|3 6.6 yes|2.4 8.8 yes|7 7.4 no|8.4 8.8 no|2 2 no|4 1.4 no|7.4 2.6 yes|8.8 1.4 yes',
          [
            [5, 0, 5, 10],
            [0, 4.6, 10, 4.6],
          ],
          'Distance',
          'Hour',
        ),
      ),
    ],
    [
      '',
      'A tree with one question has one number to choose. Find the smallest whole number that sends the two shapes to different sides.',
    ],
    [
      'Each example takes one path through the questions and ends at one answer.',
      'Even a single question can separate two groups if it’s asked at the right place.',
    ],
    'Yes at the first question, so its weight never comes up.|6 is not below 6, and it’s light.|Not below 6, and it’s heavy.',
  ),
  lesson(
    [
      page(
        'Sorting laundry',
        `You sort laundry into piles until each pile can be washed together. Whites here, darks there. If one red sock is left among the whites, you’re not finished.

A tree sorts rows in the same way. It’s after groups in which everybody has the *same label*. Such a group is called [[pure]].`,
        chips('white|white|red|white|white', [2]),
      ),
      page(
        'What a leaf answers',
        `Once a case arrives at a leaf, the answer is the most common label in there. If 9 of 10 training rows were *yes*, the leaf says yes, and it can add that it’s 90% sure.

A pure leaf says 100%. You should be a little suspicious of that number, and the next page tells you why.`,
        dial(
          'Yes among ten rows',
          [0, 10, 9],
          (n) =>
            `With {} of 10 rows labeled *yes*, the leaf answers **${n > 5 ? 'yes' : n < 5 ? 'no' : 'either one'}** with a confidence of ${10 * Math.max(n, 10 - n)}%.`,
        ),
      ),
    ],
    [
      page(
        'Pure and tiny',
        `You can always reach purity. Just keep cutting until every box holds a single color. These points have some odd ones among them, and the tree will gladly build a tiny box around each.

Look at the two numbers. On the points it has seen, the tree gets everything right. On new points, it does *worse* than before, because those little boxes describe accidents. A leaf with one row in it proves nothing.`,
        sim(
          'cuts',
          { noisy: true, start: 3 },
          'Keep cutting until the known points are at 95%, and watch the new points.',
          'known>=95',
        ),
      ),
      page(
        'Set a minimum size',
        `The usual fix is to forbid tiny leaves. *Every leaf needs at least 20 rows.* The tree then stops earlier, with leaves that are a bit mixed and a lot more reliable.

You’re trading a perfect score on the training rows for answers that hold up later. That’s a trade you’ve seen before.`,
        choose('1 row|20 rows|500 rows', [
          'With at least {} per leaf, training error is 0%. New data: 24%.',
          'With at least {} per leaf, training error is 9%. New data: 12%.',
          'With at least {} per leaf, training error is 20%. New data: 21%.',
        ]),
      ),
    ],
    [],
    [
      'A leaf is pure when everything that landed there has the same label. How many examples it holds plays no part in that.',
      'Pure means that only one kind is in there. How many examples there are is a different question.',
    ],
    [
      'A leaf is pure if it holds one class only, whatever its size.',
      'A pure leaf with a single example is still pure, just not very convincing.',
    ],
    'All four are circles.|One triangle got in.|Both are triangles.|Two kinds in one leaf.|One circle, nothing else.|Two kinds in here as well.',
  ),
  lesson(
    [
      page(
        'How mixed is it?',
        `Some bags of candy are nearly all lemon with one cherry. Some are half and half. To choose good questions, the tree needs a number for *how mixed* a group is.

Here’s a simple way to get one. Reach in twice and see how often you’d pull out two *different* flavors.`,
        versus(
          'Nearly all lemon: You almost always get two the same; Low impurity',
          'Half and half: Two different ones every other time; High impurity',
        ),
      ),
      page(
        'The number behind it',
        `The share of lemon is *p*, and the share of cherry is what’s left. The chance of lemon then cherry is p × (1 − p). Cherry then lemon is just as likely, so you double it. That’s the [[Gini impurity]].

It’s zero for a pure bag. For two flavors it can’t go higher than one half.`,
        dial(
          'Share of lemon, in %',
          [0, 100, 90, 10],
          (n) =>
            `With {}% lemon, two picks differ **${fmt((2 * n * (100 - n)) / 100)}%** of the time. The impurity is ${fmt((2 * n * (100 - n)) / 10000)}.`,
        ),
      ),
    ],
    [
      page(
        'Why not just count mistakes?',
        `You could also measure how often the leaf’s majority answer is wrong. It’s simpler, and it’s a bit blind. It often says that a question is useless when the question is making real progress.

Gini notices when a group gets *more lopsided*, even if the majority stays the same. That makes it better at picking the next step.`,
        compare(
          'By counting mistakes=Before: 2 mistakes in 10. After the split: still 2. “Useless question.”',
          'By Gini=Before: 0.32. After: 0.27. One side is now pure. “Good question.”',
          bars('Before|After', [2, 2], 'Mistakes in ten rows'),
          bars('Before|After', [0.32, 0.27], 'Gini impurity', '', 0.5),
        ),
      ),
      page(
        'More than two flavors',
        `With three or more, it works the same way. What’s the chance that two picks differ? Take one, and subtract the chance that they’re the same: each share times itself, added up.

The more flavors there are and the more even they are, the closer you get to 1.`,
        story(
          'Shares=50% lemon, 30% cherry, 20% mint.|Two the same=0.25 + 0.09 + 0.04 = 0.38.|Two different=1 − 0.38 = 0.62.|Compare=With two flavors, the highest possible value was 0.5.',
        ),
      ),
    ],
    [
      page(
        'There are other rulers',
        `Some programs use *entropy* here, which asks how many yes-or-no questions you’d need to name a candy on average. It comes from the theory of communication, and it looks scarier than it is.

The two agree nearly all the time. Pick whichever your library uses by default, and spend your time on the data.`,
        lines(
          'Gini × 2:0 0.36 0.64 0.84 0.96 1 0.96 0.84 0.64 0.36 0|Entropy:0 0.47 0.72 0.88 0.97 1 0.97 0.88 0.72 0.47 0',
          'Share of one class',
          '',
        ),
      ),
    ],
    [
      '',
      'Work out how mixed a 0.2 share is, then look for its mirror image. Two sides of the same mix count the same.',
    ],
    [
      'Impurity is highest when two classes are evenly mixed and zero when only one is left.',
      'Impurity doesn’t care which class is the larger one, so p and 1 − p give the same value.',
    ],
  ),
  lesson(
    [
      page(
        'A good question makes tidier piles',
        `You want to know which customers will come back. You could ask *Did they buy more than twice?* or *Is their name longer than six letters?* One of these cuts the mess in half. The other leaves you with two piles just as messy as before.

A good [[split]] is one after which the piles are tidier. We have a number for messy, so we can measure it.`,
        versus(
          'Bought more than twice?: 0.50 before; 0.18 after',
          'Long name?: 0.50 before; 0.49 after',
        ),
      ),
      page(
        'Big piles count more',
        `A question gives you two piles. How messy are they *together*? Don’t just take the average. If one pile has 98 rows and the other has 2, it hardly matters how tidy the small one is.

So each pile counts according to its size. That keeps the tree from falling in love with questions that peel off a single perfect row.`,
        dial(
          'Rows in the tidy pile, out of 100',
          [0, 100, 10, 10],
          (n) =>
            `If {} rows are perfectly pure and the rest have an impurity of 0.4, the total is **${fmt((0.4 * (100 - n)) / 100)}**.`,
        ),
      ),
    ],
    [
      page(
        'Try them all',
        `How does the program find the best question? It has no clever idea. It tries a cut between every two neighboring values, adds up the impurity of the two sides, and remembers the winner. Do it by hand: slide the line and look for the lowest mix.

It's hard to beat the program at this, isn't it? That sounds slow, but the counts can be updated as the cut moves along. One pass through a sorted column checks all its cuts.`,
        sim(
          'cuts',
          {},
          'Find a first cut by hand that brings the mix down to 0.35 or less.',
          'mixed<=0.35 boxes=2',
        ),
      ),
      page(
        'When no question helps',
        `Sometimes the best split on offer barely changes anything. Then it’s better to stop. A tiny gain on the training rows is most likely an accident.

There’s a catch, though. Some questions only become useful *together*. Taken one at a time, both look worthless.`,
        python(
          `# first switch, second switch, is the light on?
rows = [(0, 0, 0), (0, 1, 1), (1, 0, 1), (1, 1, 0)]
look_at = "first"  # try "both"

right = 0
for first, second, light in rows:
    guess = first if look_at == "first" else int(first != second)
    right += guess == light

print(right, "of 4 right")
print("always right" if right == 4 else "no better than a coin")`,
          'Ask about both switches: set `look_at` to `"both"`.',
          'look_at = "first" ~> look_at = "both"',
          'always right',
        ),
      ),
    ],
    [],
    [
      'A child with nine rows matters more than a child with one. Weigh each impurity by its size before you compare.',
      'Slide the cut to where each side holds only one shape. That brings the impurity to zero on both sides.',
    ],
    [
      'A split is judged by the average impurity of its children, weighted by their size.',
      'The best possible split leaves two pure children.',
    ],
  ),
  lesson(
    [
      page(
        'Cut back the roses',
        `A rose that's never cut grows a tangle of thin branches and few flowers. Gardeners let it grow first and then cut it back. You can't tell in advance which branches will be any good.

Trees made of data get the same treatment. This one grew far too large and is great on the points it knows. Take cuts away, one at a time, and it gets better on the new ones. That's [[pruning]].`,
        sim(
          'cuts',
          { noisy: true, start: 14 },
          'Undo cuts until the tree does better on new points, with six boxes at most.',
          'boxes<=6 fresh>=75',
        ),
      ),
      page(
        'Which branches go?',
        `For every branch, ask one question. If I replaced this whole branch with a single answer, how much worse would I do *on validation data*? If the answer is *not at all*, off it goes.

Often you’ll do better without it. That branch had learned an accident, and now it’s gone.`,
        story(
          'Full tree=Validation error 17%.|Remove a branch=16%. Better! It had learned noise.|Remove another=14%. Better again.|One more=19%. That one was useful, so put it back.',
        ),
      ),
    ],
    [
      page(
        'Why not simply stop early?',
        `You could forbid growth from the beginning: *no more than four levels*. It’s simpler and faster, and it often works well enough.

The risk is stopping just before something good. Sometimes a dull question sets up a brilliant one right after it. If you grow first and cut later, you get to see that.`,
        versus(
          'Stop early: Quick and simple; May miss a late gain',
          'Grow, then prune: More work; Sees what a branch leads to',
        ),
      ),
      page(
        'How deep is deep?',
        `Every level doubles the number of possible leaves. It adds up faster than you’d think.

With a thousand rows, a tree ten levels deep has more leaves than data. Each row can have its own, and that’s memorizing with extra steps.`,
        dial(
          'Levels',
          [1, 12, 4],
          (n) =>
            `A tree with {} ${n === 1 ? 'level' : 'levels'} can have up to **${(2 ** n).toLocaleString('en-US')}** leaves. With 1,000 rows, that’s about **${fmt(1000 / 2 ** n)}** rows for each.`,
        ),
      ),
    ],
    [
      page(
        'Smaller is also kinder',
        `A pruned tree predicts better, and you can read it as well. You can show it to a doctor or a farmer, and they’ll say, “That third question makes no sense.” They’re often right.

That kind of feedback is worth a lot, and you’ll never get it from a tree with four hundred leaves.`,
        branch('Fever?{yes~Cough?{yes~Flu;no~Rest};no~Healthy}'),
      ),
    ],
    [
      'Compare the errors on held-out data. More depth is only worth it as long as that number goes down.',
      'Another tree, another curve. Look for the depth where validation error is lowest and stop there.',
    ],
    [
      'The right depth is the one with the fewest errors on data the tree hasn’t seen.',
      'Every extra level helps until the tree starts asking about accidents.',
    ],
  ),
  lesson(
    [
      page(
        'Ask the audience',
        `In a quiz show, the audience is right most of the time. Not because it’s full of experts. The people who know agree on one answer, and the people who don’t know scatter over all the others.

A [[random forest]] does this with trees. Each one votes. No single tree is particularly good, and the forest is.`,
        bars('A|B|C|D', [14, 61, 12, 13], 'The audience votes', '%'),
      ),
      page(
        'How much does voting help?',
        `Suppose each voter is right 70% of the time, and they all make their mistakes independently. One voter gives you 70%. Now add more.

It’s one of the few places in life where a committee gets smarter as it grows. The catch is in the word *independently*.`,
        dial(
          'Voters',
          '1|3|*11|51',
          (n) =>
            `With {} ${n === 1 ? 'voter' : 'voters'} who are each right 70% of the time, the majority is right **${crowd(n).toFixed(1)}%** of the time.`,
        ),
      ),
    ],
    [
      page(
        'Making them different',
        `Train the same tree on the same data a hundred times, and you get the same tree a hundred times. A hundred copies of one opinion are one opinion.

So every tree gets its own [[bootstrap sample]] of the rows, drawn with repetition. Training many models that way and letting them vote is called [[bagging]].`,
        story(
          'Start=Rows A, B, C, D and E.|Tree 1=Draws A, C, C, D and E. B is missing, C counts twice.|Tree 2=Draws B, B, B, D and A. A different picture of the world.|Vote=Their mistakes differ, so they rarely all go wrong together.',
        ),
      ),
      page(
        'Hide some columns too',
        `There’s often one column that beats all others, and then every tree starts with it. They end up looking alike again. A random forest prevents that by offering only a few random columns at each question.

It feels wrong to hide your best column. For a single tree, it is. For the group it’s worth it, since the others have to find a different way.`,
        compare(
          'All columns on offer=Every tree begins with “income”. They agree, and they make the same mistakes.',
          'A few at random=One begins with “age”, one with “city”, one with “income”. Now a vote means something.',
          chips('income|income|income|income', [0, 1, 2, 3]),
          chips('age|city|income|visits', [2]),
        ),
      ),
    ],
    [
      page(
        'Trees that didn’t see a row',
        `Since each tree draws with repetition, it misses about a third of the rows. For those rows, that tree is an unbiased judge.

So you can test every row using only the trees that never saw it. You get a validation score for free, without setting anything aside. It’s a lovely trick, and it’s built into most libraries.`,
        waffle('Seen by this tree:63|Never seen:37'),
      ),
    ],
    [
      '',
      'A crowd is only wise if its members don’t all make the same mistake. Pick what makes the trees different.',
    ],
    [
      'A majority vote is right even when some of the voters are wrong.',
      'Trees that see different rows and different columns make different mistakes.',
    ],
  ),
  lesson(
    [
      page(
        'Fix what’s left',
        `A sculptor doesn’t carve a face in one go. First the rough shape, then the nose, then the wrinkles. Each pass looks at what’s still wrong and works on that.

[[Boosting]] builds a model the same way. It starts with a rough guess, trains a small tree on the *leftover errors*, adds it, and looks again.`,
        loop('Predict|See what’s left|Fit a small tree'),
      ),
      page(
        'Watch the error shrink',
        `Say a home is worth 300. The first guess is the average, 200. The leftover is 100. A small tree learns to predict part of it. Now the leftover is smaller, and the next tree works on that.

No tree ever sees the whole problem. Each one only sees what the others have left behind.`,
        story(
          'Guess the average=200. Still missing 100.|Tree 1 adds 50=250. Still missing 50.|Tree 2 adds 25=275. Still missing 25.|Tree 3 adds 12.5=287.5. And so on, a bit closer each time.',
        ),
      ),
    ],
    [
      page(
        'Why not fix it all at once?',
        `Each correction is multiplied by a small number, such as 0.1. It seems timid. Why not add the full correction and be done?

Because part of what’s left is noise. If you take a big step, you swallow the noise whole. With many small steps, only what several trees agree on adds up.`,
        dial(
          'Size of each correction, in %',
          '100|50|*10',
          (n) =>
            `At {}%, it takes **${n === 100 ? 1 : Math.ceil(Math.log(0.05) / Math.log(1 - n / 100))}** ${n === 100 ? 'tree' : 'trees'} to close 95% of the gap. ${n === 100 ? 'Fast, and it copies every quirk.' : n === 50 ? 'Still rather quick.' : 'Slow and careful.'}`,
        ),
      ),
      page(
        'When to stop adding trees',
        `A forest can grow forever. More voters never do any harm. Boosting is different. Each new tree chases what’s left, and at some point nothing is left but noise.

So you watch the validation error and stop when it turns. It’s the same trick as before, only that you’re counting trees and not epochs.`,
        lines(
          'Forest:9 6 5 4.6 4.4 4.3 4.3 4.3|Boosting:9 5.4 4 3.4 3.3 3.6 4.1 4.8',
          'Number of trees',
          'Error on new data',
        ),
      ),
    ],
    [
      page(
        'The quiet champion',
        `Neural networks get the headlines. For ordinary tables with rows and columns, boosted trees are often still the ones to beat. They train in minutes on a laptop and don’t mind messy columns.

If somebody asks you to predict which customers will leave, start there. You may never need anything else.`,
        lengths(
          'Boosted trees:3|Neural network:180',
          'minutes',
          'Typical time to train on a table with 100,000 rows. Your numbers will differ.',
        ),
      ),
    ],
    [
      '',
      'The estimate is at 7 and should be at 10. See where each update lands and measure how far off it is then.',
    ],
    [
      'In boosting, each new model learns what the previous ones still get wrong.',
      'A correction helps only if it lands closer to the target than before, so size matters.',
    ],
  ),
  lesson(
    [
      page(
        'A crowd or a relay',
        `You’ve seen two ways of turning many weak trees into one strong model. In a forest they work side by side and vote. In boosting they work in a line, each picking up where the last one stopped.

Both are called an [[ensemble]]. They attack different problems.`,
        versus(
          'Forest: Side by side; Deep trees that vote',
          'Boosting: One after another; Small trees that add up',
        ),
      ),
      page(
        'Which problem does each solve?',
        `A deep tree is jumpy: it follows every accident. Averaging many of them calms that down. A tiny tree is stiff: it misses most of the pattern. Adding many of them builds up the shape.

So a forest fights *variance* and boosting fights *bias*. That’s why one uses deep trees and the other shallow ones.`,
        tiles(
          'Forest=Starts with wild trees and averages the wildness away.|Boosting=Starts with trees that are too simple and stacks up their strengths.|A single tree=Easy to read. Usually beaten by both.',
        ),
      ),
    ],
    [
      page(
        'Time on the clock',
        `Because forest trees don’t wait for each other, you can give each processor its own. Ten processors, a tenth of the time. A chain of corrections can’t be split up like that.

In practice boosting is still quick, since its trees are tiny and the work *inside* each one can be shared.`,
        dial(
          'Processors',
          '1|*10|100',
          (n) =>
            `A forest of 100 trees, one minute each, takes **${100 / n}** ${100 / n === 1 ? 'minute' : 'minutes'} on {} ${n === 1 ? 'processor' : 'processors'}. A chain of 100 takes 100 minutes on any number of them, if each tree can’t be divided.`,
        ),
      ),
      page(
        'What you give up',
        `A single tree can explain itself. Five hundred can’t. You can still find out which columns they rely on, by shuffling one column and watching how much worse the predictions get.

It’s a useful trick for any model. If scrambling a column changes nothing, the model wasn’t using it.`,
        python(
          `# Rows: age, shoe size, did they buy?
rows = [(20, 38, 0), (25, 44, 0), (31, 40, 0), (48, 41, 1),
        (55, 39, 1), (63, 45, 1)]
scramble = "age"  # try "shoe size"

ages = [row[0] for row in rows]
if scramble == "age":
    ages = ages[::-1]  # now every age is in the wrong row

right = sum((age > 40) == bool(buys)
            for age, (_, _, buys) in zip(ages, rows))
print(right, "of 6 right with a scrambled", scramble)
print("the model", "needs it" if right < 6 else "doesn't use it")`,
          'Shuffle another column: set `scramble` to `"shoe size"`.',
          'scramble = "age" ~> scramble = "shoe size"',
          "doesn't use",
        ),
      ),
    ],
    [
      page(
        'Where to begin',
        `Try a single small tree first. It takes a second, and you’ll see at once whether the data makes any sense. Then a forest, which is hard to get wrong. Then boosting, if you need the last few points and have the patience to tune it.

Going in this order, you always know what the extra effort has bought you.`,
        steps('One small tree|A forest|Boosting'),
      ),
    ],
    [
      'Look at what each tree needs before it can begin. One kind has to wait for the others.',
      'Think of the sculptor. The trees come one after another, and each correction is made on purpose a bit smaller than it could be.',
    ],
    [
      'Bagged trees don’t need each other, so they can be trained at the same time.',
      'Boosting adds corrections one after another, each scaled by a learning rate.',
    ],
  ),
]
