import {
  balance,
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lesson,
  page,
  race,
  steps,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cells, plane, row, shape, tree, web } from '../../structures/draw.ts'

const places = (n: number) => n.toLocaleString('en-US')

export default {
  3078: lesson(
    [
      page(
        'The trunk nobody can open',
        `In the basement, there’s an old trunk with a lock. Three wheels, each with ten digits. Nobody knows the number anymore. So how do you open it?

You try them all. 000, 001, 002, and so on. It’s not elegant, but it has one wonderful property: it *always* works. There are 10 · 10 · 10 numbers, so after a thousand attempts at most, the trunk is open. All numbers together are called the [[search space]], and this unit is about walking through such spaces without getting lost.`,
        shape(
          row('0 0 7*', '', { from: false, name: 'After 006' }),
          'The last wheel turns the fastest, like in a car’s odometer',
        ),
      ),
      page(
        'One wheel more',
        `How long would it take to open the trunk? Say one attempt takes two seconds. Add a wheel, and look at what happens to the time.`,
        dial(
          'How many wheels?',
          [1, 8, 3, 1],
          (n) => {
            const s = 2 * 10 ** n
            return `With {} ${n === 1 ? 'wheel' : 'wheels'}, there are **${places(10 ** n)}** numbers. Trying them all takes ${s < 120 ? s + ' seconds' : s < 7200 ? Math.round(s / 60) + ' minutes' : s < 172800 * 2 ? Math.round(s / 3600) + ' hours' : s < 86400 * 700 ? Math.round(s / 86400) + ' days' : (s / 86400 / 365).toFixed(1) + ' years'}.`
          },
          (n) => shape(row('0 '.repeat(n).trim(), '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'A system that misses nothing',
        `Trying everything sounds simple, but there are two ways to get it wrong. You skip some, or you try some twice. If you turn the wheels however you like, both will happen.

So you need an order. For three wheels, that’s three loops inside each other, or one loop that counts to 999. Before you run it, calculate how many there should be. If your program tried 729 and there are 1,000, then something’s missing. This one small check finds most of the mistakes.`,
        code(
          'tried = 0\nfor a in range(10):\n  for b in range(10):\n    for c in range(10):\n      tried += 1\nprint(tried)  # 1000?',
          [5],
          'Count, and compare',
        ),
      ),
    ],
    [
      page(
        'What kind of space is it?',
        `Most search spaces are one of three kinds. If you know which one, you also know how large it is.`,
        choose('pick a digit for each wheel|take it or leave it|put them in order', [
          'If you {}, every step has the same number of options. Three wheels: 10 · 10 · 10.',
          'If you {}, each thing has two options. Ten things: 2 · 2 · 2 … and that’s 1,024 bags.',
          'If you {}, there’s one option less each time. Ten guests: 10 · 9 · 8 … and that’s 3,628,800 orders.',
        ]),
      ),
      page(
        'When is trying everything fine?',
        `More often than you’d think, so don’t be embarrassed about it. Just do the math first: how many are there, and how long does one take?`,
        tiles(
          ':bolt: Up to a million=Just do it. A computer needs less than a second for that.|:clock: Up to a billion=Possible, if each attempt is quick. Get a cup of coffee.|:x: A trillion or more=You need an idea. The next seven lessons are full of them.',
        ),
      ),
    ],
  ),
  3079: lesson(
    [
      page(
        'Eight queens who can’t stand each other',
        `A queen in chess attacks everything in her row, her column and on both diagonals. Can you put eight of them on one board so that nobody attacks anybody? This question was printed in a chess magazine in 1848.

There are more than 4 billion ways to put eight queens on 64 squares. Put one in each row, and it’s still 16.7 million. But you don’t have to look at whole boards at all. Put *one* queen down and see if it’s okay. Then the next one.`,
        shape(
          cells('♛= × × ×/× × · ·/× · × ·/× · · ×', '', ''),
          'One queen, and ten of the 16 squares are gone already',
        ),
      ),
      page(
        'Stuck? Go back one step',
        `Here’s a small board for four queens, row by row from the top. The first one goes into the corner, and that turns out to be a mistake.`,
        walk(
          'Row 1=The first free place is the corner.|Row 2=The third place is the first one that’s free.|Row 3=Nothing’s free here! So pick up the queen from row 2.|Row 2 again=The fourth place works, too. But later, it gets stuck again.|Row 1 again=The corner can’t work at all. So the very first queen has to move, and then it’s easy.',
          (i) =>
            shape(
              cells(
                [
                  '♛* · · ·/· · · ·/· · · ·/· · · ·',
                  '♛= · · ·/× × ♛* ·/· · · ·/· · · ·',
                  '♛= · · ·/· · ♛= ·/×! ×! ×! ×!/· · · ·',
                  '♛= · · ·/· · · ♛*/· · · ·/· · · ·',
                  '· ♛= · ·/· · · ♛=/♛= · · ·/· · ♛= ·',
                ][i],
                '',
                '',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Put down, go on, take back',
        `This method is called [[backtracking]]. You build a solution piece by piece. If it can’t go on, you undo the last piece and try the next option for it. If there’s no option left, you undo one more.

It’s like walking through a maze with a hand on the wall. You never have to remember where you’ve been, because the order tells you. For the eight queens, a program puts down 113 queens and picks up 105 of them until it’s done. Compared with 16.7 million boards, that’s next to nothing.`,
        code(
          'def fill(row):\n  if row == N: return True\n  for place in range(N):\n    if free(row, place):\n      queens.append(place)\n      if fill(row + 1): return True\n      queens.pop()\n  return False',
          [4, 5, 6],
          'The three lines in the middle',
        ),
      ),
    ],
    [
      page(
        'What if you forget one of them?',
        `These lines belong together, and it’s easy to forget one. Each mistake has its own typical symptom, so you can tell from the result what’s missing.`,
        choose('take it back|check before you put it down|stop after the first solution', [
          'Forget to {}, and old pieces stay on the board. Suddenly, nothing fits anymore, and the program says there’s no solution.',
          'Forget to {}, and you find boards where queens attack each other.',
          'Forget to {}, and the program goes on. Sometimes you want that: there are 92 ways for eight queens, and now you get them all.',
        ]),
      ),
      page(
        'What else works like that?',
        `It fits whenever you make one decision after the other, and a wrong one only shows later. You’ve probably done it with a pencil before.`,
        labels(
          'stack',
          ':table: Number puzzles=Write a number, go on, and erase it if you get stuck.|:search: Search patterns=A star in a pattern tries a long match first, and then gives letters back.|:calendar: Timetables=One lesson after the other, until somebody would have to be in two rooms at once.',
        ),
      ),
    ],
  ),
  3080: lesson(
    [
      page(
        'Exactly thirteen kilos',
        `For the trip, the costume trunk should weigh exactly 13 kilos. There are four things that weigh 8, 6, 5 and 2. Which ones do you take?

For each thing, you say yes or no. So every decision splits the way in two, and you get a tree with 16 ends. If you’ve packed 8 and 6, you’re at 14. Do you still have to ask about the 5 and the 2? No! Things only ever get heavier. Everything behind this point can be skipped.`,
        shape(
          tree('(0 (8 (14! 19~ 14~) 8) 0)', '', { calls: true }),
          'At 14, it’s over. Whatever comes after it can’t become 13 again',
        ),
      ),
      page(
        'Cut off a branch',
        `The earlier you cut, the more you save. Here’s a tree with 20 yes-or-no questions, so it has about a million ends. Where do you cut?`,
        dial(
          'At which question do you notice it?',
          [1, 20, 5, 1],
          (n) =>
            `You notice after question {} that it can’t work anymore. This one cut saves **${places(2 ** (20 - n))}** ${n === 20 ? 'end. That’s nothing' : 'ends' + (n < 6 ? ', and you didn’t look at any of them' : '')}.`,
          (n) => shape(bars(`Saved:${2 ** (20 - n)}*`, undefined, 2 ** 19)),
        ),
      ),
    ],
    [
      page(
        'Two questions at every step',
        `Cutting off branches is called [[pruning]], like with a fruit tree. At each place, you ask whether it can still work at all. For the trunk, there are two reasons why it can’t.

The first: it’s too heavy already. The second is easier to forget: even with *everything* that’s left, it wouldn’t be enough. You’ve left out the 8 and the 6, and now there are only 7 kilos to come. You can stop here, too. Important: only cut if you’re *certain*. A branch that’s probably bad has to stay.`,
        balance('5 + 2', '13', 5),
      ),
    ],
    [
      page(
        'The order matters, too',
        `The same four things, and the same two questions. But one time you ask about the light ones first, and one time about the heavy ones.`,
        flip(
          'Light first=2, 5, 6, 8. After three decisions, everything’s still possible. You notice at the very end. 25 places.',
          'Heavy first=8, 6, 5, 2. After two decisions, half of the tree is gone. 13 places.',
          shape(tree('(0 (2 (7 13= 7) (2 8 2)) (0 (5 11 5) (0 6 0!)))', '', { calls: true })),
          shape(tree('(0 (8 14! (8 13= 8!)) (0 (6 (11 13= 11!) 6!) 0!))', '', { calls: true })),
        ),
      ),
      page(
        'Is this cut allowed?',
        `Before you cut, finish this sentence: “Nothing behind this point can be a solution, because …” If you can’t finish it, don’t cut.`,
        table(
          'You see|Cut?\nAlready too heavy, and nothing weighs less than 0|yes\nToo heavy, but there are balloons that lift|no\nLooks bad so far|no\nThe rest isn’t enough|yes\nI’ve been at the same point before|yes',
        ),
      ),
    ],
  ),
  3081: lesson(
    [
      page(
        'Why begin with the hardest?',
        `You’re planning a rehearsal with twelve people. Eleven can come almost any time. Ana can only come on Tuesday at four. Whom do you ask first?

If you begin with the easy ones, Tuesday at four will be taken at some point, and you notice it at the very end. Then you’d have to start moving people around. If you begin with Ana, it costs you nothing. All the others still have plenty of choice. So the rule is: *first the one with the fewest options*.`,
        shape(
          bars('Ana:1* Ben:9 Ines:7 Oskar:12 Pia:5 Zoe:10', undefined, 14),
          'How many times each of them can come',
        ),
      ),
      page(
        'Fewer branches at the top',
        `There are two decisions to make. One has two options, and one has six. Does it matter which comes first?`,
        flip(
          'Six first=Six branches, and each has two ends. If something’s wrong with the second decision, you find out six times.',
          'Two first=Two branches with six ends each. If something’s wrong, you find out twice.',
          shape(tree('(? (a · ·) (b · ·) (c · ·) (d · ·) (e · ·) (f · ·))', '', { calls: true })),
          shape(tree('(? (1 · · · · · ·) (2 · · · · · ·))', '', { calls: true })),
        ),
      ),
    ],
    [
      page(
        'It changes while you go',
        `The hardest place isn’t the same all the time. After every number you write down, its neighbors have less choice. So you have to ask again at each step.

That costs something: you look at all empty squares before you do anything. Is it worth it? For one well-known puzzle with 51 empty squares, taking them from left to right needs 4,208 attempts. Always the hardest one first needs *51*. So it was never wrong, not even once. A rule of thumb like that is called a [[heuristic]].`,
        columns('From left to right:4208|Hardest first:51', '', 'Attempts for the same puzzle'),
      ),
    ],
    [
      page(
        'Which place next, and what there?',
        `At each step, there are two different choices, and they want opposite things. That’s easy to mix up, so take a look at both.`,
        choose('the place|the value', [
          'For {}, take the one with the *fewest* options. You have to fill it anyway, so let it fail early.',
          'For {}, begin with the one that leaves the *most* freedom to all the others. Here, you want it to work.',
        ]),
      ),
      page(
        'In real life',
        `Planning software does the same, only with more rules. And so do people who have done it for a while.`,
        story(
          'Weddings=Begin with the guests who can’t sit next to each other.|Timetables=First the one teacher who’s only there on Mondays.|Moving=The piano goes into the truck before the boxes.',
          (i) =>
            shape(
              row(['feud* rest rest rest', 'Mon* any any any', 'piano* box box box'][i], '', {
                from: false,
              }),
            ),
        ),
      ),
    ],
  ),
  3082: lesson(
    [
      page(
        'The best, and not just any',
        `Until now, any solution was fine. But often, you want the *best* one. Then you can’t stop after the first. Do you have to look at everything after all?

Say you’ve found a bag worth $52. Now you’re standing in front of a branch, and a quick calculation tells you: even with a lot of luck, there’s at most $49 in there. Would you go in? Of course not. You don’t know what’s inside, but you know it isn’t better.`,
        shape(bars('A:44~ B:52= C:49~ D:63*', 52, 70), 'You have 52. Only D could still be better'),
      ),
      page(
        'How do you know what’s possible?',
        `You need a number that’s quick to calculate and never too low. The trick is to make the problem easier, and to solve that one instead.`,
        walk(
          'The real question=How much is the best bag worth, if nothing may be cut?|An easier one=What if you were allowed to cut things? Then it’s greedy, and done in a moment.|Compare=With scissors, you can only do better. So the real answer is never higher than that.|Decide=$49 with scissors, and you have $52. So this branch is done.',
          (i) =>
            shape(
              row(
                ['?/whole*', '?/whole 49/cut*', '?/whole 49/cut=', '49/cut~ 52/found='][i],
                i === 2 ? '0<' : '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Branch and bound',
        `The method has two parts. *Branch*: split the problem into smaller ones, like before. *Bound*: before you go into a branch, estimate the best that could be in there. If that’s not better than what you have, don’t go in. Together, it’s called [[branch and bound]].

Two things make it fast. A tight bound, which promises as little as possible. And a good solution *early*, because it closes many doors at once. So start with the greedy solution. It’s often nearly perfect, and it’s free.`,
        branch('Can it beat the best so far?{yes, maybe~go in;no~skip all of it}'),
      ),
    ],
    [
      page(
        'What if the bound is wrong?',
        `The bound has to be honest. Being wrong in one direction is fine, and in the other one it’s a disaster.`,
        choose('a little too high|a little too low|always infinity', [
          'If it’s {}, you go into a few branches for nothing. The result’s still right.',
          'If it’s {}, you might skip the branch with the best solution. And nobody will ever notice.',
          'If it’s {}, you never skip anything. That’s right, and as slow as trying everything.',
        ]),
      ),
      page(
        'The gap tells you how good you are',
        `There’s something nice about bounds: you can stop at any time, and you still know how far away from the best you are at most.`,
        tiles(
          ':check: What you have=A route of 1,040 km. It exists, and you could start driving.|:ruler: What’s impossible=No route is shorter than 1,000 km. The bound says so.|:clock: So=You’re at most 4% away from perfect. Is another hour of searching worth that?',
        ),
      ),
    ],
  ),
  3083: lesson(
    [
      page(
        'Forty weights',
        `You have 40 weights, and some of them should make exactly 1,000 kilos. Each is in or out, so there are 2 · 2 · 2 …, forty times. That’s *over a trillion*. With a billion attempts per second, you’d wait for 18 minutes, and for 60 weights, it’d be more than 36 years.

Now split them into two piles of 20. Each pile has only about a million combinations. Write down all sums of the left one and all sums of the right one. Two million numbers. That fits into any phone.`,
        columns('All at once:1099511627776|In two halves:2097152', '', 'Combinations to calculate'),
      ),
      page(
        'Put the halves together',
        `You have two long lists now. How do you find a pair that makes 1,000, without comparing everything on the left with everything on the right?`,
        walk(
          'Take one from the left=Say it’s 412.|What’s missing?=1,000 minus 412 is 588. Only this one number would help.|Look it up=Is 588 in the right list? With a set, that’s a single question.|Next=No? Then take the next one. A million questions at most.',
          (i) =>
            shape(
              row(
                [
                  '412/left*',
                  '412/left* 588/missing',
                  '412/left* 588/missing!',
                  '415/left* 585/missing',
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
        'Why does half help so much?',
        `Doubling the number of weights doesn’t double the work. It *squares* it. So the other way around, half the weights means the square root of the work. And the square root of a trillion is a million.

This trick is called [[meet in the middle]]. You’ve seen it once already, in the yard: a search from both ends gives you two small circles instead of a large one. The price is memory. One of the lists has to be stored, and with 60 weights, that’s a billion numbers.`,
        shape(
          [
            tree('(·* (· · ·) (· · ·))', '', { name: 'From the left' }),
            tree('(·= (· · ·) (· · ·))', '', { name: 'From the right' }),
          ],
          'Two small trees instead of a single huge one',
        ),
      ),
    ],
    [
      page(
        'How far does it take you?',
        `It isn’t magic. It gets you about twice as far as before, and then it’s over as well. But twice as far can be exactly what you need.`,
        race(
          'Trying all 40:1100|40 in halves:0.002|60 in halves:2',
          'seconds',
          'With a billion steps per second. In halves, even 60 weights only take two seconds. Trying them all would take 36 years.',
        ),
      ),
      page(
        'Locks with two keys',
        `The trick has a famous victim. It’s the reason why nobody encrypts things twice with a small key and hopes that it’s twice as safe.`,
        compare(
          ':key: The hope=Encrypt twice, with two keys. Then somebody would have to try all pairs of keys.',
          ':lock: The reality=You can work from both ends and compare in the middle. So two keys are hardly better than one.',
        ),
      ),
    ],
  ),
  3084: lesson(
    [
      page(
        'A tour through thirty towns',
        `The Lantern goes on tour: thirty towns, and back home at the end. Which order is the shortest? For this question, nobody knows a method that’s always quick. Trying everything is hopeless, because there are more tours than stars in the universe.

But do you need the very best one? If it’s two percent longer, nobody will notice. So turn the question around. Take *any* tour, as bad as you like, and make it better. Then again. Until you can’t find anything to improve.`,
        shape(
          plane('10:20 45:8 80:20 78:50 40:55 12:50', '', 130, '0-3* 3-1 1-4 4-2* 2-5 5-0', {
            size: 62,
            wide: 92,
          }),
          'A tour that nobody would drive. Look at the crossings',
        ),
      ),
      page(
        'Untie a crossing',
        `Two roads cross. Cut both of them, and connect the four loose ends in a different way, so that it’s still one single tour.`,
        flip(
          'Before=From A to C, and from B to D. The roads cross in the middle.',
          'After=From A to B, and from C to D. And the piece in between is driven the other way around. Shorter, every time.',
          shape(
            plane('20:12:A 20:48:B 70:12:D 70:48:C', '', 130, '0-3* 1-2* 0-1~ 2-3~', {
              size: 62,
              wide: 92,
            }),
          ),
          shape(plane('20:12:A 20:48:B 70:12:D 70:48:C', '', 130, '0-2= 1-3=', { size: 62, wide: 92 })),
        ),
      ),
    ],
    [
      page(
        'Why is it always shorter?',
        `Look at the point where the roads cross. From A to the crossing and on to B, that’s a detour. Going straight from A to B is shorter. The same is true for C and D. So without the crossing, both new roads together are shorter than both old ones.

Each step makes the tour shorter, and there are only so many tours. So it has to end at some point. This is called [[local search]], and the move with two roads is known as *2-opt*. Georges Croes described it in 1958.`,
        steps(
          'Take any tour|Find two roads that you can swap for shorter ones|Turn the piece in between around|Repeat until nothing helps anymore',
        ),
      ),
    ],
    [
      page(
        'Stuck on a small hill',
        `When nothing helps anymore, is it perfect? Not always. Every small change makes it worse, but a large one might help.`,
        choose('start somewhere else|shake it a little|allow bad steps', [
          'You could {}. Take ten random tours, improve all of them, and keep the best.',
          'You could {}. Change a few roads at random, and improve again from there. This works surprisingly well.',
          'You could {}. At the beginning quite often, and later less and less, like metal that’s slowly cooling down.',
        ]),
      ),
      page(
        'Good enough on one page',
        `If nobody knows a fast way to the perfect solution, don’t give up. This recipe works for tours, and also for timetables and shelves.`,
        cheat(
          'Local search',
          'Start: anything that’s allowed, or the greedy solution|Move: a small change, like two roads|Keep it: only if it gets better|Stop: when no move helps, or when the time’s up|Then: start again somewhere else',
        ),
      ),
    ],
  ),
  3085: lesson(
    [
      page(
        'Dinner is at eight',
        `After the last show, there’s a big dinner. Twelve guests, one round table, and nine pairs who really shouldn’t sit side by side. Vesna wants a seating plan by eight.

Twelve people can sit in 479,001,600 orders. At a round table, it doesn’t matter who sits at the top, and that alone makes it twelve times less. Mirrored plans are the same, too. So 19,958,400 are left. You could even try those. But with everything from this unit, you’ll need a lot less.`,
        shape(
          web(
            'Ana:1:0 Leo:2:0.5 Pia:2:1.5 Timo:1:2 Ben:0:1.5 Zoe:0:0.5',
            'Ana-Leo:! Leo-Pia:! Pia-Timo:= Timo-Ben:= Ben-Zoe:! Zoe-Ana:=',
            '',
            210,
          ),
          'Red: these two shouldn’t be next to each other',
        ),
      ),
      page(
        'Every tool in one plan',
        `Go through the dinner step by step. At each one, something from this unit helps you, and together they leave very little to try.`,
        walk(
          'Fix one guest=Ana sits at the top. Turning the table doesn’t give you new plans.|Hardest first=Leo, Pia, Mara and others have two enemies each. Seat them early.|Stop early=Two enemies side by side? Then don’t even look at the rest.|Take it back=No guest fits on this chair? The last one gets up again.|Close the circle=The last guest also sits next to Ana. Don’t forget to check.',
          (i) =>
            shape(
              row(
                [
                  'Ana= _~ _~ _~ _~',
                  'Ana= Pia* _~ _~ _~',
                  'Ana= Pia= Leo! _~ _~',
                  'Ana= Pia= Zoe* _~ _~',
                  'Ana= Pia= Zoe= Timo= Leo!',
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
        'Or the other way around',
        `There’s also the lazy way. Seat everybody anywhere. Count the pairs that don’t work. Swap two guests if it gets better. Three swaps can be enough, and you did it by hand.

So which one’s better? If you need *certainty*, build it piece by piece. Only then can you say: “There’s no plan that works.” If you only need something good, quickly, then improve a bad plan. With 200 guests and a few wishes nobody will miss, that’s what people do.`,
        compare(
          ':undo: Try and take back=Always right. It can even tell you that there’s no plan. But sometimes, it’s slow.',
          ':swap: Swap and improve=Always quick. But sometimes, it gets stuck, and you never know if there’s something better.',
        ),
      ),
    ],
    [
      page(
        'What does dinner need?',
        `The same tools, but each situation needs a different one. What decides is what you’re asked for, and how many guests there are.`,
        choose('any plan at all|the best plan|a plan for 200 guests|all plans', [
          'For {}, try and take back, and stop at the first one that works.',
          'For {}, add a bound: skip everything that can’t beat what you have.',
          'For {}, start with something and swap. Nobody will ask if it’s perfect.',
          'For {}, never stop. But calculate first how many there might be.',
        ]),
      ),
      page(
        'The search tools as a table',
        `Keep this one. When trying everything takes too long, go through the rows from top to bottom, and ask which one fits your problem.`,
        table(
          'Tool|The idea\nAll of them|a system that misses nothing\nTaking back|undo the last step\nPruning|skip what can’t work\nHardest first|least choice at the top\nBounds|skip what can’t win\nTwo halves|meet in the middle\nLocal search|improve what you have',
        ),
      ),
    ],
  ),
}
