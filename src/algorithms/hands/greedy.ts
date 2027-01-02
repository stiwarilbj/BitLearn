import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, steps } from '../../run/model.ts'

export default {
  3070: [
    hands(
      'When the largest coin is a trap',
      'Above: always the largest coin that fits. Below: as few coins as possible. Try all three countries.',
      sim(
        'alCoins',
        {},
        'Find an amount for which the largest coin *first* is the wrong choice.',
        'more>=1',
      ),
      'With 4, 3 and 1, you’d pay 6 as 4 + 1 + 1. But 3 + 3 is better. The large coin blocked the good solution.',
    ),
    hands(
      'Invent your own money',
      'The program compares both methods for every amount up to 200, and tells you where the largest coin first fails.',
      python(
        `COINS = [1, 3, 4]  # try: 1, 2, 5, 10

def largest_first(amount):
    used = 0
    for coin in sorted(COINS, reverse=True):
        used += amount // coin
        amount = amount % coin
    return used

fewest = [0]
fails = []
for amount in range(1, 201):
    before = [fewest[amount - c] for c in COINS if c <= amount]
    fewest.append(1 + min(before))
    if largest_first(amount) > fewest[amount]:
        fails.append(amount)

print("fails for", len(fails), "amounts:", fails[:6])`,
        'Use coins like the ones in your pocket.',
        'COINS = [1, 3, 4]  # try: 1, 2, 5, 10 ~> COINS = [1, 2, 5, 10]',
        'fails for 0 amounts',
      ),
      'Real coins are chosen so that it works. Add a coin of 8, and it fails again. Small changes can break a greedy method.',
    ),
  ],
  3071: [
    hands(
      'Four rules for one evening',
      'Ten acts, and one stage. Each rule sounds sensible. Play all four of them.',
      sim('alActs', {}, 'Find the rule that gets *four* acts on the program.', 'over=1 acts>=4'),
      'Whoever ends first leaves the most time for all the others. The three other rules look at the wrong thing.',
    ),
    hands(
      'What’s on tonight?',
      'The program takes one act after the other, if it still fits. But the order isn’t right yet.',
      steps(
        `acts = [("Ana", 0, 7), ("Ben", 1, 3), ("Ines", 3, 5), ("Oskar", 4, 9),
        ("Pia", 5, 8), ("Timo", 8, 11), ("Zoe", 9, 10)]

def start(act): return act[1]
def end(act): return act[2]

program = []
free_from = 0
for act in sorted(acts, key=start):  # try: key=end
    name, begins, ends = act
    if begins >= free_from:
        program.append(name)
        free_from = ends
        print(name, "until", ends)

print(len(program), "acts:", program)`,
        'Sort by when they end.',
        'for act in sorted(acts, key=start):  # try: key=end ~> for act in sorted(acts, key=end):',
        "4 acts: ['Ben', 'Ines', 'Pia', 'Zoe']",
      ),
      'One walk through the sorted list, and no act is ever taken back. That’s typical: greedy programs are short and fast.',
    ),
  ],
  3072: [
    hands(
      'One swap at a time',
      'Oskar brings a perfect plan with four acts. Turn it into the green one, act by act.',
      sim(
        'alSwap',
        {},
        'Swap all four, and never let two acts *overlap* on the way.',
        'same=4 clashes=0',
      ),
      'From the left, every swap is safe, because the green act never ends later. The number stays four all the time.',
    ),
    hands(
      'Three hundred random evenings',
      'Before you prove a rule, try to break it. This program compares a rule with trying everything, on 300 random evenings.',
      js(
        `const rule = (act) => act.to - act.from // try: act.to

const fits = (all) => all.every((a, i) => !i || all[i - 1].to <= a.from)
function most(acts, from = 0) {
  const next = acts.filter((a) => a.from >= from)
  return Math.max(0, ...next.map((a) => 1 + most(next, a.to)))
}
let wrong = 0
for (let evening = 0; evening < 300; evening++) {
  const acts = Array.from({ length: 6 }, () => {
    const from = Math.floor(Math.random() * 12)
    return { from, to: from + 1 + Math.floor(Math.random() * 5) }
  })
  let plan = []
  for (const act of acts.sort((a, b) => rule(a) - rule(b))) {
    const more = [...plan, act].sort((a, b) => a.from - b.from)
    if (fits(more)) plan = more
  }
  if (plan.length < most(acts)) wrong++
}
console.log('wrong on ' + wrong + ' of 300 evenings')`,
        'Take the act that ends first instead of the shortest one.',
        'const rule = (act) => act.to - act.from // try: act.to ~> const rule = (act) => act.to',
        'wrong on 0 of 300 evenings',
      ),
      'One failure is enough to drop a rule. But 300 successes are only a good sign. For certainty, you need the argument with the swaps.',
    ),
  ],
  3073: [
    hands(
      'One hour late, and not more',
      'One sewing machine, six costumes, and each has a deadline. Tap a bar to sew that costume first.',
      sim('alLate', {}, 'Find an order in which nothing is more than *one* hour late.', 'late<=1'),
      'How long a costume takes doesn’t matter at all. Only the deadline does, and that’s surprising.',
    ),
    hands(
      'The urgent one waits too long',
      'Shortest first keeps many people happy. But here, the worst delay counts.',
      python(
        `jobs = [("letter", 1, 20), ("report", 6, 8), ("slides", 3, 12),
        ("invoice", 2, 15), ("speech", 4, 9)]

def length(job): return job[1]
def deadline(job): return job[2]

clock, worst = 0, 0
for name, hours, due in sorted(jobs, key=length):  # try: key=deadline
    clock = clock + hours
    late = max(0, clock - due)
    worst = max(worst, late)
    print(name, "done at", clock, "| due", due, "| late", late)

print("worst delay:", worst)`,
        'Sort by deadline.',
        'for name, hours, due in sorted(jobs, key=length):  # try: key=deadline ~> for name, hours, due in sorted(jobs, key=deadline):',
        'worst delay: 1',
      ),
      'The delay got spread out. Now two jobs are an hour late, and none is terribly late. Whether that’s better depends on what you’re asked for.',
    ),
  ],
  3074: [
    hands(
      'Twenty-one meters',
      'Seven lamps should get power from each other. Somebody already hung up the longest rope.',
      sim('alRopes', {}, 'Connect all lamps with only *21* meters.', 'groups=1 meters<=21'),
      'From the shortest to the longest: take a rope if it connects two groups, and skip it if it closes a circle. Six ropes for seven lamps.',
    ),
    hands(
      'No circles, please',
      'The ropes are sorted by length. The program takes each one, even if both ends are connected already.',
      steps(
        `ropes = [(2, "C", "D"), (3, "A", "C"), (3, "D", "F"), (4, "A", "B"),
         (4, "D", "E"), (5, "B", "D"), (5, "E", "G"), (6, "B", "C")]
group = {lamp: lamp for lamp in "ABCDEFG"}

def leader(lamp):
    while group[lamp] != lamp:
        lamp = group[lamp]
    return lamp

meters = 0
for length, a, b in sorted(ropes):
    if True:  # try: if leader(a) != leader(b):
        group[leader(a)] = leader(b)
        meters = meters + length
        print(a, b, length)

print("meters:", meters)`,
        'Only take a rope if its ends are in different groups.',
        'if True:  # try: if leader(a) != leader(b): ~> if leader(a) != leader(b):',
        'meters: 21',
      ),
      'B–D and B–C are gone. Each group has a leader, and two lamps are connected if they have the same one.',
    ),
  ],
  3075: [
    hands(
      'Always the closest lamp',
      'Begin anywhere. Each lamp shows how far it is from the net, and the closest one is yellow.',
      sim(
        'alGrow',
        {},
        'Connect all nine lamps with as little rope as possible: *88* meters.',
        'lamps=9 meters<=88',
      ),
      'Begin at another lamp, and it’s 88 again. The order changes, and the length doesn’t.',
    ),
    hands(
      'Distance to what?',
      'This program should build the cheapest net. But it adds up the whole way from the start, like a navigation system.',
      python(
        `import heapq
ropes = {"A": {"B": 4, "C": 3}, "B": {"A": 4, "C": 6, "D": 5},
         "C": {"A": 3, "B": 6, "D": 2, "F": 6},
         "D": {"B": 5, "C": 2, "E": 4, "F": 3}, "E": {"D": 4, "G": 5},
         "F": {"C": 6, "D": 3, "G": 6}, "G": {"E": 5, "F": 6}}

on, net = set(), []
waiting = [(0, 0, "", "B")]
while waiting:
    far, rope, a, b = heapq.heappop(waiting)
    if b in on:
        continue
    on.add(b)
    net.append((rope, a + b))
    for c, more in ropes[b].items():
        new = far + more  # try: more
        heapq.heappush(waiting, (new, more, b, c))

print([name for _, name in net[1:]])
print("meters:", sum(rope for rope, _ in net))`,
        'For the net, only the new rope counts.',
        'new = far + more  # try: more ~> new = more',
        'meters: 21',
      ),
      'Two words less, and a different question gets answered. Shortest ways *from one place* and the cheapest net for everybody aren’t the same.',
    ),
  ],
  3076: [
    hands(
      'The rarest two',
      'Six calls for the stage, and how often each is said per evening. Joining two makes both of their codes one signal longer.',
      sim(
        'alNames',
        {},
        'Join them all, so that one evening takes only *161* signals.',
        'left=1 bits<=161',
      ),
      'The rare ones go down first, and “light” is the last one. So it gets a code of one signal, and “bell” one of four.',
    ),
    hands(
      'Join the wrong ones',
      'The heap should give you the two rarest signs. But the second one comes from the end of the list.',
      python(
        `import heapq
text = "the moth in the theater eats the thread of the cape"

count = {}
for sign in text:
    count[sign] = count.get(sign, 0) + 1

code = {sign: "" for sign in count}
heap = [(n, sign) for sign, n in count.items()]
heapq.heapify(heap)
while len(heap) > 1:
    n, left = heapq.heappop(heap)
    m, right = heap.pop()  # try: heapq.heappop(heap)
    for sign in left: code[sign] = "0" + code[sign]
    for sign in right: code[sign] = "1" + code[sign]
    heapq.heappush(heap, (n + m, left + right))

bits = sum(count[sign] * len(code[sign]) for sign in count)
print("e:", code["e"], "| p:", code["p"])
print("bits:", bits, "instead of", len(text) * 8)`,
        'Take the rarest one twice.',
        'm, right = heap.pop()  # try: heapq.heappop(heap) ~> m, right = heapq.heappop(heap)',
        '/bits: 1[67]\\d instead/',
      ),
      'Write your own text and see what you save. Zip files and pictures use exactly this idea as their last step.',
    ),
  ],
  3077: [
    hands(
      'The best thing stays at home',
      'The bag holds ten kilos. The cape is worth the most per kilo, so it’s in already.',
      sim(
        'alBag',
        {},
        'Pack things worth at least *$47*, without cutting any of them.',
        'worth>=47 cut=0',
      ),
      'The cape leaves four kilos that nobody can use well. If you could cut things, taking it first would be right.',
    ),
    hands(
      'Greedy against everything',
      'One function packs by value per kilo. The other one tries every possible bag.',
      python(
        `props = [("cape", 6, 30), ("mask", 5, 24), ("sword", 5, 23),
         ("wig", 3, 9), ("fan", 1, 2)]  # best per kilo first

def value(bag): return sum(worth for _, _, worth in bag)
def weight(bag): return sum(kilos for _, kilos, _ in bag)

def greedy(things):
    bag = []
    for thing in things:
        if weight(bag + [thing]) <= 10:
            bag.append(thing)
    return bag

def every(things):
    best = []
    for number in range(2 ** len(things)):
        bag = [t for i, t in enumerate(things) if number >> i & 1]
        if weight(bag) <= 10 and value(bag) > value(best):
            best = bag
    return best

bag = greedy(props)  # try: every(props)
print([name for name, _, _ in bag], "worth", value(bag))`,
        'Let the program try every bag.',
        'bag = greedy(props)  # try: every(props) ~> bag = every(props)',
        'worth 47',
      ),
      'With five things, there are 32 bags. With 50, there are more than a quadrillion. In unit 14, you’ll see how to get the best without trying them all.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
