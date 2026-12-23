import { hands, lab, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  185: [
    hands(
      'Which lists have a pair?',
      'Four lists, one target. The program tries every two positions in each list. A 4 only pairs up with another 4.',
      python(
        `target = 8
lists = [[4, 1, 6], [4, 1, 4], [3, 9, 5], [5, 9, 1]]  # change the 9

for numbers in lists:
    found = False
    for i in range(len(numbers)):
        # Start after i, so no position is used twice.
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                found = True
    print(numbers, "yes" if found else "no")`,
        'Give the last list a partner for its 5: change the `9` to `3`.',
        '[5, 9, 1]] ~> [5, 3, 1]]',
        '[5, 3, 1] yes',
      ),
    ),
    hands(
      'May I use the same one twice?',
      `One small word in a task can change the answer. Here’s the same search with both readings of the rule.

When a task doesn’t say it, ask. It takes five seconds and can save the whole interview.`,
      python(
        `may_repeat = False  # try True
target = 10
numbers = [5, 2, 7]

pair = None
for i, a in enumerate(numbers):
    # The only difference is where the second loop starts.
    start = i if may_repeat else i + 1
    for b in numbers[start:]:
        if a + b == target:
            pair = (a, b)
print("pair:", str(pair[0]) + " + " + str(pair[1]) if pair else "none")`,
        'Allow it: set `may_repeat` to `True`.',
        'may_repeat = False ~> may_repeat = True',
        'pair: 5 + 5',
      ),
    ),
  ],
  186: [
    hands(
      'The start value that lied',
      'This function looks fine and works for most lists. Then the winter comes, and every temperature is below zero.',
      python(
        `def warmest(temps):
    if not temps:
        return None  # nothing measured, nothing to report
    best = 0  # try temps[0]
    for t in temps:
        if t > best:
            best = t
    return best

print("summer: ", warmest([24, 31, 28]))
print("no data:", warmest([]))
print("winter warmest:", warmest([-8, -3, -11]))`,
        'Start with a real value: set `best` to `temps[0]`.',
        'best = 0 ~> best = temps[0]',
        'warmest: -3',
      ),
    ),
    hands(
      'Small inputs that find bugs',
      'Big examples rarely show a wrong start value. Tiny ones do. The program feeds a few of them to a broken function and to Python’s own `max`.',
      python(
        `def broken_max(numbers):
    best = 0
    for n in numbers:
        best = max(best, n)
    return best

tests = [[7], [2, 9, 4], [0, 1]]  # add [-5]
for numbers in tests:
    # max() is the slow friend who's always right.
    same = broken_max(numbers) == max(numbers)
    print(numbers, "fine" if same else "broken")`,
        'Add a list that breaks it: put `[-5]` at the end of `tests`.',
        '[2, 9, 4], [0, 1]] ~> [2, 9, 4], [0, 1], [-5]]',
        '[-5] broken',
      ),
    ),
  ],
  187: [
    hands(
      'Draw all the pairs',
      'Every colored cell is one handshake. Nobody shakes their own hand, and each pair counts once, so half of the square stays empty.',
      python(
        `guests = 5  # try 10

board = []
count = 0
for a in range(guests):
    row = []
    for b in range(guests):
        # Count each pair once: only when b comes after a.
        new_pair = b > a
        count += new_pair
        row.append("green" if new_pair else ".")
    board.append(row)
grid(board, "Who shakes hands with whom")
print("handshakes:", count)`,
        'Invite more people: set `guests` to `10`.',
        'guests = 5 ~> guests = 10',
        'handshakes: 45',
      ),
    ),
    hands(
      'A budget for pairs',
      'You can afford 45 checks. Every new guest adds more pairs than the one before.',
      lab('Find the largest list whose pairs you can still check.'),
    ),
  ],
  188: [
    hands(
      'The phone book, a thousand times longer',
      'One search reads name after name. The other opens the book in the middle and throws half of it away. Both look for the last name, which is the worst case for the first one.',
      python(
        `names = 1000  # try 1000000

one_by_one = names  # it reads every name

halving = 0
left = names
while left > 1:
    left = (left + 1) // 2
    halving += 1

print(names, "names")
print("one by one:", one_by_one, "steps")
print("halving:   ", halving, "steps")`,
        'Use a million names: `1000000`.',
        'names = 1000  ~> names = 1000000',
        'halving:    20 steps',
      ),
    ),
    hands(
      'What fits into 400 steps?',
      'Three methods, one budget. A scan needs n steps, a pair check n times n, and halving hardly anything.',
      lab('Find the largest n for which n² stays within 400.'),
    ),
  ],
  189: [
    hands(
      'One walk, two notes',
      'Walk through the prices once. You carry two numbers: the lowest price so far, and the best deal so far. Everything else can be forgotten.',
      python(
        `prices = [7, 3, 5, 8]  # try 20 at the end

lowest = prices[0]
best = 0
for price in prices:
    # Sell today what you bought on the cheapest day so far.
    best = max(best, price - lowest)
    lowest = min(lowest, price)
    print("price", price, " lowest", lowest, " best", best)

print("best deal:", best)`,
        'A price drops at the end: change the last `8` to `20`.',
        '[7, 3, 5, 8] ~> [7, 3, 5, 20]',
        'best deal: 17',
      ),
    ),
    hands(
      'Which days were they?',
      'The profit alone isn’t much help. If you want the days, write them down at the moment you find a better deal.',
      js(
        `const prices = [4, 9, 6, 8, 7] // try 1 in the middle
let cheapest = 0 // a day, not a price
let deal = { profit: 0 }

prices.forEach((price, day) => {
  const profit = price - prices[cheapest]
  if (profit > deal.profit) deal = { profit, buy: cheapest, sell: day }
  if (price < prices[cheapest]) cheapest = day
})
console.log('buy on day', deal.buy + 1, 'and sell on day', deal.sell + 1)
console.log('profit:', deal.profit)
chart(prices, 'Price per day')`,
        'Add a deep dip: change the `6` to `1`.',
        '[4, 9, 6, 8, 7] ~> [4, 9, 1, 8, 7]',
        'buy on day 3',
      ),
    ),
  ],
  190: [
    hands(
      'Search the list or ask the set?',
      'Both programs find the first name that comes twice. One goes through the list again for every name. The other one keeps a set.',
      python(
        `people = 20  # try 400
names = ["guest " + str(i) for i in range(people)] + ["guest 0"]

looks = 0
for i, name in enumerate(names):
    for earlier in names[:i]:  # everybody who came before
        looks += 1
        if earlier == name:
            print("list:", looks, "looks")

seen, looks = set(), 0
for name in names:
    looks += 1  # one look into the set is enough
    if name in seen:
        print("set:", looks, "looks")
    seen.add(name)`,
        'Make the list longer: set `people` to `400`.',
        'people = 20 ~> people = 400',
        'set: 401 looks',
      ),
    ),
    hands(
      'The first one that comes again',
      'Going from left to right, the set knows everyone so far. As soon as a letter is already in it, you’re done.',
      js(
        `const word = 'bookkeeper' // try 'playground'
const seen = new Set()
let first = -1

for (let i = 0; i < word.length; i++) {
  if (seen.has(word[i])) {
    first = i
    break // no need to look any further
  }
  seen.add(word[i])
}
console.log('seen on the way:', [...seen].join(' '))
console.log(first < 0 ? 'no repeats' : \`\${word[first]} again at \${first}\`)`,
        'Search in `playground` instead.',
        "'bookkeeper' ~> 'playground'",
        'no repeats',
      ),
    ),
  ],
  191: [
    hands(
      'Two answers, one of them trusted',
      'The slow version tries every segment. It’s boring and hard to get wrong. Compare it with the fast one, and a bug has nowhere to hide.',
      python(
        `def fast(numbers):
    best = 0  # try numbers[0]
    running = 0
    for n in numbers:
        running = max(n, running + n)
        best = max(best, running)
    return best

def slow(numbers):  # tries every start and every end
    return max(sum(numbers[i:j]) for i in range(len(numbers))
               for j in range(i + 1, len(numbers) + 1))

for test in ([3, -5, 4], [1, 2], [-4, -2]):
    ok = fast(test) == slow(test)
    print(test, "ok" if ok else "different!", fast(test), slow(test))`,
        'Repair the fast one: start with `best = numbers[0]`.',
        'best = 0 ~> best = numbers[0]',
        '[-4, -2] ok',
      ),
    ),
    hands(
      'See every segment',
      'Each cell is one segment: the row says where it starts, and the column where it ends. The darkest cell is the best one.',
      python(
        `numbers = [2, 3, -6, 4, 1]  # try 2 in the middle

table = []
best = (numbers[0], 0, 0)
for start in range(len(numbers)):
    row = ["."] * start
    for end in range(start, len(numbers)):
        total = sum(numbers[start:end + 1])
        row.append(total)
        best = max(best, (total, start, end))
    table.append(row)

grid(table, "Sum from row to column")
print("best:", best[0], "from", best[1], "to", best[2])`,
        'Turn the `-6` into a `2` and watch the best segment grow.',
        '[2, 3, -6, 4, 1] ~> [2, 3, 2, 4, 1]',
        'best: 12 from 0 to 4',
      ),
    ),
  ],
  192: [
    hands(
      'Weigh the deck with one card missing',
      'Add up what should be there and what is there. The difference is the missing card. Nothing has to be sorted or searched.',
      python(
        `cards = [0, 1, 2, 4]  # 0 to 4, one is gone. Try 0, 1, 3, 4

n = len(cards)  # one card less, so this is the highest number
expected = n * (n + 1) // 2
print("should be:", expected)
print("is:       ", sum(cards))
print("missing:", expected - sum(cards))`,
        'Take a different card out: use `[0, 1, 3, 4]`.',
        '[0, 1, 2, 4] ~> [0, 1, 3, 4]',
        'missing: 2',
      ),
    ),
    hands(
      'When the deck breaks the rules',
      'The trick only works if the promise holds: every card once, just one missing. A double card fools the scale. So check first.',
      python(
        `decks = [[0, 1, 3], [3, 2, 0], [1, 1, 2], [0, 1, 7]]

for deck in decks:
    n = len(deck)
    # Different cards, and all of them between 0 and n?
    honest = len(set(deck)) == n and all(0 <= c <= n for c in deck)
    if honest:
        print(deck, "missing:", n * (n + 1) // 2 - sum(deck))
    else:
        print(deck, "breaks the promise")`,
        'Repair the third deck: change `[1, 1, 2]` to `[1, 3, 2]`.',
        '[1, 1, 2] ~> [1, 3, 2]',
        '[1, 3, 2] missing: 0',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
