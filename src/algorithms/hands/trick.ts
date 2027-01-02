import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  2983: [
    hands(
      'The card in the middle',
      'Think of a card, and say three times in which pile it is. The gray cards can’t be yours anymore.',
      sim(
        'alPiles',
        {},
        'Bring your card to the very *top* of the deck, in three rounds.',
        'spot=1 rounds>=3',
      ),
      'Where the pile goes decides where the card ends up. Nobody has to guess, and nobody has to be fast.',
    ),
    hands(
      'Does it work with every card?',
      'On stage, you see one card. A program can try all 21. Right now, it does the trick with two rounds.',
      python(
        `rounds = 2  # change this number

def one_round(deck, card):
    piles = [[deck[i] for i in range(p, 21, 3)] for p in range(3)]
    mine = [pile for pile in piles if card in pile][0]
    others = [pile for pile in piles if card not in pile]
    return others[0] + mine + others[1]

right = 0
for card in range(21):
    deck = list(range(21))
    for turn in range(rounds):
        deck = one_round(deck, card)
    if deck[10] == card:  # the place in the middle
        right += 1

print("It works for", right, "of 21 cards")`,
        'Some cards get there early. Find the number of rounds that’s enough for *all* of them.',
        'rounds = 2  # change this number ~> rounds = 3',
        'It works for 21 of 21 cards',
      ),
      'Two rounds would sometimes look like a great trick. That’s the kind of luck that Vesna doesn’t want.',
    ),
  ],
  2984: [
    hands(
      'Three helpers, one question',
      'Ines, Oskar and Pia all promise the same thing. Change the cards, and compare what they bring you.',
      sim('alPromise', {}, 'Find a deck for which all three say something *different*.', 'answers>=3'),
      'Ines counts cards, and Oskar counts different numbers. Both are honest. Pia has made a mistake, and only a few decks show it.',
    ),
    hands(
      'Write the promise down as code',
      'The second function checks the first one. Its lines are the promise: the answer is one of the cards, and no card is higher.',
      python(
        `def highest(cards):
    best = cards[0]  # try: cards[0] if cards else None
    for card in cards:
        if card > best:
            best = card
    return best

def promise_kept(cards):
    answer = highest(cards)
    if not cards:
        return answer is None  # no cards, no answer
    return answer in cards and all(answer >= c for c in cards)

for cards in [[4, 9, 2], [7], [5, 5], []]:
    print(cards, promise_kept(cards))`,
        'Three decks go well, and the empty one doesn’t. Take care of it.',
        'best = cards[0]  # try: cards[0] if cards else None ~> best = cards[0] if cards else None',
        '[] True',
      ),
      'The empty deck isn’t a silly question. Somebody will hand it over on a busy evening.',
    ),
  ],
  2985: [
    hands(
      'One hand, nine cards',
      'Turn over a card. Then decide: hold on to it, or put it back? You only have one hand.',
      sim(
        'alHighest',
        {},
        'End up with the highest card, and look at each one only *once*.',
        'sure=1 looks<=9',
      ),
      'You never had to remember all nine. One card in your hand was enough, because it stood for all the others.',
    ),
    hands(
      'How often does the best one change?',
      'Run it, and look at the numbers next to the lines. They say how often each line ran. Then move the slider below to watch it happen.',
      steps(
        `cards = deck(10)  # try: sorted(deck(10))

best = 0
for card in cards:
    if card > best:
        best = card

print("The highest is", best)`,
        'Line 6 only runs when the best card changes. Make it run for *every* card.',
        'cards = deck(10)  # try: sorted(deck(10)) ~> cards = sorted(deck(10))',
        'line 6 ran 10×',
      ),
      'Each card still gets one look, whatever the order. Only the number of changes depends on the deck.',
    ),
  ],
  2986: [
    hands(
      'The sentence that stays true',
      'Go step by step. Green means that the sentence below the cards is true right now.',
      sim(
        'alTrue',
        {},
        'Find a start and a set of numbers for which the sentence *breaks*.',
        'wrong>=1',
      ),
      'With playing cards, zero looked harmless. It was a mistake all along, and it waited for winter.',
    ),
    hands(
      'Let the program watch itself',
      '`assert` stops the program as soon as something isn’t true. So you can write the sentence right into the loop.',
      steps(
        `cards = [-4, -7, -2, -9]
best = 0  # try: cards[0]

for i in range(len(cards)):
    if cards[i] > best:
        best = cards[i]
    # the sentence that has to be true after each card
    assert best == max(cards[:i + 1]), "not true anymore"

print("best:", best)`,
        'The sentence breaks at the very first card. Give `best` a better start.',
        'best = 0  # try: cards[0] ~> best = cards[0]',
        'best: -2',
      ),
      'The mistake shows up where it happens, and not three pages later in a strange result.',
    ),
  ],
  2987: [
    hands(
      'The largest square',
      'Cut off as many squares as you can. Then do the same with the rest. Each round leaves something smaller.',
      sim(
        'alSquares',
        {},
        'Find a cloth, at most 21 feet long, that takes *six* rounds.',
        'rounds>=6 over=1',
      ),
      'The slowest cloths have sides like 21 and 13, or 13 and 8. Each of these numbers is the sum of the two before it.',
    ),
    hands(
      'Deal two at a time',
      'Seven cards, and every round takes two of them. This program doesn’t stop by itself, so the editor does it after 400,000 steps.',
      steps(
        `cards = 7
rounds = 0

while cards != 0:  # try: cards > 1
    cards = cards - 2
    rounds += 1

print("rounds:", rounds, "left:", cards)`,
        'Look at what happens after the last card. Then change the condition.',
        'while cards != 0:  # try: cards > 1 ~> while cards > 1:',
        'rounds: 3 left: 1',
      ),
      'The number did get smaller each time. It just jumped over the only place where the loop would have ended.',
    ),
  ],
  2988: [
    hands(
      'Break all three',
      'Three of Timo’s tricks, and one deck. Change the cards, and look for a deck that proves them wrong.',
      sim('alBreak', {}, 'Build *one* deck that breaks all three tricks.', 'broken>=3'),
      'You didn’t need hundreds of decks. You looked at how each trick works, and aimed for its weak spot.',
    ),
    hands(
      'Let the computer find it',
      'The program throws random decks at a quick trick and at a slow one. As soon as they disagree, it prints the deck.',
      python(
        `import random

def quick(cards):
    # try: cards = sorted(cards)
    return any(cards[i] == cards[i + 1]
               for i in range(len(cards) - 1))

def slow(cards):
    return any(cards.count(card) > 1 for card in cards)

def find_failure():
    for size in range(1, 6):  # small decks first
        for turn in range(200):
            cards = [random.randint(1, 9) for _ in range(size)]
            if quick(cards) != slow(cards):
                return cards

print("Broken by:", find_failure())`,
        'Two equal cards have to lie side by side, or the quick one misses them. Make sure that they do.',
        '# try: cards = sorted(cards) ~> cards = sorted(cards)',
        'Broken by: None',
      ),
      'Small decks come first, so the failure is always a tiny one. That makes it easy to understand.',
    ),
  ],
  2989: [
    hands(
      'Every pair of acts',
      'Eight acts, and two of them should fill exactly one hour. Watch the table, and then save some work.',
      sim(
        'alPairs',
        {},
        'Look at all pairs of *eight* acts with at most *28* looks.',
        'acts=8 looks<=28 over=1',
      ),
      'Half of the table is a mirror image, and the diagonal is no pair at all. It’s still every pair, in less than half the looks.',
    ),
    hands(
      'The judge knows the truth',
      'Think of a number up to 1,000. From three remainders, Vesna names it at once. Timo has copied the formula, with one wrong digit.',
      js(
        `function timo(by7, by11, by13) {
  // change 914 to 924
  return (715 * by7 + 364 * by11 + 914 * by13) % 1001
}

// The judge isn't clever. It tries all numbers.
function judge(by7, by11, by13) {
  for (let n = 0; n <= 1000; n++)
    if (n % 7 === by7 && n % 11 === by11 && n % 13 === by13)
      return n
}

let wrong = 0
for (let secret = 0; secret <= 1000; secret++) {
  const hints = [secret % 7, secret % 11, secret % 13]
  if (timo(...hints) !== judge(...hints)) wrong++
}
console.log('Timo is wrong', wrong, 'times out of 1001')`,
        'Correct the formula, and ask the judge again.',
        '914 * by13) ~> 924 * by13)',
        'Timo is wrong 0 times out of 1001',
      ),
      'You don’t have to understand the formula to trust it now. The judge has looked at every single number.',
    ),
  ],
  2990: [
    hands(
      'Which card is missing?',
      'Three ways, one promise. Watch how often each of them looks at a card, and how much it has to remember.',
      sim(
        'alMissing',
        {},
        'Find the missing card in a deck of *twelve*, with at most 11 looks and only *one* number to remember.',
        'cards=12 looks<=11 keeps<=1 found=1',
      ),
      'The sum doesn’t know which cards it has seen, and it doesn’t need to. What’s missing in the sum is the missing card.',
    ),
    hands(
      'Let two of them race',
      '`race` gives both functions larger and larger decks and counts every line that runs. The last card is missing each time.',
      steps(
        `def look_for_each(cards):
    for wanted in range(1, len(cards) + 2):
        found = False
        for card in cards:
            if card == wanted:
                found = True
        if not found:
            return wanted

def add_them_up(cards):
    missing = sum(range(1, len(cards) + 2))
    for card in cards:
        missing -= card
    return missing

sizes = [10, 20, 40, 80]  # try 160 as well
race({"look for each": look_for_each, "sum": add_them_up}, sizes)`,
        'Add a deck of `160` cards. What happens to the two lines?',
        'sizes = [10, 20, 40, 80]  # try 160 as well ~> sizes = [10, 20, 40, 80, 160]',
        '160 cards',
      ),
      'Twice the cards, twice the steps for the sum. The other one needs four times as many. Unit 2 is about exactly this.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
