import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1425: [
    hands(
      'Cut the program into pieces',
      'Thick lines are parts that talk a lot. Tap a part to move it into another program. Red lines go over the network.',
      sim(
        'services',
        {},
        'With 20 people, no two teams should share a program, and at most 8 calls per click may cross a cut.',
        'people>=20 across<=8 crowd<=0 lonely<=0',
      ),
      'Three programs are enough for 20 people. The parts in the middle belong together, whoever wrote them.',
    ),
    hands(
      'What does a cut cost?',
      'Each pair is two parts and how often they call each other. A call inside a program is nearly free.',
      python(
        `calls = {
    ("seats", "cart"): 9,
    ("cart", "payment"): 8,
    ("payment", "tickets"): 5,
    ("tickets", "mail"): 1,
}
own_service = ["cart"]      # try ["mail"]

slow = 0
for (one, other), times in calls.items():
    if (one in own_service) != (other in own_service):
        print(one, "->", other, "crosses the cut", times, "times")
        slow += times * 3          # 3 ms over the network

print("each click takes", slow, "ms longer")`,
        'Move the `mail` out instead of the cart.',
        'own_service = ["cart"] ~> own_service = ["mail"]',
        'each click takes 3 ms longer',
      ),
      'Try a list with both `payment` and `tickets`. Where you cut matters more than how big the piece is.',
    ),
  ],
  1426: [
    hands(
      'Outsmart the slowest one',
      'Each bar is a helper. The page waits for the last one, unless you do something about it.',
      sim(
        'hedge',
        {},
        'Ask 40 helpers and wait for all the answers. At most 5 of 100 pages may be slow, with at most 5% more questions.',
        'helpers>=40 enough>=100 slow<=5 extra<=5',
      ),
      'Asking again after 50 ms is late enough to hardly cost anything, and early enough to save the page.',
    ),
    hands(
      'Whoever answers first',
      'Two helpers, and the first one is having a bad day. The program really waits for the answers.',
      js(
        `const askAgainAfter = 5000   // try 50
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

async function helper(name, ms) {
  await sleep(ms)
  return name
}
const first = helper('helper 1', 600)     // a bad day
const second = sleep(askAgainAfter)
  .then(() => helper('helper 2', 40))

const start = Date.now()
const winner = await Promise.any([first, second])
const time = Date.now() - start
console.log('answer from', winner)
console.log(time < 300 ? 'quick' : 'slow')`,
        'Ask the second one after `50` milliseconds.',
        'askAgainAfter = 5000 ~> askAgainAfter = 50',
        'answer from helper 2',
      ),
      '`Promise.any` takes the first answer that arrives. Real programs also tell the slower one that it may stop.',
    ),
  ],
  1427: [
    hands(
      'Throw a party',
      'Twelve quiet customers need 40 requests a second each. The house can do 1,000. Turn up the loud one.',
      sim(
        'neighbors',
        {},
        'The loud one wants 2,000. Let everybody sleep, and still use at least 95% of the house.',
        'party>=2000 sleepless<=0 used>=95',
      ),
      'The best limit is exactly what the others leave over. With too strict a limit, you’re paying for silence.',
    ),
    hands(
      'Who’s the loud one?',
      'Somebody makes everything slow. The log has a customer number in each line, so ask it.',
      sql(
        `-- Who uses how much, and what do they pay?
SELECT customer,
       COUNT(*) AS requests,
       SUM(milliseconds) AS busy
FROM log
GROUP BY customer
ORDER BY requests DESC;     -- try: busy DESC`,
        'Sort by how long they keep the machine busy: `busy DESC`.',
        'ORDER BY requests DESC;     -- ~> ORDER BY busy DESC;         --',
        '/busy\\nstartup/',
        'log(customer, milliseconds): bakery, 5; bakery, 4; museum, 6; museum, 7; museum, 5; theater, 8; theater, 6; theater, 7; theater, 5; startup, 2400; startup, 3100; startup, 2900; bakery, 5; bakery, 6; museum, 5',
      ),
      'The one with the fewest requests was the loudest. Counting alone would have led you to the wrong door.',
    ),
  ],
  1428: [
    hands(
      'Put servers on the map',
      'The bigger the circle, the more people live there. Green is quick, yellow is bearable, red is slow.',
      sim(
        'closer',
        {},
        'With three places, get to 35 ms on average, and no city above 130 ms.',
        'cost<=3 mean<=35 worst<=130',
      ),
      'Tokyo helps Sydney as well. Now let the page go back and forth four times, and see what that ruins.',
    ),
    hands(
      'How long does light take?',
      'Light in glass covers 200 kilometers per millisecond. Everything else is multiplication.',
      python(
        `kilometers = 16000      # New York to Sydney
round_trips = 4         # try 1

one_way = kilometers / 200
there_and_back = 2 * one_way

print("one trip there and back:", there_and_back, "ms")
print("the page needs", there_and_back * round_trips, "ms")

for fast in [100, 10, 0]:
    total = there_and_back * round_trips + fast
    print("server takes", fast, "ms ->", total, "ms")`,
        'Let the page get by with `1` round trip.',
        'round_trips = 4 ~> round_trips = 1',
        'the page needs 160.0 ms',
      ),
      'Look at the last three lines. A server that’s infinitely fast saves less than a single trip.',
    ),
  ],
  1429: [
    hands(
      'Follow the money',
      'Six lines on the bill, and one fix for each. Which two would you do first?',
      sim(
        'bill',
        {},
        'With 40 million clicks, get the bill down to $31,000 a month with just two fixes.',
        'clicks>=40 month<=31 fixes<=2',
      ),
      'Two fixes save more than a third. All the others together bring only another fifth.',
    ),
    hands(
      'Cost per click',
      'The bill went up every month. Is that bad? Divide it by the clicks to find out.',
      sql(
        `-- Did we get more expensive, or just bigger?
SELECT month,
       dollars,
       dollars AS cents_per_click
       -- try: ROUND(100.0 * dollars / clicks, 2)
FROM bills
ORDER BY month;`,
        'Divide by the clicks, as the comment shows.',
        'dollars AS cents_per_click ~> ROUND(100.0 * dollars / clicks, 2) AS cents_per_click',
        '/0\\.2[^]*0\\.15[^]*0\\.12[^]*0\\.16/',
        'bills(month, dollars, clicks): 2026-09, 12000, 6000000; 2026-10, 18000, 12000000; 2026-11, 26400, 22000000; 2026-12, 41600, 26000000',
      ),
      'Until November, each click got cheaper. In December, something changed, and that’s where you’d look.',
    ),
  ],
  1430: [
    hands(
      'Pack a lighter page',
      'Each color is a part of the page. Slim down the ones you like, and watch how long people wait.',
      sim(
        'diet',
        {},
        'With 10 Mbit/s, get the page there within one second, with at most four changes.',
        'mbit<=10 seconds<=1 fixes<=4',
      ),
      'Now set the connection to 1 Mbit/s, like on a train. Suddenly the last two fixes are worth it, too.',
    ),
    hands(
      'Send less',
      'The list only shows names, but the program sends everything it knows about each show.',
      js(
        `const fields = ['name', 'date', 'cast', 'story', 'poster']
// try ['name', 'date']

const small = shows.map((show) => {
  const copy = {}
  for (const field of fields) copy[field] = show[field]
  return copy
})
const size = (x) => JSON.stringify(x).length

console.log('everything:', size(shows), 'bytes')
console.log('sent:', size(small), 'bytes')
console.log('that is', Math.round(100 * size(small) / size(shows)), '%')`,
        'Send only the name and the date.',
        "'name', 'date', 'cast', 'story', 'poster' ~> 'name', 'date'",
        '/^that is \\d %/',
        `const shows = Array.from({ length: 50 }, (_, i) => ({
  name: 'Show ' + (i + 1),
  date: '2026-12-' + String((i % 28) + 1).padStart(2, '0'),
  cast: Array.from({ length: 8 }, (_, k) => 'Person ' + (i * 8 + k)),
  story: 'It was a dark and stormy night, and nobody in the theater knew what was coming. '.repeat(4),
  poster: 'https://img.example/posters/' + i + '/original-9000x12000.png',
}))`,
      ),
      'Seven percent, and the page looks the same. Phones have less to download, and less to unpack.',
    ),
  ],
  1431: [
    hands(
      'Build a stadium',
      'You have $4,000 and a hundred users. Before each step, decide what to build. Money comes with growth.',
      sim(
        'garage',
        {},
        'Grow to 10 million users without a single breakdown, and without building anything too early.',
        'stage>=6 downs<=0 wasted<=0',
      ),
      'Look only one step ahead. That’s exactly how much you can afford at each point.',
    ),
    hands(
      'When do you have to start?',
      'The load grows each month, and building the next step takes a while. Find the month in which work has to begin.',
      python(
        `load = 20                 # percent of what it can take
growth = 1.25             # 25% more each month
months_to_build = 0       # try 3

month = 0
while load < 100:
    load = load * growth
    month += 1

print("full in month", month)
start = month - months_to_build
print("start in month", start)
print("load on that day:", round(20 * growth ** start), "%")`,
        'Building it takes `3` months.',
        'months_to_build = 0 ~> months_to_build = 3',
        'start in month 5',
      ),
      'At the start, it doesn’t look urgent at all. That’s the difficulty with everything that grows by a percentage.',
    ),
  ],
} as Record<number, [Page, Page]>
