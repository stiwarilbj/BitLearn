import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  race,
  parts,
  versus,
  cheat,
  wire,
  lanes,
  strip,
  note,
  formula,
  cloud,
  lines,
  columns,
  balance,
  compare,
  story,
  lengths,
  labels,
  ruler,
} from '../../read/model.ts'

export default {
  1073: lesson(
    [
      page(
        'The rings don’t look where they’re going',
        `You're driving from Dallas to Denver. A search that spreads out evenly looks at Houston, New Orleans and half of Oklahoma first, because all of them are closer than Denver. No driver would even think of it. Denver is up in the northwest, so you start in that direction.

What the driver has, and the ring doesn't, is a rough idea of how far it still is. This idea is called a [[heuristic]], and that's simply a guess that you can work out quickly.`,
        compare(
          'Ring=Spreads out evenly. Most of what it looks at has nothing to do with the trip.',
          'With a guess=Heads for the goal and only looks left and right when it has to.',
          cloud(
            '5 5 A|3 5 B|7 5 B|5 3 B|5 7 B|3.6 3.6 B|6.4 6.4 B|3.6 6.4 B|6.4 3.6 B|9 8 C',
            [],
            '',
            '',
          ),
          cloud('2 2 A|3.4 3 B|4.8 4.2 B|5 5.4 B|6.4 5.6 B|7.6 6.8 B|9 8 C', [], '', ''),
        ),
      ),
      page(
        'As the crow flies',
        `On a map, the most obvious guess is the straight line. It takes a single calculation, and you don't need to know any roads. Of course it's not exact. How far off it is depends on the area.`,
        choose('Kansas|The Alps|An island on the other side of the bay', [
          '{}: roads run nearly straight. The real way is just **a little longer** than the line.',
          '{}: the next valley is five miles away by air, and **an hour by car**.',
          '{}: two miles by air. By road, it’s **forty**, because the bridge is at the other end.',
        ]),
      ),
    ],
    [
      page(
        'Just follow your nose',
        `The simplest way to use a guess: always continue with the place that *looks* closest to the goal. It's called [[greedy search]], and it's surprisingly quick. On open land, it runs straight to its destination.

It only looks ahead, though, and never back. Whether it has already driven 20 miles or 200 to get to a place, it doesn't care. So it happily walks into a dead end, as long as the dead end points in the right direction.`,
        story(
          'It looks close=The goal is just behind the wall. Go!|Along the wall=A little further away, but still the best there is.|The long way around=Now it arrives. A few steps to the side at the start would’ve been shorter.',
        ),
      ),
      page(
        'Where does it go next?',
        `Three towns are waiting, and the search has to pick one. See what the pick depends on, and notice what's missing in each case.`,
        flip(
          'By distance so far=Oak is the closest to the start. Nobody asked whether it’s in the right direction.',
          'By the guess=Pine looks closest to the goal. Nobody asked how long the way there was.',
          columns('Oak:20|Elm:45|Pine:90', 'km', 'Driven so far'),
          columns('Oak:120|Elm:80|Pine:40', 'km', 'Still to go, by air'),
        ),
      ),
    ],
    [
      page(
        'A guess is knowledge',
        `Here's the difference between this unit and the last one. A ring or a dive can be used for any problem, because it knows nothing about it. A guess is about *this* problem. You have to come up with it.

That's work, but it pays off like hardly anything else in this field. A sliding puzzle that takes a plain search 30,000 looks takes one with a good guess fewer than 200. You'll see that for yourself in the next few lessons.`,
        note(
          'Guesses people use every day',
          'Lost keys: where you last had them|Mushrooms: same place as last year|Slow computer: too many open tabs|Good restaurant: full, and no tourists',
        ),
      ),
    ],
  ),
  1074: lesson(
    [
      page(
        'Add what’s behind you',
        `Counting only the way behind you is thorough but slow. Looking only at the way ahead is fast but careless. In 1968, three researchers at Stanford added the two together. They needed a route planner for Shakey, their robot.

For each place, you take the way so far plus the guess for the rest. That's an estimate for the *whole* trip through that place. Always continue where this sum is smallest. The method is called [[A*]], and it's still in nearly every game and navigation system.`,
        formula('g:way so far|+|h:guess for the rest|=|f:the whole trip'),
      ),
      page(
        'Follow the smallest sum',
        `Here's a small map with a start, a goal and two ways between them. The first number is the way so far, the second one the guess.`,
        walk(
          'Start=Two towns are waiting: Oak with 20 + 90 = 110, and Pine with 50 + 40 = 90.|Open Pine (90)=Pine wins, although it’s further away. The next town after it is Fox: 95 + 20 = 115.|Open Oak (110)=Now Oak is smaller than Fox. It leads to Elm: 60 + 45 = 105.|Open Elm (105)=From Elm, the goal is 50 further: 110 + 0 = 110.|Open Goal (110)=The goal has the smallest sum of all, smaller than Fox with 115. Done: 110 is the shortest way.',
        ),
      ),
    ],
    [
      page(
        'A detour has to be worth it',
        `Think of the sum as an honest estimate of the arrival time. If you drive toward the goal, the way so far goes up and the guess goes down, and the sum stays about the same. If you drive away from it, both go up. Such places move to the back of the list on their own.

They aren't gone, though. If all direct routes turn out to be longer than expected, the detour gets its turn. That's what greedy search was missing.`,
        lines('Toward:100 102 103 105 106|Away:100 118 137 155 172', 'Steps', 'Sum'),
      ),
      page(
        'What the guess is worth',
        `Imagine flat country with towns everywhere. A ring around the start covers a whole circle. With a good guess, only a narrow strip is left. The longer the trip, the bigger the difference.`,
        dial('Length of the trip, in towns', [2, 40, 10, 2], (n) => {
          const ring = Math.round(Math.PI * n * n),
            strip2 = Math.round(n * Math.max(2, n / 5))
          return `A trip through {} towns: the ring opens about ${ring.toLocaleString('en-US')}, and the strip about ${strip2.toLocaleString('en-US')}. That’s roughly **${Math.round(ring / strip2)} times** less.`
        }),
      ),
    ],
    [
      page(
        'One formula, four searches',
        `The nice thing is that you already know the special cases. Leave out the guess, and it's the cheapest-first search. Leave out the way so far, and it's the greedy one.

So it's worth writing just one program with two dials. Then you can decide for each problem how much to trust the guess, and that's exactly what the next lessons are about.`,
        cheat(
          'Continue where this is smallest',
          'Way so far: Cheapest first, thorough and slow|Guess: Greedy, fast and careless|Way + guess: A*, the shortest way with less work|Way + 2 × guess: In a hurry, usually good enough',
        ),
      ),
    ],
  ),
  1075: lesson(
    [
      page(
        'The restaurant that sounded bad',
        `A friend says about a restaurant: “Don't bother, that one's awful.” So you never go, and you never find out that it would have become your favorite.

The same happens to a search when a guess is *too high*. If it thinks a town is 90 away from the goal, when it's really only 30, it puts it at the very end of the list. By the time it would get there, it has already found another way and stopped.`,
        lengths(
          'What it guessed:90|What it really is:30',
          'km',
          'A guess that’s too high hides the good way',
        ),
      ),
      page(
        'Too low, too high',
        `A guess may be wrong in either direction, but only one of them does damage. Change the guess for a town that's really 30 kilometers from the goal. Another way through the valley takes 70 in total, and this one takes 20 + 30.`,
        dial('Guess for the town', [0, 90, 20, 10], (n) =>
          n <= 30
            ? `20 so far + {} guessed = ${20 + n}. That’s below 70, so it’s looked at in time. **The best way is found.**${n === 0 ? ' With a guess of 0, it’s just the ring again.' : ''}`
            : n < 50
              ? `20 so far + {} guessed = ${20 + n}. Too high, but it still comes before 70. **Lucky.**`
              : `20 so far + {} guessed = ${20 + n}. The other way with 70 ${n === 50 ? 'may come first' : 'comes first'}. **The best way can be missed.**`,
        ),
      ),
    ],
    [
      page(
        'The optimist finds the best way',
        `So the rule is: never guess more than it really is. A guess like that is called [[admissible]]. It's an optimist. It may say “about 20 more” when it's 30, but never the other way around.

Why does that guarantee the shortest way? When the goal's turn comes, its sum is the real length. Everything still on the list has a sum that's at least as big, and the sums are optimistic. So in reality, those ways can only be longer.`,
        ruler('70:goal reached|78:Oak, at best|85:Elm, at best|96:Fox, at best', 'km'),
      ),
      page(
        'Is the straight line safe?',
        `It depends on what you're counting. Go through the cases. The question is always whether the guess could ever be higher than the truth.`,
        choose('kilometers by road|minutes by car|dollars for gas', [
          'Counting {}: a road is never shorter than the straight line. **Safe.**',
          'Counting {}: divide the line by the *top* speed, not by the average. Then it’s **safe**.',
          'Counting {}: it may be downhill, or gas may be cheap over there. Take the **lowest** price and use, and it’s safe.',
        ]),
      ),
    ],
    [
      page(
        'No sudden jumps',
        `There's a second, stricter wish. From one town to its neighbor, the guess shouldn't drop by more than the road between them is long. If it was 50 a moment ago, and you've driven 10, it can't be 20 now. Somebody would've been wrong.

If a guess sticks to that, it's called [[consistent]]. Then a town that's been opened never has to be opened again. The straight line does it all on its own, and so do nearly all guesses from the next lesson.`,
        lanes('Oak|Elm', '0 Guess: 50 to go|0>1 Drive 10|1 Guess: 42 is fine|1 Guess: 20 can’t be'),
      ),
    ],
  ),
  1076: lesson(
    [
      page(
        'Break the rules',
        `How do you come up with a good guess? There's a trick that works surprisingly often: make the problem easier by crossing out a rule, and solve that one.

Take the straight line. It's the exact answer for somebody who can fly. The rule “stay on the road” is gone, and suddenly the problem is solved with a ruler. Such an easier version is called a [[relaxed problem]].`,
        story(
          'The real problem=From here to there, on roads.|Cross out a rule=Forget the roads. You can fly.|Solve that one=The straight line. It’s never longer than the real way.',
        ),
      ),
      page(
        'Two guesses for a sliding puzzle',
        `In the puzzle with eight tiles, a tile may only move into the empty square next to it. Cross out a part of that rule, and you get a guess. See what's left, depending on how much you cross out.`,
        parts(
          'stack',
          'All rules=A tile moves one square, and only into the gap. That’s the real problem, up to 31 moves.|Tiles may slide over each other=Then each tile simply walks to its place. Guess: add up all the distances.|Tiles may fly=Then each one needs a single move. Guess: count the tiles in the wrong place.',
        ),
      ),
    ],
    [
      page(
        'Why it’s always an optimist',
        `An easier problem never takes longer than the hard one. Whoever can solve the real puzzle could make the same moves in the version with fewer rules. Maybe there's an even shorter way there, but never a longer one.

So you get the rule from the last lesson for free. A guess made like this never promises too much. You don't have to prove anything. You just have to cross out.`,
        lengths(
          'Straight line:70|Without the walls:85|The real way:100',
          'km',
          'Each rule you put back can only make it longer',
        ),
      ),
      page(
        'The one that says more is better',
        `Both guesses are safe. But the distances always say at least as much as the count of wrong tiles, and that makes the search faster. Here's an example where the top row is fine and only three tiles are off.`,
        flip(
          'Count wrong tiles=Three tiles are in the wrong place. Guess: 3 moves.',
          'Add distances=They’re 1, 1 and 2 squares away from home. Guess: 4 moves, which is closer to the truth.',
          strip('1 2 3|4 6 8|7 5 _', [1, 2], 'top row|middle row|bottom row'),
          columns('Wrong tiles:3|Distances:4|In reality:4', 'moves', 'Two guesses for the same puzzle'),
        ),
      ),
    ],
    [
      page(
        'What does thinking cost?',
        `The best guess would be the exact answer, and to get that you'd have to solve the problem first. There's a balance: a guess has to be good, but also quick, because it's worked out for every single place.

If it halves the number of places but takes ten times as long, you've lost. That's why simple guesses like the straight line are so popular. They cost next to nothing.`,
        cheat(
          'How to find a guess',
          'Cross out a rule: Walls, roads, one at a time|Solve the easy version: It has to be quick|It’s safe: An easier problem is never longer|Take the higher one: Of two safe guesses, it says more',
        ),
      ),
    ],
  ),
  1077: lesson(
    [
      page(
        'Ask both and take the higher number',
        `Two friends know the way to the lake. One of them says it's at least 40 minutes, the other one at least 55. Both are careful people who never exaggerate. So what do you know? At least 55.

With guesses, it's the same. If both are optimists, take the higher one. It's still safe, and it's closer to the truth than each of them alone.`,
        columns(
          'Straight line:40|Bridge only:55|Together:55',
          'min',
          'The higher one of two safe guesses is safe',
        ),
      ),
      page(
        'Don’t add them up',
        `The temptation is to add both numbers, because 95 sounds even better informed. But that may be too much, if both friends counted the same stretch of road. Try it.`,
        choose('the higher one|the average|the sum', [
          'With {}: 55 minutes. It really takes 60. **Safe**, and close.',
          'With {}: 47.5 minutes. Also safe, but you’re **throwing away** what the better friend knows.',
          'With {}: 95 minutes. It really takes 60. **Too high**, so the best way can be missed.',
        ]),
      ),
    ],
    [
      page(
        'Learn the endings by heart',
        `Good chess players don't calculate the last moves. They know the endings by heart. A search can do that, too: solve a *part* of the puzzle beforehand, for every possible position, and write down how many moves it takes. Later, you just look it up.

Such a table is called a [[pattern database]]. For Rubik's Cube, the corners alone have 88 million positions. That sounds like a lot, but it fits on a phone, and it only has to be worked out once.`,
        columns('Corners:88|Edges 1–6:43|Edges 7–12:43', 'million', 'Positions in each table'),
      ),
      page(
        'A lighthouse for navigation',
        `Navigation systems use something similar. They pick a few towns as [[landmarks|landmark]] and measure all distances from there in advance. Go through how that turns into a guess.`,
        walk(
          'Beforehand=From the lighthouse town of Bay, measure the way to every other place. Once.|You’re in Oak=The table says: from Bay to Oak, it’s 30.|You want to go to Fox=The table says: from Bay to Fox, it’s 110.|The guess=From Oak to Fox, it must be at least 110 − 30 = 80. Otherwise Bay to Fox would be shorter.|Several lighthouses=Each gives its own number. Take the highest one.',
        ),
      ),
    ],
    [
      page(
        'Work once, save every time',
        `All of these ideas have something in common: they do the work in advance. If a program is only going to answer a single question, that isn't worth it. If a million people a day ask for a route on the same map, you'd be silly not to.

So when you design a search, ask what stays the same between two questions. The map does. The rules of the puzzle do. Only the start and the goal are new.`,
        versus(
          'Once, beforehand: Solve partial problems; Measure from landmarks; May take hours',
          'For each question: Look up two numbers; Subtract them; Done in microseconds',
        ),
      ),
    ],
  ),
  1078: lesson(
    [
      page(
        'Who needs perfect?',
        `You're hungry, and there's a burger place around the corner. Maybe there's a slightly better one six blocks away. You could look into it. Or you could be eating by now.

The guarantee of the *shortest* way is expensive. The search has to rule out everything that might be shorter, even if it's only by a few yards. If you give up a little of that, you often save most of the work.`,
        balance('10% longer', '90% less work', 1),
      ),
      page(
        'Turn up the guess',
        `The dial is easy to build: multiply the guess by a number before you add it. That's [[weighted A*]]. With 1, you get the shortest way for sure. With 2, the way may be up to twice as long. In practice, it's usually just a few percent.`,
        dial('The guess counts', '*1|1.5|2|3|5', (n) =>
          n === 1
            ? 'The guess counts {} time. If the shortest way is 100 km, you’re guaranteed to get one of 100 km. **That’s the shortest one.**'
            : `The guess counts {} times. If the shortest way is 100 km, you’re guaranteed to get one of **${Math.round(100 * n)} km or less**.`,
        ),
      ),
    ],
    [
      page(
        'Why does it get so much faster?',
        `With a weight on the guess, the search likes to go forward, and it doesn't like to go back. As long as things are moving toward the goal, it sticks with the same way instead of comparing ten that are nearly equal.

That's exactly where the normal search loses its time. On an open field, there are thousands of ways of the same length, and it politely looks at all of them.`,
        lines('Opened:100 38 21 15 12|Length:100 102 104 107 109', 'Weight 1, 1.5, 2, 3, 5', '%'),
      ),
      page(
        'First something, then something better',
        `If you don't know how much time there is, start with a high weight. You get a usable way right away. Then lower the weight and search again, for as long as there's time.`,
        race(
          'Weight 5:12|Weight 2:30|Weight 1.5:75|Weight 1:400',
          'ms',
          'After 12 milliseconds, there’s an answer. Everything after that only makes it better.',
        ),
      ),
    ],
    [
      page(
        'What does a mistake cost?',
        `Whether “good enough” is good enough depends on who pays. A character in a game who takes two steps too many doesn't bother anybody. A delivery company with 10,000 vans notices every percent on its fuel bill.

And sometimes nobody can tell. The numbers on the map are only estimates themselves. Fighting for the last 0.5% makes no sense if the traffic light at the corner makes a bigger difference.`,
        versus(
          'Take what’s good enough: Characters in games; A robot in a hurry; Maps with rough numbers',
          'Go for the best: Thousands of trucks every day; Circuits on a chip; Anything built a million times',
        ),
      ),
    ],
  ),
  1079: lesson(
    [
      page(
        'The list gets too long',
        `With a good guess, a search is quick, but it's still greedy in one way. It remembers every place it has ever seen. With big puzzles, memory runs out long before your patience does.

Say a place takes 50 bytes, and the computer looks at a million of them per second. Then 16 gigabytes are full in a bit over five minutes. So most of the time, it isn't the clock that stops a search.`,
        lines('Memory:0 3 6 9 12 15 16 16', 'Minutes', 'GB'),
      ),
      page(
        'Leash and guess together',
        `You already know a search that hardly remembers anything: the dog on the leash. Now give it a guess. The leash no longer limits the number of steps, but the *sum* of the way so far and the guess. Follow it along.`,
        walk(
          'First limit=The guess at the start says 12. So the limit is 12.|Dive=Go down every way until way + guess is more than 12. Then turn back.|Nothing found=The smallest sum above the limit was 14.|Raise it=The new limit is 14. From the start again.|Found=The first solution within the limit is a shortest one, and it never had to remember more than one way.',
        ),
      ),
    ],
    [
      page(
        'Keep only the best few',
        `There's a rougher way, too. In each round, keep only the three best candidates and throw the rest away. It's called [[beam search]], because it shines a narrow beam into the dark, like a flashlight.

It can go wrong. If the best solution looks bad in the beginning, it lands in the trash, and nobody goes looking for it there. Still, it's used every day: speech recognition and translation programs keep the few most likely sentences and drop all others.`,
        columns(
          'Round 1:3|Round 2:3|Round 3:3|Round 4:3',
          '',
          'Candidates it keeps: the same number every time',
        ),
      ),
      page(
        'How wide should the beam be?',
        `Suppose there are ten options in every round and 20 rounds. Change the width and compare what has to be remembered. Without a beam, the last round alone would have 10²⁰ entries.`,
        dial(
          'Candidates kept',
          [1, 20, 3],
          (n) =>
            `With a width of {}, it looks at ${n * 10} per round and ${(n * 200).toLocaleString('en-US')} in total. ${n === 1 ? '**It follows a single trail** and never looks to the side.' : n < 8 ? 'That’s fast, but **a slow starter gets lost**.' : 'That’s still next to nothing, and **slow starters have a better chance**.'}`,
        ),
      ),
    ],
    [
      page(
        'Which one fits in your backpack?',
        `All searches in this unit use the same guess. What sets them apart is how much they remember, and what they can promise in return.

A good rule: take A* as long as it fits in memory. If it doesn't, put it on a leash. And if you only need something decent, and quickly, use a beam or a weight.`,
        cheat(
          'With a guess, but how much memory?',
          'A*: Remembers everything, finds the best|A* on a leash: Remembers one way, finds the best, repeats work|Beam: Remembers a few, no promises|Greedy: Quick, no promises, may take detours',
        ),
      ),
    ],
  ),
  1080: lesson(
    [
      page(
        'Eighteen million crossings',
        `You're supposed to build the directions for a maps app. Western Europe has about 18 million crossings and dead ends. A plain search from Lisbon to Copenhagen would look at almost all of them and take several seconds.

The answer has to be there in a blink, for thousands of people at the same time. Let's go step by step: first the guess, then the work in advance, then the traffic.`,
        wire(
          'Phone:0:0|Route server:1:0|Shortcuts:2:0|Map:2:1|Traffic:1:1',
          '0<>1 From, to|1>2 Looks up|3>2 Built every week|4>1 Every minute',
          [1],
        ),
      ),
      page(
        'Nobody plans every corner',
        `Ask someone for the way from Lisbon to Copenhagen, and they'll say: get on the highway, drive, get off at the end. Only the first and the last few miles use small streets. Look at how that becomes a method.`,
        parts(
          'row',
          'The start=Small streets up to the next important road. This part has to be searched.|The middle=Hundreds of miles on big roads. These stretches were worked out beforehand and stored as single shortcuts.|The end=The same as the start, only searched backward from the goal.',
        ),
      ),
    ],
    [
      page(
        'Shortcuts, built overnight',
        `The method is called [[contraction hierarchies]]. It takes the crossings one by one, the least important first, removes them, and draws a shortcut wherever the best way went through them. At the end, there's a map with levels, from the driveway up to the highway.

A question then only climbs *up* from both ends until the two meet at the top. For Western Europe, that takes about a millisecond, and it looks at some 1,400 crossings instead of millions.`,
        labels(
          'stack',
          'Highways=Few places, long shortcuts. Here, both searches meet.|Main roads=Connect towns. A question passes through quickly.|Streets=Millions of them, but only the ones around the start and the goal are needed.',
        ),
      ),
      page(
        'A jam on the shortcut',
        `Working ahead has a price: if a road changes, the shortcuts across it are wrong. And traffic changes every minute. So how much do you prepare?`,
        choose('nothing at all|the exact times|the shape of the map', [
          'If you prepare {}, the traffic is always right, but each question takes **seconds**.',
          'If you prepare {}, a question takes a millisecond, but after each jam you’d have to **rebuild everything**.',
          'If you prepare {} and fill in the times later, an update takes seconds and a question stays **quick**. That’s what big services do.',
        ]),
      ),
    ],
    [
      page(
        'Your answer in five sentences',
        `“Plain Dijkstra is too slow at this size. A* with the straight line helps, but not enough, because the line knows nothing about highways. So I'd prepare shortcuts, and separate the shape of the map from the travel times. Traffic updates the times every minute. If a road is closed, I check the route again before I send it.”

Then expect the question of what happens when everyone gets the same detour. That's a good one, and there's an interview case about it in the Labs.`,
        cheat(
          'Directions for a country',
          'Size: 18 million places, about a millisecond per question|Guess alone: Good for a city, too slow for a continent|Prepared: Shortcuts by importance|Traffic: Times separate from the shape|Watch out: Everyone on the same detour',
        ),
      ),
    ],
  ),
}
