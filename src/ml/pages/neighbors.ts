import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  balance,
  chips,
  choose,
  cloud,
  code,
  compare,
  dial,
  formula,
  labels,
  lesson,
  lines,
  live,
  machine,
  map,
  note,
  own,
  page,
  ruler,
  sim,
  story,
  talk,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const neighbors = [
  lesson(
    [
      page(
        'Ask next door',
        `You move to a new street and want to know whether the tap water is any good. You don’t need a theory about pipes. You ask the neighbors.

[[Nearest neighbors]] predicts like that. Find the stored examples that are most similar to the new case, and see what happened to them.`,
        cloud(
          '2 3 good|3 4 good|2.6 5.2 good|7 7 bad|8 6 bad|7.6 8.4 bad|3.6 3.2 ?',
          [],
          'East',
          'North',
        ),
      ),
      page(
        'There is no training',
        `This method doesn’t learn any numbers. It stores the examples, and that’s it. All the work happens later, when somebody asks a question and every example has to be compared with the new one.

So it’s the opposite of most models. Learning takes no time, and predicting gets slower with every example you add.`,
        dial(
          'Stored examples',
          '1000|*1000000|1000000000',
          (n) =>
            `With {} examples, at 10 nanoseconds for each comparison, one prediction takes **${n === 1000 ? '0.01 milliseconds' : n === 1e6 ? '10 milliseconds' : '10 seconds'}**.${n > 1e6 ? ' Time for an index.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'How many should you ask?',
        `One neighbor may be odd. So you ask a few and go with the majority. The number is called *k*, and you choose it. Move the square around the map and see who gets to vote.

An odd number avoids ties when there are two classes. That's the whole reason why you see 3, 5 and 7 so often. Near the border, one more voter can turn the result around, and deep inside a group it makes no difference.`,
        sim('groups', { mode: 'near', k: 1 }, 'Let at least seven neighbors vote.', 'k>=7'),
      ),
      page(
        'It can always show its reasons',
        `Ask a neural network why, and you’ll get a shrug. Ask this one, and it hands you the examples. *We think it’s this illness, because these three patients looked just like yours.*

A doctor can look at those three and agree or disagree. That’s sometimes worth more than two extra points of accuracy.`,
        talk(
          'Doctor: Why this diagnosis?|Model: These 3 patients were the closest|Doctor: The second one was a child. That doesn’t fit',
        ),
      ),
    ],
    [
      page(
        'It’s hiding in many places',
        `“Customers who bought this also bought…” is nearest neighbors. So is searching for photos that look like this one, and so is finding documents that are close in meaning.

In all of them the difficult part isn’t the voting. It’s deciding what *close* means, and that’s what most of this unit is about.`,
        chips('This photo|Closest 1|Closest 2|Closest 3', [0]),
      ),
    ],
    [
      'Nearest-neighbor methods have a simple belief: things that are close together are probably alike. So the first job is always to measure who’s close.',
      'Add neighbors two at a time and watch the count. Stop as soon as blue has more votes.',
    ],
    [
      'The closest examples decide, so distance is the only thing this method looks at.',
      'A few more neighbors can outvote one misleading example.',
    ],
    'Only 1 away.|3 away from you.|4 away from you.|7 away, so it comes last.',
  ),
  lesson(
    [
      page(
        'One loud neighbor',
        `You ask one neighbor about the new restaurant. He hated it. He also had a terrible day. If you ask five, his bad day matters less.

But don’t ask the whole city. Most people haven’t been there, or live so far away that their taste has nothing to do with yours. Somewhere between one and everyone is a good number.`,
        balance('Too few', 'Too many', 0),
      ),
      page(
        'Small k, nervous model',
        `With k = 1, each stored example rules over its own little territory. If one of them has a wrong label, a patch of the map is wrong.

As k grows, those islands disappear and the borders become smooth. Go on, and the borders are so smooth that small groups vanish entirely.`,
        choose('k = 1|k = 9|k = everyone', [
          'With {}, the map is full of little islands, one around every odd example.',
          'With {}, the islands are gone and the real border is visible.',
          'With {}, there’s no border at all. Every answer is simply the most common class.',
        ]),
      ),
    ],
    [
      page(
        'It’s the same old trade',
        `Small k is flexible and jumpy, large k is stiff and steady. You know this from before: variance on one side, bias on the other.

And the cure is the same as well. Try several values, look at the validation error, and take the lowest.`,
        dial(
          'k',
          '1|*7|51|401',
          (n) =>
            ({
              1: 'With k at {}, training error is 0%, since each row is its own nearest neighbor. New data: **18%**.',
              7: 'With k at {}, training error is 9% and new data gives **11%**. The best so far.',
              51: 'With k at {}, training error is 14% and new data gives **15%**. Small groups are fading.',
              401: 'With k at {}, both errors are around **38%**. It just says the most common class.',
            })[n] ?? '{}',
        ),
      ),
      page(
        'Should closer count more?',
        `Five neighbors vote, two from next door and three from the far end of the street. Should they count equally? You can let nearer ones weigh more, for example by dividing each vote by the distance.

That softens the choice of k, because the distant ones hardly matter anymore, even if you let them vote.`,
        compare(
          'One person, one vote=Near: 2 for blue. Far: 3 for coral. Coral wins.',
          'Weighted by distance=Near: 2 × 1 for blue. Far: 3 × 0.2 for coral. Blue wins, 2 to 0.6.',
          bars('Blue|Coral', [2, 3], 'Votes'),
          bars('Blue|Coral', [2, 0.6], 'Weighted votes'),
        ),
      ),
    ],
    [],
    [
      '',
      'Keep widening the circle. At some point the neighbors further away have the majority, for better or worse.',
    ],
    [
      'A slightly larger k shields you from a single wrong label.',
      'Ask too many neighbors and the distant ones outvote the close ones.',
    ],
  ),
  lesson(
    [
      page(
        'As the crow flies',
        `Your friend lives five blocks east and twelve blocks north. How far is that? On foot, seventeen blocks. For a crow, only thirteen.

The crow’s way is the [[Euclidean distance]]. You learned it in school as the Pythagorean theorem, and here it measures how different two *examples* are.`,
        formula('5²:east|+|12²:north|=|13²:the crow’s way'),
      ),
      page(
        'Examples as places',
        `How far is one customer from another? Treat each column as a direction. One has made 3 orders and is 25 years old, and the other has made 6 orders and is 29. The differences are 3 and 4.

You square them, add them and take the root. The result says how unlike these two people are, at least in those two columns.`,
        story(
          'Differences=3 orders and 4 years.|Square=9 and 16. No minus signs anymore.|Add=Together they make 25.|Root=The distance is 5.',
        ),
      ),
    ],
    [
      page(
        'A hundred directions',
        `Nobody can picture a hundred dimensions, and you don’t need to. The recipe stays the same: one difference per column, square them, add them all, take the root.

There’s a strange effect, though. With very many columns, everything ends up about *equally* far from everything else, and “nearest” loses its meaning.`,
        dial(
          'Columns of random numbers',
          '2|10|*100|1000',
          (n) =>
            `With {} columns, the nearest of 1,000 random points is about **${{ 2: 4, 10: 40, 100: 82, 1000: 94 }[n]}%** as far away as the average one.`,
        ),
      ),
      page(
        'Other ways to measure',
        `The straight line isn’t always what you want. A taxi has to follow the streets, so for a taxi it’s five plus twelve. For two documents, you’d rather compare the *direction* they point in than their length.

Changing the ruler changes who your neighbors are. So it’s a decision, and it belongs to you and not to the library.`,
        tiles(
          'Straight line=For a drone, or for measurements in the same unit.|Along the streets=Add the plain differences. One huge gap hurts less.|Same direction=For texts. A long article and a short one can be about the same thing.',
        ),
      ),
    ],
    [],
    [
      'Straight-line distance is the Pythagorean theorem in action. Take the difference in each direction, square both, add them, and take the root.',
      'Measure from the origin, so you can use the coordinates themselves. Square both, add, and compare with 25.',
    ],
    [
      'The straight-line distance comes from squaring the differences, adding them and taking the root.',
      'Points in quite different directions can be equally far away.',
    ],
  ),
  lesson(
    [
      page(
        'Elephants and mice',
        `Compare animals by weight in kilograms and by number of legs. An elephant and a hippo differ by 3,000 kilos and zero legs. A mouse and a spider differ by almost nothing and four legs.

By plain distance, the mouse and the spider are practically twins. The legs never had a chance, because the kilos come in thousands.`,
        versus(
          'Elephant and hippo: 3,000 kilos apart; 0 legs apart',
          'Mouse and spider: 0.02 kilos apart; 4 legs apart',
        ),
      ),
      page(
        'The unit decides',
        `Nothing about these points changes if you write one column in tons and not in kilograms. But in the distance, everything does. Here, left and right means nothing, yet it counts four times as much as up and down. So the neighbors come from all over the page.

It's a bit unsettling. The model's idea of *similar* depends on what somebody typed at the top of the column. When one column has much larger numbers than the others, it silently takes over.`,
        sim(
          'groups',
          { mode: 'near', k: 5, stretch: 4 },
          'The square sits among the yellow points, but blue wins the vote. Change only the importance of left and right, and get at least four yellow votes.',
          'votes<=1 k=5',
        ),
      ),
    ],
    [
      page(
        'Give every column a fair voice',
        `The usual cure is to [[standardize]] each column, so that all of them have the same average and the same spread. A gap of 1 then always means *one typical difference*, in every column.

You learn the average and the spread from the training rows only, as before.`,
        versus(
          'Raw numbers: Income: 12,000 apart; Age: 50 apart; Distance: 12,000.1',
          'Standardized: Income: 0.4 apart; Age: 2.5 apart; Distance: 2.53',
        ),
      ),
      page(
        'Equal isn’t always right',
        `Standardizing says that every column matters the same. Does it? If shoe size and blood pressure go into a heart model with equal weight, you may regret it.

You can stretch the important columns on purpose. Now you’re using the effect, and it’s no longer using you.`,
        python(
          `# pulse, a random number (both on the same scale)
patients = {"Bo": (0.1, 2.0), "Cy": (1.5, 0.2)}
you = (0.0, 0.0)
trust_noise = 1  # how much the random column counts, try 0

def distance(name):
    pulse, noise = patients[name]
    return (pulse ** 2 + trust_noise * noise ** 2) ** 0.5

for name in patients:
    print(name, round(distance(name), 1))
print("most similar:", min(patients, key=distance))`,
          'Turn the noise down: set `trust_noise` to `0`.',
          'trust_noise = 1 ~> trust_noise = 0',
          'most similar: Bo',
        ),
      ),
    ],
    [
      page(
        'Who needs it, and who doesn’t',
        `Anything that measures distance or puts a charge on weights cares about scale: nearest neighbors, clustering, regularized models, neural networks. Trees don’t, because they look at one column at a time.

If you’re unsure, scale. It rarely does harm, and forgetting it can quietly ruin everything.`,
        versus(
          'Needs scaling: Nearest neighbors; Clustering; Neural networks',
          'Doesn’t care: Decision trees; Forests; Boosted trees',
        ),
      ),
    ],
    [
      '',
      'Adding the same amount to everyone keeps all differences as they are. Stretching a single column doesn’t.',
    ],
    [
      'In a raw distance, the column with the largest numbers does nearly all the talking.',
      'Stretching one column can change who is nearest, while shifting it can’t.',
    ],
    'A gap of 12,000 swallows everything else.|A gap of 50 is next to nothing beside 12,000.|A gap of 4 disappears completely.',
  ),
  lesson(
    [
      page(
        'Walk in the middle of the path',
        `You’re on a narrow path with a ditch on both sides, in the dark. Where do you walk? In the middle, of course. There, a small stumble in either direction does no harm.

A boundary between two groups can be placed with the same caution. The empty space on each side is the [[margin]], and we want it as wide as possible.`,
        compare(
          'Close to one side=It separates the groups. One slightly unusual circle, and it’s wrong.',
          'In the middle=It separates the groups, with room to spare on both sides.',
          cloud('1.4 3 a|2.4 6 a|3 4.6 a|7 5 b|8 3 b|8.6 7 b', [[3.4, 0, 3.4, 10]], '', ''),
          cloud('1.4 3 a|2.4 6 a|3 4.6 a|7 5 b|8 3 b|8.6 7 b', [[5, 0, 5, 10]], '', ''),
        ),
      ),
      page(
        'Remember the first lesson?',
        `At the very start of this course, several lines separated the two groups, and there seemed to be no reason to prefer one. Now there is. New points will be a bit different from the old ones, so choose the line that can take the most.

The training points can’t tell you which line is right. This is an extra opinion that you bring along, and it usually turns out to be a good one.`,
        dial(
          'Boundary, with groups ending at 20 and 30',
          [20, 30, 23],
          (n) =>
            `At {}, there’s room for **${n - 20}** on the left and **${30 - n}** on the right. The tighter side has ${Math.min(n - 20, 30 - n)}.`,
        ),
      ),
    ],
    [
      page(
        'What if they overlap?',
        `In real data the groups mix a little. Then there’s no clean gap, and a rule that insists on one finds nothing at all.

So you allow a few points inside the margin, or even on the wrong side, and charge for each one. A higher price means fewer exceptions and a narrower street.`,
        choose('low|high', [
          'With a {} price for exceptions, the street is wide, and a few points stand on it. Calm, and a bit forgiving.',
          'With a {} price for exceptions, the street gets narrow in order to please every single point. Now one odd point can move it.',
        ]),
      ),
      page(
        'A wide street, a simple rule',
        `There’s another way to look at it. A narrow street can be squeezed between points at many different angles. A wide one can’t. It has far less freedom.

So asking for a wide margin is a kind of regularization. You’re picking the *simplest* of all the lines that work.`,
        python(
          `import random
margin = 1  # try 4

# New points land up to 3 away from where you expect them.
crossed = 0
for point in range(100):
    surprise = random.uniform(0, 3)
    crossed += surprise > margin

print(f"margin {margin}: {crossed} of 100 on the wrong side")`,
          'Take the wide street: set `margin` to `4`.',
          'margin = 1 ~> margin = 4',
          '/^margin 4: [0-9] of/',
        ),
      ),
    ],
    [],
    [
      'Many boundaries can separate two groups. The safest one keeps its distance from both, so that a slightly unusual point still lands on the right side.',
      'Same idea with other points. The best spot gives both sides the same amount of room.',
    ],
    [
      'The widest margin puts the boundary exactly in the middle of the gap.',
      'Only the closest point on each side matters for where the boundary goes.',
    ],
  ),
  lesson(
    [
      page(
        'Who holds up the tent?',
        `A tent has a lot of cloth and only a few poles. Pull out a pole, and it sags. Wrinkle the cloth in some corner, and nothing happens.

A boundary with the widest margin works like that. It rests on a few points, the closest ones on each side. Those are the [[support vectors|support vector]].`,
        cloud(
          '1 4 a|2 7 a|2.4 2 a|4 5 near|7 5.4 near|8 2.4 b|8.8 7 b|9.4 4.6 b',
          [[5.5, 0, 5.5, 10]],
          '',
          '',
        ),
      ),
      page(
        'Move the others all you like',
        `Take a point far from the border and drag it even further away. The boundary doesn’t notice. Take a point right at the border and push it a little, and the whole line shifts.

So the model is defined by its hardest cases. The easy ones only confirm what was clear already.`,
        dial(
          'Last point on the left, with the first on the right at 20',
          [4, 16, 10, 2],
          (n) =>
            `The closest point on the left is at {}, so the boundary goes to **${(n + 20) / 2}**. The other left points at 1, 2 and 3 have no say.`,
        ),
      ),
    ],
    [
      page(
        'A small model from big data',
        `Once it’s trained, you can throw away everything except the support vectors. From 50,000 rows, perhaps 800 are left, and the predictions are exactly the same.

It’s a pretty idea: most of your data was never needed to draw the line. You just couldn’t know which part beforehand.`,
        waffle('Not needed:98|Support vectors:2'),
      ),
      page(
        'And if a support vector is wrong?',
        `There’s a dark side. If the line depends on a few points at the border, a wrong label right there does real damage. A wrong label deep inside its own group does none.

So look at your support vectors. There aren’t many, and mistakes in them are the ones that cost you. A softer margin helps too, since no single point gets to insist.`,
        python(
          `blue, red = [1, 2, 3], [9, 11, 14]
wrong = 1  # a blue point that was labeled red, try 3

# The border sits between the last blue and the first red point.
blue_side = [p for p in blue if p != wrong]
nearest_red = min(p for p in red + [wrong] if p > max(blue_side))
print("border between", max(blue_side), "and", nearest_red)
gap = nearest_red - max(blue_side)
print("no gap left" if gap < 2 else "still a wide gap")`,
          'Mislabel the point at the border: set `wrong` to `3`.',
          'wrong = 1 ~> wrong = 3',
          'no gap left',
        ),
      ),
    ],
    [],
    [
      'Look for the blue point that stands closest to the coral ones. That’s the one the boundary has to worry about.',
      'Only the innermost pair counts. Put the separator halfway between those two, and don’t let the points further out distract you.',
    ],
    [
      'The points closest to the other group hold the boundary in place.',
      'Points far from the boundary can move around without changing it.',
    ],
  ),
  lesson(
    [
      page(
        'An island in the sea',
        `Draw a map of an island. The land is a blob in the middle, and there's water all around. Now separate land from water with one straight line. You can't. Whatever you try, you cut through both.

But ask *how far from the center?* and it's easy. That's what the squares of the two inputs add up to. The model still draws a straight line. It just draws it between new columns, and on your map that line is a circle.`,
        sim(
          'net',
          { data: 'circle', layers: [], inputs: [0, 1] },
          'Get 98% right by switching other inputs on. No hidden layers allowed.',
          'accuracy>=98 layers=0',
        ),
      ),
      page(
        'Lift it into the air',
        `Here’s another way to see it. Take the flat map and lift every point by its distance from the center. The land stays low, the water rises, and the map becomes a bowl.

Now you *can* separate them with something flat: slide a sheet of paper in between, at the right height. The extra column gave you a new direction to cut in.`,
        story(
          'Flat=Land in the middle, water around it. No line works.|New column=Add “squared distance from the center” as a height.|Lifted=Land sits at the bottom of the bowl, and water is up on the rim.|Cut=A flat sheet at height 4 separates them.',
        ),
      ),
    ],
    [
      page(
        'Who finds the right column?',
        `In this example, you looked at the map and had an idea. With thirty columns there’s no map to look at. You could add all squares and all products, and end up with hundreds of new columns.

That’s where the [[kernel]] comes in. It works out how similar two points *would* be with all those extra columns, without ever creating them.`,
        dial(
          'Original columns',
          '2|10|*30|100',
          (n) =>
            `From {} columns, you can make **${((n * (n + 1)) / 2).toLocaleString('en-US')}** squares and products of two.`,
        ),
      ),
      page(
        'Bending has a price',
        `A hidden layer can bend the border as well, and nobody has to find the right column first. With enough neurons it can draw almost any shape, including one that wraps itself neatly around each odd point.

This data has some wrong labels in it. So a border that gets everything right has learned the mistakes, too. If a simple border does almost as well, take the simple one.`,
        sim(
          'net',
          { data: 'noisy', layers: [8, 8], inputs: [0, 1] },
          'Take neurons away. Can you still get 90% with six or fewer?',
          'accuracy>=90 neurons<=6',
        ),
      ),
    ],
    [
      page(
        'The idea outlives the method',
        `Kernels were the big thing around the year 2000. Today neural networks have taken over many of their jobs. They follow the same thought: move the data into a new space, where a simple cut is enough.

The difference is that a network *learns* that space from the data. Nobody has to say “distance from the center”.`,
        machine('Tangled points', 'New space', 'A simple cut'),
      ),
    ],
    [
      'The groups differ in how far they are from the center, not in which direction. Which new column says that?',
      'Square both coordinates and add them. Compare the result with nine, which is three squared.',
    ],
    [
      'A circle around the center becomes a single cut once you add the distance as a feature.',
      'You can compare squared distances directly, without ever taking a root.',
    ],
  ),
  lesson(
    [
      page(
        'What “similar” rests on',
        `Everything in this unit rests on one idea: *close together means alike*. Neighbors vote because they’re close. Margins are measured in distance. Kernels are a fancy way of saying close.

So the most important choice comes before any model is involved. Which columns, on which scale, measured how?`,
        labels(
          'stack',
          'The answer=A vote or a boundary.|The distance=Straight line, street blocks, or direction.|The columns=What you measure, and in which unit. Everything above depends on this.',
        ),
      ),
      page(
        'When it breaks for no reason',
        `A model of this kind can fail overnight without anyone touching it. Somebody upstream switched from inches to centimeters. No error message appears, since a number is a number.

The neighbors are different people now, and the predictions are nonsense. Whenever a distance model suddenly acts up, check the units first.`,
        walk(
          'Monday=Height in meters: 1.72 and 1.80 are close together.|Tuesday=An update sends centimeters: 172 and 180.|Wednesday=Height now drowns out every other column.|Thursday=Someone finally looks at the raw data.',
        ),
      ),
    ],
    [
      page(
        'Check it cheaply',
        `You can catch this automatically. During training, note the typical range of each column. In use, compare. If *height* used to be between 1.4 and 2.1 and now it’s 172, raise an alarm and don’t predict.

It’s ten lines of code. They’ll save you a week at some point.`,
        code(
          'low, high = ranges["height"]\nif not low <= value <= high:\n    alert("height looks wrong", value)',
          [1],
          'From training, the range for height is 1.4 to 2.1.',
        ),
      ),
      page(
        'Which method when?',
        `Nearest neighbors are great to start with, and to explain. Maximum margin shines with little data and a clear gap. Both get tired when there are millions of rows.

If the columns are a mixed bag of units, categories and gaps, trees are usually less trouble.`,
        tiles(
          '300 rows, 20 clean measurements=A maximum-margin model is a good bet.|“Show me similar products”=Nearest neighbors, with an index for speed.|A messy table of customers=Boosted trees. They don’t care about scale.',
        ),
      ),
    ],
    [],
    [
      'Nothing about the objects has changed, only the unit in one column. Think about which part of a distance model cares about units.',
      'The support points have moved because of the new scale. Find the middle of the new gap.',
    ],
    [
      'A distance model depends on units, so scaling is the first thing to check when one of them changes.',
      'The widest margin is only the widest in the scale you’re using.',
    ],
  ),
]
