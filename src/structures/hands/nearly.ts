import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, shapes } from '../../run/model.ts'

// The same small hash function for all programs of this unit
const place = `def place(word, hand, size):
    h = 7 + hand * 7919
    for letter in word.lower():
        h = (h * 131 + ord(letter)) % 1000003
    h = (h * h + hand * 31) % 999983
    return h % size
`

export default {
  2966: [
    hands(
      'Do I have to go downstairs?',
      'Type any name. Its three lamps turn yellow while you’re typing, and the text below tells you what they mean.',
      sim(
        'dsDownstairs',
        {},
        'Find a name that’s *not* in the cellar, although the lamps say *probably*. Too hard? Put in more names first.',
        'wrong>=1',
      ),
      'That’s a false alarm. With more names in the cellar, more lamps are on, and it happens more and more often.',
    ),
    hands(
      'One lamp isn’t enough',
      'Four names are in, and three people call. But this program is happy as soon as *any* of the three lamps is on.',
      shapes(
        `lamps = 0

def fingers(name):
    return [place(name, hand, 24) for hand in range(3)]

def is_on(lamp):
    return lamps >> lamp & 1

for name in ["Ada", "Ben", "Cleo", "Dina"]:
    for lamp in fingers(name):
        lamps |= 1 << lamp
show_bits(lamps, 24, "the board")

for name in ["Ada", "Zoe", "Max", "Lea"]:
    there = any([is_on(lamp) for lamp in fingers(name)])  # any or all?
    print(name + ":", "probably" if there else "surely not")`,
        'A name can only be there if *all* of its lamps are on.',
        'any([is_on(lamp) for lamp in fingers(name)])  # any or all? ~> all([is_on(lamp) for lamp in fingers(name)])',
        'Zoe: surely not',
        place,
      ),
      'Ada still gets a “probably”, and that will never change. Everybody else saves Bram a trip.',
    ),
  ],
  2967: [
    hands(
      'Find the best board',
      'Two sliders: how many lamps there are for each name, and how many fingers point at them. The bars show false alarms for every number of fingers.',
      sim(
        'dsAlarms',
        {},
        'Get below *1%* of false alarms, with at most *ten* lamps for each name.',
        'alarms<=1 lamps<=10',
      ),
      'Too few fingers are bad, and too many are bad as well. The best number is always at about half of the lamps being on.',
    ),
    hands(
      'Measure it yourself',
      'A real filter with 500 ticket numbers, and then 500 questions about tickets that were never put in. Every “probably” is a false alarm.',
      python(
        `lamps_each = 4                 # change to 10
tickets = 500
size = tickets * lamps_each
lamps = [False] * size

def fingers(ticket):
    return [spot(ticket, hand) % size for hand in range(3)]

for ticket in range(tickets):
    for lamp in fingers(ticket):
        lamps[lamp] = True

wrong = 0
for stranger in range(1000, 1000 + 500):
    if all([lamps[lamp] for lamp in fingers(stranger)]):
        wrong += 1

print("lamps that are on:", sum(lamps), "of", size)
print("false alarms:", wrong, "of 500")`,
        'Give each ticket ten lamps, and run it again.',
        'lamps_each = 4                 # change to 10 ~> lamps_each = 10',
        '/false alarms: 1?\\d of 500/',
        `def spot(ticket, hand):
    h = (ticket * 2654435761 + hand * 40503 * 65537 + 12345) % 4294967296
    h = (h ^ (h >> 15)) * 2246822519 % 4294967296
    h = (h ^ (h >> 13)) * 3266489917 % 4294967296
    return h ^ (h >> 16)
`,
      ),
      'The filter never stored a single ticket number. With a few more lamps for each of them, strangers hardly ever get through.',
    ),
  ],
  2968: [
    hands(
      'In, over, and out again',
      'Each name has a print from 10 to 99, and two drawers. Type a name to see where it belongs, and then put it in or take it out.',
      sim(
        'dsPrints',
        {},
        'Put in names until one print has to *move*. Then take somebody *out* again.',
        'moved>=1 out>=1',
      ),
      'The moved print didn’t need its name. And after you took one out, all the others were still there.',
    ),
    hands(
      'Ben disappears',
      'Ada and Ben share a lamp. When Ada’s suitcase is picked up, the program turns off Ada’s lamps. Look what happens to Ben!',
      shapes(
        `lamps = [0] * 12

def put_in(name):
    for i in fingers(name):
        lamps[i] = 1               # change = to +=

def take_out(name):
    for i in fingers(name):
        lamps[i] = 0               # change = 0 to -= 1

def probably(name):
    return all([lamps[i] > 0 for i in fingers(name)])

put_in("Ada")
put_in("Ben")
show(lamps, note="both are in")

take_out("Ada")
show(lamps, note="Ada is out")
print("Ben is there:", probably("Ben"))`,
        'Make each lamp a small counter: add one when somebody comes, and take one away when they go.',
        'lamps[i] = 1               # change = to += ~> lamps[i] += 1\nlamps[i] = 0               # change = 0 to -= 1 ~> lamps[i] -= 1',
        'Ben is there: True',
        `def fingers(name):
    return {"Ada": [2, 6, 10], "Ben": [3, 6, 7]}[name]
`,
      ),
      'That works, too. But now each lamp is a whole counter, and the board is about four times as large. Prints are the smaller way out.',
    ),
  ],
  2969: [
    hands(
      'Sixty calls, and four rows',
      'Twelve people call, and each call goes up by one in every row. Press Play, and then tap somebody to see their four counters.',
      sim(
        'dsFourRows',
        {},
        'Let all calls come in. Then find somebody whose number is at least *five* too high.',
        'calls>=60 more>=5',
      ),
      'The callers who really call a lot are nearly right. It’s the quiet ones who get credit for other people’s calls.',
    ),
    hands(
      'One row, or four?',
      'Two thousand people call once or twice, and Kim calls 500 times. This program has four rows, but it only looks at the first one.',
      js(
        `const rows = [1, 2, 3, 4].map(() => new Array(100).fill(0))

function call(name) {
  rows.forEach((row, r) => row[place(name, r)]++)
}
function guess(name) {
  const found = rows.map((row, r) => row[place(name, r)])
  return found[0]               // change to Math.min(...found)
}

for (let i = 0; i < 2000; i++) call('caller ' + (i % 1500))
for (let i = 0; i < 500; i++) call('Kim')

for (const name of ['Kim', 'caller 7', 'caller 900']) {
  console.log(name + ', at most: ' + guess(name))
}`,
        'Look at all four rows, and take the smallest number.',
        'return found[0]               // change to Math.min(...found) ~> return Math.min(...found)',
        '/Kim, at most: 51\\d/',
        `function place(name, r) {
  let h = 2166136261 ^ Math.imul(r + 1, 0x9e3779b1)
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  return ((h ^ (h >>> 13)) >>> 0) % 100
}`,
      ),
      'All three numbers got better, and none is ever too low. But for somebody who called once or twice, it still doesn’t mean much.',
    ),
  ],
  2970: [
    hands(
      'How large is the crowd?',
      'Each person has a run of heads, and only the longest one in each group is written down. That’s all the guess is based on.',
      sim(
        'dsRuns',
        {},
        'With *64* groups and at least *1,000* people, find a guess that’s off by at most *5%*.',
        'groups>=64 people>=1000 off<=5',
      ),
      'With one group, the guess jumps around wildly. With 64 of them, it’s usually off by about 13%. With 16,384, by less than one.',
    ),
    hands(
      'Count 3,000 people with 64 numbers',
      'Many of these people come by more than once, and the program never notices. With a single group, the guess is way off.',
      python(
        `groups = 1                     # change to 64
longest = [0] * groups

def remember(person):
    coins = flips(person)          # looks random, but never changes
    group = coins % groups
    coins = coins // groups
    run = 1
    while coins % 2 == 0 and run < 20:
        coins = coins // 2
        run += 1
    longest[group] = max(longest[group], run)

for person in range(3000):
    remember(person)
for person in range(1000):
    remember(person)               # these were here before

print("different people: 3000")
print("guess:", estimate(longest))`,
        'Split the crowd into 64 groups.',
        'groups = 1                     # change to 64 ~> groups = 64',
        '/guess: (2[5-9]\\d\\d|3[0-5]\\d\\d)$/',
        `def flips(person):
    h = (person * 2654435761 + 1234) % 4294967296
    h = (h ^ (h >> 15)) * 2246822519 % 4294967296
    h = (h ^ (h >> 13)) * 3266489917 % 4294967296
    return h ^ (h >> 16)

def estimate(longest):
    m = len(longest)
    if m == 1:
        return 2 ** (longest[0] - 1)
    alpha = 0.7213 / (1 + 1.079 / m)
    return round(alpha * m * m / sum([2 ** -n for n in longest]))
`,
      ),
      'A thousand people came twice, and it made no difference at all. Same person, same coins, same run.',
    ),
  ],
  2971: [
    hands(
      'Is it fair?',
      'Twelve things come by, and three stay in the hand. Press Play to see it once. Then do it 10,000 times, and look at who was kept how often.',
      sim(
        'dsFairHand',
        {},
        'Find the rule with which all twelve are kept *equally* often.',
        'rounds>=10000 gap<=4',
      ),
      'You can’t see whether a rule is fair by watching it once. Ten thousand times, and it’s obvious.',
    ),
    hands(
      'The late ones have it too easy',
      'The same thing in code: ten things, and room for three. Here, each newcomer gets in half of the time.',
      js(
        `const room = 3
const kept = new Array(11).fill(0)

for (let round = 0; round < 20000; round++) {
  const hand = []
  for (let n = 1; n <= 10; n++) {
    if (n <= room) hand.push(n)
    else if (Math.random() < 0.5) {       // change 0.5 to room / n
      const who = Math.floor(Math.random() * room)
      hand[who] = n                       // this one has to go
    }
  }
  for (const n of hand) kept[n]++
}

for (let n = 1; n <= 10; n++) {
  const percent = Math.round(kept[n] / 200)
  console.log('thing ' + n + ': ' + '#'.repeat(percent) + ' ' + percent)
}`,
        'Let the chance depend on how many things have come by so far.',
        'Math.random() < 0.5) {       // change 0.5 to room / n ~> Math.random() < room / n) {',
        '/thing 10: #+ (28|29|30|31|32)$/',
      ),
      'Now it’s 30% for everybody: three of ten. And the program never needed to know that there would be ten.',
    ),
  ],
  2972: [
    hands(
      'Pack the second bag',
      'The first bag has eight things in it. Tap things to put them into the second one. Green numbers are the ones on which both bags agree.',
      sim(
        'dsBags',
        {},
        'Compare *256* numbers, and make the two bags exactly *half* alike.',
        'alike>=50 alike<=50 numbers>=256',
      ),
      'The guess never looked into the bags. It only compared small numbers, and it still came very close.',
    ),
    hands(
      'Two notes about the same bag',
      'Two people have described a lost bag in their own words. The program compares small numbers, but far too few of them.',
      python(
        `one = "a large brown bag with two books and an old red umbrella"
two = "one old brown bag with a red umbrella and two thick books"
one = set(one.split())
two = set(two.split())

functions = 4                  # change to 200
same = 0
for k in range(functions):
    smallest_one = min([number(word, k) for word in one])
    smallest_two = min([number(word, k) for word in two])
    if smallest_one == smallest_two:
        same += 1

really = len(one & two) / len(one | two)
print("really alike:", round(100 * really), "percent")
print("guess:", round(100 * same / functions), "percent")`,
        'Use 200 hash functions in place of four.',
        'functions = 4                  # change to 200 ~> functions = 200',
        '/guess: (6[5-9]|7\\d|8[0-3]) percent/',
        `known = {}
def number(word, k):
    if word not in known:
        h = 7
        for letter in word:
            h = (h * 131 + ord(letter)) % 1000003
        known[word] = h
    h = (known[word] * 2654435761 + k * 2246822519 + 99) % 4294967296
    h = (h ^ (h >> 15)) * 2246822519 % 4294967296
    h = (h ^ (h >> 13)) * 3266489917 % 4294967296
    return h ^ (h >> 16)
`,
      ),
      'With four comparisons, the guess can only be 0, 25, 50, 75 or 100. With 200, it gets close to the truth.',
    ),
  ],
  2973: [
    hands(
      'Will K be caught?',
      'K has called 10 times out of 24. You only have a few counters, and when none is free, everybody loses one.',
      sim(
        'dsLoudest',
        {},
        'Choose the *meanest* order, and still catch K. Use at most *two* counters.',
        'mean>=1 done>=1 found>=1 counters<=2',
      ),
      'With two counters, somebody with more than a third of all calls can’t get lost. No order is mean enough.',
    ),
    hands(
      'One name, and one number',
      'More than half of these calls are from the same person. This C program should find out who, with just two variables. But it never lets go of the first caller.',
      c(
        `#include <stdio.h>

int main(void) {
    const char *calls = "ANKKSKKNKBKKSKKAK";
    char name = '?';
    int count = 0;

    for (int i = 0; calls[i]; i++) {
        if (count == 0) name = calls[i];     /* the counter is free */

        if (calls[i] == name) count++;
        else count += 0;                     /* change to count-- */

        printf("%c: %c %d\\n", calls[i], name, count);
    }
    printf("the loudest: %c\\n", name);
}`,
        'When somebody else calls, count one down.',
        'else count += 0;                     /* change to count-- */ ~> else count--;',
        'the loudest: K',
      ),
      'It could be ten billion calls, and it would still be one letter and one number. Nothing was stored, and nothing was sorted.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
