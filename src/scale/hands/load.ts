import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1393: [
    hands(
      'Turn up the crowd',
      'Add visitors slowly and watch the curve. Then hire cooks. The marker shows where you are.',
      sim(
        'ceiling',
        {},
        'Serve 300 visitors a second within 40 ms, with as few cooks as possible.',
        'load>=300 takes<=40 workers<=7',
      ),
      'Between 60 and 80 percent, nearly nothing happens. Between 90 and 95, the waiting time doubles.',
    ),
    hands(
      'Calculate your own ceiling',
      'This program tries out one crowd after the other and shows how busy the kitchen is.',
      python(
        `cooks = 2      # try 5
ms_per_order = 20

ceiling = cooks * 1000 / ms_per_order
print("ceiling:", ceiling, "orders per second")

for visitors in [50, 90, 150, 220]:
    busy = visitors / ceiling
    if busy >= 1:
        print(visitors, "-> the line grows forever")
    else:
        waits = ms_per_order / (1 - busy)
        print(visitors, "->", round(waits), "ms")`,
        'Hire enough cooks so that all four crowds get an answer.',
        'cooks = 2 ~> cooks = 5',
        '220 -> 167 ms',
      ),
      'The formula is a rough one that treats all cooks as a single fast one. It bends in the right place.',
    ),
  ],
  1394: [
    hands(
      'Widen the pipe',
      'Tap a part to add a server to it. The red one decides how much gets through.',
      sim(
        'narrow',
        {},
        'Get 700 orders a second through for at most $1,250 a month.',
        'through>=700 cost<=1250',
      ),
      'Every time you fix the red part, another one turns red. That’s normal, and it’s a good sign.',
    ),
    hands(
      'Let the program find it',
      'Each station of the shop has a limit. The smallest one is what the whole shop can do.',
      js(
        `const perSecond = {
  web: 500,
  shop: 150,   // try 600
  database: 400,
  payment: 350,
}
let narrow = 'web'
for (const name in perSecond) {
  if (perSecond[name] < perSecond[narrow]) narrow = name
}
console.log('the shop does', perSecond[narrow], 'per second')
console.log('because of:', narrow)`,
        'Make the narrowest station four times as strong, and see who’s next.',
        'shop: 150, ~> shop: 600,',
        'because of: payment',
      ),
      'You paid for 600 and got 350. To get further, you’d have to call the payment partner.',
    ),
  ],
  1395: [
    hands(
      'Open the doors',
      'The café has 48 seats. Set how many come in and how long they stay, and then open it.',
      sim(
        'inside',
        {},
        'Let in 12 people a minute, and never run out of seats in 40 minutes.',
        'come>=12 most<=48 ran>=30',
      ),
      'The room fills up for as long as one guest stays. After that, it holds steady, all by itself.',
    ),
    hands(
      'Check the rule with a real log',
      'Each line is one visitor: when they came and when they left. The program counts who’s inside, minute by minute.',
      python(
        `minutes_they_stay = 3   # try 6
come_per_minute = 5

visits = []
for minute in range(60):
    for person in range(come_per_minute):
        visits.append((minute, minute + minutes_they_stay))

for now in [2, 20, 40]:
    inside = 0
    for came, left in visits:
        if came <= now < left:
            inside += 1
    print("minute", now, "->", inside, "inside")

print("the rule says:", come_per_minute * minutes_they_stay)`,
        'Let everybody stay for `6` minutes.',
        'minutes_they_stay = 3 ~> minutes_they_stay = 6',
        'the rule says: 30',
      ),
      'Twice as long means twice as full. At minute 2, the rule doesn’t fit yet, because nobody has left.',
    ),
  ],
  1396: [
    hands(
      'Three ways to look at it',
      'Switch between the three numbers for your dashboard, and then let a page ask many servers.',
      sim(
        'tails',
        {},
        'Let each page ask 40 servers, and still have at most 10 slow pages out of 100.',
        'parts>=40 pages<=10',
      ),
      'You had to get from 1% down to about 0.2%. The more parts a page has, the better each one must be.',
    ),
    hands(
      'Sort first, then count',
      'Ten answers, in milliseconds. One of them was terrible. See which number notices.',
      python(
        `answers = [52, 48, 61, 55, 1900, 47, 58, 50, 63, 49]
percent = 50   # try 95

line = sorted(answers)
place = int(len(line) * percent / 100)
average = sum(answers) / len(answers)

print("sorted:", line)
print("average:", round(average), "ms")
print("p" + str(percent) + ":", line[place], "ms")`,
        'Look at the end of the line instead of the middle.',
        'percent = 50 ~> percent = 95',
        'p95: 1900 ms',
      ),
      'The average of 238 ms fits nobody here. Nine people waited about 50, and one waited almost two seconds.',
    ),
  ],
  1397: [
    hands(
      'Hire more cooks',
      'The colored bars can be shared, and the red one can’t. Add cooks and see how much shorter the evening gets.',
      sim(
        'helpers',
        {},
        'Get dinner ready 10 times as fast, with at most 24 cooks.',
        'faster>=10 helpers<=24',
      ),
      'Now let the cooks agree with each other, and add more of them. At some point, the curve goes down.',
    ),
    hands(
      'Is the next server worth it?',
      'The program doubles the servers again and again, and shows how much faster it really gets.',
      js(
        `const shared = 0.8   // try 0.98
const alone = 1 - shared

let before = 1
for (const servers of [1, 2, 4, 8, 16, 32]) {
  const speed = 1 / (alone + shared / servers)
  const gain = Math.round((speed / before - 1) * 100)
  console.log(servers, 'servers:', speed.toFixed(1), 'x  +' + gain + '%')
  before = speed
}`,
        'Make `98%` of the work shareable, and compare the last line.',
        'shared = 0.8 ~> shared = 0.98',
        '32 servers: 19.8 x',
      ),
      'At 80%, going from 16 to 32 servers brings you 11%. That’s a lot of money for very little.',
    ),
  ],
  1398: [
    hands(
      'Build the same strength twice',
      'You need 4,000 requests a second, marked in black. Choose a size and a number, and tap a machine to break it.',
      sim(
        'bigger',
        {},
        'Keep all 4,000 even with one broken machine, for less than $500 a month.',
        'worst>=4000 cost<500 broken>=1',
      ),
      'Two giants would do it, too. They’d cost seven times as much, and one of them would only stand around.',
    ),
    hands(
      'Compare the offers',
      'A price list from a cloud provider. The query calculates how many of each size you need, with one to spare.',
      sql(
        `-- How much for 4,000 requests per second, plus a spare?
SELECT size, 4000 / requests + 1 AS machines,
       (4000 / requests + 1) * price AS dollars
FROM offers
ORDER BY dollars DESC;   -- cheapest at the bottom`,
        'Put the cheapest offer at the top: turn `DESC` into `ASC`.',
        'DESC;   -- cheapest at the bottom ~> ASC;   -- cheapest on top',
        '/dollars\\nsmall/',
        'offers(size, requests, price): small, 500, 40; medium, 1000, 85; large, 2000, 190; huge, 4000, 520',
      ),
      'The small ones win here. In real life, somebody also has to look after nine machines, and that costs time.',
    ),
  ],
  1399: [
    hands(
      'Put together an honest test',
      'With no box ticked, the test is quick and wrong. Each box takes work and removes a lie.',
      sim(
        'rehearsal',
        {},
        'Get within 12% of the truth in at most 10 hours of work.',
        'gap<=12 hours<=10',
      ),
      'You skipped the leak. That’s fine for tomorrow, as long as you know what you’ve skipped.',
    ),
    hands(
      'Read the busiest second',
      'The log has one line per request, starting with the time. Count the lines for each second.',
      shell(
        `# How many requests came in each second?
cut -d' ' -f1 access.log | sort | uniq -c`,
        'Sort by the count, biggest first: add `| sort -rn | head -1`.',
        'uniq -c ~> uniq -c | sort -rn | head -1',
        '/5 10:00:02(?![^]*10:00:04)/',
        `access.log=10:00:01 GET /\\n10:00:01 GET /show/7\\n10:00:02 GET /\\n10:00:02 GET /show/7\\n10:00:02 GET /show/7\\n10:00:02 GET /cart\\n10:00:02 POST /pay\\n10:00:03 GET /\\n10:00:03 GET /show/9\\n10:00:04 GET /cart`,
      ),
      'That’s your real peak, taken from a real day. Start your test there, and then double it.',
    ),
  ],
  1400: [
    hands(
      'Plan the sale',
      'Three sliders, and tomorrow at ten you’ll know if they were right. The black marks are the limits.',
      sim(
        'saleplan',
        {},
        'Sell all 5,000 tickets in 14 minutes or less, with 12 servers, and stay under both marks.',
        'busy<=70 pay<=100 minutes<=14 servers<=12',
      ),
      'Leave the people alone and add only servers. You’ll see that the second bar doesn’t move at all.',
    ),
    hands(
      'The sheet as a program',
      'All numbers of the evening in one place. Change one, and see what it does to the rest.',
      python(
        `let_in = 4000        # people per minute, try 1000
minutes_to_pay = 3

in_the_shop = let_in * (minutes_to_pay + 2)
clicks = in_the_shop / 2
servers = int(clicks / 210) + 1
payments = let_in * 0.6

print("in the shop:", in_the_shop)
print("servers:", servers)
print("payments per minute:", int(payments), "of 600")
if payments > 600:
    print("the payment partner hangs up")
else:
    print("sold out after", round(5000 / payments), "minutes")`,
        'Let in only `1000` people per minute.',
        'let_in = 4000 ~> let_in = 1000',
        'sold out after 8 minutes',
      ),
      'Four times slower at the door, and everybody inside is faster. That’s the idea behind every waiting room.',
    ),
  ],
} as Record<number, [Page, Page]>
