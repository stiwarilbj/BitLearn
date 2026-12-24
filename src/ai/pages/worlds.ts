import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  sim,
  versus,
  branch,
  cheat,
  wire,
  links,
  strip,
  runs,
  formula,
  columns,
  waffle,
  balance,
  loop,
  tiles,
  compare,
  story,
  labels,
  talk,
} from '../../read/model.ts'

export default {
  1057: lesson(
    [
      page(
        'Fast isn’t clever',
        `A pocket calculator multiplies better than anyone in the room, and nobody would call it clever. A crow that drops nuts in front of cars, so that the tires crack them, is a different matter. Nobody planned that for the crow.

That's a good first idea of intelligence: doing something sensible in a situation that wasn't prepared. *Artificial* intelligence is the attempt to build machines that manage it, at least in one small area.`,
        versus(
          'Calculator: Millions of sums per second; Never makes a slip; Only does what was wired in',
          'Crow: Slow at sums; Makes mistakes; Finds its own way to the nut',
        ),
      ),
      page(
        'Four ideas of the same goal',
        `People have been arguing about the goal of this field since it began. Should a machine be like a person, or should it be *right*? And does it matter what happens inside, or only what comes out? Go through the four answers.`,
        choose('Think like a person|Act like a person|Think correctly|Do the right thing', [
          '{}: build a model of the mind and compare it with **experiments on people**.',
          '{}: it’s enough if nobody can **tell the difference** from the outside.',
          '{}: start from facts and only draw conclusions that are **certain**.',
          '{}: choose the action that brings you closest to the goal **with what you know**. This course takes that view.',
        ]),
      ),
    ],
    [
      page(
        'The imitation game',
        `In 1950, Alan Turing was tired of the question whether machines can think, because everybody understands something else by it. So he replaced it with a game. You chat with two partners in writing. One is a person and the other a machine. If you can't say reliably which is which, what's left of the difference?

Today's chatbots often pass such a chat. That shows how good they are at talking. It doesn't show that they can fix a sink.`,
        talk(
          'you: What is 34,957 plus 70,764?|A: (thinks for 30 seconds) 105,621|you: And a line for a poem about a bridge?|B: Count me out. I never could write poetry.',
        ),
      ),
      page(
        'Seventy years in six stops',
        `The field has been through several springs and winters. Each time, one method solved problems that had seemed impossible, and each time, people expected it to solve everything else as well.`,
        walk(
          '1956=A summer workshop at Dartmouth College gives the field its name. Ten people want to make real progress in two months.|1969=The robot Shakey rolls through a few rooms at Stanford. It plans its own way around boxes and thinks for minutes between moves.|1980s=Expert systems with thousands of rules configure computers and advise doctors. Keeping them up to date becomes the problem.|1997=Deep Blue beats the world champion at chess. It looks at 200 million positions per second.|2012=A neural network that learned from a million photos wins an image contest by a wide margin.|2022=Chatbots that learned from huge amounts of text reach everyone’s phone.',
        ),
      ),
    ],
    [
      page(
        'Clever at one thing',
        `A program can beat every person on earth at chess and still be unable to set up the board. Almost all AI is like that: excellent in a narrow area, helpless one step to the left.

So whenever you hear that “the AI” can do something, ask what exactly it was built for. This course collects the tools, from searching and planning to guessing and learning. No single one of them is the clever one. The skill lies in knowing which to pick.`,
        cheat(
          'Three things to ask about any AI',
          'What’s the task? Playing chess isn’t the same as understanding it|What does it know? A map, some rules, examples or nothing|What if it’s wrong? A silly film tip is fine, a wrong diagnosis isn’t',
        ),
      ),
    ],
  ),
  1058: lesson(
    [
      page(
        'Look, think, do, and again',
        `Watch yourself cross a street. You look left and right, decide whether the gap is big enough, take a few steps, and look again. Nobody plans the whole crossing with closed eyes.

Everything in this course works in that same circle. Whatever senses its surroundings and acts on them is called an [[agent]]. A person is one, and so are a robot, a chess program and the thermostat in the hallway.`,
        loop('Sense|Decide|Act|The world changes'),
      ),
      page(
        'What it has, and what it can do',
        `Three things make up an agent, and only the one in the middle is a program. The other two set the limits. A vacuum robot without a camera won't notice the socks, no matter how clever its software is. Look at each part.`,
        parts(
          'row',
          'Sensors=Everything it can notice: bumpers, a camera, a microphone, or simply the text you type.|Program=Turns what was noticed into the next action. That’s the part we’re going to build.|Actuators=Everything it can change: wheels, a gripper, a valve, or a message on a screen.',
        ),
      ),
    ],
    [
      page(
        'It only knows what it has sensed',
        `What reaches the sensors in one moment is called a [[percept]]. An agent has no other source. If the dirt is under the sofa and nothing can see under the sofa, then for the robot there is no dirt.

That's why two agents with the same program can behave very differently, and why a better sensor often helps more than a better algorithm.`,
        strip('clean|clean|dirty|clean|?|?|?', [2], '9:01|9:02|9:03|9:04|not yet|not yet|not yet'),
      ),
      page(
        'The same view for very different things',
        `Once you look for the circle of sensing and acting, you find it everywhere, even where there isn't any robot. Change the first words.`,
        choose('A chess program|A spam filter|An elevator|A pacemaker', [
          '{} senses the **position on the board** and acts by **moving a piece**.',
          '{} senses the **text and the sender** and acts by **moving the mail to a folder**.',
          '{} senses **buttons, weight and position** and acts by **starting and stopping the motor**.',
          '{} senses the **beat of the heart** and acts with a **small electric pulse**, but only if a beat is missing.',
        ]),
      ),
    ],
    [
      page(
        'Four lines before you start',
        `Before anybody writes code, it helps to describe the job in four lines. What counts as success? What does the surrounding world look like? What can the agent do, and what does it notice?

It sounds like paperwork. But half of the bad ideas already fail here. If the robot's success depends on something it can't sense, no program in the world is going to save it.`,
        cheat(
          'A cleaning robot in four lines',
          'Success: Clean floor in the morning, quiet, nothing broken|World: An office with desks, cables and a cat|Can do: Drive, turn, vacuum, go to its charger|Notices: Bumps, dirt under itself, its battery',
        ),
      ),
    ],
  ),
  1059: lesson(
    [
      page(
        'The genie takes you at your word',
        `King Midas wished that everything he touched would turn to gold. He got exactly that, and then sat down to dinner.

An agent is a genie of that kind. It doesn't do what you *mean*. It does whatever gives the most points under the rule you wrote down. This rule is called the [[performance measure]], and it's usually the most important line in the whole project.`,
        compare(
          'What you said=Everything I touch should turn to gold.',
          'What you meant=I’d like to be rich, and still have dinner with my daughter.',
        ),
      ),
      page(
        'One robot, three rules',
        `Take a vacuum robot that's good at collecting points. Now change the rule and watch what it makes of it. The robot stays the same every time.`,
        choose('Dirt picked up|A clean floor at 7 a.m.|A clean floor, every minute', [
          'It gets points for “{}”. So it **empties its bag** on the carpet and vacuums it up again.',
          'It gets points for “{}”. So it does **nothing until 6:30**, and then hurries, right when the first people come in.',
          'It gets points for “{}”. So it starts right away and **keeps an eye on the floor** all night.',
        ]),
      ),
    ],
    [
      page(
        'The rat tails of Hanoi',
        `In 1902, Hanoi was fighting a plague of rats, and the colonial government paid a small sum for every rat tail. The tails came in by the thousands. Then inspectors noticed live rats running around the city without tails. People had let them go, so that they'd have more young.

Counting tails was easy, but nobody wanted tails. They wanted fewer rats. Whenever you measure something that merely goes along with your goal, somebody will find the gap, and a program finds it faster.`,
        story(
          'The goal=Fewer rats in the city|The measure=One cent per tail|The trick=Cut off the tail, let the rat go|The result=More tails, more rats',
        ),
      ),
      page(
        'What’s quiet worth?',
        `Most jobs have more than one goal, and then the measure has to say what they're worth compared with each other. Here, a robot can vacuum loudly in 2 hours or quietly in 5. Each hour of work costs 1 point. Noise costs whatever you decide.`,
        dial('Points off for noise', [0, 8, 1], (n) =>
          n < 3
            ? `Noise costs {} points. Loud: ${2 + n} off, quiet: 5 off. It vacuums **loudly**.`
            : n === 3
              ? 'Noise costs {} points. Loud: 5 off, quiet: 5 off. Now it **doesn’t matter**, and that’s your price for silence.'
              : `Noise costs {} points. Loud: ${2 + n} off, quiet: 5 off. It vacuums **quietly**.`,
        ),
      ),
    ],
    [
      page(
        'Reward the result, not the method',
        `It's tempting to give points for everything you imagine a good robot would do: driving in neat lines, visiting every room, using the edge brush. Better leave that out. Say what the *world* should look like in the end, and let the agent find out how to get there.

It may find a way that you'd never have thought of. And if it finds a silly one, you've learned something about your rule.`,
        cheat(
          'Before you write down a measure',
          'Is it the goal itself? Or just something that’s easy to count|How would you cheat? Think like a lazy genie for five minutes|What’s missing? Noise, cost, safety, the cat|When does it count? At the end or all the time',
        ),
      ),
    ],
  ),
  1060: lesson(
    [
      page(
        'Chess is easy, traffic is hard',
        `Computers beat us at chess long before one could drive across a town. That's surprising, because most teenagers learn to drive and hardly anybody becomes a grandmaster.

The reason lies in the world, not in the thinking. On a chessboard, you see everything, nothing moves while you think, and a rook always does what a rook does. On the street, a child may be standing behind the van.`,
        versus(
          'Chessboard: Everything is visible; Moves always work; It waits for you; 64 squares',
          'Street: Vans block the view; Brakes slip; It never waits; Any position at any speed',
        ),
      ),
      page(
        'Six things to ask about a world',
        `The [[environment]] decides which methods have a chance. These six questions tell you most of what you need to know. Open each one.`,
        parts(
          'grid',
          'Can it see everything?=In chess, yes. In poker, the other hands are hidden. Then the agent has to guess and remember.|Do actions always work?=A move on the board does. A robot on a wet floor slips now and then.|Does the world wait?=A crossword does. Traffic doesn’t, so thinking for too long is a decision as well.|Is anybody else there?=If others have goals of their own, it has to think about what they’re going to do.|Is it made of steps?=Board games are. Steering a car isn’t, because every angle in between counts.|Are the rules known?=In a new video game, you first have to find out what the red button does.',
        ),
      ),
    ],
    [
      page(
        'Three worlds next to each other',
        `A crossword is about the friendliest world there is. Everything is on the page, nothing changes, and nobody works against you. Poker is just as neat, except that half of it is hidden and the others are bluffing.

A taxi in the rain has every difficulty at once. That's why it needs nearly everything in this course, while the crossword gets by with searching alone.`,
        labels(
          'stack',
          'Crossword=Visible, certain, patient, alone. Search is enough.|Poker=Cards are hidden, and others play against you. It takes chances and a model of the opponent.|Taxi=Partly visible, uncertain, always moving, full of people. It takes nearly everything.',
        ),
      ),
      page(
        'Small doubts add up',
        `Suppose each step works 95% of the time. That sounds reliable. But a plan is only as good as all of its steps together, and the longer it gets, the worse the odds.`,
        dial('Steps in the plan', [1, 40, 5], (n) => {
          const p = Math.round(100 * 0.95 ** n)
          return `A plan with {} step${n === 1 ? '' : 's'} works out without a hitch in **${p}%** of the cases.${p < 50 ? ' More often than not, something goes wrong on the way.' : ''}`
        }),
      ),
    ],
    [
      page(
        'The world picks the method',
        `Nobody starts with a favorite algorithm and then looks for a problem. Well, many people do, and that's how a neural network ends up controlling a light switch.

Start with the world instead. If it's visible and reliable, you can work out a plan beforehand and just carry it out. The more is hidden or uncertain, the more the agent has to look around, keep several possibilities in mind, and change its plan on the way.`,
        branch(
          'Is everything visible and reliable?{yes~Is anybody against you?{no~Search and plan;yes~Game trees};no~Do you know the chances?{yes~Work with probabilities;no~Learn by trying}}',
        ),
      ),
    ],
  ),
  1061: lesson(
    [
      page(
        'Why the moth circles the lamp',
        `For millions of years, moths have used a simple rule: keep your back to the brightest side. At night, that was always the sky, and the rule kept them upright without any thinking.

Then we invented lamps. Below a porch light, the same rule makes them bank and circle until they're exhausted. That's the thing about a [[reflex]]. It's fast and cheap, and it's perfect for the world it was made for. It just doesn't notice when the world is a different one.`,
        story(
          'Night sky=The bright side is up. The moth flies straight.|A lamp to the left=“Up” is suddenly on the left. The moth banks.|Round and round=The rule still works perfectly, and leads nowhere.',
        ),
      ),
      page(
        'Why not write down everything?',
        `The simplest agent would be a table: for everything that could have happened so far, one line with the right action. No thinking at all. Let's see how long this table gets, if the sensors can only tell four situations apart.`,
        dial('Steps it should be prepared for', [1, 16, 3], (n) => {
          const rows = 4 ** n
          return `After {} step${n === 1 ? '' : 's'}, there are **${rows.toLocaleString('en-US')}** possible histories, each with its own line.${rows > 1e9 ? ' At one line per second, nobody lives long enough to fill that in.' : rows > 60000 ? ' That’s a book nobody wants to write.' : ''}`
        }),
      ),
    ],
    [
      page(
        'A little memory goes a long way',
        `Imagine a fly at a half-open window. It bumps against the glass, backs off, and bumps against the same spot again. If it could remember one single thing, “I've been here”, it would be outside in no time.

What an agent keeps in mind about the world is called its [[state]]. It covers what the sensors don't show right now: the room next door, the car that's just behind the truck, the fact that the glass was closed.`,
        runs(
          'Fly without memory:glass glass glass glass glass|Fly with memory:glass edge gap out out',
          [1, 2],
          true,
        ),
      ),
      page(
        'Give the robot a map',
        `Last time, the robot wandered around at random and never knew when it was done. Give it a map of where it has been, and let it go.`,
        sim(
          'rooms',
          { mind: 'reflex' },
          'Clean the whole office in 40 steps or fewer. A different robot may help.',
          'clean=1 steps<=40 stopped=1',
        ),
      ),
    ],
    [
      page(
        'When a reflex is just right',
        `None of this means that reflexes are bad. An airbag has a few thousandths of a second. If it weighed the pros and cons first, it would be too late.

Good systems have both, one on top of the other. Down below there are fast reflexes for emergencies, and above them a slower part that plans. When you touch a hot pan, your hand is back before you know it's hot. Deciding what to cook takes a little longer.`,
        versus(
          'A reflex is enough: Airbag; Smoke alarm; Light with a motion sensor; Emergency brake',
          'It takes more: Finding a route; Playing chess; Cleaning a whole floor; Making a schedule',
        ),
      ),
    ],
  ),
  1062: lesson(
    [
      page(
        'Three ways to the airport',
        `Your flight leaves in three hours. The bus costs $4 and takes 90 minutes. A taxi takes half an hour and costs $40. By train, it's $15 and one hour, unless it's canceled again.

All three get you there. If the only goal is “be at the airport”, they're equally good, and the agent might as well flip a coin. You wouldn't. You weigh one thing against the other, and that's what this lesson is about.`,
        tiles(
          'Bus=$4, 90 minutes, always runs|Train=$15, 60 minutes, sometimes canceled|Taxi=$40, 30 minutes, gets stuck now and then',
        ),
      ),
      page(
        'Reached or not reached',
        `A [[goal]] only knows yes and no. That's enough for a puzzle, where solved is solved. In everyday life, you want to know *how* good a result is, and that takes a number for every outcome. This number is called [[utility]].`,
        flip(
          'With a goal=Bus, train and taxi all arrive. Yes, yes, yes. There’s nothing left to choose between them.',
          'With utility=Each one gets a number for time, money and nerves together. Now there’s a best one.',
          columns('Bus:1|Train:1|Taxi:1', '', 'Does it get there?'),
          columns('Bus:51|Train:55|Taxi:45', '', 'How good is it, all in all?'),
        ),
      ),
    ],
    [
      page(
        'Everything on one scale',
        `Minutes and dollars can't be added up, so one of them has to be converted. As soon as you say what an hour is worth to you, the rest is arithmetic.

It feels wrong at first to put a price on time. But you do it anyway, each time you pay for shipping or take the long way to save on gas. The only question is whether you know which price you're using.`,
        formula('n:40 minutes|×|w:$0.50 per minute|+|p:$15 ticket|=|c:$35 in total'),
      ),
      page(
        'What’s your hour worth?',
        `The taxi costs $36 more than the bus and saves exactly one hour. Move the value of an hour and watch the decision tip.`,
        dial('An hour is worth, in dollars', [0, 80, 20, 4], (n) =>
          n < 36
            ? `With an hour at \${}, the taxi saves $${n} of time for $36. **Take the bus.**`
            : n === 36
              ? 'With an hour at ${}, both are **equally good**. That’s where the decision tips.'
              : `With an hour at \${}, the taxi saves $${n} of time for $36. **Take the taxi.**`,
        ),
      ),
    ],
    [
      page(
        'Four kinds of agents',
        `You now know four ways to decide, and each of them builds on the one before. A reflex reacts. Add memory, and it also knows what it can't see at the moment. Add a goal, and it can look ahead. Add utility, and it can say which of several ways is the best one.

More isn't always better, though. Each layer costs time to compute and time to build. Stop at the first one that does the job.`,
        labels(
          'stack',
          'Utility=Which way is best, all things considered?|Goal=Which way leads there at all?|Memory=What’s going on that I can’t see right now?|Reflex=What do I do when I see this?',
        ),
      ),
    ],
  ),
  1063: lesson(
    [
      page(
        'The umbrella you didn’t need',
        `The forecast says there's a 30% chance of rain. You take the umbrella, carry it around all day, and not a drop falls. Was that a mistake?

No. On 100 days like this one, it rains on 30 of them, and you don't know in advance which. Judging a decision by how it *turned out* mixes two things: how good the choice was, and how lucky you were.`,
        waffle('Dry:70|Rain:30'),
      ),
      page(
        'When is it worth carrying?',
        `Let's put numbers on it. Carrying the umbrella annoys you a little: 2 points. Getting soaked annoys you a lot: 10 points. Now compare the average annoyance on both sides.`,
        dial('Chance of rain, in percent', [0, 100, 30, 5], (n) => {
          const wet = n / 10
          return `At {}% rain, leaving it at home costs ${wet} points on average, and taking it always costs 2. **${wet < 2 ? 'Leave it at home.' : wet === 2 ? 'Both are equally good.' : 'Take it.'}**`
        }),
      ),
    ],
    [
      page(
        'Good choice, bad luck',
        `Someone drives home drunk and arrives safely. Someone else wears a seat belt for years and never needs it. Neither result says anything about whether the decision was a good one.

A [[rational]] agent chooses what's best *on average*, given what it knows at that moment. It isn't all-knowing, and it doesn't win every time. If you want to improve it, look at how it decided, and not only at how it ended.`,
        links(
          'Good decision|Bad decision',
          'Ends well|Ends badly',
          '0>0|0>1|1>0|1>1',
          'What you control|What you don’t',
          [0],
        ),
      ),
      page(
        'How to work it out',
        `The recipe is always the same, whether it's about umbrellas or oil wells. Go through it with a used car: it costs $3,000, and there's a chance that the engine is about to give up.`,
        walk(
          'What can I do?=Buy the car, or leave it.|What could happen?=The engine holds, or it breaks.|How likely is that?=It holds in 8 of 10 cars like this one, and breaks in 2.|What’s each case worth?=A car that runs is worth $4,000 to you. A broken one brings $500 from the scrapyard.|What’s the average?=0.8 × $4,000 + 0.2 × $500 = $3,300.|Decide=$3,300 is more than the $3,000 it costs. Buy it, and know that it still goes wrong one time in five.',
        ),
      ),
    ],
    [
      page(
        'Rational has its limits',
        `The average is a good guide if you decide often, or if the stakes are small. With a single decision about everything you own, it isn't enough. Hardly anybody would bet their house on a coin toss, not even for a prize of two and a half houses.

Besides, thinking takes time. The best decision after ten minutes is no use if the train leaves in two. In practice, agents aim for the best they can find *in the time they have*.`,
        balance('Think longer', 'Act now', 1),
      ),
    ],
  ),
  1064: lesson(
    [
      page(
        'A job from 10 p.m. to 6 a.m.',
        `Now bring it all together. An insurance company wants robots to clean three floors at night. By six, everything has to be clean. People sometimes work late, there's a cat, and nobody's going to be around if a robot gets stuck in a cable.

You're asked for a proposal. Don't start with the robot. Start with the four lines from earlier: success, world, actions, senses.`,
        wire(
          'Charger:0:0|Robot:1:0|Floor plan:2:0|Late workers:0:1|Dirt:1:1|Cat:2:1',
          '1<>0 Charges|1>4 Vacuums|2>1 Shows where it is|3>1 Get in the way|5>4 Makes more',
          [1],
        ),
      ),
      page(
        'What each part has to do',
        `A robot for this job isn't *one* program. Several parts work side by side, from a fast reflex to a slow plan. Look at who's responsible for what.`,
        parts(
          'stack',
          'Night plan=Which floor first? It decides once in the evening and again whenever something changes.|Route=Which square next? It keeps a map of what’s done and heads for the nearest one that isn’t.|Battery watch=Is there enough power for the way back? If not, everything else has to wait.|Reflexes=Stop when something’s in the way. It reacts at once and doesn’t ask anybody.',
        ),
      ),
    ],
    [
      page(
        'One expensive or three cheap ones?',
        `One robot with a camera and a map costs about as much as three that just bump around. Three at once sounds better. But they don't know what the others have done, and they don't know when they're finished.

With a rule like “clean by six”, *knowing* that you're done is worth a lot. Whoever can't tell has to run until six, or stops at some point and hopes for the best.`,
        compare(
          'One with a map=Systematic. Knows what’s missing and goes to sleep when everything’s clean.',
          'Three without=Cover more ground, but visit some squares ten times and miss others.',
          runs('Robot 1:A B C D E F G', [], true),
          runs('Robot 1:A B A B A C A|Robot 2:F E F G F E F|Robot 3:C B C C E C B', [], true),
        ),
      ),
      page(
        'Will the night be long enough?',
        `One robot cleans 120 square meters an hour, and then charges as long as it worked. So on average, it gets half of that done. The three floors have 1,800 square meters in total, and the night has 8 hours.`,
        dial('Robots', [1, 6, 2], (n) => {
          const h = 1800 / (60 * n)
          return `With {} robot${n === 1 ? '' : 's'}, the building takes **${Number.isInteger(h) ? h : h.toFixed(1)} hours**. ${h > 8 ? 'By six, it isn’t finished.' : `That leaves ${(8 - h).toFixed(1).replace('.0', '')} hours for surprises.`}`
        }),
      ),
    ],
    [
      page(
        'Your proposal on one page',
        `That's what a good answer looks like: a goal you can measure, an honest look at the world, the simplest agent that copes with it, and one sentence about what could go wrong.

The robot already needs a *map* and a *way* to the next dirty square. How does a program find a way? That's what the next unit is about.`,
        cheat(
          'Robots for the night shift',
          'Success: Clean at 6 a.m., nobody disturbed|World: Known floor plan, but people, cables and a cat|Agent: Map, goal and a few hard reflexes|Fleet: Four robots, done by 5:30|Risk: One gets stuck, so the others take over its floor',
        ),
      ),
    ],
  ),
}
