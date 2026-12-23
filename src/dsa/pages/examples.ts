import { js, python, sql } from '../../run/model.ts'
import { after, before, between, first, type Examples } from '../../run/lessons.ts'

export const examples: Examples = {
  185: [
    between(
      'One walk with a notebook',
      `For every price, the program asks its notebook for the missing part. Only then does it write the price down. That order is what keeps an item from pairing up with itself.`,
      js(
        `
const prices = [3, 11, 6, 4]
const giftCard = 12 // try 10

const seenAt = new Map()
let answer = 'no pair'

prices.forEach((price, i) => {
  const missing = giftCard - price
  if (seenAt.has(missing)) answer = [seenAt.get(missing), i]
  seenAt.set(price, i) // write it down after looking
})

console.log('notebook:', seenAt)
console.log('answer:', answer)`,
        'There’s a 6, but 6 + 6 doesn’t count, because it’s one item. Spend `10` instead.',
        'giftCard = 12 // try 10 ~> giftCard = 10',
        'answer: [ 2, 3 ]',
      ),
    ),
  ],
  187: [
    between(
      'Ten times the guests, a hundred times the work',
      `Two loops shake every pair of hands once. The program counts for real, so you can see how the work grows when the party does.`,
      python(
        `
guests = 10  # try 100

handshakes = 0
for first in range(guests):
    for second in range(first + 1, guests):
        handshakes += 1

print(guests, "guests →", handshakes, "handshakes")
print("the formula says", guests * (guests - 1) // 2)

chart([n * (n - 1) // 2 for n in range(guests + 1)],
      "Handshakes for 0 guests and up")`,
        'Invite `100` guests. Guess the number before you press Run.',
        'guests = 10  ~> guests = 100  ',
        '100 guests → 4950 handshakes',
      ),
    ),
  ],
  188: [
    first(
      'Make the phone book a thousand times longer and compare how many steps each search needs.',
      'One search reads name after name. The other opens the book in the middle and throws half of it away. Both look for the last name, which is the worst case for the first one.',
      python(
        `
names = 1000  # try 1000000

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
        'names = 1000  ~> names = 1000000  ',
        'halving:    20 steps',
      ),
      'The slow search got a thousand times slower. The other one needed only ten more steps.',
      'Big O is about growth. If the work halves every time, even a huge input costs just a few extra steps.',
    ),
  ],
  190: [
    between(
      'Count the looks, not the seconds',
      `A list has to compare one name after another. A set jumps to the right spot. This program counts how many comparisons the list really makes.`,
      python(
        `
guests = ["guest " + str(i) for i in range(1000)]
arriving = ["guest 0", "guest 500", "stranger"]
use_set = False  # try True

looks = 0
known = set(guests)
for person in arriving:
    if use_set:
        looks += 1  # one jump
        found = person in known
    else:
        for guest in guests:
            looks += 1
            if guest == person:
                break
print("looks:", looks, "for", len(arriving), "people")`,
        'Turn on `use_set`. The answers are the same, and the set costs some extra memory.',
        'use_set = False  # try True ~> use_set = True',
        'looks: 3 for',
      ),
    ),
  ],
  191: [
    between(
      'Let a slow friend catch the bug',
      `The fast version has a mistake that's easy to miss. The slow version is too simple to be wrong. Thousands of small random tests find the first input where they disagree.`,
      python(
        `
import random

def slow(numbers):   # simple and right
    return max(numbers)

def fast(numbers):
    best = 0         # the bug, try best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best

for test in range(5000):
    numbers = [random.randint(-9, 9) for i in range(3)]
    if fast(numbers) != slow(numbers):
        print("test", test, "fails for", numbers)
        print("fast:", fast(numbers), "slow:", slow(numbers))
        break
else:
    print("5000 tests and no difference")`,
        'What do the failing inputs have in common? Start with `numbers[0]` to fix it.',
        'best = 0         # the bug, try best = numbers[0] ~> best = numbers[0]',
        'no difference',
      ),
    ),
  ],
  192: [
    between(
      'Weigh the deck',
      `Add up all the cards that should be there and subtract the ones you have. What's left is the missing card, with one variable and one walk through the deck.`,
      python(
        `
badges = [1, 2, 4, 5, 6]  # try [1, 2, 3, 4, 6]

should_be = 0
for n in range(1, len(badges) + 2):
    should_be += n

difference = should_be - sum(badges)
print("should weigh:", should_be)
print("weighs:      ", sum(badges))
print("missing badge:", difference)`,
        'Hide a different badge: `[1, 2, 3, 4, 6]`.',
        '[1, 2, 4, 5, 6]  ~> [1, 2, 3, 4, 6]  ',
        'missing badge: 5',
      ),
    ),
  ],
  193: [
    after(
      'Databases count this way, too',
      `Every \`GROUP BY\` is a tally sheet. The database walks through the rows once, keeps one line for each value and adds 1. It's the same dictionary as in your interview answer.`,
      sql(
        `
SELECT topping, COUNT(*) AS votes
FROM pizza_votes
GROUP BY topping
ORDER BY votes DESC
LIMIT 1;  -- try LIMIT 2`,
        'Is there a runner-up? Ask for the top `2`.',
        'LIMIT 1;  -- try LIMIT 2 ~> LIMIT 2;',
        'olives | 2',
        'pizza_votes(person, topping): Ann, cheese; Bo, olives; Cy, cheese; Di, onions; Eve, olives; Fay, cheese',
      ),
    ),
  ],
  194: [
    first(
      'Find a word in which no letter is unique, so that the program answers “none”.',
      'The first walk counts every letter. The second walk goes through the word again, in order, and stops at the first letter with a count of 1.',
      js(
        `
const word = 'stress' // change me

const count = {}
for (const letter of word) {
  count[letter] = (count[letter] ?? 0) + 1
}
console.log(count)

let answer = 'none'
for (const letter of word) {
  if (count[letter] === 1) {
    answer = letter
    break
  }
}
console.log('first unique letter:', answer)`,
        'Every letter has to appear at least twice, as in `noon`.',
        "'stress' // change me ~> 'noon'",
        'first unique letter: none',
      ),
      'In “noon” both letters appear twice. The second walk reaches the end without finding a 1.',
      'Counting and choosing are two different jobs. Two short walks are still faster than comparing all pairs.',
    ),
  ],
  196: [
    between(
      'Any distance with one subtraction',
      `The program writes down the odometer after each day. From then on, the distance between any two days costs one subtraction, however long the trip was.`,
      python(
        `
km_per_day = [5, 20, 10, 40, 15]

odometer = [0]
for km in km_per_day:
    odometer.append(odometer[-1] + km)
print("odometer:", odometer)

start, end = 1, 3  # days counted from 0, try 0, 5

print("days", start, "to", end - 1, "→",
      odometer[end] - odometer[start], "km")`,
        'Ask for the whole trip: `0, 5`. Thanks to the 0 at the front, you don’t need a special case.',
        'start, end = 1, 3 ~> start, end = 0, 5',
        '→ 90 km',
      ),
    ),
  ],
  198: [
    between(
      'A label that anagrams share',
      `Sorting the letters gives every anagram the same label. The label becomes the key, and the words fall into the right group on their own.`,
      js(
        `
const words = ['tea', 'tan', 'eat', 'nat', 'bat', 'ate']

// try [...word].sort().join('')
const labelOf = (word) => word.length

const groups = {}
for (const word of words) {
  const label = labelOf(word)
  groups[label] = groups[label] ?? []
  groups[label].push(word)
}
console.log(groups)
console.log('groups:', Object.keys(groups).length)`,
        'The length is a bad label, because all words end up together. Sort the letters instead.',
        "word.length ~> [...word].sort().join('')",
        'groups: 3',
      ),
    ),
  ],
  201: [
    between(
      'Two fingers, moving inward',
      `The list is sorted, so a sum that's too small can only grow on the left side, and one that's too large can only shrink on the right. Every step rules out one card for good.`,
      python(
        `
cards = [5, 10, 15, 25, 40, 60]
target = 50  # try 100

left, right = 0, len(cards) - 1
steps = 0
while left < right:
    steps += 1
    total = cards[left] + cards[right]
    print(cards[left], "+", cards[right], "=", total)
    if total == target:
        print("found it in", steps, "steps")
        break
    if total < target:
        left += 1
    else:
        right -= 1`,
        'Look for `100`. Which finger does all the walking?',
        'target = 50  ~> target = 100  ',
        '40 + 60 = 100',
      ),
    ),
  ],
  202: [
    between(
      'Spaces and commas get in the way',
      `Compare the first letter with the last one and move inward. The word check is easy. A whole sentence only works after you decide which characters count.`,
      js(
        `
let text = 'Never odd or even'
const clean = false // try true

if (clean) text = text.toLowerCase().replace(/[^a-z]/g, '')

let left = 0
let right = text.length - 1
while (left < right && text[left] === text[right]) {
  left += 1
  right -= 1
}
if (left >= right) console.log('reads the same both ways')
else console.log(text[left], 'does not match', text[right])`,
        'It fails at the first letter. Set `clean` to `true` to drop spaces and capitals.',
        'clean = false // try true ~> clean = true',
        'reads the same both ways',
      ),
    ),
  ],
  204: [
    first(
      'Fix the program so that the numbers keep their order.',
      'All zeros should move to the back. This version swaps each zero with the last item, which is quick but shuffles the rest. The other rule only ever writes to the next free place at the front.',
      python(
        `
numbers = [4, 0, 7, 0, 2, 9]
keep_order = False  # try True

if keep_order:
    free = 0                       # next free place
    for i in range(len(numbers)):
        if numbers[i] != 0:
            numbers[free], numbers[i] = numbers[i], numbers[free]
            free += 1
else:
    end = len(numbers) - 1
    for i in range(len(numbers)):
        if numbers[i] == 0 and i < end:
            numbers[i], numbers[end] = numbers[end], numbers[i]
            end -= 1
print(numbers)`,
        'Set `keep_order` to `True`.',
        'keep_order = False  # try True ~> keep_order = True',
        '[4, 7, 2, 9, 0, 0]',
      ),
      'The slow finger marks the next free place, and the fast one brings the numbers in their old order.',
      'Two fingers that walk in the same direction can tidy a list in place without mixing it up.',
    ),
  ],
  205: [
    between(
      'Add one, drop one',
      `The window moves by one day. So one number comes in, one leaves, and the rest stays. The program counts how many additions that saves.`,
      python(
        `
steps = [3, 8, 4, 9, 7, 5, 6, 10, 2, 8, 9, 4]  # thousands
window = 3  # try 6

total = sum(steps[:window])
averages = [total / window]
for day in range(window, len(steps)):
    total += steps[day] - steps[day - window]
    averages.append(total / window)

chart(averages, "Average of the last days")
print("again from scratch:", len(averages) * window, "additions")
print("sliding:", window + 2 * (len(averages) - 1), "additions")`,
        'Use a window of `6` days. The line gets calmer, and sliding saves more work.',
        'window = 3  ~> window = 6  ',
        'again from scratch: 42',
      ),
    ),
  ],
  206: [
    between(
      'Jump right behind the double',
      `The program remembers where it last saw each letter. When a letter comes back, the window starts right behind its old place. It never moves backward.`,
      python(
        `
playlist = "abcabd"  # each letter is a song, try "abba"

last_seen = {}
start, best = 0, ""
for i, song in enumerate(playlist):
    if song in last_seen:
        start = max(start, last_seen[song] + 1)
    last_seen[song] = i
    window = playlist[start:i + 1]
    print(song, "→", window)
    if len(window) > len(best):
        best = window

print("longest without a repeat:", best)`,
        'Try `abba`. Without the `max`, the last a would pull the start back.',
        '"abcabd"  # each letter is a song, try "abba" ~> "abba"',
        'longest without a repeat: ab',
      ),
    ),
  ],
  208: [
    between(
      'Why you give up the lower wall',
      `The water is as high as the lower wall. Moving the higher wall inward can only make the tank narrower. So the lower one has to go.`,
      python(
        `
walls = [1, 8, 6, 2, 5, 4, 8, 3, 7]  # try a 9 at the end

left, right = 0, len(walls) - 1
best, tried = 0, 0
while left < right:
    tried += 1
    water = min(walls[left], walls[right]) * (right - left)
    best = max(best, water)
    if walls[left] < walls[right]:
        left += 1
    else:
        right -= 1

pairs = len(walls) * (len(walls) - 1) // 2
print("most water:", best)
print("tried", tried, "of", pairs, "pairs")`,
        'Make the last wall `9` high. The water rises only up to the other wall.',
        '3, 7]  ~> 3, 9]  ',
        'most water: 56',
      ),
    ),
  ],
  209: [
    after(
      'Watch the range shrink',
      `Each line shows what's still possible. Binary search never looks at most of the list, and still it can be sure about every number it skipped.`,
      python(
        `
numbers = list(range(0, 1000, 5))  # 0, 5, 10 … 995
wanted = 730  # try 731

low, high = 0, len(numbers) - 1
found = False
while low <= high:
    middle = (low + high) // 2
    print("between", numbers[low], "and", numbers[high])
    if numbers[middle] == wanted:
        found = True
        break
    if numbers[middle] < wanted:
        low = middle + 1
    else:
        high = middle - 1
print("found" if found else "not in the list")`,
        'Look for `731`, which isn’t there. How many steps does it take to be sure?',
        'wanted = 730  ~> wanted = 731  ',
        'not in the list',
      ),
    ),
  ],
  210: [
    between(
      'Run the search for the bad version',
      `Somewhere among 100 versions, a bug crept in. Testing takes ten minutes each, so count the tests. The program never tests more than it has to.`,
      python(
        `
first_bad = 60  # try 1

def is_bad(version):
    return version >= first_bad

low, high = 1, 100
tests = 0
while low < high:
    middle = (low + high) // 2
    tests += 1
    if is_bad(middle):
        high = middle      # it could be this one
    else:
        low = middle + 1   # it must be later
    print("tested", middle, "→ now between", low, "and", high)
print("version", low, "broke it, found with", tests, "tests")`,
        'What if it was broken from the start? Set `first_bad` to `1`.',
        'first_bad = 60  ~> first_bad = 1  ',
        'version 1 broke it',
      ),
    ),
  ],
  215: [
    between(
      'A search that never ends',
      `With two numbers left, the middle rounds down to the lower one. If you then set \`low = middle\`, nothing changes anymore. The program stops itself after 10 rounds.`,
      python(
        `
low, high = 4, 5   # two candidates left
answer = 5
round_up = False   # try True

rounds = 0
while low < high and rounds < 10:
    rounds += 1
    middle = (low + high + (1 if round_up else 0)) // 2
    print("low", low, "high", high, "middle", middle)
    if middle <= answer:
        low = middle       # keep the middle
    else:
        high = middle - 1
print("stuck!" if low < high else "done, it is " + str(low))`,
        'Let the middle round up instead, with `round_up = True`.',
        'round_up = False   # try True ~> round_up = True',
        'done, it is 5',
      ),
    ),
  ],
  216: [
    between(
      'Search the answers, not the packages',
      `Can the truck carry 10 a day and still finish in time? That question is easy to answer. So try a capacity in the middle and halve the range, as in the guessing game.`,
      python(
        `
packages = [3, 2, 2, 4, 1, 4]  # in this order
days = 3  # try 2

def days_needed(capacity):
    used, load = 1, 0
    for p in packages:
        if load + p > capacity:
            used, load = used + 1, 0
        load += p
    return used

low, high = max(packages), sum(packages)
while low < high:
    middle = (low + high) // 2
    needed = days_needed(middle)
    print("capacity", middle, "takes", needed, "days")
    if needed <= days:
        high = middle
    else:
        low = middle + 1
print("smallest truck:", low)`,
        'The customer wants it in `2` days.',
        'days = 3  ~> days = 2  ',
        'smallest truck: 9',
      ),
    ),
  ],
  217: [
    between(
      'The last one opened closes first',
      `Every opening bracket goes on the pile. A closing one has to match the top. That's all an editor does when it underlines your missing bracket.`,
      js(
        `
const code = 'show(list[2)]' // try 'show(list[2])'

const partner = { ')': '(', ']': '[', '}': '{' }
const pile = []
let problem = ''

for (const sign of code) {
  if ('([{'.includes(sign)) pile.push(sign)
  else if (partner[sign] && pile.pop() !== partner[sign]) {
    problem = 'wrong partner for ' + sign
    break
  }
}
if (!problem && pile.length) problem = 'never closed: ' + pile
console.log(problem || 'all brackets match')`,
        'Two brackets are swapped at the end. Put them in the right order.',
        "'show(list[2)]' // try 'show(list[2])' ~> 'show(list[2])'",
        'all brackets match',
      ),
    ),
  ],
  218: [
    first(
      'Press undo often enough that only the letter “c” is left.',
      'The keyboard puts every letter on a pile. Undo takes the top one off again, so the last letter you typed is always the first to disappear.',
      js(
        `
const keys = ['c', 'a', 't', 's', 'undo'] // add more 'undo'

const pile = []
for (const key of keys) {
  if (key === 'undo') {
    if (pile.length > 0) pile.pop() // nothing left? do nothing
  } else {
    pile.push(key)
  }
  console.log(key.padEnd(5), '→', pile.join('') || '(empty)')
}
console.log('text: "' + pile.join('') + '"')`,
        'Three letters have to go. One undo is there, so add two more.',
        "'undo'] // add ~> 'undo', 'undo', 'undo'] // add",
        'text: "c"',
      ),
      'Each undo removes the newest letter: first s, then t, then a. The c was typed first, so it goes last.',
      'A stack gives back things in reverse order. That’s exactly what undo needs.',
    ),
  ],
  219: [
    between(
      'Cold days wait on a pile',
      `A day stays on the pile until a warmer one comes along. One hot day can answer many waiting days at once, and each day leaves the pile only once.`,
      python(
        `
temperature = [20, 18, 15, 16, 19, 25]  # try 30 on the first day

waiting = []              # days without an answer yet
answer = [0] * len(temperature)
for day, t in enumerate(temperature):
    while waiting and temperature[waiting[-1]] < t:
        old = waiting.pop()
        answer[old] = day - old
        print("day", day, "answers day", old)
    waiting.append(day)

print("days to wait:", answer)
print("still waiting:", waiting)`,
        'Start with a heat wave: `30` degrees on the first day. Who never gets an answer?',
        '[20, 18 ~> [30, 18',
        'still waiting: [0, 5]',
      ),
    ),
  ],
  220: [
    between(
      'Turn the pile over, but only when it’s empty',
      `New people go on the first pile. When the second one is empty, turn everything over. The program counts every move, so you can check that it stays cheap.`,
      python(
        `
incoming, outgoing = [], []
moves = 0

def add(person):
    incoming.append(person)

def serve():
    global moves
    if not outgoing:         # turn it over only when empty
        while incoming:
            outgoing.append(incoming.pop())
            moves += 1
    return outgoing.pop()

people = 4  # try 1000
for number in range(people):
    add(number)
order = [serve() for i in range(people)]
print("first in, first out:", order == list(range(people)))
print("moves:", moves, "for", people, "people")`,
        'Serve `1000` people. Is it more than one move for each?',
        'people = 4  ~> people = 1000  ',
        'moves: 1000 for 1000',
      ),
    ),
  ],
  222: [
    between(
      'Four lines that turn a list around',
      `Each node only knows the next one. Save that before you overwrite it, or the rest of the list is gone. Swap two lines in this program and you'll lose nodes yourself.`,
      python(
        `
class Node:
    def __init__(self, name, next=None):
        self.name, self.next = name, next

head = Node("A", Node("B", Node("C", Node("D"))))

done = None
while head:
    rest = head.next     # save the rest first
    head.next = done     # turn the arrow around
    done = head
    head = rest

while done:  # try printing with end=" ← "
    print(done.name, end=" → ")
    done = done.next
print("end")`,
        'Lose the rest on purpose: save `None` instead of `head.next`.',
        'rest = head.next     # save the rest first ~> rest = None',
        '/^A → end/',
      ),
    ),
  ],
  223: [
    between(
      'The slow walker stops in the middle',
      `One walker takes one step while the other takes two. When the fast one reaches the end, the slow one has covered half of the trail. Nobody had to count first.`,
      python(
        `
trail = ["A", "B", "C", "D", "E"]  # try adding "F"

slow = fast = 0
while fast + 1 < len(trail):
    slow += 1
    fast += 2
    where = trail[fast] if fast < len(trail) else "past the end"
    print("slow at", trail[slow], "| fast", where)

print("middle:", trail[slow])`,
        'Add an `F`. With six places there are two middles. Which one do you get?',
        '"E"]  ~> "E", "F"]  ',
        'middle: D',
      ),
    ),
  ],
  225: [
    between(
      'Ask the children first',
      `A tree here is a name and a list of smaller trees. The function knows one rule: take the taller child and add yourself. The calls sort out the rest.`,
      python(
        `
leaf = ("leaf", [])
branch = ("branch", [leaf, leaf])
tree = ("root", [branch, leaf])  # try [("new", [branch]), leaf]

def height(node, depth=0):
    name, children = node
    tallest = 0
    for child in children:
        tallest = max(tallest, height(child, depth + 1))
    print("  " * depth + name, "says", tallest + 1)
    return tallest + 1

print("height:", height(tree))`,
        'Put another node above the branch. Only one side grows, but the root notices.',
        '[branch, leaf])  ~> [("new", [branch]), leaf])  ',
        'height: 4',
      ),
    ),
  ],
  226: [
    between(
      'Same walk, three different lists',
      `The function visits left and right in the same way every time. The only question is when it writes down the node itself: before, between or after its children.`,
      python(
        `
#       4
#     2   6
#    1 3 5 7
def walk(low, high, when, out):
    if low > high:
        return out
    node = (low + high) // 2
    if when == "before": out.append(node)
    walk(low, node - 1, when, out)
    if when == "between": out.append(node)
    walk(node + 1, high, when, out)
    if when == "after": out.append(node)
    return out

when = "before"  # try "between" and "after"
print(when, "→", walk(1, 7, when, []))`,
        'Write the node down `between` its children. The numbers come out in a familiar order.',
        'when = "before"  # try ~> when = "between"  # try',
        '[1, 2, 3, 4, 5, 6, 7]',
      ),
    ),
  ],
  227: [
    after(
      'The order of arrival shapes the tree',
      `The same seven numbers can build a low, wide tree or one long branch. It depends only on who comes first. The height tells you how long a search can take.`,
      python(
        `
def insert(tree, number):
    if tree is None:
        return [None, number, None]
    side = 0 if number < tree[1] else 2
    tree[side] = insert(tree[side], number)
    return tree

def height(tree):
    if tree is None:
        return 0
    return 1 + max(height(tree[0]), height(tree[2]))

arrivals = [4, 2, 6, 1, 3, 5, 7]  # try [1, 2, 3, 4, 5, 6, 7]

tree = None
for number in arrivals:
    tree = insert(tree, number)
print("height:", height(tree))`,
        'Let them arrive in sorted order. The tree tips over and turns into a list.',
        '[4, 2, 6, 1, 3, 5, 7]  # try [1, 2, 3, 4, 5, 6, 7] ~> [1, 2, 3, 4, 5, 6, 7]',
        'height: 7',
      ),
    ),
  ],
  234: [
    first(
      'Keep the five best scores instead of the three best.',
      'The podium is a small heap with the weakest winner on top. A new score only has to beat that one. If it does, the weakest leaves, and nobody else has to move.',
      python(
        `
import heapq
scores = [50, 80, 20, 95, 60, 70, 99, 40, 85]
places = 3  # try 5

podium = []
for score in scores:
    heapq.heappush(podium, score)
    if len(podium) > places:
        out = heapq.heappop(podium)  # the weakest leaves
        print(score, "comes in,", out, "goes out")

print("best:", sorted(podium, reverse=True))`,
        'Change `places` to `5`.',
        'places = 3  ~> places = 5  ',
        'best: [99, 95, 85, 80, 70]',
      ),
      'The heap never holds more than six scores, however long the list is.',
      'To find the k largest, keep a heap of size k with the smallest on top. You never have to sort everything.',
    ),
  ],
  237: [
    between(
      'Sort once, then compare with the last block',
      `After sorting by start time, each visit can only overlap with the block you built last. Run it without sorting to see what goes wrong.`,
      python(
        `
visits = [(13, 15), (9, 11), (10, 12), (14, 18)]  # hours
sort_first = False  # try True

if sort_first:
    visits = sorted(visits)

blocks = []
for start, end in visits:
    if blocks and start <= blocks[-1][1]:
        blocks[-1][1] = max(blocks[-1][1], end)
    else:
        blocks.append([start, end])

print("somebody was home:", blocks)`,
        'Someone was home from 13 to 18, but the program shows wrong blocks. Turn on `sort_first`.',
        'sort_first = False  # try True ~> sort_first = True',
        '[[9, 12], [13, 18]]',
      ),
    ),
  ],
  238: [
    between(
      'Only arrivals and departures matter',
      `Forget which coat belongs to whom. Put all times in one line, add 1 for each arrival and subtract 1 for each departure. The highest point is the number of hooks.`,
      python(
        `
meetings = [(9, 11), (10, 12), (11, 13)]  # try (10, 13)

changes = []
for start, end in meetings:
    changes.append((start, 1))
    changes.append((end, -1))
changes = sorted(changes)  # at 11: first out (-1), then in (1)

inside, rooms, line = 0, 0, []
for hour, change in changes:
    inside += change
    rooms = max(rooms, inside)
    line.append(inside)

chart(line, "Meetings at the same time")
print("rooms needed:", rooms)`,
        'Start the last meeting one hour earlier: `(10, 13)`.',
        '(11, 13)]  ~> (10, 13)]  ',
        'rooms needed: 3',
      ),
    ),
  ],
  239: [
    between(
      'Compare two rules for the festival',
      `Both rules walk through a sorted list and take every show that fits. They only sort by something different, and that decides how many shows you get to see.`,
      python(
        `
shows = [(9, 18, "Orchestra"), (10, 11, "Jazz"),
         (11, 13, "Magic"), (12, 15, "Rock"), (14, 16, "Poetry")]

def rule(show):
    start, end, name = show
    return start  # try end

seen, free_from = [], 0
for start, end, name in sorted(shows, key=rule):
    if start >= free_from:
        seen.append(name)
        free_from = end
print(len(seen), "shows:", seen)`,
        'The orchestra starts first and takes the whole day. Sort by the `end` instead.',
        'return start  # try end ~> return end',
        '3 shows',
      ),
    ),
  ],
  241: [
    first(
      'Give Ann a new friend, so that Eve is only two steps away.',
      'The search spreads like a ripple. First come all friends of Ann, then their friends, and so on. The first time it reaches someone, it has found the shortest way.',
      python(
        `
friends = {
    "Ann": ["Bo"],  # add "Di"
    "Bo": ["Ann", "Cy"],
    "Cy": ["Bo", "Di"],
    "Di": ["Cy", "Eve"],
    "Eve": ["Di"],
}

steps = {"Ann": 0}
line = ["Ann"]
while line:
    person = line.pop(0)  # the one who waited longest
    for friend in friends[person]:
        if friend not in steps:
            steps[friend] = steps[person] + 1
            line.append(friend)
print(steps)`,
        'Di knows Eve. Introduce Ann to Di.',
        '"Ann": ["Bo"],  # add "Di" ~> "Ann": ["Bo", "Di"],',
        "'Eve': 2",
      ),
      'Ann reaches Di in one step and Eve in two. The ripple finds the short way before the long one.',
      'Breadth-first search finds the fewest hops, because it finishes one distance before it starts the next.',
    ),
  ],
  242: [
    between(
      'One small change turns a ripple into a dive',
      `Both searches use the same code. One takes the place that waited longest, the other takes the newest one. That's the whole difference between BFS and DFS.`,
      python(
        `
paths = {"start": ["left", "right"],
         "left": ["left hall", "left stairs"],
         "right": ["right hall", "right stairs"]}

take = 0  # 0 is the oldest, try -1 for the newest

waiting, order = ["start"], []
while waiting:
    place = waiting.pop(take)
    order.append(place)
    waiting += paths.get(place, [])

for number, place in enumerate(order):
    print(number, place)`,
        'Take the newest place with `-1`. The search now follows one side to the end first.',
        'take = 0  ~> take = -1  ',
        '2 right stairs',
      ),
    ),
  ],
  245: [
    first(
      'Two steps wait for each other, so the cake never gets done. Remove the rule that makes no sense.',
      'Each step waits for others. Whoever waits for nothing may start, and finishing a step can free the next one. If steps are left over and none is free, the plan has a circle.',
      python(
        `
waits_for = {
    "mix":   [],
    "bake":  ["mix", "eat"],  # eat first?
    "frost": ["bake"],
    "eat":   ["frost"],
}

done = []
while len(done) < len(waits_for):
    free = [s for s in waits_for if s not in done
            and all(w in done for w in waits_for[s])]
    if not free:
        print("stuck! nothing is free")
        break
    done.append(free[0])
print("order:", done)`,
        'You don’t have to eat the cake before you bake it. Remove `eat` from that line.',
        '["mix", "eat"],  # eat first? ~> ["mix"],',
        "order: ['mix', 'bake', 'frost', 'eat']",
      ),
      'Without the circle, there’s always at least one step that waits for nothing.',
      'A plan with prerequisites works exactly when it has no circle. Taking the free steps one by one finds an order, or proves there’s none.',
    ),
  ],
  246: [
    between(
      'Ask who speaks for you',
      `Everyone points to someone, and the last one in the chain speaks for the club. Two people are in the same club if they end up at the same speaker.`,
      python(
        `
speaker = {name: name for name in "ABCDEF"}

def find(name):
    while speaker[name] != name:
        name = speaker[name]
    return name

def join(a, b):
    speaker[find(a)] = find(b)

join("A", "B")
join("C", "D")
join("B", "C")  # try deleting this line

print("speaker of A:", find("A"))
print("A and D in one club?", find("A") == find("D"))
print("clubs:", len({find(name) for name in speaker}))`,
        'Delete the third `join`. The two small clubs never meet.',
        'join("B", "C")  # try deleting this line ~> ',
        'clubs: 4',
      ),
    ),
  ],
  247: [
    between(
      'Always continue from the closest place',
      `The heap hands out the closest place first. A detour can win here, because the program adds up minutes and doesn't care how many roads it takes.`,
      python(
        `
import heapq
roads = {"home": {"lake": 4, "town": 1},  # try lake: 2
         "town": {"lake": 2, "work": 7},
         "lake": {"work": 1}, "work": {}}

best = {"home": 0}
heap = [(0, "home")]
while heap:
    minutes, place = heapq.heappop(heap)
    if minutes > best[place]:
        continue  # an old, slower way
    print(place, "in", minutes, "minutes")
    for next_place, extra in roads[place].items():
        total = minutes + extra
        if total < best.get(next_place, 999):
            best[next_place] = total
            heapq.heappush(heap, (total, next_place))`,
        'The way to the lake leads through town. Make the direct road faster, with `2` minutes.',
        '"lake": 4 ~> "lake": 2',
        'work in 3 minutes',
      ),
    ),
  ],
  249: [
    between(
      'Every item doubles the possibilities',
      `Take it or leave it, for each item. The program keeps a list of all bags so far and copies the whole list with the new item inside.`,
      python(
        `
items = ["hat", "book", "map"]  # try adding "umbrella"

bags = [[]]
for item in items:
    with_item = [bag + [item] for bag in bags]
    bags = bags + with_item
    print("after", item, "→", len(bags), "bags")

for bag in bags[:8]:
    print(bag)`,
        'Add an `umbrella`. How many bags will there be?',
        '"map"]  ~> "map", "umbrella"]  ',
        '16 bags',
      ),
    ),
  ],
  250: [
    between(
      'Put the new one into every gap',
      `Take a finished lineup and squeeze one more person into each gap. Three people have 4 gaps, so every lineup turns into four new ones.`,
      python(
        `
people = ["Ann", "Bo", "Cy"]  # try adding "Di" and "Eve"

lineups = [[]]
for person in people:
    longer = []
    for lineup in lineups:
        for gap in range(len(lineup) + 1):
            longer.append(lineup[:gap] + [person] + lineup[gap:])
    lineups = longer
    print("with", person, "→", len(lineups), "lineups")

print("one of them:", lineups[-1])`,
        'Bring two more friends, `Di` and `Eve`.',
        '"Cy"]  ~> "Cy", "Di", "Eve"]  ',
        '120 lineups',
      ),
    ),
  ],
  252: [
    between(
      'How much does pruning save?',
      `The prices are sorted. As soon as one is too expensive, all the later ones are as well. One \`break\` cuts them off together, and the counter shows what that's worth.`,
      python(
        `
prices = [2, 3, 5, 7, 11, 13]
budget = 12
prune = False  # try True

calls = 0
def search(start, left, picked):
    global calls
    calls += 1
    if left == 0:
        print("  found", picked)
    for i in range(start, len(prices)):
        if prune and prices[i] > left:
            break  # the rest is even more expensive
        if left > 0:
            search(i + 1, left - prices[i], picked + [prices[i]])

search(0, budget, [])
print("calls:", calls)`,
        'Turn on `prune`. The solutions stay the same.',
        'prune = False  # try True ~> prune = True',
        '/calls: 1\\d$/',
      ),
    ),
  ],
  254: [
    between(
      'Only build what can still work',
      `Two rules are enough. You may open while brackets are left, and you may close while something is open. No wrong text is ever built, so there's nothing to throw away.`,
      python(
        `
pairs = 3  # try 4

results = []
def build(text, opened, closed):
    if len(text) == 2 * pairs:
        results.append(text)
        return
    if opened < pairs:
        build(text + "(", opened + 1, closed)
    if closed < opened:
        build(text + ")", opened, closed + 1)

build("", 0, 0)
print(results[:5])
print("valid:", len(results), "of", 2 ** (2 * pairs), "texts")`,
        'Use `4` pairs. The number of valid texts grows much more slowly than the number of all texts.',
        'pairs = 3  ~> pairs = 4  ',
        'valid: 14 of 256',
      ),
    ),
  ],
  257: [
    between(
      'The same question, asked a million times',
      `Without a notebook, the function answers the same small questions over and over. With one, it answers each of them once. Count the calls.`,
      js(
        `
const useNotebook = false // try true
const notebook = new Map()
let calls = 0

function routes(stairs) {
  calls += 1
  if (stairs <= 1) return 1
  if (useNotebook && notebook.has(stairs))
    return notebook.get(stairs)
  const answer = routes(stairs - 1) + routes(stairs - 2)
  notebook.set(stairs, answer)
  return answer
}

console.log('ways up 28 stairs:', routes(28))
console.log('calls:', calls)`,
        'Set `useNotebook` to `true`.',
        'useNotebook = false // try true ~> useNotebook = true',
        'calls: 55',
      ),
    ),
  ],
  258: [
    between(
      'Take it, or keep what you had',
      `For every house there are two choices. The program keeps the better one and moves on, so it never has to look back further than two houses.`,
      python(
        `
rewards = [2, 7, 9, 3, 1]  # try [5, 1, 1, 5]

before_last, last = 0, 0
for reward in rewards:
    take = before_last + reward
    leave = last
    choice = "take" if take > leave else "leave"
    print(reward, "→", choice, max(take, leave))
    before_last, last = last, max(take, leave)

print("best total:", last)`,
        'Try `[5, 1, 1, 5]`. Taking every other house would give you only 6.',
        '[2, 7, 9, 3, 1]  # try [5, 1, 1, 5] ~> [5, 1, 1, 5]',
        'best total: 10',
      ),
    ),
  ],
  259: [
    between(
      'When the cashier’s habit fails',
      `Always taking the largest coin feels right, and with real coins it mostly is. The table tries every coin for every amount, so it can't be fooled.`,
      python(
        `
coins = [1, 5, 10]  # try [1, 5, 6]
amount = 10

left, greedy = amount, []
for coin in sorted(coins, reverse=True):
    while left >= coin:
        greedy.append(coin)
        left -= coin

fewest = [0]
for a in range(1, amount + 1):
    fewest.append(1 + min(fewest[a - c] for c in coins if c <= a))

print("largest first:  ", greedy)
print("fewest possible:", fewest[amount])`,
        'Invent a country with coins of `[1, 5, 6]`. The habit now needs more coins than the table.',
        '[1, 5, 10]  # try [1, 5, 6] ~> [1, 5, 6]',
        'fewest possible: 2',
      ),
    ),
  ],
  260: [
    between(
      'Close a street on your way to school',
      `Each corner adds up the ways from above and from the left. A closed corner simply gets a 0, and the table takes care of all the consequences.`,
      python(
        `
rows, columns = 4, 5
closed = []  # try [(1, 1)]

ways = [[0] * columns for r in range(rows)]
for r in range(rows):
    for c in range(columns):
        if (r, c) in closed:
            continue
        if r == 0 and c == 0:
            ways[r][c] = 1
        if r > 0: ways[r][c] += ways[r - 1][c]
        if c > 0: ways[r][c] += ways[r][c - 1]

for row in ways:
    print(row)
print("ways to school:", ways[-1][-1])`,
        'Close the corner `(1, 1)`. More than half of all ways are gone.',
        'closed = []  # try [(1, 1)] ~> closed = [(1, 1)]',
        'ways to school: 15',
      ),
    ),
  ],
  262: [
    between(
      'How a computer finds what changed',
      `The table asks for every pair of beginnings: how many letters do they share in the same order? The same idea runs when Git shows you a changed file.`,
      python(
        `
old = "planet"
new = "plant"  # try "airplane"

rows = len(old) + 1
columns = len(new) + 1
table = [[0] * columns for r in range(rows)]
for r in range(1, rows):
    for c in range(1, columns):
        if old[r - 1] == new[c - 1]:
            table[r][c] = table[r - 1][c - 1] + 1
        else:
            table[r][c] = max(table[r - 1][c], table[r][c - 1])

shared = table[-1][-1]
print("letters in common, in order:", shared)
print("removed:", len(old) - shared)
print("added:  ", len(new) - shared)`,
        'Compare it with `airplane`.',
        '"plant"  # try "airplane" ~> "airplane"',
        'added:   3',
      ),
    ),
  ],
  263: [
    between(
      'Fill the table from the right end',
      `One row is enough for the whole suitcase, but the direction matters. From left to right, the same camera can be packed again and again.`,
      python(
        `
items = [("camera", 3, 50), ("book", 4, 40), ("shoes", 5, 60)]
limit = 9  # kilos
backward = False  # try True

best = [0] * (limit + 1)
for name, weight, value in items:
    spots = range(weight, limit + 1)
    if backward:
        spots = reversed(spots)
    for kilos in spots:
        best[kilos] = max(best[kilos],
                          best[kilos - weight] + value)
    print("after", name, best)
print("best value:", best[limit])`,
        'A value of 150 means three cameras, but you own one. Fill the row `backward`.',
        'backward = False  # try True ~> backward = True',
        'best value: 110',
      ),
    ),
  ],
  271: [
    between(
      'Where can the message be cut?',
      `A is 1, B is 2, and Z is 26. The last letter used one digit or two, so add the counts of both shorter messages. A zero can't stand alone.`,
      python(
        `
message = "226"  # try "2206"

ways = [1]  # one way to read nothing
for i in range(1, len(message) + 1):
    count = 0
    if message[i - 1] != "0":
        count += ways[i - 1]          # one digit
    if i > 1 and 10 <= int(message[i - 2:i]) <= 26:
        count += ways[i - 2]          # two digits
    ways.append(count)
    print(message[:i], "→", count, "way(s)")`,
        'Put a zero inside: `2206`. The 2 before it is no longer free.',
        '"226"  # try "2206" ~> "2206"',
        '2206 → 1 way(s)',
      ),
    ),
  ],
}
