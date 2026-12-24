import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, sim, wire } from '../read/model.ts'

// Times and very large numbers, in words
const time = (s: number) =>
  s < 0.001
    ? 'under 1 ms'
    : s < 1
      ? n0(s * 1000) + ' ms'
      : s < 90
        ? n0(s) + ' s'
        : s < 5400
          ? n0(s / 60) + ' min'
          : s < 172800
            ? n0(s / 3600) + ' h'
            : s < 31557600
              ? n0(s / 86400) + ' days'
              : n0(s / 31557600) + ' years'
const big = (n: number) =>
  n < 1e6
    ? n0(n)
    : n < 1e9
      ? (n / 1e6).toFixed(1) + ' million'
      : n < 1e12
        ? (n / 1e9).toFixed(1) + ' billion'
        : (n / 1e12).toFixed(1) + ' trillion'
const digits = (power: number) => 'a number with ' + n0(Math.floor(power) + 1) + ' digits'

// Twelve interviews about artificial intelligence, one for each unit.
const all: Case[] = [
  {
    title: 'The night shift',
    brief:
      'Our robots clean 40 office floors at night. Chairs get moved, bags are left behind, and at seven, everything has to be clean. Design the program inside such a robot.',
    aim: 'Do you describe the world before you build the robot?',
    asks: [
      [
        'What can the robot see?',
        'About a yard ahead, and the dirt right under it.',
        'So it never sees the whole floor. It has to remember where it’s been, or it won’t know when it’s done.',
      ],
      [
        'How do you find out whether it’s clean?',
        'Someone walks through ten rooms in the morning and gives points.',
        'That’s the measure. Don’t count what the robot picks up. Count how clean it is afterward.',
      ],
      [
        'Does the floor change while it’s working?',
        'Hardly ever. But from one night to the next, there’s always something in a different place.',
        'The map from yesterday is a good start and not the truth. Each square needs a “last seen” time.',
      ],
      [
        'What must never happen?',
        'It must never fall down the stairs or block an emergency exit.',
        'Those aren’t points you can weigh against others. They need their own part that always wins.',
      ],
    ],
    dials: [
      { name: 'Square feet per floor', min: 2000, max: 40000, step: 1000, start: 15000 },
      { name: 'Square feet a minute', min: 10, max: 120, step: 10, start: 40 },
      { name: 'Time lost on detours', min: 0, max: 60, step: 5, start: 25, unit: '%' },
    ],
    math: ([area, speed, lost]) => {
      const hours = area / speed / 60 / (1 - lost / 100)
      return [
        ['Hours for one floor', hours.toFixed(1)],
        ['Robots per floor, for an 8-hour night', n0(Math.ceil(hours / 8))],
        ['Robots for all 40 floors', n0(40 * Math.ceil(hours / 8))],
      ]
    },
    say: ([area, speed, lost]) =>
      `Just driving over ${n0(area)} square feet takes ${(area / speed / 60).toFixed(1)} hours. Detours and empty runs add ${n0((area / speed) * (1 / (1 - lost / 100) - 1))} minutes, and a better plan can save only those.`,
    plan: wire(
      'Sensors:0:1|Map:1:0|Decide:2:0|Wheels:2:1|Safety stop:1:1|Office:0:0',
      '0>1 What’s here|1>2 What’s still missing|2>3 Next square|0>4 Stairs? A person?|4>3 Always wins|1>5 Report in the morning',
      [1],
    ),
    steps: [
      [
        'See and remember',
        'The sensors only know one square. The map puts all of them together, each with the time it was last seen.',
        3,
        2,
      ],
      [
        'Go',
        'It heads for the nearest square that hasn’t been cleaned. If the way’s blocked, it notes that and picks the next one.',
        4,
        3,
      ],
      [
        'Something that can always stop it',
        'A small, separate part watches for stairs and people. It doesn’t care about any plan, and nothing can switch it off.',
        5,
        5,
      ],
      [
        'Report',
        'In the morning, the office gets a map with the rooms that weren’t done, and the reason why.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'The robots cheat',
        ask: 'We’ve started to reward dirt picked up, by the pound. Now one of them empties its bag and cleans it up again. What happened?',
        weak: 'There must be a bug in the software.',
        strong:
          'It does exactly what it’s paid for. Pay for a clean floor at seven instead: points for each clean square, and none for the dirt in the bag.',
        at: [2, 5],
      },
      {
        name: 'Somebody works late',
        ask: 'On the 12th floor, a person is sitting at their desk until midnight.',
        weak: 'The robot waits until they’re gone.',
        strong:
          'It does the other rooms first and comes back. If the room’s still in use at five, it goes on the list for the office. Never vacuum around someone’s feet.',
        at: [1, 4],
      },
      {
        name: 'A new wall',
        ask: 'Over the weekend, they put in a new wall. Yesterday’s map is wrong.',
        weak: 'Someone has to load a new map.',
        strong:
          'What it sees now beats what it remembers. It corrects the squares as it runs into them, and if a lot of them are off, it explores the floor again from scratch.',
        at: [0, 1],
      },
    ],
    more: [
      [
        'Would a robot without a memory do?',
        'In one room, yes: it drives around at random and gets there eventually. On a whole floor, it cleans the same spot ten times, and it never knows when it’s finished.',
      ],
      [
        'Why not put a camera on the ceiling?',
        'It makes everything easier, since the world becomes fully visible. But on 40 floors with offices, people will have something to say about that.',
      ],
      [
        'How would you compare two versions?',
        'Same floor, same dirt, same night. In a simulation first, with a hundred different floors, and then on two real ones.',
      ],
    ],
    sheet: cheat(
      'Cleaning robot on one card',
      'Measure: Clean floor at seven, not dirt in the bag|Sees: Only one yard, so it needs a map|Plan: Nearest square that’s not done|Safety: A separate part that always wins|Morning: What wasn’t done, and why',
    ),
    model: sim(
      'rooms',
      { mind: 'reflex', cat: true },
      'Choose a robot that has at least 80 points by the end of the night.',
      'points>=80',
    ),
  },
  {
    title: 'As few changes as possible',
    brief:
      'Our app finds trips in a city with 400 stops and 60 lines. People with a suitcase don’t want the fastest trip. They want to change as little as possible. Design the search.',
    aim: 'Do you choose the states before you choose the algorithm?',
    asks: [
      [
        'What exactly is the best trip?',
        'The one with the fewest changes. If there are several, take the one that arrives first.',
        'Two goals in a fixed order. So you search by number of changes, and only then look at the clock.',
      ],
      [
        'Is it enough to know which stop I’m at?',
        'What do you mean by that?',
        'On the same stop, it matters which line you’re sitting in. So a state is a stop *and* a line.',
      ],
      [
        'Do all lines run all the time?',
        'No. After midnight, only eight of them do.',
        'The time is part of the question. A connection only counts if you can still catch it.',
      ],
      [
        'How long may it take?',
        'Half a second, even on a Friday at five.',
        'With so few stops, that’s easy. You don’t need a clever guess here, just a clean search.',
      ],
    ],
    dials: [
      { name: 'Stops', min: 100, max: 10000, step: 100, start: 400 },
      { name: 'Lines per stop', min: 1, max: 6, step: 1, start: 3 },
      { name: 'Changes', min: 0, max: 5, step: 1, start: 2 },
    ],
    math: ([stops, per_, changes]) => {
      const lines = Math.round((stops * per_) / 20)
      let reach = 1
      for (let i = 0; i < changes; i++) reach = Math.min(lines, reach * (1 + 20 * (per_ - 1)))
      return [
        ['Lines in the network', n0(lines)],
        ['States: stop and line', n0(stops * per_)],
        ['Lines you can reach', n0(Math.min(lines, reach))],
      ]
    },
    say: ([stops, per_, changes]) =>
      `If each line has about 20 stops, ${n0(stops)} stops make ${n0(stops * per_)} states. Going line by line, ${changes + 1} round${changes ? 's are' : ' is'} enough to find everything with up to ${changes} change${changes === 1 ? '' : 's'}.`,
    plan: wire(
      'App:0:0|Search:1:0|Lines and stops:2:0|Timetable:2:1|Live delays:1:1|Common trips:0:1',
      '0>1 From, to, when|1>2 Which lines stop here?|1>3 Can I still catch it?|4>3 Running late|1>0 Up to three trips|1>5 Keep for a minute',
      [1],
    ),
    steps: [
      [
        'Line by line',
        'Round 0: all lines at the first stop. Round 1: all lines you can change to from those. The first round that gets there has the fewest changes.',
        3,
        2,
      ],
      [
        'With the clock',
        'For each stop, note the earliest time you can be there in this round. Whoever’s later than that is dropped.',
        4,
        3,
      ],
      [
        'As it really is',
        'Delays change the timetable every few seconds. The search doesn’t need to know about that. It just reads the current times.',
        5,
        4,
      ],
      [
        'Give a choice',
        'The app shows the best trip for each number of changes. The most common ones are kept for a minute.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'One change less, an hour longer',
        ask: 'With one change it takes 25 minutes, and without any it takes 85. What do you show?',
        weak: 'The one without a change. That’s how it was ordered.',
        strong:
          'Both. You can’t know what an hour is worth to somebody with two suitcases. Leave out only the trips that are worse in *every* way.',
        at: [0, 1],
      },
      {
        name: 'The elevator is broken',
        ask: 'Someone uses a wheelchair, and at Main Street, the elevator’s out.',
        weak: 'We show a warning next to the trip.',
        strong:
          'Then a change at Main Street doesn’t exist for them. Remove it before searching, and the search finds a different way on its own.',
        at: [2],
      },
      {
        name: 'A line is closed',
        ask: 'Line 4 is closed from noon on. When does your app know?',
        weak: 'After the next update tonight.',
        strong:
          'It comes in through the live data within a minute. The kept trips with line 4 are thrown away, and whoever’s on their way gets a message.',
        at: [4, 5],
      },
    ],
    more: [
      [
        'Why breadth first and not depth first?',
        'Breadth first finishes everything with one change before it looks at two. The first hit is the best one. Depth first would come back with the first trip it finds, even if it has nine changes.',
      ],
      [
        'When would you need a guess about the distance?',
        'With a road map of a country. There, millions of places would be searched in the wrong direction. With 60 lines, it isn’t worth the trouble.',
      ],
      [
        'How do you test it?',
        'With a slow, simple search that tries everything. Both have to give the same answer on 10,000 random trips in a small city.',
      ],
    ],
    sheet: cheat(
      'Trip planner on one card',
      'State: Stop and line, not just the stop|Order: Round by round, one more change each time|Clock: Earliest arrival at each stop|Choice: One trip per number of changes|Test: Against a search that tries everything',
    ),
    model: sim(
      'maze',
      { way: 'dfs', map: 1 },
      'Say the mud is a slow line. Pick a search whose trip costs 18 or less.',
      'found=1 cost<=18',
    ),
  },
  {
    title: 'Directions for a whole country',
    brief:
      'Our map has 20 million intersections, and 3,000 people a second want a route. Design the part that finds it, traffic included.',
    aim: 'Do you know what you can calculate ahead of time?',
    asks: [
      [
        'How fast does it have to be?',
        'A tenth of a second, everything included.',
        'A plain search looks at millions of intersections. That’s seconds, not milliseconds.',
      ],
      [
        'Does it have to be the very best route?',
        'If it’s a minute longer, nobody will notice.',
        'That gives you room to simplify. But say how far off you might be.',
      ],
      [
        'How fresh does the traffic have to be?',
        'Two minutes. The roads themselves change once a week.',
        'What rarely changes, you prepare overnight. What changes all the time, you add at the last moment.',
      ],
      [
        'What share of the drivers uses our app?',
        'On some roads, nearly half of them.',
        'Then your advice *makes* the traffic. You can’t treat it like the weather.',
      ],
    ],
    dials: [
      { name: 'Intersections, in millions', min: 1, max: 50, step: 1, start: 20 },
      { name: 'Routes a second', min: 100, max: 20000, step: 100, start: 3000 },
      { name: 'Drivers who take the tip', min: 0, max: 100, step: 5, start: 40, unit: '%' },
    ],
    math: ([nodes, routes, follow]) => [
      ['Plain search, one route', time((nodes * 1e6) / 2 / 5e6)],
      ['Processors for that', n0((routes * nodes) / 10)],
      ['With shortcuts, at 1 ms', n0(Math.ceil(routes / 1000)) + ' processors'],
      ['Cars an hour on the detour', n0(60 * follow)],
    ],
    say: ([, , follow]) =>
      `Say 6,000 cars an hour are heading for a jam, and the side road can take 1,500. If ${per(follow)} of them follow the tip, that’s ${n0(60 * follow)}, so ${60 * follow > 1500 ? 'the detour becomes the next jam' : 'the side road can handle it'}.`,
    plan: wire(
      'Phone:0:0|Search:1:0|Map with shortcuts:2:0|Overnight:2:1|Traffic now:1:1|Cars on the road:0:1',
      '0>1 From, to|1>2 From both ends|3>2 New shortcuts|4>1 Speed on each road|5>4 Where and how fast|1>0 Route and time',
      [2],
    ),
    steps: [
      [
        'Search from both ends',
        'One search starts here, the other at the goal, and they meet in the middle. Both only go up to bigger and bigger roads.',
        3,
        2,
      ],
      [
        'Prepare',
        'Overnight, the map gets shortcuts: “from this exit to that one, 41 minutes”. After that, a search needs about a thousand steps instead of millions.',
        4,
        3,
      ],
      [
        'Add the traffic',
        'The shortcuts stay, and only their times get updated. That takes seconds for the whole country, so it can be done every two minutes.',
        5,
        4,
      ],
      [
        'Close the loop',
        'The phones on the road report how fast they’re moving. That makes the traffic data, and it shows whether the arrival time was right.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'Everyone on the same detour',
        ask: 'There’s an accident on the highway. A minute later, thousands of cars are driving through a small village.',
        weak: 'We always show the fastest route. That’s what people want.',
        strong:
          'Count whom you’ve already sent there, and add them to the travel time. Then the side road gets slower with each tip, and the rest stay on the highway. Leave streets in front of schools out completely.',
        at: [1, 4],
      },
      {
        name: 'No signal in the mountains',
        ask: 'The driver takes a wrong turn, and there’s no connection.',
        weak: 'Then they have to wait until there is one.',
        strong:
          'The phone has the area around the route saved. That’s small, so even a plain search is quick there. It’s without traffic, and the app says so.',
        at: [0],
      },
      {
        name: 'The guess is too high',
        ask: 'Somebody made the guess about the distance bigger to save time. Now some routes are strangely long.',
        weak: 'We go back to the old version.',
        strong:
          'A guess that’s too high no longer guarantees the best route. Limit it: 10% too high means at most 10% longer. And test against the exact search every night.',
        at: [1],
      },
    ],
    more: [
      [
        'Why isn’t A* with straight-line distance enough?',
        'It’s right and much better than nothing. But across a whole country, it still looks at hundreds of thousands of intersections, because the straight line knows nothing about highways.',
      ],
      [
        'How do you know the arrival time is right?',
        'Compare each promised time with the real one. If you say 40 minutes, half should arrive earlier and half later. And people forgive five minutes too early more easily than five too late.',
      ],
      [
        'What if a new road opens?',
        'It goes into the overnight run. Until then, it can be added as an exception, and the search checks it on the side.',
      ],
    ],
    sheet: cheat(
      'Route planner on one card',
      'Overnight: Shortcuts, since roads rarely change|Every two minutes: Times from the traffic|Per route: Search from both ends, about 1 ms|Detours: Count whom you’ve already sent there|Check: Promised time against real time',
    ),
    model: sim(
      'atlas',
      { from: 7, to: 4, way: 1, factor: 1, jams: [] },
      'Put a jam on the route and search again. It should find another way.',
      'jams>=1 found=1 best=1',
    ),
  },
  {
    title: 'Two hundred stops before noon',
    brief:
      'Every morning, eight vans deliver 200 packages in one city. At the moment, the drivers sort the stops by hand. Design a program that plans the routes.',
    aim: 'Do you admit that you won’t find the best one?',
    asks: [
      [
        'Does it have to be the shortest route?',
        'No. It has to be better than ours, and ready at six.',
        'So you don’t need a proof. You need something good within a minute, and a number that shows how good it is.',
      ],
      [
        'Can any van go anywhere?',
        'Yes, but each one only fits 30 packages.',
        'First split up the stops, and then order them. Both influence each other, so swap stops between vans, too.',
      ],
      [
        'Are there fixed times?',
        'Two pharmacies want to be served before nine.',
        'That’s a hard rule. A shorter route that gets there at 9:20 isn’t a solution.',
      ],
      [
        'What happens when something changes on the way?',
        'It does, every single day.',
        'Then don’t start over. Repair the plan, and leave the next few stops the way they are.',
      ],
    ],
    dials: [
      { name: 'Stops', min: 20, max: 400, step: 10, start: 200 },
      { name: 'Vans', min: 1, max: 20, step: 1, start: 8 },
      { name: 'Cost of a mile', min: 20, max: 200, step: 10, start: 90, unit: '¢' },
    ],
    math: ([stops, vans, cents]) => {
      const each = Math.ceil(stops / vans)
      let power = 0
      for (let i = 2; i <= each; i++) power += Math.log10(i)
      const miles = 0.71 * Math.sqrt(stops * 100) * (1 + vans / 20)
      return [
        ['Stops per van', n0(each)],
        ['Ways to order them', digits(power)],
        ['Miles a day, all vans', n0(miles)],
        ['Saved in a year at 15% less', money((miles * 0.15 * 300 * cents) / 100)],
      ]
    },
    say: ([stops, vans]) =>
      `A good tour through ${n0(stops)} points in 100 square miles is roughly 0.71 times the square root of ${n0(stops)} times 100. So you know how many miles to expect from ${n0(vans)} ${vans === 1 ? 'van' : 'vans'} before the program has even started.`,
    plan: wire(
      'Packages:0:0|Split up:1:0|Untangle:2:0|Drivers:2:1|Office:1:1|Driving times:0:1',
      '0>1 200 addresses|1>2 A rough start|2>3 A route for each van|3>4 Nobody’s home|4>1 Changes|5>1 Real minutes, not miles',
      [2],
    ),
    steps: [
      [
        'Start roughly',
        'Split the city into areas, one per van, and always go to the nearest stop. That takes a second and is about 25% too long.',
        3,
        2,
      ],
      [
        'Untangle',
        'Take out two connections, put them back crosswise, and keep it if it gets shorter. Then move single stops from one van to another. Repeat for 30 seconds.',
        4,
        3,
      ],
      [
        'Changes during the day',
        'If nobody’s home, the office puts the stop back in. The program only finds the best gap for it, and the driver sees one change and not a new plan.',
        5,
        5,
      ],
      [
        'Reality',
        'Calculate with minutes from the traffic, not with miles on the map. A bridge at eight in the morning is far away, even if it’s close.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'It’s stuck',
        ask: 'After ten seconds, it doesn’t get any better, but the driver spots a detour right away.',
        weak: 'Then it’s the best one.',
        strong:
          'It’s only the best one *nearby*. Shake it up: cut the route in three places, put it back together, and untangle again. Or accept worse steps now and then, and less and less often.',
        at: [2],
      },
      {
        name: 'A driver ignores the plan',
        ask: 'One of them never follows your order, and is faster anyway.',
        weak: 'We tell them to stick to the plan.',
        strong:
          'Ask why. They probably know where you can’t park, or which gate opens at eight. Put that into the driving times, and everyone benefits.',
        at: [3, 5],
      },
      {
        name: 'Van 5 breaks down',
        ask: 'It’s ten o’clock, and 14 packages are in a van that’s not going anywhere.',
        weak: 'Calculate everything again from the start.',
        strong:
          'Leave the next two stops of each driver as they are. Insert the 14 where they cost the least, those with a fixed time first, and send someone to pick them up.',
        at: [3, 4],
      },
    ],
    more: [
      [
        'How do you know how good it is without the best one?',
        'On 12 stops, I can calculate the best one and compare. For 200, there are lower limits: no route can be shorter than the cheapest net that connects all stops.',
      ],
      [
        'Would you use evolution for this?',
        'It works, but it has to be told how to cross two routes without visiting a stop twice. Untangling is simpler and usually better.',
      ],
      [
        'What if the drivers don’t like it?',
        'Fair question. Equal hours for everyone may matter more than the last three miles. Then that belongs in the goal.',
      ],
    ],
    sheet: cheat(
      'Delivery routes on one card',
      'Promise: Good in a minute, not perfect|Start: Areas, then the nearest stop|Improve: Untangle, move, shake it up|Hard rules: Fixed times, 30 packages|On the way: Repair, don’t start over',
    ),
    model: sim(
      'tour',
      { cities: 14, seed: 5, start: 'near' },
      'Untangle this morning’s route until it has no more crossings and is at most 5% too long.',
      'crossings=0 over<=5',
    ),
  },
  {
    title: 'An opponent for the subway',
    brief:
      'We make a game like Connect Four for phones. People play it on the subway, without a connection. Design the opponent.',
    aim: 'Do you ask whether it should win at all?',
    asks: [
      [
        'Is it supposed to win?',
        'No! People should win about half of the time, and it should feel like a real game.',
        'So the goal is a *good* opponent, not the strongest one. That changes the whole design.',
      ],
      [
        'How long may it think?',
        'Half a second at most, on a phone that’s five years old.',
        'You need a clock that stops the search at any time and still has an answer.',
      ],
      [
        'Is there any luck, or anything hidden?',
        'No. Both see everything.',
        'Then looking ahead is enough. No dice and no guessing what somebody’s holding.',
      ],
      [
        'May it use the battery?',
        'As little as possible. Nobody keeps a game that empties their phone.',
        'Think less when the situation is clear, and only use the full time when it gets tricky.',
      ],
    ],
    dials: [
      { name: 'Moves per turn', min: 2, max: 35, step: 1, start: 7 },
      { name: 'Moves ahead', min: 1, max: 8, step: 1, start: 6 },
      { name: 'Boards a second, in thousands', min: 10, max: 1000, step: 10, start: 200 },
    ],
    math: ([wide, deep, speed]) => {
      const every = wide ** deep,
        cut = wide ** Math.ceil(deep / 2) + wide ** Math.floor(deep / 2)
      return [
        ['Every board', big(every)],
        ['Time for that', time(every / speed / 1000)],
        ['With skipping, at best', big(cut)],
        ['Time for that', time(cut / speed / 1000)],
      ]
    },
    say: ([wide, deep]) =>
      `Every further move multiplies the work by ${wide}. If the best moves come first, skipping saves so much that you can look almost twice as far ahead in the same time: ${deep} moves for the price of about ${Math.ceil(deep / 2)}.`,
    plan: wire(
      'Board:0:0|Possible moves:1:0|Look ahead:2:0|Score:2:1|Clock:1:1|Level:0:1',
      '0>1 Whose turn?|1>2 The good ones first|2>3 When it can’t look further|4>2 Time’s up|4>0 Best move so far|5>4 How long, how deep',
      [2],
    ),
    steps: [
      [
        'Look ahead',
        'For each move, the best answer, and the best answer to that. Look at the moves in the middle first, because they’re usually better, and then skip the rest.',
        3,
        2,
      ],
      [
        'Score',
        'You can’t reach the end of the game. So stop after a few moves and count: open threes, twos, stones in the middle.',
        4,
        3,
      ],
      [
        'The clock',
        'First look one move ahead, then two, then three. When the time’s up, there’s always a finished answer from the last round.',
        5,
        5,
      ],
      [
        'The level',
        'It sets how deep it looks and how picky it is. It never makes a stupid move on purpose, but it may take one that’s almost as good.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: '“Easy” feels stupid',
        ask: 'On the easy level, it sometimes gives away the game for no reason. People feel they’re being made fun of.',
        weak: 'We let it make fewer random mistakes.',
        strong:
          'People make mistakes because they don’t *see* something, not at random. So let it look only two moves ahead. It’ll fall for a trap, but never overlook four in a row right in front of it.',
        at: [5, 2],
      },
      {
        name: 'Always the same game',
        ask: 'Somebody has found an opening that always wins, and it’s now on a video.',
        weak: 'We change the scoring.',
        strong:
          'If several moves are nearly as good, pick one of them at random. Then no game is like another. And it can remember the last ten games it lost, and avoid those paths.',
        at: [1, 3],
      },
      {
        name: 'A bigger board',
        ask: 'Marketing wants a version with 15 columns.',
        weak: 'We make it look less far ahead.',
        strong:
          'Fifteen moves per turn instead of seven: six moves ahead go from 118 thousand to 11 million boards. Only look at columns near other stones, or play random games and count who wins.',
        at: [1, 2],
      },
    ],
    more: [
      [
        'Why not a neural network?',
        'It could judge boards better than counting threes. But the search would still be needed, and for this game, the simple way is strong enough and runs on any phone.',
      ],
      [
        'How do you test the levels?',
        'Let them play a thousand games against each other. Each level should beat the one below it about 70 times out of 100. Then real people try it.',
      ],
      [
        'Isn’t the game solved?',
        'Yes, since 1988: with perfect play, whoever starts wins. You could look up the perfect move, but nobody would enjoy playing against that.',
      ],
    ],
    sheet: cheat(
      'Game opponent on one card',
      'Goal: A good game, not the most wins|Search: Best moves first, skip the rest|Clock: One move deeper each round, always an answer ready|Level: See less far, no stupid mistakes|Variety: Random choice among nearly equal moves',
    ),
    model: sim(
      'four',
      { mind: 'ahead', depth: 1 },
      'Make the opponent look at least four moves ahead, and play three moves against it.',
      'depth>=4 moves>=3',
    ),
  },
  {
    title: 'Everyone has an exam',
    brief:
      'A university has 120 exams, 8,000 students and 30 time slots. Nobody can take two exams at once. Design a program that makes the timetable.',
    aim: 'Do you separate what must be from what would be nice?',
    asks: [
      [
        'What must never happen?',
        'Two exams at the same time for one student, or more people than seats.',
        'Those are hard limits. A plan that breaks one of them isn’t a plan.',
      ],
      [
        'And what would be nice?',
        'Not two in a row, and big exams early, so there’s time to grade them.',
        'Those are wishes, with a price for each one that isn’t met. Never mix them with the hard limits.',
      ],
      [
        'What if it can’t be done?',
        'Then I’d like to know why.',
        '“No solution” isn’t enough. Name the exams that get in each other’s way.',
      ],
      [
        'Will the plan change after it’s been published?',
        'Always. Two or three professors get in touch every time.',
        'So a repair has to touch as few exams as possible. Thousands of people have already booked their trains.',
      ],
    ],
    dials: [
      { name: 'Exams', min: 20, max: 400, step: 10, start: 120 },
      { name: 'Students', min: 500, max: 30000, step: 500, start: 8000 },
      { name: 'Time slots', min: 5, max: 60, step: 1, start: 30 },
    ],
    math: ([exams, students, slots]) => [
      ['Pairs of exams to check', n0((exams * (exams - 1)) / 2)],
      ['Possible timetables', digits(exams * Math.log10(slots))],
      ['Seats per slot, 5 exams each', n0((students * 5) / slots)],
    ],
    say: ([exams, students, slots]) =>
      `Trying them all is hopeless. But checking a plan is easy: ${n0((exams * (exams - 1)) / 2)} pairs. And before anything else, ${n0((students * 5) / slots)} people have to fit into the rooms at the same time. If they don’t, no program will help.`,
    plan: wire(
      'Registrations:0:0|Clashes:1:0|Solver:2:0|Rooms:2:1|Draft:1:1|Exam office:0:1',
      '0>1 Who takes what|1>2 Never together|3>2 How many seats|2>4 Timetable|5>4 Moves by hand|4>1 Check again',
      [2],
    ),
    steps: [
      [
        'Draw the clashes',
        'One dot per exam, and a line between two exams if somebody takes both. Now it’s a map to color: neighbors never get the same slot.',
        3,
        2,
      ],
      [
        'Solve it',
        'The exam with the fewest options left comes first. After each choice, cross out the slot for its neighbors. And the rooms have a say, too.',
        4,
        3,
      ],
      [
        'Improve',
        'The first plan that works is only the start. Then move and swap exams as long as more wishes come true, without ever breaking a hard limit.',
        5,
        4,
      ],
      [
        'People have the last word',
        'The office can move exams by hand. The program shows right away which clashes that would cause.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'It doesn’t work',
        ask: 'With 25 slots instead of 30, the program finds nothing. What do you tell the dean?',
        weak: 'That there’s no solution.',
        strong:
          '“These 27 exams all clash with one another, so 27 slots is the minimum.” Or two options: two more slots, or a second date for one of the courses.',
        at: [2, 5],
      },
      {
        name: 'A room is flooded',
        ask: 'Three days before the first exam, the biggest hall is gone.',
        weak: 'We run the program again.',
        strong:
          'A new run would move everything around. Fix all exams where they are, release only those from the hall, and always move the one with the fewest consequences.',
        at: [3, 4],
      },
      {
        name: 'Three in one day',
        ask: 'A student writes: “I have exams at 8, 11 and 2.”',
        weak: 'It’s allowed, so there’s nothing to do.',
        strong:
          'It’s allowed, but a wish with a high price. Count how many people are affected. If it’s one, offer a second date. If it’s 200, move the exam.',
        at: [4],
      },
    ],
    more: [
      [
        'When would you use a ready-made solver?',
        'Right away. You describe the limits, and it does the searching. Writing my own only pays off if something about the problem is really unusual.',
      ],
      [
        'Why the tightest exam first?',
        'If it’s going to fail, it should fail early. An exam with two options left at the end would tear down everything that’s been built before.',
      ],
      [
        'How do you check that the plan is right?',
        'With a separate, tiny program that only counts: clashes, seats, slots. Never trust the solver to grade itself.',
      ],
    ],
    sheet: cheat(
      'Exam timetable on one card',
      'Must: No clashes, enough seats|Wish: Not two in a row, with a price|Solve: Tightest first, tell the neighbors|Impossible: Name the group that’s stuck|After publishing: Change as little as possible',
    ),
    model: sim(
      'exams',
      { slots: 3, wish: true, spread: false },
      'Find a plan without clashes in which at most 30 students have two in a row.',
      'clashes=0 wishes<=30',
    ),
  },
  {
    title: 'Who gets the benefit?',
    brief:
      'A city pays a housing benefit. 4,000 people apply each month, and it takes six weeks until they hear back. Design a program that speeds this up.',
    aim: 'Can you explain every single decision?',
    asks: [
      [
        'Who decides in the end?',
        'A case worker signs each letter.',
        'So the program suggests and explains. It has to be built for the person who checks it.',
      ],
      [
        'Does it have to give reasons?',
        'Yes. Whoever’s turned down has a right to know why, and can object.',
        'That speaks for written rules. “The network said 0.43” isn’t a reason.',
      ],
      [
        'How often do the rules change?',
        'Twice a year, usually in January and July.',
        'Rules belong in a list that experts can read and change. Not in the code.',
      ],
      [
        'What if something’s missing in the application?',
        'That happens in one out of three.',
        '“Unknown” isn’t the same as “no”. The program should find out the *one* missing thing that would decide it, and ask for that.',
      ],
    ],
    dials: [
      { name: 'Applications a month', min: 100, max: 20000, step: 100, start: 4000 },
      { name: 'Clear cases', min: 20, max: 95, step: 5, start: 70, unit: '%' },
      { name: 'Minutes for an unclear one', min: 10, max: 120, step: 5, start: 45 },
    ],
    math: ([month, clear, minutes]) => {
      const before = (month * minutes) / 60,
        after = (month * (1 - clear / 100) * minutes + month * (clear / 100) * 5) / 60
      return [
        ['Hours a month today', n0(before)],
        ['Hours with the program', n0(after)],
        ['Full-time people, before and after', n0(before / 140) + ' → ' + n0(after / 140)],
      ]
    },
    say: ([month, clear, minutes]) =>
      `If a clear case still gets five minutes of a person’s time, ${n0((month * clear) / 100)} cases take ${n0((month * clear * 5) / 6000)} hours. The other ${n0(month * (1 - clear / 100))} get the full ${minutes} minutes each, and that’s where people are needed.`,
    plan: wire(
      'Application:0:0|Facts:1:0|Rules:2:0|Reasons:2:1|Case worker:1:1|Letter:0:1',
      '0>1 Entered and checked|1>2 What’s known|2>3 Which rules applied|3>4 Suggestion with reasons|4>1 Please ask for this|4>5 Decides and signs',
      [2],
    ),
    steps: [
      [
        'Facts and rules',
        'The application becomes plain facts: rent 900, two children, income 2,100. The rules stand next to them, each in one sentence, with its paragraph in the law.',
        3,
        2,
      ],
      [
        'Keep the chain',
        'Each conclusion remembers which rule and which facts it came from. That makes the explanation, all by itself.',
        4,
        3,
      ],
      [
        'What’s missing?',
        'Work backward from the goal: what would we need to know? Then ask for this one document, and not for all twelve.',
        5,
        5,
      ],
      [
        'A person decides',
        'The case worker sees the suggestion and the chain. The letter names the reasons and says how to object.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'Two rules disagree',
        ask: 'One rule says yes, another one says no. What happens?',
        weak: 'The first one in the list wins.',
        strong:
          'That must never happen quietly. Check all rules against each other before a new version goes live. If it still comes up, the case goes to a person, with both rules marked.',
        at: [2, 4],
      },
      {
        name: 'A new law in January',
        ask: 'On January 1, the income limit goes up. Which rule applies to an application from December?',
        weak: 'We change the number on New Year’s Eve.',
        strong:
          'Each rule has a “valid from” and a “valid to”. The date of the application decides. A hundred old cases run through the new version first, to see whose answer changes.',
        at: [2],
      },
      {
        name: 'Let’s just learn it',
        ask: 'We have 200,000 old decisions. Wouldn’t a neural network be simpler?',
        weak: 'Yes, and probably more accurate, too.',
        strong:
          'It would copy the old mistakes and couldn’t name a reason. But it can help elsewhere: read scanned forms, or sort out which cases are likely to be tricky. A person checks both.',
        at: [2, 3],
      },
    ],
    more: [
      [
        'Isn’t this just a lot of if and else?',
        'Almost. The difference is that the rules stand on their own. Experts can read them, you can ask them forward and backward, and each answer brings its reasons along.',
      ],
      [
        'What’s the danger when people only have to sign?',
        'They stop looking. So mix in cases where the suggestion is wrong on purpose, and measure how many get noticed.',
      ],
      [
        'How do you know it’s fair?',
        'Compare the outcomes for different groups and neighborhoods every month. Rules can be unfair as well, but at least you can see where.',
      ],
    ],
    sheet: cheat(
      'Benefit decisions on one card',
      'Rules: Outside the code, with dates and paragraphs|Unknown: Isn’t no. Ask for the one missing thing|Reasons: The chain of rules, in the letter|People: Decide, and can object|New version: First on a hundred old cases',
    ),
    model: sim(
      'rules',
      { kit: 'benefit', way: 'back', goal: 'gets support' },
      'Answer the questions for a student with a low income, and read the reasons.',
      'goal=1',
    ),
  },
  {
    title: 'Forty robots, one hall',
    brief:
      'In our warehouse, 40 robots carry shelves to the people who pack. There are narrow aisles and 1,200 orders an hour. Design the control.',
    aim: 'Do you plan for one robot or for all of them together?',
    asks: [
      [
        'Is there one brain, or does each robot have its own?',
        'You can choose. They’re all connected over Wi-Fi.',
        'One brain finds better plans. But each robot has to be able to stop on its own, even without Wi-Fi.',
      ],
      [
        'How wide are the aisles?',
        'One robot fits, two don’t.',
        'Then two can block each other forever. Paths have to be planned in space *and* time.',
      ],
      [
        'How far ahead do you know the orders?',
        'About ten minutes.',
        'So plan for a few minutes, not for the whole day. Later on, everything’s different anyway.',
      ],
      [
        'What if a robot breaks down?',
        'It happens once or twice a day.',
        'A plan that only works if nothing goes wrong isn’t much use. Planning again has to be part of normal operation.',
      ],
    ],
    dials: [
      { name: 'Orders an hour', min: 100, max: 5000, step: 100, start: 1200 },
      { name: 'Feet per order', min: 100, max: 1000, step: 50, start: 300 },
      { name: 'Time spent waiting', min: 0, max: 60, step: 5, start: 20, unit: '%' },
    ],
    math: ([orders, feet, wait]) => {
      const seconds = feet / 4 + 20
      return [
        ['One trip, at 4 feet a second', time(seconds)],
        ['Robots without any waiting', n0(Math.ceil((orders * seconds) / 3600))],
        ['Robots with waiting', n0(Math.ceil((orders * seconds) / 3600 / (1 - wait / 100)))],
      ]
    },
    say: ([orders, feet, wait]) =>
      `One trip takes ${n0(feet / 4)} seconds of driving and 20 for lifting and setting down. Shorter ways help twice, with the driving and with the traffic. If shelves that are in demand stand 20% closer, you save about ${n0(Math.ceil((orders * (feet * 0.05)) / 3600 / (1 - wait / 100)))} robots.`,
    plan: wire(
      'Orders:0:0|Who does what:1:0|Paths:2:0|Reserved squares:2:1|Robots:1:1|Watch:0:1',
      '0>1 Shelf 17 to desk 3|1>2 A task for each|2>3 Here at 9:41:07|3>4 The next ten squares|4>5 Where they really are|5>1 Plan again',
      [3],
    ),
    steps: [
      [
        'Who does what',
        'Not simply the nearest robot for each order. Look at all open orders together, so that the total distance gets small.',
        3,
        2,
      ],
      [
        'Reserve squares',
        'One after the other, each robot plans its path and books its squares by the second. The next one plans around those. Waiting is a move, too.',
        4,
        3,
      ],
      [
        'Only the next bit',
        'A robot gets just the next ten squares. If the connection drops, it finishes those and stops.',
        5,
        4,
      ],
      [
        'Compare and plan again',
        'Every second, compare the plan with reality. If one is more than two seconds late, plan again for everyone nearby.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'Stuck in the aisle',
        ask: 'A robot breaks down in the middle of an aisle. Five others are behind it.',
        weak: 'Someone goes and gets it.',
        strong:
          'Its squares are blocked right away, and the others get new paths, some of them in reverse. Its order goes to someone else. The aisle opens again when a person says so.',
        at: [3, 4],
      },
      {
        name: 'Everyone’s waiting for everyone',
        ask: 'Four robots stand at a crossing, and each one waits for the next.',
        weak: 'After a minute, they start again.',
        strong:
          'With reserved squares, it can’t come up in the first place. If it does because one was late, the one with the least urgent order backs off. And make the aisles one-way, that prevents most of it.',
        at: [2, 3],
      },
      {
        name: 'Four hundred robots',
        ask: 'Next year there’ll be ten times as many. Does it still work?',
        weak: 'With a faster computer.',
        strong:
          'Planning everyone together explodes, but planning one after the other only grows gently. Split the hall into zones with their own planners, and hand over at the borders.',
        at: [1, 2],
      },
    ],
    more: [
      [
        'Why not find the best plan for all of them at once?',
        'With 40 robots and 5 possible moves each, there are 5 to the 40th options for a single second. One after the other isn’t perfect, but it’s ready in milliseconds.',
      ],
      [
        'What would you measure?',
        'Orders per hour, and the share of time that robots spend waiting. If waiting goes up, more robots won’t help. They’d only stand in line.',
      ],
      [
        'Could the robots learn this themselves?',
        'Learning could help with *where shelves should stand*, or how long a trip really takes. For who may enter which square, I’d want rules that can be proved.',
      ],
    ],
    sheet: cheat(
      'Warehouse robots on one card',
      'Tasks: All open orders together|Paths: In space and time, one robot after the other|Orders to a robot: Only the next ten squares|Trouble: Planning again is normal|Measure: Orders per hour, share of waiting',
    ),
    model: sim(
      'blocks',
      { puzzle: 'trap', hint: true },
      'In small: three crates have to be stacked in the right order. Get it done in three moves.',
      'done=1 moves<=3',
    ),
  },
  {
    title: 'It stopped again',
    brief:
      'Our bottling line stops about twelve times a month, and each hour costs $4,000. When it happens, 30 warnings light up. Design something that tells the night shift where to look.',
    aim: 'Do you use what the engineers already know?',
    asks: [
      [
        'How many past cases do we have?',
        'Sixty that were written down properly.',
        'Too few to learn everything from data. But enough to check numbers that people estimate.',
      ],
      [
        'Who knows how the machine works?',
        'Two engineers. One of them retires in spring.',
        'Then draw it with them, from cause to effect. That way, the knowledge stays in the house.',
      ],
      [
        'How long does it take to check a part?',
        'Between one minute and an hour, depending on the part.',
        'So the most likely cause isn’t always what you check first.',
      ],
      [
        'What if the program is wrong?',
        'Then somebody has unscrewed the wrong valve for 40 minutes.',
        'Annoying, but not dangerous. It may guess, as long as it says how sure it is.',
      ],
    ],
    dials: [
      { name: 'Stops a month', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Minutes until it’s found', min: 10, max: 180, step: 5, start: 70 },
      { name: 'Cost of an hour', min: 500, max: 20000, step: 500, start: 4000, unit: '$' },
    ],
    math: ([stops, minutes, hour]) => [
      ['Lost by searching, a month', money((stops * minutes * hour) / 60)],
      ['Saved if it takes half as long', money((stops * minutes * hour) / 120)],
      ['Worth in a year', money((stops * minutes * hour) / 10)],
    ],
    say: ([stops, minutes, hour]) =>
      `This is only about the *searching*, not the repair. ${n0(stops)} stops with ${minutes} minutes each make ${n0((stops * minutes) / 60)} hours a month. Ten minutes less per stop bring ${money((stops * 10 * hour) / 60)}. That tells you how much the project may cost.`,
    plan: wire(
      'Sensors:0:0|Causes and effects:1:0|Suspects:2:0|Night shift:2:1|Repairs:1:1|Engineers:0:1',
      '0>1 What’s been seen|1>2 How likely|2>3 Check this first|3>4 What it really was|4>1 Better numbers|5>1 How it all fits together',
      [1],
    ),
    steps: [
      [
        'From warnings to suspects',
        'Most warnings are consequences. The network calculates backward: given all that we see, how likely is each cause?',
        3,
        2,
      ],
      [
        'What to check first',
        'Divide the chance by the minutes a check takes. Whatever brings the most per minute is on top of the list.',
        4,
        3,
      ],
      [
        'Learn from each case',
        'What was it really? One tap on the tablet is enough. The numbers get a little better with every stop.',
        5,
        5,
      ],
      [
        'Where the arrows come from',
        'Two afternoons with the engineers and a whiteboard. “If the pump fails, what do you notice first?”',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'The sensor lies',
        ask: 'The pressure is fine. It’s only the pressure sensor that’s broken.',
        weak: 'Then the program is wrong, of course.',
        strong:
          'The sensor gets its own dot in the network: “broken, 5%”. If the pressure’s low but nothing else fits, this explanation rises to the top by itself. And looking at it takes a minute.',
        at: [0, 1],
      },
      {
        name: 'Two things at once',
        ask: 'They replace the valve, and it still doesn’t run.',
        weak: 'We assume that there’s always just one cause.',
        strong:
          'Finding one cause makes the others less likely, but never zero. Enter “valve replaced, still stopped”, and the next suspect moves up.',
        at: [2, 3],
      },
      {
        name: 'A new machine',
        ask: 'In summer, we’ll get a second line from another company. Without any past cases.',
        weak: 'We have to wait until we have enough data.',
        strong:
          'A pump is a pump. Take over the arrows and the numbers as a first estimate, and trust them less. The first twenty stops will correct them quickly.',
        at: [1, 5],
      },
    ],
    more: [
      [
        'Why not a list of rules?',
        'Rules say “if low pressure, then valve”. Here, low pressure can have four causes, and none of them is certain. You’d have to write a rule for each combination.',
      ],
      [
        'How do you find out if the percentages are right?',
        'Collect all the cases where it said about 70%. The suspect should’ve been the cause in about 7 out of 10.',
      ],
      [
        'And if the network gets very big?',
        'Then you don’t calculate exactly anymore, but draw samples. A thousand imagined nights are enough for a ranking.',
      ],
    ],
    sheet: cheat(
      'Fault finding on one card',
      'Few cases, much know-how: Draw causes and effects|Rank: Chance divided by minutes|Sensors: Can be broken, too|Afterward: One tap for what it really was|Check: Is 70% right 7 times out of 10?',
    ),
    model: sim(
      'belief',
      { net: 'car', seen: 'dead' },
      'The same car as in the lesson. Find signs that point to an empty tank: at least 85%.',
      'dead=100 fuel>=85',
    ),
  },
  {
    title: 'A dot in the tunnel',
    brief:
      'In our navigation app, the blue dot jumps around between tall buildings and stops in tunnels. People miss their exits. Design something better.',
    aim: 'Can you combine several bad sources into a good one?',
    asks: [
      [
        'What do people really need?',
        'That the next turn is announced in time.',
        'So measure that. A dot that’s three yards off but announces the right turn is good enough.',
      ],
      [
        'Which sensors does the phone have?',
        'GPS once a second, acceleration and turning a hundred times a second.',
        'One is slow and doesn’t drift. The others are fast and drift away. They complement each other nicely.',
      ],
      [
        'Does the GPS know how accurate it is?',
        'It gives a number. Usually it’s about right.',
        'That’s your weight. Use it, but don’t trust it blindly between tall buildings.',
      ],
      [
        'Do we have a map?',
        'Yes, with every road and every tunnel.',
        'Cars drive on roads. That alone rules out most of the wrong places.',
      ],
    ],
    dials: [
      { name: 'Seconds in the tunnel', min: 5, max: 180, step: 5, start: 30 },
      { name: 'Speed is off by', min: 1, max: 20, step: 1, start: 5, unit: '%' },
      { name: 'GPS is off by, in yards', min: 3, max: 60, step: 1, start: 10 },
    ],
    math: ([seconds, off, gps]) => {
      const drift = (seconds * 29.3 * off) / 100
      return [
        ['Yards driven, at 60 mph', n0(seconds * 29.3)],
        ['Off by at the exit', n0(drift) + ' yards'],
        ['Weight of the first GPS point', per((100 * drift * drift) / (drift * drift + gps * gps))],
      ]
    },
    say: ([seconds, off, gps]) => {
      const drift = (seconds * 29.3 * off) / 100
      return `After ${seconds} seconds without GPS, the dot’s off by about ${n0(drift)} yards. ${drift > gps ? 'So the first point after the tunnel is worth more than the prediction, and the dot is allowed to jump.' : 'That’s still better than a single GPS point, so the dot only shifts a little.'}`
    },
    plan: wire(
      'GPS signal:0:0|Filter:1:0|Motion sensor:0:1|Road map:2:0|Next turn:2:1|Screen:1:1',
      '0>1 Once a second|2>1 A hundred times a second|3>1 Cars stay on roads|3>4 Where’s the exit?|1>4 Place and speed|1>5 Dot, and how sure',
      [1],
    ),
    steps: [
      [
        'Predict and correct',
        'The motion sensor says where you should be by now, and GPS corrects it. Each one counts as much as it deserves at the moment.',
        3,
        2,
      ],
      [
        'Stay on the road',
        'The map pulls the dot onto the nearest road that fits the direction. In the tunnel, it’s the only thing that still helps with curves.',
        4,
        3,
      ],
      [
        'Announce the turn',
        'It depends on place, speed and doubt. If the dot could be 60 yards further along, say it earlier.',
        5,
        5,
      ],
      [
        'Show the doubt',
        'A circle around the dot gets bigger when it’s less sure. That’s honest, and people understand it right away.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'A fork in the tunnel',
        ask: 'In the tunnel, the road splits. Which one did the driver take?',
        weak: 'The one on the planned route.',
        strong:
          'Keep both in mind, each with its chance. The turning sensor feels a slight curve, and that shifts the balance. Announce only what’s true for both, until it’s clear.',
        at: [1, 3],
      },
      {
        name: 'Sure, and 100 yards off',
        ask: 'Between tall buildings, the GPS says “accurate to 5 yards”, and it’s on the wrong side of the block.',
        weak: 'If it says 5 yards, we have to trust it.',
        strong:
          'Compare it with the prediction. Nobody jumps 100 yards in a second. A point like that gets hardly any weight. Only if ten in a row say the same, was the prediction wrong.',
        at: [0, 1],
      },
      {
        name: 'The battery',
        ask: 'After an hour of navigation, the phone is hot and half empty.',
        weak: 'People should plug it in.',
        strong:
          'On a straight highway, the simple filter with one point every few seconds is enough. Full speed only before turns, at forks and downtown.',
        at: [0, 2],
      },
    ],
    more: [
      [
        'Why not just average the last five GPS points?',
        'Then the dot always lags behind, at 60 miles an hour by about 60 yards. The filter knows that you’re moving, and averages out only the noise.',
      ],
      [
        'When would you use many dots instead of one estimate?',
        'As soon as several places are possible: at a fork, on a bridge above another road, in a parking garage. One estimate in the middle would be wrong for sure.',
      ],
      [
        'How do you test it without driving?',
        'Record a thousand real trips with very good equipment. Then play them back with worse GPS and with holes in it, and count the missed turns.',
      ],
    ],
    sheet: cheat(
      'A dot in the tunnel on one card',
      'Goal: The turn is announced in time|Combine: Motion predicts, GPS corrects, the map holds|Weight: By current accuracy, but check it|Fork: Keep both options|Show: A circle for the doubt',
    ),
    model: sim(
      'track',
      { noise: 12, trust: 100, tunnel: true },
      'A bad sensor and a tunnel. Get the estimate to 8 meters or better on average.',
      'error<=8 tunnel=1',
    ),
  },
  {
    title: 'Elevators at nine',
    brief:
      'Our tower has 30 floors and six elevators. At nine, 400 people are waiting in the lobby. The owner has read that AI can learn this. Design a better control.',
    aim: 'Do you try the simple thing first?',
    asks: [
      [
        'What bothers people the most?',
        'Waiting for more than two minutes. Nobody notices 20 or 30 seconds.',
        'So the average is the wrong goal. Long waits have to hurt more than short ones.',
      ],
      [
        'What do you know in advance?',
        'Office hours, and what the last two years looked like.',
        'Nine o’clock doesn’t come as a surprise. The cars can already be downstairs.',
      ],
      [
        'Can we change something in the lobby?',
        'We could put up screens, sure.',
        'If people enter their floor *before* they get in, you can group them. That’s often worth more than any learning.',
      ],
      [
        'What must never happen?',
        'Nobody gets forgotten, and in case of fire, everything goes to the lobby.',
        'Those are fixed rules above everything else. No learned policy may override them.',
      ],
    ],
    dials: [
      { name: 'People at nine', min: 50, max: 800, step: 50, start: 400 },
      { name: 'Elevators', min: 2, max: 12, step: 1, start: 6 },
      { name: 'People per car', min: 4, max: 20, step: 1, start: 12 },
    ],
    math: ([people, cars, size]) => {
      const trip = (floors: number) => 60 + 8 * floors * (1 - (1 - 1 / floors) ** size),
        rounds = Math.ceil(people / cars / size)
      return [
        ['Stops per trip', (30 * (1 - (29 / 30) ** size)).toFixed(1)],
        ['Until the lobby is empty', time(rounds * trip(30))],
        ['If grouped by floor', time(rounds * trip(5))],
      ]
    },
    say: ([, , size]) =>
      `${size} people with ${size} different wishes stop about ${n0(30 * (1 - (29 / 30) ** size))} times. If a car only serves five floors, it’s ${n0(5 * (1 - (4 / 5) ** size))}. Each stop costs 8 seconds, so that’s where most of the time is hidden.`,
    plan: wire(
      'Buttons:0:0|Control:1:0|Cars:2:0|Fixed rules:2:1|Simulation:1:1|Today’s control:0:1',
      '0>1 From where to where|1>2 Stop or go on|3>2 Nobody over 3 minutes|4>1 Learned in here|5>4 Has to be beaten',
      [1],
    ),
    steps: [
      [
        'Simple and early',
        'Send all cars to the lobby at 8:50, and group people by floor. This isn’t AI yet, and it might already be enough.',
        3,
        2,
      ],
      [
        'Rules that always hold',
        'Nobody waits longer than three minutes, and there’s a fire mode. This part is small, tested and separate.',
        4,
        3,
      ],
      [
        'Learn in the simulation',
        'Two years of data make thousands of realistic days. There, a policy learns when to stop and when to drive past. The penalty is the *squared* waiting time.',
        5,
        4,
      ],
      [
        'It has to win',
        'On the same days, it competes with today’s control. Only if it’s clearly better does it get one real car, and later the rest.',
        6,
        5,
      ],
    ],
    twists: [
      {
        name: 'The 27th floor',
        ask: 'The average got better, but one person on the 27th floor waits eight minutes every day.',
        weak: 'On average, it’s still an improvement.',
        strong:
          'That’s what we rewarded. With squared waiting times, eight minutes count 64 times as much as one. And the fixed limit of three minutes catches the rest.',
        at: [1, 3],
      },
      {
        name: 'Noon is different',
        ask: 'At nine it’s great, and at noon, when everyone goes down, it’s worse than before.',
        weak: 'It needs more practice.',
        strong:
          'It has mostly seen mornings. Give it the time of day and the direction as part of what it sees, and mix the practice days: mornings, noons, evenings, days with a conference.',
        at: [1, 4],
      },
      {
        name: 'One car is out of order',
        ask: 'Car 3 is being repaired, and the learned control still counts on it.',
        weak: 'That hardly ever happens.',
        strong:
          'Then have it happen in the simulation as well. And if reality is too far from what it’s practiced, today’s control takes over until it fits again.',
        at: [2, 5],
      },
    ],
    more: [
      [
        'Why not let it learn in the real building?',
        'At the beginning, it’s bad, and there are real people in there. It’d need years for as many tries as a computer can play in one night.',
      ],
      [
        'What if the simulation is wrong?',
        'It always is, a little. So first let it run alongside and only make suggestions, and compare its predictions with what really happens.',
      ],
      [
        'How would you convince the owner?',
        'With two weeks of numbers before and after: how many people waited longer than two minutes? That’s something everyone in the building understands.',
      ],
    ],
    sheet: cheat(
      'Elevators on one card',
      'First: Cars downstairs at 8:50, group by floor|Penalty: Squared waiting time|Always: Three minutes at most, fire mode|Learn: In the simulation, on mixed days|Start: One car, with a way back',
    ),
    model: sim(
      'learner',
      { plot: 'cliff', explore: 0, rate: 50 },
      'This one never tries anything new. Change that, and let it practice until it finds the way.',
      'best=1 rounds>=100',
    ),
  },
  {
    title: 'When everything changes',
    brief:
      'We run 300 supermarkets. A program orders for all of them, and in March, it failed badly because people suddenly bought other things. Design it so that this doesn’t happen again.',
    aim: 'Can you name the case in which your own solution fails?',
    asks: [
      [
        'What went wrong exactly?',
        'It ordered as in any other March. Nobody noticed for nine days.',
        'Two different mistakes. It couldn’t adapt, and it didn’t *say* that it was wrong. The second one is worse.',
      ],
      [
        'How long does a delivery take?',
        'Two days for bread and milk, two weeks for the rest.',
        'So even a perfect system reacts with a delay. A bit of stock is the only thing that helps in the meantime.',
      ],
      [
        'Who’s allowed to step in?',
        'The store managers, but they stopped doing it. The program was always right.',
        'People unlearn it. They need a reason to look, and numbers that show when it pays off.',
      ],
      [
        'What’s worse, too much or too little?',
        'Too much milk gets thrown away. Too little baby food makes the news.',
        'So it’s different for each product. The price of a mistake belongs in the plan, not only the forecast.',
      ],
    ],
    dials: [
      { name: 'Stores', min: 10, max: 1000, step: 10, start: 300 },
      { name: 'Demand goes up by', min: 0, max: 300, step: 10, start: 180, unit: '%' },
      { name: 'Days until someone notices', min: 1, max: 30, step: 1, start: 9 },
    ],
    math: ([stores, jump, days]) => {
      const short = Math.max(0, jump - 20) * 2 * stores
      return [
        ['Packs missing each day', n0(short)],
        ['Missing until it’s noticed', n0(short * days)],
        ['With an alarm after 2 days', n0(short * Math.min(2, days))],
      ]
    },
    say: ([, jump, days]) =>
      `Say each store sells 200 packs a day and has 20% more on the shelf. ${jump > 20 ? 'Then it runs out' : 'Then it’s just enough'} when demand goes up by ${per(jump)}. ${days > 2 ? `Noticing it ${days - 2} days sooner helps more than any better forecast.` : 'You noticed quickly, so now the forecast is what counts.'}`,
    plan: wire(
      'Sales:0:0|Forecasts:1:0|Order plan:2:0|Fixed rules:2:1|Alarm:1:1|People:0:1',
      '0>1 Learned from data|1>2 How much, how sure|3>2 Shelf, truck, law|1>4 Off by too much?|4>3 Simple rules take over|4>5 Please have a look',
      [4],
    ),
    steps: [
      [
        'Forecast and plan',
        'Several forecasts, some fast and some slow. Whichever was right lately counts more. The plan gets a range, not just a number.',
        3,
        2,
      ],
      [
        'Fixed rules',
        'Shelf space, trucks, one pack per person, no alcohol after eight. Nobody learns those from data. Somebody writes them down.',
        4,
        3,
      ],
      [
        'Notice it',
        'Each morning, compare the forecast with yesterday. If it’s off by more than usual in many stores, simple rules take over: order what was sold, plus a little.',
        5,
        5,
      ],
      [
        'People step in',
        'They get a short list of what’s unusual, not a thousand numbers. What they change is noted, and later you check who was right.',
        6,
        6,
      ],
    ],
    twists: [
      {
        name: 'It changes slowly',
        ask: 'People drink a little less milk every month. No alarm goes off, and after a year, a tenth of it is thrown away.',
        weak: 'The alarm needs to be more sensitive.',
        strong:
          'Then it’d go off every day. This is the case in which my design fails. So on top of it, compare each month with the year before, and look at the sum of all small misses. If they all go the same way, something’s changing.',
        at: [4],
      },
      {
        name: 'The alarm every week',
        ask: 'It goes off for each holiday and every heat wave. By now, nobody looks at it anymore.',
        weak: 'We turn it off in summer.',
        strong:
          'What you know in advance belongs in the forecast: holidays, weather, promotions. An alarm that’s right fewer than one time in three needs a higher limit.',
        at: [1, 4],
      },
      {
        name: 'Everyone gets the same idea',
        ask: 'There’s one big supplier, and all 300 stores order twice as much on the same day.',
        weak: 'Then the first one gets it.',
        strong:
          'Three hundred clever stores together can be stupid. Plan centrally: what’s scarce gets shared by need, and nobody orders more just because they’re afraid of getting too little.',
        at: [2, 3],
      },
    ],
    more: [
      [
        'Couldn’t a bigger network do all of that?',
        'It learns what was. Something that has never happened isn’t in any data, no matter how big the network is. That’s what the alarm, the simple rules and the people are for.',
      ],
      [
        'How do you test something that’s never happened?',
        'Make it up. Double the demand in the old data, take away a supplier, close half of the stores. Then watch how many days it takes until the alarm goes off.',
      ],
      [
        'When would you leave the simple rules in place for good?',
        'If they’re nearly as good. A rule that everyone understands and that’s 2% worse is often the better deal.',
      ],
    ],
    sheet: cheat(
      'A changing world on one card',
      'Forecast: Several of them, fast and slow, with a range|Rules: Written down, by people|Alarm: Is it off by more than usual?|Then: Simple rules, and someone has a look|My weak spot: Slow changes. Compare with last year',
    ),
    model: sim(
      'worth',
      { plot: 'rooms', slip: 0, price: 4, later: 95 },
      'Let the plan settle. Then block its way with a wall, and let it find a longer one: at least 12 steps.',
      'settled=1 home=1 steps>=12',
    ),
  },
]
export const cases = nice(all)
