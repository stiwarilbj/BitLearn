import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  branch,
  cheat,
  wire,
  lanes,
  links,
  formula,
  columns,
  balance,
  machine,
  loop,
  compare,
  story,
  labels,
  steps,
} from '../../read/model.ts'

export default {
  1113: lesson(
    [
      page(
        'What it takes and what it changes',
        `You can only open a door if you're standing in front of it and it isn't locked. Afterward, it's open, and nothing else has changed. The color of the carpet is the same as before.

For planning, that's all you need to know about an action: what has to be true *before*, and what's different *after*. The first part is called the [[precondition]] and the second one the [[effect]]. Whoever has that for each action can string them together.`,
        machine('In front of the door, not locked', 'Open the door', 'The door is open'),
      ),
      page(
        'One action, taken apart',
        `This way of writing things down goes back to 1971, to the planning program for Shakey the robot, and it's still used. Look at the parts of a single action.`,
        parts(
          'stack',
          'Name=Carry the box from room A to room B.|Needs=The robot’s in A. The box is in A. The door between them is open.|Adds=The robot’s in B. The box is in B.|Removes=The robot isn’t in A anymore. Neither is the box.',
        ),
      ),
    ],
    [
      page(
        'Everything else stays as it is',
        `If you open the door, does the lamp stay on? For people, that's a silly question. A program has to be told, though, and for years, nobody knew how to do that elegantly. You can't write “and the lamp stays on, and the carpet stays red” for every action.

The way out is a simple agreement: whatever an action doesn't mention stays as it was. It sounds trivial. It's still one of the most useful ideas in this field.`,
        versus(
          'What changes: Door is open',
          'What stays: Lamp is on; Carpet is red; Box is in A; Nobody has to write that down',
        ),
      ),
      page(
        'What’s true after each step?',
        `A state is simply a list of facts that are true at the moment. Every action takes some away and adds others. Go through a morning.`,
        walk(
          'Start=I’m in bed. The coffee’s in the can. The cup is clean.|Get up=“In bed” goes away, “in the kitchen” is added.|Make coffee=Needs “in the kitchen” and “coffee in the can”. Adds “coffee is ready”.|Pour it=Needs “coffee is ready” and “cup is clean”. Removes “cup is clean”, adds “cup is full”.|Drink=Needs “cup is full”. The goal, “awake”, is reached.',
        ),
      ),
    ],
    [
      page(
        'Not a route, but a recipe',
        `Isn't that just searching again? Yes, but with a big difference. On a map, a state is a dot with a name, and the program can't look inside. Here, it *sees* what a state is made of. If the goal is “cup is full”, it knows which actions have anything to do with it.

That makes a planner independent of the topic. You give it a list of actions, and it plans a move, a chemistry experiment or a space mission.`,
        cheat(
          'Describing an action',
          'Needs: What has to be true beforehand?|Adds: What’s true afterward?|Removes: What’s no longer true?|The rest: Stays as it was, no need to mention it',
        ),
      ),
    ],
  ),
  1114: lesson(
    [
      page(
        'Forward: what can I do now?',
        `The obvious way to plan: look at what's possible right now, try it out in your head, look at what's possible after that, and so on until the goal is reached.

The trouble is that a lot is always possible. You want to bake a cake, and could also open the window, water the plants or learn Spanish. A [[forward planner]] takes all of that seriously. It has no idea that Spanish doesn't help the cake.`,
        branch('In the kitchen{1~Take flour;2~Open the window;3~Water the plants;4~Learn Spanish}'),
      ),
      page(
        'Backward: what would I need?',
        `The other direction starts with the goal and asks: which action would make this true? And what would I need for *that*? Follow it for the cake.`,
        walk(
          'Goal=A cake is on the table.|One step before=Take it out of the oven. For that, it has to be baked.|Another one=Bake it. For that, there has to be batter in the pan and a hot oven.|Another one=Stir the batter. For that, I need flour, eggs and sugar.|Here we are=Flour and sugar are there. Eggs aren’t, so go shopping first.',
        ),
      ),
    ],
    [
      page(
        'Which direction is better?',
        `Backward looks smarter, because it only considers what helps. But it has a problem. While planning backward, you don't have a complete state, only a list of wishes. Whether they can all be true together is hard to see.

Today, most planners search forward, with a very good guess for what's still missing. That keeps them away from the Spanish lessons. The guess is what the next lesson is about.`,
        versus(
          'Forward: Always knows the whole state; Considers lots of nonsense; Needs a good guess',
          'Backward: Only looks at what helps; Has just a list of wishes; Hard to judge',
        ),
      ),
      page(
        'How many plans are there?',
        `Say that 10 actions are possible at each moment, but only 2 of them have anything to do with the goal. See what that means for plans of different lengths.`,
        dial(
          'Steps in the plan',
          [1, 10, 4],
          (n) =>
            `With {} step${n === 1 ? '' : 's'}, there are ${(10 ** n).toLocaleString('en-US')} plans if everything is considered, and just **${(2 ** n).toLocaleString('en-US')}** if only what helps counts.`,
        ),
      ),
    ],
    [
      page(
        'You do both',
        `When you plan a vacation, you don't think in only one direction. The flight on Sunday is fixed, so you count backward from there. Today, there's a sale on tents, so you think forward: if I buy one now, we can go camping.

People jump back and forth between the two without noticing. With programs, it's usually one or the other, plus a good guess about which actions are worth it.`,
        story(
          'From the goal=Flight on Sunday at 10. So the bags have to be packed on Saturday.|From here=The store closes at six, and it’s five now. Go!|They meet=Buy sunscreen today, pack tomorrow, fly on Sunday.',
        ),
      ),
    ],
  ),
  1115: lesson(
    [
      page(
        'The magic apartment',
        `Imagine that nothing ever got used up. You eat the cake, and it's still there. You drive to Boston, and you're *also* still at home. Planning would be child's play: just do one thing after another, and nothing gets in the way of anything.

This dream world has a serious use. How many steps the goal takes there can be worked out quickly, and that number is an excellent guess for the real world. This is known as [[ignoring deletes]].`,
        compare(
          'Real world=Take the box, and your hand isn’t free anymore. Drive away, and you’re not here anymore.',
          'Dream world=Your hand is always free, and you’re everywhere you’ve ever been.',
        ),
      ),
      page(
        'Fill it up, layer by layer',
        `In the dream world, facts only ever get added. So you can go in rounds: which actions are possible, what do they add, and what's possible then? Follow it for the cake again.`,
        walk(
          'Layer 0=At home, money in the wallet.|Layer 1=Possible: go to the store. New: at the store. And still at home!|Layer 2=Possible: buy eggs. New: eggs.|Layer 3=Possible: stir the batter, since we’re also at home. New: batter.|Layer 4=Possible: bake. New: cake. The goal shows up in layer 4, so at least 4 rounds are needed.',
        ),
      ),
    ],
    [
      page(
        'You know this trick',
        `In the unit about good guesses, we crossed out rules: the walls, the roads, the empty square. Here, it's the rule that something can be *lost*. As always, an easier world never takes longer than the real one.

The nice part is that nobody has to think about the topic anymore. For the map, a person had to come up with the straight line. Here, the program makes its own guess, from the list of actions alone. It works for cakes and for spacecraft.`,
        links(
          'Roads|Sliding puzzle|Any plan',
          'You can fly|Tiles can overlap|Nothing is lost',
          '0>0|1>1|2>2',
          'Problem|Rule crossed out',
          [2],
        ),
      ),
      page(
        'What the guess overlooks',
        `If nothing gets lost, you never have to go back to fetch something again. That's where the guess falls short. Look at three errands.`,
        choose('one parcel to Boston|a round trip to Boston|a tank for 100 miles and a trip of 300', [
          'For {}: load, drive, unload. The dream world says 3, and it **really takes 3**.',
          'For {}: in the dream world, you never left home. It says 1, and it **really takes 2**.',
          'For {}: in the dream world, the tank is never empty. It says 1, and in reality, you have to **fill up twice**.',
        ]),
      ),
    ],
    [
      page(
        'An idea that won competitions',
        `Since 1998, there's been a competition for planning programs. They get tasks they've never seen, from elevators to satellites, and only the description of the actions. Two years in, a program with exactly this guess was far ahead of the rest.

It wasn't smarter about elevators than the others. It just had a better sense of what was still missing.`,
        columns(
          'No guess:13|With a guess:4',
          'states',
          'A puzzle with three blocks: how much the planner looks at',
        ),
      ),
    ],
  ),
  1116: lesson(
    [
      page(
        'Shoes first, then socks',
        `You want to have your socks on and your shoes on. Two goals, so do them one after the other. If you start with the shoes, you have a problem. To put on the socks, you'd have to take the shoes off again.

Goals can get in each other's way. Working through them one by one is what most of us do, and usually it's fine. But sometimes, what you did for the first goal is ruined by the second.`,
        story(
          'Shoes on=First goal reached. Check.|Shoes off again=Otherwise, the socks won’t fit.|Socks on=Second goal reached. The first one’s gone, though.',
        ),
      ),
      page(
        'Two goals that are both easy',
        `Here's a famous little puzzle. C stands on A, and B stands next to them. The goal: A on B, and B on C. Go through what happens if you take one goal after the other.`,
        walk(
          'Goal 1 first=Put C on the table, then A on B. Done!|Now goal 2=B has to go on C. But A is standing on B now. Take it off again.|The other way around=First B on C. Done! But A is under C, and now B is on top, too.|Stuck again=To get to A, you have to take everything down.|Mixed=C on the table, B on C, A on B. Three moves, and each one helps.',
        ),
      ),
    ],
    [
      page(
        'Weave them together',
        `The short plan doesn't belong to one goal or the other. Its first step prepares goal 1, its second one completes goal 2, and only the third one completes goal 1. Nobody finds that by ticking off a list.

So a planner has to look at the goals *together*. In the early seventies, this little puzzle showed that the programs of that time couldn't do it.`,
        lanes('Goal 1: A on B|Goal 2: B on C', '0 C on the table|1 B on C|0 A on B'),
      ),
      page(
        'Leave the order open',
        `You don't have to fix an order that doesn't matter. Socks before shoes, yes. But left or right first? A [[partial-order plan]] only says what has to come before what.`,
        flip(
          'Fixed order=Left sock, left shoe, right sock, right shoe. One of many ways, and for no reason.',
          'Only what’s needed=Each sock before its shoe. The rest is up to you, or two people can do it at the same time.',
          steps('Left sock|Left shoe|Right sock|Right shoe'),
          wire('Left sock:0:0|Left shoe:1:0|Right sock:0:1|Right shoe:1:1', '0>1 before|2>3 before'),
        ),
      ),
    ],
    [
      page(
        'Which goal comes first?',
        `If you do have to go one by one, there's a good question: which goal would break the others if you came to it later? That one goes first. Paint the ceiling before the floor. Lay the cable before you close the wall.

Construction workers know this by heart, and so does anyone who's ever put up a shelf and found a leftover part afterward.`,
        cheat(
          'Several goals at once',
          'Do they disturb each other? Then plan them together|What ruins the others? Do that first|Does the order matter? If not, leave it open|Nothing in common? Then plan them separately',
        ),
      ),
    ],
  ),
  1117: lesson(
    [
      page(
        'Nobody plans in finger movements',
        `“Fly to Rome.” That isn't an action, it's a chapter: book a flight, pack, get to the airport, get on board. “Pack”, too, has parts of its own. At the very bottom, you're reaching for a sock.

If you wanted to plan a trip to Rome in finger movements, you'd need millions of steps. People plan from the top down instead. First the big ones, and the small ones only when it's their turn. This is [[hierarchical planning]].`,
        labels(
          'nest',
          'Fly to Rome=The big picture: four parts.|Pack=One of them: clothes, papers, chargers.|Reach for the socks=Nobody thinks about this when booking the flight.',
        ),
      ),
      page(
        'Recipes for big steps',
        `The program gets a set of [[methods|method]]: recipes that say how to take a big step apart. Often there are several for the same thing. Here's how “get to the airport” is done.`,
        choose(
          'it’s 2 miles and there’s no luggage|it’s 20 miles and there’s a train|it’s 4 in the morning',
          [
            'If {}: **walk**. A single step, and nothing more to plan.',
            'If {}: walk to the station, buy a ticket, ride, change once. **Four smaller steps.**',
            'If {}: call a taxi, wait, ride, pay. **Four other ones.**',
          ],
        ),
      ),
    ],
    [
      page(
        'Why it’s so much faster',
        `Say a plan has 60 small steps, with three options at each of them. That's more plans than there are grains of sand on earth. Now cut it into six parts of ten steps each. Every part has 59,049 plans, and six times that is only about 350,000.

It's the same trick as with a long book. You don't read 400 pages. You read twelve chapters.`,
        formula('a:6 parts|×|b:3¹⁰ plans each|=|c:354,294|instead of|d:3⁶⁰'),
      ),
      page(
        'What can go wrong with it?',
        `The parts have to be reasonably independent. If a decision in chapter 1 ruins chapter 5, you only notice when you get there. See how that can happen on the way to Rome.`,
        walk(
          'At the top=Flight at 6 in the morning, because it’s cheap. Check.|Next part=Getting to the airport: the first train is at 5:30. Too late.|Go back up=Either take a taxi for $60, or a different flight.|Lesson=Each part should say early on what it costs, at least roughly.|That’s why=Good planners carry an estimate for each big step: “to the airport, 1 to 2 hours, $5 to $60.”',
        ),
      ),
    ],
    [
      page(
        'The most practical kind of planning',
        `This is the kind that's used most often in practice: for logistics, for games with hundreds of soldiers, for robots. The reason is that people can *write down* what they know. “A delivery always works like this” is worth more than any clever search.

There's a price, though. The program will only find what the recipes allow. If somebody has forgotten that you can also take the ferry, nobody's going to take it.`,
        balance('Fast and sensible', 'Only knows its recipes', 1),
      ),
    ],
  ),
  1118: lesson(
    [
      page(
        'If the bridge is closed',
        `“Drive to the bridge. If it's open, go across. If not, take the ferry.” That's a plan, but it's not a list anymore. It has a fork in it, because today you don't know yet what tomorrow will look like.

In the last lessons, everything was known, and each action worked. A [[contingent plan]] is for when that isn't so. It says for each surprise what comes next.`,
        branch(
          'Drive to the bridge{open~Cross it;closed~Is the ferry running?{yes~Take the ferry;no~Hotel}}',
        ),
      ),
      page(
        'Looking is an action, too',
        `A fork only makes sense if you find out *which* side you're on. So plans like this have a special kind of action: ones that change nothing in the world, but something in your head. Compare them.`,
        parts(
          'row',
          'Acting=Open the door, drive off, press the button. Afterward, the world is different.|Looking=Check the gauge, call them, read the sign. The world’s the same as before, but now you know something.|Both=Knock on the door. It makes noise, and you find out whether somebody’s at home.',
        ),
      ),
    ],
    [
      page(
        'When you can’t look',
        `Sometimes, finding out isn't possible, or it's too expensive. Then you look for a plan that works in *every* case. A phone number without an area code? Dial with the code, that always works. Not sure whether the light's on? Turn the switch that means “off”.

Factories do it like that with parts that come in any position. They push them along a wall with a bump. At the end, each one lies the right way around, and no camera ever had to look.`,
        story(
          'Any which way=Parts come down the belt in all positions.|Past the bump=It turns those that stick out.|All the same=No matter how they started, they’re all lying correctly now.',
        ),
      ),
      page(
        'How many surprises do you prepare for?',
        `Every surprise doubles the plan. If five things can go one way or the other, there are 32 different days. You can't write a plan for each of them. Not every surprise has to be planned for, though.`,
        dial('Things that can go either way', [1, 12, 3], (n) => {
          const k = 2 ** n
          return `With {} of them, there are **${k.toLocaleString('en-US')}** different days.${n <= 3 ? ' You can prepare for each one.' : n <= 7 ? ' It’s better to prepare for the likely ones and the bad ones.' : ' Nobody plans for all of those. You need to look again on the way.'}`
        }),
      ),
    ],
    [
      page(
        'Plan for the bad, not for everything',
        `A good plan has forks where it would be *too late* to think once it happens. Pilots have a checklist for an engine failure. They don't have one for “the coffee is cold”.

Ask two questions about each surprise: how likely is it, and could I still decide then? If there's enough time to decide when it happens, leave it out. That's not laziness. It's what the next lesson is about.`,
        cheat(
          'Does this need a fork?',
          'Likely, no time to think: Prepare it|Rare, but terrible: Prepare it anyway|Likely, with plenty of time: Decide when it happens|Rare and harmless: Forget about it',
        ),
      ),
    ],
  ),
  1119: lesson(
    [
      page(
        'No plan survives Monday morning',
        `The plan was perfect. Then the elevator's out of order, somebody has parked in front of the gate, and the box is heavier than it says on the label. No plan knows about everything, and it doesn't have to.

What it needs is somebody who looks up while carrying it out. Is what I expected actually true? If not, what now? This is [[execution monitoring]], and it turns a plan on paper into one that works.`,
        loop('Do one step|Look|As expected?|If not, plan again'),
      ),
      page(
        'Three ways to check',
        `You can check little or a lot. Take a robot that's bringing a box to room 12, while somebody closes the door to room 12 in the meantime. When does it notice?`,
        choose('only the next step|the rest of the plan|whether there’s a better way', [
          'If it checks {}, it notices the closed door when it’s **standing in front of it**.',
          'If it checks {}, it hears about the door right away and **turns around early**.',
          'If it checks {}, it even notices that a door has been *opened* and takes the **shortcut**.',
        ]),
      ),
    ],
    [
      page(
        'Repair or start over?',
        `Something's gone wrong. You could throw the plan away and make a new one. Or you could try to get back to the point where the old one still fits: go around the parked car, and then on as planned.

Repairing is usually faster and causes less of a stir. But if you repair a plan ten times, you end up with something nobody would ever have planned that way. At some point, a fresh start is cheaper.`,
        compare(
          'Repair=Small detour, then back to the old plan. Good for small surprises.',
          'Start over=A new plan from here to the goal. Good if a lot has changed.',
        ),
      ),
      page(
        'A plan in space',
        `In May 1999, a spacecraft called Deep Space 1 did its own planning for the first time, tens of millions of miles from earth. The people on the ground only gave it goals. Go through what happened.`,
        walk(
          'Goals=NASA sends up: take pictures, fire the engine, watch the systems.|Plan=The software on board works out what to do when, and starts.|Trouble=The engine didn’t shut off as planned, because of a fault in the software.|People step in=The team on the ground stops the experiment, finds the cause and gives it a new set of goals.|Result=It makes a new plan and reaches all of its goals in the end.',
        ),
      ),
    ],
    [
      page(
        'How long should a plan be?',
        `If a lot changes, long plans are a waste. Nobody works out in the morning which lane they'll be driving in at 5:14 p.m. You have a rough plan for the day and an exact one for the next ten seconds, and the exact one is remade all the time.

Robots do it the same way. The rougher the plan, the further it reaches.`,
        labels(
          'stack',
          'Today=Deliver 40 boxes. Remade once an hour.|Next five minutes=The route to room 12. Remade whenever something’s in the way.|Next second=How fast the wheels turn. Remade ten times a second.',
        ),
      ),
    ],
  ),
  1120: lesson(
    [
      page(
        'Three hundred robots under the shelves',
        `In a warehouse, robots carry whole shelves to the people who pack. There are 300 of them on one floor, in narrow lanes, and an order has to leave within 30 minutes. You're asked how you'd control that.

It's tempting to say “A* for each robot”. Then all of them take the shortest way at the same time, and there's a traffic jam in the main aisle. The robots aren't the problem. The robots *together* are.`,
        wire(
          'Orders:0:0|Assignment:1:0|Route planner:2:0|Packing station:0:1|Robots:1:1|Floor map:2:1',
          '0>1 What’s needed|1>2 Who goes where|2>4 Lanes and times|4>3 Bring shelves|5<>2 Who’s where, when',
          [2],
        ),
      ),
      page(
        'Four decisions, one after another',
        `Planning everything at once would be the best, and it's hopeless with 300 robots. So break it up from the top down.`,
        parts(
          'stack',
          'Which shelf?=The item is on five shelves. Take one that also has something for the next order.|Which robot?=The nearest one that’s free and has enough battery.|Which way?=Not just where, but when. Each square may only be taken by one robot at a time.|What now?=Something fell down, a robot has stopped. Plan again for those nearby.',
        ),
      ),
    ],
    [
      page(
        'Book the square in advance',
        `Think of the floor as a hotel. Each square has a calendar, and each robot books: “Square 17 at 10:04:03.” The next one sees that it's taken and waits a second or goes around.

So the search runs through places *and* times. “Waiting” becomes a move like any other. The first robot plans freely, the second one around it, and so on. That isn't perfect, but it's quick, and nobody bumps into anybody.`,
        lanes(
          'Robot 1|Square 17|Robot 2',
          '0>1 Books 10:04:03|2>1 Wants 10:04:03|1>2 Taken|2 Waits one second|2>1 Books 10:04:04',
        ),
      ),
      page(
        'More robots, more parcels?',
        `Each new robot brings more shelves, but also takes up space. From some point on, they mostly stand in each other's way.`,
        dial(
          'Robots on this floor',
          [50, 500, 300, 50],
          (n) => {
            const k = Math.round((n * 4 * Math.max(0.05, 1 - (n / 620) ** 2)) / 10) * 10
            return `{} robots bring about **${k.toLocaleString('en-US')}** shelves an hour, or ${(k / n).toFixed(1)} each.${n >= 400 ? ' More robots, but fewer shelves. They’re standing in traffic.' : ''}`
          },
          (n) =>
            columns(
              [100, 200, 300, 400, 500]
                .map((k) => `${k}:${Math.round(k * 4 * Math.max(0.05, 1 - (k / 620) ** 2))}`)
                .join('|'),
              '',
              `Shelves an hour, now with ${n}`,
            ),
        ),
      ),
    ],
    [
      page(
        'What you answer',
        `“I'd break it up: choose the shelf, choose the robot, then plan routes with times, so that no two robots book the same square. Everything's recalculated on a rolling basis for the next 30 seconds only, because something always comes up. And I'd measure how many shelves an hour arrive, and not how short the routes are.”

Up to here, a robot knew where it was and what was going on. In the next unit, that's no longer certain.`,
        cheat(
          'Robots in a warehouse',
          'Break it up: Shelf, robot, route, surprises|Route: Places and times, one robot per square|Horizon: Only the next 30 seconds|Order: Whoever’s in the biggest hurry books first|Measure: Shelves an hour',
        ),
      ),
    ],
  ),
}
