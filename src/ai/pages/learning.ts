import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  cheat,
  wire,
  links,
  venn,
  stack,
  formula,
  table,
  cloud,
  lines,
  columns,
  loop,
  compare,
  lengths,
  steps,
} from '../../read/model.ts'

export default {
  1145: lesson(
    [
      page(
        'How do you describe a chair?',
        `Four legs? Office chairs have one. A backrest? What about stools? You can sit on it? You can sit on a rock, too. After twenty minutes, you have a long list of rules with a hole in each one, and a three-year-old still does better.

You recognize a chair right away, but you can't write down how. That's where rules come to an end. If you can't explain it but have plenty of examples, let the machine learn from *those*.`,
        cloud(
          '2 7 A|3 8 A|2.6 6.2 A|3.6 7 A|4.2 8.2 A|7 3 B|8 2 B|7.6 4 B|6.6 1.8 B|5 5.4 A|5.7 4.8 B',
          [],
          'Somewhere in between, chairs turn into something else',
          '',
        ),
      ),
      page(
        'Rule or example?',
        `Neither of them is better in general. It depends on what you know, and on what goes wrong if there's a mistake. Try a few tasks.`,
        choose('taxes|handwriting|an emergency brake|movie tips', [
          'For {}: **rules**. They’re in the law, and every step has to be explained.',
          'For {}: **examples**. Nobody can write down what makes a 7, but there are millions of them.',
          'For {}: **both**. Examples to recognize a person, and a fixed rule that says: then brake.',
          'For {}: **examples**. If one is off, it only costs somebody a boring evening.',
        ]),
      ),
    ],
    [
      page(
        'What counts is the exam, not the homework',
        `A student learns all the old exams by heart, and fails on the first new question. A machine can do the same. It's called [[overfitting]]: perfect on the examples it knows, and hopeless on everything else.

So you put some of the examples aside *before* you start. The machine never gets to see them. In the end, only the result on those counts. Whoever looks at them early is only fooling themselves.`,
        lines('Known:60 75 85 92 97 100|New:58 72 80 83 79 72', 'Practice', '% right'),
      ),
      page(
        'How many examples to put aside?',
        `If you put too few aside, the exam is a matter of luck. If it's too many, there's not enough left to learn from. Say you have 1,000 examples.`,
        dial('Put aside, in percent', [1, 60, 20, 1], (n) => {
          const k = n * 10,
            e = Math.round((196 * Math.sqrt(0.09)) / Math.sqrt(k))
          return `With {}% put aside, the exam has ${k} questions. A result of 90% can be off by **±${e} points**, and ${(1000 - k).toLocaleString('en-US')} examples are left to learn from.${n < 5 ? ' That’s just luck.' : n > 40 ? ' That’s a waste of examples.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Four ways to get a program to do something',
        `In this course, you've seen four of them. You could *search*: try out ahead of time where each step leads. You could *write down* what you know, as rules or arrows. You could *calculate* with doubts and prices. Or you let it *learn*.

This unit is about learning, and then about the most important question of all: which one do you choose, and when? Spoiler: good systems nearly always combine two or three.`,
        cheat(
          'Which way?',
          'Search: You know the rules of the world, and there’s time to think|Rules: You can explain it, and it has to be justified|Calculate: You know the chances and the prices|Learn: You can’t explain it, but have plenty of examples',
        ),
      ),
    ],
  ),
  1146: lesson(
    [
      page(
        'One neuron, one line',
        `Should you go to the beach today? Sunshine counts a lot in favor, wind a bit against. Add it up, and if it's enough, you go. That's all a [[neuron]] does: multiply each input with a [[weight]], add everything up, and see if it's above a limit.

Draw it, with sunshine to the right and wind upward, and the limit is a *straight line*. On one side beach, on the other side couch. A single neuron can't do anything else.`,
        cloud(
          '7 2 A|8 4 A|6 1 A|9 5 A|8 1 A|2 6 B|3 8 B|4 6 B|1 3 B|5 8 B',
          [[2.4, 0, 8.4, 10]],
          'Sunshine',
          'Wind',
        ),
      ),
      page(
        'Turn one weight',
        `The weights decide where the line runs. Sun counts 2 per hour. Change how much the wind counts, on a day with 4 hours of sun and wind force 3.`,
        dial('Weight of the wind', [-4, 0, -1, 1], (w) => {
          const sum = 8 + 3 * w
          return `4 × 2 + 3 × ({}) = ${sum}. The limit is 3. ${sum > 3 ? '**Off to the beach!**' : '**You stay on the couch.**'}${w === 0 ? ' The wind doesn’t matter to you at all.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Learning means nudging the line',
        `Nobody has to set the weights. Start with random ones and show it an example. If it's right, leave everything as it is. If it's wrong, shift each weight a little in the direction that would've been better. Then the next example.

That's what the [[perceptron]] did in 1958, a machine that filled a whole room. The newspapers wrote that it would soon walk, talk and be aware of itself. It could draw one line.`,
        loop('Show an example|Compare|Nudge the weights|Next one'),
      ),
      page(
        'Watch the line move',
        `Here's one correction in slow motion. The example is a sunny, windy day, and the person did go to the beach.`,
        walk(
          'Before=Sun counts 1, wind −1. The limit is 0.|Example=Sun 3, wind 4. That adds up to −1, so “couch”.|Wrong!=The person went to the beach. The sum should’ve been higher.|Nudge=Both weights go up a bit: sun to 1.3, wind to −0.6.|Again=3.9 − 2.4 = 1.5. Now it says “beach”. The line has moved past the point.',
        ),
      ),
    ],
    [
      page(
        'Some things can’t be split with a line',
        `Picture a light with two switches, one at each end of the hallway. It's on if *one* of them is up, but not if both are. Draw the four cases, and try to separate them with a straight line. It doesn't work. No weights in the world can do it.

In 1969, a book proved this in detail, and the money for research dried up for years. And yet, the solution was close by: don't take one neuron, but several in a row.`,
        table('Switch 1, Switch 2, Light/down, down, off/up, down, on/down, up, on/up, up, off'),
      ),
    ],
  ),
  1147: lesson(
    [
      page(
        'Many straight lines make a curve',
        `Cut the corners off a square, then the new corners, and so on. It gets rounder and rounder. A neural network does the same thing. The neurons in the first [[layer]] each draw a line, and the next one puts them together: “inside, if you're on the right side of all of them.”

Three lines are enough to fence in a round island. With more neurons, the fence gets smoother. And with more layers, you get shapes made of shapes.`,
        cloud(
          '5 5 A|4.4 5.6 A|5.6 5.4 A|5 4 A|4.6 4.6 A|1 5 B|1.6 8.6 B|3 1 B|7 1.2 B|9 4.6 B|8.4 8.4 B|5 9.4 B|2.2 3 B',
          [
            [0.4, 1.4, 6.4, 10],
            [9.6, 1.4, 3.6, 10],
            [0, 2.6, 10, 2.6],
          ],
          'Three lines fence in the blue dots',
          '',
        ),
      ),
      page(
        'What each layer sees',
        `In networks for pictures, you can look at what each layer reacts to. Nobody told them to share the work like this. It just turned out that way.`,
        parts(
          'row',
          'Layer 1=Edges and spots of color. That’s all.|Layer 3=Textures and corners: fur, grids, letters.|Layer 5=Parts: an eye, a wheel, an ear.|The end=The whole thing: a dog, 94%.',
        ),
      ),
    ],
    [
      page(
        'Whose fault was it?',
        `The network says “cat”, and it was a dog. Which of the million weights is to blame? For the last layer, that's easy to see. For the first one, it isn't.

The trick is to pass the blame backward. The last layer asks: who told me that? And passes on a share to each, by their weight. Those ask the ones before them. That's [[backpropagation]]. In a single run from back to front, every weight learns in which direction it should move.`,
        steps('Picture|Layer 1|Layer 2|Says cat|Was a dog'),
      ),
      page(
        'A few numbers, or billions',
        `Each neuron is connected with all of those in the layer before it. So the number of weights grows fast. Change the width of a network with 100 inputs, two layers and one output.`,
        dial(
          'Neurons per layer',
          '3|10|*30|100|1000',
          (n) =>
            `With {} per layer, there are **${(100 * n + n * n + n + 2 * n + 1).toLocaleString('en-US')} weights** to set.${n === 1000 ? ' And that’s still a small network. Big language models have hundreds of billions.' : n === 3 ? ' You could almost do that by hand.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Bigger isn’t automatically better',
        `A bigger network can draw finer fences. If there are only a few examples, it fences in each one separately, along with every mistake in them. That's overfitting again.

There are things you can do about it. More examples are the best medicine. You can also stop early, make big weights expensive, or switch off some of the neurons at random during practice, so that none of them relies on another.`,
        compare(
          'Just right=The fence runs smoothly around the group. Two outliers stay outside.',
          'Too much=The fence takes a detour for each outlier. The next new point lands on the wrong side.',
        ),
      ),
    ],
  ),
  1148: lesson(
    [
      page(
        'Where’s the cat?',
        `A photo with a million dots, and a network that connects each dot with each neuron. A thousand neurons, a billion weights, and that's only the first layer. Even worse: if it learned the cat at the top left, it doesn't recognize it at the bottom right. For the network, those are completely different dots.

But an edge is an edge, wherever it is. So let's take a *small* window and slide it over the whole picture.`,
        lengths(
          'Each dot with each neuron:1000000000|One window, 3 by 3:9',
          'weights',
          'For a photo with a million dots',
        ),
      ),
      page(
        'Nine numbers that find an edge',
        `The window looks at 3 × 3 dots. Each gets multiplied by a number and everything's added up: minus on the left, plus on the right. Slide it along a row with a dark wall in it.`,
        walk(
          'On the meadow=Everything’s 0 on the left and right. Sum: 0.|At the edge of the wall=Left 0, right 1. Three rows of that: 0 + 3 = 3. It lights up!|In the middle of the wall=Left 1, right 1. −3 + 3 = 0. Dark again.|At the other end=Left 1, right 0. −3. An edge the other way around.|The result=A new picture that shows nothing but upright edges.',
        ),
      ),
    ],
    [
      page(
        'Windows on windows',
        `The next layer slides its windows over the *result* of the first one. There, it finds upright and flat edges next to each other, so a corner. The one after that finds corners in a certain arrangement: a window, a door, an ear.

This is a [[convolutional network]]. Nobody writes down the nine numbers. They're weights, and they're learned like all others. In 2012, such a network beat all rivals in a big picture contest by a huge margin, and everything took off from there.`,
        stack('A house|A window, a door|Corners|Edges|Dots'),
      ),
      page(
        'How far can it see?',
        `One window only sees 3 dots across. But each layer looks at the layer before it, so its view gets wider and wider.`,
        dial(
          'Layers',
          [1, 20, 3],
          (n) =>
            `After {} layer${n === 1 ? '' : 's'}, one neuron sees **${2 * n + 1} × ${2 * n + 1} dots** of the original.${n < 3 ? ' That’s enough for an edge.' : n < 10 ? ' That’s enough for an eye.' : ' That’s enough for a small face.'} And it takes just 9 weights per layer.`,
        ),
      ),
    ],
    [
      page(
        'What moves with it, and what doesn’t',
        `The window is a piece of knowledge that you put in: *neighbors belong together, and it doesn't matter where something is*. That's true for photos, for sound and for weather maps. It's wrong for a table with age, income and shoe size. Those columns have no neighbors.

Whoever puts the right knowledge into the shape of a network needs far fewer examples. The rest, it learns by itself.`,
        versus(
          'Has neighbors: Photos; Sound; Weather maps; X-rays',
          'Has none: Customer data; Lab results; A row of answers to questions',
        ),
      ),
    ],
  ),
  1149: lesson(
    [
      page(
        'A feeling, and then a check',
        `How does a good chess player think? They don't go through 200 million positions per second. They look at the board, and three moves come to mind. They then think those through carefully.

The first part is instinct, built from thousands of games. The second is search. For decades, computers could only do the second one. Then somebody combined them, and it became the best player that's ever existed.`,
        lengths(
          'Stockfish:70000000|AlphaZero:80000',
          'positions per second',
          'The one that looked at less won the match',
        ),
      ),
      page(
        'Two questions for the network',
        `The network looks at a board and answers two questions. They replace exactly the two things that make search so expensive.`,
        parts(
          'row',
          'Which moves look good?=Search only has to follow a handful of them, instead of all 35 in chess or 250 in Go. The tree gets thin.|Who’s winning?=It no longer has to play to the end. The network estimates it. The tree gets short.',
        ),
      ),
    ],
    [
      page(
        'Its own teacher',
        `Where do the examples come from? It plays against itself. Search makes the network's gut feeling better: after thinking about it, it knows more than at first glance. So the network practices on whatever came out of the thinking.

So the feeling gets better, which makes the search better, which makes the feeling better. It started with nothing but the rules, and after a few hours, it played better than anyone who'd ever written a chess book.`,
        loop('Gut feeling|Think ahead|Know better|Practice that'),
      ),
      page(
        'The stone on the fifth line',
        `In March 2016, AlphaGo played against Lee Sedol, one of the best Go players in the world. In the second game, it made a move that commentators took for a mistake.`,
        walk(
          'The move=A stone on the fifth line, far away from everything. No professional plays like that.|Instinct=Its network, trained on human games, gave it a chance of 1 in 10,000 that a person would play there.|Thinking ahead=The search found that it was strong anyway.|Afterward=The stone turned out to be in just the right place. AlphaGo won the game, and the match 4 to 1.|Lee Sedol=Won the fourth game with a move that was just as unlikely.',
        ),
      ),
    ],
    [
      page(
        'Where else this pair works',
        `“Guess first, then check” isn't only for games. A program suggests how a protein might fold, and the calculation checks it. A language model writes three solutions, and a test runs them. A route planner has a feeling for which roads matter, and search does the rest.

The recipe: an instinct may be wrong, as long as there's something behind it that *notices*. Without a check, it's only a feeling.`,
        cheat(
          'Instinct plus search',
          'Instinct: Fast, learned, sometimes wrong|Search: Slow, exact, needs the rules|Together: The feeling picks, thinking checks|Needs: A way to test whether something’s good|If there isn’t one: You only have the feeling',
        ),
      ),
    ],
  ),
  1150: lesson(
    [
      page(
        'The wolf was in the snow',
        `Researchers trained a program to tell huskies from wolves. It did well. Then they looked at which part of the picture it used for that. It wasn't the ears, and it wasn't the eyes. It was the snow in the background. The wolves in the photos had mostly been standing in snow.

It had learned something that was true in all of the examples, and that has nothing to do with the matter. They did this on purpose, to show how easily it goes unnoticed. In real projects, nobody does it on purpose.`,
        links('Snow|Ears|Eyes', 'Wolf|Husky', '0>0|1>1|2>1', 'In the picture|What it says', [0]),
      ),
      page(
        'How sure is it?',
        `A network gives a percentage along with each answer. It sounds like a forecast. But nobody checked whether it's right as often as it says. Look at what 99% can mean.`,
        choose('A dog like in the examples|A dog upside down|Pure noise', [
          '{}: “Dog, 99%.” **Right.** It’s seen thousands of those.',
          '{}: “Guitar, 91%.” **Wrong**, and just as sure of itself.',
          '{}: “Armadillo, 99%.” It has no word for “**I have no idea**”.',
        ]),
      ),
    ],
    [
      page(
        'A change nobody sees',
        `In 2014, researchers took a photo of a panda. They changed each dot by such a tiny amount that no person could tell the difference. Then the network said: gibbon, and it was very sure.

It wasn't random noise. They'd asked the network itself in which direction each dot would have to change to confuse it the most. Thousands of tiny nudges, all in the same direction, add up. That's an [[adversarial example]].`,
        formula('a:a panda|+|b:tiny nudges|=|c:“gibbon”'),
      ),
      page(
        'Chance pushes in all directions',
        `Why doesn't the same amount of random noise do anything? Because it cancels out. Change each of 10,000 dots by a hundredth, either at random or on purpose.`,
        flip(
          'By chance=Half of them push toward panda, half of them toward gibbon. What’s left is about 1.',
          'On purpose=All 10,000 push toward gibbon. That adds up to 100.',
          columns('All nudges:100|What’s left:1', '', 'Half of them cancel out the other half'),
          columns('All nudges:100|What’s left:100', '', 'Nothing cancels out'),
        ),
      ),
    ],
    [
      page(
        'What to do about it',
        `Keep testing with examples from *somewhere else*: a different hospital, a different camera, a different winter. Have it show what it's looking at. And give it a way out: “I'm not sure, please ask a person.”

If there's somebody out there who *wants* to fool it, the network alone should never decide. The same goes for spam, for fraud, and for faces at an airport.`,
        cheat(
          'Before you trust it',
          'Other data: From another place, another time|Look where it looks: Ears or snow?|Check the percentages: Is 90% right 9 times out of 10?|A way out: Unsure cases go to a person|Someone’s trying to fool it? Never decide with the network alone',
        ),
      ),
    ],
  ),
  1151: lesson(
    [
      page(
        'The same bar for everyone?',
        `A bank lets a program decide on loans. It gives each person a score, and a score of 70 means that 70 out of 100 such people pay it back. Everyone above the same bar gets the money. What could be fairer?

But in one group, scores are lower on average, say because people there have earned less for generations. With the same bar, 57 out of 100 get a loan in one group, and 18 in the other. The program doesn't know anything about the groups. It still passes the difference on.`,
        columns('Group A:57|Group B:18', 'of 100', 'Loans with the same bar at 70'),
      ),
      page(
        'Three kinds of fair',
        `People mean quite different things by it. Each of these sounds right. Read them one after another, and see if you can find anything wrong with one of them.`,
        parts(
          'stack',
          'The same bar=Whoever has the same score gets the same answer. Nobody’s treated differently.|The same share=In each group, the same number of people get a loan. Nobody’s left behind.|The same chance if you’d pay=Of all those who would pay it back, the same share gets a loan. Nobody’s overlooked.',
        ),
      ),
    ],
    [
      page(
        'You can’t have all of them',
        `This isn't an opinion, it's math. If the groups differ in how many pay back, then a score that means the same for everyone *must* lead to different error rates. No program can get around that, and no person either.

It came up in 2016, over a score that predicts whether people commit another crime. Journalists showed that Black defendants were wrongly rated high-risk more often. The company said: a high score means the same for everyone. Both had calculated correctly.`,
        venn('Same meaning', 'Equal groups', 'Same mistakes'),
      ),
      page(
        'Leaving out the column doesn’t help',
        `“Then we just won't tell the program which group somebody belongs to.” It sounds good, but it finds out anyway.`,
        walk(
          'Delete the column=Group is no longer in the data.|Zip code=Still there. And in many cities, it says almost the same thing.|First name, school, shopping=Each of them gives away a little more.|Together=The program can work out the group quite reliably, without ever naming it.|And now=It’s even worse: you can’t check anymore whether anyone’s being treated unfairly.',
        ),
      ),
    ],
    [
      page(
        'So who decides?',
        `The math can tell you what each choice costs. It can't tell you which one is right. That's a question for people, and above all for those who are affected by it. It shouldn't be hidden in a line of code that a single programmer wrote on a Tuesday.

Say it openly: this is the kind of fair we chose, this is what it costs, and this is where you can object.`,
        cheat(
          'Before it decides about people',
          'Who’s missing? In the data and in the room|Measure per group: Not just the average|Which kind of fair? Decide it, and write it down|Object: Who can people turn to?|Maybe not at all: Some things shouldn’t be decided by a program',
        ),
      ),
    ],
  ),
  1152: lesson(
    [
      page(
        'Everything was fine until March',
        `A chain with 300 supermarkets has a program that orders bread, milk and toilet paper for each store. It learned from five years of sales and beat the old rules clearly. Then a new virus spreads, and within a week, people buy completely different things. The program orders as if nothing had happened.

You're asked to build a system that can handle something like that. What do you choose, and when will *your* choice fail, too?`,
        lines(
          'Bought:50 52 49 51 50 140 150 90|Ordered:50 51 50 50 50 51 60 75',
          'Weeks',
          'toilet paper',
        ),
      ),
      page(
        'What exactly changes?',
        `“The world changes” can mean several quite different things, and each of them calls for something else. Open them one by one.`,
        parts(
          'grid',
          'The numbers=More people come than usual, but they behave the same way. Keep on measuring, and it adapts.|The rules=A new law: no alcohol after 8. Nobody learns that from old data. Write it down as a rule.|What’s possible=A supplier is gone. The plan has to be made again, with what’s left.|The goal=Suddenly, the point isn’t profit anymore, but that everyone gets something. Only people can decide that.',
        ),
      ),
    ],
    [
      page(
        'Which tool for which part?',
        `Taken apart, it's no longer a riddle. Forecast: learned from data, with an honest range. Order: planned with a search that knows about shelf space and trucks. Limits: written as rules, by people. And someone who watches whether forecast and reality are drifting apart.

You've met each of them in this course. None of them could do it alone.`,
        wire(
          'Sales:0:0|Forecast:1:0|Plan:2:0|Alarm:0:1|Limits:1:1|Store manager:2:1',
          '0>1 Learned|1>2 How much, how sure|4>2 Rules|2>5 Order|1>3 Off by too much?|5>4 May change them',
          [2],
        ),
      ),
      page(
        'How quickly should it forget?',
        `If the forecast only counts the last few days, it adapts at once, but it also falls for every rainy Saturday. If it counts a whole year, it's calm and slow. How long does it take to notice a jump?`,
        dial(
          'Days it looks back',
          '3|7|*28|90|365',
          (n) =>
            `With {} days, it’s halfway there after **${Math.ceil(n / 2)} days**. On normal days, chance throws it off by about ${Math.round(100 / Math.sqrt(n))}%.${n <= 3 ? ' That’s nervous.' : n >= 90 ? ' That’s far too slow for March.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'Say when your solution fails',
        `The best sentence in an interview is about your own weak spot. “I'd have several forecasts, fast and slow ones, and trust whichever has been right lately. If all of them are off by more than usual, an alarm goes off, and simple rules take over until a person has had a look. This fails if the change comes *slowly*, because then no alarm goes off. So once a month, I'd compare with a year ago.”

That's the whole course in a nutshell. There's no best tool. There's a world, a goal, and somebody who picks wisely.`,
        cheat(
          'Choosing a tool',
          'World: What does it see, what’s uncertain, what changes?|Take it apart: A different tool for each part|Simple first: What does a plain rule manage?|Notice it: How do we find out that it no longer fits?|Fail: When does it go wrong, and who steps in?',
        ),
      ),
    ],
  ),
}
