import { hands, lab, type Page } from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  169: [
    hands(
      'The average, the middle and the end',
      '98 calls are quick, one is slow, and one is terrible. Three numbers describe the same hundred calls, and each tells a different story.',
      python(
        `times = [20] * 98 + [200] + [3000]  # ms, try 20 at the end
times.sort()

average = sum(times) / len(times)
print("average:", round(average), "ms")

def percentile(p):
    # Line everyone up and walk p percent of the way.
    return times[int(len(times) * p / 100) - 1]

print("middle: ", percentile(50), "ms")
print("p99:    ", percentile(99), "ms")
print("worst:  ", times[-1], "ms")`,
        'Remove the terrible one: change `[3000]` to `[20]`.',
        '[3000] ~> [20]',
        'average: 22',
      ),
    ),
    hands(
      'Walk along the line',
      '95 calls take 20 ms, four take 200 ms, and one takes two seconds. Somewhere in this line, 20 turns into 200.',
      lab('Find the lowest percentile that shows 200 ms.'),
    ),
  ],
  170: [
    hands(
      'Ask enough servers, and one is slow',
      'Each server is fast 99% of the time. But a page is only done when its slowest server has answered, so the chance to get lucky everywhere shrinks with every server you add.',
      python(
        `fast = 0.99        # chance that one server is fast
servers = 10       # change me

all_fast = fast ** servers
slow_pages = 100 * (1 - all_fast)

chart([100 * (1 - fast ** n) for n in range(0, 201, 10)],
      "Slow pages in %, for 0 to 200 servers")
print("servers per page:", servers)
print("slow pages:", round(slow_pages), "%")
if slow_pages > 50:
    print("Most pages are slow now.")`,
        'Between 60 and 80 servers, it tips over. Try `100`.',
        'servers = 10  ~> servers = 100',
        'Most pages are slow now.',
      ),
    ),
    hands(
      'One percent, many times',
      'Each branch is slow in one call out of a hundred. Add branches until more than five percent of all pages meet a slow one.',
      lab('Find the smallest number of branches that crosses 5%.'),
    ),
  ],
  171: [
    hands(
      'How long until the line is gone?',
      '120 jobs are waiting. Every second, 30 new ones arrive and 50 get done. The line shrinks by the difference.',
      python(
        `waiting = 120
arriving = 30  # per second
done = 50  # per second, try 35

seconds = 0
while waiting > 0 and seconds < 1000:
    waiting += arriving - done
    seconds += 1
    if seconds <= 3:
        print("after", seconds, "s:", waiting, "waiting")

print("empty after", seconds, "seconds")`,
        'Slow the workers down: set `done` to `35`.',
        'done = 50 ~> done = 35',
        'empty after 24 seconds',
      ),
    ),
    hands(
      'Clear it in five seconds',
      '150 jobs are waiting, and 35 more arrive every second. Your workers have to handle the new ones and the old ones.',
      lab('Find the slowest rate that empties the queue within 5 seconds.'),
    ),
  ],
  172: [
    hands(
      'Three times three times three',
      'Each layer tries three times. A single click at the top turns into a flood at the bottom, just when the database is already struggling.',
      python(
        `attempts = [3, 3, 3]  # app, gateway, service. Try 3, 1, 1

calls = 1
for layer, tries in zip(["app", "gateway", "service"], attempts):
    calls *= tries  # every call from above is repeated
    print(layer, "sends", calls)

print("one click, database calls:", calls)`,
        'Let only one layer retry: use `[3, 1, 1]`.',
        '[3, 3, 3] ~> [3, 1, 1]',
        'database calls: 3',
      ),
    ),
    hands(
      'Stay below twelve',
      'The gateway and the service may try twice each. How many attempts can the last layer have before the database gets more than 12 calls?',
      lab('Find the largest limit that keeps the total at 12 or less.'),
    ),
  ],
  173: [
    hands(
      'Everyone at once',
      'Sixty clients lost their connection, and all come back in the same second. The server can take 20. Give each one a random moment instead.',
      python(
        `import random
random.seed(4)
spread = 1  # seconds to choose from, try 6
limit = 20

load = [0] * 8
for client in range(60):
    # Each client rolls its own dice.
    load[random.randrange(spread)] += 1

too_much = sum(1 for n in load if n > limit)
print("over the limit in", too_much, "seconds")
chart(load, "Retries per second")`,
        'Spread them out: set `spread` to `6`.',
        'spread = 1 ~> spread = 6',
        'over the limit in 0 seconds',
      ),
    ),
    hands(
      'The fewest slots that work',
      'Now you deal out the time slots evenly. Each slot may get 15 retries at most. Use as few slots as you can.',
      lab('Spread the retries until no slot has more than 15.'),
    ),
  ],
  174: [
    hands(
      'Payments first',
      'You can handle 40 requests per second. Payments come first, and the extras get whatever is left.',
      python(
        `capacity = 40  # per second, try 30
wishes = [("payments", 25), ("search", 8), ("reviews", 10)]

left = capacity
for name, wanted in wishes:  # the most important one comes first
    served = min(wanted, left)
    left -= served
    print(name + ":", served, "of", wanted)

print("unused:", left)`,
        'Lose half of the capacity: set `capacity` to `30`.',
        'capacity = 40 ~> capacity = 30',
        'reviews: 0 of 10',
      ),
    ),
    hands(
      'Drop as little as you can',
      'Capacity falls to 90. The 70 core requests are safe. Of the 50 optional ones, some have to go.',
      lab('Drop the fewest optional requests that make everything fit.'),
    ),
  ],
  175: [
    hands(
      'Find the longest child',
      'A trace is a list of spans. Each one knows its parent, its start and its end. What a span does itself is the part that no child covers.',
      python(
        `# (name, parent, start, end) in ms
spans = [("shop", None, 0, 120),
         ("database", "shop", 20, 90),  # try 35
         ("prices", "shop", 92, 110)]

own = {}
for name, parent, start, end in spans:
    children = [e - s for n, p, s, e in spans if p == name]
    own[name] = end - start - sum(children)
    print(name, "takes", end - start, "and works", own[name])
print("most time in:", max(own, key=own.get))`,
        'Speed up the database: change its end from `90` to `35`.',
        '("database", "shop", 20, 90) ~> ("database", "shop", 20, 35)',
        'most time in: shop',
      ),
    ),
    hands(
      'Collect one story',
      'Thousands of requests write their spans into one table. The trace ID ties together those that belong to the same click.',
      sql(
        `SELECT service, start_ms, end_ms - start_ms AS ms
FROM spans
WHERE trace = 'T9' -- try T4
ORDER BY start_ms;`,
        'Follow another request: change `T9` to `T4`.',
        "'T9' ~> 'T4'",
        'login',
        'spans(trace, service, start_ms, end_ms): T9, shop, 0, 120; T4, login, 3, 40; T9, database, 20, 90; T7, search, 25, 61; T9, prices, 92, 110; T4, database, 10, 30',
      ),
    ),
  ],
  176: [
    hands(
      'A spiral, second by second',
      'The server is a little too slow. Unanswered calls come back as retries, and those make it even slower. Watch the load rise by itself.',
      python(
        `capacity = 100
users = 110  # a bit more than it can handle
retries = 2  # per failed call, try 0

load = users
history = [load]
for second in range(8):
    failed = max(0, load - capacity)
    # Every failure knocks again in the next second.
    load = users + min(failed * retries, 900)
    history.append(load)

print("load at the end:", load)
chart(history, "Calls per second")`,
        'Allow no retries: set `retries` to `0`.',
        'retries = 2 ~> retries = 0',
        'load at the end: 110',
      ),
    ),
    hands(
      'Open the door slowly',
      'The queue is empty and the service is healthy again. Let everyone in at once, and it falls over. The program opens the door step by step.',
      js(
        `const steps = [5, 25, 50, 100] // percent of the users, try [100]
let warm = 10 // percent it can handle with a cold cache

for (const percent of steps) {
  if (percent > warm) {
    console.log(percent + '%: too much, down again')
    break
  }
  // Each step warms up the cache for the next one.
  warm = Math.min(100, percent * 5)
  console.log(percent + '%: fine, ready for', warm + '%')
}`,
        'Open it completely right away: use `[100]`.',
        'const steps = [5, 25, 50, 100] ~> const steps = [100]',
        'down again',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
