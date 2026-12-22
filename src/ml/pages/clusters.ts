import { bars } from '../../llm/model.ts'
import {
  balance,
  cards,
  chips,
  choose,
  cloud,
  dial,
  flip,
  formula,
  guess,
  lesson,
  lines,
  loop,
  page,
  race,
  ruler,
  steps,
  walk,
} from '../../read/model.ts'

export const clusters = [
  lesson(
    [
      page(
        'Is a tomato more like an apple or a potato?',
        `By color and shape, it’s an apple. By what you cook with it, it belongs with the potatoes. A child learning colors and a cook will give you different answers, and neither is confused.

Before a program can group anything, you have to settle what *similar* means. That choice shapes everything that follows.`,
        flip(
          'By looks=Tomato and apple: red, round, shiny.',
          'By use=Tomato and potato: both go into the soup.',
          chips('Tomato|Apple|Potato', [0, 1]),
          chips('Tomato|Apple|Potato', [0, 2]),
        ),
      ),
      page(
        'Columns decide who your friends are',
        `The program sees only the columns you give it. Group people by age and income, and you’ll get groups that differ in age and income. It sounds obvious, and it’s forgotten all the time.

So don’t be impressed when a [[clustering]] of customers by spending turns up “big spenders” and “small spenders”. You asked for that.`,
        choose('age|taste in music|both', [
          'Compare people by {} and a 70-year-old jazz fan sits next to a 70-year-old metal fan.',
          'Compare people by {} and that metal fan sits next to a teenager.',
          'Compare people by {} and it depends on how much you let each one count.',
        ]),
      ),
    ],
    [
      page(
        'How close is close?',
        `Even with a distance, you still need to say how much distance is too much. Two shops 300 meters apart are neighbors in the countryside. In a city center, there are forty others in between.

Set the limit small, and everyone is alone. Set it large, and everybody is one big happy group.`,
        dial('Neighbors if the gap is at most', [0, 10, 2], (n) => {
          const v = [1, 2, 4, 9, 11, 20]
          let g = 1
          for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] > n) g++
          return `Values 1, 2, 4, 9, 11 and 20. With a limit of {}, chains of neighbors form **${g}** ${g === 1 ? 'group' : 'groups'}.`
        }),
      ),
      page(
        'Things that have no numbers',
        `How far is *red* from *Oslo*? For words there’s no natural distance. You could count how many answers two people have in common. Or you could turn every word into a list of numbers that captures its meaning.

That second idea became one of the most useful tricks in the field. It’s what search engines and language models are built on.`,
        cards(
          'Two shopping baskets=Count what’s in both, and divide by everything that’s in either.|Two words=Turn each into a vector, and compare the directions.|Two strings of DNA=Count how many letters you’d have to change.',
        ),
      ),
    ],
    [],
    [
      'Only one column counts here. Leave the cities out of it, and compare how far apart the purchase counts are.',
      'Two customers are neighbors if their counts differ by two at most. Check the gap in each pair.',
    ],
    [
      'Similar always means similar in the columns you chose, and nothing beyond that.',
      'A distance and a limit together decide who counts as a neighbor.',
    ],
  ),
  lesson(
    [
      page(
        'Two ice cream trucks on a beach',
        `Two trucks park on a long beach. Everyone who wants ice cream walks to the nearer one. Nobody hands out assignments. The beach simply divides itself, right in the middle between the two.

That’s the first half of [[k-means]]. You place a few centers, and each point joins the one closest to it.`,
        ruler('20:Truck A|50:Border|80:Truck B', 'm'),
      ),
      page(
        'Measure, compare, join',
        `For every point, the program measures the distance to each center and picks the smallest. With a million points and ten centers, that’s ten million distances. It sounds like much, and a laptop does it in a blink.

It doesn’t matter how *much* closer one center is. A tiny bit is enough.`,
        dial(
          'A person stands at meter',
          [0, 100, 45, 5],
          (n) =>
            `From {}, truck A at 20 is **${Math.abs(n - 20)}** meters away and truck B at 80 is **${Math.abs(n - 80)}**. ${n < 50 ? 'Off to A.' : n > 50 ? 'Off to B.' : 'A tie. Flip a coin.'}`,
        ),
      ),
    ],
    [
      page(
        'Hard borders',
        `Two people sit next to each other, right at the border. One goes left and the other goes right. According to the program, they now belong to different groups, although they share a towel.

So don’t take the border too seriously. A point deep inside its cluster is a clear case. One near the edge could just as well be next door.`,
        flip(
          'What you get=Person 49 is in group A, person 51 in group B.',
          'What’s going on=Both are about 30 meters from both trucks. They’re neither.',
          bars('Person 49|Person 51', [100, 0], 'Belongs to group A', '%', 100),
          bars('Person 49|Person 51', [52, 48], 'How much it leans toward A', '%', 100),
        ),
      ),
      page(
        'Territories on a map',
        `With more centers, every one of them gets its own territory. All borders are straight lines, each halfway between two centers. It looks a bit like cracked mud.

That also shows what k-means can’t do. A group shaped like a ring or a banana will be cut into pieces, because no territory has that shape.`,
        guess(
          'Your data forms two long parallel stripes. What will k-means with two centers often do?',
          'Find the two stripes=Only if they’re far enough apart. Its territories don’t follow stripes.|*Cut both stripes in half=Yes, quite often. The left halves form one group and the right halves the other.|Refuse to answer=It never refuses. It always gives you k groups, sensible or not.',
        ),
      ),
    ],
    [],
    [
      'K-means repeats two steps. In the first, every point joins its nearest center. Measure both distances for each point, and take the shorter one.',
      'With two centers, the border is easy to find. Put it where both are equally far away.',
    ],
    [
      'Each point joins the center it’s closest to, even if that separates two neighbors.',
      'Between two centers, the border runs exactly through the middle.',
    ],
    '1 away from A, 8 away from B.|3 from A, 4 from B.|4 from A, 3 from B.|5 from A, 2 from B.',
  ),
  lesson(
    [
      page(
        'The trucks move',
        `The driver looks at where the customers come from. Most walk over from the right. So tomorrow the truck parks a bit further to the right, in the middle of the people who came.

That’s the second half of [[k-means]]. Each center moves to the average of its members. The new spot is called the [[centroid]].`,
        flip(
          'Morning=The truck is at 20. Its customers come from 25, 30 and 35.',
          'Next day=It parks at 30, right in the middle of them.',
          ruler('20:Truck|25:a|30:b|35:c', 'm'),
          ruler('25:a|30:Truck|35:c', 'm'),
        ),
      ),
      page(
        'Then everybody chooses again',
        `The trucks have moved, so some people are now closer to the other one. They switch. That changes the middle, so the trucks move again, and so on.

After a few rounds nobody switches anymore. The program is finished. It usually takes ten or twenty rounds, even with a lot of data.`,
        walk(
          'Place=Centers at 2 and 4. The points are 1, 2, 3, 10, 11 and 12.|Join=1, 2 and 3 go to the first center, the rest to the second.|Move=The centers go to 2 and 11.|Join again=Nobody switches. Done after one round.',
        ),
      ),
    ],
    [
      page(
        'Why it always ends',
        `Each step can only help. When a point switches, it moves to a closer center. When a center moves to the average, the total squared distance goes down. It can’t go down forever, so at some point it stops.

That guarantees you’ll get *an* answer. It doesn’t guarantee you’ll get the best one, as you’ll see in the next lesson.`,
        loop('Everyone joins the nearest|Centers move to the middle'),
      ),
      page(
        'Outliers pull',
        `The average listens to everyone, including the one person at the far end of the beach. A single far-off point can drag the center to a place where nobody is.

If that happens, look at the point first. Perhaps it’s a mistake in the data. Or it’s a group of its own.`,
        dial(
          'Members at 10, 12, 14 and',
          [16, 96, 16, 10],
          (n) =>
            `With the last one at {}, the center sits at **${(36 + n) / 4}**. ${n < 30 ? 'Right among its members.' : 'Nobody lives there.'}`,
        ),
      ),
    ],
    [
      page(
        'Where you’ve met this before',
        `Remember the best single guess under squared loss? It was the average. K-means is that same idea, once per group.

So it’s fair to say that it stores a big dataset as a few averages. People really use it that way. To shrink an image, you can group its colors and keep only sixteen of them.`,
        race(
          'All colors:24|Sixteen colors:4',
          'MB',
          'A picture with 8 million pixels, at 24 bits for each and at 4 bits. The little color list needs almost no space.',
        ),
      ),
    ],
    [
      '',
      'New members, new middle. Slide the center to where the total of the squared distances is smallest.',
    ],
    [
      'A center moves to the average of its members, even if no member is there.',
      'The average is the spot with the smallest total of squared distances.',
    ],
  ),
  lesson(
    [
      page(
        'It depends on where you start',
        `You drop two trucks on the beach at random. If both land at the left end, they’ll share the people on the left between them, and it takes long until one of them wanders off to the right. If at all.

K-means only ever makes small improvements. From an unlucky start, it can settle on something that’s clearly not the best.`,
        flip(
          'Lucky start=Centers land in different groups. Each one gets its own.',
          'Unlucky start=Two centers share one group, and a third center has to cover two.',
          cloud(
            '1.6 2 a|2.4 2.6 a|2 1.4 a|5 8 b|5.6 7.4 b|4.6 7.4 b|8.4 2.4 c|7.8 1.6 c|8.8 1.4 c',
            [],
            '',
            '',
          ),
          cloud(
            '1.6 2 a|2.4 2.6 b|2 1.4 a|5 8 c|5.6 7.4 c|4.6 7.4 c|8.4 2.4 c|7.8 1.6 c|8.8 1.4 c',
            [],
            '',
            '',
          ),
        ),
      ),
      page(
        'Just try again',
        `There’s an easy cure. Run it ten times from different starting points and keep the result with the lowest cost. It’s cheap, and most libraries do it for you.

A better start helps as well. Pick the first center at random, and then prefer points that are *far away* from the centers you already have.`,
        dial(
          'Chance that one run goes well, in %',
          [10, 90, 30, 10],
          (n) =>
            `If a single run succeeds {}% of the time, ten runs give you at least one good result **${Math.round(100 * (1 - (1 - n / 100) ** 10))}%** of the time.`,
        ),
      ),
    ],
    [
      page(
        'Lowest cost isn’t the same as truth',
        `The cost says how tightly the points sit around their centers. It says nothing about whether the groups *mean* anything. Sprinkle dots at random, ask for four clusters, and you’ll get four neat ones.

The program always finds what you asked for. Whether there was anything to find is your question to answer.`,
        guess(
          'You run k-means with k = 4 on completely random dots. What comes out?',
          'An error message=It has no way of knowing that the dots mean nothing.|One big cluster=You asked for four, so you’ll get four.|*Four tidy clusters=Yes. They look fine on a slide, and they’re meaningless.',
        ),
      ),
      page(
        'Do they come back?',
        `Real groups are stubborn. Leave out a tenth of the rows, change the start, run it again, and they’re still there. Accidental ones fall apart and form differently every time.

And don’t look at the *numbers* of the groups. What’s called cluster 1 today can be called cluster 3 tomorrow, with the same people in it.`,
        walk(
          'Run 1=Group 1 is the night shoppers, group 2 the gift buyers.|Run 2=Now group 2 is the night shoppers. Same people, other number.|Leave out 10%=The night shoppers are still there, 94% of them the same.|Another seed=And again. This one you can believe.',
        ),
      ),
    ],
    [],
    [
      'Both runs did the same job with different luck at the start. The cost measures how far points are from their centers.',
      'Before you tell anyone about your clusters, find out whether they’d show up again. Pick the steps that would tell you.',
    ],
    [
      'A different start can lead to a different result, and a lower cost means a tighter fit.',
      'Groups are worth trusting if they come back when you repeat the run.',
    ],
  ),
  lesson(
    [
      page(
        'How many drawers?',
        `You’re sorting a kitchen. One drawer for everything is no help. One drawer per fork is no help either. Somewhere in between, the drawers are about right, and nobody can prove that five is better than six.

K-means can’t tell you how many groups there are. You have to say so before it starts.`,
        balance('One drawer', 'Fifty drawers', 0),
      ),
      page(
        'Why the cost can’t decide',
        `More centers always mean shorter walks. Put a truck in front of every single person, and the total distance is zero. Perfect, and completely pointless.

So the lowest cost always belongs to the largest k. If you let the cost choose, you’d end up with one group per point.`,
        choose('1 truck|3 trucks|60 trucks', [
          'With {} for 60 people, the average walk is 25 meters.',
          'With {}, the average walk is 8 meters. A big step forward.',
          'With {}, nobody walks at all, and you own 60 trucks.',
        ]),
      ),
    ],
    [
      page(
        'Look for the bend',
        `Plot the cost for k = 1, 2, 3 and so on. At first each new center saves a lot, because it takes over a real group. Later it only cuts an existing group in two and saves little.

The bend between those two parts is the [[elbow]]. Often it’s clear. Sometimes the curve is so smooth that three people see three different elbows.`,
        lines(
          'Clear bend:95 42 14 11 9 7.6 6.6|No bend:95 74 58 45.6 36 28.4 22.4',
          'Number of groups',
          'Cost',
        ),
      ),
      page(
        'Ask what it’s for',
        `In the end, usefulness decides. If a marketing team can write four different letters, four groups is a good number. Eleven groups, however well they fit, will end up in a drawer.

Smaller numbers also give each group more members, so the averages are steadier and the groups are easier to describe.`,
        guess(
          'The elbow is at 5, but nobody can explain the difference between groups 4 and 5. What do you do?',
          'Keep 5, the plot says so=The plot gives a hint, not an order.|*Use 4=Good choice. If you can’t tell two groups apart, nobody will treat them differently.|Try 12=Then you’ll have more groups that nobody can explain.',
        ),
      ),
    ],
    [
      page(
        'Not every point needs a group',
        `K-means puts every point somewhere, even the oddballs. Other methods are more relaxed. They look for crowded areas and leave the loners alone.

If you’re after fraud or broken sensors, those loners are what you want. A method that forces them into the nearest group would be hiding the best part.`,
        cloud(
          '1.4 3 crowd|2.6 3.8 crowd|1.8 4.6 crowd|2.8 2.4 crowd|6.6 6.4 busy|8 7.2 busy|6.8 8 busy|7.6 5.6 busy|8.6 1.6 loner|1.4 8.8 loner',
          [],
          '',
          '',
        ),
      ),
    ],
    ['', 'Fewer groups fit the data less tightly, and there are good reasons to want them anyway.'],
    [
      'The cost always falls with more clusters, so look for where it stops falling fast.',
      'The right number of groups is the one people can use and that stays stable.',
    ],
  ),
  lesson(
    [
      page(
        'Shadows on the wall',
        `Hold a mug in front of a lamp. From the side, the shadow has a handle. Turn it a little, and the handle is gone, so the shadow could belong to a glass.

The mug hasn’t changed. You just lost one [[dimension]], and with it some of the difference between a mug and a glass. In data, such a shadow is called a [[projection]].`,
        flip(
          'The data=Two groups, one high and one low. Nobody would mix them up.',
          'Its shadow on the floor=Keep only the left-to-right part, and the two groups fall together.',
          cloud('2 8 a|3 7.4 a|4 8.4 a|2.4 2 b|3.4 2.8 b|4.4 1.8 b', [], 'x', 'y'),
          cloud('2 0.4 a|3 0.4 a|4 0.4 a|2.4 0.4 b|3.4 0.4 b|4.4 0.4 b', [], 'x', ''),
        ),
        2,
      ),
      page(
        'Why throw anything away?',
        `Because nobody can look at forty columns. On a screen you’ve got two directions, so to *see* your data you need to squeeze it into two.

It helps programs as well. Fewer columns mean less to store and less noise to memorize. The question is which shadow to choose.`,
        dial(
          'Columns',
          '2|*10|40',
          (n) =>
            `With {} columns, there are **${(n * (n - 1)) / 2}** different pairs you could plot. ${n === 40 ? 'Nobody looks at that many pictures.' : n === 10 ? 'You could, on a slow afternoon.' : 'Just one picture. Easy.'}`,
        ),
      ),
    ],
    [
      page(
        'What gets lost',
        `Points that are close in the shadow may be far apart in reality. The reverse can’t happen with this kind of shadow. If two points are far apart on the wall, they really are.

So trust the gaps and be careful with the crowds. Two groups on top of each other in a plot may be perfectly separate in a direction you can’t see.`,
        guess(
          'In a two-dimensional plot of your data, two groups overlap completely. What do you know?',
          'They can’t be told apart=Only in these two directions. There may be thirty others.|*They overlap in this view=That’s all. Another angle may show them clearly separated.|The data is bad=The data is fine. You’re looking at its shadow.',
        ),
      ),
      page(
        'Choose the angle with care',
        `If you photograph a pencil from the tip, you’ll see a dot. From the side, you’ll see a pencil. The best view is the one in which it looks as *long* as possible.

The same goes for data. Keep the directions in which the points differ a lot, and drop those in which they’re nearly all the same.`,
        bars(
          'Height|Weight|Number of heads',
          [28, 41, 0],
          'How much people differ in each column. One of these is easy to drop.',
        ),
      ),
    ],
    [],
    [
      '',
      'This time only y survives. Look for the pairs whose second numbers match, because those can’t be told apart anymore.',
    ],
    [
      'When you drop a direction, points that differed only there become the same.',
      'Which pairs collapse depends on which direction you keep.',
    ],
    'They differed only in the part you threw away.|Their whole difference is in x, and x stays.|Part of the distance was in y, and that part is gone.',
  ),
  lesson(
    [
      page(
        'Find the longest view',
        `Measure the height and the arm span of a hundred people. The points form a long, thin cloud that runs diagonally, since tall people have long arms.

You need two numbers for each person. But nearly everything interesting happens *along* the cloud. One number, how far along it someone is, would do almost as well.`,
        cloud(
          '1.4 1.8 person|2.6 2.4 person|3.4 3.8 person|4.6 4.4 person|5.4 5.8 person|6.6 6.2 person|7.4 7.8 person|8.6 8.2 person',
          [[0, 0, 10, 10]],
          'Height',
          'Arm span',
        ),
      ),
      page(
        'Turn until it’s widest',
        `That direction has a name, the first [[principal component]]. You can find it by turning a ruler and looking at how far the shadows of the points spread along it. Stop where the spread is widest.

In practice, [[PCA]] gets there with a formula. But the picture of turning a ruler is exactly right.`,
        dial(
          'Angle of the ruler, in degrees',
          [0, 90, 0, 15],
          (n) =>
            `At {} degrees, the ruler captures **${Math.round(50 + 49 * Math.sin((2 * n * Math.PI) / 180))}%** of the spread. ${n === 45 ? 'That’s the best angle.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Then the next one',
        `The second component is the widest direction that stands at a right angle to the first. Then a third, and so on. Each of them captures less than the one before.

Often the first few hold nearly everything. Then you keep those, drop the rest, and hardly lose a thing.`,
        bars(
          '1st|2nd|3rd|4th|5th|6th',
          [61, 24, 9, 3, 2, 1],
          'Share of the spread. The first three hold 94%.',
          '%',
        ),
      ),
      page(
        'Widest isn’t always best',
        `PCA looks for spread and knows nothing about your question. Suppose you want to tell two kinds of apples apart, and they differ only in a small detail that hardly varies.

PCA may throw that detail out as unimportant and keep the size, which varies a lot and tells you nothing.`,
        flip(
          'What PCA keeps=The long direction. Both kinds look the same along it.',
          'What you needed=The short direction. There, the two kinds separate cleanly.',
          cloud(
            '1 4.2 a|3 4.3 a|5 4.1 a|7 4.2 a|9 4.3 a|2 5.8 b|4 5.7 b|6 5.9 b|8 5.8 b',
            [[0, 5, 10, 5]],
            'Size',
            'Detail',
          ),
          cloud(
            '1 4.2 a|3 4.3 a|5 4.1 a|7 4.2 a|9 4.3 a|2 5.8 b|4 5.7 b|6 5.9 b|8 5.8 b',
            [[5, 0, 5, 10]],
            'Size',
            'Detail',
          ),
        ),
      ),
    ],
    [
      page(
        'Scale first, name later',
        `Two warnings. Because it looks at spread, a column in dollars will beat a column in years every time, so standardize before you begin.

And a component is a mixture. *0.4 × age + 0.3 × income − 0.2 × visits* has no natural name. People like to call it “lifestyle” or something. That’s a story they’re telling, and it isn’t in the data.`,
        formula('0.4 × age|+|0.3 × income|−|0.2 × visits|=|1st component'),
      ),
    ],
    [
      'Picture the points on the page. In which direction would you lay a ruler so that they spread out along it the most?',
      'An axis has no front and no back. Look for vectors that lie on the same line through the origin.',
    ],
    [
      'The first principal component points where the data spreads out the most.',
      'Flipping the sign of a component doesn’t change the axis it describes.',
    ],
  ),
  lesson(
    [
      page(
        'What this unit gave you',
        `No labels, no answer key, and still a lot to discover. You’ve grouped points by distance, moved centers around, looked for elbows, and cast shadows of data with too many columns.

One thing runs through all of it: somebody had to decide what *similar* means and what *important* means. The program did the rest.`,
        steps(
          'Choose the columns|Choose the distance|Find groups or directions|Check that they’re real',
        ),
      ),
      page(
        'The center depends on the price',
        `In k-means, a center is an average because we count *squared* distances. Count plain distances, and the center becomes the median. Same data, same idea, another middle.

That’s worth remembering whenever you hear the word *typical*. Typical salary, typical house price, typical delay: ask which middle they’ve used.`,
        choose(
          'squared|plain',
          [
            'Values 1, 5 and 30, with {} distances: the best center is **12**.',
            'Values 1, 5 and 30, with {} distances: the best center is **5**.',
          ],
          (i) => ruler(i ? '1:a|5:Center|30:c' : '1:a|5:b|12:Center|30:c', ''),
        ),
      ),
    ],
    [
      page(
        'From groups to decisions',
        `Groups are only interesting if you’d *do* something different for each of them. Try writing down one action per group. If you can’t, you’ve made a pretty picture.

It’s also a good moment to check who ended up where. A group that turns out to be “everyone over 60” may be useful, and may also be something you aren’t allowed to act on.`,
        cards(
          'Buys only at night=Send the newsletter at 9 p.m. and see whether it works.|Has returned half of everything=Ask why. Perhaps the size chart is wrong.|“Cluster 4”=If nobody can name it, nobody will use it.',
        ),
      ),
      page(
        'Finding the odd one out',
        `You can turn the whole thing around. Once you know where the groups are, anything far from all of them is unusual. That’s one way to notice a stolen credit card or a pump that’s about to fail.

Nobody had to label a single failure for this. It just isn’t like anything you’ve seen.`,
        dial(
          'Distance to the nearest group',
          [0, 10, 3],
          (n) =>
            `A distance of {}: ${n < 4 ? '**nothing special**. Most cases look like this.' : n < 7 ? '**a bit odd**. Have a look when there’s time.' : '**very odd**. It could be a fault, a fraud, or simply something new.'}`,
        ),
      ),
    ],
    [],
    ['', 'Now pay the plain distance and not its square. You’ve met the point that wins in that case.'],
    [
      'An extreme value drags the mean a long way, and the median hardly moves.',
      'With plain distances, the best center is the middle value.',
    ],
  ),
]
