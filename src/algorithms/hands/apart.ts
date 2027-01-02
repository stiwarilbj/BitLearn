import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3039: [
    hands(
      'The least helpful dealer',
      'Four cards lie face down. Ask which of two comes first, until only one order is left. The dealer never cheats, but never helps either.',
      sim('alWall', {}, 'Find out the order with only *five* questions.', 'done=1 asked<=5'),
      'Each answer can rule out half of the orders at best. From 24, you can’t get down to 1 in four steps.',
    ),
    hands(
      'How high is the wall?',
      'Count all orders of a deck. Then count how many times you have to cut that number in half.',
      python(
        `cards = 4  # try: 52
orders = 1
for n in range(1, cards + 1):
    orders = orders * n

questions = 0
while 2 ** questions < orders:
    questions = questions + 1

print("orders:", orders)
print("questions, at least:", questions)`,
        'Do it for a whole deck with 52 cards.',
        'cards = 4  # try: 52 ~> cards = 52',
        'questions, at least: 226',
      ),
      'A number with 68 digits, and still only 226 questions. Merge sort needs between 230 and 250 for that deck. There’s hardly anything left to gain.',
    ),
  ],
  3040: [
    hands(
      'One counter for each number',
      'Count, add up, put down. Watch the steps, and compare the two lists.',
      sim('alCount', {}, 'Play the list that has *fewer counters than cards*.', 'over=1 kinds<=5'),
      'Twelve cards in 29 steps. But with four cards and 14 counters, most of the work goes into counters that stay at zero.',
    ),
    hands(
      'Two guests on one chair',
      'Six guests, sorted by row. `place` knows where each row begins. But someone’s missing in the result.',
      steps(
        `guests = [("Ana", 2), ("Ben", 1), ("Ines", 3),
          ("Oskar", 1), ("Pia", 2), ("Timo", 1)]
place = [0, 0, 3, 5]  # where rows 1, 2 and 3 begin

chairs = ["-"] * 6
for name, row in guests:
    chairs[place[row]] = name
    place[row] = place[row]  # try: place[row] + 1

print(chairs)`,
        'Once somebody sits down, the next one from the same row needs the chair beside it.',
        'place[row] = place[row]  # try: place[row] + 1 ~> place[row] = place[row] + 1',
        "['Ben', 'Oskar', 'Timo', 'Ana', 'Pia', 'Ines']",
      ),
      'And look at the order inside each row: Ben, Oskar, Timo, just as in the list. Counting sort is stable for free.',
    ),
  ],
  3041: [
    hands(
      'Eight numbers, ten piles',
      'Three rounds, one digit each. Play it once the way it is, and look at the result.',
      sim('alDigits', {}, 'Get all eight numbers *in order*.', 'over=1 order=1'),
      'The last round counts the most, so the most important digit has to come last. And the rounds before decide about ties.',
    ),
    hands(
      'The wrong way through the digits',
      'The same thing in a few lines. `digit` is 100 for the first digit, 10 for the middle, and 1 for the last one.',
      steps(
        `cards = [329, 457, 657, 839, 436, 720, 355, 124]

for digit in (100, 10, 1):  # try: (1, 10, 100)
    piles = [[] for _ in range(10)]
    for card in cards:
        piles[card // digit % 10].append(card)
    cards = []
    for pile in piles:
        cards.extend(pile)
    print("after digit", digit, cards)`,
        'Start with the last digit.',
        'in (100, 10, 1):  # try: (1, 10, 100) ~> in (1, 10, 100):',
        'after digit 100 [124, 329, 355, 436, 457, 657, 720, 839]',
      ),
      'Look at the two numbers with a 4 in front. The round before had put 36 before 57, and nobody mixed them up again.',
    ),
  ],
  3042: [
    hands(
      'The letters nobody reads',
      'Each row is a word. Colored letters have been read, and a green word has a pile of its own.',
      sim(
        'alLetters',
        {},
        'Find the words that are in order after reading only *8* letters.',
        'over=1 letters<=8',
      ),
      'The work depends on how similar the words are, not on how long. Words that come twice have to be read to the very end.',
    ),
    hands(
      'Tea and team',
      'This program stops with an error. Both words begin with “tea,” and then one of them is over.',
      python(
        `def by_letter(words, at):
    if len(words) < 2 or at > 6:
        return words
    piles = {}
    for word in words:
        letter = word[at]  # try: word[at:at + 1]
        piles.setdefault(letter, []).append(word)
    result = []
    for letter in sorted(piles):
        result += by_letter(piles[letter], at + 1)
    return result

print(by_letter(["team", "toe", "tea", "ten", "to"], 0))`,
        'Let a word that’s over have an empty letter. It comes before every other letter.',
        'letter = word[at]  # try: word[at:at + 1] ~> letter = word[at:at + 1]',
        "['tea', 'team', 'ten', 'to', 'toe']",
      ),
      'Nothing comes before something. That’s the rule in every dictionary, and here it needs half a line.',
    ),
  ],
  3043: [
    hands(
      'How many boxes?',
      'Each number goes into the box for its size. Inside a box, the cards get slid into place.',
      sim(
        'alBoxes',
        {},
        'Sort the *spread out* numbers with at most *10* comparisons.',
        'even=1 looks<=10',
      ),
      'One box per card, and most cards are alone. Now switch to the crowded numbers, and the same boxes are nearly useless.',
    ),
    hands(
      'Everything in two boxes',
      'Twenty arrival times, in minutes after seven. The program counts the comparisons inside the boxes.',
      js(
        `const times = [41, 7, 88, 23, 64, 95, 12, 50, 36, 71,
  3, 58, 79, 29, 91, 17, 67, 45, 83, 54]
const count = 2 // try: 20
const boxes = Array.from({ length: count }, () => [])
for (const t of times) boxes[Math.floor((t * count) / 100)].push(t)

let looks = 0
for (const box of boxes) {
  box.sort((a, b) => {
    looks = looks + 1
    return a - b
  })
}
console.log(boxes.flat().join(' '))
console.log('comparisons: ' + looks)`,
        'Use as many boxes as there are times.',
        'const count = 2 // try: 20 ~> const count = 20',
        '/comparisons: \\d\\b/',
      ),
      'The boxes did the sorting. What’s left are a few neighbors in the same box.',
    ),
  ],
  3044: [
    hands(
      'Two trips to the storeroom',
      '64 cards don’t fit on the table. On trip 1, you sort as many at a time as fit. After that, you merge stacks, and each one needs a place on the table.',
      sim('alTable', {}, 'Find the *smallest* table that needs only two trips.', 'trips<=2 room<=9'),
      'Eight stacks with eight places for them, and one for the card in your hand. A table with 9 places sorts 64 cards, and it’s about the square that counts.',
    ),
    hands(
      'Three files, three cards',
      'Each of these files is in order. The program merges them, but it reads everything at once. Look at the last line.',
      python(
        `from heapq import heappush, heappop

files = [[3, 8, 21, 40], [1, 9, 22, 35], [5, 6, 30, 33]]
ahead = 4  # try: 1
memory = []
for f in range(3):
    for card in files[f][:ahead]:
        heappush(memory, (card, f))
    files[f] = files[f][ahead:]

result, most = [], 0
while memory:
    most = max(most, len(memory))
    card, f = heappop(memory)
    result.append(card)
    if files[f]:
        heappush(memory, (files[f].pop(0), f))
print(result)
print("at most", most, "cards in memory")`,
        'Keep just the first card of each file in memory.',
        'ahead = 4  # try: 1 ~> ahead = 1',
        'at most 3 cards in memory',
      ),
      'The same result with three cards instead of twelve. The files could have a billion entries each, and it would still be three.',
    ),
  ],
  3045: [
    hands(
      'Nearly in order, and who notices',
      'Two sorts get the same list. One starts from single cards. The other one looks around first.',
      sim(
        'alReal',
        {},
        'Sort the list with *three late ones*, using fewer than *60* comparisons.',
        'late=1 looks<=59',
      ),
      'In a real mess, looking around costs next to nothing. In real lists, it often saves most of the work.',
    ),
    hands(
      'Watch your own browser sort',
      'This counts how many times `sort` asks which of two comes first. The list has 1,000 numbers, well mixed.',
      js(
        `const tidy = Array.from({ length: 1000 }, (_, i) => i)
tidy.push(500) // one late entry
const mixed = tidy.map((n) => (n * 611) % 1009)

const list = mixed // try: tidy
let looks = 0
list.sort((a, b) => {
  looks = looks + 1
  return a - b
})
console.log('comparisons: ' + looks)`,
        'Sort the tidy list instead.',
        'const list = mixed // try: tidy ~> const list = tidy',
        '/comparisons: [1-4]?\\d{3}\\b/',
      ),
      'Nobody told the browser that the list was nearly in order. It found out by itself, in one walk.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
