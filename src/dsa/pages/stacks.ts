import { python } from '../../run/model.ts'
import { chain, net, row, tall } from './boards.ts'
import {
  code,
  compare,
  dial,
  formula,
  labels,
  lengths,
  lesson,
  loop,
  note,
  page,
  ruler,
  sim,
  stack,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const stacks = [
  lesson(
    [
      page(
        'Boxes in boxes',
        `You’re packing a small box into a medium one and that into a large one. To close them, you begin with the smallest. If you close the large one first, something is still open inside.

Brackets are boxes. The one you opened last must be closed first. For that kind of order, there’s a simple structure: the [[stack]].`,
        stack('Small box|Medium box|Large box'),
      ),
      page(
        'Open, push. Close, pop.',
        `Go through the text from left to right. An opening bracket goes on the pile. A closing one has to fit the bracket on top.

When the text ends, the pile must be empty. Then everything found its partner.`,
        story(
          'Read {=It opens. Put it on the pile.|Read [=It opens. Put it on top.|Read ]=It fits the [ on top. Take that off.|Read }=It fits the { on top. The pile is empty.',
          (i) => stack(['{', '[|{', '{', 'empty'][i], 0),
        ),
      ),
    ],
    [
      page(
        'A dictionary of partners',
        `The code needs to know who belongs to whom. A small [[dictionary]] does that, and it saves you a long chain of conditions.

Look at the two marked lines. The first makes sure that there *is* something on the pile, and the second that it’s the right kind.`,
        code(
          'pairs = {")": "(", "]": "[", "}": "{"}\nfor c in text:\n    if c not in pairs:\n        pile.append(c)\n    elif not pile: return False\n    elif pile.pop() != pairs[c]:\n        return False\nreturn not pile',
          [4, 5],
          'Empty pile or wrong partner',
        ),
      ),
      page(
        'Three ways to be wrong',
        `Every broken text falls into one of three groups. A bracket has the wrong shape, as in \`(]\`. Something closes that was never opened, as in \`)(\`. Or the text ends, and something is still open.

The third one is forgotten most often. The loop ends happily, and nobody looks at what's still lying on the pile. In this program, −1 stands for the first two mistakes, and any other number tells you how many brackets are left.`,
        sim(
          'code',
          {
            code: `text = "{[]}"
partner = {")": "(", "]": "[", "}": "{"}
pile = []
fits = True
for c in text:
    if c not in partner:
        pile.append(c)
    elif not pile or pile.pop() != partner[c]:
        fits = False
        break
print("left over:", len(pile) if fits else -1)`,
          },
          'Find a text for which the loop never complains, but something is left over.',
          'edited=1 ended=1 answer>=1',
        ),
      ),
    ],
    [],
    [
      '',
      'Which bracket gets closed first? It’s always the one that was opened last and is still waiting.',
    ],
    [
      'Brackets need the right partner in the right order, and counting them checks neither.',
      'They’re popped in reverse order of opening, so the innermost ones go first.',
    ],
    'The square pair closes inside the round one.|Two complete pairs, one after the other.|The round one closes while the square one is open.|One of them never closes.|It closes before anything was opened.',
  ),
  lesson(
    [
      page(
        'The last plate first',
        `A pile of plates in a cafeteria: the clean ones are put on top, and guests take from the top. The plate at the bottom may have been there for years.

*Last in, first out* sounds unfair, and for some jobs it’s exactly right. Undo is one of them. You want to take back what you did *just now*, not what you did this morning.`,
        stack('Just put down|Before that|The oldest'),
      ),
      page(
        'Typing a word',
        `Every letter goes on the pile. Backspace takes the top one away.

At every moment, the pile holds exactly what you see on the screen. That’s the sentence to remember, because it makes the rest obvious.`,
        story('c, a, r=The screen shows car.|Backspace=The r is gone: ca.|t=Now it says cat.', (i) =>
          strip(['c|a|r', 'c|a|-', 'c|a|t'][i], [2]),
        ),
      ),
    ],
    [
      page(
        'Without a pile',
        `Do two people end up with the same text? You can type both out and compare. That costs memory for both.

Here’s a trick: read *backward*. A backspace tells you to skip the next letter you meet. So you only need a counter, and you compare the letters that survive, one by one.`,
        row('c a r # t', [4, 1, 0], true),
      ),
    ],
    [
      page(
        'Nothing left to delete',
        `You press backspace on an empty page. What happens? Nothing, of course. In code, somebody has to say so.

Reading from an empty pile is the most common crash with stacks. Before every pop, ask whether there’s anything to pop.`,
        python(
          `careful = False  # try True
pile = ["a"]

for press in range(2):
    if careful and not pile:
        print("nothing to undo")
        break
    try:
        print("removed", pile.pop())
    except IndexError as problem:
        # The second pop finds an empty list.
        print("crash:", problem)`,
          'Check first: set `careful` to `True`.',
          'careful = False ~> careful = True',
          'nothing to undo',
        ),
      ),
    ],
    [
      '',
      'Go through it key by key and keep only what’s on the screen. A backspace on an empty screen does nothing.',
    ],
    [
      'The last letter you typed is the first one to disappear, and that’s how a stack behaves.',
      'A letter survives if no backspace reaches it, and an early backspace may find nothing to delete.',
    ],
  ),
  lesson(
    [
      page(
        'Who’s blocking your view?',
        `You’re standing in line, looking forward. Who’s the first person taller than you? Everybody in the line has the same question.

Asking each person to look along the whole line takes long. Turn it around instead. When a tall person arrives, let *them* answer for everybody who’s been waiting for someone like them.`,
        tall('6 4 3 5 7', [3]),
      ),
      page(
        'Waiting on a pile',
        `The numbers are 6, 4, 3, 5, 7. Each one waits until a larger number comes along.

Look at the pile: it’s always sorted, with the smallest on top. That’s why it’s called a [[monotonic stack]]. A newcomer only has to look at the top.`,
        story(
          '6 arrives=Nobody’s there. It waits.|4 arrives=Smaller than 6. It waits as well.|3 arrives=It waits, too.|5 arrives=It answers 3 and 4. For 6, it’s too small.|7 arrives=It answers 5 and 6. Only 7 is waiting now.',
          (i) => strip(['6', '6|4', '6|4|3', '6|5', '7'][i], [[0], [1], [2], [1], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'Remember where, not just what',
        `The task often asks how *many days* you have to wait. Then the value alone isn’t enough. Put the position on the pile. It leads you to the value, and the difference between two positions is the waiting time.

When in doubt, store the position. You can always get the value from it, and never the other way around.`,
        code(
          'for i, t in enumerate(temps):\n    while pile and temps[pile[-1]] < t:\n        j = pile.pop()\n        wait[j] = i - j\n    pile.append(i)',
          [2, 3],
          'Days between j and i',
        ),
      ),
      page(
        'A very hot day',
        `On some days, the inner loop has a lot to do. One warm day can take everybody else off the pile. Does that make the method slow? Count the moves, on and off the pile.

Each day is put on once and taken off at most once. So n days never need more than 2n moves, however they're spread out. Dividing a rare large cost among many cheap steps is called an [[amortized]] cost.`,
        sim(
          'code',
          {
            code: `temps = [6, 4, 3, 5, 7]
pile = []
moves = 0
for t in temps:
    while pile and pile[-1] < t:
        pile.pop()
        moves += 1
    pile.append(t)
    moves += 1
print(len(temps), "days, moves:", moves)`,
          },
          'With 8 days, the most you can get is 15 moves. Find a list that needs all of them.',
          'edited=1 ended=1 answer=15',
        ),
      ),
    ],
    [
      page(
        'The same pile, other questions',
        `Once you know this pattern, you’ll recognize it in disguise.

The question is always: *who’s the first one to the left or right that beats me?*`,
        tiles(
          'Stock prices=For how many days has the price been lower than today?|A skyline=How far can a rectangle stretch before it meets a lower roof?|Traffic=Which car will I catch up with first?',
        ),
      ),
    ],
    [
      '',
      'The newest one waiting is on top. How far down can the 8 go before it meets somebody it can’t beat?',
    ],
    [
      'A warm day answers every colder day that’s still waiting, starting with the most recent one.',
      'The pile is sorted, so you can stop at the first item that isn’t smaller.',
    ],
    'It has to wait for Saturday.|Thursday was colder, so Friday is the first warmer day.|Thursday already answered it.|The very next day is warmer.|It answers others and waits itself.|It arrives after Friday.',
  ),
  lesson(
    [
      page(
        'A pile isn’t a line',
        `At the bakery, the first person to arrive is the first one served. That’s a [[queue]]. If the bakery worked like a [[stack]], the latest customer would always go first, and the poor soul who came at seven would still be there at noon.

Here’s a classic interview puzzle: you only have piles. Can you make a line?`,
        versus(
          'Stack: Last in, first out; Undo, brackets',
          'Queue: First in, first out; Waiting, fair order',
        ),
      ),
      page(
        'Turn it over',
        `A pile of mail has Monday at the bottom and Wednesday on top. Pick up one letter after the other and make a new pile.

Two reversals cancel out. Last in, first out, done twice, is first in, first out.`,
        compare(
          'As it arrived=Wednesday is on top. Monday has to wait.',
          'Turned over=Now Monday is on top, and that’s who should go first.',
          stack('Wed|Tue|Mon', 0),
          stack('Mon|Tue|Wed', 0),
        ),
      ),
    ],
    [
      page(
        'When may you turn it?',
        `New arrivals go on the input pile. You serve from the output pile. You only turn the input over when the output is *empty*.

If you turned it earlier, the newcomers would land on top of people who’ve been waiting longer.`,
        story(
          '1, 2 come=Both are on the input pile.|Serve=The output is empty, so turn it over. 1 leaves.|3 comes=It goes on the input pile. Don’t touch the output.|Serve=2 leaves. It was already on the output pile.|Serve=Empty again, so turn it over. 3 leaves.',
          (i) =>
            note(
              'Two piles, top first',
              [
                'Input: 2, 1|Output: empty',
                'Input: empty|Output: 2',
                'Input: 3|Output: 2',
                'Input: 3|Output: empty',
                'Input: empty|Output: empty',
              ][i],
            ),
        ),
      ),
      page(
        'An expensive moment',
        `Usually, serving takes one step. Now and then, it turns over a whole pile.

Nobody gets moved twice. So the price per customer is small and fixed, although single customers notice a pause.`,
        python(
          `people = 8  # try 1000
inbox, outbox, moves = list(range(people)), [], people

slowest = 0
while inbox or outbox:
    before = moves
    if not outbox:
        while inbox:
            outbox.append(inbox.pop())
            moves += 1
    outbox.pop()
    moves += 1
    slowest = max(slowest, moves - before)
# One customer waits long, but the total stays small.
print("slowest customer:", slowest, "moves")
print("moves for each person:", moves // people)`,
          'Serve more people: set `people` to `1000`.',
          'people = 8 ~> people = 1000',
          'slowest customer: 1001 moves',
        ),
      ),
    ],
    [],
    [
      'You have two piles and want the behavior of a line. Picture turning a whole pile upside down onto the other one. What’s on top now?',
      'B is still waiting on the output pile. The two newcomers are on the input pile and have to wait until the other one is empty.',
    ],
    [
      'Turning a pile over reverses it, so the oldest item ends up on top.',
      'Whoever is already on the output pile arrived earlier and goes first.',
    ],
  ),
  lesson(
    [
      page(
        'The tallest person in view',
        `A camera at a gate shows the last three people who came through. Who’s the tallest of them?

Suppose somebody short walks in, and right after them comes somebody tall. As long as the short person is in view, the tall one is, too. So the short one will never be the tallest again. You can forget them right away.`,
        tall('3 6 4 2 5', [1]),
      ),
      page(
        'A line of candidates',
        `Keep only those who still have a chance. The front of the line is the current maximum. The window covers three numbers.

People leave at the *front* when they’re too old and at the *back* when somebody larger arrives. A line that’s open at both ends is called a [[deque]].`,
        walk(
          '3 arrives=Candidates: 3.|6 arrives=The 3 has no chance anymore. Candidates: 6.|4 arrives=It may still get its turn, once 6 is gone.|2 arrives=Same here. The maximum is still 6.|5 arrives=The 6 is out of view, and 5 beats 4 and 2.',
          (i) => strip(['3', '6', '6|4', '6|4|2', '5'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'Two reasons to leave',
        `You might ask why nobody ever has to be searched for. It’s because the line is sorted: the oldest and largest in front, the newest and smallest at the back.

Each side has its own reason for sending people away. Check the front first, then the back, and then let the newcomer in.`,
        versus(
          'At the front: Too old; Outside the window',
          'At the back: Too small; Someone newer is larger',
        ),
      ),
      page(
        'What it saves',
        `Without the line, you’d search each window for its largest number. Let’s say it’s a thousand numbers wide.

It’s the bookkeeping from the last lessons again. Everyone comes in once and leaves once, so it can’t be more than two moves per number.`,
        lengths(
          'Search it all:1000|Keep candidates:2',
          'steps',
          'Two steps on average, for a window of any width.',
        ),
      ),
    ],
    [],
    [
      'The camera sees only the last few numbers, and you want the largest one. Could the 3 ever be the largest again, now that a 4 has arrived after it?',
      'For each window of three, find where its largest value stands. An old champion stays until it leaves the window.',
    ],
    [
      'A newcomer that’s larger outlives the older ones, so they’ll never be the maximum again.',
      'The maximum changes only when a larger value arrives or the old one leaves the window.',
    ],
  ),
  lesson(
    [
      page(
        'A treasure hunt',
        `The first clue tells you where the second one is. The second leads to the third. Nobody has a map of all of them.

A [[linked list]] works like that. Each [[node]] holds a value and knows where the next one is, nothing more. Lose one clue, and everything behind it is gone, even though it’s still lying in its hiding place.`,
        chain('1 2 3 4'),
      ),
      page(
        'What a node knows',
        `It has three parts. There isn’t much to see, and that’s the charm of it.

Inserting something in the middle is cheap: change two arrows. Finding the hundredth item is expensive: follow a hundred of them.`,
        labels(
          'row',
          'Value=The thing you actually want to store.|Next=The way to the following node. It’s the only connection there is.|None=The last node points at nothing. That’s how you know it’s over.',
        ),
      ),
    ],
    [
      page(
        'Four lines, in this order',
        `Turning the list around means turning every arrow around. The code is short, and its order isn’t negotiable.

First remember where the rest of the list is. Then turn the arrow. Then move both fingers one step. At the end, \`prev\` stands on the last node, and that’s the new beginning.`,
        code(
          'prev = None\nwhile cur:\n    rest = cur.next\n    cur.next = prev\n    prev = cur\n    cur = rest\nreturn prev',
          [2],
          'Save the way forward first',
        ),
      ),
      page(
        'Two lists at any time',
        `Each box below is a node, and the colored tags are its arrows. Stop anywhere in the middle, and you won't find a broken list. You'll find two healthy ones: the part that's done and the part that isn't.

In every round, one node moves over from the right to the front of the left. The variable \`rest\` holds the other part while you turn the arrow. Without it, everything behind the first node is lost.`,
        sim(
          'code',
          {
            code: `class Node:
    def __init__(self, value, next):
        self.value = value
        self.next = next

head = Node("A", Node("B", Node("C", None)))
done = None
while head:
    rest = head.next
    head.next = done
    done = head
    head = rest

count = 0
while done:
    count += 1
    done = done.next
print("nodes left:", count)`,
            objects: true,
          },
          'Swap the first two lines of the loop, so that the arrow turns too early. How many nodes survive?',
          'edited=1 ended=1 answer=1',
        ),
      ),
    ],
    [
      page(
        'How much memory?',
        `You could also put all the nodes in an array and link them in reverse. It would work.

Interviewers like this problem because it’s small and unforgiving. Draw three boxes, move your fingers, and you’ll get it right.`,
        python(
          `way = "fingers"  # try "array"
chain = [1, 2, 3, 4, 5]

if way == "array":
    # Everything is written down a second time.
    extra = len(list(reversed(chain)))
else:
    extra = len(["previous", "here", "rest"])
print(len(chain), "nodes, extra places:", extra)`,
          'Turn it with an array: set `way` to `"array"`.',
          'way = "fingers" ~> way = "array"',
          'extra places: 5',
        ),
      ),
    ],
    [
      '',
      'Follow the arrows as they are now. The last one you reach becomes the first one of the new chain.',
    ],
    [
      'Save the way forward before you change the only arrow that leads there.',
      'After the reversal, you walk the same nodes from the old end to the old beginning.',
    ],
    'After the next step, nothing else leads there.|Now the arrow may be turned.|This part is finished, so the first finger moves up.|The saved node is next.',
  ),
  lesson(
    [
      page(
        'Two walkers on a trail',
        `Two friends start a trail together. One walks twice as fast as the other. When the fast one reaches the end, where’s the slow one? In the middle.

Neither of them needed to know how long the trail is. That’s useful for a [[linked list]], since it won’t tell you its length without being counted.`,
        ruler('0:Start|5:Slow|10:Fast', 'miles'),
      ),
      page(
        'At any moment',
        `It isn’t only true at the end. The slow walker is always halfway to the fast one.

In a list, *twice as fast* means two arrows per round. If the second arrow doesn’t exist, the fast one has arrived.`,
        dial(
          'Miles the fast one has walked',
          [2, 20, 10, 2],
          (n) => 'The fast one is at mile {}, and the slow one is at mile **' + n / 2 + '**.',
        ),
      ),
    ],
    [
      page(
        'Four nodes, two middles',
        `With five nodes, the middle is obvious. With four, there are two, and you have to decide.

If the fast one starts together with the slow one, you end up on the second middle. Give the fast one a head start of one node, and you’ll stop at the first. Neither is wrong. Ask which one they want.`,
        chain('A B C D', [1, 2]),
      ),
      page(
        'Why not count first?',
        `There’s a more obvious way: go through once to count, then again to the middle.

In interviews, say the simple version first. Then add that one pass is possible, and show how.`,
        python(
          `way = "count"  # try "two walkers"
nodes = 11

if way == "count":
    # Once to the end, then again to the middle.
    print("node", nodes // 2 + 1, "after", nodes + nodes // 2, "steps")
else:
    print("node", nodes // 2 + 1, "after", nodes // 2, "rounds")`,
          'Use two walkers: set `way` to `"two walkers"`.',
          'way = "count" ~> way = "two walkers"',
          'node 6 after 5 rounds',
        ),
      ),
    ],
    [
      page(
        'A fixed distance works, too',
        `Change the speed to a head start, and you can solve another classic: find the third node from the end.

Let one walker go three nodes ahead. Then both walk at the same speed. When the first one falls off the end, the second one is exactly three nodes behind.`,
        chain('A B C D E F', [3, 4, 5]),
      ),
    ],
    [
      '',
      'Send out two walkers, one twice as fast. When the fast one can’t take two more steps, look where the slow one is.',
    ],
    [
      'When the fast walker has gone the whole way, the slow one has gone half of it.',
      'With an even number of nodes there are two middles, and the stopping rule decides which one you get.',
    ],
  ),
  lesson(
    [
      page(
        'Lapped on the track',
        `Two people run on a track, one twice as fast. Sooner or later, the fast one comes up from behind and passes the slow one. On a straight road, that never happens.

So here’s a test. Send a fast and a slow walker through a [[linked list]]. If they ever meet again, the list has a [[cycle]]. If the fast one falls off the end, it doesn’t.`,
        loop('A|B|C|D'),
      ),
      page(
        'They can’t miss each other',
        `Could the fast one jump over the slow one forever? Watch the gap between them. In each round, the fast one comes one step closer.

From 3 to 2 to 1 to 0. It never skips the zero, and that’s why speeds of 1 and 2 are such a good choice.`,
        dial(
          'Steps the fast one is behind',
          [1, 12, 5],
          (n) =>
            'If the fast one is {} step' +
            (n > 1 ? 's' : '') +
            ' behind, they meet after **' +
            n +
            ' round' +
            (n > 1 ? 's' : '') +
            '**.',
        ),
      ),
    ],
    [
      page(
        'Where does the loop begin?',
        `Now for a bit of arithmetic. Say it’s *a* steps from the start to the entrance, and *b* more to the meeting point. The slow one walked a + b, and the fast one twice that. The extra distance is whole laps.

So a + b is a number of whole laps. Standing at b, you need *a* more steps to complete a lap and be back at the entrance. From the start, it’s also *a* steps.`,
        formula('a:to the entrance|+|b:inside the loop|=|whole laps'),
      ),
      page(
        'Let them walk again',
        `In this list, F points back to C. The walkers have just met at E. Now one of them returns to the start, and both take single steps.

They arrive at the entrance at the same moment. The arithmetic said they would.`,
        walk(
          'They meet=Both are at E.|Back to A=One of them starts over. The other stays at E.|One step=B and F.|Two steps=C and C. That’s the entrance.',
          (i) => net('A B C D E F', '01 12 23 34 45 52', [[4], [0, 4], [1, 5], [2]][i], false, true),
        ),
      ),
    ],
    [
      page(
        'The simple alternative',
        `There’s a way to do this without any arithmetic.

Mention it first. The version with two walkers is the answer to *and now without extra memory*.`,
        python(
          `after = {"A": "B", "B": "C", "C": "D", "D": "E", "E": "C"}

seen, here = set(), "A"
while here not in seen:
    seen.add(here)  # one entry for every node
    here = after[here]
print("entrance:", here)
print("nodes remembered:", len(seen))`,
          'Close the loop somewhere else: let E point to `"B"`.',
          '"E": "C" ~> "E": "B"',
          'entrance: B',
        ),
      ),
    ],
    [
      'Two walkers meet somewhere inside a loop. Ask what the meeting really proves: that there *is* a loop, or that this is where it begins?',
      'Take single steps from A along the arrows. The entrance is the first node that also has an arrow coming back from inside the loop.',
    ],
    [
      'A meeting proves that there’s a loop, but it can happen anywhere on it.',
      'From the start and from the meeting point, it’s equally far to the entrance, up to whole laps.',
    ],
  ),
]
