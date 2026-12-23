import { python } from '../../run/model.ts'
import { net, squares } from './boards.ts'
import {
  branch,
  chips,
  choose,
  code,
  compare,
  dial,
  lesson,
  loop,
  map,
  note,
  page,
  sim,
  story,
  strip,
  table,
  tiles,
  walk,
} from '../../read/model.ts'

export const graphs = [
  lesson(
    [
      page(
        'Friends of friends',
        `You know Ana. Ana knows Ben. So you’re two handshakes away from Ben. A network like this is a [[graph]]: nodes, and connections between them. Unlike a tree, it may have loops, and there can be several ways to the same person.

How many handshakes is it to someone you’ve never met?`,
        net('You Ana Ben Eve Cal Dan', '01 03 12 14 34 45'),
      ),
      page(
        'Like a ripple',
        `Throw a stone into a pond, and the wave reaches everything close by before it reaches the rest. [[Breadth-first search]] does that with a map. Press Search and watch it spread.

Because it goes outward layer by layer, the *first* time you reach a square is also the shortest way to it. When it gets to the goal, it's done. Then it follows its own tracks back.`,
        sim(
          'maze',
          { way: 'bfs', map: 3 },
          'The shortest way is 10 steps long. Build a wall in the middle until it takes at least 14, and search again.',
          'cost>=14 found=1',
        ),
      ),
    ],
    [
      page(
        'The code to know by heart',
        `Of all the programs in this course, this one is needed most often. A [[queue]] for those who are waiting, and a dictionary with the distances of everybody you’ve seen.

The dictionary does two jobs. It holds the result, and it prevents you from walking in circles.`,
        code(
          'dist = {start: 0}\nline = deque([start])\nwhile line:\n    node = line.popleft()\n    for n in graph[node]:\n        if n not in dist:\n            dist[n] = dist[node] + 1\n            line.append(n)',
          [5, 6, 7],
          'New? Note it and line it up',
        ),
      ),
      page(
        'When do you check someone off?',
        `You can mark a node when you *discover* it or when you take it out of the queue.

In a dense graph, that small difference can fill your memory. The rule is short: *mark it when you add it.*`,
        python(
          `mark = "leave"  # try "join"
friends = {"A": "BC", "B": "AD", "C": "AD", "D": "BC"}

line, seen, joined = ["A"], {"A"}, 1
while line:
    person = line.pop(0)
    seen.add(person)
    for friend in friends[person]:
        if friend not in seen:
            line.append(friend)
            joined += 1
            if mark == "join":
                seen.add(friend)  # nobody can add them again
print("joined the line:", joined, "for", len(friends), "people")`,
          'Mark them when they join: set `mark` to `"join"`.',
          'mark = "leave" ~> mark = "join"',
          'joined the line: 4',
        ),
      ),
    ],
    [
      page(
        'Steps aren’t miles',
        `The search counts connections. It doesn’t know that some of them are longer than others.

On a map, you usually want the second. For that, there’s another method, and it’s coming up in this unit.`,
        choose('the fewest steps|the fewest miles', [
          'If you want {}, breadth-first search **gives you the best route**.',
          'If you want {}, it **can be wrong**. Two short roads may beat one long one.',
        ]),
      ),
    ],
    ['', 'Keep a queue. Take the first one out, and add its unseen neighbors in alphabetical order.'],
    [
      'The number of steps is fixed the first time you reach a node, because closer nodes come first.',
      'Whoever joins the queue first is visited first, so the search moves outward in layers.',
    ],
    'A direct neighbor.|Through B or through C.|One step behind D.|That’s where you start.',
  ),
  lesson(
    [
      page(
        'In the maze',
        `You’re in a maze. You can’t send out a ripple, because there’s only one of you. So you pick a corridor and follow it until you’re stuck. Then you go back to the last junction and try the next one.

That’s [[depth-first search]]. Two things keep you sane: a thread that leads you back, and chalk marks on the corridors you’ve already seen.`,
        loop('Go on|Dead end|Back to the junction|Next corridor'),
      ),
      page(
        'Same map, different order',
        `[[Depth-first search]] follows one path until it can't go any further. On an open map, that looks rather silly: it wanders across the whole area, although the goal is quite close.

Neither search is better. One finds what's *near*, and the other quickly gets *far* and needs less memory. In a narrow maze, the difference almost disappears. Try that as well.`,
        sim(
          'maze',
          { way: 'dfs', map: 0 },
          'This search finds a way with 120 steps. Choose another one that gets there in 18.',
          'found=1 cost<=18',
        ),
      ),
    ],
    [
      page(
        'Short enough to memorize',
        `With recursion, the code is tiny. The thread that leads back is the call stack, and you get it for free.

The marked line comes *before* the loop. If you mark the node after its neighbors, two nodes that know each other will call each other forever.`,
        code(
          'def visit(node):\n    seen.add(node)\n    for n in graph[node]:\n        if n not in seen:\n            visit(n)',
          [1],
          'Mark it first',
        ),
      ),
      page(
        'How deep can you go?',
        `Each call waits for the one it started. Python allows about a thousand of them on top of each other.

If the graph could be one long chain, use your own [[stack]] and a loop. Mentioning this earns you a nod in any interview.`,
        dial(
          'Nodes in a chain',
          '100|900|*5000|100000',
          (n) =>
            'A chain of {} nodes: the recursive version **' + (n < 950 ? 'works' : 'crashes') + '**.',
        ),
      ),
    ],
    [
      page(
        'What it’s good for',
        `Going deep first has its own strengths.

A rule of thumb: *shortest* suggests breadth first. *Is there any* and *all of them* suggest depth first.`,
        tiles(
          'Is there a way at all?=Follow any path to the end. You don’t need the shortest one.|Is there a loop?=If you meet a node that’s still on your current path, there is.|In which order?=A task is finished once everything behind it is finished. That gives you an order.',
        ),
      ),
    ],
    [
      '',
      'Follow the first unvisited neighbor right away, before you look at the others. Go back only when there’s nowhere left to go.',
    ],
    [
      'A depth-first search finishes everything behind the first door before it opens the second.',
      'If a deeper path reaches a node first, it won’t be visited again from the top.',
    ],
    'You begin right here.|The first neighbor of A.|You go on before you turn back.|Only now is it the second neighbor’s turn.|It’s behind C.',
  ),
  lesson(
    [
      page(
        'Circles at a party',
        `At a party, people stand in circles. If you know someone in a circle, you can be introduced to everyone in it. But between two circles, nobody knows anybody.

In a [[graph]], such a circle is called a [[connected component]]. Counting them is one of the most common graph problems, usually in disguise: islands, networks, friend groups.`,
        net('Ana Ben Cal Dan Eve Fay', '01 12 34'),
      ),
      page(
        'Start, mark, look for leftovers',
        `You don’t need a new algorithm. Take any search you like, and wrap a loop around it.

Three starts, three groups. Each node was marked exactly once.`,
        story(
          'Start with Ana=Ana leads to Ben and Cal. Group 1.|Then Dan=The next one without a mark. Dan leads to Eve. Group 2.|Then Fay=The last one without a mark. Nobody else is connected. Group 3.',
          (i) => net('Ana Ben Cal Dan Eve Fay', '01 12 34', [[0, 1, 2], [3, 4], [5]][i]),
        ),
      ),
    ],
    [
      page(
        'The ones nobody mentions',
        `Often, you’re given a number of people and a list of friendships. Fay has no friends here, so that name isn’t in the list. If you only go through the friendships, you’ll never notice.

So loop over the *people*, not over the list. It’s one line, and it’s the most common mistake in this problem.`,
        code(
          'groups = 0\nfor person in range(n):\n    if person not in seen:\n        groups += 1\n        visit(person)',
          [1],
          'Everyone, even without friends',
        ),
      ),
      page(
        'What does it cost?',
        `There’s a loop, and inside it, there’s a whole search. Time for the usual question.

For graphs, the cost has two parts, since a graph can have few nodes and many connections, or the other way around. Always name both.`,
        python(
          `people = 100
friendships = 150  # try 4950

# Each person is visited once.
# Each friendship is seen from both of its ends.
looks = people + 2 * friendships
print("looks:", looks)
print("not", people * friendships)`,
          'Everybody knows everybody: set `friendships` to `4950`.',
          'friendships = 150 ~> friendships = 4950',
          'looks: 10000',
        ),
      ),
    ],
    [],
    [
      '',
      'Ignore the directions of the arrows. Start at A, mark everything connected to it, and then begin again at the first unmarked letter.',
    ],
    [
      'One search marks one whole group, so the number of starts is the number of groups.',
      'Each group is found from its first unmarked member, even if that’s a node without any connections.',
    ],
  ),
  lesson(
    [
      page(
        'A map made of squares',
        `Here’s a small map. A 1 is land, and a 0 is water. How many islands do you see?

A grid is a [[graph]] in disguise. Every square is a node, and its neighbors are the squares above, below, left and right. Nobody has to draw the connections, since you can work them out from the position.`,
        squares(4, '1 1 0 1 0 1 0 1 0 0 0 1', [0, 1, 5]),
      ),
      page(
        'Flood it',
        `Go through the squares in reading order. When you find land that hasn’t been marked, start a flood.

Two floods, two islands. It’s the same loop with a search inside that counts groups of friends.`,
        walk(
          'First land=Upper left. Island number 1.|Flood=Its neighbors, and their neighbors: three squares.|Read on=The next unmarked land is in the upper right. Island number 2.|Flood=Three squares down the edge. After that, nothing is left.',
          (i) => squares(4, '1 1 0 1 0 1 0 1 0 0 0 1', [[0], [0, 1, 5], [3], [3, 7, 11]][i]),
        ),
      ),
    ],
    [
      page(
        'Corners count, or do they?',
        `Some tasks say that squares touching at a corner belong together. This program stores the land as pairs of row and column. It takes one square, floods everything around it and counts one island.

In code, the difference is a list with four directions or eight. In the task, it's one easily missed word. So ask before you write the list.`,
        sim(
          'code',
          {
            code: `land = {(0, 0), (0, 1), (1, 2), (2, 3), (3, 2)}
steps = [(0, 1), (1, 0), (0, -1), (-1, 0)]
islands = 0
while land:
    islands += 1
    todo = [land.pop()]
    while todo:
        r, c = todo.pop()
        for a, b in steps:
            if (r + a, c + b) in land:
                land.remove((r + a, c + b))
                todo.append((r + a, c + b))
print("islands:", islands)`,
          },
          'Add the four diagonal steps, so that everything becomes one island.',
          'edited=1 ended=1 answer=1',
        ),
      ),
      page(
        'Don’t fall off the map',
        `Every square has four neighbors, except at the edge. Instead of handling corners and edges separately, check whether the new position is still on the map.

In Python, a missing check is especially nasty. Row −1 isn’t an error, it’s the *last* row. Your island suddenly continues on the other side of the world.`,
        code(
          'steps = (0,1), (1,0), (0,-1), (-1,0)\nfor dr, dc in steps:\n    r, c = row + dr, col + dc\n    if 0 <= r < rows and 0 <= c < cols:\n        if grid[r][c] == 1:\n            grid[r][c] = 0\n            visit(r, c)',
          [3],
          'Still on the map?',
        ),
      ),
    ],
    [
      page(
        'May you change the map?',
        `Turning visited land into water saves you a separate list of visited squares.

It’s a small question, and it shows that you think about the person who calls your function.`,
        python(
          `make_copy = False  # try True
row = ["x", "x", "."]

def count_land(cells):
    if make_copy:
        cells = list(cells)
    count = 0
    for i, cell in enumerate(cells):
        if cell == "x":
            cells[i] = "."  # flooded, so it isn't counted twice
            count += 1
    return count

print("land:", count_land(row))
print("caller still has:", row)`,
          'Work on a copy: set `make_copy` to `True`.',
          'make_copy = False ~> make_copy = True',
          "caller still has: ['x', 'x', '.']",
        ),
      ),
    ],
    [
      'Two pieces of land belong together only if they share a *side*. Two squares that meet at a corner don’t count.',
      'Start in the upper left corner and move only up, down, left and right. Mark every square you can walk to.',
    ],
    [
      'The rule for what counts as a neighbor decides how many islands there are.',
      'A flood from one square finds exactly the land you can reach without crossing water.',
    ],
  ),
  lesson(
    [
      page(
        'You can’t frost it before you bake it',
        `A cake needs dough and cream, and both need ingredients from the store. You can make the dough first or the cream first. But the cake comes last, and shopping comes first.

An order that respects all of that is a [[topological order]]. University courses, software updates and the cells of a spreadsheet all need one.`,
        map('Shop:1.2:5|Dough:5:2|Cream:5:8|Cake:8.8:5', 'Shop>Dough|Shop>Cream|Dough>Cake|Cream>Cake'),
      ),
      page(
        'How many am I waiting for?',
        `Write down for each task how many others it’s waiting for. Whoever is at zero can go.

Finishing a task lowers the number for everyone behind it. When a number drops to zero, that task joins the line.`,
        story(
          'Start=Only shopping is at zero.|Shopping done=Dough and cream drop to zero.|Dough done=The cake still waits for the cream.|Cream done=Now the cake can go.',
          (i) =>
            note(
              'Waiting for',
              [
                'Shop: 0|Dough: 1|Cream: 1|Cake: 2',
                'Dough: 0|Cream: 0|Cake: 2',
                'Cream: 0|Cake: 1',
                'Cake: 0',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It looks familiar',
        `A [[queue]], a loop, neighbors: that’s [[breadth-first search]] with a different condition. A node doesn’t join when it’s *new*. It joins when its last dependency is gone.

Many graph algorithms are variations on that one program. Learn it well, and the others are small edits.`,
        code(
          'line = deque(tasks_with_no_needs)\nwhile line:\n    done.append(line.popleft())\n    for t in after[done[-1]]:\n        need[t] -= 1\n        if need[t] == 0: line.append(t)',
          [5],
          'The last obstacle is gone',
        ),
      ),
      page(
        'When nothing is ready',
        `The line is empty, but two tasks haven’t been done.

So this method comes with a free test for circles. Compare the number of finished tasks with the number of all tasks.`,
        python(
          `rules = [("A", "B"), ("B", "C"), ("C", "B")]  # B and C wait
tasks, done = ["A", "B", "C"], []

while True:
    ready = [t for t in tasks if t not in done
             and all(a in done for a, b in rules if b == t)]
    if not ready:
        break  # everybody left is waiting for someone
    done.append(ready[0])
print("done:", len(done), "of", len(tasks), done)`,
          'Drop the last rule: remove `("C", "B")`.',
          '("B", "C"), ("C", "B")] ~> ("B", "C")]',
          'done: 3 of 3',
        ),
      ),
    ],
    [
      page(
        'More than one right answer',
        `Shop, dough, cream, cake. Or shop, cream, dough, cake. Both are fine. If a task asks for *an* order, any valid one will do.

If it asks for the *alphabetically first* one, use a [[heap]] in place of the queue. Then the smallest of the available tasks always goes next.`,
        chips('Shop|Dough or cream|the other one|Cake'),
      ),
    ],
    [
      '',
      'A new arrow closes a circle if you can already get from its end back to its start. Check that for each one.',
    ],
    [
      'A task becomes free once everything it was waiting for is finished.',
      'A dependency in the opposite direction of an existing path leaves both tasks waiting for each other.',
    ],
    'They depend on nothing.|It doesn’t need anything either.|The socks have to come first.|The shirt has to come first.',
  ),
  lesson(
    [
      page(
        'Who speaks for you?',
        `People join clubs, and now and then, two clubs merge. You want to know at any time whether two people are in the same club.

Let every club have one speaker. Everybody knows someone who’s closer to the speaker. To compare two people, ask each of them for their speaker. Same speaker, same club. That’s the idea of [[union-find]].`,
        branch('Ana{Ben;Cleo{Dan}}'),
      ),
      page(
        'Merging clubs',
        `To merge two clubs, only the *speakers* have to talk. One of them starts to follow the other. The members don’t even need to know.

At the end, Dan points to Cleo, and Cleo points to Ana. Two steps, and Dan knows his speaker.`,
        story(
          'At first=Everybody speaks for themselves. Four clubs.|Ben joins Ana=Three clubs.|Dan joins Cleo=Two clubs.|Cleo follows Ana=One club, although only a single arrow has changed.',
          (i) =>
            note(
              'Follows',
              [
                'Ana: Ana|Ben: Ben|Cleo: Cleo|Dan: Dan',
                'Ana: Ana|Ben: Ana|Cleo: Cleo|Dan: Dan',
                'Ana: Ana|Ben: Ana|Cleo: Cleo|Dan: Cleo',
                'Ana: Ana|Ben: Ana|Cleo: Ana|Dan: Cleo',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Shortcuts for next time',
        `If clubs keep merging, the way to the speaker can get long. So whenever somebody asks, let everybody on the way remember the result.

It’s like asking for directions once and then knowing the way. After that, nearly every question takes one step.`,
        compare(
          'Before=Dan asks Cleo, Cleo asks Ben, Ben asks Ana.',
          'After=All of them now know Ana directly.',
          branch('Ana{Ben{Cleo{Dan}}}'),
          branch('Ana{Ben;Cleo;Dan}'),
        ),
      ),
      page(
        'Two small functions',
        `\`find\` walks to the speaker and shortens the way. \`union\` finds both speakers and links them.

There’s a second trick: let the smaller club follow the larger one. With both tricks, each operation takes practically constant time, even with millions of members.`,
        code(
          'def find(x):\n    while boss[x] != x:\n        boss[x] = boss[boss[x]]\n        x = boss[x]\n    return x\n\ndef union(a, b):\n    boss[find(a)] = find(b)',
          [2, 7],
          'Shorten the way, link the speakers',
        ),
      ),
    ],
    [
      page(
        'Joining is easy, splitting isn’t',
        `It’s a wonderful structure with one clear limit.

If groups only ever grow, use it. If they also fall apart, you need to search the graph again.`,
        python(
          `joins = [("Ana", "Ben"), ("Ana", "Cy")]  # try ("Ben", "Cy")
print("remembered: one club, speaker Ana")  # in both cases

# What if Ben leaves? You need the old joins to find out.
left = [pair for pair in joins if "Ben" not in pair]
print("without Ben:", 2 - len(left), "clubs")`,
          'Try another history: join Ana and Cy through Ben, `("Ben", "Cy")`.',
          'joins = [("Ana", "Ben"), ("Ana", "Cy")] ~> joins = [("Ana", "Ben"), ("Ben", "Cy")]',
          'without Ben: 2 clubs',
        ),
      ),
    ],
    [
      'Joining two people from the *same* group changes nothing. Look at the numbers: who already has the same representative?',
      'Find the representative of both ends of each connection. If they differ, two groups become one.',
    ],
    [
      'A new connection matters only if it joins two different groups.',
      'Two items are in the same group exactly when they have the same representative.',
    ],
  ),
  lesson(
    [
      page(
        'The detour that isn’t one',
        `The direct road from home to the lake is 7 miles long and winds around a hill. Through the park, it’s 2 miles and then 2 more. More stops, but a shorter way.

[[Breadth-first search]] would choose the direct road, because it counts roads and not miles. We need something that counts miles.`,
        branch('Home{2~Park{2~Lake};7~Lake}'),
      ),
      page(
        'Always continue from the closest',
        `[[Dijkstra’s algorithm]] keeps a list of the best distances so far. Then it always finishes the closest open place. From the lake, there’s also a farm 3 miles on, and from the park, it’s 8.

Did you notice how the lake went from 7 to 4? A distance may improve until the place is finished. After that, never again.`,
        story(
          'Home=0 miles. Park: 2. Lake: 7.|Park is closest=Finished at 2. The lake via the park: 4. Farm: 10.|Lake is closest=Finished at 4. The farm via the lake: 7.|Farm=Finished at 7. That’s everything.',
          (i) =>
            note(
              'Best so far, in miles',
              [
                'Park: 2|Lake: 7|Farm: ?',
                'Park: 2, final|Lake: 4|Farm: 10',
                'Park: 2, final|Lake: 4, final|Farm: 7',
                'Park: 2, final|Lake: 4, final|Farm: 7, final',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A heap for the closest place',
        `*Who’s the closest right now?* You know which structure answers that. A [[heap]] holds pairs of distance and place.

When a distance improves, just add another pair. The old one stays in the heap and will come out later. The marked line throws it away then.`,
        code(
          'while heap:\n    d, node = heappop(heap)\n    if d > dist[node]: continue\n    for n, miles in roads[node]:\n        if d + miles < dist.get(n, inf):\n            dist[n] = d + miles\n            heappush(heap, (dist[n], n))',
          [2],
          'An outdated entry? Skip it.',
        ),
      ),
      page(
        'The assumption underneath',
        `Breadth-first search counts squares. It walks straight through the mud, although each muddy square costs as much as five normal ones. That's a short way and an expensive one.

[[Dijkstra's algorithm|Dijkstra’s algorithm]] always continues from the place that's cheapest to reach, so it goes around. It relies on one thing: roads only add to the cost. With a negative road, a place that was already finished could suddenly become cheaper.`,
        sim(
          'maze',
          { way: 'bfs', map: 1 },
          'This way costs 22. Find a search that gets there for less.',
          'found=1 cost<=18',
        ),
      ),
    ],
    [
      page(
        'Which search do you take?',
        `By now, you have several ways to look through a [[graph]]. The choice depends on what a connection costs.

If you’re not sure, say your thoughts aloud: *all steps cost the same, so breadth-first search is enough.* Using the simpler tool on purpose is better than using the bigger one out of habit.`,
        table(
          'Connections,Method/All the same,Breadth first/Different but not negative,Dijkstra/Some negative,Bellman-Ford',
        ),
      ),
    ],
    [
      '',
      'Add up the lengths along each possible route and compare the totals. The number of stops doesn’t matter.',
    ],
    [
      'A route with more stops can be shorter, so a first distance is only provisional.',
      'The best route has the smallest total, even if it takes more roads than the others.',
    ],
  ),
  lesson(
    [
      page(
        'Signs for a fire drill',
        `A building needs a sign in every room: *two rooms to the nearest exit*. There are several exits.

You could start in each room and look for an exit. In a building with a thousand rooms, that’s a thousand searches, and most of them walk through the same corridors.`,
        squares(4, 'E 1 2 1 1 2 1 E', [0, 7]),
      ),
      page(
        'Turn the question around',
        `Don’t ask how the people get out. Ask how the exits spread in.

The way from a room to the exit is as long as the way back. That’s all it takes to swap the two sides.`,
        compare(
          'From every room=A thousand searches. Each one stops at the first exit it finds.',
          'From the exits=One search. All the exits are in the queue from the beginning, with distance 0.',
        ),
      ),
    ],
    [
      page(
        'Two waves meet',
        `A corridor with exits at both ends of a stretch. Both send out a wave at the same time.

Where the waves meet, the nearest exit changes. You didn’t compute that border. It appeared by itself.`,
        story(
          'Round 0=The exits are at 0.|Round 1=Their neighbors get a 1.|Round 2=The next ones get a 2.|Round 3=The two waves meet at the 3.',
          (i) =>
            strip(
              ['0|-|-|-|-|-|0', '0|1|-|-|-|1|0', '0|1|2|-|2|1|0', '0|1|2|3|2|1|0'][i],
              [[0, 6], [1, 5], [2, 4], [3]][i],
            ),
        ),
      ),
      page(
        'What you’ve saved',
        `Let’s compare the number of squares you look at, in the worst case.

In the code, only one line changes: put *all* the starts in the queue, not just one.`,
        dial(
          'Squares',
          '100|*1000|10000',
          (n) =>
            'With {} squares, separate searches look at up to ' +
            (n * n).toLocaleString('en-US') +
            ' squares. One shared search looks at **' +
            n.toLocaleString('en-US') +
            '**.',
        ),
      ),
    ],
    [
      page(
        'The same trick in other clothes',
        `Whenever there are many sources and you want the nearest one, think of starting from all of them at once.

Turning a question around is one of the most valuable habits you can take from this unit.`,
        tiles(
          'Hospitals=How far is each town from the closest one?|Rotting fruit=Several bad oranges infect their neighbors. How many days until the whole crate is bad?|Coastlines=Which square of land is the farthest from the water?',
        ),
      ),
    ],
    [
      'Searching from every square would repeat the same work. What if the exits send out the search, both at the same moment?',
      'Two waves start in opposite corners. Mark the squares that both of them reach only in the second round.',
    ],
    [
      'If all exits start together, the first wave to arrive at a square comes from its nearest exit.',
      'Each square gets its distance once, from whichever exit reaches it first.',
    ],
  ),
]
