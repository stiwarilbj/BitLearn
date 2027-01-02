import { hands, sim, type Page } from '../../read/model.ts'
import { js, steps } from '../../run/model.ts'

export default {
  3031: [
    hands(
      'The one that decides',
      'Choose a card. Smaller ones move to the left of the edge, and at the end, your card goes right there.',
      sim(
        'alPart',
        {},
        'Find the card that splits this deck *in the middle*, and play it to the end.',
        'over=1 place=5',
      ),
      'Eight looks, whichever card you choose. But only with the 5, both sides get four cards.',
    ),
    hands(
      'The last move is missing',
      'The last card decides, and the loop sorts the others around the edge. Look at where the 5 is in the end.',
      steps(
        `def split(cards):
    pivot = cards[-1]
    edge = 0
    for i in range(len(cards) - 1):
        if cards[i] < pivot:
            cards[i], cards[edge] = cards[edge], cards[i]
            edge += 1
        lay(cards, edge=edge, i=i)
    last = len(cards) - 1  # try: edge
    cards[-1], cards[last] = cards[last], cards[-1]
    return cards

print(split([7, 2, 9, 4, 1, 8, 3, 6, 5]))`,
        'Swap the 5 with the card at the edge.',
        'last = len(cards) - 1  # try: edge ~> last = edge',
        '[2, 4, 1, 3, 5, 8, 7, 6, 9]',
      ),
      'The card at the edge is the first large one. So it’s fine for it to go to the end, and the 5 is home.',
    ),
  ],
  3032: [
    hands(
      'Seven cards, ten looks',
      'Tap a card, and it splits the pile that it’s in. Cards without a partner are in their place, too.',
      sim('alQuick', {}, 'Get all seven in order with only *ten* looks.', 'done=1 looks<=10'),
      'The middle of each pile is the best choice. The edges are the worst: try it with the 1, the 2, the 3 and so on.',
    ),
    hands(
      'Where did the twins go?',
      'It looks so short and so right. But seven cards go in. Count how many come out.',
      steps(
        `def quick(cards):
    if len(cards) <= 1:
        return cards
    pivot = cards[0]
    rest = cards[1:]
    small = [c for c in rest if c < pivot]
    large = [c for c in rest if c > pivot]  # try: >=
    return quick(small) + [pivot] + quick(large)

result = quick([4, 2, 6, 2, 7, 4, 1])
print(len(result), "cards:", result)`,
        'Cards that are equal to the pivot have to go somewhere. Send them to the right.',
        'if c > pivot]  # try: >= ~> if c >= pivot]',
        '7 cards: [1, 2, 2, 4, 4, 6, 7]',
      ),
      'Every card needs exactly one place to go. With < and >, the second 4 and the second 2 had none.',
    ),
  ],
  3033: [
    hands(
      'The worst deck of all',
      'Each bar is a pile, and each row is a floor. Short buildings are good.',
      sim(
        'alUnlucky',
        {},
        'Find a deck for which *every* card gets compared with every other card.',
        'looks>=496',
      ),
      'A deck in order, of all things. Now let the card in the middle decide, and the same deck becomes the easiest one.',
    ),
    hands(
      'Twice the cards, four times the steps',
      'This deck is in order already. Look at how the steps grow when the number of cards doubles.',
      steps(
        `def quick(cards):
    if len(cards) <= 1:
        return cards
    pivot = cards[0]  # try: cards[len(cards) // 2]
    looks.extend(cards)
    small = [c for c in cards if c < pivot]
    large = [c for c in cards if c > pivot]
    return quick(small) + [pivot] + quick(large)

for size in (20, 40, 80):
    looks = []
    quick(list(range(size)))
    print(size, "cards:", len(looks), "looks")`,
        'Let the card in the middle decide.',
        'pivot = cards[0]  # try: cards[len(cards) // 2] ~> pivot = cards[len(cards) // 2]',
        '/80 cards: [3-5]\\d\\d looks/',
      ),
      'From more than 3,000 down to about 400. And one careless choice was all it took to get there.',
    ),
  ],
  3034: [
    hands(
      'Nine thousand shuffles',
      'Three cards have six possible orders. Shuffle many times, and count how often you get each one.',
      sim(
        'alShuffle',
        {},
        'Find the way to shuffle that’s *fair*, and prove it with 9,000 shuffles.',
        'shuffles>=9000 uneven<=115',
      ),
      'Both look random. Only one of them is fair, and you’d never notice without counting.',
    ),
    hands(
      'Every path, once',
      'No dice here. This program follows *every* possible shuffle, and counts where each one ends.',
      js(
        `const counts = {}
function shuffle(cards, i) {
  if (i === 3) {
    const order = cards.join('')
    counts[order] = (counts[order] || 0) + 1
    return
  }
  let k = 0 // try: i
  for (; k < 3; k++) {
    const next = [...cards]
    next[i] = cards[k]
    next[k] = cards[i]
    shuffle(next, i + 1)
  }
}
shuffle(['A', 'K', 'Q'], 0)
for (const order in counts) console.log(order, counts[order])`,
        'Only swap with a place that isn’t finished yet.',
        'let k = 0 // try: i ~> let k = i',
        '/AKQ 1/',
      ),
      'With 27 paths and 6 orders, it can’t be fair: 27 doesn’t divide by 6. With 3 · 2 · 1 paths, each order has exactly one.',
    ),
  ],
  3035: [
    hands(
      'The same deck, a hundred times',
      'A deck with 100 cards that’s in order already, sorted again and again.',
      sim(
        'alDice',
        {},
        'Sort it 100 times, with fewer than *700* looks on average.',
        'runs>=100 average<=700',
      ),
      'You can’t predict a single evening. But you can predict all of them together.',
    ),
    hands(
      'The same deck, five evenings',
      'The card in front decides, and the deck is in order. Five times the same bad evening.',
      steps(
        `from random import choice

def quick(cards):
    if len(cards) <= 1:
        return cards
    pivot = cards[0]  # try: choice(cards)
    looks.extend(cards)
    small = [c for c in cards if c < pivot]
    large = [c for c in cards if c > pivot]
    return quick(small) + [pivot] + quick(large)

for evening in range(5):
    looks = []
    quick(list(range(90)))
    print("evening", evening + 1, "looks", len(looks))`,
        'Let a random card decide. Then run it a few more times.',
        'pivot = cards[0]  # try: choice(cards) ~> pivot = choice(cards)',
        '/evening 5 looks [2-9]\\d\\d(?!\\d)/',
      ),
      'New numbers each time, and all of them small. Nobody can bring you a deck that’s always bad.',
    ),
  ],
  3036: [
    hands(
      'Two piles or three?',
      'Fourteen cards, but they only say 1, 2 or 3. Green cards are in their place for good.',
      sim('alFlag', {}, 'Get them in order with fewer than *20* looks.', 'over=1 looks<=19'),
      'With a pile for the equal ones, a whole group gets home at once. Nobody has to look at them again.',
    ),
    hands(
      'The card nobody looked at',
      'Three markers on one list: small ones before `low`, large ones after `high`. And still, something’s in the wrong place.',
      steps(
        `def three(cards, middle):
    low, i, high = 0, 0, len(cards) - 1
    while i <= high:
        card = cards[i]
        if card < middle:
            cards[i], cards[low] = cards[low], card
            low, i = low + 1, i + 1
        elif card > middle:
            cards[i], cards[high] = cards[high], card
            high, i = high - 1, i + 1  # try: high - 1, i
        else:
            i = i + 1
        lay(cards, low=low, i=i, high=high)
    return cards

print(three([2, 3, 1, 3, 2, 1, 3, 1, 2], 2))`,
        'A new card just came over from the right. Don’t step past it.',
        'high, i = high - 1, i + 1  # try: high - 1, i ~> high, i = high - 1, i',
        '[1, 1, 1, 2, 2, 2, 3, 3, 3]',
      ),
      'What comes from `low` has been looked at before. What comes from `high` hasn’t. That’s the whole difference.',
    ),
  ],
  3037: [
    hands(
      'Cards, face down',
      'If these fifteen cards were in order, which one would be in place 8? Tap a card, and it goes to its own place.',
      sim('alPick', {}, 'Find the card that belongs in place *8*.', 'found=1'),
      'You threw away one side each time, and never touched it again. That’s why it’s so much less work than sorting.',
    ),
    hands(
      'The wrong fifth',
      'The fifth smallest card is wanted. Look at the list in order, and compare.',
      steps(
        `def pick(cards, place):
    pivot = cards[0]
    small = [c for c in cards if c < pivot]
    large = [c for c in cards if c > pivot]
    if place <= len(small):
        return pick(small, place)
    if place == len(small) + 1:
        return pivot
    left = 0  # try: len(small) + 1
    return pick(large, place - left)

cards = [30, 80, 10, 50, 70, 20, 90, 60, 40]
print("in order:", sorted(cards))
print("the fifth one is", pick(cards, 5))`,
        'On the right side, the fifth card isn’t the fifth anymore. Count the ones you left behind.',
        'left = 0  # try: len(small) + 1 ~> left = len(small) + 1',
        'the fifth one is 50',
      ),
      'Three cards stayed behind: 10, 20 and 30. So the fifth of all is the second one on the right.',
    ),
  ],
  3038: [
    hands(
      'Somebody is watching',
      'This is the bad deck again, with 64 cards, and the first card still decides.',
      sim(
        'alGuard',
        {},
        'Keep *the first card* as the one that decides, and still stay under *1,000* looks with this deck.',
        'first=1 bad=1 looks<=1000',
      ),
      'You don’t have to prevent every unlucky day. It’s enough if somebody notices in time and has a plan B.',
    ),
    hands(
      'The middle of the middles',
      'Groups of five, the middle of each, and then the middle of those. This splits 20 decks. How small is the smaller side, at worst?',
      steps(
        `def middle(cards):
    return sorted(cards)[len(cards) // 2]

def good(cards):
    if len(cards) <= 5:
        return middle(cards)
    fives = [cards[i:i + 5] for i in range(0, len(cards), 5)]
    return good([middle(five) for five in fives])

worst = 125
for seed in range(1, 21):
    cards = deck(125, seed)
    pivot = cards[0]  # try: good(cards)
    worst = min(worst, pivot - 1, 125 - pivot)
print("at worst, a side with", worst, "cards")`,
        'Use the middle of the middles.',
        'pivot = cards[0]  # try: good(cards) ~> pivot = good(cards)',
        '/a side with [3-6]\\d cards/',
      ),
      'It can’t go below 26, whatever the deck: three of five cards, in three of five groups, three times in a row. And 3 · 3 · 3 is 27, with the pivot itself.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
