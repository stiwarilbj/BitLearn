import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3086: [
    hands(
      'Break the stairs',
      'One or two steps at once. The number over each step says how many ways lead there. Tap a step to break it.',
      sim('alStairs', {}, 'Break steps until there are exactly *9* ways to the top.', 'ways=9'),
      'Everything *below* a broken step stays the same. Everything above it changes. So each number only depends on the ones before it.',
    ),
    hands(
      'Three steps at once',
      'The program starts at the bottom and writes down one number per step. Each one is a sum of earlier numbers.',
      python(
        `TOP = 10
jumps = [1, 2]  # try: [1, 2, 3]
broken = []     # steps that nobody can stand on

ways = [1]
for step in range(1, TOP + 1):
    total = 0
    for jump in jumps:
        if jump <= step:
            total += ways[step - jump]
    if step in broken:
        total = 0
    ways.append(total)

print(ways)
print("ways to the top:", ways[TOP])`,
        'Allow three steps at once.',
        'jumps = [1, 2]  # try: [1, 2, 3] ~> jumps = [1, 2, 3]',
        'ways to the top: 274',
      ),
      'With 1 and 2, you get the Fibonacci numbers. Break a few steps as well: write `broken = [4, 7]`, and nothing else has to change.',
    ),
  ],
  3087: [
    hands(
      'One coin more',
      'Coins of 1, 3 and 4. For each amount, choose the *last* coin. The button shows what the answer would be.',
      sim(
        'alCents',
        {},
        'Write down the fewest coins for every amount, and pay 10 cents with *3*.',
        'coins<=3',
      ),
      'For each amount, you only compared three numbers. And all of them were written down already.',
    ),
    hands(
      'One word makes it right',
      'For each amount, the list “before” holds the answers that are one coin away. Which of them does the program use?',
      python(
        `coins = [12, 10, 5, 1]
pay = 20

best = [0]
last = [0]
for amount in range(1, pay + 1):
    before = [(best[amount - c], c) for c in coins if c <= amount]
    few, coin = before[0]  # try: min(before)
    best.append(few + 1)
    last.append(coin)

print("fewest coins:", best[pay])
while pay > 0:
    print("put down a", last[pay])
    pay = pay - last[pay]`,
        'Don’t take the first one. Take the smallest.',
        'few, coin = before[0]  # try: min(before) ~> few, coin = min(before)',
        'fewest coins: 2',
      ),
      'The first one in the list is the largest coin. So this was the greedy method in disguise, and with one word, it’s right for all coins.',
    ),
  ],
  3088: [
    hands(
      'The cheapest way through',
      'You may only go right or down, and each square costs what’s written on it. Find your way to the bottom right.',
      sim('alStreets', {}, 'Get to the bottom right for only *$22*.', 'done=1 paid<=22'),
      'Always taking the cheaper next step costs $44. The cheap squares are hidden behind an expensive one.',
    ),
    hands(
      'Ask both neighbors',
      'Each square gets the cheapest total. But the program only asks the square above, and never the one on the left.',
      steps(
        `toll = [[0, 2, 7, 5],
        [3, 9, 6, 8],
        [6, 2, 2, 3],
        [3, 1, 1, 5]]

best = [[0] * 4 for _ in range(4)]
for r in range(4):
    for c in range(4):
        above = best[r - 1][c] if r > 0 else 999
        left = best[r][c - 1] if c > 0 else 999
        if r == 0 or c == 0:
            before = min(above, left) % 999
        else:
            before = above  # try: min(above, left)
        best[r][c] = before + toll[r][c]

show_grid(best, "the cheapest total for every square")
print("cheapest way:", best[3][3])`,
        'Take the cheaper one of the two.',
        'before = above  # try: min(above, left) ~> before = min(above, left)',
        'cheapest way: 18',
      ),
      'Sixteen squares, and two questions for each. With 30 × 30 squares, there are more than a quadrillion ways, and still only 900 squares.',
    ),
  ],
  3089: [
    hands(
      'The smallest trunk for twenty dollars',
      'A new row for each thing, and a column for each kilo. Play it slowly first, and watch the two yellow numbers.',
      sim(
        'alTrunk',
        {},
        'Find the smallest trunk that holds *$20*, and fill its table.',
        'over=1 best=20',
      ),
      'The bottom right is the answer. And all the other numbers are answers, too: for smaller trunks, and for fewer things.',
    ),
    hands(
      'The same coat twice',
      'One row is enough, if you write over it. But the program packs some things more than once.',
      python(
        `things = [("lamp", 2, 6), ("books", 3, 7),
          ("drum", 4, 11), ("coat", 5, 13)]
LIMIT = 8

best = [0] * (LIMIT + 1)
for name, kilos, worth in things:
    rooms = list(range(kilos, LIMIT + 1))
    for room in rooms:  # try: reversed(rooms)
        take = best[room - kilos] + worth
        if take > best[room]:
            best[room] = take
    print(name, best)

print("worth:", best[LIMIT])`,
        'Fill the row from the right to the left.',
        'for room in rooms:  # try: reversed(rooms) ~> for room in reversed(rooms):',
        'worth: 20',
      ),
      'From the left, you read numbers that already contain the lamp. From the right, they’re still from the row before. If you own *many* lamps, the first version is right.',
    ),
  ],
  3090: [
    hands(
      'Three changes away',
      'The table compares your word with “lantern”. The yellow way shows which changes it takes.',
      sim('alWords', {}, 'Type a word that’s exactly *three* changes away from “lantern”.', 'changes=3'),
      'Try your own name, or a word that has nothing to do with it. The number in the corner can never be larger than the longer word.',
    ),
    hands(
      'Changing a letter is missing',
      'The program counts how many changes there are between two words. But it only knows how to put letters in and take them out.',
      js(
        `const from = 'magician'
const to = 'musician'

let above = [...Array(to.length + 1).keys()]
for (let i = 1; i <= from.length; i++) {
  const row = [i]
  for (let j = 1; j <= to.length; j++) {
    const same = from[i - 1] === to[j - 1]
    const change = Infinity // try: above[j - 1] + 1
    const takeOut = above[j] + 1
    const putIn = row[j - 1] + 1
    row[j] = same ? above[j - 1] : Math.min(change, takeOut, putIn)
  }
  console.log(row.join(' '))
  above = row
}
console.log(from + ' → ' + to + ': ' + above[to.length] + ' changes')`,
        'Allow changing one letter into another one.',
        'const change = Infinity // try: above[j - 1] + 1 ~> const change = above[j - 1] + 1',
        'musician: 2 changes',
      ),
      'Only two rows are kept at any time. Put in names that people often get wrong, and you have the heart of a spell checker.',
    ),
  ],
  3091: [
    hands(
      'Four piles, and not one more',
      'Deal the cards one after the other. A card may only go on a larger one. If it fits nowhere, begin a new pile.',
      sim('alClimb', {}, 'Deal all ten cards onto only *four* piles.', 'left=0 piles<=4'),
      'Always take the first pile that fits. Two cards of a climb can’t lie on the same pile, so a climb can’t be longer than the number of piles.',
    ),
    hands(
      'Equal is not higher',
      'The program only remembers the top cards. Some numbers come twice, and a climb has to go up *every* time.',
      python(
        `days = [3, 5, 5, 2, 6, 6, 4, 7, 7, 1, 8]

def first_pile(tops, card):
    low, high = 0, len(tops)
    while low < high:
        middle = (low + high) // 2
        if tops[middle] > card:  # try: >=
            high = middle
        else:
            low = middle + 1
    return low

tops = []
for card in days:
    pile = first_pile(tops, card)
    tops[pile:pile + 1] = [card]
    print(card, "goes on pile", pile + 1, tops)

print("longest climb:", len(tops))`,
        'A card may also go on an equal one.',
        'if tops[middle] > card:  # try: >= ~> if tops[middle] >= card:',
        'longest climb: 5',
      ),
      'The top cards are always sorted, so you can cut the search in half each time. That makes it n · log n instead of n².',
    ),
  ],
  3092: [
    hands(
      'What’s in the trunk?',
      'This is the finished table. The best trunk is worth $20. Start there, and find out how it got that number.',
      sim(
        'alTrace',
        {},
        'Go back to the top, and find out which *two* things are in it.',
        'done=1 things=2',
      ),
      'Only four questions, one per thing. Press a wrong button, and the table tells you why it can’t be.',
    ),
    hands(
      'It forgets that the trunk got smaller',
      'The table gets filled correctly. But on the way back, something’s missing, and too much gets packed.',
      python(
        `things = [("lamp", 2, 6), ("books", 3, 7),
          ("drum", 4, 11), ("coat", 5, 13)]
LIMIT = 8

table = [[0] * (LIMIT + 1)]
for name, kilos, worth in things:
    above = table[-1]
    table.append([max(above[room], above[room - kilos] + worth)
                  if room >= kilos else above[room]
                  for room in range(LIMIT + 1)])

room = LIMIT
for i in range(len(things), 0, -1):
    name, kilos, worth = things[i - 1]
    if table[i][room] != table[i - 1][room]:
        print("pack the", name, kilos, "kg")
        room = room  # try: room - kilos

print("kilos still free:", room)`,
        'After you pack something, there’s less room.',
        'room = room  # try: room - kilos ~> room = room - kilos',
        'kilos still free: 0',
      ),
      '4 + 3 + 2 + 5 kilos in a trunk for 8? Check your result with the original question, and you’ll notice such a mistake at once.',
    ),
  ],
  3093: [
    hands(
      'A thousand things, and one second',
      'Three problems, and three ways to solve each. At the red line, a computer needs one second.',
      sim(
        'alWhich',
        {},
        'For a trunk and *1,000* things, find a way that’s always right and quick.',
        'bag=1 right=1 quick=1 n>=1000',
      ),
      'With ten things, all of them are quick. So the size decides, and that’s why it’s the first thing you should ask.',
    ),
    hands(
      'Did you mean …?',
      'Somebody typed the name of a trick, with mistakes. The program should find the title that’s the closest.',
      python(
        `titles = ["The Floating Lamp", "The Last Card", "The Lost Coat",
          "Nine Lanterns", "The Locked Trunk", "Midnight Train"]
typed = "the lokt trunc"

def by_length(a, b): return abs(len(a) - len(b))

def by_changes(a, b):
    above = list(range(len(b) + 1))
    for i, x in enumerate(a):
        row = [i + 1]
        for j, y in enumerate(b):
            change = above[j] + (x != y)
            row.append(min(change, above[j + 1] + 1, row[j] + 1))
        above = row
    return above[-1]

compare = by_length  # try: by_changes
ranked = sorted(titles, key=lambda title: compare(typed, title.lower()))
for title in ranked[:3]:
    print(compare(typed, title.lower()), title)
print("Did you mean", ranked[0] + "?")`,
        'Compare by the number of changes.',
        'compare = by_length  # try: by_changes ~> compare = by_changes',
        'Did you mean The Locked Trunk?',
      ),
      'A table from this unit, and a sort from unit 4. Most programs are like that: a few small tricks, put together well.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
