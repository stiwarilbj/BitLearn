import {
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lesson,
  page,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { cells, row, shape, spans, tree, web } from '../../structures/draw.ts'

const big = (n: number) => Math.round(n).toLocaleString('en-US')

export default {
  3054: lesson(
    [
      page(
        'A maze nobody has drawn',
        `Under the Lantern, there’s an old cellar. Timo gets lost in it about once a week. “You have to find a way from room to room,” says Vesna. “That’s not a special problem. That’s *every* problem.”

Think of a puzzle. How everything stands right now is a room. Each move you can make is a door to another room. The start is the entrance, and the solution is the exit. So solving it means finding a way through a maze, and for that, there are good methods.`,
        shape(
          web(
            'now:0:1* move_A:1:0 move_B:1:2 again:2:0 solved:2:2=',
            'now>move_A now>move_B move_A>again move_B>solved move_B>again',
            '',
            190,
          ),
          'Every position is a room, and every move is a door',
        ),
      ),
      page(
        'Which room are you in?',
        `The art is to describe a position with as little as possible. What belongs to it, and what doesn’t? That’s called the [[state]].`,
        walk(
          'Two jugs=How much is in each one: (3, 2). Two numbers are enough.|A lift=The floor, and which buttons are lit. Not who pressed them.|Chess=All pieces, whose turn it is, and who may still castle. The history doesn’t matter for most rules.|A knot of trains=Where each train is, and what time it is.',
          (i) =>
            shape(
              row(
                [
                  'small/3 large/2*',
                  'floor/4* lit/2,7',
                  'pieces/64_squares* turn/white',
                  'train_A/track_2 train_B/track_5 time/9:14*',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'You don’t have to draw it first',
        `A map of all positions can be huge. A puzzle with 15 sliding tiles has more than ten trillion rooms. Nobody could write them all down.

But you don’t need to. A search only asks one question again and again: *“I’m in this room. Which doors are there?”* If you can answer that with a small function, the maze appears while you walk. And you only ever see the part that you visit. This is why one search program solves jugs, mazes and train schedules alike.`,
        code(
          'def doors(room):\n    small, large = room\n    return [\n        (3, large),\n        (small, 5),\n        (0, large),\n        (small, 0),\n        ...\n    ]',
          [0, 1],
          'This function is the whole map',
        ),
      ),
    ],
    [
      page(
        'How large is the maze?',
        `Before you start, estimate the number of rooms. Multiply how many values each part of the state can have. That tells you if you can simply try everything.`,
        choose('two jugs|a lock with four wheels|a cube with colored sides', [
          'For {}, it’s 4 × 6 = 24 rooms at most. You could do that on paper.',
          'For {}, it’s 10 × 10 × 10 × 10, so ten thousand. Easy for a computer.',
          'For {}, it’s about 43 quintillion. Simply looking at all of them is hopeless, so you need better ideas.',
        ]),
      ),
      page(
        'What this unit is about',
        `There are only two basic ways to walk through an unknown place. Everything else in this unit builds on one of them.`,
        compare(
          ':loop: In rings=First everything that’s one door away, then two, then three. You always find the shortest way.',
          ':flag: Go deep=Through the first door, and the next, and the next. Turn around only at a dead end. It finds out how a place is built.',
        ),
      ),
    ],
  ),
  3055: lesson(
    [
      page(
        'Drop a stone in the water',
        `The ring gets larger and larger. It reaches everything that’s one meter away, then everything that’s two meters away. It never skips anything.

A search can work just like that. Write a 0 into your room. Write a 1 into all rooms next to it. Then go to the rooms with a 1, and write a 2 into each neighbor *that’s still empty*. Go on until nothing’s empty anymore. This is a [[breadth-first search]].`,
        shape(
          cells('3 2 3 4/2 1 2 3/1 0* 1 2/2 1 2 3'),
          'Each number is one more than its smallest neighbor',
        ),
      ),
      page(
        'The line keeps the order',
        `How does the program know which room is next? It puts new rooms at the end of a line, and always takes the one in front.`,
        walk(
          'Start=Only the hall is waiting, with a 0.|Hall=Its neighbors come into the line: stage and stairs, both with a 1.|Stage=Next comes the stage. The loft goes to the end, with a 2.|Stairs=The attic goes to the end, with a 2.|And then=All 1s are done before the first 2 begins. That’s how rings stay rings.',
          (i) =>
            shape(
              row(
                [
                  'hall/0*',
                  'hall/0~ stage/1+ stairs/1+',
                  'hall/0~ stage/1* stairs/1 loft/2+',
                  'hall/0~ stage/1~ stairs/1* loft/2 attic/2+',
                  'hall/0~ stage/1~ stairs/1~ loft/2* attic/2',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why the first time is the best time',
        `Once a room has a number, it never gets a smaller one. Why not? Could there be a shortcut you find later?

Say a room got a 5. A shorter way would have at most 4 doors. So the room before the last door would have gotten a 3 or less. But all rooms with a 3 had their turn *before* any room got a 5, and each of them gave a number to all of its neighbors. So the room would already have had a 4. No shortcut can hide from the rings.`,
        shape(
          web(
            'start:0:1 3?:1:0! room:2:0* 4:1:2 5?:2:2',
            'start-3?:… 3?-room! start-4:… 4-5? 5?-room',
            '',
            190,
          ),
          'If this red door existed, the room would have gotten a 4 long ago',
        ),
      ),
    ],
    [
      page(
        'What does it cost?',
        `Each room gets into the line once. Each door gets looked at once from either side. That’s all, no matter how the rooms are connected.`,
        dial(
          'Rooms',
          '100|*10000|1000000',
          (n) =>
            `A building has {} rooms, and about 4 doors in each. The search looks through about **${big(n * 4)}** doors. Trying every *pair* of rooms would be ${big(n * n)} looks.`,
          (n) => columns(`Doors:${n * 4}|Pairs:${n * n}`, '', ''),
        ),
      ),
      page(
        'Where you’ve seen rings',
        `As soon as every move costs the same, rings give you the *fewest moves*. That’s useful far away from any maze.`,
        tiles(
          ':users: People=“You have 2 friends in common.” Friends of friends are the second ring.|:search: The web=A search engine starts with known pages and follows links, ring by ring.|:wipe: Paint bucket=Click on a surface, and the color spreads to every neighbor with the same color.',
        ),
      ),
    ],
  ),
  3056: lesson(
    [
      page(
        'Eighteen doors, but which ones?',
        `Now you know that the exit is 18 doors away. Nice, but it doesn’t help much if you don’t know *where* to go.

In the old tale, children dropped crumbs to find their way home. Do the same: whenever a room gets its number, also write down *which room you came from*. One note per room, no more. At the exit, read the note, go there, read the next one, and so on until you’re at the start.`,
        shape(
          cells('start ← ← ·-/↑ #- ↑ ←/↑ ← #- ↑*'),
          'Follow the arrows from the yellow room, and you get home',
        ),
      ),
      page(
        'One note instead of a whole list',
        `You could store the complete way in every room. What would that cost, compared to just one note per room?`,
        flip(
          'Complete ways=For a maze with 10,000 rooms and ways of about 100 doors, that’s a million notes. Most of them repeat each other.',
          'Crumbs=Only 10,000 notes, one per room. The ways share their parts, because the way to a room is also the beginning of the way to the next one.',
          shape([
            row('hall stage loft*', '', { from: false, name: 'The loft stores' }),
            row('hall stage cellar*', '', { from: false, name: 'The cellar stores' }),
          ]),
          shape([
            row('stage+', '', { from: false, name: 'The loft stores' }),
            row('stage+', '', { from: false, name: 'The cellar stores' }),
          ]),
        ),
      ),
    ],
    [
      page(
        'The crumbs form a tree',
        `Draw only the doors that were used to enter a room for the first time. There’s no circle in them, because every room has exactly one note. So it’s a tree, with the start at the top.

The way from the top down to any room is a shortest way. You get *all* of them at the same time. That’s typical for searches: finding the way to one place costs about as much as finding the way to every place.`,
        shape(
          tree('(hall* (stage loft cellar) (stairs attic))', '', { name: 'Who came from where' }),
          'Every room has one way up, and only one',
        ),
      ),
    ],
    [
      page(
        'Turn it around',
        `The notes lead from the exit to the start. Most people want it the other way around. What can you do?`,
        choose('turn the list around|start at the exit', [
          'If you {}, you collect the rooms first and then read them backward. Simple, and it always works.',
          'If you {}, the arrows already point in the right direction. Every room then knows the next step toward the exit, like signs on the wall.',
        ]),
      ),
      page(
        'Remember how you got there',
        `The idea goes far beyond mazes. Whenever a program improves an answer, let it note *why*. Otherwise, you know the best value, but not how to get it.`,
        labels(
          'stack',
          ':globe: Navigation=Every crossing knows the one before it. The route is read from the end.|:undo: Undo=Each version knows which one it came from.|:list: Plans=The best price for a trip isn’t enough. You want to know which trains.',
        ),
      ),
    ],
  ),
  3057: lesson(
    [
      page(
        'One hand on the wall',
        `There’s an old trick for mazes: keep one hand on the wall and keep walking. You go deeper and deeper. At a dead end, you turn around, and your hand leads you to the next door that you haven’t tried.

That’s a [[depth-first search]]. Enter a room. Take the first new door. In the next room, do the same. When there’s no new door, go back *one* room and look there for another one.`,
        shape(
          tree('(hall= (stage= loft! cellar*) (stairs- attic-))', '', { name: 'Rooms' }),
          'The loft was a dead end. So go back to the stage, and then into the cellar',
        ),
      ),
      page(
        'Who remembers the way back?',
        `In a real maze, you need a thread. In a program, the thread is there already, and it’s free. It’s the pile of calls that haven’t finished.`,
        walk(
          'walk(hall)=The hall calls the stage, and waits.|walk(stage)=The stage calls the loft, and waits.|walk(loft)=No new doors. The call ends, and the stage goes on where it stopped.|walk(cellar)=The stage had another door. The hall is still waiting.',
          (i) =>
            shape(
              row(['hall*', 'hall stage*', 'hall stage loft*', 'hall stage cellar*'][i], '', {
                from: false,
                name: 'Calls that are waiting',
              }),
            ),
        ),
      ),
    ],
    [
      page(
        'Five lines are enough',
        `That’s the whole search. Recursion does the rest, because every call that waits is a room you can return to.

The second line is the one that people forget. Without it, two rooms with a door between them send you back and forth forever. A chalk mark on the door is all it takes. And it also means that every room gets entered just once, so going deep costs exactly as much as going in rings: rooms plus doors.`,
        code(
          'def walk(room):\n    seen.add(room)\n    for other in doors(room):\n        if other not in seen:\n            walk(other)',
          [1, 3],
          'Mark the room before you go on',
        ),
      ),
    ],
    [
      page(
        'Rings, or deep?',
        `Both visit everything. The difference is what you learn on the way, and how much you have to keep in mind.`,
        choose('the shortest way|any way at all|whether there’s a circle', [
          'If you want {}, use rings. Going deep finds a way too, but it can be a long detour.',
          'If you want {}, both work. Going deep often needs less memory, since it only remembers one way and not a whole ring.',
          'If you want {}, go deep. You’ll see in the next lesson how it notices.',
        ]),
      ),
      page(
        'A line or a pile',
        `Here’s something surprising. Take the program with the rings, and change a single thing: take the *newest* room instead of the oldest. Now it goes deep.`,
        compare(
          ':list: Line=Oldest first. The search spreads in rings, and finds the shortest way.',
          ':archive: Pile=Newest first. The search goes deep, and runs along one way as far as it can.',
        ),
      ),
    ],
  ),
  3058: lesson(
    [
      page(
        'A clock in every doorway',
        `When you go deep, write down two times for each room. The first when you *enter* it. The second when you *leave* it for good, because everything behind it is done. It sounds like boring bookkeeping. But these two numbers tell you an amazing amount.

Look at the bars. Some lie completely inside another one, and others completely beside it. You’ll never find two that only overlap halfway.`,
        shape(
          spans('hall:0-12*|stage:1-6|loft:2-3|cellar:4-5|stairs:7-10|attic:8-9', 12, 'steps'),
          'The loft lies inside the stage, and the stage lies inside the hall',
        ),
      ),
      page(
        'Inside means behind it',
        `Why does it never overlap halfway? Because you can’t leave a room before everything behind it is done. So there are only two cases left.`,
        flip(
          'One inside the other=You entered the loft while the stage was still open. So you got to the loft *through* the stage.',
          'Side by side=You had left the stage before you entered the stairs. So neither leads to the other, at least not on this walk.',
          shape(spans('stage:1-6*|loft:2-3+', 12, 'steps')),
          shape(spans('stage:1-6*|stairs:7-10+', 12, 'steps')),
        ),
      ),
    ],
    [
      page(
        'How to notice a circle',
        `You stand in the cellar, and there’s a door to a room you’ve seen before. Is that a circle? It depends.

If that room is *finished*, there’s nothing to worry about. Two ways lead to the same place. But if it’s *still open*, you came from there, and now you’re going back in. That’s a circle. So three colors are enough: not seen, open, finished. And only a door to an open room is a [[cycle]].`,
        shape(
          web(
            'hall:0:1+ stage:1:0+ cellar:2:1* office:1:2=',
            'hall>stage stage>cellar cellar>hall! hall>office cellar>office',
            '',
            190,
          ),
          'The red arrow leads to a room that’s still open. The office is finished, and harmless',
        ),
      ),
    ],
    [
      page(
        'Who waits for whom?',
        `Circles cause trouble in many places, and nobody draws them on purpose. So programs have to look for them actively.`,
        choose('cells in a spreadsheet|parts of a program|people who wait', [
          'With {}, A1 needs B1, and B1 needs A1. The program shows “circular reference” because its search found an open room.',
          'With {}, file A loads B, B loads C, and C loads A. Which one comes first? None can.',
          'With {}, each holds something the next one needs. That’s a deadlock.',
        ]),
      ),
      page(
        'Two numbers, many answers',
        `After one walk, you can answer all of these questions about a tree of rooms or folders, without ever walking again.`,
        table(
          'Question|Answer\nIs X inside Y?|Y’s times surround X’s\nHow many are inside X?|(leave − enter − 1) ÷ 2\nWhich came first?|The smaller enter time\nWhat can I delete first?|The smaller leave time',
        ),
      ),
    ],
  ),
  3059: lesson(
    [
      page(
        'Two boxes of costumes',
        `For the big parade, there are only red and blue costumes. People who walk side by side should look different. Is that possible?

Just begin. Give Ana a red one. Then everybody next to Ana *has to* wear blue, and everybody next to those has to wear red again. You never have a choice. So either it works out, or at some point two neighbors wear the same color, and then no other attempt would have helped. Such a map is called [[bipartite]].`,
        shape(
          web(
            'Ana:0:1! Ben:1:0 Pia:1:2 Ines:2:1! Timo:3:1',
            'Ana-Ben Ana-Pia Ben-Ines Pia-Ines Ines-Timo',
            '',
            190,
          ),
          'Ana decides it for all of them',
        ),
      ),
      page(
        'Around the circle',
        `Why does it fail sometimes? Walk around a circle and change color with each step. Do you end up with the right one?`,
        dial(
          'People in the circle',
          [3, 9, 5],
          (n) =>
            n % 2
              ? `With {} people, the last one and the first one wear the same color, and they stand side by side. It can’t work.`
              : `With {} people, red and blue take turns all the way around. It works.`,
          (n) =>
            shape(
              row(
                Array.from({ length: n }, (_, i) =>
                  i % 2 ? `${i + 1}/blue` : `${i + 1}/red${i === n - 1 ? '!' : '*'}`,
                ).join(' '),
                '',
                { from: false },
              ),
              n % 2
                ? `Person ${n} stands next to person 1`
                : 'After the last one comes the first one again',
            ),
        ),
      ),
    ],
    [
      page(
        'The circle is the proof',
        `So if there’s an odd circle, two colors can’t be enough. And if there’s none? Then it *always* works. Give everybody a color according to their ring: even rings red, odd rings blue.

If two people in the same ring were neighbors, you could walk from one of them back to where their ways split, and up again to the other one. That’s twice the same number of steps, plus one. An odd circle! So the program doesn’t have to say “I couldn’t do it.” It can show you the circle, and everybody can check it.`,
        shape(
          tree('(Ana* (Ben Ines!) (Pia Timo!))', '', { name: 'Rings' }),
          'If Ines and Timo were neighbors, there’d be a circle of five',
        ),
      ),
    ],
    [
      page(
        'Two sides everywhere',
        `The colors don’t have to be colors. Whenever things fall into two groups, and connections only go *between* the groups, it’s the same.`,
        choose('people and jobs|a chessboard|friends', [
          'With {}, it always works. A person is never connected to a person, only to jobs.',
          'With {}, it works as well. A knight always jumps from a light square to a dark one, or back.',
          'With {}, it usually doesn’t. Three friends who all know each other are enough to spoil it.',
        ]),
      ),
      page(
        'And with three colors?',
        `One more color, and everything changes. Nobody has to follow anymore, so you have to *choose*. And a choice can turn out to be wrong later.`,
        compare(
          ':check: Two colors=Every step is forced. One walk, and you know.',
          ':split: Three colors=At each person, there may be two options left. Nobody knows a quick method that always works.',
        ),
      ),
    ],
  ),
  3060: lesson(
    [
      page(
        'Socks before shoes',
        `Some things have an order. Socks before shoes, walls before the roof, rehearsal before the premiere. Others don’t care: it doesn’t matter if you put on the shirt or the trousers first.

Draw an arrow for each “before.” Now you want to put everything in *one* line, so that no arrow points backward. That’s a [[topological order]]. Usually, there are many correct ones.`,
        shape(
          web(
            'socks:0:2 trousers:0:1 shirt:0:0 boots:1:1.6 vest:1:0 coat:2:0.6*',
            'socks>boots trousers>boots shirt>vest vest>coat trousers>coat',
            '',
            200,
          ),
          'The coat has to wait for the vest and the trousers',
        ),
      ),
      page(
        'Take what waits for nothing',
        `Write next to each thing how many others it waits for. Then you only have to look for zeros, again and again.`,
        walk(
          'Look for a 0=Shirt, trousers and socks wait for nothing. Take the shirt.|Cross it off=The vest was only waiting for the shirt. Now it’s at 0.|Again=Take the trousers. The boots now wait for 1, and the coat for 1.|Until it’s empty=Every arrow gets crossed off once. If nothing has a 0 and something’s left, there’s a circle.',
          (i) =>
            shape(
              web(
                [
                  'shirt/0:0:0* trousers/0:0:1* socks/0:0:2* vest/1:1:0 boots/2:1:1.6 coat/2:2:0.6',
                  'shirt/done:0:0= trousers/0:0:1 socks/0:0:2 vest/0:1:0* boots/2:1:1.6 coat/2:2:0.6',
                  'shirt/done:0:0= trousers/done:0:1= socks/0:0:2 vest/0:1:0 boots/1:1:1.6* coat/1:2:0.6*',
                  'shirt/done:0:0= trousers/done:0:1= socks/done:0:2= vest/done:1:0= boots/0:1:1.6* coat/0:2:0.6*',
                ][i],
                [
                  'shirt>vest vest>coat trousers>coat trousers>boots socks>boots',
                  'shirt>vest= vest>coat trousers>coat trousers>boots socks>boots',
                  'shirt>vest= vest>coat trousers>coat= trousers>boots= socks>boots',
                  'shirt>vest= vest>coat= trousers>coat= trousers>boots= socks>boots=',
                ][i],
                '',
                200,
              ),
              'Each number says how many it still waits for',
            ),
        ),
      ),
    ],
    [
      page(
        'Or go deep, and read it backward',
        `There’s a second way, and it’s almost magic. Go deep, and note the time when you *leave* each thing. Then sort by that time, the latest first. Done.

Why does that work? You only leave a thing after everything behind it is finished. So whatever has to come later always has an *earlier* leaving time. Read it from the end, and every arrow points forward. The bookkeeping from the lesson with the two times pays off again.`,
        shape(
          spans('trousers:1-6*|boots:2-3|coat:4-5|socks:7-8*|shirt:9-12*|vest:10-11', 13, 'steps'),
          'By leaving time, the latest first: shirt, vest, socks, trousers, coat, boots',
        ),
      ),
    ],
    [
      page(
        'How long does it take at least?',
        `With enough helpers, several things can happen at the same time. What limits you then? There’s always something that can’t be split up.`,
        flip(
          'One person=Takes one job after the other. So it’s the sum of everything: 6 jobs, 6 steps. The order hardly matters.',
          'Many helpers=Now only the longest chain counts: shirt, vest, coat. 3 steps. If you want to be faster, you have to shorten *this* chain.',
          shape(spans('Timo:0-1 1-2 2-3 3-4 4-5 5-6', 6, 'steps')),
          shape(spans('Timo:0-1* 1-2* 2-3*|Pia:0-1 1-2|Ben:0-1', 6, 'steps')),
        ),
      ),
      page(
        'Somebody sorts this for you every day',
        `Programs do it all the time, and you don’t see it. You only notice when there’s a circle somewhere, and suddenly nothing works anymore.`,
        tiles(
          ':archive: Installing=An app needs a library, which needs another one. The deepest comes first.|:table: Spreadsheets=You change one cell. Everything that depends on it gets recalculated, in the right order.|:hammer: Building=Compile the parts before the whole, and as many as possible at the same time.',
        ),
      ),
    ],
  ),
  3061: lesson(
    [
      page(
        'Lost in the same building',
        `Timo and Ines got lost in the cellar, in different corners. They can hear each other. Should Timo wait while Ines searches? Or should both of them start walking?

Both, of course. But *how much* does it help? On an open yard, a ring of radius 10 covers about four times as much as one of radius 5. Two small ones are still only half of it. That’s nice, but not huge. In other mazes, it’s the difference between seconds and years.`,
        shape(
          cells('_~ ·* _~ _~ _~ _~ ·+ _~/·* A* ·* _~ _~ ·+ B+ ·+/_~ ·* _~ _~ _~ _~ ·+ _~'),
          'Two small rings that will soon touch each other',
        ),
      ),
      page(
        'When every room has many doors',
        `In a maze with two or three doors per room, rings grow slowly. Among people, they explode. Each one knows a hundred others.`,
        dial(
          'Steps between two people',
          '2|*4|6',
          (n) =>
            `They’re {} steps apart. Alone, you’d ask up to **${big(100 ** n)}** people. From both ends, it’s ${big(2 * 100 ** (n / 2))}.`,
          (n) => columns(`Alone:${n}|Both ends:${n / 2}`, 'rings', ''),
        ),
      ),
    ],
    [
      page(
        'Cut the exponent in half',
        `Say each room has b doors, and the exit is d steps away. Alone, you look at b · b · b …, d times. From both ends, each side only does half of it. So it’s *not* half as much work. It’s the square root.

There are two conditions. You have to know the exit, and not just recognize it when you see it. And you have to be able to walk *backward*, from a room to those that lead there. For a maze, that’s easy. For a one-way street, you need a second map.`,
        shape(
          web(
            'A:0:1* a1:1:0* a2:1:2* m:2:1= b1:3:0+ b2:3:2+ B:4:1+',
            'A-a1* A-a2* a1-m* a2-m* m-b1= m-b2= b1-B= b2-B=',
            '',
            180,
          ),
          'They meet in the middle, and neither has to do the large last ring',
        ),
      ),
    ],
    [
      page(
        'When are you done?',
        `As soon as the two rings touch, there’s a way. But is it a *shortest* one? Careful, the details matter here.`,
        choose('ring by ring|room by room', [
          'If both sides go on {}, and you stop after a full ring, the first meeting is on a shortest way.',
          'If both sides go on {} and you stop right away, the way can be one step too long. Finish the ring first, and then take the best meeting.',
        ]),
      ),
      page(
        'The unit on a slip of paper',
        `Two ways to walk, and a handful of questions they answer. All of them cost rooms plus doors, and not one step more.`,
        table(
          'You want|Walk|Then\nFewest steps|in rings|count\nThe way itself|in rings|drop crumbs\nIs it inside?|deep|two times\nA circle?|deep|find an open room\nTwo groups|either|take turns\nAn order|deep, or take 0s|read it\nIn a huge maze|from both ends|meet',
        ),
      ),
    ],
  ),
}
