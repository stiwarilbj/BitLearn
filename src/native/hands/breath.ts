import { hands, sim, type Page } from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  1681: [
    hands(
      'Turn out the pockets',
      'Three copies of the shop are running, and any of them can be sent home at any moment. Copy A carries a few things that only it knows. Decide what belongs on a shared shelf.',
      sim(
        'pockets',
        {},
        'Send at least two copies home without losing anything, and keep the page below 30 ms.',
        'closed>=2 lost=0 ms<=30',
      ),
    ),
    hands(
      'Remind Ben at eight',
      'Somebody asks the shop at noon for a reminder at 8 pm. Copy A keeps it in mind. At seven, copy A is sent home, because it’s a quiet evening.',
      python(
        `shelf = []                  # outside, for all copies

class Copy:
    def __init__(self):
        self.pocket = []
    def remember(self, job):
        self.pocket.append(job)   # try shelf.append(job)

a = Copy()
a.remember("8 pm: remind Ben")
a = None                    # 7 pm: copy A is sent home

b = Copy()                  # 8 pm: a new one looks around
print("found:", b.pocket + shelf)`,
        'Put the reminder on the shelf: `shelf.append(job)`.',
        'self.pocket.append(job)   # try shelf.append(job) ~> shelf.append(job)',
        "found: ['8 pm: remind Ben']",
      ),
      'A timer in a program is a thing in a pocket, too. It just doesn’t look like one.',
    ),
  ],
  1682: [
    hands(
      'The relaxed helper',
      'Customers upload photos, and helpers put them on greeting cards. Most of the time, a helper just waits for another service. Between 9:12 and 9:24, 90 photos come in each minute.',
      sim(
        'countline',
        {},
        'Nobody waits for more than 3 minutes. Pay for at most 230 minutes, and don’t call or send people home more than six times.',
        'wait<=3 paid<=230 turns<=6',
      ),
    ),
    hands(
      'Two ways to look at the same evening',
      'Four moments, and what a scaler could measure in each of them: how long the line is, and how hard the helpers work. The formula stays the same. Only the number that goes in changes.',
      js(
        `const evening = [
  { line: 4, cpu: 12 },
  { line: 90, cpu: 21 },
  { line: 170, cpu: 24 },
  { line: 60, cpu: 23 },
]
for (const { line, cpu } of evening) {
  const byCpu = Math.ceil(cpu / 70)
  const byLine = Math.ceil(line / 20)
  const helpers = byCpu      // try byLine
  console.log(line, 'in line ->', '#'.repeat(helpers))
}`,
        'Go by the length of the line: `byLine`.',
        'const helpers = byCpu      // try byLine ~> const helpers = byLine',
        '170 in line -> #########',
      ),
      'With CPU, all four moments look the same. The scaler isn’t broken. It’s looking the wrong way.',
    ),
  ],
  1683: [
    hands(
      'Ten guests at once',
      'Three machines, eight seats each, and 20 copies of the shop are sitting there. After 30 seconds, ten more come in. Keep a few seats warm with placeholders, and drag the seconds.',
      sim(
        'warmchair',
        {},
        'None of the ten may wait, and there may be at most four machines before the rush.',
        'wait=0 rush>=10 machines<=4',
      ),
    ),
    hands(
      'How many chairs?',
      'Look at yesterday. A new machine needs two minutes, so whoever comes within any two minutes needs a seat that’s already there. Each `x` is a copy that had to stand.',
      python(
        `came = [0, 1, 0, 2, 6, 3, 1, 0]   # new copies per minute
boot = 2                          # minutes per machine
chairs = 0                        # try 9

for minute in range(len(came)):
    first = max(0, minute - boot + 1)
    soon = sum(came[first:minute + 1])
    standing = max(0, soon - chairs)
    print(minute, "needs", soon, "->", "x" * standing or "fine")`,
        'Keep `9` chairs warm.',
        'chairs = 0                        # try 9 ~> chairs = 9',
        '5 needs 9 -> fine',
      ),
      'If a machine started in one minute instead of two, six chairs would do. Quicker starts save money every day.',
    ),
  ],
  1684: [
    hands(
      'Bouquets on the floor',
      'The shop takes twelve orders a minute, and wrapping can only do six. In front of each table is a box with room for ten. A brake makes the station before it wait while the box is full.',
      sim(
        'slowerplease',
        {},
        'Work for 20 minutes, let nothing fall on the floor, and deliver at least 150 bouquets.',
        'at>=20 lost=0 out>=150',
      ),
    ),
    hands(
      'A box with an edge',
      'Two bouquets come in each minute, and one goes out. Nobody has decided how full the box may get, so it’s decided by the memory of the computer.',
      js(
        `const limit = Infinity     // try 3
let box = 0
let later = 0

for (let minute = 1; minute <= 8; minute++) {
  for (let i = 0; i < 2; i++) {
    if (box < limit) box++
    else later++           // “please come back later”
  }
  box--
  console.log(minute, '#'.repeat(box), 'told later:', later)
}`,
        'Give the box an edge at `3`.',
        'const limit = Infinity     // try 3 ~> const limit = 3',
        '/8 ## told later: \\d/',
      ),
      'The work isn’t done any faster. But now the shop knows about it, and can say “from 3 pm” instead of nothing.',
    ),
  ],
  1685: [
    hands(
      'Feel your way',
      'The bank has room for 40 calls at once. After 20 seconds, it’s only 14, and later 30. Nobody tells you. You only see how long an answer takes.',
      sim(
        'howmany',
        {},
        'Keep answers below 65 ms on average, and leave at most 12% of the room empty.',
        'ms<=65 idle<=12',
      ),
    ),
    hands(
      'Three lines of feeling',
      'If an answer takes twice as long as the best one, take half as many. Then add a few, to find out if there’s more room. That’s all it takes.',
      js(
        `const best = 50          // ms, when nobody else is there
const room = [40, 40, 40, 40, 14, 14, 14, 14]
let limit = 20

for (const space of room) {
  const ms = best * Math.max(1, limit / space)
  console.log(limit, 'at once ->', Math.round(ms), 'ms')
  const next = limit     // try limit * best / ms + 4
  limit = Math.round(next)
}`,
        'Let the time decide: `limit * best / ms + 4`.',
        'const next = limit     // try limit * best / ms + 4 ~> const next = limit * best / ms + 4',
        '18 at once -> 64 ms',
      ),
      'The number settles a little above the room. Those few extra calls are what it feels with.',
    ),
  ],
  1686: [
    hands(
      'Clear the jam',
      'From minute 5 to minute 7, something was wrong with the shop. It’s been healthy ever since. The orders still don’t work. Find out why, and get it moving again.',
      sim(
        'staysjam',
        {},
        'Leave the load at 280 and the tries at three. Clear the jam from the door, and send at most 15,000 people away.',
        'load>=280 tries>=3 well=1 turned<=15',
      ),
    ),
    hands(
      'A jam in ten lines',
      'The shop can do 300 orders a second, and 280 come in. In minutes 3 and 4, it only has room for 90. After that, everything’s repaired.',
      python(
        `come = 280               # orders per second
tries = 3                # try 1
again = 0                # those who try once more

for minute in range(1, 11):
    room = 90 if minute in (3, 4) else 300
    asked = come + again
    works = asked if asked <= room else room * room / asked
    again = (asked - works) * (tries - 1) / tries
    print(minute, "asked", round(asked), "works", round(works))`,
        'Let everybody try only `1` time.',
        'tries = 3                # try 1 ~> tries = 1',
        '10 asked 280 works 280',
      ),
      'Same shop, same trouble, same load. The only difference is what people do when they don’t get an answer.',
    ),
  ],
  1687: [
    hands(
      'Deal the copies',
      '56 florists use Posy’s service, and it runs in eight copies. One florist has an app with a mistake in it: every copy it talks to crashes. Tap a florist to give them that app.',
      sim(
        'dealtcards',
        {},
        'With the broken app at work, at most one other florist may be without a shop, and nobody else sees an error. Each copy looks after 14 at most.',
        'bad=1 dead<=1 half=0 load<=14',
      ),
    ),
    hands(
      'Count the hands',
      'Every customer gets two copies. How many different pairs are there? With four copies, not many. Give it a few more, and see what happens.',
      python(
        `copies = 4               # try 8

hands = [(a, b) for a in range(copies)
                for b in range(a + 1, copies)]
broken = hands[0]
dead = [h for h in hands if h == broken]

print(len(hands), "different hands")
print("copies", broken, "crash")
print(round(100 * len(dead) / len(hands), 1),
      "% of all customers have nothing left")`,
        'Use `8` copies.',
        'copies = 4               # try 8 ~> copies = 8',
        '28 different hands',
      ),
      'Twice as many copies, and nearly five times as many hands. With 16 copies, it’s 120.',
    ),
  ],
  1688: [
    hands(
      'Ten minutes to midnight',
      'Four copies, 100 requests a second each, and one of them is just coming back after a crash. Then an ad runs on TV. A third of all requests are orders, the rest are previews and statistics.',
      sim(
        'nightbefore',
        {},
        'Nobody waits for more than 2 seconds, no order is lost, the fourth copy stays up, and at most 13,000 other requests are sent away.',
        'wait<=2 lost=0 falls=0 away<=13000',
      ),
    ),
    hands(
      'Who has to go?',
      'There’s room for four in the line. When it’s full, somebody has to go. Right now, that’s always the last one, even if it’s an order.',
      js(
        `const jobs = ['order', 'preview', 'statistics', 'order',
  'order', 'preview', 'order']
const line = []

for (const job of jobs) {
  if (line.length < 4) { line.push(job); continue }
  const weak = -1   // try line.findIndex((j) => j !== 'order')
  if (job === 'order' && weak >= 0) {
    console.log('sent away:', line.splice(weak, 1)[0])
    line.push(job)
  } else console.log('sent away:', job)
}
console.log('in the line:', line.join(', '))`,
        "Look for something less important: `line.findIndex((j) => j !== 'order')`.",
        "const weak = -1   // try line.findIndex((j) => j !== 'order') ~> const weak = line.findIndex((j) => j !== 'order')",
        'in the line: order, order, order, order',
      ),
      'Three were sent away, both times. But this time, all four orders stayed.',
    ),
  ],
} as Record<number, [Page, Page]>
