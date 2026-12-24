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
  branch,
  cheat,
  wire,
  lanes,
  links,
  strip,
  map,
  note,
  cloud,
  columns,
  loop,
  tiles,
  story,
  lengths,
  steps,
  ruler,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1065: lesson(
    [
      page(
        'A wolf, a goat and a cabbage',
        `A farmer has to take a wolf, a goat and a cabbage across a river. There's room in the boat for only one of them. Left alone, the wolf eats the goat, and the goat eats the cabbage.

You could try moves until it works. It's easier if you write down every *situation* instead, who's on which bank, and connect two of them whenever one trip leads from one to the other. Now it's no longer a story about animals. It's a map, and you're looking for a way through it.`,
        map(
          'Start:1:5|Goat:3:7.4|Back:4.9:5|Wolf:6.8:7.6|Cabbage:6.8:2.4|Done:9:5',
          'Start>Goat|Goat>Back|Back>Wolf|Back>Cabbage|Wolf>Done|Cabbage>Done',
        ),
      ),
      page(
        'Five things make a problem',
        `Any problem that can be solved by searching has the same five parts. Once you've written them down, the same program can solve river crossings, sliding puzzles and train connections. Look at what they are for the farmer.`,
        parts(
          'stack',
          'Start=Everybody’s on the left bank.|Actions=Take one thing across, or go alone.|What happens then=The farmer and the cargo change sides. If something would be eaten, the move isn’t allowed.|Goal=Everybody’s on the right bank.|Cost=One for each crossing.',
        ),
      ),
    ],
    [
      page(
        'What belongs in a state?',
        `A [[state]] has to contain everything that matters for what comes next, and nothing else. For the farmer, that's four facts: which bank for each animal, for the cabbage, and for the boat. The color of the boat doesn't matter, and neither does how you got there.

That last point is easy to miss. If the past matters, for example because a ticket has already been used, it has to go into the state.`,
        note(
          'One state of the river',
          'Farmer and boat: right|Wolf: left|Goat: right|Cabbage: left|Color of the boat: doesn’t matter',
        ),
      ),
      page(
        'How many situations are there?',
        `All states together form the [[state space]]. You multiply the options for every part, and that adds up faster than you'd think. Here, each thing is on one of two banks.`,
        dial('Things to take across, with the farmer', [2, 30, 4], (n) => {
          const k = 2 ** n
          return `With {} of them, there are 2 × 2 × … = **${k.toLocaleString('en-US')}** situations.${n === 4 ? ' That’s our farmer. You can draw it on a napkin.' : k > 1e6 ? ' Nobody draws that. A program only builds the part it needs.' : ''}`
        }),
      ),
    ],
    [
      page(
        'The map draws itself',
        `Nobody writes down a billion states. A program knows the start and the rules, and that's enough. From each state, it works out which ones are next, and it only ever sees the part of the map it walks through.

So the whole question is where to continue. Do you go wide or deep? Do you take the cheapest one first, or the one that looks closest to the goal? The next lessons are about nothing else.`,
        steps('State|Which moves are allowed?|New states|Choose one and repeat'),
      ),
    ],
  ),
  1066: lesson(
    [
      page(
        'A stone in a pond',
        `Drop a stone into a pond, and a ring spreads in all directions at the same speed. The ring reaches what's close first, and what's further away later. Nothing is skipped.

[[Breadth-first search]] works exactly like this. First, it looks at everything that's one step away, then at everything two steps away, and so on. If it meets the goal, there can't be a shorter way, because the ring would have passed it earlier.`,
        cloud(
          '5 5 A|3.4 5 B|6.6 5 B|5 3.2 B|5 6.8 B|1.6 5 C|8.4 5 C|5 1.2 C|5 8.8 C|3.2 3 C|6.8 3 C|3.2 7 C|6.8 7 C',
          [],
          'Start in the middle, then one step, then two',
          '',
        ),
      ),
      page(
        'A line at the ticket counter',
        `What makes the ring so even? A simple waiting line. New places go to the back, and the next one always comes from the front. Follow it once.`,
        walk(
          'Start=The line holds A. That’s where we begin.|Open A=A leaves the line. Its neighbors B and C go to the back. Line: B, C.|Open B=B’s neighbors D and E go to the back. Line: C, D, E.|Open C=C was there first, so it’s next, *before* D. Line: D, E, F.|Open D=Only now does the second ring begin. Everything one step away is done.',
        ),
      ),
    ],
    [
      page(
        'What the ring costs',
        `The price is memory. All places in the current ring have to be kept somewhere, and rings grow quickly. With ten options per step, the sixth ring alone has a million places.

In a small maze, you won't notice. In chess, where there are about 35 moves per turn, the line outgrows any computer after a handful of moves.`,
        columns('1:10|2:100|3:1000|4:10000', '', 'Places in each ring, with ten options per step'),
      ),
      page(
        'Everybody knows everybody',
        `The same rings explain the famous six handshakes. Say each person knows 40 others whom nobody else in the circle has mentioned yet. Then see how many rings it takes until all of the US is covered.`,
        dial('Rings', [1, 6, 1], (n) => {
          const k = 40 ** n
          return `After {} ring${n === 1 ? '' : 's'}, you reach **${k.toLocaleString('en-US')}** people.${k > 8e9 ? ' That’s nearly as many as there are on earth, or more.' : k > 340e6 ? ' That’s more than live in the US.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Shortest means fewest steps',
        `One thing is easy to forget: the rings count *steps*, and nothing else. A connection with one change that takes nine hours beats one with two changes that takes three.

If all steps cost the same, that's exactly what you want: moves in a puzzle, clicks to a page, changes on the subway. If they don't, you'll need a different line at the counter. That one is coming in a few lessons.`,
        cheat(
          'Breadth-first search',
          'Finds: A way with the fewest steps, always|Remembers: The whole outer ring, which is its weak spot|Good for: Puzzles, friends of friends, fewest changes|Not for: Roads of different lengths',
        ),
      ),
    ],
  ),
  1067: lesson(
    [
      page(
        'One hand on the wall',
        `There's another way to explore a cave. You take the first tunnel and keep going, always into the next one, until it ends. Then you go back to the last fork and try the tunnel you skipped.

That's [[depth-first search]]. It doesn't spread out in all directions. It bets on one, and follows it to the end before it takes the bet back.`,
        branch('Entrance{1~Tunnel A{2~A1{3~dead end};4~A2{5~dead end}};6~Tunnel B{7~Way out;  ~B2}}'),
      ),
      page(
        'Swap the line for a pile',
        `The program is almost the same as before. New places don't go to the back of a line, but on top of a pile, and the next one is always taken from the top. So what was found last gets its turn first.`,
        flip(
          'Line=First in, first out. Everything nearby comes before anything far away.',
          'Pile=Last in, first out. It rushes ahead and leaves the rest for later.',
          strip('B|C|D|E', [0], 'next||| new'),
          strip('B|C|D|E', [3], '|||new and next'),
        ),
      ),
    ],
    [
      page(
        'It remembers almost nothing',
        `Its big advantage is the small backpack. It only has to remember the tunnel it's in, and the forks along the way. With ten options per step and twelve steps, that's about a hundred places. The ring would have to keep a trillion.

That's why it's used whenever any solution will do and there are many of them: filling in a sudoku, seating guests, solving a crossword.`,
        lengths(
          'Pile:120|Line:1000',
          '',
          'Not to scale. The real line would be ten billion times as long as the pile.',
        ),
      ),
      page(
        'Two ways it goes wrong',
        `Speed has its price, and it can be steep. Run through both cases, and keep in mind that the ring doesn't have either of these problems.`,
        choose('The goal is right next door|The tunnel never ends', [
          '{}, but it took the other tunnel first. It finds a way of **40 steps**, although there’s one with 2.',
          '{}, because you can walk in a circle or count up forever. It **never comes back**.',
        ]),
      ),
    ],
    [
      page(
        'When to use which',
        `Neither of the two is better. Ask what you need. If the way has to be the shortest one, spread out evenly. If any way will do and memory is tight, dive.

By the way, most people search depth-first when they've lost their keys. They turn one drawer upside down before they open the next one.`,
        versus(
          'Ring by ring: Finds the shortest way; Needs lots of memory; Good if the goal is near',
          'Deep first: Finds just any way; Needs hardly any memory; Good if there are many solutions',
        ),
      ),
    ],
  ),
  1068: lesson(
    [
      page(
        'A dog on a leash',
        `Can you have both, the shortest way of the ring and the small backpack of the dive? Take a dog on a leash. With one yard of leash, it explores everything within one yard. If it finds nothing, you give it two yards, and it starts again from the beginning.

This is called [[iterative deepening]]: dive, but only to a fixed depth, and raise the limit bit by bit.`,
        story(
          'Leash 1=Everything one step away. Nothing there.|Leash 2=From the start again, up to two steps. Nothing.|Leash 3=Again from the start. Found it, and it can’t be any closer.',
        ),
      ),
      page(
        'Isn’t that a waste?',
        `It sounds silly to repeat everything each time. But nearly all places are in the last ring anyway, so the repeated ones hardly count. See for yourself with ten options per step.`,
        dial('Depth of the goal', [1, 7, 3], (n) => {
          let all = 0,
            again = 0
          for (let d = 0; d <= n; d++) all += 10 ** d
          for (let d = 0; d <= n; d++) again += (n + 1 - d) * 10 ** d
          return `At depth {}, one pass visits ${all.toLocaleString('en-US')} places, and all passes together ${again.toLocaleString('en-US')}. That’s only **${Math.round(100 * (again / all - 1))}% more**.`
        }),
      ),
    ],
    [
      page(
        'Where the work is',
        `Why does the last ring weigh so much? With ten options, each ring is ten times as big as the one before, so all earlier rings together make up about a tenth. You can repeat them a few times without noticing.

With only two options per step, it looks different. Then the earlier rings together are as big as the last one, and repeating them roughly doubles the work. That's still a fair price for a backpack that hardly weighs anything.`,
        columns(
          'Ring 1:1|Ring 2:10|Ring 3:100|Ring 4:1000',
          '',
          'Each ring outweighs all the ones before it',
        ),
      ),
      page(
        'Always an answer in hand',
        `There's a second benefit. A chess clock is ticking, and the program may have to move at any moment. If it always finishes one depth before it starts the next, it has a usable answer the whole time.`,
        race(
          'Depth 4:40|Depth 6:900|Depth 8:21000',
          'ms',
          'If the bell rings after two seconds, it plays the move from depth 6. Real chess programs work just like that.',
        ),
      ),
    ],
    [
      page(
        'Three searches at a glance',
        `You've now met three ways to walk through an unknown map. They differ in just two points: what they remember, and whether their first find is the shortest.

If you don't know anything about the problem and the map is big, iterative deepening is the usual choice. It has no real weak spot, except on maps where the same place can be reached in countless ways. We'll get to that.`,
        cheat(
          'Searching without a clue',
          'Ring by ring: Shortest way, huge memory|Deep first: Any way, tiny memory|A little deeper each time: Shortest way, tiny memory, slightly more work',
        ),
      ),
    ],
  ),
  1069: lesson(
    [
      page(
        'Eleven toll booths',
        `So far, each step cost the same. On a real map, it doesn't. One road is 5 kilometers long and the next one 80. One costs a toll, and another has roadworks.

If you still count steps, you'll get a route with few roads instead of a short one. Say there are two ways to the lake: one with 2 roads and 140 kilometers, the other with 4 roads and 90. The ring would proudly present the longer one.`,
        map(
          'Home:0.8:5|Valley:5:8.6|Lake:9.2:5|A:2.8:2.4|B:5:1.6|C:7.2:2.4',
          'Home>Valley|Valley>Lake|Home>A|A>B|B>C|C>Lake',
        ),
      ),
      page(
        'Water finds the cheapest way',
        `Pour water on the map, and let it run along all roads at the same speed. It reaches the closest town first, no matter how many roads that takes. The program does the same: it always continues at the place that's cheapest to reach so far. Follow the numbers.`,
        walk(
          'Start=Home costs 0. Two roads lead away: Valley for 80 and A for 20.|Open A (20)=A is the cheapest. From there, B costs 20 + 25 = 45.|Open B (45)=45 is less than Valley’s 80. From B, it’s 70 to C.|Open C (70)=Still less than 80. From C, the Lake costs 70 + 20 = 90.|Open Valley (80)=Now it’s Valley’s turn. The Lake would be 80 + 60 = 140 this way. No improvement.|Open Lake (90)=Done. 90 is the cheapest way.',
        ),
      ),
    ],
    [
      page(
        'Not finished when you see it',
        `There's a trap that nearly everybody falls into the first time. The goal is *found* as soon as it shows up as a neighbor. But the way may not be the cheapest one yet. Maybe there's a detour that hasn't been explored.

Only when it's the goal's *turn*, because nothing cheaper is waiting anymore, is the answer certain. In the example, the Lake is seen at 90, but it's only safe after Valley with its 80 has been checked.`,
        strip('C 70|Valley 80|Lake 90', [2], 'done|still waiting|seen, not certain yet'),
      ),
      page(
        'The same idea with a priority line',
        `In code, there's no more line and no pile, but a list from which you always take the cheapest entry. This is known as Dijkstra's algorithm, and in AI also as [[uniform-cost search]].`,
        python(
          `roads = {"Home": {"Valley": 80, "A": 20}, "A": {"B": 25},
         "B": {"C": 25}, "C": {"Lake": 20},  # try 50
         "Valley": {"Lake": 60}, "Lake": {}}

waiting = [(0, "Home")]
done = {}
while waiting:
    waiting.sort()                # cheapest first
    cost, place = waiting.pop(0)
    if place in done:
        continue
    done[place] = cost
    print(place, cost)
    for next_place, km in roads[place].items():
        waiting.append((cost + km, next_place))`,
          'There are roadworks between C and the Lake: make it `50`.',
          '"Lake": 20} ~> "Lake": 50}',
          'Lake 120',
        ),
      ),
    ],
    [
      page(
        'No refunds, please',
        `The method relies on one thing: a road never gets *cheaper* by going further. If there were a road with a cost of minus 30, for example a bonus for taking a detour, a place that's already finished could suddenly be reached for less. Then nothing would be certain anymore.

As long as all costs are zero or more, it works for anything you can add up: kilometers, minutes, dollars, risk.`,
        ruler('-30:not allowed|0:free|20:A|45:B|70:C|80:Valley|90:Lake', 'km'),
      ),
    ],
  ),
  1070: lesson(
    [
      page(
        'Around the block for the fifth time',
        `You're looking for a parking spot in a strange part of town. Left, left, left, left, and you're back in front of the same bakery. In the car, you notice that. A program doesn't, unless somebody tells it to remember where it's been.

From every place, you can also go *back*. So even two towns with a single road between them make an endless trip: there and back, there and back.`,
        loop('Bakery|Left|Left again|And left'),
      ),
      page(
        'Many ways to the same corner',
        `Even without circles, the same corner comes up again and again. In a town with a grid of streets, you can get to the corner across by going right and down in any order. Count the routes.`,
        dial('Blocks to the right, and as many down', [1, 14, 3], (n) => {
          let k = 1
          for (let i = 1; i <= n; i++) k = (k * (n + i)) / i
          return `With {} by {} blocks, there are **${Math.round(k).toLocaleString('en-US')}** ways to the corner, but only ${((n + 1) ** 2).toLocaleString('en-US')} corners in total.`.replace(
            'by {}',
            `by ${n}`,
          )
        }),
      ),
    ],
    [
      page(
        'A list of places you’ve been',
        `The cure is simple: keep a list, the [[explored set]]. Before opening a place, look it up. If it's on the list, drop it, because you already know a way there that's at least as good.

Billions of routes shrink to a few hundred corners. Hardly any other line of code saves as much work as this one. In return, the list has to fit in memory, which is why the little backpack from the last lessons gets heavier.`,
        lanes(
          'Search|List',
          '0>1 Have we been to Oak Street?|1>0 No|0 Open Oak Street|0>1 Write down Oak Street|0>1 Have we been to the bakery?|1>0 Yes, skip it',
        ),
      ),
      page(
        'Is this the same place?',
        `To look something up, the program has to notice that two states are the same. Sometimes they are, even if they're written differently. Change the puzzle.`,
        choose('Two jugs|Three identical coins|A rotated tic-tac-toe board', [
          '{}: 3 liters here and 0 there isn’t the same as 0 and 3. **Two states**.',
          '{}: heads, tails, heads or heads, heads, tails? If only the number of heads counts, it’s **one state**.',
          '{}: turned by 90 degrees, the game stays the same. **One state** instead of four.',
        ]),
      ),
    ],
    [
      page(
        'Forget it, or remember it?',
        `Remembering isn't always worth it. If every state can only be reached in one way, as in a decision tree, the list never finds anything and only takes up space.

If there are many routes to the same place, as on roads, in puzzles or in chess, you can't do without it. So before you start, take a quick look at your problem: do ways branch out and never meet again, or do they come together?`,
        versus(
          'They branch out: Family tree; Folders on a disk; A list isn’t necessary',
          'They meet again: Streets; Puzzles; Chess, where move orders swap; A list saves nearly all the work',
        ),
      ),
    ],
  ),
  1071: lesson(
    [
      page(
        'Meet me halfway',
        `When a tunnel is dug through a mountain, two teams start, one on each side. They don't do that because digging is quicker with company. Each of them only has to do *half the distance*, and in a search, half the distance is far less than half the work.

Two small rings, one around the start and one around the goal, cover much less ground than a single big one.`,
        cloud(
          '2.6 5 A|7.4 5 B|1.4 5 A|3.8 5 A|2.6 3.4 A|2.6 6.6 A|6.2 5 B|8.6 5 B|7.4 3.4 B|7.4 6.6 B|5 5 C',
          [],
          'Two rings that touch in the middle',
          '',
        ),
      ),
      page(
        'Half the depth, a tiny part of the work',
        `With ten options per step, compare one search from the start to the goal with two that meet in the middle. This is called [[bidirectional search]].`,
        dial('Steps from start to goal', [2, 10, 6, 2], (n) => {
          const one = 10 ** n,
            two = 2 * 10 ** (n / 2)
          return `At {} steps, one search looks at about ${one.toLocaleString('en-US')} places, and two halves at ${two.toLocaleString('en-US')}. That’s **${Math.round(one / two).toLocaleString('en-US')} times** less.`
        }),
      ),
    ],
    [
      page(
        'You need to know the end',
        `It only works if you can start at the goal. In a town, that's no problem: you know the address, and streets lead in both directions.

In chess, it's different. The goal is “checkmate”, and there are countless positions with that name. Where would the second team start digging? And even with a clear goal, you have to be able to go *backward*. A scrambled egg doesn't turn back into an egg.`,
        tiles(
          'Address in a city=One clear goal, two-way streets. Perfect.|Checkmate=A huge number of goals. Doesn’t work.|Baking a cake=No way back. Doesn’t work either.',
        ),
      ),
      page(
        'Where do they meet?',
        `The two searches have to notice when they touch. After each step, the program compares the new places on one side with the list from the other. Follow one meeting.`,
        walk(
          'Two lists=On the left, only the start. On the right, only the goal.|Left takes a step=A, B and C are new on the left. None of them is on the right.|Right takes a step=X, Y and Z are new on the right. None of them is on the left.|Left again=Now D, E and X. And X is on the list on the right.|Join them=The way from the start to X, plus the way from X to the goal, read backward.',
        ),
      ),
    ],
    [
      page(
        'Work backward yourself',
        `The trick helps without a computer, too. Many people solve mazes in puzzle books from the exit, because there are fewer dead ends that way. Detectives start with the last sighting. And if you have to be at the airport at 7, you count backward to find out when the alarm should ring.

If a problem seems hopeless from the front, look at it from behind. Sometimes there's only one door.`,
        steps('Gate at 7:00|Security at 6:15|Train at 5:20|Leave home at 5:00|Alarm at 4:15'),
      ),
    ],
  ),
  1072: lesson(
    [
      page(
        'As few changes as possible',
        `Somebody with a stroller, two suitcases and a tired child asks for a subway route. They don't care about minutes. They want to change trains as little as possible, because each change means stairs.

You already have all the tools for this. The tricky part is to describe the problem so that the search counts the right thing. Let's go through it as in an interview.`,
        wire(
          'Airport:0:0|Museum:1:0|Harbor:2:0|Park:1:1|Zoo:2:1|Stadium:0:1',
          '0<>1 Red|1<>2 Red|1<>3 Blue|3<>4 Green|5<>3 Green',
          [0, 4],
        ),
      ),
      page(
        'What’s one step?',
        `That's where it's decided. If a step is “one station further”, the search finds the way with the fewest *stations*. That's not what we want. Change what counts as a step.`,
        choose('one station|one line|one minute', [
          'If a step is {}, breadth-first search finds the way with the **fewest stops**, and doesn’t care about ten changes.',
          'If a step is {}, meaning you can ride it as far as you like, you get the **fewest changes**. That’s the one.',
          'If a step is {}, steps have different lengths. You’d need the **cheapest-first** search, and you’d get the fastest way.',
        ]),
      ),
    ],
    [
      page(
        'Search through lines, not stations',
        `So the places on the map aren't stations anymore, but *lines*. Two lines are neighbors if they share a station. Then the ring spreads from the red line to all lines you can change to, and from there to the next ones.

A city with 400 stations may have only 20 lines. The map has become tiny, and the answer comes right away.`,
        links(
          'Red|Blue|Green',
          'Airport|Museum|Harbor|Park|Zoo',
          '0>0|0>1|0>2|1>1|1>3|2>3|2>4',
          'Lines|Stations',
          [0, 2],
        ),
      ),
      page(
        'And if two ways tie?',
        `Two routes with one change each, one of them taking 20 minutes and the other 55. Of course, everybody wants the quicker one. That's no problem if the cost has two parts. Look at them one after the other.`,
        parts(
          'row',
          'Changes=This comes first. Fewer changes always win.|Minutes=This only decides if the changes are equal.|Written down=Compare pairs like (1, 20) and (1, 55). Cheapest-first search handles that without any extra work.',
        ),
      ),
    ],
    [
      page(
        'What you’d say in the interview',
        `“I'd search through lines with breadth-first search, because each change costs the same. If two routes tie, I'd use minutes as a second criterion and switch to cheapest-first.” That's two sentences, and all of the thinking is in there.

A map of the whole country is another matter. Rings around New York would reach half of the continent before they get to Los Angeles. The search needs a sense of direction, and that's what it gets next.`,
        cheat(
          'Which search for which question?',
          'Fewest steps: Ring by ring|Any solution, little memory: Deep first|Shortest, little memory: A little deeper each time|Steps cost different amounts: Cheapest first|Goal known, ways go both directions: From both ends',
        ),
      ),
    ],
  ),
}
