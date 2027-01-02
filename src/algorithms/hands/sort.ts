import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3007: [
    hands(
      'A wish that fits nowhere',
      'Four acts, and for each pair, a wish who should go on first. A green “before” means that the act on the left goes on before the one above.',
      sim('alOrder', {}, 'Turn wishes around until there’s *no* order that fits them all.', 'ring=1'),
      'One circle of three is enough. No clever algorithm can sort these four, because there’s nothing to find.',
    ),
    hands(
      'Ten comes before two?',
      'These prices came out of a text file, so each one is a piece of text. They’ve been sorted like words in a dictionary.',
      python(
        `prices = ["9", "10", "2", "100", "30"]

in_order = sorted(prices)  # try: sorted(prices, key=int)

for price in in_order:
    print(price)

print("cheapest:", in_order[0])`,
        'Sort by the number that the text stands for: `sorted(prices, key=int)`.',
        'sorted(prices)  # try: sorted(prices, key=int) ~> sorted(prices, key=int)',
        'cheapest: 2',
      ),
      'The sorting was never wrong. It followed the order that it was given. So always ask first: in order *of what*?',
    ),
  ],
  3008: [
    hands(
      'Take the smallest, every time',
      'Each round looks at all the cards that are left, and brings the smallest one to the front of them.',
      sim(
        'alSelect',
        {},
        'Play it to the end with a deck that needs *no swap at all*. Keep an eye on the looks.',
        'over=1 swaps=0',
      ),
      'Always 28 looks, even if there was nothing to do. This sort never notices that it’s finished.',
    ),
    hands(
      'Only the first three, please',
      'The program sorts all twelve cards. But we only want to know the three smallest ones.',
      steps(
        `cards = [8, 3, 12, 6, 1, 10, 4, 11, 2, 9, 5, 7]
rounds = len(cards)  # try: 3

for start in range(rounds):
    smallest = start
    for i in range(start + 1, len(cards)):
        if cards[i] < cards[smallest]:
            smallest = i
    cards[start], cards[smallest] = cards[smallest], cards[start]
    lay(cards, done=range(start + 1))

print("first three:", cards[0], cards[1], cards[2])`,
        'Do only as many rounds as you need, and compare the number of steps.',
        'rounds = len(cards)  # try: 3 ~> rounds = 3',
        'line 6 ran 30×',
      ),
      'After three rounds, the first three are final. You didn’t have to sort the rest to know that.',
    ),
  ],
  3009: [
    hands(
      'The card in your hand',
      'Everything left of the yellow card is in order. Slide it to the left until it fits, and then leave it there.',
      sim('alInsert', {}, 'Get all eight cards in order.', 'sorted=1'),
      'Fifteen moves, if you never slid too far. In the lesson after next, you’ll see that this number was fixed before you even started.',
    ),
    hands(
      'A deck that’s almost done',
      '`race` runs the sort with larger and larger decks and counts the steps. Right now, it gets well-mixed decks.',
      steps(
        `def insert_all(cards):
    for i in range(1, len(cards)):
        k = i
        while k > 0 and cards[k - 1] > cards[k]:
            cards[k - 1], cards[k] = cards[k], cards[k - 1]
            k -= 1

def nearly(n):
    cards = list(range(n))
    cards[2], cards[5] = cards[5], cards[2]
    return cards

race({"insert": insert_all}, cards=deck)  # change to: nearly`,
        'Race with decks in which only two cards are in the wrong place.',
        'cards=deck)  # change to: nearly ~> cards=nearly)',
        '/80 cards [23]\\d\\d steps/',
      ),
      'The curve turned into a line. The same lines of code are slow for a mess and quick for a deck that’s nearly in order.',
    ),
  ],
  3010: [
    hands(
      'A small card at the very end',
      'Seven cards are fine, and the 1 is last. Each round goes from left to right and swaps neighbors that are the wrong way around.',
      sim('alBubble', {}, 'Get it in order with at most *three* rounds.', 'over=1 rounds<=3'),
      'Going right, large cards get carried along, and small ones move one place per round. Going left, it’s the other way around.',
    ),
    hands(
      'Notice when you’re done',
      'This version does nine rounds, whatever happens. The variable `moved` knows better, but nobody asks it.',
      steps(
        `cards = [2, 1, 3, 4, 6, 5, 7, 8, 10, 9]
rounds = 0

for turn in range(len(cards) - 1):
    moved = False
    rounds += 1
    for i in range(len(cards) - 1):
        if cards[i] > cards[i + 1]:
            cards[i], cards[i + 1] = cards[i + 1], cards[i]
            moved = True
    # add a line here: if not moved: break

print(cards)
print("rounds:", rounds)`,
        'Stop as soon as a whole round didn’t move anything.',
        '# add a line here: if not moved: break ~> if not moved: break',
        'rounds: 2',
      ),
      'A round without a swap is a proof: every card is at most as large as the one on its right. So you’re done.',
    ),
  ],
  3011: [
    hands(
      'Make a mess on purpose',
      'Each card has a line to the place where it belongs. Two lines cross if their cards are the wrong way around.',
      sim('alMess', {}, 'Swap neighbors until there are *ten* crossings.', 'crossings=10'),
      'Ten swaps, if each of them made it worse. You can’t create a mess any faster than that, and you can’t clean it up any faster either.',
    ),
    hands(
      'Two numbers that always agree',
      '`crossings` looks at every pair of cards. `swaps` counts what sorting by neighbors really does.',
      steps(
        `cards = [2, 1, 4, 3, 5]  # try: [5, 4, 3, 2, 1]

crossings = 0
for i in range(len(cards)):
    for k in range(i + 1, len(cards)):
        if cards[i] > cards[k]:
            crossings += 1

swaps = 0
for i in range(1, len(cards)):
    k = i
    while k > 0 and cards[k - 1] > cards[k]:
        cards[k - 1], cards[k] = cards[k], cards[k - 1]
        k -= 1
        swaps += 1

print(crossings, "crossings,", swaps, "swaps")`,
        'Turn the deck around completely, or try any order that you like.',
        '[2, 1, 4, 3, 5]  # try: [5, 4, 3, 2, 1] ~> [5, 4, 3, 2, 1]',
        '10 crossings, 10 swaps',
      ),
      'They can’t differ. Each swap of two neighbors removes exactly one crossing, and it’s over when none is left.',
    ),
  ],
  3012: [
    hands(
      'Sixteen poles',
      'With distance 1, only neighbors are compared. With distance 4, a pole can jump four places at once.',
      sim('alShell', {}, 'Get them in order with at most *55* looks.', 'over=1 looks<=55'),
      'A round of wide jumps costs little and saves a lot. After it, no pole is far from its place anymore.',
    ),
    hands(
      'Choose your own distances',
      'This is the sliding sort from before, with one difference: the distance isn’t always 1. Put your own list into `gaps`.',
      steps(
        `gaps = [1]  # try: [23, 10, 4, 1]

def jump_sort(cards):
    for gap in gaps:
        for i in range(gap, len(cards)):
            k = i
            while k >= gap and cards[k - gap] > cards[k]:
                cards[k - gap], cards[k] = cards[k], cards[k - gap]
                k -= gap

race({"jump": jump_sort})`,
        'Take a few wide distances first. The last one has to be 1.',
        'gaps = [1]  # try: [23, 10, 4, 1] ~> gaps = [23, 10, 4, 1]',
        '/80 cards [12],?\\d\\d\\d steps/',
      ),
      'The list [23, 10, 4, 1] came out of experiments, not out of a proof. Maybe you’ll find a better one.',
    ),
  ],
  3013: [
    hands(
      'Two sorts in a row',
      'In the end, the numbers should be in order, and equal numbers should be in the order of their suits. But each button only looks at one of the two.',
      sim('alStable', {}, 'Get both right, using *only* the two buttons.', 'both=1'),
      'The less important one comes first. The second sort then has to leave equal cards the way they were.',
    ),
    hands(
      'By row, then by name',
      'The ushers want a list by rows, with the names in alphabetical order within each row. The first half is there.',
      js(
        `const guests = [
  { name: 'Pia', row: 2 },
  { name: 'Cleo', row: 1 },
  { name: 'Timo', row: 2 },
  { name: 'Ana', row: 1 },
  { name: 'Ben', row: 2 },
]

guests.sort((a, b) => a.name.localeCompare(b.name))
// add a line here: guests.sort((a, b) => a.row - b.row)

for (const guest of guests) {
  console.log(guest.row, guest.name)
}`,
        'Add a second sort, by row. What happens to the names?',
        '// add a line here: guests.sort((a, b) => a.row - b.row) ~> guests.sort((a, b) => a.row - b.row)',
        '/1 Ana\\s+1 Cleo\\s+2 Ben\\s+2 Pia/',
      ),
      'JavaScript’s `sort` keeps equal items in their old order. That’s been guaranteed since 2019.',
    ),
  ],
  3014: [
    hands(
      'Trunks that nobody wants to lift',
      'Eight trunks should stand in order. Each swap takes two people and a lot of swearing, so you’d like as few as possible.',
      sim('alCycles', {}, 'Get them in order with *five* swaps.', 'sorted=1 swaps<=5'),
      'Each of your swaps sent at least one trunk home for good. The last one of each circle came home for free.',
    ),
    hands(
      'Send each trunk home',
      'The trunk in the current place goes straight to its home, and the one from there comes here. That repeats until the right one has arrived.',
      steps(
        `trunks = [2, 1, 4, 3, 6, 5]  # try: [2, 3, 4, 5, 6, 1]
swaps = 0

for place in range(len(trunks)):
    while trunks[place] != place + 1:
        home = trunks[place] - 1
        trunks[place], trunks[home] = trunks[home], trunks[place]
        swaps += 1
        lay(trunks, hot=[place], done=[home])

print(trunks, "after", swaps, "swaps")`,
        'Find an order of six trunks that needs *five* swaps. No order needs more.',
        '[2, 1, 4, 3, 6, 5]  # try: [2, 3, 4, 5, 6, 1] ~> [2, 3, 4, 5, 6, 1]',
        'after 5 swaps',
      ),
      'Three small circles need one swap each. One large circle of six needs five. It’s always “places minus circles”.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
