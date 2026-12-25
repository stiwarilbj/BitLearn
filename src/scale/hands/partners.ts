import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, sql } from '../../run/model.ts'

export default {
  1487: [
    hands(
      'When do you hang up?',
      'Each green dot is a good answer on an ordinary day. The dashed line is your limit. Then switch to a bad day.',
      sim(
        'deadline',
        {},
        'Throw away no more than 1 percent of the good answers, and leave at least half of the 200 workers free if the partner hangs.',
        'cut<=1 busy<=100',
      ),
      'Between “too impatient” and “everyone’s on hold”, there are just a few seconds. You find them by looking at good days.',
    ),
    hands(
      'Read the limit from the numbers',
      'The program sorts the last 20 answers of the partner and counts how many would be cut off by your limit.',
      python(
        `answers = [0.2, 0.3, 0.2, 0.4, 0.3, 0.2, 1.9, 0.3, 0.2, 0.3,
           0.5, 0.2, 0.3, 0.2, 0.8, 0.3, 0.2, 0.4, 0.3, 1.2]
limit = 0.5              # seconds: try 3
people_a_second = 20

cut = [a for a in answers if a > limit]
print("half of them take up to", sorted(answers)[9], "s")
print("the slowest takes", max(answers), "s")
print("cut off:", 100 * len(cut) // len(answers), "percent")
print("workers stuck if the partner hangs:",
      round(people_a_second * limit))`,
        'Half a second sounds generous, but it cuts off 15 percent. Try 3 seconds.',
        'limit = 0.5              # seconds: try 3 ~> limit = 3',
        '/cut off: 0 percent\\nworkers stuck if the partner hangs: 60/',
      ),
      'Now try 60, as in many libraries. 1,200 workers would be stuck, and you have 200.',
    ),
  ],
  1488: [
    hands(
      'Let the herd come back slowly',
      'Three layers, and each of them tries again. The curve shows when a thousand failed calls come back.',
      sim(
        'tryagain',
        {},
        'Make it work at least 99.9 percent of the time, with at most 1.5 times the load, and no more than 50 calls coming back at once.',
        'works>=99.9 load<=1.5 peak<=50',
      ),
      'Trying again is medicine. It depends on the dose, and on not having three doctors prescribe it.',
    ),
    hands(
      'Wait a little longer each time',
      'Five callers fail at the same moment. The program prints when each of them tries again.',
      python(
        `import random
random.seed(4)

def wait(attempt):
    seconds = 2 ** attempt               # 1, 2, 4 ...
    return seconds                       # try: * random.random()

for caller in ["Ana", "Ben", "Cleo", "Dev", "Kim"]:
    at, times = 0, []
    for attempt in range(3):
        at += wait(attempt)
        times.append(round(at, 1))
    print(caller, "tries again after", times)`,
        'All five still arrive at the same time. Add some chance: `seconds * random.random()`.',
        'return seconds                       # try: * random.random() ~> return seconds * random.random()',
        '/^(?!.*after \\[1, 3, 7\\])Ana tries again after \\[\\d/',
      ),
      'Five people, five different moments. With a thousand, that’s the difference between a wave and a drizzle.',
    ),
  ],
  1489: [
    hands(
      'Tune the fuse',
      'For half a minute, the partner is gone. Each column is one second with five calls, and the strip below shows the fuse.',
      sim(
        'fuse',
        {},
        'Let no more than 12 calls wait in vain, block no more than 5 good ones, and don’t blow for a hiccup.',
        'waited<=12 blocked<=5 wrong<=0 on>=1',
      ),
      'Without the fuse, 152 calls waited in vain. It didn’t repair the partner. It just kept a small thing small.',
    ),
    hands(
      'Build a fuse',
      'A fuse needs only two numbers: how many failures in a row, and until when it rests. The partner is down from second 2 to 7.',
      python(
        `blows_after = 99       # failures in a row: try 2
rests_for = 3          # seconds

failures, rests_until, waited = 0, 0, 0

for second in range(12):
    if second < rests_until:
        print(second, "-- not now")
        continue
    if 2 <= second <= 7:           # the partner is down
        failures += 1
        waited += 3
        print(second, "waited 3 seconds for nothing")
        if failures >= blows_after:
            rests_until = second + 1 + rests_for
    else:
        failures = 0
        print(second, "paid")
print("waited in total:", waited, "seconds")`,
        'The fuse never blows. Make it blow after 2 failures.',
        'blows_after = 99       # failures in a row: try 2 ~> blows_after = 2',
        '/waited in total: 9 seconds/',
      ),
      'Second 7 was the test call. It still failed, so the fuse rested again. The next one goes through.',
    ),
  ],
  1490: [
    hands(
      'Build the walls',
      'Suggestions are hanging, and the whole ship is under water. Build walls, and give each room the right size.',
      sim(
        'bulkhead',
        {},
        'Keep all other rooms at 100 percent when the suggestions hang, and give every room enough for an ordinary day.',
        'others>=100 normal>=100',
      ),
      'The smallest rooms got the smallest numbers. That’s the trick: a leak can’t take more than you’ve given it.',
    ),
    hands(
      'Six workers and not one more',
      'A hundred visitors arrive one after the other. Each needs a worker for suggestions, and suggestions never come back.',
      js(
        `const workers = 60
const onlyForSuggestions = 60        // try 6

let stuck = 0, sold = 0, leftOut = 0

for (let visitor = 1; visitor <= 100; visitor++) {
  if (stuck === workers) continue    // nobody left to help
  if (stuck < onlyForSuggestions) stuck++
  else leftOut++                     // page without suggestions
  if (stuck < workers) sold++
}
console.log('workers stuck:', stuck, 'of', workers)
console.log('pages without suggestions:', leftOut)
console.log('tickets sold:', sold, 'of 100')`,
        'Suggestions may take everyone at the moment. Allow them only 6.',
        'const onlyForSuggestions = 60        // try 6 ~> const onlyForSuggestions = 6',
        '/workers stuck: 6 of 60[^]*tickets sold: 100 of 100/',
      ),
      '94 people didn’t see any suggestions. Not one of them has complained about it.',
    ),
  ],
  1491: [
    hands(
      'Three times too many',
      'The shop can answer 100 a second, and 300 are coming. Decide who gets in, and how long the line may be.',
      sim(
        'shed',
        {},
        'At 300 requests a second, serve every single buyer, and give at least 95 useful answers a second.',
        'pay>=100 useful>=95',
      ),
      'The server worked just as hard before. Only now, somebody is still there when the answer comes.',
    ),
    hands(
      'How long may the line get?',
      'Every second, 30 people arrive, and 10 can be served. Whoever has waited for more than 3 seconds has left.',
      python(
        `from collections import deque
longest = 1000        # places in line: try 20

line, happy, wasted = deque(), 0, 0

for second in range(30):
    for person in range(30):
        if len(line) < longest:
            line.append(second)      # when they came
    for _ in range(min(10, len(line))):
        waited = second - line.popleft()
        if waited <= 3:
            happy += 1
        else:
            wasted += 1              # nobody's there anymore

print("served in time:", happy)
print("worked for nothing:", wasted)`,
        'Too long a line, and most of the work is wasted. Allow 20 places.',
        'longest = 1000        # places in line: try 20 ~> longest = 20',
        '/served in time: 300\\nworked for nothing: 0/',
      ),
      'You turned away more people, and five times as many are happy. That feels wrong until you’ve seen it.',
    ),
  ],
  1492: [
    hands(
      'Five nights, five broken things',
      'Each night, a different piece of the page is broken. Decide for each one what happens then.',
      sim(
        'gracefully',
        {},
        'Sell at least 80 percent on average, without selling a single seat twice.',
        'sold>=80 wrong<=0',
      ),
      'Four of the five nights hardly cost anything anymore. The fifth is where your attention belongs.',
    ),
    hands(
      'Leave out what’s missing',
      'The page is put together from four pieces, and the reviews are down tonight.',
      js(
        `const services = {
  seats: () => 'Row 7: seats 12 and 13 are free',
  price: () => '$40 each',
  reviews: () => { throw Error('reviews are down') },
  suggestions: () => 'Also like: Othello',
}
const must = ['seats', 'price', 'reviews']   // try without reviews

for (const [name, load] of Object.entries(services)) {
  try {
    console.log(load())
  } catch (problem) {
    if (must.includes(name)) { console.log('OOPS, NO PAGE'); break }
    console.log('(' + name + ' left out)')
  }
}`,
        'Somebody has put the reviews on the list of things that must work. Take them off.',
        "const must = ['seats', 'price', 'reviews']   // try without reviews ~> const must = ['seats', 'price']",
        '/\\(reviews left out\\)\\nAlso like: Othello/',
      ),
      'It took one word. The hard part is having the list at all, and arguing about what’s on it.',
    ),
  ],
  1493: [
    hands(
      'Cut the power halfway',
      'Order and ticket have to match. Choose how the shop does it, and let the power fail at every possible moment.',
      sim(
        'outbox',
        {},
        'Find a way in which order and ticket match afterward, no matter when the power fails.',
        'bad<=0',
      ),
      'It took two halves: a note that survives the power cut, and somebody who recognizes a repeat.',
    ),
    hands(
      'Look into the tray',
      'The outbox is an ordinary table. This query shows what’s in it, oldest first.',
      sql(
        `SELECT tray.id, orders.name, tray.minutes_ago
FROM tray
JOIN orders ON orders.id = tray.order_id
-- WHERE tray.sent = 'no'
ORDER BY tray.minutes_ago DESC`,
        'You only care about what’s still waiting. Remove the dashes in front of `WHERE`.',
        '-- WHERE tray.sent ~> WHERE tray.sent',
        '/^id[^\\n]*\\n4[^\\n]*Ben[^\\n]*47\\n6/',
        `orders(id, name): 4709, Kim; 4710, Sam; 4711, Ben; 4712, Ana; 4713, Lou
tray(id, order_id, sent, minutes_ago): 1, 4709, yes, 95; 2, 4710, yes, 60; 4, 4711, no, 47; 5, 4712, yes, 12; 6, 4713, no, 0`,
      ),
      'Lou’s note is brand new. Ben’s has been lying there for 47 minutes. That’s worth an alarm.',
    ),
  ],
  1494: [
    hands(
      'Save Friday evening',
      'You had eight days to prepare. Choose, and see how the evening goes.',
      sim(
        'partner',
        {},
        'Sell at least 90 percent of the seats, keep the shop open, charge nobody twice, and use 8 days at most.',
        'sold>=90 look>=95 twice<=0 days<=8',
      ),
      'Trying five more times cost nothing, and did the most damage. Holding the seats was the best four days of the year.',
    ),
    hands(
      'Charge later, and only once',
      'The tray holds five payments, and one of them was put in twice. The program goes through it once the partner is back.',
      python(
        `tray = [("p-1", "Ana", 80), ("p-2", "Ben", 40), ("p-2", "Ben", 40),
        ("p-3", "Lou", 120), ("p-4", "Sam", 40)]
check_numbers = False      # try True

done, total = set(), 0

for number, name, dollars in tray:
    if check_numbers and number in done:
        print(number, name, "already paid, skipped")
        continue
    done.add(number)
    total += dollars
    print(number, name, "charged $" + str(dollars))

print("total: $" + str(total))`,
        'Ben was charged twice. Have the program look at the numbers: `True`.',
        'check_numbers = False      # try True ~> check_numbers = True',
        '/p-2 Ben already paid, skipped[^]*total: \\$280/',
      ),
      'Three lines and a number, and you may empty the tray as often as you like.',
    ),
  ],
} as Record<number, [Page, Page]>
