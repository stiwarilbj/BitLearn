import {
  page,
  lesson,
  walk,
  dial,
  choose,
  parts,
  versus,
  cheat,
  wire,
  links,
  strip,
  map,
  formula,
  table,
  cloud,
  lines,
  columns,
  loop,
  compare,
  ruler,
} from '../../read/model.ts'

export default {
  1129: lesson(
    [
      page(
        'What was ten days ago doesn’t matter',
        `If you want to know whether it'll rain tomorrow, today's weather helps a lot. Yesterday's helps a little. The weather three weeks ago doesn't help at all.

So let's be strict: only today counts. Whoever knows today doesn't need the past anymore. This is called the [[Markov property]], and it's a simplification that saves an incredible amount of work. In the last unit, everything happened at once. Now the days follow one another, like beads on a string.`,
        strip('sun|sun|rain|rain|?', [3], 'Mon|Tue|Wed|today|tomorrow'),
      ),
      page(
        'Weather as a small table',
        `All you need is a table with the chances from one day to the next. In our town, sun follows sun 8 out of 10 times. After rain, it rains again 6 out of 10 times. This is a [[Markov chain]]. Follow a few days.`,
        walk(
          'Today=The sun is shining. Sun 100%, rain 0%.|Tomorrow=80% of that stays sunny. Sun 80%, rain 20%.|The day after=Sun: 80% of 80, plus 40% of 20. That makes 72%.|In three days=Sun 69%.|In a month=Sun 67%. And it stays there.',
        ),
      ),
    ],
    [
      page(
        'At some point, the start doesn’t matter',
        `Now do the same thing with rain at the beginning. Tomorrow, 40% sun. The day after, 56%. Then 62%, 65%, and in the end, 67% again! Wherever you start, the chain forgets it and settles at the same numbers.

That's the *normal* weather in our town: sun on two out of three days. Forecasts work until about ten days ahead, and beyond that, you might as well say “the usual”.`,
        lines('Sunny start:100 80 72 69 67 67|Rainy start:0 40 56 62 65 67', 'Days', '% sun'),
      ),
      page(
        'How stubborn is the weather?',
        `The more likely a day is like the one before, the longer the spells. Change how often sun follows sun, and see how long a sunny spell lasts on average.`,
        dial('Sun follows sun, in percent', [50, 95, 80, 5], (n) => {
          const d = 100 / (100 - n)
          return `At {}%, a sunny spell lasts **${d.toFixed(1).replace('.0', '')} days** on average.${n === 50 ? ' That’s like tossing a coin each morning.' : n >= 90 ? ' Time for a vacation.' : ''}`
        }),
      ),
    ],
    [
      page(
        'A surprisingly good excuse',
        `“Only today counts” is almost never quite true. If something's missing, you can often save the idea by putting more into “today”. Is the pressure falling? Then today isn't “sun”, but “sun, with falling pressure”.

Google's first ranking was a chain like this. A visitor clicks at random from page to page, and wherever they end up most often in the long run is important. The first small language models worked the same way, with one word following the next.`,
        cheat(
          'Markov chains',
          'Idea: Tomorrow only depends on today|Needs: One table, from each state to the next|Long run: The start is forgotten|Not enough? Put more into “today”',
        ),
      ),
    ],
  ),
  1130: lesson(
    [
      page(
        'The guard without a window',
        `Someone works in a basement without windows. They'd like to know what the weather's like, but all they see is whether the boss comes in with an umbrella. An umbrella suggests rain. It isn't proof, though. The boss is a careful person.

There are two layers here. One is hidden: the weather, which changes from day to day. The other one can be seen: the umbrella, which depends on the weather. That's a [[hidden Markov model]].`,
        wire(
          'Monday ?:0:0|Tuesday ?:1:0|Wednesday ?:2:0|Umbrella:0:1|No umbrella:1:1|Umbrella!:2:1',
          '0>1 next day|1>2 next day|0>3 shows|1>4 shows|2>5 shows',
          [3, 4, 5],
        ),
      ),
      page(
        'Hidden here, visible there',
        `Once you have an eye for it, you'll see these two layers everywhere. Swap the topic, and watch what's hidden and what you get to see.`,
        choose('Speech|A game of poker|A worn-out machine|A person at a computer', [
          '{}: what’s hidden is the **word**. What you get is a **sound wave**, and it’s a little different each time.',
          '{}: what’s hidden is the **hand**. What you get are **bets and a twitching eyelid**.',
          '{}: what’s hidden is the **wear**. What you get is a **slightly higher temperature**.',
          '{}: what’s hidden is the **intention**. What you get are **clicks**.',
        ]),
      ),
    ],
    [
      page(
        'Two tables, not one',
        `To describe this, you need two small tables. The first one says how the hidden thing changes: after rain, it rains again 70% of the time. The second one says what you get to see: if it's raining, the boss has an umbrella 90% of the time, and otherwise 20%.

The nice thing is that they can be found out separately. The weather service knows the first one. For the second, it's enough to watch the boss for a few weeks.`,
        table('Weather, Rain tomorrow, Umbrella/Rain, 70%, 90%/Sun, 30%, 20%'),
      ),
      page(
        'Four questions for one model',
        `With both tables, you can answer quite different questions. They sound alike, but each one needs a different calculation. Open them one by one.`,
        parts(
          'grid',
          'Now=What’s the weather like today, given all the umbrellas so far? That’s called filtering.|Later=And what will it be like tomorrow? Predicting.|Back then=What was it like on Tuesday, now that I know Wednesday as well? Smoothing.|The whole story=Which sequence of days explains everything best? The most likely path.',
        ),
      ),
    ],
    [
      page(
        'Hindsight helps',
        `On Tuesday, there was no umbrella. So probably sun. On Wednesday and Thursday, there were umbrellas. Does that change what you think about Tuesday? Yes! Rain likes to come in spells. Maybe the boss simply forgot it on Tuesday.

Later clues also tell you something about earlier days. When you transcribe a recording, you do it all the time: a mumbled word only becomes clear once you've heard the rest of the sentence.`,
        columns(
          'On Tuesday:11|On Wednesday:17|On Thursday:19',
          '%',
          'Did it rain on Tuesday? What you believe on each day',
        ),
      ),
    ],
  ),
  1131: lesson(
    [
      page(
        'Two steps, over and over',
        `How do you keep track of something you can't see? With two steps that take turns. First, *predict*: a day goes by, the weather may have changed, so you become a bit less sure. Then *correct*: you see the umbrella and adjust your belief.

One of them blurs the picture, and the other one sharpens it. Do that for as long as you like. You never have to remember the past, only the current belief. Its name is [[filtering]], because the noise gets filtered out.`,
        loop('Predict|Less sure|Look|Correct'),
      ),
      page(
        'Three days in the basement',
        `Let's calculate it. After rain, it rains again 70% of the time, and after sun, 30%. Umbrella: 90% when it's raining, 20% otherwise.`,
        walk(
          'Start=No idea. Rain 50%.|Day 1: umbrella=0.5 × 0.9 against 0.5 × 0.2. So rain is at 82%.|Overnight=Predict: 82% × 0.7 plus 18% × 0.3. Down to 63%.|Day 2: umbrella=0.63 × 0.9 against 0.37 × 0.2. Up to 88%.|Day 3: none=Overnight to 65%, and then the missing umbrella pushes it down to 19%.',
        ),
      ),
    ],
    [
      page(
        'Belief instead of knowledge',
        `What's going around in this circle isn't a value but a whole *distribution*: so much for rain, so much for sun. It's called the [[belief state]]. The agent acts on it, not on the truth, for it doesn't know the truth.

That changes how you plan. An agent may do something only to become surer: go up to the window once, ask someone, or drive a few yards back and forth. You do that, too, when you wake up in a dark hotel room and feel for the wall.`,
        lines('Rain:50 82 63 88 65 19', 'Start, look, night, look, night, look', '%'),
      ),
      page(
        'What’s a clue worth?',
        `How far a clue pushes you depends on how *different* it looks in the two cases. A boss who always carries an umbrella tells you nothing. Start with 50%, and see what happens if there's an umbrella.`,
        dial('Umbrella in sunshine, in percent', [0, 90, 20, 10], (n) => {
          const p = Math.round((100 * 0.9) / (0.9 + n / 100))
          return `The boss has it 90% of the time in the rain, and {}% in the sun. An umbrella takes you from 50% to **${p}%**.${n === 90 ? ' It tells you nothing at all.' : n === 0 ? ' That’s proof.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Forgetting is part of it',
        `Without the first step, something strange happens. After a hundred umbrellas, you'd be 99.999% sure that it's raining. Then the sun comes out, and it'd take you weeks to believe it.

By admitting that the world can change overnight, you stay open to news. A tracker that never doubts itself is worse than one that's somewhat unsure. That goes for people, too.`,
        versus(
          'With prediction: Stays a little unsure; Notices changes quickly; Never above 90%',
          'Without: Gets more and more certain; Ignores news; Wrong for a long time',
        ),
      ),
    ],
  ),
  1132: lesson(
    [
      page(
        'Ice cream speech or I scream?',
        `“Recognize speech” and “wreck a nice beach” sound nearly the same. A program that decides sound by sound might write down the second one. It'd be correct at every single spot, and nonsense as a whole.

What you want isn't the best guess for each moment, but the best *story* from beginning to end. Those aren't the same. The likeliest day on Monday and the likeliest one on Tuesday may not go together at all.`,
        compare(
          'Moment by moment=wreck · a · nice · beach. Each sound fits well.',
          'The whole story=recognize speech. Fits the sounds a little less, but the words belong together.',
        ),
      ),
      page(
        'Too many stories to compare',
        `With 3 hidden states and a few steps, you could still write down all the stories. But then it goes quickly.`,
        dial(
          'Steps',
          [2, 20, 5],
          (n) =>
            `With {} steps and 3 states each, there are ${(3 ** n).toLocaleString('en-US')} stories. The trick on the next page only needs **${(9 * (n - 1)).toLocaleString('en-US')}** comparisons.`,
        ),
      ),
    ],
    [
      page(
        'Only the best way to each place',
        `Suppose the best trip from Boston to Denver goes through Chicago. Then its first part is the best trip from Boston to Chicago. If there were a better one, you'd take that.

So for every state on every day, you only need to remember *one* thing: the best story that ends there. All others are out for good. That's how the [[Viterbi algorithm]] works. It's from 1967, and cell phones have used it for decades to clean up bad connections.`,
        map(
          'Sun 1:1:8|Rain 1:1:2|Sun 2:4:8|Rain 2:4:2|Sun 3:7:8|Rain 3:7:2|End:9.4:5',
          'Sun 1>Sun 2|Rain 1>Rain 2|Rain 1>Sun 2|Rain 2>Rain 3|Sun 2>Sun 3|Rain 3>End',
        ),
      ),
      page(
        'Forward, and then back',
        `The method runs through the days twice. Forward, it notes the best predecessor for each state. Then it goes back along the notes.`,
        walk(
          'Day 1: umbrella=Rain 0.45, sun 0.10.|Day 2: none=Rain: best from rain, 0.45 × 0.7 × 0.1 = 0.032. Sun: also from rain, 0.45 × 0.3 × 0.8 = 0.108.|Day 3: none=Sun: best from sun, 0.108 × 0.7 × 0.8 = 0.060. Rain has only 0.003.|Who wins?=Sun on day 3, with 0.060.|Go back=Day 3 came from sun, and day 2 from rain. The story: rain, sun, sun.',
        ),
      ),
    ],
    [
      page(
        'Where stories are looked for',
        `The same trick helps in many places. Which words were spoken? Which road did a car take when the GPS was off by 20 yards? Where in the DNA does a gene begin? In all of them, a hidden sequence has to be guessed from a noisy one.

Speech programs use neural networks today. But many of them still search for the best *whole sentence* at the end, and not the best single word.`,
        links(
          'Sounds|GPS points|DNA letters|Radio signal',
          'Words|Roads|Genes|Bits',
          '0>0|1>1|2>2|3>3',
          'You see|You want',
          [0, 1, 2, 3],
        ),
      ),
    ],
  ),
  1133: lesson(
    [
      page(
        'Whom do you trust more?',
        `You're driving 60 miles an hour and know where you were a second ago. So you can work out quite well where you are now. At the same time, the GPS says: 15 yards further to the left, in the river.

You trust both a little. The truth is somewhere between the *prediction* and the *measurement*. But where exactly? Closer to whichever is more reliable. That's the whole idea of the [[Kalman filter]], from 1960. It helped steer Apollo to the moon.`,
        ruler('40:prediction|46:best estimate|60:measurement', 'yards'),
      ),
      page(
        'Weigh it by doubt',
        `The weight comes from how uncertain each of them is. If the sensor shakes a lot, the prediction counts more. Say the prediction is 40, off by about 5, and the sensor says 60.`,
        dial('The sensor is off by about', [1, 20, 8], (n) => {
          const k = 25 / (25 + n * n)
          return `If the sensor is off by {}, it gets a weight of **${Math.round(100 * k)}%**. The estimate is 40 + ${Math.round(100 * k)}% of 20 = **${(40 + 20 * k).toFixed(1)}**.`
        }),
      ),
    ],
    [
      page(
        'Two bad ones make a good one',
        `Here's the surprising part: the result is *better* than each of the two on its own. The prediction's off by 5 and the sensor by 5. Together, they're only off by about 3.5.

That makes sense, if you think of two people estimating the length of a room. If they don't copy from each other, their mistakes partly cancel out. So even a poor sensor is worth something, as long as you know how poor it is.`,
        columns('Prediction:5|Sensor:5|Both together:3.5', 'yards off', 'Doubt before and after'),
      ),
      page(
        'What happens in a tunnel?',
        `In a tunnel, there's no GPS. The filter keeps on predicting, and it gets less sure with every second. Follow it.`,
        walk(
          'Before the tunnel=Off by about 3 yards. The sensor and the prediction agree.|In the tunnel=No measurements. It goes on by itself: same speed, same direction.|After 5 seconds=The doubt has grown to 10 yards. The circle on the map gets bigger.|After 10 seconds=Now it’s 25 yards. It says so honestly.|Out again=The first measurement counts almost completely, since the prediction hardly knows anything. The circle snaps back.',
        ),
      ),
    ],
    [
      page(
        'One number for the place, one for the doubt',
        `What makes this method so popular is how little it needs. It only remembers an estimate and how unsure it is, and a few multiplications are enough for each step. That worked on the computer in the Apollo capsule, and today it runs in drones, phones and the stock market.

It assumes that there's *one* place, with a bit of doubt around it. “Either on the highway or on the road next to it” is something it can't express. That's what the next lesson is for.`,
        formula('p:prediction|+|k:weight|×|d:surprise|=|n:new estimate'),
      ),
    ],
  ),
  1134: lesson(
    [
      page(
        'A thousand little robots',
        `You wake up in a hotel hallway and have no idea on which floor. Every hallway looks the same. So you might be in five places at once, and a single estimate with a circle around it is no help.

Try this instead: scatter a thousand imaginary robots all over the building. Each one says: “Maybe I'm the real one.” Then they all take the same steps as you, and whoever would have hit a wall is out. That's a [[particle filter]].`,
        cloud(
          '1 2 A|2 7 A|3 4 A|4 8 A|4.6 1.4 A|6 3 A|7 7 B|7.3 7.3 B|7.5 6.8 B|7.1 6.6 B|7.7 7.4 B|6.8 7.2 B|9 2 A|8.6 4.6 A',
          [],
          'Orange fits what was measured, blue doesn’t',
          '',
        ),
      ),
      page(
        'Move, weigh, draw again',
        `Three steps are repeated over and over, and together, they make the cloud of dots gather in the right place. Follow one round.`,
        walk(
          'Move=All dots take the step that the robot took, each with a little wobble.|Weigh=The robot measures 3 yards to the wall. A dot for which that’s true gets a high weight.|Draw again=Draw a thousand new dots from the old ones. Heavy ones get drawn several times, light ones not at all.|After one round=The cloud has thinned out where it doesn’t fit.|After ten rounds=Nearly all of them are in the same spot. That’s where the robot is.',
        ),
      ),
    ],
    [
      page(
        'Survival of the fitting',
        `If this reminds you of evolution, you're right. Many candidates, a test, and the good ones multiply. Only the aim is different. It doesn't breed a better robot, but a better *idea* of where the robot is.

As long as two places fit equally well, there are simply two clouds. No other method expresses “either here or there” this naturally.`,
        compare(
          'One circle=The filter from the last lesson puts itself in the middle between two possible places. Nobody’s there.',
          'Many dots=Half of them are here, and half are there. Honest, and one more look will decide.',
          cloud('5 5 C', [], 'between two places', ''),
          cloud(
            '2 5 A|2.3 5.4 A|1.8 4.6 A|2.4 4.7 A|8 5 B|8.3 5.3 B|7.8 4.7 B|8.2 4.6 B',
            [],
            'both are possible',
            '',
          ),
        ),
      ),
      page(
        'How many dots do you need?',
        `With too few of them, it may happen that nobody's standing near the right place. Then the cloud gathers in a wrong one, and is completely sure of itself.`,
        choose('20 dots|300 dots|100,000 dots', [
          'With {}, it’s a matter of luck whether one of them is **near the right place**.',
          'With {}, there’s somebody everywhere in a big room. It **usually works**, and runs on a phone.',
          'With {}, it’s a tiny bit more exact and **far too slow** for a small robot.',
        ]),
      ),
    ],
    [
      page(
        'When someone picks up the robot',
        `A child carries the robot into another room. All dots are still in the old one, and none of them fits anymore. Unless somebody starts over in another place, it takes ages to find it again, if it works at all.

That's why a handful of dots are always scattered at random, wherever they land. Most of the time, that's a waste. In this one case, it saves the whole thing. A bit of doubt about your own certainty is good insurance.`,
        cheat(
          'Particle filter',
          'Move: All dots take the same step, with some wobble|Weigh: How well does each one fit what was measured?|Draw again: The good ones multiply|Insurance: Always scatter a few at random',
        ),
      ),
    ],
  ),
  1135: lesson(
    [
      page(
        'In the dark with a pencil',
        `Someone leaves you in an unlit building with a pencil and paper. You're supposed to draw a map. To draw a wall, you'd need to know where you are. To know where you are, you'd need the map.

That's the problem every robot vacuum faces on its first day. It's called [[SLAM]], for “simultaneous localization and mapping”, and for a long time, it was thought to be one of the hardest things in robotics. The solution: do both at the same time, and doubt both.`,
        loop('Where am I?|Draw the wall|The map gets better|So does the place'),
      ),
      page(
        'Small mistakes pile up',
        `Each turn of the wheels is off by a tiny bit. That doesn't matter for one yard. But the mistakes add up, and a slightly wrong *turn* is the worst. See how far off you are at the end of a hallway.`,
        dial('Yards driven', [10, 100, 30, 10], (n) => {
          const off = n * Math.tan((2 * Math.PI) / 180)
          return `If it’s wrong by just 2 degrees at the start, it’s off to the side by **${off.toFixed(1)} yards** after {} yards.${off > 1.5 ? ' That’s the room next door.' : ''}`
        }),
      ),
    ],
    [
      page(
        'I’ve been here before!',
        `The great moment comes when the robot recognizes a place. The hallway was supposed to end 3 yards further to the left, but this is clearly the same door as at the start.

This is a [[loop closure]]. Now it knows how much it was off, and it can spread the mistake over the whole way, a little for each step. The crooked map suddenly snaps into place.`,
        compare(
          'Before=The way around the building doesn’t close. There’s a gap of 3 yards.',
          'After=The gap is shared out over all steps, and every wall moves a little.',
          map('Start:2:2|A:8:2.6|B:8.6:8|C:2.6:8.8|End:3.6:3.6', 'Start>A|A>B|B>C|C>End'),
          map('Start:2:2|A:8:2|B:8:8|C:2:8', 'Start>A|A>B|B>C|C>Start'),
        ),
      ),
      page(
        'What makes a good landmark?',
        `To recognize something, it has to be worth recognizing. A robot in an office looks around. Look at what it can use.`,
        parts(
          'row',
          'A gray door=There are forty of them. If it takes the wrong one for the right one, it ruins the whole map.|A red fire extinguisher at the corner=Rare, and it never moves. Perfect.|A chair=Easy to spot, but tomorrow, it’s somewhere else.',
        ),
      ),
    ],
    [
      page(
        'Your phone does it as well',
        `If you place a virtual sofa in your living room with your phone, it has to stay put while you walk around it. For that, the phone needs to know every instant where it is, and where the floor and the walls are. It's never seen your living room before.

So it does the same as the vacuum robot, 60 times a second, with a camera and a motion sensor. A thing that filled whole research labs twenty years ago now fits in your pocket.`,
        cheat(
          'Map and place at once',
          'Drive: The place gets less certain|See something new: Put it on the map, as uncertain as the place|See something known: Both get better|Closing a loop: Spread the mistake over the whole way|Danger: Mixing up two places that look the same',
        ),
      ),
    ],
  ),
  1136: lesson(
    [
      page(
        'The dot has to stay on the road',
        `You're building the blue dot for a navigation app. The GPS is off by five yards on a good day and by 50 between tall buildings. In a tunnel, it's gone. The dot should stay calm anyway, and never drive through a river.

What do you have? GPS once a second. A sensor in the phone that feels acceleration and turns. And a map with all the roads. None of them is good enough alone. The question is how to combine them.`,
        wire(
          'GPS signal:0:0|Motion sensor:0:1|Filter:1:0|Road map:1:1|Blue dot:2:0|Next turn:2:1',
          '0>2 Once a second|1>2 100 times a second|3>2 Cars stay on roads|2>4 Place|4>5 On time',
          [2],
        ),
      ),
      page(
        'Who helps when?',
        `Each source has its strong and its weak moments. That's why it's worth having several. Change the place, and see who's carrying the dot.`,
        choose('On the open highway|Between tall buildings|In the tunnel|At a fork', [
          '{}: **GPS** is good. The rest only smooths it.',
          '{}: GPS jumps from one side of the street to the other. The **map** and the last few seconds hold the dot.',
          '{}: only the **motion sensor** is left. It’s good for a minute or two.',
          '{}: two roads run side by side. **Keep both** in mind until the turn makes it clear.',
        ]),
      ),
    ],
    [
      page(
        'Which filter?',
        `A Kalman filter is small and fast, and it can handle GPS and motion. But at the fork, it would put the dot right between the two roads, in the grass.

A few hundred dots on the roads solve this. Each one is a possibility: “I'm on the ramp.” “I'm still on the highway.” After 100 yards, one group fits and the other doesn't. That costs more battery, so you only switch it on when things get unclear.`,
        versus(
          'Kalman filter: Open road; One clear place; Hardly any battery',
          'Particles on the roads: Forks and bridges; Several possible places; More battery',
        ),
      ),
      page(
        'Better honest than wrong',
        `What does the app show if it isn't sure? Follow a drive through a tunnel with a fork in it.`,
        walk(
          'Going in=GPS is gone. The dot keeps going at the last known speed.|After 20 seconds=The circle around the dot grows. It says: I’m roughly here.|The fork=Two groups of dots. The app shows the road from the planned route, since most people follow it.|Out again=GPS is back, and it’s the other road. The dot jumps once, and a new route appears.|Afterward=Better one honest jump than a minute of confident nonsense.',
        ),
      ),
    ],
    [
      page(
        'Your answer about the blue dot',
        `“Prediction from the motion sensor, corrected by GPS, held on the road by the map. Usually a Kalman filter, and particles where several roads are possible. The GPS says itself how accurate it is, and I use that as the weight. I'd measure how often the app announces the right turn in time, not how many yards the dot is off.”

So the agent knows roughly where it is. What should it *do* with that, if every decision has a price? That's next.`,
        cheat(
          'A dot in the tunnel',
          'Combine: GPS, motion, map|Weight: By how accurate each one is right now|Fork: Keep several possibilities|Tunnel: Go on, and show the doubt|Measure: Was the turn announced in time?',
        ),
      ),
    ],
  ),
}
