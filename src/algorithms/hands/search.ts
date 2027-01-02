import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  2999: [
    hands(
      'The deck that learns',
      'Guests ask for cards, and Timo searches from the front each time. After that, the card can go somewhere else.',
      sim(
        'alRequests',
        {},
        'After at least *300* guests, get down to *3.6* looks on average.',
        'guests>=300 average<=3.6',
      ),
      'Still the plainest search there is. But what’s wanted often is in front now, and nobody had to sort anything.',
    ),
    hands(
      'Stop when you’ve found it',
      'This search finds the 9, and then goes on to the end as if nothing had happened.',
      steps(
        `cards = [4, 9, 2, 7, 1, 8, 5, 3, 6]
wanted = 9
place = None

for i in range(len(cards)):
    if cards[i] == wanted:
        place = i
        # add a line here: break

print("found at", place)`,
        'Put `break` into the last line of the loop, with the same space in front.',
        '# add a line here: break ~> break',
        'line 6 ran 2×',
      ),
      'The answer didn’t change, and seven looks are gone. That’s the difference between the average and the worst case.',
    ),
  ],
  3000: [
    hands(
      'Thirty-one cards, face down',
      'The cards are in order, but you can’t see them. Each card that you turn over makes others impossible.',
      sim('alHalf', {}, 'Find the wanted card with at most *five* looks.', 'found=1 looks<=5'),
      'Always take the middle of what’s left: 31, 15, 7, 3, 1. Five looks are enough for any card in this deck, not only for this one.',
    ),
    hands(
      'Watch the two fingers',
      '`low` and `high` are the two fingers. Everything outside is out. Right now, the search looks at the *first* card that’s left.',
      steps(
        `cards = [3, 8, 12, 17, 21, 30, 44, 52, 60, 75, 81]
wanted = 75
low, high = 0, len(cards) - 1
looks = 0

while low <= high:
    middle = low  # change to: (low + high) // 2
    looks += 1
    lay(cards, hot=[middle], low=low, high=high)
    if cards[middle] == wanted:
        break
    if cards[middle] < wanted:
        low = middle + 1
    else:
        high = middle - 1

print("found at", middle, "after", looks, "looks")`,
        'Look into the *middle* instead, and see how the pictures change.',
        'middle = low  # change to: (low + high) // 2 ~> middle = (low + high) // 2',
        'after 3 looks',
      ),
      'With `middle = low`, it was the plain search from before, in a complicated costume. The middle is the whole trick.',
    ),
  ],
  3001: [
    hands(
      'One sign decides',
      'Two small choices in the code, and seven cards. Most combinations look right at first.',
      sim('alOff', {}, 'Find a combination and a card for which the search *never* ends.', 'stuck=1'),
      'When two cards are left, the middle *is* the lower one. If low moves to the middle, it doesn’t move at all.',
    ),
    hands(
      'Try every card',
      'The fastest way to find such a mistake: look for each card once, and print the ones that the search claims not to have.',
      python(
        `cards = [3, 8, 12, 17, 21, 30, 44]

def find(wanted):
    low, high = 0, len(cards) - 1
    while low < high:  # try: low <= high
        middle = (low + high) // 2
        if cards[middle] == wanted:
            return middle
        if cards[middle] < wanted:
            low = middle + 1
        else:
            high = middle - 1
    return None

missed = [card for card in cards if find(card) is None]
print("Missed:", missed)`,
        'Four of seven cards get lost. One sign brings them all back.',
        'while low < high:  # try: low <= high ~> while low <= high:',
        'Missed: []',
      ),
      'If only one card is left, low and high are equal. That card still wants to be looked at.',
    ),
  ],
  3002: [
    hands(
      'The first of many sevens',
      'This deck has four sevens. Choose what you’re looking for, and watch where the two ends meet.',
      sim(
        'alFirst',
        {},
        'Find the place where the sevens *end*, so the first card after them.',
        'place=10 over=1',
      ),
      'Instead of “is this it?”, the search asked “left or right?”. That question always has an answer, even for cards that aren’t there.',
    ),
    hands(
      'How many sevens?',
      'You don’t have to count them. Two searches find the first place and the place after the last one. The difference is the number.',
      js(
        `const cards = [2, 3, 4, 4, 5, 7, 7, 7, 7, 9, 9, 10]

// The first place whose card doesn't belong to the left
function border(belongsLeft) {
  let low = 0, high = cards.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (belongsLeft(cards[middle])) low = middle + 1
    else high = middle
  }
  return low
}

const start = border(card => card < 7)
const end = border(card => card < 7)  // try <=
console.log('from', start, 'to', end)
console.log('sevens:', end - start)`,
        'Both searches ask the same question. Let the second one count the sevens as “left.”',
        'const end = border(card => card < 7)  // try <= ~> const end = border(card => card <= 7)',
        'sevens: 4',
      ),
      'With a million sevens in a row, it would still be about forty looks. Counting would be a million.',
    ),
  ],
  3003: [
    hands(
      'How large a van?',
      'Twelve trunks go to the next town, in this order, in at most four trips. A smaller van is cheaper. Which one is just large enough?',
      sim(
        'alVan',
        {},
        'Find the smallest van, and know for sure, with at most *seven* tries.',
        'open=0 tries<=7',
      ),
      'You never calculated the answer. You only checked guesses, and each check threw away half of the sizes.',
    ),
    hands(
      'Let it guess',
      '`trips_with` answers the easy question: how many trips with *this* van? The loop at the bottom turns that into the hard answer.',
      python(
        `trunks = [7, 3, 9, 4, 6, 8, 2, 7, 5, 9, 3, 6]
allowed = 4  # try 3

def trips_with(size):
    trips, free = 1, size
    for trunk in trunks:
        if trunk > free:
            trips, free = trips + 1, size
        free -= trunk
    return trips

low, high = max(trunks), sum(trunks)
while low < high:
    middle = (low + high) // 2
    if trips_with(middle) <= allowed:
        high = middle     # enough, maybe less will do
    else:
        low = middle + 1  # too small
print("smallest van:", low)`,
        'What if there’s only time for *three* trips?',
        'allowed = 4  # try 3 ~> allowed = 3',
        'smallest van: 23',
      ),
      'The search starts at the heaviest trunk, because a smaller van couldn’t even carry that one.',
    ),
  ],
  3004: [
    hands(
      'A mountain in the fog',
      'Fourteen places, and you see two of them at a time. You’re looking for *a* peak, not for the highest one.',
      sim('alPeak', {}, 'Find a peak with at most *four* looks.', 'peak=1 looks<=4'),
      'The heights are in no order at all. Halving still worked, because one half always had to contain a peak.',
    ),
    hands(
      'Always uphill',
      'The program only ever compares two neighbors. Then it goes to the side where it’s higher.',
      steps(
        `heights = deck(15)  # try deck(150)
low, high = 0, len(heights) - 1
looks = 0

while low < high:
    middle = (low + high) // 2
    looks += 1
    if heights[middle] < heights[middle + 1]:
        low = middle + 1  # it goes up on the right
    else:
        high = middle

print("peak at", low, "height", heights[low])
print("after", looks, "looks")`,
        'Ten times as many places. How many more looks does that take?',
        'heights = deck(15)  # try deck(150) ~> heights = deck(150)',
        '/after [78] looks/',
      ),
      'To find the *highest* place, you’d have to look at all 150. Ask for less, and you’ll sometimes get it almost for free.',
    ),
  ],
  3005: [
    hands(
      'Double your stride',
      'Somewhere in a million cards is the one you want. First run with longer and longer strides, then search between the last two.',
      sim(
        'alStride',
        {},
        'Find a place where halving the *whole* million from the start would have been better.',
        'worse=1',
      ),
      'Up to about place 1,000, the long strides win. They pay off whenever the thing you want is probably close.',
    ),
    hands(
      'The newest entry',
      'The guest book has 200,000 entries, newest first. Somebody asks for one that’s only a few pages back.',
      python(
        `place = 300  # try 150000
pages = 200_000
looks = 0

step = 1
while step < place:  # too short? Double it
    step *= 2
    looks += 1
low, high = step // 2, min(step, pages)
while low < high:    # now halve what's in between
    middle = (low + high) // 2
    looks += 1
    if middle < place:
        low = middle + 1
    else:
        high = middle

print("found", low, "after", looks, "looks")
print("one by one:", place)`,
        'Nine doublings and eight halvings. Now look for a very *old* entry.',
        'place = 300  # try 150000 ~> place = 150000',
        'found 150000 after 34 looks',
      ),
      'The number of entries never mattered. This also works for a list that has no end, or none that you know of.',
    ),
  ],
  3006: [
    hands(
      'Against somebody who stalls',
      'Mark some cards, and ask whether it’s one of them. Vesna hasn’t decided yet, and always picks the answer that helps you least.',
      sim(
        'alAsk',
        {},
        'Get down to a single card with at most *four* questions.',
        'left=1 questions<=4',
      ),
      'Ask about half of them, and both answers are equally good for you. Nobody can stall against that, and nobody needs fewer than four.',
    ),
    hands(
      'How many questions does it take?',
      'The program plays Vesna’s part and gives the worst answer each time. You decide how the questions divide the cards.',
      steps(
        `def questions_needed(cards, share):
    questions = 0
    while cards > 1:
        asked_about = max(1, int(cards * share))
        # the worst answer keeps the larger part
        cards = max(asked_about, cards - asked_about)
        questions += 1
    return questions

share = 0.1  # try 0.5
for cards in [16, 1000, 1000000]:
    print(cards, "cards:", questions_needed(cards, share))`,
        'Asking about a tenth is a bad habit. Ask about *half*.',
        'share = 0.1  # try 0.5 ~> share = 0.5',
        '1000000 cards: 20',
      ),
      'Twenty questions are enough for a million cards. With nineteen, there are only 524,288 different patterns of yes and no.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
