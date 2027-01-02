import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  2991: [
    hands(
      'Three runs, three times',
      'A million cards, and the program from lesson 3. Run it a few times, and look at the clock and at the steps.',
      sim(
        'alClock',
        {},
        'Get two times for the same program, where one is at least *three* times the other.',
        'runs>=2 times>=3',
      ),
      'The clock measured the laptop, the open programs, and a bit of chance. The steps only measured the algorithm.',
    ),
    hands(
      'Ask for the steps',
      '`steps` runs a function and counts its lines. This program does that three times, with a deck of 100 cards each time.',
      steps(
        `def find_highest(cards):
    best = cards[0]
    for card in cards:
        if card > best:
            best = card
    return best

size = 100  # try 200
for run in range(3):
    print("run", run + 1, "took", steps(find_highest, deck(size)))`,
        'Three times the same number. Now double the deck.',
        'size = 100  # try 200 ~> size = 200',
        'run 3 took 409',
      ),
      'You could send this number to somebody with a laptop from 1998, and they’d get the same one.',
    ),
  ],
  2992: [
    hands(
      'A slow start',
      'Ines prepares the table first, and then works quickly. Oskar starts right away, and needs more steps for each card.',
      sim(
        'alStarts',
        {},
        'Make Ines prepare for at least *600* steps, and find a deck where Ines still wins.',
        'before>=600 wins=1',
      ),
      'Whatever you give Ines to do before the start, there’s a deck that’s large enough. After that, the line that climbs more slowly stays below.',
    ),
    hands(
      'Who wins with few cards?',
      'The first function wastes 300 steps before it begins. The second one starts at once, but does more with each card.',
      steps(
        `def slow_start(cards):
    for i in range(150):
        pass  # lay out the cloth, light the candles
    total = 0
    for card in cards:
        total += card

def slow_steps(cards):
    total = 0
    for card in cards:
        half = card / 2
        other_half = card / 2
        total += half
        total += other_half

sizes = [10, 20, 40, 80]  # try: [50, 100, 200, 400]
race({"slow start": slow_start, "slow steps": slow_steps}, sizes)`,
        'With these sizes, the slow start always loses. Give both of them larger decks.',
        'sizes = [10, 20, 40, 80]  # try: [50, 100, 200, 400] ~> sizes = [50, 100, 200, 400]',
        '400 cards 1101 steps',
      ),
      'If somebody shows you a race with ten cards, ask for one with ten thousand.',
    ),
  ],
  2993: [
    hands(
      'The new laptop',
      'Timo has saved up for a faster laptop. The table shows the largest deck that’s done in time, before and after.',
      sim(
        'alFar',
        {},
        'Buy a laptop that can handle at least *nine* more cards with 2ⁿ steps.',
        'more>=9',
      ),
      'A thousand times the speed, and ten cards more. With a better algorithm, the old laptop would have been enough.',
    ),
    hands(
      'Six curves as times',
      'A computer does about a hundred million simple steps in a second. This program turns steps into seconds for each family.',
      python(
        `import math
n = 20  # try 50

families = {
    "log n": math.log2(n),
    "n": n,
    "n log n": n * math.log2(n),
    "n * n": n ** 2,
    "2 to the n": 2 ** n,
}
for name in families:
    seconds = families[name] / 100_000_000
    if seconds > 86400:
        print(name, "->", round(seconds / 86400), "days")
    else:
        print(name, "->", round(seconds, 6), "seconds")`,
        'With 20 cards, everything is done in the blink of an eye. Try `50`.',
        'n = 20  # try 50 ~> n = 50',
        '2 to the n -> 130 days',
      ),
      'Thirty cards more, and four of the families didn’t even notice.',
    ),
  ],
  2994: [
    hands(
      'A closed box',
      'You can’t see what’s in the box. But you can double the deck as often as you like, and compare the steps.',
      sim(
        'alDouble',
        {},
        'Take Box A, and double until the factor stays close to *4*.',
        'box=1 ratio>=3.9',
      ),
      'The first few doublings told you nothing. Small decks hide the growth behind whatever happens once.',
    ),
    hands(
      'Four times or twice?',
      'The program doubles the deck, and prints how many times the steps have grown. Both functions find out whether two cards are equal.',
      steps(
        `def all_pairs(cards):
    for a in range(len(cards)):
        for b in range(a):
            if cards[a] == cards[b]:
                return True
    return False

def tick_boxes(cards):
    seen = set()
    for card in cards:
        if card in seen:
            return True
        seen.add(card)
    return False

mystery = all_pairs  # try: tick_boxes
before = steps(mystery, deck(50))
for size in [100, 200, 400]:
    now = steps(mystery, deck(size))
    print(size, "cards:", now, "steps, times", round(now / before, 1))
    before = now`,
        'Times four means n². Put the other function into the box.',
        'mystery = all_pairs  # try: tick_boxes ~> mystery = tick_boxes',
        'steps, times 2.0',
      ),
      'You could measure any program like this, even one whose code you’re not allowed to see.',
    ),
  ],
  2995: [
    hands(
      'Squares, triangles and strips',
      'For each card, the inner loop runs again. Each yellow square is one of its steps.',
      sim('alLoops', {}, 'Look at *ten* cards with exactly *45* steps.', 'cards=10 steps=45'),
      'A loop in a loop doesn’t have to be n². It depends on how far the inner one goes. A strip stays narrow, however long it gets.',
    ),
    hands(
      'Who shakes hands with whom?',
      'Everybody on stage shakes hands with everybody else. Right now, each pair does it twice, and everybody also shakes their own hand.',
      steps(
        `people = ["Vesna", "Timo", "Ines", "Oskar", "Pia"]
handshakes = 0

for a in range(len(people)):
    for b in range(len(people)):  # try: range(a)
        handshakes += 1

print(handshakes, "handshakes")`,
        'Let each person only greet those who came *before* them. Then look at how often line 6 runs.',
        'for b in range(len(people)):  # try: range(a) ~> for b in range(a):',
        '10 handshakes',
      ),
      '0 + 1 + 2 + 3 + 4 = 10. The inner loop starts short and gets longer, so on average it does half the work.',
    ),
  ],
  2996: [
    hands(
      'From a million to one',
      'A million cards, and one of them should be left. You may throw away half of them, or 100,000, or only one.',
      sim('alHalves', {}, 'Get down to *one* card in at most *20* moves.', 'left=1 moves<=20'),
      'Halving starts like everything else, and then it just keeps going. The smaller moves get stuck at the end.',
    ),
    hands(
      'Count the cuts',
      'The program folds a number in half until only 1 is left. Look at how many rounds that takes.',
      steps(
        `cards = 1000  # try 1000000
cuts = 0

while cards > 1:
    cards = cards // 2
    cuts += 1

print(cuts, "cuts")`,
        'Put in a *million*, and compare the number of cuts.',
        'cards = 1000  # try 1000000 ~> cards = 1000000',
        '19 cuts',
      ),
      'A thousand times as many cards, and ten more rounds. If you see a loop that halves something, think of log n.',
    ),
  ],
  2997: [
    hands(
      'A hundred evenings',
      'The queen of hearts is somewhere in a deck of ten. Timo looks from the front, and you collect how long it takes.',
      sim(
        'alLuck',
        {},
        'Play at least *500* evenings with the card anywhere, and get an average between 5.2 and 5.8.',
        'evenings>=500 average>=5.2 average<=5.8',
      ),
      'You never know what tonight will be like. Yet you know what five hundred evenings will be like, almost to the digit.',
    ),
    hands(
      'The best, the worst, the average',
      'A thousand shuffled decks, one search in each. The program keeps the shortest and the longest, and adds up the rest.',
      python(
        `import random

wanted = 7  # try 99, which isn't in the deck

def looks_needed(cards):
    for i in range(len(cards)):
        if cards[i] == wanted:
            return i + 1
    return len(cards)

results = []
for evening in range(1000):
    cards = list(range(1, 11))
    random.shuffle(cards)
    results.append(looks_needed(cards))

print("best", min(results), "worst", max(results))
print("average", round(sum(results) / 1000, 1))`,
        'Look for a card that isn’t there.',
        "wanted = 7  # try 99, which isn't in the deck ~> wanted = 99",
        'average 10.0',
      ),
      'For a missing card, there are no lucky days. The best case and the worst case are the same.',
    ),
  ],
  2998: [
    hands(
      'Forty minutes to go',
      'Three jobs, an old laptop, and forty minutes. Writing a clever program takes time, too. Choose a way for each job.',
      sim(
        'alCurtain',
        {},
        'Finish all three within *40* minutes, with at most *8* GB of memory.',
        'minutes<=40 memory<=8',
      ),
      'One job needed a better idea, one needed a table, and one was best left alone. You could only tell by counting.',
    ),
    hands(
      'What will be done in time?',
      'You don’t have to write five programs to find out which one is quick enough. Multiply, and compare.',
      js(
        `const cards = 5000  // try 200000
const perSecond = 100_000_000

const ways = {
  'all orders': 2 ** cards,
  'all pairs': cards ** 2,
  'sort first': cards * Math.log2(cards),
  'one look each': cards,
}
for (const [name, steps] of Object.entries(ways)) {
  const seconds = steps / perSecond
  const verdict = seconds < 1 ? 'instantly'
    : seconds < 3600 ? Math.round(seconds) + ' seconds'
    : 'never mind'
  console.log(name + ': ' + verdict)
}`,
        'With 5,000 cards, all pairs are no problem. What about `200000`?',
        'const cards = 5000  // try 200000 ~> const cards = 200000',
        'all pairs: 400 seconds',
      ),
      'In many interviews, the size in the question is a hint. It tells you which families are allowed.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
