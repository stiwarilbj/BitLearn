// Programs with everything that the step recorder has to understand
export const stepPrograms = [
  `cards = deck(9)
best = cards[0]
for card in cards:
    if card > best: best = card
    elif card == best:
        pass
    else:
        best += 0
print(best, "a = b", 'it\\'s: #1')  # a comment: with = signs`,
  `def sort(cards):
    """Two halves,
    one after the other"""
    if len(cards) < 2:
        return cards  # nothing to do
    half = len(cards) // 2
    left, right = sort(cards[:half]), sort(cards[half:])
    out = []
    while left and right:
        smaller = left if left[0] <= right[0] else right
        out.append(smaller.pop(0))
    return (out +
            left + right)

print(sort(deck(11)))`,
  `low, high = 0, 100
guesses = 0
while low < high:
    middle = (low + high) // 2
    guesses += 1
    if middle * middle >= 1000:
        high = middle
    else:
        low = middle + 1
else:
    print("out")
print(low, guesses)`,
  `known = {}

def ways(n):
    global calls
    calls += 1
    if n in known:
        return known[n]
    known[n] = 1 if n < 2 else ways(n - 1) + ways(n - 2)
    return known[n]

calls = 0
print(ways(20), calls)`,
  `def rows(n):
    for i in range(n):
        for j in range(i):
            if j == 2:
                continue
            yield i, j

total = 0
for a, (b, c) in enumerate(rows(5)):
    total += a * b + c
print(total)`,
  `class Pile:
    size = 0

    def __init__(self, cards):
        self.cards = list(cards)

    def take(self):
        if not self.cards:
            return None
        return self.cards.pop()

pile = Pile("abc")
while (card := pile.take()) is not None:
    print(card)`,
  `def solve(row, taken):
    if row == 5:
        return 1
    found = 0
    for column in range(5):
        if all(column != c and abs(column - c) != row - r
               for r, c in enumerate(taken)):
            found += solve(row + 1, taken + [column])
    return found

print(solve(0, []))`,
  `import heapq
line = [(0, "hall")]
doors = {"hall": {"attic": 3, "cellar": 1}, "cellar": {"attic": 1}, "attic": {}}
best = {}
while line:
    minutes, room = heapq.heappop(line)
    if room in best:
        continue
    best[room] = minutes
    for other, more in doors[room].items():
        heapq.heappush(line, (minutes + more, other))
print(best)`,
  `def safe(n):
    try:
        return 10 // n
    except ZeroDivisionError:
        return None
    finally:
        print("tried", n)

for n in [2, 0]:
    print(safe(n))`,
  `twice = lambda n: 2 * n
words = ["hat", "key",
         "cup"]
lengths = [twice(len(w)) for w in words]
x = y = 3
x <<= 2; y **= 2
print(lengths, x, y, x <= y, x == 12 or y != 1)`,
  `cards = [3, 1, 2, 9, 4]
cards[1:3] = sorted(cards[1:3])
total: int = sum(cards[1:3])
print(cards, total)`,
]
