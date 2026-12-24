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
  map,
  formula,
  table,
  lines,
  columns,
  waffle,
  balance,
  compare,
  story,
  lengths,
} from '../../read/model.ts'

export default {
  1121: lesson(
    [
      page(
        '“It’s going to rain, 70%”',
        `What does the forecast mean by that? Not that it'll rain on 70% of the city, or for 70% of the day. It means: on all the days on which I say this, it rains on about seven out of ten.

That's a remarkably honest sentence. It admits that it doesn't know, and says exactly *how much* it doesn't know. A machine that has to act in a world full of gaps needs just that. Yes and no aren't enough. It needs numbers in between.`,
        waffle('Rain:70|Dry:30'),
      ),
      page(
        'How sure are you, really?',
        `You can measure whether somebody's percentages are any good. Take all their “90% sure” and count how often they were right. For most people, it's a lot less than 90.`,
        choose('60% sure|90% sure|100% sure', [
          'A good forecaster who says “{}” is right 6 times out of 10. **Not more often, either.**',
          'If somebody says “{}” and is right 7 times out of 10, they’re **overconfident**.',
          'Whoever says “{}” must *never* be wrong. One single miss, and the number was **nonsense**.',
        ]),
      ),
    ],
    [
      page(
        'Two rules are enough',
        `All the percentages for the same question have to add up to 100. If it's 70% rain, it's 30% dry, and there's no room for a feeling on top. And if two things have nothing to do with each other, their chances multiply. Two sixes in a row: a sixth of a sixth, one in 36.

That's nearly all of it. The rest of this unit follows from those two rules, and from being careful about what “nothing to do with each other” really means.`,
        formula('a:1/6|×|b:1/6|=|c:1/36'),
      ),
      page(
        'What changes if you know more?',
        `A chance isn't a property of the thing. It depends on what you *know*. The card on the table is what it is. Follow how your number changes anyway.`,
        walk(
          'A card, face down=Is it the ace of spades? 1 in 52, about 2%.|Somebody says: it’s black=26 cards are left. 1 in 26, about 4%.|It’s an ace=Now there are only two black aces. 1 in 2, so 50%.|You turn it over=0% or 100%. The card has been the same all along.',
        ),
      ),
    ],
    [
      page(
        'Given that…',
        `The most important word in this unit is “given”. The chance of rain is 20%. The chance of rain *given that* the barometer is falling is 60%. This is called a [[conditional probability]], and it's just the chance among those cases that are still possible.

Whenever somebody gives you a percentage, ask: *of what?* “Most accidents happen close to home” sounds alarming, until you remember where most people drive.`,
        cheat(
          'Reading a percentage',
          'Of what? 5% of all people or 5% of those who are sick|Adds up? All options together make 100|Independent? Only then may you multiply|Tested? Count how often it turned out right',
        ),
      ),
    ],
  ),
  1122: lesson(
    [
      page(
        'Positive, and probably healthy',
        `A disease affects 1 in 100 people. A test finds 90% of those who have it, and gives a false alarm for 9% of those who don't. Your test comes back positive. How worried should you be?

Most people say 90%, and in surveys, many doctors do as well. It's about 9%. Out of 1,000 people, 10 are sick, and 9 of them test positive. But of the 990 healthy ones, 89 test positive too. So you're one of 98 people, and only 9 of those are sick.`,
        columns(
          'Sick, positive:9|Healthy, positive:89',
          'people',
          'Everyone with a positive test, out of 1,000',
        ),
      ),
      page(
        'It depends on how rare it is',
        `The test is the same everywhere. What a positive result *means* depends on who's being tested. Change how many of 1,000 people have the disease.`,
        dial('Sick, of 1,000', '1|*10|50|200|500', (n) => {
          const hit = 0.9 * n,
            wrong = 0.09 * (1000 - n)
          return `If {} of 1,000 are sick, a positive test means a **${Math.round((100 * hit) / (hit + wrong))}%** chance of really having it.${n === 1 ? ' That’s why nobody tests everyone for something very rare.' : n >= 200 ? ' For example, among people who already have symptoms.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Turning the question around',
        `The test tells you: if somebody's sick, how likely is a positive result? You want to know the opposite: if the result is positive, how likely is it that they're sick? Those are two different questions, and mixing them up has sent innocent people to prison.

[[Bayes’ rule]] turns one into the other. Take what you believed before, multiply it by how well the clue fits, and compare that with all the other explanations.`,
        formula('a:how common|×|b:how well it fits|÷|c:all positives|=|d:new belief'),
      ),
      page(
        'Before and after',
        `Think of it as a process. You go in with a belief, the [[prior]], see something, and come out with a new one. Next time, that's the belief you go in with. Follow two tests in a row.`,
        walk(
          'Before=1% for the disease. That’s how common it is.|First test: positive=It fits sick people ten times better than healthy ones. The belief goes up to about 9%.|Before, again=Now 9% is the starting point.|Second test: positive=Again ten times better. That makes 50%.|Third test: positive=Up to 91%. The clues are slowly winning.',
        ),
      ),
    ],
    [
      page(
        'Rare things need strong clues',
        `You hear hooves behind you. Horses or zebras? In Texas, horses, even if you thought you saw a stripe. The clue would have to be *much* better to make up for how rare zebras are over there.

Spam filters, fraud alarms and airport scanners all have this problem. What they look for is rare, so most of their alarms are false, even if they work well. That isn't a mistake in the machine. It's arithmetic.`,
        cheat(
          'After a clue',
          'Before: How common is it at all?|Fit: How well does the clue fit, compared with the other explanation?|After: Multiply, then share out so it adds up to 100%|Next clue: Start from the new number',
        ),
      ),
    ],
  ),
  1123: lesson(
    [
      page(
        'Is this email spam?',
        `“Congratulations! You have won.” One word alone doesn't prove anything. Friends write “congratulations”, too. But several clues together tell you quite clearly where this is going.

For each word, you can count how much more often it appears in spam than in normal mail. “Won” 20 times as often, “congratulations” 4 times, “meeting” only a fifth as often. And then you simply multiply.`,
        columns(
          'won:20|congratulations:4|hello:1|meeting:0.2',
          '×',
          'How much more often in spam than in normal mail',
        ),
      ),
      page(
        'Word by word',
        `At the start, say it's as likely to be spam as not: 1 to 1. Then each word pushes the scale. Watch it on this email: “Hello, you have won! Meeting tomorrow?”`,
        walk(
          'Start=1 to 1. That’s 50%.|“hello”=Fits both equally well, times 1. Still 50%.|“won”=Times 20. Now it’s 20 to 1, so 95%.|“meeting”=Times 0.2. Back to 4 to 1, so 80%.|Decide=80% isn’t enough to throw it away. Better put it in the folder for doubtful ones.',
        ),
      ),
    ],
    [
      page(
        'A lie that works',
        `Multiplying is only allowed if the clues have nothing to do with each other. They do, of course. Whoever writes “won” likes to write “congratulations” as well. So the same thing is counted twice.

The method does it anyway. That's why it's called [[naive Bayes]]. The percentages come out too extreme, 99.9% instead of 90%. But usually, it still ends up on the right side, and that's all a filter needs. It's fast, and a hundred examples are enough to get it going.`,
        compare(
          'What it assumes=Each word is drawn on its own, like a slip of paper out of a hat.',
          'How it really is=Words come in groups. “New” and “York” often travel together.',
        ),
      ),
      page(
        'What if a word has never come up?',
        `“Zucchini” wasn't in any spam message so far. So zero times. And zero times anything is zero: one zucchini, and the whole email is above suspicion. Spammers would love that. The remedy: pretend you've seen each word once more than you really have.`,
        flip(
          'Counted strictly=Seen 0 times in 1,000 spam messages. The chance is 0, and everything else no longer matters.',
          'One added=1 in 1,001 or so. Rare, but not impossible. The other words can still win.',
          formula('a:20|×|b:4|×|c:0|=|d:0'),
          formula('a:20|×|b:4|×|c:0.3|=|d:24'),
        ),
      ),
    ],
    [
      page(
        'Adding up beats multiplying',
        `A small trick from practice: if you multiply a thousand small numbers, the result gets so tiny that the computer turns it into zero. So it takes the logarithms and *adds* them. The order stays the same, and nothing disappears.

It's also nicer to imagine. Every clue puts a weight on the scale, to the left or to the right. At the end, you look at which way it tips.`,
        balance('won, congratulations', 'meeting', -1),
      ),
    ],
  ),
  1124: lesson(
    [
      page(
        'Everything has something to do with everything',
        `The lawn's wet. It could have rained, or the sprinkler was on. If it's cloudy, rain is more likely, and nobody turns on the sprinkler. Four things that all depend on each other, and we don't know any of them for sure.

You can draw that. A dot for each thing, and an arrow from each cause to its effect. This is a [[Bayesian network]]. What isn't connected by an arrow doesn't influence each other *directly*.`,
        map(
          'Cloudy:5:9|Sprinkler:2:5|Rain:8:5|Wet lawn:5:1.6',
          'Cloudy>Sprinkler|Cloudy>Rain|Sprinkler>Wet lawn|Rain>Wet lawn',
        ),
      ),
      page(
        'A small table for each dot',
        `The drawing is only half of it. Each dot also gets a small table: how likely is it, depending on its causes? Look at the four tables.`,
        parts(
          'grid',
          'Cloudy=It has no cause in our picture. Simply 50%.|Sprinkler=If it’s cloudy: 10%. If not: 50%.|Rain=If it’s cloudy: 80%. If not: 20%.|Wet lawn=Both on: 99%. One of them: 90%. Neither: 0%.',
        ),
      ),
    ],
    [
      page(
        'Saving with arrows',
        `Why not simply write down a number for each combination? With four things, there are 16 of them. With 30, there are more than a billion. Nobody can fill that in, let alone know it.

With the arrows, you only need one small table per dot. If each has at most three causes, that's at most 8 numbers each, so 240 for 30 things. The arrows you *leave out* are what makes this possible.`,
        lengths(
          'Every combination:1073741824|Small tables:240',
          'numbers',
          'For 30 things that are true or false',
        ),
      ),
      page(
        'Which way do the arrows go?',
        `You could draw them in any direction, and the math would still work out. But it only gets small and easy to understand if they go from cause to effect. Try it on the lawn.`,
        flip(
          'Cause to effect=Rain → wet lawn. The numbers are easy to ask for: how often is the lawn wet when it rains?',
          'The other way around=Wet lawn → rain. Suddenly you need extra arrows, and nobody has the numbers in their head.',
          map('Rain:2:5|Wet lawn:8:5', 'Rain>Wet lawn'),
          map('Wet lawn:2:5|Rain:8:8|Sprinkler:8:2', 'Wet lawn>Rain|Wet lawn>Sprinkler|Rain>Sprinkler'),
        ),
      ),
    ],
    [
      page(
        'Asking in every direction',
        `Once the drawing is finished, you can ask it anything. From causes to effects: it's cloudy, will the lawn be wet? Or backward: the lawn's wet, did it rain? You only wrote down the arrows from top to bottom, and still, the answers go both ways.

Such networks help with fault finding in printers and trucks, with medical diagnoses, and in the search for wreckage at sea.`,
        cheat(
          'Drawing a network',
          'Dots: What’s uncertain and matters?|Arrows: From cause to effect, as few as possible|Tables: Each dot, depending on its causes|Ask: In any direction you like',
        ),
      ),
    ],
  ),
  1125: lesson(
    [
      page(
        'The alibi for the sprinkler',
        `The lawn is wet. Rain or the sprinkler? Both become more likely. Then you look at the street, and that's wet, too. So it rained. What about the sprinkler now? It's off the hook. There's no longer any reason to suspect it.

Rain and the sprinkler never talked to each other. But once you know the *effect*, one cause takes the blame off the other. That's called [[explaining away]], and people do it all day long without noticing.`,
        story(
          'Wet lawn=Rain? Sprinkler? Both are suspects.|Wet street=So it rained.|The sprinkler=Goes free. One reason is enough.',
        ),
      ),
      page(
        'The burglar and the earthquake',
        `Your alarm goes off while you're on vacation. A burglar! Then you hear on the radio that there was an earthquake. See how the numbers move.`,
        choose('Nothing yet|The alarm goes off|The alarm goes off, and there was an earthquake', [
          '{}: 1% for a burglar, 2% for an earthquake. **Just another day.**',
          '{}: 58% for a burglar. **You call the police.**',
          '{}: only 3% for a burglar. **You go back to the pool.**',
        ]),
      ),
    ],
    [
      page(
        'Three ways to be connected',
        `Whether one thing tells you something about another depends on how they're connected, and on what you already know. There are only three patterns, and every network is made of them.

In a chain, knowing the middle cuts the connection. With a common cause, too. With a common *effect*, it's the other way around: knowing it is what connects the two.`,
        table(
          'Pattern, Before you know B, Once you know B/A → B → C, connected, cut/A ← B → C, connected, cut/A → B ← C, not connected, connected',
        ),
      ),
      page(
        'Where it leads people astray',
        `The third pattern plays tricks on us. Say a college accepts people who are good at school *or* good at sports. On campus, it seems as if athletes were worse at school. In the whole population, there's no connection at all.`,
        walk(
          'Everyone=School and sports have nothing to do with each other.|The gate=Only those who are good at one of the two get in.|On campus=You meet an athlete who’s bad at school. Of course! Otherwise, they wouldn’t be here.|The trap=It looks like sports makes you worse at school. It was only the gate.',
        ),
      ),
    ],
    [
      page(
        'Careful with the first explanation',
        `Explaining away is useful, and dangerous. Your car won't start, you see that the lights were on all night, and you stop looking. Probably rightly so. But two things *can* be broken at once.

The numbers take care of that by themselves. After the alarm and the earthquake, 3% remain for the burglar. That's little, but still more than on a normal day. A good system never quite forgets the second suspect.`,
        columns('Normal day:1|Alarm:58|Alarm and quake:3', '%', 'How likely is a burglar?'),
      ),
    ],
  ),
  1126: lesson(
    [
      page(
        'Too many worlds',
        `To answer a question exactly, you go through every possible world, and add up those that fit what you've seen. With five dots, that's 32 worlds. No problem.

With 50, it's more than a quadrillion. There are clever ways to share the work, and for networks that look like a tree, they're fast. But once everything is connected with everything, there's no quick way to the exact answer. So let's do something else: an experiment.`,
        lines('Worlds:0 0 1 34 1074', 'Dots: 5, 15, 20, 25, 30', 'million'),
      ),
      page(
        'Play a thousand mornings',
        `Instead of calculating, let the dice decide what the world looks like. From the top down: cloudy or not? Then the rain, then the sprinkler, then the lawn. That's one morning. Do it a thousand times and count.`,
        walk(
          'Morning 1=Cloudy, rain, no sprinkler, wet.|Morning 2=Clear, no rain, sprinkler, wet.|Morning 3=Clear, no rain, no sprinkler, dry. We know the lawn’s wet, so throw this one away.|After 1,000=About 650 wet mornings are left.|Count=It rained on 460 of them. So about 71%. The exact answer is 71%, too.',
        ),
      ),
    ],
    [
      page(
        'The trouble with rare things',
        `Throwing away is fine as long as enough is left. But what if you're asking about an alarm that only goes off on 1 day in 60? From 1,000 samples, 16 are left. That's hardly enough to say anything.

So better methods don't throw anything away. They *force* what was seen to be true, and give each sample a weight for how well it fits. Every single one counts, just not equally.`,
        waffle('Thrown away:98|Kept:2'),
      ),
      page(
        'How many samples do you need?',
        `More samples, less error. But it shrinks slowly, as you know from the random games. Here's how many of them are left if only some fit what you've seen.`,
        dial('Samples', '100|*1000|10000|100000', (n) => {
          const kept = n * 0.016
          return `With {} samples, about ${Math.round(kept).toLocaleString('en-US')} fit the alarm. The answer’s off by up to **±${Math.min(50, Math.round(100 / Math.sqrt(kept)))}** percentage points.${n >= 100000 ? ' That’s good enough.' : n <= 100 ? ' That’s just noise.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Rolling dice to calculate',
        `The idea comes from the forties. Physicists in Los Alamos couldn't solve their equations, so they played them through with random numbers. They named the method after a casino: [[Monte Carlo]].

Since then, it's been everywhere: weather forecasts, stock prices, light in animated movies. If something's too complicated to calculate and easy to *play through*, play it through.`,
        cheat(
          'Exact or by sampling?',
          'Small, or like a tree: Calculate it exactly|Big and tangled: Draw samples|Rare observation: Force it, and weigh the samples|Four times the samples: Half the error',
        ),
      ),
    ],
  ),
  1127: lesson(
    [
      page(
        'Do storks bring babies?',
        `In Europe, countries with more storks have more births. That's true, you can look it up. So would it help to buy storks?

Of course not. Big countries have more of everything. Size is behind both. If you *see* many storks, you may expect many births. If you *put* storks there yourself, nothing happens. Seeing and doing are two different things, and mixing them up is one of the most expensive mistakes there is.`,
        map('Size:5:8.6|Storks:2:3|Births:8:3', 'Size>Storks|Size>Births'),
      ),
      page(
        'Cut the arrow',
        `In the drawing, you can say precisely what “doing” means. If you switch on the sprinkler with your own hand, the weather no longer decides whether it's on. So the arrow from the clouds to the sprinkler is gone. This is called an [[intervention]].`,
        flip(
          'I see it on=The sprinkler is on. So it’s probably not cloudy, and rain is less likely: 30%.',
          'I turn it on=That tells me nothing about the weather. Rain stays at 50%.',
          map('Cloudy:5:9|Sprinkler:2:5|Rain:8:5', 'Cloudy>Sprinkler|Cloudy>Rain'),
          map('Cloudy:5:9|Sprinkler:2:5|Rain:8:5', 'Cloudy>Rain'),
        ),
      ),
    ],
    [
      page(
        'Why experiments use coins',
        `Do people who take vitamins live longer? In the data, yes. But whoever takes vitamins may also exercise more and have more money. If you want to know whether the *vitamins* do it, you'd have to cut all of those arrows.

A coin does that. Toss it for each person: heads, vitamins, tails, a dummy pill. The coin knows nothing about sports and money. So both groups are the same, except for the pill. That's why medicine and websites both insist on random tests.`,
        versus(
          'Watching: People choose for themselves; Everything’s mixed together; Cheap, there’s lots of data',
          'Tossing a coin: Chance chooses; Only the pill is different; Expensive, and not always allowed',
        ),
      ),
      page(
        'Which question are you asking?',
        `There are three levels of questions, and data on its own only answers the first one. See what each of them needs.`,
        choose('What goes with what?|What happens if I do it?|What if I hadn’t done it?', [
          '“{}” Data is enough. Good for **predicting**.',
          '“{}” You need an experiment, or a drawing of the causes. Good for **deciding**.',
          '“{}” You need a complete model of this one case. That’s what courts and **regrets** are about.',
        ]),
      ),
    ],
    [
      page(
        'A model that predicts isn’t one that advises',
        `A hospital's program once learned that pneumonia patients with asthma have a *lower* risk of dying. It was right, according to the data. The reason: they were sent straight to intensive care. Sending them home because of that number would've been a terrible mistake.

So before you act on a prediction, draw the arrows. What's behind it? And what changes once you step in?`,
        cheat(
          'Seeing or doing?',
          'Predict only: Data is enough|Step in: Cut the arrows that lead to what you change|Best evidence: A coin decides who gets what|No coin possible: Draw all common causes and compare equals with equals',
        ),
      ),
    ],
  ),
  1128: lesson(
    [
      page(
        'The machine stops at three in the morning',
        `A bottling plant loses $4,000 for each hour it stands still. It has 200 sensors, and when it stops, 30 warnings light up at once. The night shift needs to know: what's the cause, and what should we check *first*?

They're asking you for a program that helps with it. You could learn from old cases, but there have only been 60 so far. What there's plenty of is people who know how the machine works. So draw what they know.`,
        wire(
          'Sensors:0:0|Network of causes:1:0|Suspects:2:0|Engineers:0:1|Old cases:1:1|Night shift:2:1',
          '0>1 What’s been seen|3>1 Arrows|4>1 Numbers|1>2 Ranked|2<>5 Check this first',
          [1],
        ),
      ),
      page(
        'From thirty warnings to one suspect',
        `Most of the 30 warnings are consequences. If the pump fails, the pressure drops, the bottles stop, and the belt reports an error. Work backward through the arrows.`,
        walk(
          'Seen=Low pressure, belt stopped, temperature normal.|Suspects=Pump, valve, leak, broken sensor. Before: 2%, 3%, 1% and 5%.|Pressure is low=Fits all four. All of them go up.|Temperature is normal=A broken pump would run hot. It drops back.|Now=Valve 48%, sensor 33%, leak 14%, pump 5%. The other 28 warnings follow from that.',
        ),
      ),
    ],
    [
      page(
        'The most likely isn’t what you check first',
        `The valve is the most likely one. But to check it, you need 40 minutes and a wrench. Looking at whether the sensor's plugged in takes one minute.

So divide: chance by time. Whatever brings the most per minute is first. That's what experienced technicians do as well: “Is it plugged in?” isn't a silly question. It's the cheapest one.`,
        columns(
          'Sensor:33|Leak:2.8|Valve:1.2|Pump:0.2',
          '%',
          'What a check brings for each minute it takes',
        ),
      ),
      page(
        'What does each check cost?',
        `Now try it with the time a check takes. The leak has a 14% chance and takes 5 minutes, which makes 2.8% a minute. When does the valve, with its 48%, move ahead of it?`,
        dial('Minutes to check the valve', [5, 60, 40, 5], (n) => {
          const v = 48 / n
          return `At {} minutes, the valve brings ${v.toFixed(1)}% per minute. ${v > 2.8 ? '**Check it before the leak**, right after the sensor.' : 'The leak brings 2.8, so **the leak comes first**.'}`
        }),
      ),
    ],
    [
      page(
        'Your answer to the night shift',
        `“With just 60 cases, I wouldn't learn from data alone. I'd draw the causes with the engineers and use the cases only for the numbers. When it stops, the network ranks the suspects, and I recommend the check with the best ratio of chance to time. After each check, it's calculated again.” And of course, every finished repair goes back into the numbers.

One thing we've left out: the machine changes *over time*. That's what the next unit is for.`,
        cheat(
          'The machine that stops',
          'Few cases, lots of know-how: Draw the causes|Warnings: Most of them are consequences|What first? Chance divided by time|After each check: Calculate again|Learn: Each repair improves the numbers',
        ),
      ),
    ],
  ),
}
