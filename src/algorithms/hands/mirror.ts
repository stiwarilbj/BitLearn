import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3015: [
    hands(
      'Past the stop sign',
      'In each mirror, there’s a smaller number. The stop sign is at 0. You decide where it starts, and how large the steps are.',
      sim(
        'alMirror',
        {},
        'Keep a stop sign, and keep making n smaller. Still, find a way that *never stops*.',
        'lost=1 sign=1',
      ),
      'From 7 in steps of two, you jump from 1 to −1, and the sign is behind you. “0 or less” catches that as well.',
    ),
    hands(
      'A countdown without an end',
      'Each call prints its number and then calls the next one. Nobody has said when to stop. Run it, and see how that ends.',
      steps(
        `def countdown(n):
    # add a line here: if n == 0: return
    print(n)
    countdown(n - 1)

countdown(5)`,
        'Add the stop sign, in front of everything else.',
        '# add a line here: if n == 0: return ~> if n == 0: return',
        'line 3 ran 5×',
      ),
      'Python gave up after a while, because every open call takes up memory. With the sign, the sixth call goes home right away.',
    ),
  ],
  3016: [
    hands(
      'Before or after?',
      '`tell(4)` calls `tell(3)`, and so on. Each one says its own number, either before the next call or after it.',
      sim('alPile', {}, 'Get them to say *1 2 3 4*, in this order.', 'over=1 right=1'),
      'Whatever stands behind the call has to wait until everybody above is done. That’s why it comes out backward.',
    ),
    hands(
      'Open, open, open, close',
      'A box in a box in a box. This program opens them all, and leaves them like that.',
      steps(
        `def unpack(box):
    print("open box", box)
    if box > 1:
        unpack(box - 1)
    # add a line here: print("close box", box)

unpack(3)`,
        'Close each box again, *after* the smaller one has been dealt with.',
        '# add a line here: print("close box", box) ~> print("close box", box)',
        '/close box 1\\s+close box 2\\s+close box 3/',
      ),
      'You never said “in reverse”. The pile of waiting calls did it for you, because the last one in is the first one out.',
    ),
  ],
  3017: [
    hands(
      'Two numbers to get right',
      'The helper should add up any number of cards. There are only two things to decide: what it does without cards, and how it gets from one size to the next.',
      sim('alTrust', {}, 'Make it correct for *every* number of cards.', 'right=8'),
      'You checked two things, and got eight right answers. It would be right for a million cards, too.',
    ),
    hands(
      'How heavy is the trunk?',
      'In the trunk, there are things with a weight, and bags with more things in them. Right now, every bag counts as 0.',
      steps(
        `trunk = [4, [2, 1], [3, [5, 1]], 6]

def weigh(box):
    total = 0
    for thing in box:
        if isinstance(thing, list):
            total += 0  # change to: weigh(thing)
        else:
            total += thing
    return total

print("the trunk weighs", weigh(trunk))`,
        'If it’s a bag, weigh it the same way.',
        '0  # change to: weigh(thing) ~> weigh(thing)',
        'the trunk weighs 22',
      ),
      'To weigh a bag, you use the very function that you’re writing. All you have to trust is that it works for *smaller* ones.',
    ),
  ],
  3018: [
    hands(
      'Move the tower',
      'One disc at a time, and never a large one on a smaller one.',
      sim(
        'alRods',
        {},
        'Move three discs to the right with *seven* moves. Then try four, if you like.',
        'done=1 moves<=15',
      ),
      'Halfway through, all the small ones are in the middle. So the small tower got moved twice: out of the way, and back on top.',
    ),
    hands(
      'Three lines that solve it',
      'Move the small tower aside, move the large disc, move the small tower on top of it. That’s the whole program.',
      steps(
        `discs = 3  # try: 6
rods = {"left": list(range(discs, 0, -1)), "middle": [], "right": []}
moves = 0

def move(n, start, goal, spare):
    global moves
    if n == 0:
        return
    move(n - 1, start, spare, goal)
    rods[goal].append(rods[start].pop())
    moves += 1
    move(n - 1, spare, goal, start)

move(discs, "left", "right", "middle")
print(rods["right"], "after", moves, "moves")`,
        'Try it with six discs. How many moves does each disc more add?',
        'discs = 3  # try: 6 ~> discs = 6',
        'after 63 moves',
      ),
      'One disc more: twice the moves, plus one. With 64 discs and one move per second, it would take 585 billion years.',
    ),
  ],
  3019: [
    hands(
      'The same question, again and again',
      'To find out how many rabbits there are in a month, `rabbits` asks about the two months before. And so does each of those calls.',
      sim('alTwice', {}, 'Find a month with at least *25* calls.', 'calls>=25'),
      'Tap any box, and you’ll see how often the same thing gets worked out. The tree isn’t large because the problem is hard. It’s large because nobody remembers.',
    ),
    hands(
      'Rabbits and steps',
      'In the table, you see the month, the number of rabbits, and the steps it took to find out.',
      steps(
        `last = 10  # try: 20

def rabbits(month):
    if month <= 2:
        return 1
    return rabbits(month - 1) + rabbits(month - 2)

for month in range(5, last + 1):
    print(month, rabbits(month), steps(rabbits, month))`,
        'Go up to month 20, and compare the last two rows.',
        'last = 10  # try: 20 ~> last = 20',
        '20 6765',
      ),
      'The steps grow exactly as fast as the rabbits. The program builds its answer out of nothing but ones, so it needs one call for each of them.',
    ),
  ],
  3020: [
    hands(
      'A tree becomes a branch',
      'The same rabbits as before. But this time, you can hand the program a notebook.',
      sim('alMemo', {}, 'Get to month *10* or later with fewer than *20* calls.', 'month>=10 calls<=19'),
      'Every question gets worked out once. After that, it’s one look into the notebook.',
    ),
    hands(
      'One line makes it quick',
      'The answers already get written into `known`. It’s just that nobody ever looks in there.',
      steps(
        `known = {}

def rabbits(month):
    # add a line here: if month in known: return known[month]
    if month <= 2:
        return 1
    known[month] = rabbits(month - 1) + rabbits(month - 2)
    return known[month]

print("steps:", steps(rabbits, 20))
print("month 20:", known[20])`,
        'Look into the notebook before you do any work.',
        '# add a line here: if month in known: return known[month] ~> if month in known: return known[month]',
        '/steps: \\d\\d\\d?\\s/',
      ),
      'From tens of thousands of steps to fewer than two hundred. With this line in place, try month 90.',
    ),
  ],
  3021: [
    hands(
      'All six orders',
      'Three cards in your hand. Put them down one by one, and take back only as much as you have to.',
      sim(
        'alOrders',
        {},
        'Find all *six* orders, and put down at most *15* cards on the way.',
        'found=6 put<=15',
      ),
      'The trick is to go back just one step at a time. Always take back the last card, and ask: is there another one that I haven’t tried here?',
    ),
    hands(
      'Let it write them all down',
      'For each card that’s left, put it next and hand the rest to the same function.',
      js(
        `const cards = ['A', 'K', 'Q'] // try: ['A', 'K', 'Q', 'J']
let count = 0

function orders(done, left) {
  if (left.length === 0) {
    count += 1
    console.log(done.join(' '))
  }
  for (const card of left) {
    const rest = left.filter((other) => other !== card)
    orders([...done, card], rest)
  }
}

orders([], cards)
console.log(count + ' orders')`,
        'Add a fourth card. What happens to the number of orders?',
        "['A', 'K', 'Q'] // try: ['A', 'K', 'Q', 'J'] ~> ['A', 'K', 'Q', 'J']",
        '24 orders',
      ),
      'Four times as many, because each of the four can be first. With ten cards, it’s 3.6 million, and with 52, nobody will ever list them.',
    ),
  ],
  3022: [
    hands(
      'Open every box',
      'The green order is how the recursion would do it: a box, and then everything in it. Here, there’s only a pile of notes.',
      sim('alNotes', {}, 'Open everything in *exactly* the order of the recursion.', 'over=1 same=1'),
      'Take the newest note, and write things down the other way around. Then it’s the same pile that the computer keeps for its calls.',
    ),
    hands(
      'A thousand bags deep',
      'Somebody has put a bag in a bag in a bag, a thousand times, with one coin in each. `weigh` calls itself for every bag, and that’s too deep.',
      python(
        `bag = []
for number in range(1000):
    bag = [bag, 1]

def weigh(box):
    return sum(weigh(b) if type(b) == list else b for b in box)

def weigh_with_notes(box):
    notes, total = [box], 0
    while notes:
        thing = notes.pop()
        if type(thing) == list:
            notes.extend(thing)
        else:
            total += thing
    return total

print("coins:", weigh(bag))  # change to: weigh_with_notes`,
        'Use the version with a pile of notes.',
        'weigh(bag))  # change to: weigh_with_notes ~> weigh_with_notes(bag))',
        'coins: 1000',
      ),
      'Both do the same work. But the pile of calls has a limit, and a list of your own can grow as long as there’s memory.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
