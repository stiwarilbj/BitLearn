import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3023: [
    hands(
      'Always one of two cards',
      'Two piles, each in order. Build one pile in order out of them. You can only take a front card.',
      sim('alMerge', {}, 'Get all nine cards together, in order.', 'done=1 wrong=0'),
      'You never had to search. The smallest card that’s left is always one of the two in front.',
    ),
    hands(
      'Something got lost',
      'This merge stops as soon as one pile is empty. Count the cards in the result.',
      steps(
        `def merge(left, right):
    together = []
    while left and right:
        if left[0] <= right[0]:
            together.append(left.pop(0))
        else:
            together.append(right.pop(0))
    return together  # try: together + left + right

pile = merge([2, 5, 6], [1, 3, 4, 8, 9])
lay(pile, note="merged")
print(len(pile), "cards:", pile)`,
        'Put what’s left in the piles behind the result.',
        'return together  # try: together + left + right ~> return together + left + right',
        '8 cards',
      ),
      'One of the two is empty, so adding it changes nothing. The other one is in order already, and every card in it is large enough.',
    ),
  ],
  3024: [
    hands(
      'A deck falls apart',
      'Each box is a pile of cards. It gets split until there are only single cards. Then everything comes back up, in order.',
      sim(
        'alSplit',
        {},
        'Find a deck that needs only *twelve* comparisons, and play it to the end.',
        'over=1 looks<=12',
      ),
      'Between 12 and 17 comparisons, whatever the deck. There’s no bad day for this sort, and hardly a good one.',
    ),
    hands(
      'The whole sort in twelve lines',
      'If there’s at most one card, it’s done. Otherwise, sort both halves and merge them. One comparison decides about the order.',
      steps(
        `def merge_sort(cards):
    if len(cards) <= 1:
        return cards
    middle = len(cards) // 2
    left = merge_sort(cards[:middle])
    right = merge_sort(cards[middle:])
    together = []
    while left and right:
        if left[0] <= right[0]:  # try: >=
            together.append(left.pop(0))
        else:
            together.append(right.pop(0))
    return together + left + right

print(merge_sort([5, 2, 7, 1, 8, 3, 6, 4]))`,
        'Turn one sign around. What do you get?',
        'left[0] <= right[0]:  # try: >= ~> left[0] >= right[0]:',
        '[8, 7, 6, 5, 4, 3, 2, 1]',
      ),
      'Largest first. The splitting never looks at a card at all. Every decision is made while merging.',
    ),
  ],
  3025: [
    hands(
      'Cut it badly',
      'Each row is a floor of the recursion, and each bar is a piece. Halves are the best cut. How much does a bad one cost?',
      sim(
        'alFloors',
        {},
        'Find a cut that makes *at least 1.8 times* as much work as halves.',
        'work>=690',
      ),
      'You had to go up to 90 to 10. Each floor still has at most 64 cards, and the number of floors grows slowly.',
    ),
    hands(
      'Add up the floors',
      'The program doesn’t sort anything. It only writes down how many cards get touched on each floor.',
      steps(
        `work = {}

def split(size, floor):
    if size <= 1:
        return
    work[floor] = work.get(floor, 0) + size
    small = max(1, size // 2)  # try: size // 4
    split(small, floor + 1)
    split(size - small, floor + 1)

split(64, 1)
for floor in sorted(work):
    print("floor", floor, "·", work[floor], "cards")
print("total:", sum(work.values()))`,
        'Cut off a quarter instead of a half, and compare the floors and the total.',
        'size // 2)  # try: size // 4 ~> size // 4)',
        '/total: 4[3-9]\\d/',
      ),
      'More floors, and the lower ones are only partly filled. The total hardly changes.',
    ),
  ],
  3026: [
    hands(
      'Use what’s there',
      'Three lists, already in order, lie one behind the other. Neighbors with different colors get merged, round after round.',
      sim('alRuns', {}, 'Get this deck in order with only *two* rounds.', 'over=1 rounds<=2'),
      'Real data is rarely a complete mess. A new list gets added to an old one, or two files get joined. Whoever notices that has less to do.',
    ),
    hands(
      'A loop that doubles',
      'No recursion. First, it merges single cards, then pairs, then fours. But this deck already has fours in it.',
      steps(
        `def merge(left, right):
    together = []
    while left and right:
        pile = left if left[0] <= right[0] else right
        together.append(pile.pop(0))
    return together + left + right

cards = [3, 7, 9, 14, 1, 4, 8, 15, 2, 5, 6, 12, 10, 11, 13, 16]
width = 1  # try: 4
rounds = 0
while width < len(cards):
    for i in range(0, len(cards), 2 * width):
        left = cards[i:i + width]
        right = cards[i + width:i + 2 * width]
        cards[i:i + 2 * width] = merge(left, right)
    width *= 2
    rounds += 1
    print("pieces of", width, cards)
print(rounds, "rounds")`,
        'Every four cards are in order from the start. So begin with a width of 4.',
        'width = 1  # try: 4 ~> width = 4',
        '2 rounds',
      ),
      'Two of the four rounds are gone. If you’re wrong about the fours, though, the result is wrong, too.',
    ),
  ],
  3027: [
    hands(
      'Who likes the same songs?',
      'Ana has ranked eight songs from 1 to 8. Three friends have ranked them, too. While their lists get sorted, the program counts the pairs that differ.',
      sim(
        'alTaste',
        {},
        'Find the friend who disagrees with Ana about *fewer than five* pairs.',
        'over=1 pairs<=4',
      ),
      'When a number jumps over four others, that’s four pairs, counted in one step. That’s where the speed comes from.',
    ),
    hands(
      'One line that counts',
      'It’s the sort from before. When a card from the right goes first, it was behind *all* cards that are still on the left.',
      steps(
        `jumps = 0

def sort(cards):
    global jumps
    if len(cards) <= 1:
        return cards
    middle = len(cards) // 2
    left, right = sort(cards[:middle]), sort(cards[middle:])
    together = []
    while left and right:
        if left[0] <= right[0]:
            together.append(left.pop(0))
        else:
            together.append(right.pop(0))
            jumps += 1  # change to: len(left)
    return together + left + right

print(sort([5, 4, 3, 2, 1]), "pairs:", jumps)`,
        'The deck is backward, so all ten pairs are the wrong way around. Count all the cards that get passed.',
        'jumps += 1  # change to: len(left) ~> jumps += len(left)',
        'pairs: 10',
      ),
      'The sort didn’t get slower. You’ve counted up to n²/2 pairs in n · log n steps, because you never touched them one by one.',
    ),
  ],
  3028: [
    hands(
      'One less on every floor',
      'To multiply two long numbers, cut both in half, and multiply the halves. Each bar shows how many multiplications a floor has.',
      sim(
        'alThree',
        {},
        'Multiply numbers with *1,024* digits, using fewer than *100,000* small multiplications.',
        'digits=1024 small<=99999',
      ),
      'With one digit, there’s no difference. With a thousand digits, it’s a factor of 18, and it keeps growing.',
    ),
    hands(
      'Karatsuba’s trick, for real',
      'The function multiplies by cutting both numbers. `small` counts how often two single digits meet.',
      python(
        `small = 0

def times(x, y):
    global small
    if x < 10 or y < 10:
        small += 1
        return x * y
    cut = 10 ** (max(len(str(x)), len(str(y))) // 2)
    a, b = x // cut, x % cut
    c, d = y // cut, y % cut
    high, low = times(a, c), times(b, d)
    cross = times(a, d) + times(b, c)  # change this line
    return high * cut * cut + cross * cut + low

print(times(12345678, 87654321))
print("small multiplications:", small)`,
        'Replace the two calls in `cross` with one: `times(a + b, c + d) - high - low`.',
        'times(a, d) + times(b, c)  # change this line ~> times(a + b, c + d) - high - low',
        '/1082152022374638[\\s\\S]*: [3-5]\\d$/',
      ),
      'The same sixteen digits, with fewer multiplications. The additions got a few more, but those are cheap.',
    ),
  ],
  3029: [
    hands(
      'Top, bottom, or all of them',
      'A recursion calls itself a few times with half the size. On top of that, each call has some work of its own.',
      sim(
        'alMaster',
        {},
        'With *four* calls, find the amount of own work for which every floor does the same.',
        'calls=4 same=1',
      ),
      'Four pieces of half the size: if the own work is n², each piece costs a quarter. Four quarters are a whole, on every floor.',
    ),
    hands(
      'Double the size, and look',
      '`work` adds up everything that a recursion does. The last column says how much it grows when the size doubles.',
      js(
        `const calls = 2 // try: 4, 1 or 3

function work(size) {
  if (size <= 1) return 1
  return calls * work(size / 2) + size
}

let before = work(64)
for (let size = 128; size <= 1024; size *= 2) {
  const now = work(size)
  const growth = (now / before).toFixed(2)
  console.log('size ' + size, '·', now + ' steps', '· × ' + growth)
  before = now
}`,
        'Change the number of calls. For which one does the work grow four times when the size doubles?',
        'const calls = 2 // try: 4, 1 or 3 ~> const calls = 4',
        '/× (4|3\\.99|4\\.00)/',
      ),
      'With four calls, it’s about × 4, so n². With two, a little above × 2, so n · log n. You can read the family from the growth.',
    ),
  ],
  3030: [
    hands(
      'Don’t forget the strip',
      'Cut the sky, and find the closest two stars on each side. Then look at the pairs across the cut, but only within the yellow strip.',
      sim(
        'alStars',
        {},
        'Find a cut that goes right *between* the two closest stars.',
        'across=1 looks<=120',
      ),
      'If a pair across the cut wants to win, both stars have to be closer to the cut than the best distance so far. So nearly all of them are out.',
    ),
    hands(
      'Stop when it’s too far',
      'The stars are sorted from left to right. The program compares each star with all stars to its right.',
      python(
        `stars = [(6, 30), (12, 72), (17, 14), (21, 50), (26, 84),
         (31, 33), (35, 62), (44, 78), (48, 45), (53, 47),
         (61, 70), (65, 30), (74, 88), (83, 66), (94, 76)]
best, looks = 1000, 0

for i in range(len(stars)):
    for k in range(i + 1, len(stars)):
        across = stars[k][0] - stars[i][0]
        up = stars[k][1] - stars[i][1]
        # add a line here: if across >= best: break
        looks += 1
        distance = (across ** 2 + up ** 2) ** 0.5
        best = min(best, distance)

print("closest:", round(best, 2), "with", looks, "looks")`,
        'If a star is too far to the right already, all the ones behind it are, too.',
        '# add a line here: if across >= best: break ~> if across >= best: break',
        '/closest: 5.39 with [2-5]\\d looks/',
      ),
      'The same answer, with about a quarter of the looks. The more stars there are, the more you save.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
