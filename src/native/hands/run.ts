import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1696: [
    hands(
      'One order, eleven services',
      'Ana has pressed “Order”, and eleven services went to work. Each line is one of them, from left to right in time. You have three weeks, and each week makes one service twice as fast.',
      sim(
        'followbouquet',
        {},
        'Get Ana’s wait down to 330 milliseconds or less, with three weeks of work at most.',
        'total<=330 weeks<=3',
      ),
    ),
    hands(
      'The slowest of each group',
      'Some of these run at the same time. So a group takes as long as its slowest member, and the groups come one after the other. Which service is worth a week?',
      python(
        `groups = [
    {"login": 30, "basket": 80},
    {"prices": 60, "stock": 210, "points": 120},
    {"payment": 260},
]
faster = "prices"         # try "stock"

total = 0
for group in groups:
    if faster in group:
        group[faster] = group[faster] // 2
    slowest = max(group, key=group.get)
    total += group[slowest]
    print("waiting for", slowest, group[slowest], "ms")
print("together", total, "ms")`,
        'Make the right one faster: `"stock"`.',
        'faster = "prices"         # try "stock" ~> faster = "stock"',
        'waiting for points 120 ms',
      ),
      'Stock is 105 ms faster, but Ana only gets 90 of them. After that, Points is the slowest.',
    ),
  ],
  1697: [
    hands(
      '240 orders, nine strange ones',
      'Each square is an order with its whole story. Four ended with an error, and five were very slow. Keeping everything would be too expensive. Which stories do you keep?',
      sim(
        'strangeones',
        {},
        'Keep all errors and all slow orders, at least five normal ones, and at most 10% of everything. Use at most 25 MB of memory for waiting.',
        'errors=4 slow=5 usual>=5 share<=10 memory<=25',
      ),
    ),
    hands(
      'A rule for keeping',
      'A thousand orders came in this hour, and you keep every twentieth. This afternoon, somebody will ask about the three that went wrong. Are they among them?',
      js(
        `const orders = Array.from({ length: 1000 }, (_, i) => ({
  id: i,
  ms: i === 407 ? 9200 : 200 + (i % 90),
  error: i === 133 || i === 808,
}))

const keep = (o) => o.id % 20 === 0  // try || o.error || o.ms > 2000

const kept = orders.filter(keep)
const strange = kept.filter((o) => o.error || o.ms > 2000)
console.log('kept', kept.length, 'of', orders.length)
console.log('strange ones:', strange.map((o) => o.id).join(' ') || '-')`,
        'Also keep what’s strange: `|| o.error || o.ms > 2000`.',
        'const keep = (o) => o.id % 20 === 0  // try || o.error || o.ms > 2000 ~> const keep = (o) => o.id % 20 === 0 || o.error || o.ms > 2000',
        'strange ones: 133 407 808',
      ),
      'Three more stories, and they’re the only three that anybody will ever read.',
    ),
  ],
  1698: [
    hands(
      'The understudy',
      'The new price service gets a copy of each order and writes its answer into a notebook. Customers only ever see the old one’s answer. Look at what’s different, and why.',
      sim(
        'rehearse',
        {},
        'Settle all three differences. Then compare 10,000 more orders without a new one. Nothing may be sent twice, and no real customer may have to wait longer.',
        'done=3 calm>=10000 twice=0 slow=0',
      ),
    ),
    hands(
      'Ask both, answer with one',
      'The new calculation runs along, and its answer is only written down. If it’s different, or if it crashes, no customer notices. Here’s the whole trick.',
      python(
        `def old_price(cents, percent):
    return max(1, round(cents * (100 - percent) / 100))

def new_price(cents, percent):
    return cents * (100 - percent) // 100   # try round(... / 100)

notebook = []
for order in [(1995, 10), (2000, 25), (4990, 15), (0, 10)]:
    old, new = old_price(*order), new_price(*order)
    if old != new:
        notebook.append(f"{order}: old {old}, new {new}")
    print("the customer pays", old)     # always the old one

print("different:", len(notebook))
print("\\n".join(notebook))`,
        'Round it properly: `round(cents * (100 - percent) / 100)`.',
        'return cents * (100 - percent) // 100   # try round(... / 100) ~> return round(cents * (100 - percent) / 100)',
        'different: 1',
      ),
      'One is left, and this time, the old one’s wrong. It’s been charging a cent for free cards, for years.',
    ),
  ],
  1699: [
    hands(
      'In which order?',
      'Stock wants to drop the old field “price”. The shop and the app still read it. The table shows who understands whom, as far as somebody has tested it.',
      sim('maygo', {}, 'Get Stock 3 live without a single outage.', 'stock=3 broken=0'),
    ),
    hands(
      'Ask about what’s live',
      'Stock 3 has been tested against the newest app, and all is well. But the newest app isn’t what people have on their phones. What should the question be?',
      js(
        `const newest = { shop: 2, app: 2 }
const live = { shop: 2, app: 1 }

const works = {              // tested with Stock 3
  'shop 1': false, 'shop 2': true,
  'app 1': false, 'app 2': true,
}
const ask = newest           // try live

const bad = Object.keys(ask)
  .map((name) => name + ' ' + ask[name])
  .filter((version) => !works[version])
console.log('May Stock 3 go?')
console.log(bad.length ? 'No, it breaks ' + bad.join(', ') : 'Yes')
console.log('Really live:', JSON.stringify(live))`,
        'Compare with what’s really out there: `live`.',
        'const ask = newest           // try live ~> const ask = live',
        'No, it breaks app 1',
      ),
      'The first answer was a “yes” that would’ve cost you an evening. The test was fine. It was the wrong question.',
    ),
  ],
  1700: [
    hands(
      '$21,000, please',
      'This is Posy’s bill for one month and 60,000 bouquets. Each service has reserved a number of cores, and you pay for what’s reserved, whether it’s used or not.',
      sim(
        'onebouquet',
        {},
        'Get down to 17 cents or less per bouquet. In the busiest hour, everybody must still have enough.',
        'cents<=17 tight=0',
      ),
    ),
    hands(
      'Is it getting worse?',
      'The bill has gone up every month, and the boss is worried. But the shop has grown, too. Which column would you show them?',
      sql(
        `SELECT month,
       dollars AS cost      -- try dollars * 100.0 / bouquets
FROM bills
ORDER BY month;`,
        'Look at one bouquet, in cents: `dollars * 100.0 / bouquets`.',
        'dollars AS cost      -- try dollars * 100.0 / bouquets ~> dollars * 100.0 / bouquets AS cost',
        '/1 \\| 50(\\.0)?\\n[\\s\\S]*4 \\| 35(\\.0)?/',
        `CREATE TABLE bills (month INTEGER, dollars INTEGER, bouquets INTEGER);
INSERT INTO bills VALUES (1,9000,18000),(2,12000,27000),(3,16000,41000),(4,21000,60000);`,
      ),
      'The bill has more than doubled, and each bouquet has become cheaper. Both are true. Only one of them is a problem.',
    ),
  ],
  1701: [
    hands(
      'Three companies, seven tools',
      'You’ve seen many good tools in this course. Each needs care, week after week. Choose for the flower shop first, then for Posy, and watch how much time is left for flowers.',
      sim(
        'needany',
        {},
        'Leave at least 90% of the week for flowers, both in the flower shop and at Posy.',
        'flower>=90 posy>=90',
      ),
    ),
    hands(
      'When does it pay off?',
      'In one big program, everybody waits for everybody else, and that grows with each pair of people. Many small ones need care, even if there are only three of you. Where do the two lines cross?',
      python(
        `care = 60          # hours a week for many services; try 10

for people in (3, 8, 20, 40, 80):
    one = 0.035 * people * people
    many = care + 0.4 * people
    better = "one program" if one < many else "many services"
    print(people, "people:", round(one), "or",
          round(many), "hours ->", better)`,
        'Let somebody else run the hard parts: `care = 10`.',
        'care = 60          # hours a week for many services; try 10 ~> care = 10',
        '40 people: 56 or 26 hours -> many services',
      ),
      'It now pays off from about 24 people on, and not only from 48. For eight people, one program still wins.',
    ),
  ],
  1702: [
    hands(
      'The biggest day of the year',
      '50,000 orders on a single Sunday, most of them before noon. You know the date, and you have ten days. A few surprises will come up that nobody has told you about.',
      sim(
        'mothersday',
        {},
        'Get at least 99% of the orders done, and don’t send a single bouquet twice.',
        'share>=99 twice=0 open=1 days<=10',
      ),
    ),
    hands(
      'One order, three ideas',
      'The courier is slow and sends each message twice. Three ideas from this course are in here: the letter, the notebook, and the story of the order. But one of them isn’t being used.',
      js(
        `const letters = []           // sent later, nobody waits
const notebook = new Set()   // numbers we’ve seen
const story = []             // what happened to the order

function order(id) {
  letters.push(id)
  story.push(id + ' ordered')
  return 'Thank you!'
}
function delivered(id) {
  const seen = false         // try notebook.has(id)
  if (seen) return story.push(id + ' again, ignored')
  notebook.add(id)
  story.push(id + ' delivered, mail sent')
}
console.log(order(7))
delivered(7); delivered(7)   // the courier says it twice
console.log(story.join('\\n'))`,
        'Look into the notebook first: `notebook.has(id)`.',
        'const seen = false         // try notebook.has(id) ~> const seen = notebook.has(id)',
        '7 again, ignored',
      ),
      'Without the notebook, the customer gets two mails. With real money, it’d be worse.',
    ),
  ],
} as Record<number, [Page, Page]>
