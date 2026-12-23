import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  compare,
  dial,
  labels,
  lesson,
  lines,
  links,
  machine,
  page,
  sim,
  stack,
  steps,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const structures = [
  lesson(
    [
      page(
        'Walk or take the plane?',
        `Two miles away: you walk. The plane would need three hours at the airport. Two thousand miles away: the plane, of course. Somewhere in between, there’s a point where it flips.

It’s the same with algorithms. [[Big O|big o]] asks only: *what happens when it gets really far?* It says nothing about the airport.`,
        lines('Walk:1 2 4 8 16|Plane:6 6.2 6.5 7 8', 'Distance', 'Hours'),
      ),
      page(
        'What doubling does',
        `A good way to get a feeling for it: double the input. How much more work is it? Here, two methods sort the same bars, and each step is counted. With 12 bars, they're about the same.

One of them grows a little faster than the input. The other needs about four times as much when you double it. That's how you recognize something quadratic, even if you've never seen the code.`,
        sim(
          'sorts',
          { a: 'insertion', b: 'merge', n: 12 },
          'Double the bars twice, to 48, and compare. How many steps does each of them need?',
          'left>=1000',
        ),
      ),
    ],
    [
      page(
        'How large may it be?',
        `You have one second, and a computer that can do about 100 million simple steps in that time.

Do it the other way around in an interview: look at the size of the input, and you’ll know which speed is being asked for.`,
        table('Growth,Largest n in a second/n²,10 thousand/n log n,5 million/n,100 million'),
      ),
      page(
        'Say what you’re leaving out',
        `*It’s O(n).* That’s correct, but it’s only half an answer. What’s *n*? The number of users? The length of the text?

And in which case: usually, or in the worst case? A [[hash table]] is O(1) *on average*, and O(n) if things go badly. If you add that without being asked, people sit up and listen. It’s a small addition that separates knowing from having memorized it.`,
        talk('You: It’s O(n).|Interviewer: What’s n?|You: The number of orders, in the worst case.'),
      ),
    ],
    [],
    [
      'A slow-growing algorithm may start out behind. As the input grows, it always catches up. Calculate both for each size.',
      'Go up in steps of a power of two and calculate both costs. When does sorting become cheaper for the first time?',
    ],
    [
      'With small inputs, the constant decides. With large ones, it’s the growth.',
      'There’s a crossover point, and you can calculate it.',
    ],
    'The small constant wins.|This is where they meet.|Now growth decides.',
  ),
  lesson(
    [
      page(
        'Moving to a bigger apartment',
        `Every time a child’s born, you could move to an apartment with exactly one more room. You’d never stop packing. Or you move rarely, and take one with plenty of space each time.

A list in Python or Java does the latter. When it’s full, it gets twice as much space, and everything’s moved over.`,
        bars('Room for 4|Room for 8|Room for 16', [4, 8, 16], 'Places'),
      ),
      page(
        'Why double?',
        `This program counts the copies for a list that grows to 100 items. Whenever it's full, it gets four more places, and everything has to move. That makes 1,200 copies for 100 items.

If you *add* places, it gets worse with every item. If you *multiply*, the moves become rarer the longer the list is, and it stays the same on average. That one character is why *append* is quick.`,
        sim(
          'code',
          {
            code: `places = 4
copied = 0
for size in range(1, 101):
    if size > places:
        copied = copied + places
        places = places + 4
print(copied)`,
          },
          'Change the line that makes it grow, and get by with fewer than 200 copies.',
          'answer<200 answer>0 ended=1',
        ),
      ),
    ],
    [
      page(
        'Spread the cost',
        `One append costs a lot, and the many that follow cost next to nothing. So how do you state the price?

That’s called [[amortized]] cost. It’s an average over a *sequence*, and not a matter of luck.`,
        dial(
          'Items',
          '4|16|*64|1024',
          (n) =>
            'By the time a list has {} items, ' +
            (n - 1) +
            ' have been copied. That’s **less than 1** for each append.',
          (n) => bars('Appends|Copies', [n, n - 1], '', '', n),
        ),
      ),
      page(
        'On average isn’t always',
        `*Amortized O(1)* means: all together, it’s cheap. But a single append can take a long time. With a hundred million items, everything’s copied at that moment.

For a website, nobody cares. For the brakes of a car, it could be fatal. If you’re asked where the catch is, that’s it. And if you know the size in advance, you can ask for the space right away and avoid the moves completely.`,
        lines('One append:1 1 1 8 1 1 1 1 1 1 1 16 1 1 1', 'Appends', 'Cost'),
      ),
    ],
    [],
    [
      'A growing array moves to a bigger space when it’s full. Doubling makes those moves rare. After how many items is it full each time?',
      'It moves when it’s full. At which size are there exactly eight in it, and what happens with the next one?',
    ],
    [
      'The moves get bigger, but also rarer. That evens out.',
      'The expensive append is always the one right after a full array.',
    ],
    'There’s room for one.|Full at 1.|Full at 2.|There’s still room.|Full at 4.|There’s room again.|Still some room.|The last free place.|Full at 8.|Plenty of room again.',
  ),
  lesson(
    [
      page(
        'The coat check',
        `You hand in your coat, and the attendant hangs it on hook 47. You get a tag with *47* on it. Later, nobody searches. They go straight to the hook.

A [[hash table]] even does without the tag. It *calculates* the hook from your name. The same name always gives the same hook. That’s why it’s so quick.`,
        machine('“Ann”', 'THE Hash', 'Hook 47'),
      ),
      page(
        'When two get the same hook',
        `Six words, and eight hooks to hang them on. The rule here is the length of the word, and four of them have four letters. So they all end up on the same hook. That's a [[collision]].

To find a word, you have to go through everything on its hook. With a poor rule, a table isn't any better than a list. A few collisions always remain, though. That's why the key itself has to be stored as well.`,
        sim(
          'hash',
          { keys: 'red blue green pink cyan gold', how: 'length', buckets: 8 },
          'Keep the eight hooks. Find a rule with no more than two words on any of them.',
          'longest<=2 buckets=8 keys>=6',
        ),
      ),
    ],
    [
      page(
        'How full may it get?',
        `The more coats for each hook, the longer the search.

That’s why most tables grow when they’re about 70% full. Everything then gets a new hook, just as with the growing list.`,
        dial(
          'Keys',
          '25|*50|100|400',
          (n) => 'With {} keys on 100 hooks, there are **' + n / 100 + '** on each, on average.',
          (n) => bars('Keys for each hook', [n / 100], '', '', 4),
        ),
      ),
      page(
        'The follow-up question',
        `*Is it always O(1)?* No. If all the keys end up on the same hook, it’s a plain list, and searching takes O(n).

That isn’t just theory. In Java, the three names in the picture really do end up on the same hook. In 2011, someone showed how to bring down web servers with a few thousand cleverly chosen names. Since then, most languages mix in a random number that’s different at every start. So the order in a set can change from run to run. Now you know why.`,
        links('Aa|BB|C#', 'Hook 12|Hook 13|Hook 14', '0>1|1>1|2>1'),
      ),
    ],
    [],
    [
      'A hash table turns a key into a bucket number. Two keys can end up in the same bucket. Count the letters and divide by 3. What’s left?',
      'In a full bucket, you search from front to back. Which key is the last one in the row?',
    ],
    [
      'If the calculation is poor, everything ends up in the same place.',
      'The fuller a bucket, the longer the search.',
    ],
    '3 letters: remainder 0.|6 letters: remainder 0.|4 letters: remainder 1.|4 letters: remainder 1.|5 letters: remainder 2.',
  ),
  lesson(
    [
      page(
        'The drawer or the bookcase?',
        `Imagine 1,000 receipts. If you put each one in a drawer by its number, you’ll find any of them at once. But *all receipts from March*? You’d have to open every drawer.

If they’re sorted by date on a shelf, March is easy: go to the beginning and keep going until it’s over. But for each new one, you have to find the right place first.`,
        versus('Hash table: One key at once; No order', 'Sorted tree: A few steps; Ranges, neighbors'),
      ),
      page(
        'What does each one cost?',
        `A million items. How many steps does each of them take for the same question?

So a tree isn’t slow. 20 steps are hardly noticeable. It’s the price for order.`,
        table(
          ',Hash table,Balanced tree/find one,1 to 2,20/next larger,1 million,20/a range of 50,1 million,70',
        ),
      ),
    ],
    [
      page(
        'Listen for the key words',
        `The question often gives away the answer.

Practice this. In an interview, you often have only half a minute before you have to name a structure.`,
        tiles(
          '“Have I seen this before?”=A **set**. You only need yes or no.|“The next larger”, “between”=A **balanced tree**. It has an order.|“Always the largest”, “the top 10”=A **heap**.|“In the order they came”=A **queue**.',
        ),
      ),
      page(
        'Sometimes you need two',
        `*Find a player by name, and show the ten best.* A hash table can do the first, and a sorted tree the second.

So take both! They point to the same players. That’s completely normal. It costs twice the memory, and each change has to be made in two places. If you say that along with it, the answer’s complete.`,
        links('By name|By score', 'Player: Kim, 480', '0>0|1>0'),
      ),
    ],
    [],
    [
      'There’s no best data structure. There’s only one that’s good at what you do most. For each need, ask: do I search for *one* thing, or does order matter?',
      'The lower bound counts, and the upper one doesn’t. Which keys are in between, and where can you stop?',
    ],
    [
      'First ask what’s done most often. Then the choice is easy.',
      'Whoever keeps things sorted can stop as soon as the limit’s reached.',
    ],
    'It’s just one, and you know its name.|“Between” needs an order.|You always need the smallest or largest.|The last one in is the first one out.',
  ),
  lesson(
    [
      page(
        'The podium',
        `At a competition, only the best three are allowed to stay seated on the stage. When someone new is finished, the judges ask only one question: *are you better than the third?* If so, the third one has to go.

Nobody compares with the winner. For that, you need a structure that always has the *worst of the best* at hand: a [[min-heap]] with three places.`,
        strip('71|80|92', [0], 'cutoff||'),
      ),
      page(
        'A stream goes by',
        `Scores come in one at a time, and we keep the best three. *heapq* always has the smallest one in front, and that's the one that has to go when a fourth arrives. Step through it and watch the list.

You've seen six numbers and never had more than four in memory. It would work just as well with five billion. The number in front is the entry ticket: whoever is below it doesn't get in.`,
        sim(
          'code',
          {
            code: `import heapq
best = []
for score in [40, 55, 62, 50, 45, 70]:
    heapq.heappush(best, score)
    if len(best) > 3:
        heapq.heappop(best)
print(best[0])`,
          },
          'Change it so that it keeps the best *two*. Which score is the entry ticket then?',
          'answer=62 ended=1',
        ),
      ),
    ],
    [
      page(
        'Why not just sort?',
        `That would work, too. What does each of them cost?

Both are fine for small lists. If someone says *stream* or *doesn’t fit in memory*, only one of them is left.`,
        compare(
          'Sort everything=A billion numbers in memory: **8 GB**, and 30 billion steps.',
          'Heap with 100=100 numbers in memory: **800 bytes**. Most numbers take a single comparison.',
        ),
      ),
      page(
        'The classic mistake',
        `*For the largest, I need a max-heap.* It sounds logical, and it’s wrong. With a max-heap, the *best* one is on top. But you need the one that might have to go, and that’s the smallest.

Turn it around in your mind: for the k *largest*, a *min*-heap. For the k *smallest*, a *max*-heap. If you explain why, you don’t need to memorize it.`,
        branch('Min-heap: 55{~62;~70}'),
      ),
    ],
    [],
    [
      'You keep three. Now a fourth one comes. Which of the three does it have to beat?',
      'What’s the cutoff right now, and does an equal score beat it? The next larger whole number is enough.',
    ],
    [
      'The weakest of the best is the one to compare with.',
      'A new one has to be better than the cutoff. Equal isn’t enough.',
    ],
  ),
  lesson(
    [
      page(
        'A stone in the water',
        `You throw a stone into a lake. The ring reaches everything that’s one yard away, then two, then three. Whatever it touches first is closest.

That’s how [[breadth-first]] search works. If you’re looking for the *shortest* way and each step costs the same, this is what you need.`,
        steps('Start|One step away|Two steps away|Three steps away'),
      ),
      page(
        'A line or a stack?',
        `The only difference between two famous searches is where the next place is taken from. This one uses a stack: always the newest first. It runs off in one direction and finds *some* way, and it's 80 steps long.

If you take the oldest first, from a *queue*, everything nearby gets its turn before anything far away. So the first way it finds is the shortest. Two lines of code are different, and it's a completely different search.`,
        sim(
          'maze',
          { way: 'dfs', map: 3 },
          'Choose a search that finds the way with 10 steps.',
          'found=1 cost<=10',
        ),
      ),
    ],
    [
      page(
        'Don’t go around in circles',
        `In a tree, there’s only one way to each place. In a graph, there can be many.

If this is missing in your code, it’s the first thing an interviewer notices. And your program never ends.`,
        python(
          `remember = False  # try True
roads = {"A": ["B"], "B": ["C"], "C": ["A"]}  # a circle

todo, seen, visits = ["A"], set(), 0
while todo and visits < 1000:
    place = todo.pop()
    visits += 1
    seen.add(place)
    todo += [p for p in roads[place] if not remember or p not in seen]
print("visits:", visits)`,
          'Remember where you’ve been: set `remember` to `True`.',
          'remember = False ~> remember = True',
          'visits: 3',
        ),
      ),
      page(
        'And if steps cost different amounts?',
        `On a map, one road is 2 miles long and another is 20. Then *few steps* no longer means *short*. The ring in the water would have a dent.

So you always take the one that’s closest *so far*. For that, you replace the queue with a heap, and it’s called *Dijkstra’s algorithm*. Same idea, different waiting line. If you can explain it like that, you need to remember only one of the two.`,
        table('Steps cost,Take next from/the same,queue/different amounts,heap'),
      ),
    ],
    [],
    [
      'If every move costs the same, search in rings: everything one move away, then two, and so on. Each position leads to three new ones. So what do you multiply by?',
      'Whoever joins the line first is served first. Who does S put in the line, and who’s added after that?',
    ],
    [
      'The rings grow by the same factor each time. Three moves already mean 27.',
      'A line keeps the order: first those nearby, then those further away.',
    ],
  ),
  lesson(
    [
      page(
        'The pile on the desk',
        `You’ve got a pile of papers. Whatever you use goes back on top. After a week, everything important is near the top, and at the very bottom is something you haven’t touched in months.

That’s an [[LRU]] cache. If there’s no more room, the bottom one goes. It’s one of the most popular programming questions of all.`,
        stack('Used just now|Used today|Used last week|Forgotten: out', 3),
      ),
      page(
        'Two structures, one trick',
        `A list keeps the order, but searching in it is slow. A hash table finds everything, but has no order.

Now the hash table says *where* in the list it is. Nobody has to search, and nobody has to shift anything.`,
        labels(
          'row',
          'Hash table=From the key straight to the right spot in the list. **O(1)**|Linked list=Unhook here, hook in at the front. Only the neighbors are changed. **O(1)**|Together=Find it, move it, throw one out: **all in O(1)**.',
        ),
      ),
    ],
    [
      page(
        'Follow one access',
        `In the cache, from old to new: K, L, M. Now someone asks for K.

It takes the same few steps with three entries as with three million.`,
        walk(
          'Find=The hash table says: K is right there.|Unhook=Its neighbors join hands. L is now the oldest.|Hook in=K goes to the new end.|Full?=If something new comes now, **L** has to go.',
          (i) => strip(['K|L|M', 'L|M', 'L|M|K', 'M|K|new'][i], [[0], [], [2], [2]][i]),
        ),
      ),
      page(
        'Why linked in both directions?',
        `If you take K out, its left neighbor has to know about its right neighbor. In a list that goes only one way, you’d have to search for the left one from the start.

In Python, there’s *OrderedDict*, which can already do all of this. Ask if you’re allowed to use it. Often, the answer is *yes, but how does it work inside?* Then you know what to draw.`,
        links('Key K|Key L|Key M', 'Node 1|Node 2|Node 3', '0>0|1>1|2>2', 'Hash table|List'),
      ),
    ],
    [],
    [
      'You need two things: find any key at once, and move it to the front at once. Which structure can do which?',
      'The order goes from oldest to newest. Which one has to be used so that A stays the oldest and C ends up in the middle?',
    ],
    [
      'One finds, and the other keeps the order. Together, they can do both.',
      'Being used means moving to the newest end.',
    ],
  ),
  lesson(
    [
      page(
        'Tickets with a time on them',
        `At a skating rink, everyone may stay for an hour. The entry time is on the ticket. How many are on the ice right now? You don’t need to count everyone. New ones come in at the entrance, and at the exit, whoever came first leaves first.

So the tickets hang in a row, and you only ever look at the two ends. That’s a [[deque]].`,
        strip('9:02|9:15|9:31|9:58', [0, 3], 'leaves next|||just came'),
      ),
      page(
        'A limit of three',
        `At most three requests in ten seconds. They come at 1, 4, 8, 9 and 12.

Each time is written down once and crossed off once. So on average, it costs nearly nothing.`,
        walk(
          '1, 4, 8=All three are allowed. In the row: 1, 4, 8.|9=There are already three. **Rejected.**|12=The 1 is more than ten seconds ago, so it’s out. Two left. **Allowed.**',
          (i) => strip(['1|4|8', '1|4|8', '4|8|12'][i], [[], [0, 1, 2], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'A simpler way?',
        `You could just have a counter that’s set to zero every minute.

That may be good enough! A good answer names both, and asks how exact it has to be.`,
        python(
          `minutes = [100, 100]  # try [30, 30]

# All at the end of one minute, then all at the start of the next
print("within two seconds:", sum(minutes), "- the limit was 100")`,
          'Let them come more evenly: `[30, 30]`.',
          'minutes = [100, 100] ~> minutes = [30, 30]',
          'within two seconds: 60',
        ),
      ),
      page(
        'What does it cost?',
        `With the exact method, you store each point in time. With a million users and 100 requests each, that’s 100 million numbers, or nearly a gigabyte.

The simple counter needs one number per user. In between, there are compromises, such as six counters of ten seconds each. *How exact, and how expensive?* That’s the real question behind almost every design problem.`,
        bars('Every request|Six counters|One counter', [100, 6, 1], 'Numbers stored for each user'),
      ),
    ],
    [
      page(
        'Structures in one minute',
        `You don’t choose a data structure because it’s elegant. You choose it because of what’s asked most often.

Next, we’ll look inside the programs themselves: what’s a variable, really, and who cleans up?`,
        tiles(
          '“How fast is it?”=Also say **what n is**, and in which case.|Growing list=Now and then expensive, **cheap overall**.|“Between”, “next larger”=An **order** is needed.|The k largest=A **min**-heap with k places.',
        ),
      ),
    ],
    [
      'New ones come in at one end, and old ones leave at the other. What do you need so that both are quick?',
      'The event was at second 5. The window is 60 seconds long. When is it exactly at the edge?',
    ],
    [
      'If you only touch the two ends, nothing in between has to move.',
      'At the edge, you have to decide: does it still count, or not? Say it out loud.',
    ],
  ),
]
