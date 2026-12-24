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
  strip,
  map,
  cloud,
  lines,
  columns,
  waffle,
  balance,
  loop,
  compare,
  story,
  labels,
  steps,
} from '../../read/model.ts'

export default {
  1081: lesson(
    [
      page(
        'Nobody asks how you got there',
        `So far, the answer was a *way*: turn left, pour the jug, change at the park. For many problems, nobody cares about the way. A seating plan, a class schedule or the layout of a circuit board just has to be good in the end.

Then you can save yourself the map and all the remembering. Take any seating plan, look at what's wrong with it, and improve it bit by bit. This is called [[local search]].`,
        versus(
          'The way counts: Directions; Sliding puzzle; Moves in chess',
          'Only the result counts: Seating plan; Class schedule; Layout of a circuit; Weights of a neural network',
        ),
      ),
      page(
        'Three things you need',
        `Whatever you want to improve, the recipe has the same three parts. Look at them for a wedding with 80 guests, some of whom aren't on speaking terms.`,
        parts(
          'row',
          'A solution=Any one will do, even a bad one. For example, seat everybody in alphabetical order.|A score=How good is it? Count the pairs that shouldn’t sit at the same table.|A small change=Swap two guests. If the score gets better, keep it. Otherwise, put them back.',
        ),
      ),
    ],
    [
      page(
        'A landscape made of solutions',
        `Picture every possible seating plan as a spot on the ground, and its score as the height. Plans that differ by a single swap lie next to each other. That makes a landscape with hills, valleys and plains.

Looking for the best plan then means finding the highest summit. One small thing makes it hard: it's foggy, and you only feel the ground right under your feet.`,
        lines(
          'Score:12 18 30 41 36 28 35 52 70 84 79 61 40',
          'All seating plans, side by side',
          'Height',
        ),
      ),
      page(
        'How big is the landscape?',
        `You could try all plans, of course. Let's count how many there are if each guest gets a seat of their own.`,
        dial('Guests', [3, 20, 6], (n) => {
          let k = 1
          for (let i = 2; i <= n; i++) k *= i
          const years = k / 1e9 / 3.15e7
          return `For {} guests, there are **${k.toLocaleString('en-US')}** plans.${years > 1 ? ` At a billion per second, that’s about ${Math.round(years).toLocaleString('en-US')} year${Math.round(years) === 1 ? '' : 's'}.` : ' A computer has them done in no time.'}`
        }),
      ),
    ],
    [
      page(
        'Good enough, and always there',
        `There's no guarantee of finding the very best. In return, you get two things that are worth a lot in practice. It needs hardly any memory, because it only knows one plan. And you can stop it at any time and take what's there.

That's why this is the method for things that are too big for everything else: flight schedules, chip layouts, delivery routes. Training a neural network is a relative of it, too.`,
        cheat(
          'Improving bit by bit',
          'Good for: Problems where only the result counts|Needs: A score and a small change|Remembers: One solution|Promises: Nothing, but it’s always getting better',
        ),
      ),
    ],
  ),
  1082: lesson(
    [
      page(
        'Uphill in the fog',
        `You want to get to the highest point of the island, but the fog is so thick that you can't see past your boots. So you feel around with one foot and step wherever it goes up. When it goes down on all sides, you're at the top.

At the top of *something*, at least. This is [[hill climbing]], and its weakness is already in the picture. You may be standing on a small bump and have no idea that there's a mountain behind it.`,
        lines('Ground:10 24 38 30 22 35 58 80 92 85', 'Across the island', 'Height'),
      ),
      page(
        'Three places where you get stuck',
        `Not every trap is a hill. Go through the three classic ones. In all of them, the climber does exactly what it's supposed to, and it still doesn't help.`,
        walk(
          'The small hill=It goes down in every direction. Any step would be a step back, so it stays.|The plain=Everything’s equally high. There’s no hint which way to go.|The ridge=It goes up along a narrow edge at an angle. But it can only step north or east, and both of those lead down.',
        ),
      ),
    ],
    [
      page(
        'The small hill has a name',
        `A spot that's better than all of its neighbors, but not the best of all, is called a [[local optimum]]. The highest one is the *global* optimum.

You know this from everyday life. You've been taking the same way to work for years, and each small variation has turned out to be longer. The really good route starts on the other side of the train tracks, though, and you'd have to change everything at once to find it.`,
        labels(
          'row',
          'Local optimum=Better than everything nearby. You can’t tell from there that there’s more.|Valley=You’d have to go through it, and at first it gets worse.|Global optimum=The best there is.',
        ),
      ),
      page(
        'Where you start is where you end up',
        `A climber always goes to the summit of the hill it happens to stand on. So the outcome depends on the starting point. Here's the same island, seen from different places.`,
        choose('On the beach in the west|In the valley|On the slope in the east', [
          '{}, it climbs the small hill and gets stuck at **38 meters**.',
          '{}, a single step decides. To the left, it’s 38 meters, and to the right **92**.',
          '{}, it goes straight up to the summit at **92 meters**.',
        ]),
      ),
    ],
    [
      page(
        'Why it’s still worth it',
        `After all that, you'd think nobody would use it. But it's quick, and quite often a small hill is good enough. Some problems also have lots of summits that are nearly equally high, and then it doesn't matter much where you end up.

It's a good first try. You write it in ten lines, and afterward, you know what the cleverer methods from the next lessons have to beat.`,
        balance('Finished in seconds', 'Maybe only a small hill', 0),
      ),
    ],
  ),
  1083: lesson(
    [
      page(
        'Parachutes instead of patience',
        `If a single climber gets stuck, send a hundred. Drop them all over the island with parachutes and let each one walk uphill. Most of them end up on little hills. But one of them comes down on the right slope, and that's all you need.

It's as simple as it sounds: start at random, climb, remember the summit, start again. This is a [[random restart]], and it turns a so-so method into a good one.`,
        cloud(
          '0.6 1.4 A|1.5 3.8 A|2.4 2.2 A|3.5 1.6 A|4.4 3 A|5.2 5.6 A|6 7.6 A|7 9.2 B|8 8 A|9 5 A',
          [],
          'Where the parachutes land',
          'Height',
        ),
      ),
      page(
        'How many tries does it take?',
        `Say one climb in ten finds the highest summit. That sounds bad. But the misses don't add up, they multiply, and that works in your favor.`,
        dial('Climbs', [1, 50, 5], (n) => {
          const p = Math.round(100 * (1 - 0.9 ** n))
          return `With {} climb${n === 1 ? '' : 's'}, at least one of them gets to the top in **${p >= 100 ? 'more than 99' : p}%** of the cases.${p >= 95 ? ' You can hardly miss it.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Luck you can plan',
        `Chance feels like the opposite of a plan. Here, it's a tool. A single try depends on luck, but a hundred tries together are remarkably reliable. The same goes for an insurance company, or for a casino.

It has one more advantage: the climbers don't need each other. With a hundred computers, you get a hundred tries at once, and none of them has to wait.`,
        waffle('Ends on a small hill:90|Finds the summit:10'),
      ),
      page(
        'Not all over the place, please',
        `Starting from scratch each time throws away what you've learned. Good summits often lie next to other good ones, like in the mountains. So there's a cheaper kind of restart.`,
        flip(
          'Start anywhere=A new parachute each time. Good if the summits are scattered across the island.',
          'Give it a push=Stay near the best summit so far, shake it a little and climb again. Good if high summits are close together.',
          strip('climb|jump far away|climb|jump far away', [1, 3]),
          strip('climb|small push|climb|small push', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'When it doesn’t help',
        `Restarts can't do magic. If only one climb in a million finds the summit, you need millions of them. That happens when the summit is a needle in a plain: nothing around it tells you that you're getting closer.

Then the score is usually the problem. “Solved or not solved” is a needle. “How many guests are still sitting in the wrong place” is a hill that you can climb.`,
        compare(
          'Needle=The score is 0 everywhere, except for one spot. There’s nothing to climb.',
          'Hill=The score rises step by step. Even a wrong plan tells you something.',
          lines('Score:0 0 0 0 0 9 0 0 0', '', ''),
          lines('Score:1 2 3 5 7 9 6 4 2', '', ''),
        ),
      ),
    ],
  ),
  1084: lesson(
    [
      page(
        'What blacksmiths know',
        `If you cool glowing steel down quickly, it gets brittle. Its atoms freeze wherever they happen to be. If you let it cool slowly, they have time to find a better place, and the steel gets tough.

In 1983, three researchers at IBM borrowed this idea for the layout of computer chips. In the beginning, while it's hot, the search may take steps down as well. The cooler it gets, the pickier it is. This is [[simulated annealing]].`,
        story(
          'Hot=It wanders everywhere, up and down. The small hills can’t hold it.|Warm=It goes down now and then, but mostly up.|Cold=It only climbs, and hopefully on the right mountain.',
        ),
      ),
      page(
        'How bad may a step be?',
        `Better steps are always taken. For a worse one, the search rolls the dice, and the chance depends on two things: how much worse it is, and how warm it is. Here's a step that loses 5 points.`,
        dial('Temperature', '1|2|*5|10|20|50', (n) => {
          const p = Math.round(100 * Math.exp(-5 / n))
          return `At a temperature of {}, it takes this step in **${p}%** of the cases.${p < 3 ? ' That’s as good as never.' : p > 85 ? ' It hardly cares whether it goes up or down.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Why go down on purpose?',
        `Because it's the only way out. If you're standing on a small hill and never accept anything worse, you'll stay there forever. Every way to the mountain leads through the valley.

The trick is the timing. If you were always willing to go down, you'd never arrive anywhere. If you never were, you'd be a hill climber. A schedule that starts generous and ends strict gives you both, one after the other.`,
        lines('Accepts:78 60 42 27 15 7 2 0', 'Time', '%'),
      ),
      page(
        'How fast to cool?',
        `There's a proof that you find the best solution for sure if you cool slowly enough. Unfortunately, “slowly enough” usually means longer than trying everything. In practice, you look for a decent middle.`,
        choose('In a second|In a minute|Overnight', [
          '{}: the atoms freeze on the spot. It’s hardly better than **plain climbing**.',
          '{}: usually a **good compromise**. Most small hills are behind it before it gets cold.',
          '{}: a bit better still. Worth it for a chip that’ll be **built a million times**.',
        ]),
      ),
    ],
    [
      page(
        'Do it yourself on a Sunday',
        `You can use this in life, too. In the beginning, when nothing's fixed, try things that look worse. Move the sofa in front of the window, even though that's obviously silly. Later on, only change small things that clearly help.

Many people do it the other way around. They polish the first idea for weeks and never see the others.`,
        cheat(
          'Simulated annealing',
          'Better step: Always take it|Worse step: Roll the dice, less often as it cools|Start: Hot enough to go nearly anywhere|Cool: Slowly, that’s where the quality comes from|Remember: Keep the best one you’ve seen',
        ),
      ),
    ],
  ),
  1085: lesson(
    [
      page(
        'Who lives next door?',
        `Whether a hill is a trap depends on who counts as a neighbor. If you're only allowed to take one step, any bump can stop you. If you can jump ten yards, you clear it without noticing.

You decide that yourself. The set of all solutions that you can reach with one change is called the [[neighborhood]]. Often it matters more than which method you use for climbing.`,
        compare(
          'Small steps=Two neighbors. From here, everything goes down: stuck.',
          'Bigger steps=Six neighbors. One of them is already on the slope behind the valley.',
          lines('Ground:20 32 24 18 26 44 70', '', ''),
          links('Here', '1 left|1 right|2 right|3 right', '0>0|0>1|0>2|0>3', 'Now|Can reach', [3]),
        ),
      ),
      page(
        'A trip through twelve cities',
        `A traveling salesperson has to visit each city once and get back home, on the shortest way. It's the most famous puzzle of its kind. What could a “small change” be? Compare three ideas.`,
        choose('Swap two cities|Move one city|Turn a piece around', [
          '{}: it changes four roads at once. That’s a lot, and it’s **often worse**.',
          '{}: take it out and put it in somewhere else. It changes three roads and **works well**.',
          '{}: it only changes two roads and **removes crossings**. That’s the classic one.',
        ]),
      ),
    ],
    [
      page(
        'Crossings are always a mistake',
        `If a round trip crosses itself, it can be made shorter. Always. Just undo the crossing: cut both roads, turn the piece in between around, and join it again. The two new roads are shorter than the two that crossed.

So you don't have to try anything at random here. Look for crossings, undo them, and repeat until there are none left. The result usually comes within a few percent of the best.`,
        compare(
          'With a crossing=Two diagonals of a square, 14.1 each. That makes 28.2.',
          'Without=Two sides of the same square, 10 each. That makes 20.',
          map('A:1:9|B:9:9|C:1:1|D:9:1', 'A>D|B>C|A>B|C>D'),
          map('A:1:9|B:9:9|C:1:1|D:9:1', 'A>C|B>D|A>B|C>D'),
        ),
      ),
      page(
        'More neighbors, more work',
        `Why not allow all kinds of changes? Because somebody has to check them. The number of neighbors grows with the size of the change.`,
        dial(
          'Cities',
          '8|*12|50|100|1000',
          (n) =>
            `With {} cities, there are ${((n * (n - 3)) / 2).toLocaleString('en-US')} ways to change two roads, but about **${Math.round((n * (n - 4) * (n - 5)) / 6).toLocaleString('en-US')}** ways to change three.${n >= 1000 ? ' Checking them all takes a while, for a single step.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'How far has this gone?',
        `With clever neighborhoods and a proof on top, a tour through 85,900 points on a computer chip was solved exactly in 2006. For everyday tours, nobody needs a proof. A good local search gets within one or two percent of the best, even with a million stops.

When you improve something bit by bit, ask yourself first: what's my smallest useful change? Whoever picks that well has done half the work.`,
        steps('Any tour|Undo the crossings|Shake it|Undo again|Keep the best'),
      ),
    ],
  ),
  1086: lesson(
    [
      page(
        'The antenna that looks like a paper clip',
        `In 2006, NASA sent three small satellites into space with an antenna that no engineer would have drawn. It looks like a paper clip that somebody bent while on the phone. A computer had *bred* it: thousands of bent wires, of which the best were allowed to have children.

The idea is Darwin's, and it's simple. Try many solutions at once, keep the good ones, mix them, change a little at random, and repeat. That's a [[genetic algorithm]].`,
        loop('Test them all|Keep the best|Mix them in pairs|Change a little'),
      ),
      page(
        'How two parents make a child',
        `A solution is written as a list, like a strand of DNA. Two good ones are cut at the same spot and put together crosswise. Follow a pair of robots whose list says which way to walk.`,
        walk(
          'Parent 1=right, right, up / right, down. It starts well and then runs into a rock.|Parent 2=up, left, up / down, right. It gets nowhere at first and does the end right.|Cut=Both lists are cut after the third step.|Child=right, right, up / down, right. The good start and the good end.|A slip=One step in twenty is replaced at random. Usually it does harm, and now and then it’s a hit.',
        ),
      ),
    ],
    [
      page(
        'Why the slips matter',
        `If you only mix, you can only get what's already there. After a few generations, everyone's related, and at some point, they're all identical. Then nothing new will ever happen.

The random changes, called [[mutations|mutation]], bring in fresh ideas. Too few, and the crowd gets stuck. Too many, and every good solution is destroyed before it can have children. Usually, about one change per child is a good place to start.`,
        lines('No slips:40 22 9 3 1 1|Some slips:40 31 27 25 26 25', 'Generations', 'Different ones'),
      ),
      page(
        'Is mixing always a good idea?',
        `It only helps if a piece of a solution is worth something on its own. Then the child can inherit the good halves of both. See when that's the case.`,
        choose('A list of steps|A round trip through cities|A secret number', [
          '{}: a good beginning stays good, whatever comes after it. **Mixing helps.**',
          '{}: cut and joined, it visits some cities twice and others not at all. It takes a **special way of mixing**.',
          '{}: half a password isn’t half right. **Mixing doesn’t help** at all.',
        ]),
      ),
    ],
    [
      page(
        'For when nobody knows better',
        `Evolution is wasteful. For each good solution, thousands are thrown away. If you know anything about the slope of your landscape, there are faster methods.

Its strength shows where people have no intuition: antennas, wing shapes, strange combinations of settings. It has no idea what's “normal”, and sometimes that's exactly what you need.`,
        versus(
          'Worth a try: Nobody knows what good looks like; Testing is cheap; Odd shapes are welcome',
          'Better not: Each test takes a day; There’s a formula with a slope; Everything depends on everything',
        ),
      ),
    ],
  ),
  1087: lesson(
    [
      page(
        'Turning the shower knob',
        `Too cold. You turn it a bit to the right, and it gets warmer. A bit more. Now it's too hot, so you turn it back, but only half as far. Nobody taught you the formula for water temperature, and still you find the right spot in seconds.

You do two things: you feel *in which direction* it gets better, and *how quickly*. When the settings are numbers and not lists, that's all it takes.`,
        lines('Water:12 21 29 35 40 38 37.5 38', 'Turns of the knob', '°C'),
      ),
      page(
        'Feel the ground with your foot',
        `The direction in which it goes up fastest is called the [[gradient]]. If you don't have a formula for it, just try: take a tiny step, see what changes, and divide. Here's the profit of a lemonade stand. At a price of $2.00, it's $75.`,
        walk(
          'Now=Price $2.00, profit $75.00.|A tiny step=Price $2.01, profit $75.12.|Divide=12 cents more for 1 cent. The slope is 12.|Go=It goes up, so raise the price. The steeper it is, the further.|Feel again=At $2.20, one more cent brings only 2 cents. The summit is close.',
        ),
      ),
    ],
    [
      page(
        'How far to step?',
        `The slope only tells you the direction, and roughly how far away the summit is. *How far* you go is up to you, and that's called the [[step size]].

If it's tiny, you're on the road forever. If it's huge, you jump over the summit and land on the other side, maybe even lower than before. With a bad step size, you get further and further away, although the direction was right each time.`,
        lines(
          'Too small:20 22 24 26 28 30|Just right:20 55 78 90 96 98|Too big:20 70 5 85 -20 60',
          'Steps',
          'Height',
        ),
      ),
      page(
        'Many knobs at once',
        `With a shower, there's one knob. With an airplane wing, there are fifty, and with a big neural network, billions. Feeling for the slope then has its price: one test per knob.`,
        dial(
          'Knobs',
          '1|*50|1000|1000000',
          (n) =>
            `With {} knob${n === 1 ? '' : 's'}, one step takes **${(n + 1).toLocaleString('en-US')}** tests: one for now, and one for each knob.${n >= 1e6 ? ' That’s why neural networks work out the slope with a formula instead.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'The same hill, a different shoe',
        `This is hill climbing as well, just with steps of any length. So it has the same weakness: it finds the summit of the hill it's on.

It's everywhere anyway. Machine learning walks *down* a landscape of errors instead of up one of points, and that's called gradient descent. If you take the course on machine learning, you'll meet it on nearly every page.`,
        cheat(
          'Feeling for the slope',
          'Works for: Settings that are numbers|Direction: A tiny step in each knob|Step size: Try 0.1, then a third or three times that|Too wild? If it jumps back and forth, halve the step|Stuck: Same cure as before, start somewhere else',
        ),
      ),
    ],
  ),
  1088: lesson(
    [
      page(
        'Two hundred parcels before six',
        `A courier service has 200 stops in a city and five vans. In the morning, a list comes in, and by 7:15, each driver needs a route. There's no time to look for the perfect one, and by 9:00, the first customer has canceled anyway.

A question like this is quite common in interviews. The point isn't to know the best algorithm. The point is to say what counts as good, and to have *something* ready at 7:15.`,
        wire(
          'Orders:0:0|Planner:1:0|Drivers:2:0|Map:0:1|Changes:2:1',
          '0>1 200 stops|3>1 Travel times|1>2 Five routes|4>1 Canceled, new, late',
          [1],
        ),
      ),
      page(
        'What makes a route good?',
        `“Short” is only the beginning. Every rule needs a price, so that a computer can weigh one against another. Look at what goes into the score.`,
        parts(
          'stack',
          'Driving time=Every minute costs money: wages, fuel, wear.|Being late=A pharmacy that has to have its parcel by 9:00. Each minute late costs ten times as much.|Too full=A van holds 60 parcels. Going over isn’t allowed at all, so the price is enormous.|Unfair=One driver with 60 stops and another one with 20. A small price for each stop of difference.',
        ),
      ),
    ],
    [
      page(
        'First a rough one, then better',
        `The plan has two steps. First, a quick route that isn't silly: give each van a part of the city, and always drive to the nearest stop. That takes a tenth of a second.

Then improve it until 7:14. Undo crossings, move a stop from one van to another, swap two of them. With simulated annealing, it also gets out of dead ends. And if somebody pulls the plug at 7:05, there's still a usable plan.`,
        lines('Length:100 88 81 77 75 74 73.5', 'Minutes', '%'),
      ),
      page(
        'Nine o’clock: a stop is canceled',
        `Now the vans are on the road. Do you plan everything again? Think about what that means for a driver who has already loaded the van in the right order.`,
        flip(
          'Plan again=3% shorter. But 180 parcels are in the wrong order, and all drivers have to look for theirs.',
          'Repair it=Take out the stop, connect the two around it and improve only that route. 1% longer than perfect, and nobody notices.',
          columns('Stops that change:180|Shorter by:3', '', 'All over again'),
          columns('Stops that change:4|Shorter by:2', '', 'Only repair it'),
        ),
      ),
    ],
    [
      page(
        'What’s left for the interview',
        `“I'd build a quick first solution, define a score with prices for being late and overloaded, and improve it with small changes until the deadline. After that, I'd only repair it.” Anyone who says that has understood this unit.

One thing was missing, though: an opponent. All of these problems hold still while you improve them. In the next unit, somebody plays against you.`,
        cheat(
          '200 stops before six',
          'First: A rough route in a tenth of a second|Score: Minutes, plus prices for late, full and unfair|Improve: Undo crossings, move a stop, swap two|Stop: At the deadline, with the best one so far|Later: Repair it, don’t start over',
        ),
      ),
    ],
  ),
}
