import {
  choose,
  code,
  compare,
  dial,
  flip,
  formula,
  labels,
  lesson,
  page,
  race,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cells, row, shape, web } from '../../structures/draw.ts'

const big = (n: number) => Math.round(n).toLocaleString('en-US')

export default {
  3062: lesson(
    [
      page(
        'Two long corridors, or five short ones',
        `“The gate is three doors away,” says the map. So Oskar takes the three doors, and it takes twelve minutes, because one corridor goes all the way around the building. Ines takes five doors and is there after nine.

Until now, every door was the same. In real life, they have a price: minutes, kilometers, money, or how tired you get. Once doors have prices, the fewest steps and the *cheapest* way are two different things. We’ll call the price of a door its [[weight]].`,
        shape(
          web(
            'Stage:0:1 Hall:1:0 Office:1:2 Loft:2:0 Yard:2:1 Gate:3:1',
            'Stage-Hall:7* Hall-Yard:1* Yard-Gate:4* Stage-Office:2= Office-Hall:3= Yard-Loft:1= Loft-Gate:2=',
            '',
            200,
          ),
          'Yellow: three doors, 12 minutes. With the green detours, it’s 9',
        ),
      ),
      page(
        'Why the rings fail',
        `A ring treats one door like any other. That goes wrong as soon as prices differ. What happens with the hall?`,
        walk(
          'Ring 1=The hall and the office are both one door away. Both get a number, and both count as done.|Hall=The hall is written down with 7 minutes, because that’s what this door takes.|Office=From here, it’s only 3 more to the hall. That makes 5. But the hall is done already.|Too late=Rings believe that first seen is best. With prices, that’s no longer true.',
          (i) =>
            shape(
              web(
                [
                  'Stage/0:0:1= Hall/?:1.4:0* Office/?:1.4:2*',
                  'Stage/0:0:1= Hall/7:1.4:0* Office/2:1.4:2',
                  'Stage/0:0:1= Hall/7:1.4:0! Office/2:1.4:2*',
                  'Stage/0:0:1= Hall/5:1.4:0= Office/2:1.4:2=',
                ][i],
                [
                  'Stage-Hall:7* Stage-Office:2* Office-Hall:3',
                  'Stage-Hall:7* Stage-Office:2 Office-Hall:3',
                  'Stage-Hall:7 Stage-Office:2 Office-Hall:3*',
                  'Stage-Hall:7 Stage-Office:2= Office-Hall:3=',
                ][i],
                '',
                180,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The slow way to fix it',
        `There’s a simple trick. Cut a corridor of 7 minutes into 7 pieces of one minute, with a landing after each. Now all steps are equal again, and rings find the quickest way.

Think about what the rings do now. They move through the building minute by minute, like water. Most of the time, *nothing happens*, because the water is somewhere in the middle of a corridor. Only when it reaches a room does it get interesting. So why not jump straight to the next room that it reaches? That’s the idea of the next lesson.`,
        shape(
          row('Stage/0* ·/1 ·/2 ·/3 ·/4 ·/5 ·/6 Hall/7=', '', { from: false }),
          'Six landings where nothing ever happens',
        ),
      ),
    ],
    [
      page(
        'What could a price be?',
        `The same map can have very different prices, depending on who’s asking. And when the prices change, the best way changes, too.`,
        choose('minutes|kilometers|money|risk', [
          'If the price is in {}, the highway wins, even if it’s a detour.',
          'If the price is in {}, the small road through the village may win. It’s shorter, but slower.',
          'If the price is in {}, the way around the toll bridge looks suddenly attractive.',
          'If the price is a {}, a messenger picks the line that fails the least. You can add those up, too, with a small trick using logarithms.',
        ]),
      ),
      page(
        'Which search for which doors?',
        `You don’t always need the heavy tools. Look at the prices first, and take the simplest search that can handle them.`,
        table(
          'The doors cost|Use\nall the same|rings\n0 or 1|rings, free doors first\nany amount, never below 0|always the nearest next\nsome give something back|look at all, many times',
        ),
      ),
    ],
  ),
  3063: lesson(
    [
      page(
        'Water in the corridors',
        `Somebody left a tap running on the stage. The water spreads at the same speed through every corridor. Which room gets wet first? The one that’s closest. Then the next one. The water does nothing clever, and still, it reaches every room on the *quickest* way.

Edsger Dijkstra found this method in 1956, in about twenty minutes, over a cup of coffee and without any paper. Today, we call it [[Dijkstra’s algorithm|dijkstra’s algorithm]].`,
        shape(
          web(
            'Stage/0:0:1= Office/2:1:2= Hall/5:1:0= Yard/6:2:0* Cellar/8:2:2 Gate/10:3:1',
            'Stage-Office:2= Stage-Hall:7 Office-Hall:3= Hall-Yard:1= Yard-Gate:4 Office-Cellar:6 Cellar-Gate:6',
            '',
            210,
          ),
          'After 6 minutes, the water has just reached the yard',
        ),
      ),
      page(
        'Settle, and look around',
        `Two kinds of numbers: green ones are final, and yellow ones mean “at most”. Each step turns one yellow number green.`,
        walk(
          'Stage=Settled at 0. Its doors give the hall a 7 and the office a 2.|Office=2 is the smallest yellow number. Settle it. The hall gets better: 2 + 3 is 5.|Hall=5 is the smallest now. Settle it. The yard gets a 6.|Yard=Settle it at 6. The gate gets a 10. And so on, until all are green.',
          (i) =>
            shape(
              web(
                [
                  'Stage/0:0:1= Hall/7:1:0* Office/2:1:2* Yard/?:2:0.4 Gate/?:3:1',
                  'Stage/0:0:1= Hall/5:1:0* Office/2:1:2= Yard/?:2:0.4 Gate/?:3:1',
                  'Stage/0:0:1= Hall/5:1:0= Office/2:1:2= Yard/6:2:0.4* Gate/?:3:1',
                  'Stage/0:0:1= Hall/5:1:0= Office/2:1:2= Yard/6:2:0.4= Gate/10:3:1*',
                ][i],
                'Stage-Hall:7 Hall-Yard:1 Yard-Gate:4 Stage-Office:2 Office-Hall:3',
                '',
                190,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Who’s the nearest one?',
        `In each step, you need the smallest yellow number. Looking through all of them works, but it takes a long time on a large map. A heap gives it to you right away.

There’s one small thing. When the hall gets better, its old number is still in the heap. You could search for it and change it. Most programs don’t bother. They put the new number in, and when the old one shows up later, they see that the hall is settled already, and throw it away.`,
        code(
          'while heap:\n    far, room = heappop(heap)\n    if room in settled:\n        continue\n    settled[room] = far\n    for other, cost in doors[room]:\n        new = far + cost\n        heappush(heap, (new, other))',
          [2, 3],
          'These two lines throw away the old numbers',
        ),
      ),
    ],
    [
      page(
        'From a house to a country',
        `Each door goes into the heap at most once per direction, and each time costs a logarithm. That’s why even large maps are no problem.`,
        dial(
          'Crossings on the map',
          '1000|*100000|10000000',
          (n) =>
            `With {} crossings and about three roads at each, the heap does roughly **${big(n * 3 * Math.log2(n * 3))}** steps. Looking for the smallest by hand each time would be ${big(n * n)}.`,
        ),
      ),
      page(
        'It’s everywhere',
        `Whenever something wants to get somewhere cheaply, this method is close by, often with a few clever tricks on top.`,
        tiles(
          ':globe: Navigation=Crossings are rooms, roads are doors, and seconds are the price.|:network: The internet=Routers tell each other about their lines, and each one runs this method for itself.|:target: Games=How does the guard get to you? Mud costs more than grass.',
        ),
      ),
    ],
  ),
  3064: lesson(
    [
      page(
        'How can it be so sure?',
        `The program settles the office at 2 minutes and never looks back. Isn’t that reckless? Maybe there’s a secret corridor on the other side of the building that leads to the office in one minute.

Let’s look for one. Any other way has to leave the green area at some point. It goes through a door to a *yellow* room first. But the office has the smallest number of all yellow rooms. So at that moment, the other way has already taken at least as long. And it isn’t even there yet.`,
        shape(
          web(
            'green:0:1= Office/2:1.5:2* Hall/7:1.5:0 ?:2.6:1',
            'green>Office:2* green>Hall:7 Hall>?:… ?>Office:…',
            '',
            190,
          ),
          'The detour starts with a 7. Whatever comes after that, it won’t be a 2 anymore',
        ),
      ),
      page(
        'The sentence behind the magic',
        `So there’s a promise that stays true from beginning to end. Every number belongs to one of two kinds, and each has its own meaning.`,
        flip(
          'Green=This is the length of a shortest way, and it’ll never change again.',
          'Yellow=This is the shortest way that only goes through *green* rooms. There might be a better one, through rooms we haven’t settled.',
          shape(row('Stage/0= Office/2= Hall/5= Yard/6- Gate/?-', '', { from: false })),
          shape(row('Stage/0- Office/2- Hall/5- Yard/6* Gate/?-', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'One little word in the proof',
        `Read the proof again. “The other way has already taken at least as long, and it isn’t even there yet.” Something’s hidden in it: going on must never make a way *shorter*.

With minutes, that’s obvious. But prices can be something else. Money you earn on the way. A battery that charges going downhill. If a door can give something back, then a way that looks bad now may turn out well later. The proof breaks, and the program breaks with it, *without any error message*.`,
        formula('7:the detour so far|+|≥ 0:the rest of it|≥|2:the office'),
      ),
    ],
    [
      page(
        'Could you just add something?',
        `An idea that nearly everybody has: if one door costs −5, add 5 to all doors. Now nothing is negative. Does it work?`,
        choose(
          'a way with one door|a way with five doors',
          [
            'For {}, you add 5. Fine so far.',
            'For {}, you add 25. So ways with many doors get punished, and the best way may be a different one now. The idea doesn’t work.',
          ],
          (i) => shape(bars(['before:6 after:11*', 'before:4 after:29!'][i], undefined, 30)),
        ),
      ),
      page(
        'A proof tells you where it ends',
        `That’s why it pays to know *why* something works, and not only that it does. The proof also shows you where you have to be careful.`,
        compare(
          ':check: Holds=Minutes, distances, money you spend, probabilities of failure: nothing ever gets better by going on.',
          ':x: Breaks=Discounts, winnings, energy you get back. One such door is enough to get wrong answers.',
        ),
      ),
    ],
  ),
  3065: lesson(
    [
      page(
        'Some steps pay you',
        `An electric van drives through the mountains. Uphill, it needs energy. Downhill, it gets some of it back, so a few roads have a price *below zero*. Which route uses the least energy?

Always taking the nearest place doesn’t work here, because nothing is ever settled. So give up on being clever. Look at *all* roads, and improve whatever can be improved. Then do it again. And again. That’s the [[Bellman–Ford algorithm|bellman–ford algorithm]], and it’s about as simple as an algorithm can get.`,
        shape(
          web(
            'Valley:0:1 Pass:1:0 Village:1:2 Lake:2:1*',
            'Valley>Pass:8 Pass>Lake:−5= Valley>Village:2 Village>Lake:3',
            '',
            190,
          ),
          'Over the pass, it’s 3. Through the village, it’s 5, although it starts out cheaper',
        ),
      ),
      page(
        'How far does the news travel?',
        `In each round, a number moves on by at least one road. So how many rounds do you need until the last one has its final number?`,
        dial(
          'Places on the map',
          '4|*6|50',
          (n) =>
            `With {} places, a way that doesn’t visit any place twice has at most ${n - 1} roads. So after **${n - 1}** rounds, everything’s final.`,
          (n) =>
            shape(
              row(
                Array.from(
                  { length: Math.min(n, 8) },
                  (_, i) => `·/${i && i === Math.min(n, 8) - 1 && n > 8 ? '…' : i}${i ? '*' : '='}`,
                ).join(' '),
                '',
                { from: false },
              ),
              'The round in which each place gets its final number, at the latest',
            ),
        ),
      ),
    ],
    [
      page(
        'If it never stops',
        `And if something still gets better one round later? Then there’s a way with more roads than places. So it visits some place twice, and walking around that circle made it *cheaper*.

You could go around once more, and once more, forever. There is no shortest way, just like there’s no smallest number. The algorithm finds this out on its own, by doing one extra round. For some people, that’s even the part they’re after: such a circle in a list of exchange rates means free money.`,
        shape(
          web('B:0:0 D:2:0 C:1:1.6', 'B>D:2! D>C:−5! C>B:2!', '', 180),
          '2 − 5 + 2 is −1. Each time around, you gain one',
        ),
      ),
    ],
    [
      page(
        'What does the safety cost?',
        `Looking at everything again and again isn’t cheap. Here’s a map with 10,000 places and 30,000 roads, and both methods have to do it.`,
        race(
          'Nearest first:1|Round after round:600',
          'seconds',
          'Roughly half a million steps against 300 million. In practice, it’s often done after a few rounds, and then you can stop early.',
        ),
      ),
      page(
        'One simple step behind it all',
        `Both methods do the same tiny thing: *is it better through here?* They only differ in the order, and in how often they ask.`,
        code(
          'if far[a] + cost < far[b]:\n    far[b] = far[a] + cost\n    came_from[b] = a',
          [0, 1],
          'Dijkstra does it once per door, in the right order. Bellman and Ford do it for all, in any order',
        ),
      ),
    ],
  ),
  3066: lesson(
    [
      page(
        'The table on the wall of the station',
        `Old timetables sometimes have a large table: every town on the left, every town at the top, and in between, how long it takes. To fill it, you could run a search from each town.

There’s another way, and it’s only *five lines* long. Start with the direct trains. Then allow changing in the first town, and see what gets better. Then also in the second. When people may change everywhere, the table is complete. It’s called the [[Floyd–Warshall algorithm|floyd–warshall algorithm]].`,
        shape(
          cells('0- 7 2 –/7 0- 3 1/2 3 0- –/– 1 – 0-', 'S H O Y', 'S H O Y'),
          'Only direct doors so far. From S to H it’s 7, and nobody knows that it could be 5',
        ),
      ),
      page(
        'Is it quicker through the office?',
        `Open the office for changing. For every pair, compare two numbers: the old one, and the way *through the office*.`,
        walk(
          'S to H=The old number is 7. Through the office, it’s 2 + 3, so 5. Better! Write it down.|S to Y=There was no way. Through the office to Y, there’s none either. It stays.|Now the hall=Open the hall, too. S to Y becomes 5 + 1, so 6. It uses the 5 from before.|O to Y=Through the hall: 3 + 1, so 4. The table fills up.',
          (i) =>
            shape(
              cells(
                [
                  '0- 5* 2+ –/5* 0- 3+ 1/2+ 3+ 0- –/– 1 – 0-',
                  '0- 5 2 –*/5 0- 3 1/2 3 0- –/–* 1 – 0-',
                  '0- 5+ 2 6*/5+ 0- 3 1+/2 3 0- –/6* 1+ – 0-',
                  '0- 5 2 6/5 0- 3+ 1+/2 3+ 0- 4*/6 1+ 4* 0-',
                ][i],
                'S H O Y',
                'S H O Y',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The sentence that grows',
        `What’s the promise here? After opening some rooms, each number is the quickest way that only changes in *those* rooms. Start and end don’t count.

Now a new room opens. The best way either uses it or not. If not, the old number is right. If it does, it goes there and then on from there, and both parts only change in the rooms that were open before. So both parts are in the table already. No search, no heap. Just one comparison per pair.`,
        code(
          'for change in rooms:\n    for a in rooms:\n        for b in rooms:\n            way[a][b] = min(\n                way[a][b],\n                way[a][change]\n                + way[change][b])',
          [0, 5, 6],
          'The place to change is the outer loop, and that’s important',
        ),
      ),
    ],
    [
      page(
        'Three loops, so be careful',
        `Three loops inside each other mean n · n · n steps. That’s fine, as long as the map is small.`,
        choose('10 rooms|1,000 towns|a million crossings', [
          'With {}, it’s a thousand steps. You won’t even notice.',
          'With {}, it’s a billion. That takes seconds to minutes, and then you have all million distances.',
          'With {}, forget it. Even the table itself would have a trillion numbers. Search only for what you need.',
        ]),
      ),
      page(
        'It answers more than distances',
        `Change what “better” means, and the same five lines answer completely different questions. You don’t even need a single extra loop for that.`,
        labels(
          'stack',
          ':link: Can I get there?=Write yes or no instead of minutes. Through the new room, it’s yes if both parts are.|:truck: How heavy may it be?=For each pair: the weakest bridge on the best way.|:users: Who beats whom?=If A beats B, and B beats C, then A probably beats C.',
        ),
      ),
    ],
  ),
  3067: lesson(
    [
      page(
        'Why look behind you?',
        `You want to go from Paris to Rome. The method with the nearest place next checks everything in the order of distance. So before it gets to Rome, it has settled half of France, Belgium, and a part of England. Nobody would plan a trip like that.

You know that Rome is *southeast*. That’s worth something! So don’t only look at how far you’ve come. Add how far it still is, at least. This is [[A*|a-star]], pronounced “A star”.`,
        shape(
          cells('· · ·* · · · ·/· ·* ·* ·* · · ·/·* ·* A+ ·* ·* · ·/· ·* ·* ·* · · B=/· · ·* · · · ·'),
          'The yellow places get settled first. Most of them lie in the wrong direction',
        ),
      ),
      page(
        'Two numbers, one sum',
        `For each place, add what you *know* and what you *guess*. The smallest sum is next, and not the smallest distance so far.`,
        flip(
          'A place behind you=It’s only 3 steps away. But from there, it’s still 12 to the goal. So 15 in total.',
          'A place ahead=It’s 6 steps away, and from there, it’s about 6 more. So 12 in total. It comes first, although it’s further away.',
          shape(bars('so_far:3* at_least_left:12 sum:15!', undefined, 16)),
          shape(bars('so_far:6* at_least_left:6 sum:12=', undefined, 16)),
        ),
      ),
    ],
    [
      page(
        'You may be too optimistic, but never too pessimistic',
        `The guess comes from a simple idea, such as the distance as the crow flies. Real roads are never shorter than that. So the guess is *at most* as large as the truth.

And that’s all it takes to be safe. If a place really lies on the best way, its sum is never higher than the length of that way, so it gets its turn in time. But if you guess too high, a good place might wait forever, and you end up with a worse way without noticing.`,
        shape(
          web(
            'here:0:1= tree:1:0 bend:2:0 goal:3:1*',
            'here-tree:4 tree-bend:5 bend-goal:3 here-goal:≥8*',
            '',
            150,
          ),
          'The straight line says 8. The real way takes 12. That’s fine',
        ),
      ),
    ],
    [
      page(
        'How good should the nose be?',
        `Between “no idea” and “knows everything”, there’s a lot of room. What changes if your guess gets better, or too high?`,
        choose('always 0|as the crow flies|exactly right|twice as high', [
          'If the guess is {}, it’s the search from before, in all directions. Right, but slow.',
          'If the guess is {}, it’s right, and much quicker. Most programs use something like this.',
          'If the guess is {}, the search walks straight to the goal. But then you’d already know the answer.',
          'If the guess is {}, it’s even quicker, but the way can be up to twice as long. Games sometimes do that on purpose.',
        ]),
      ),
      page(
        'What could you use as a guess?',
        `Leave out a rule that makes life hard, and solve the easier problem. Its answer is never too high, so it’s a safe guess.`,
        tiles(
          ':globe: Roads=Ignore the roads and fly in a straight line.|:table: Sliding tiles=Pretend that every tile can slide right over the others. Add up how far each one is from its place.|:target: Grid=No walls: steps left or right, plus steps up or down.',
        ),
      ),
    ],
  ),
  3068: lesson(
    [
      page(
        'A town full of one-way streets',
        `The mayor loves one-way streets. They’re everywhere now, and people complain: some can drive to the harbor, but never come back.

Which squares belong together? Two squares are in the same group if you can drive from the first to the second *and back again*. Such a group is a [[strongly connected component]]. Inside of it, everybody can get everywhere. Between the groups, there are only ways in one direction, because otherwise they’d be one group.`,
        shape(
          web('A:0:0* B:0:2* C:1:1* D:2:1+ E:3:0+ F:3:2+', 'A>B B>C C>A C>D! D>E E>F F>D', '', 200),
          'Two groups. The red street leads over, and nothing leads back',
        ),
      ),
      page(
        'Forward, and backward',
        `To find the group of a square, you need two searches. One of them walks the wrong way, and that’s exactly what you need.`,
        walk(
          'Forward=Who can be reached from A? Follow the arrows: A, B, C, and also D, E and F.|Backward=Who can reach A? Follow the arrows *against* their direction: A, C and B.|Both=Who’s on both lists? A, B and C. That’s the group of A.|And then=Take the next square without a group, and do it again.',
          (i) =>
            shape(
              web(
                [
                  'A:0:0* B:0:2* C:1:1* D:2:1* E:3:0* F:3:2*',
                  'A:0:0+ B:0:2+ C:1:1+ D:2:1 E:3:0 F:3:2',
                  'A:0:0= B:0:2= C:1:1= D:2:1- E:3:0- F:3:2-',
                  'A:0:0= B:0:2= C:1:1= D:2:1* E:3:0 F:3:2',
                ][i],
                'A>B B>C C>A C>D D>E E>F F>D',
                '',
                180,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Squeeze each group into a dot',
        `Draw every group as a single dot, and keep only the streets between groups. What’s left *never* has a circle. If it had one, you could drive around it, and then all of those groups would be one.

So behind every messy map, there’s a tidy one with a clear direction, like in the lesson about getting dressed. You can put the groups in an order, solve them one by one, and use the results in the next. Clever programs find all groups in just one or two walks.`,
        shape(
          web('ABC:0:0.5* DEF:1.4:0.5+ GHI:2.8:0* J:1.4:1.4', 'ABC>DEF DEF>GHI ABC>J DEF>J', '', 150),
          'The same town from far away. There’s no way to get back to ABC',
        ),
      ),
    ],
    [
      page(
        'Where do such groups show up?',
        `Whenever arrows only point in one direction, it’s worth looking for them. They tell you what belongs together, and what doesn’t.`,
        choose('web pages|parts of a program|people who follow others', [
          'With {}, links are one-way. In early maps of the web, more than a quarter of all pages formed one single group.',
          'With {}, a group means that they all need each other. You can only test or replace them together.',
          'With {}, a group is a circle of people where news always finds its way around.',
        ]),
      ),
      page(
        'One way in, no way out',
        `Groups at the edge of the map are special. Look at which direction the arrows go, and you know what can happen there.`,
        compare(
          ':lock: Only arrows in=Whoever gets in stays inside. A harbor without a way back, or a website without links.',
          ':up: Only arrows out=Nobody gets here from anywhere else. If news should reach everybody, it has to start here.',
        ),
      ),
    ],
  ),
  3069: lesson(
    [
      page(
        'The piano has to leave',
        `The old piano has been sold. It’s heavy, but that’s not the problem. It’s *wide*. Nobody cares how long the way is. All that counts is the narrowest door on it, because that’s where it gets stuck.

So every way has one number, and it isn’t a sum. It’s the *smallest* width along the way. And you want the way where this smallest width is as large as possible. Do you need a new algorithm for that?`,
        shape(
          web(
            'Stage:0:1= Hall:1:0 Office:1:2* Yard:2:0 Cellar:2:2* Gate:3:1*',
            'Stage-Hall:130 Hall-Yard:140 Yard-Gate:95! Stage-Office:150= Office-Cellar:125= Cellar-Gate:115=',
            '',
            200,
          ),
          'Above, the piano gets stuck at 95. Below, 115 fits through',
        ),
      ),
      page(
        'Turn two screws',
        `Do you need a new algorithm for that? No. Take the method with the nearest place, and change only two things. Everything else stays.`,
        flip(
          'Quickest way=New number: what it took so far *plus* the door. Next: the *smallest* one.',
          'Widest way=New number: the *smaller* one of the width so far and the door. Next: the *largest* one.',
          shape(row('so_far/5* door/3 new/8=', '', { from: false }), '5 + 3'),
          shape(
            row('so_far/130* door/95 new/95=', '', { from: false }),
            'The smaller one of 130 and 95',
          ),
        ),
      ),
    ],
    [
      page(
        'Does the proof still hold?',
        `Remember the promise: a way never gets better by going on. Is that true for widths? Yes! Another door can only make a way narrower, or leave it as it is. So the widest yellow room can be settled, and nothing will ever beat it.

That’s what understanding a proof gives you. You don’t have to learn a second algorithm. You check *one* sentence, and then you know that the old one works for a new problem. Or that it doesn’t.`,
        shape(
          bars('Office:150 Cellar:125 Last_door:115*', 115, 160),
          'Along the way, the width only ever goes down',
        ),
      ),
    ],
    [
      page(
        'Or ask it the other way around',
        `There’s a completely different method, and you know it from unit 3: guess a width, and check whether it fits.`,
        choose('100 cm|150 cm|115 cm', [
          'Say the piano is {}. Remove all doors that are narrower. Is there any way left? Yes. So try a wider one.',
          'Say the piano is {}. Hardly any doors are left, and no way to the gate. So it has to be narrower.',
          'Say the piano is {}. It just fits. Now cutting the range in half gets you there in a few rounds, with a simple search each time.',
        ]),
      ),
      page(
        'The unit as a table',
        `Look at the prices first, and then pick your tool. The question is always what can happen when a way goes on.`,
        table(
          'You have|Take|Steps, roughly\nno prices|rings|rooms + doors\nprices from 0 up|the nearest next|doors · log\nan idea where it is|A*|often far fewer\nprices below 0|round after round|rooms · doors\nall pairs, small map|places to change|n³\none-way streets|forward and backward|rooms + doors',
        ),
      ),
    ],
  ),
}
