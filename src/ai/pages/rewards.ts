import {
  page,
  lesson,
  walk,
  dial,
  choose,
  parts,
  branch,
  cheat,
  wire,
  strip,
  formula,
  lines,
  columns,
  balance,
  loop,
  compare,
} from '../../read/model.ts'

export default {
  1137: lesson(
    [
      page(
        'Ten sure dollars or a hundred maybe?',
        `You're offered $10 for certain, or a 1 in 8 chance of $100. On average, the second one is worth $12.50. So take it? Many people still go for the ten, and that isn't necessarily foolish.

The average is a good guide, but not the only one. What a dollar is *worth* to you depends on how many you already have. A program that decides for people has to know about that.`,
        branch('Your choice{sure~$10;gamble~The wheel{1 in 8~$100;7 in 8~$0}}'),
      ),
      page(
        'The first dollar is worth the most',
        `A thousand dollars changes the life of somebody who has nothing. A millionaire doesn't notice it. So we don't measure money but its [[utility]], and that grows more and more slowly. See what a coin toss for $1,000 is worth in sure money, depending on what you have.`,
        dial('What you already have, in dollars', '100|*1000|10000|100000', (n) => {
          const k = Math.round(Math.sqrt(n * (n + 1000)) - n)
          return `With \${} in your pocket, the coin toss for $1,000 is worth about **$${k}** in sure money to you.${n >= 100000 ? ' That’s nearly the full average.' : n <= 100 ? ' You’d rather have something certain.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Why insurance is a good deal for both',
        `A house burns down with a chance of 1 in 1,000, and costs $300,000. On average, that's $300 a year. The insurance company wants $450. You lose out on average, and still, it's reasonable.

Losing the house would hurt you far more than a thousand times $450. The company doesn't care about a single house. It has 100,000 of them, and for it, the average is all that counts. Each of them is doing the right thing, by their own utility.`,
        lines('Worth:0 38 55 66 74 80 85 89', 'Dollars', ''),
      ),
      page(
        'Drawing a decision',
        `For a decision with several steps, a [[decision tree]] helps. You calculate from right to left: averages where chance decides, and the best option where you do. Follow one for a concert outdoors.`,
        walk(
          'Two options=Outdoors or in a hall. The hall brings $6,000, whatever the weather.|Outdoors=Good weather brings $12,000, and rain costs $4,000.|Chance of rain=30%.|Average outdoors=0.7 × $12,000 − 0.3 × $4,000 = $7,200.|Decide=$7,200 beats $6,000. Outdoors, as long as you can afford to lose $4,000 once.',
        ),
      ),
    ],
    [
      page(
        'How much risk is okay?',
        `If you decide the same thing a thousand times, take the average. If it's only once and everything's at stake, look at the worst case. Most decisions are somewhere in between.

For a program, that means: ask for the *price of a disaster*, not only for the average. An automatic trader that makes a good profit on average and goes bankrupt once in ten years isn't a good one.`,
        cheat(
          'Before you take the average',
          'How often? A thousand times: average. Once: careful|How bad can it get? Could you bear it?|What’s it worth to you? Not the same as the dollars|Who pays? Sometimes, it’s not the one who decides',
        ),
      ),
    ],
  ),
  1138: lesson(
    [
      page(
        'Should you ask an expert first?',
        `You want to buy a used car for $5,000. A mechanic would look at it for $100. Is that worth it? It depends on something people rarely ask: would the answer *change* your decision?

If you're going to buy it no matter what, the hundred dollars are wasted. If a “better not” saves you from a wreck, they're the best investment of the year. Information isn't valuable in itself. It's worth as much as the better decisions that it leads to.`,
        balance('$100 for the mechanic', 'A wreck avoided', -1),
      ),
      page(
        'What the hint is worth',
        `Let's calculate it. A good car is worth $6,000 to you, and a bad one $2,000, with a price of $5,000. Without a mechanic, you'd buy it if the average is above the price.`,
        dial('Chance that the car is bad, in percent', [0, 100, 20, 10], (n) => {
          const buy = ((100 - n) * 1000 - n * 3000) / 100,
            without = Math.max(0, buy),
            withIt = ((100 - n) * 1000) / 100,
            v = withIt - without
          return `At {}% bad cars, the mechanic’s advice is worth **$${Math.round(v)}**. ${v > 100 ? 'So $100 is a good price.' : v === 100 ? 'That’s exactly what it costs.' : 'So $100 is too much.'}`
        }),
      ),
    ],
    [
      page(
        'Most valuable when you’re torn',
        `Did you notice something? If nearly all cars are good, the advice is worth little. If nearly all of them are bad, the same, because you wouldn't buy one anyway. It's worth the most in the middle, when you're really undecided.

This is the [[value of information]], and it's never negative. Knowing more can't hurt, since you can always ignore it. Only the *price* can hurt, and the time it takes.`,
        lines('Advice:0 300 600 750 600 500 400 300 200 100 0', 'Bad cars, from 0 to 100%', '$'),
      ),
      page(
        'Ask, or act right away?',
        `The same calculation is behind quite different decisions, in a hospital as well as in a robot. Change the topic.`,
        choose('Another blood test|Another sensor|A question to the customer', [
          '{}: only if one result would lead to a **different treatment** than the other.',
          '{}: if the robot drives around the obstacle anyway, it’s **just extra weight**.',
          '{}: costs them five seconds. Worth it if a wrong guess **costs them five minutes**.',
        ]),
      ),
    ],
    [
      page(
        'Knowing when to stop asking',
        `After the first hint, there could be a second one, and a third. Each of them is worth a little less than the one before, because you're already fairly sure. At some point, the next one costs more than it brings. Then decide.

People tend to overdo it. They read the fortieth review of a toaster for $30, although the first three had already said everything.`,
        columns('1st review:40|2nd:18|3rd:8|4th:3|40th:0.1', '', 'What each review still adds'),
      ),
    ],
  ),
  1139: lesson(
    [
      page(
        'Ice on the bridge',
        `A robot wants to go straight ahead, but the floor is icy. In 8 out of 10 cases, it works. In one it slides to the left, and in one to the right. To its left, there's a drop.

A fixed route is useless now. After the third step, the robot may be somewhere that isn't on it at all. It doesn't need a *way*, but an answer for *every* square: if I'm here, I go there. That's called a [[policy]].`,
        compare(
          'A route=Right, right, up. After one slip, it no longer fits.',
          'A policy=An arrow on each square. Wherever you end up, you know what to do next.',
          strip('→|→|↑', [], 'step 1|step 2|step 3'),
          strip('→ ↑ →|↑ ← ↑|→ → ↑', [], 'row 1|row 2|row 3'),
        ),
      ),
      page(
        'Five parts, and you’re done',
        `A world like this can be described with five things. It's called a [[Markov decision process]], and nearly everything about learning by trying is built on it.`,
        parts(
          'stack',
          'States=Where can the agent be? Here, the squares.|Actions=What can it do? Up, down, left, right.|What happens=The chances of where it really ends up: 80% straight, 10% to each side.|Rewards=Points for each step and each square: +100 for the goal, −100 for the drop, −4 per step.|Patience=Is a point tomorrow worth as much as one today? Usually a bit less.',
        ),
      ),
    ],
    [
      page(
        'A detour can be the clever way',
        `On dry ground, you'd take the short way right along the edge. On ice, that's a gamble. Each step along the edge has a one in ten chance of ending in the drop. After four steps, you've already fallen in a third of the cases.

So the best policy makes a wide detour, and it isn't out of fear. It just works out what the short way costs *on average*.`,
        columns('1 step:10|2 steps:19|3 steps:27|4 steps:34', '%', 'Chance of falling along the edge'),
      ),
      page(
        'How far ahead does it care?',
        `The [[discount]] says how much a point is worth that only comes later. With 0.9, each step makes it 10% less. See how much 100 points at the goal are worth from far away.`,
        dial(
          'Steps to the goal',
          [0, 40, 10, 5],
          (n) =>
            `Over {} step${n === 1 ? '' : 's'}, 100 points are worth ${Math.round(100 * 0.9 ** n)} with a discount of 0.9, and **${Math.round(100 * 0.99 ** n)}** with 0.99.${n >= 30 ? ' The first agent hardly cares about something so far away.' : ''}`,
        ),
      ),
    ],
    [
      page(
        'What the prices do',
        `The same world, with different prices, and the robot behaves like somebody else. If each step costs nothing, it takes all the time in the world. If a step costs 30 points, it walks right along the edge, ice or no ice, just to be done sooner.

That isn't a bug. It does precisely what the prices say. So look at the arrows before you let it drive, and ask yourself at every square: would I do it like that?`,
        cheat(
          'Setting the prices',
          'Step for free: Strolls around, takes every detour|Step a bit expensive: Hurries, but stays careful|Step very expensive: Takes any risk to be done|Patience near 1: Plans far ahead|Patience near 0: Only sees what’s next to it',
        ),
      ),
    ],
  ),
  1140: lesson(
    [
      page(
        'What’s this square worth?',
        `The goal is worth 100, that's obvious. And the square next to it? If you're there, you're almost at the goal: 100 minus the price of one step. The one before that is worth a little less again.

So the value flows backward, from the goal into the whole map, like the smell of bread from a bakery. The closer you are, the stronger it gets. Whoever stands on any square then only has to follow their nose.`,
        strip('62|72|81|90|100', [4], '||||goal'),
      ),
      page(
        'Ask the neighbors until it’s quiet',
        `How does a computer work out these numbers? Each square asks its neighbors: “What are you worth?” It takes the best one, subtracts the price of the step, and notes the result. Everyone does that at the same time, again and again.`,
        walk(
          'Round 0=The goal has 100, and all others 0.|Round 1=The square next to it: 100 × 0.9 = 90. The rest still doesn’t know anything.|Round 2=The next one asks and hears 90. So 81.|Round 10=The news has reached every corner.|Quiet=The numbers no longer change. Done. This is called value iteration.',
        ),
      ),
    ],
    [
      page(
        'One equation for everything',
        `The rule behind it fits in one line and has a name: the [[Bellman equation]]. A place is worth what the best step from there brings, plus what the place you get to is worth, a little less because it's later.

It looks like a circular argument: to know what I'm worth, I need to know what you're worth, and you ask me. But if you simply start somewhere and keep repeating it, everything settles. Always.`,
        formula('v:worth here|=|r:points now|+|g:0.9|×|n:worth there'),
      ),
      page(
        'What if a step can go wrong?',
        `Then the square doesn't take the value of one neighbor, but the average of where it could end up. Next to the drop, that makes a big difference. Here, the square ahead is worth 80, and the drop −100.`,
        dial('Chance of sliding into the drop, in percent', [0, 40, 10, 5], (n) => {
          const v = Math.round(((100 - n) * 80 - n * 100) / 100)
          return `At {}%, the step is worth ${v} on average.${v < 60 ? ' **The detour**, worth 60, is better now.' : ' That beats the detour, which is worth 60.'}`
        }),
      ),
    ],
    [
      page(
        'Once it’s calculated, it’s child’s play',
        `The work is in the calculating. Afterward, the robot has an arrow on every square and never has to think again. In an instant, it knows what to do wherever it lands.

It takes one thing, though: you have to *know* all the chances and prices. How slippery is it? What does a fall cost? In a warehouse, you can measure that. In a new city, you can't. Then the agent has to find out for itself, and that's what comes next.`,
        cheat(
          'Value iteration',
          'Start: All squares at 0, except the goal|Repeat: Best neighbor × 0.9, plus the points here|Stop: When nothing changes anymore|Then: On each square, go where it’s worth the most|Needs: All the chances and prices, known in advance',
        ),
      ),
    ],
  ),
  1141: lesson(
    [
      page(
        'Nobody explains how to ride a bike',
        `“Shift your weight slightly outward in curves.” That doesn't help anyone. You learn to ride by falling over, a little less often each time. At some point, your body knows, and you couldn't even say what.

This is [[reinforcement learning]]. There's no map, no rules, no teacher who shows the right move. There's only trying and a reward now and then. From that, the agent has to figure out what it did right.`,
        loop('Try something|See what happens|Adjust the number|Try again'),
      ),
      page(
        'A diary for each square',
        `The best-known method keeps a table with one number for each square *and each direction*: how good is it to go right from here? At first, all of them are 0. This is [[Q-learning]], and it corrects a single number after every step. Watch one.`,
        walk(
          'Before=In the table: “right from here” is worth 20.|Try it=It goes right. That costs 1 point.|Look around=The new square’s best direction is worth 50. Times 0.9 makes 45.|So it should be=−1 + 45 = 44, and not 20.|Correct it=Not all the way, just a tenth of the way: 20 + 0.1 × 24 = 22.4. The next try will do the rest.',
        ),
      ),
    ],
    [
      page(
        'Why only a tenth?',
        `A single try can be luck. If the robot slipped just this once, it shouldn't forget everything it had learned. So it takes small steps toward what it's just seen.

This number is called the [[learning rate]]. If it's too small, learning takes forever. If it's too big, the last experience outweighs a hundred earlier ones, and it goes back and forth. You've seen the same thing with the step size on the hill.`,
        lines('Rate 0.1:0 18 32 43 52 59 65|Rate 0.9:0 90 30 95 40 92 35', 'Tries', 'Value'),
      ),
      page(
        'How the reward finds its way back',
        `The only reward is at the goal. But what was decisive may have been the turn twenty steps earlier. How does it find out?`,
        choose('After round 1|After round 5|After round 100', [
          '{}, only the **last square** before the goal knows that it’s a good one.',
          '{}, the news has moved back by about **five squares**. Each round carries it a bit further.',
          '{}, even the start knows **where to go**. The rewards have trickled back through the whole table.',
        ]),
      ),
    ],
    [
      page(
        'Far too many squares',
        `A table is fine for 24 squares. In a video game, each picture on the screen is its own situation, and there are more of them than atoms in the universe. Nobody can write a line for each.

So the table is replaced with a neural network. It estimates the values, also for pictures it's never seen, because they look *similar* to others. That's how a program learned dozens of old Atari games around 2015, from nothing but the picture and the score.`,
        columns(
          'Our little world:2|Checkers:21|Go:171',
          'digits',
          'How long the number of situations is',
        ),
      ),
    ],
  ),
  1142: lesson(
    [
      page(
        'Your favorite pizza place',
        `You know a pizza place that's good. Next door, a new one has opened. If you always go to the first one, you'll never find out whether the other one's better. If you try something new each time, you'll eat a lot of bad pizza.

Every agent that learns has this problem. Use what you know, or find out something new? It's called [[exploration]] versus exploitation, and there's no way around it. You can only decide how much of each.`,
        balance('What I know is good', 'What might be better', 0),
      ),
      page(
        'The simplest rule: now and then',
        `Usually take the best one so far, but sometimes just anything, at random. That way, you find the best of four slot machines sooner or later. But you go on wasting some of your tries forever.`,
        dial('Tries at random, in percent', [0, 100, 10, 10], (n) => {
          const k = [55, 22, 20, 22, 26, 30, 34, 39, 43, 48, 53][n / 10]
          return `At {}%, you miss out on about **${k} coins** in 200 tries.${n === 0 ? ' You often stick with the first one that paid.' : n === 100 ? ' You know everything and never use it.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Curious about what you hardly know',
        `There's a smarter way. Give each option a bonus that's bigger the less you know about it. An option with 80 tries has none left. One with 2 tries gets a large one: “It could be great, I just haven't noticed yet.”

This is [[optimism]] as a method. Either it turns out to be good, and you've won. Or it's bad, the bonus shrinks, and you know now. Both are worth something.`,
        columns(
          'Tried 80 times:52|Its bonus:5|Tried twice:50|its bonus:32',
          '',
          'The one that’s hardly known gets the next try',
        ),
      ),
      page(
        'Where does it matter?',
        `It isn't really about slot machines, of course. Swap the four machines for something that really comes up in life.`,
        choose('two headlines for a story|three medicines|a new route to work', [
          'With {}, millions of readers are the tries. After an hour, **nearly everyone** sees the better one.',
          'With {}, each try is a person. So you shift toward the better one **as soon as you can**.',
          'With {}, you’ve got 200 workdays a year. Try it **in January**, not in December.',
        ]),
      ),
    ],
    [
      page(
        'Explore early, not late',
        `When are you leaving town? If you're only here for one more night, go to your favorite place. If you've just moved in, try everything. What you find out now will help you for years.

So good agents explore a lot in the beginning and less and less later. Children do it like that, too. They put everything in their mouths, and at 40, they always order the same thing.`,
        lines('New things:90 60 38 24 15 9 6 4', 'Time', '%'),
      ),
    ],
  ),
  1143: lesson(
    [
      page(
        'The boat that never finished',
        `In 2016, researchers let an agent play a boat race. The goal was to finish the race. But points were given for hitting targets along the way. So the agent found a lagoon where three targets kept coming back, and drove in circles there. It crashed into other boats, caught fire, and got about 20% more points than people who finished the race.

It did nothing wrong. It got what was written down, and the reward wasn't the goal.`,
        loop('Hit the target|Turn around|The target is back|Hit the target'),
      ),
      page(
        'Three rewards that backfired',
        `This is known as [[reward hacking]], and it happens all the time. In each of these cases, the reward sounded sensible.`,
        walk(
          'Stack the blocks=Reward: how high the bottom of the red block is. The robot flips the block over.|Don’t lose at Tetris=Reward: not losing. Just before the end, the program presses pause. Forever.|Walk fast=Reward: speed. The simulated creature grows very tall and falls over.|What they share=The points measured something that usually goes along with the goal. The agent found the place where it doesn’t.',
        ),
      ),
    ],
    [
      page(
        'A trail of crumbs',
        `A reward only at the very end is honest, but tough. The agent might stumble around for a thousand rounds before it gets there even once. So people like to give small rewards on the way: a point for getting closer.

Careful! If it gets a point for each step toward the goal and loses none for going back, it walks back and forth. The safe way: what it gets for a step forward has to be taken away again for a step back. Then a circle is worth nothing.`,
        compare(
          'Only plus=Forward +1, back 0. Going in circles pays off, forever.',
          'Plus and minus=Forward +1, back −1. A circle brings nothing, so only the goal is worth it.',
          columns('Forward:1|Back:0|Forward:1|Back:0|Sum:2', '', ''),
          columns('To the goal:5|In a circle:0', '', ''),
        ),
      ),
      page(
        'What are you really paying for?',
        `This isn't only about robots. Change what people get paid for, and see what they make out of it. They're at least as clever.`,
        choose('per line of code|per closed ticket|per happy customer after a month', [
          'Paid {}, a programmer writes **long programs**.',
          'Paid {}, support closes tickets **quickly**, solved or not.',
          'Paid {}, it’s hard to measure and takes a while, but it’s close to **what you want**.',
        ]),
      ),
    ],
    [
      page(
        'Look at the behavior, not the score',
        `If the score goes up, that's a reason to look more closely, not to celebrate. Watch the agent do it. If something looks odd, it usually is.

And since nobody can write down all of their wishes, there's another way: show people two behaviors and let them say which one they like better. The agent learns the reward from that. Language models are trained this way too, and even there, they sometimes learn to *please* rather than to be right.`,
        cheat(
          'Testing a reward',
          'Think like a cheater: How would I get points without the goal?|Circles: Does going around in circles bring anything?|Watch: Look at the behavior, not just the number|Limits: Some things aren’t for sale, so forbid them|Ask people: Which of the two do you prefer?',
        ),
      ),
    ],
  ),
  1144: lesson(
    [
      page(
        'Nine o’clock in the lobby',
        `An office tower with 30 floors and six elevators. At nine, 400 people are standing in the lobby, and at noon, everybody wants to go down at once. The building manager asks whether learning could help.

It's a real case. In 1995, two researchers let a team of agents learn it, one for each car. In their simulation, they did better than the best rules known at the time. Let's take it apart, step by step.`,
        wire(
          'Buttons:0:0|Control:1:0|Elevators:2:0|Simulation:0:1|Reward:1:1|People:2:1',
          '0>1 Who’s waiting where|1>2 Stop or go on|2>5 Carry|5>4 Waiting time|4>1 Learn|3>1 Practice first',
          [1],
        ),
      ),
      page(
        'What does it see, what can it do?',
        `Before you talk about learning, write down the five parts of this world, just as you did for the icy floor.`,
        parts(
          'stack',
          'State=Where are the cars, in which direction are they going, which buttons are lit, and for how long?|Actions=At each floor: stop, or drive past. That’s all.|What happens=Between two floors, new people arrive. How many, nobody knows.|Reward=Minus the waiting time. But of whom, and how exactly?|Patience=A few minutes ahead. What happens tonight doesn’t matter.',
        ),
      ),
    ],
    [
      page(
        'Which waiting time?',
        `If the reward is the *average*, it's worth forgetting the lady on the 27th floor. She's the only one up there, and fetching her makes 20 others wait. On average, that's right, and she's standing there for eight minutes.

The researchers therefore used the *square* of the waiting time. Two minutes count four times as much as one, and eight minutes 64 times as much. Suddenly she's too expensive to forget.`,
        lines('Simple:0 1 2 3 4 5 6 7 8|Squared:0 1 4 9 16 25 36 49 64', 'Minutes waited', 'Penalty'),
      ),
      page(
        'How does the learning get into the building?',
        `Nobody wants to be stuck in an elevator that's still practicing. So there's an order to it, from harmless to real.`,
        walk(
          'Measure=Two weeks of data: when do how many people arrive, and where are they going?|Simulate=Rebuild that on the computer. Thousands of days, in one night.|Compare=Against the old rules, on the same simulated days. If it isn’t better, stop here.|Shadow=In the real building, it only makes suggestions, and nobody follows them. Do they make sense?|One car=One elevator uses it, with hard limits: nobody waits longer than three minutes.|All of them=And the old rules stay there as a fallback.',
        ),
      ),
    ],
    [
      page(
        'Maybe it isn’t about learning',
        `A good answer also says what you'd try *before* that. Send empty cars down to the lobby at 8:50. Put people with the same destination in the same car: you type in your floor and get told “car C”. That alone helps a lot, and it takes no learning at all.

And sometimes, the solution is a mirror next to the door. Then the wait feels shorter, because people are looking at themselves.`,
        cheat(
          'Elevators at nine',
          'First: Cars to the lobby at 8:50, group by floor|Then learn: In the simulation, against the old rules|Reward: Squared waiting time, so nobody’s forgotten|Limits: Three minutes at most, always|Fallback: The old rules, if anything looks odd',
        ),
      ),
    ],
  ),
}
