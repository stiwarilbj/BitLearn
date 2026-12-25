import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1479: [
    hands(
      'Hang up four curves',
      'There’s room for four on the wall. Then live through five mornings, and see whether you’d have noticed anything.',
      sim(
        'golden',
        {},
        'With four curves at most, notice what’s going on in all five mornings.',
        'seen>=5 screens<=4',
      ),
      'The room temperature was very interesting. It just never told you that customers were in trouble.',
    ),
    hands(
      'Get four numbers out of a log',
      'Each line is one request from the last ten seconds: did it work, and how long did it take? The program makes four numbers of it.',
      python(
        `requests = [("ok", 0.3), ("ok", 0.4), ("ok", 0.2), ("error", 0.01),
            ("ok", 0.5), ("ok", 7.9), ("ok", 0.3), ("error", 0.01),
            ("ok", 0.4), ("ok", 0.3)]
disk_used, disk_size = 460, 500

counted = requests       # try [r for r in requests if r[0] == "ok"]
times = sorted(seconds for state, seconds in counted)
errors = sum(1 for state, _ in requests if state == "error")

print("traffic:", len(requests) / 10, "a second")
print("errors:", round(100 * errors / len(requests)), "%")
print("typical wait:", times[len(times) // 2], "s")
print("slowest wait:", times[-1], "s")
print("disk:", round(100 * disk_used / disk_size), "% full")`,
        'Quick errors make the typical wait look better. Count only the good ones: use the line after “try”.',
        'counted = requests       # try [r for r in requests if r[0] == "ok"] ~> counted = [r for r in requests if r[0] == "ok"]',
        '/typical wait: 0.4 s/',
      ),
      'The typical wait went up, although nothing has changed. You’ve only stopped flattering yourself.',
    ),
  ],
  1480: [
    hands(
      'Write a line for 3 am',
      'Choose what each line of the log holds. Below, you’ll see which questions it can answer, and what it costs.',
      sim(
        'logbook',
        {},
        'Answer all four questions for less than $15 a month, without a single secret in the log.',
        'answered>=4 cost<=15 secret<=0',
      ),
      'Fewer bytes and more answers. What counts isn’t how much you write down, but whom you write it for.',
    ),
    hands(
      'Find Ana’s order',
      'Ana’s on the phone. The log has names and values in each line, so you can filter it like a table.',
      shell(
        `# Which orders failed tonight?
grep "result=timeout" shop.log

# How many payments went to each result?
grep "pay" shop.log | grep -o "result=[a-z]*" | sort | uniq -c

# Now only Ana, customer 812: grep "customer=812" shop.log
`,
        'Ana is customer 812. Look at everything Ana did tonight: `grep "customer=812" shop.log`.',
        '# Now only Ana, customer 812: grep "customer=812" shop.log ~> grep "customer=812" shop.log',
        '/18:01 view customer=812/',
        `shop.log=18:01 view customer=812 show=hamlet took=0.2\\n18:02 view customer=640 show=othello took=0.3\\n18:03 pay order=4710 customer=640 took=0.4 result=ok\\n18:04 pay order=4711 customer=812 took=9.2 result=timeout\\n18:05 pay order=4712 customer=233 took=9.1 result=timeout\\n18:06 pay order=4713 customer=812 took=0.5 result=ok`,
      ),
      'Now you can say, “the first try failed, the second one worked. You’ve only paid once.” That took ten seconds.',
    ),
  ],
  1481: [
    hands(
      'Shorten a purchase',
      'Each bar is one step of a single purchase. Find out where the time goes, and take it out.',
      sim(
        'spanline',
        {},
        'Bring the purchase below 600 milliseconds with no more than three changes.',
        'total<=600 changes<=3',
      ),
      'Ana now waits less than half as long, and not a single server got faster.',
    ),
    hands(
      'Draw a trace',
      'Each step has a start and a length, in milliseconds. The program draws them below each other, like tracing tools do.',
      python(
        `steps = [("sign-in", 0, 40),
         ("seat 1", 40, 60), ("seat 2", 100, 60),
         ("seat 3", 160, 60), ("seat 4", 220, 60),
         ("payment", 280, 420)]

def order(step):
    return step[1]          # by start: try -step[2] for length

for name, start, length in sorted(steps, key=order):
    bar = " " * (start // 20) + "#" * (length // 20)
    print((name + "       ")[:8], bar)`,
        'Sort by length to see what costs the most: use `-step[2]`.',
        'return step[1]          # by start: try -step[2] for length ~> return -step[2]',
        '/^payment[^]*sign-in/',
      ),
      'By start, you see the staircase. By length, you see the payment. You need both views.',
    ),
  ],
  1482: [
    hands(
      'Pay for labels',
      'Two counters, six labels. Each label multiplies the numbers of its counter. Below, you’ll see which questions they answer.',
      sim(
        'cardinal',
        {},
        'Answer all three questions for no more than $20 a month.',
        'answered>=3 cost<=20',
      ),
      'One counter that knew everything cost $576. Two that share the work cost $16.',
    ),
    hands(
      'Count the numbers',
      'This program calculates how many numbers a counter has to keep, and what that costs in a month.',
      python(
        `values = {"page": 12, "went well": 2, "server": 8,
          "country": 60, "customer": 1_000_000}

labels = ["page", "went well", "customer"]   # try "server"

numbers = 1
for label in labels:
    numbers = numbers * values[label]
    print("with", label, "->", numbers, "numbers")

print("a month: $", round(numbers * 0.05, 2))`,
        'Dev wanted to know which customer it was. Replace `"customer"` with `"server"`.',
        `labels = ["page", "went well", "customer"]   # try "server" ~> labels = ["page", "went well", "server"]`,
        '/a month: \\$ 9.6/',
      ),
      'One word in a list, and the bill goes from over a million dollars to less than ten.',
    ),
  ],
  1483: [
    hands(
      'Make the peak disappear',
      'At 6:20 pm, everyone waited for six seconds. Move the slider, and watch how the evening gets quieter and quieter.',
      sim(
        'zoomout',
        {},
        'Show the whole day with no more than 24 points, and still see a peak of at least 5 seconds.',
        'points<=24 top>=5',
      ),
      'You didn’t need more points. You needed a different question for each point: not “on average?” but “at worst?”.',
    ),
    hands(
      'Three groups, one average',
      'Three times ten visitors, with waiting times in seconds. The program prints the average of each group.',
      python(
        `groups = {
    "all the same": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
    "two groups": [0.5] * 5 + [3.5] * 5,
    "one far out": [0.5] * 9 + [15.5],
}
def number(times):
    return sum(times) / len(times)       # try max(times)

for name, times in groups.items():
    print(name + ":", number(times), "seconds")

chart(groups["one far out"], "One far out")`,
        'Three groups, three identical numbers. Try `max(times)`.',
        'return sum(times) / len(times)       # try max(times) ~> return max(times)',
        '/two groups: 3.5 seconds\\none far out: 15.5/',
      ),
      'The average hid that somebody waited for 15 seconds. The picture shows it at a glance.',
    ),
  ],
  1484: [
    hands(
      'Clean up the alarms',
      'Seven alarms may wake Dev at the moment. Each bell is one call in a week.',
      sim(
        'wolf',
        {},
        'Catch all three real troubles, with no more than four calls a week.',
        'caught>=2.9 rings<=4',
      ),
      'You switched off four alarms, and more was noticed. A call means something again.',
    ),
    hands(
      'Which alarms have earned their place?',
      'After each call, Dev wrote down whether it was worth getting up. This program goes through the list once a month.',
      js(
        `const calls = [
  { alarm: 'processor high', times: 38, useful: 0 },
  { alarm: 'purchases halved', times: 3, useful: 3 },
  { alarm: 'server restarted', times: 21, useful: 1 },
  { alarm: 'disk full in 4 hours', times: 4, useful: 3 },
]
const atLeast = 0            // percent: try 50

for (const c of calls) {
  const worth = Math.round(100 * c.useful / c.times)
  const verdict = worth >= atLeast ? 'keep' : 'DELETE'
  console.log(c.alarm + ':', worth + '% useful,', verdict)
}`,
        'So far, everything stays. Only keep alarms that are useful at least half of the time.',
        'const atLeast = 0            // percent: try 50 ~> const atLeast = 50',
        '/processor high: 0% useful, DELETE[^]*server restarted: 5% useful, DELETE/',
      ),
      'Two fewer alarms, and 59 fewer calls. Dev’s colleagues will hardly recognize Dev.',
    ),
  ],
  1485: [
    hands(
      'Look from somewhere else',
      'Four troubles, one after the other. Each look rules out some causes, until only one fits.',
      sim(
        'outside',
        {},
        'Find the cause of all four troubles with no more than eight looks.',
        'solved>=4 looks<=8',
      ),
      'Two of the four troubles couldn’t be seen from the office at all. From there, everything worked.',
    ),
    hands(
      'Ask four cities',
      'Four robots report every minute. The program decides whether that’s a reason to wake someone.',
      python(
        `reports = {"6:01": {"New York": 1, "Denver": 0, "Toronto": 1, "LA": 1},
           "6:02": {"New York": 1, "Denver": 1, "Toronto": 1, "LA": 1},
           "6:03": {"New York": 0, "Denver": 0, "Toronto": 0, "LA": 0}}
needed = 1        # how many cities have to say no: try 3

for minute, cities in reports.items():
    down = [name for name, works in cities.items() if not works]
    if len(down) >= needed:
        print(minute, "WAKE SOMEONE:", len(down), "of 4 say no")
    else:
        print(minute, "sleep on:", down)`,
        'At 6:01, only a cable near Denver was broken. Wake people only if three cities agree.',
        'needed = 1        # how many cities have to say no: try 3 ~> needed = 3',
        "/6:01 sleep on: \\['Denver'\\]\\n6:02 sleep on: \\[\\]\\n6:03 WAKE/",
      ),
      'One robot can be wrong, or have a bad connection of its own. Three rarely are at the same time.',
    ),
  ],
  1486: [
    hands(
      'Find the Tuesday change',
      'Since Tuesday, the average wait has doubled. Slice it five ways, then take back the change that did it.',
      sim(
        'tuesday',
        {},
        'Bring the average back below 0.5 seconds, and undo just one change.',
        'wait<=0.5 undone<=1',
      ),
      'You could have guessed. With four changes on the list, you’d have been wrong three times out of four.',
    ),
    hands(
      'Slice it yourself',
      'The table has visits from before and after Tuesday. The query compares the average wait for each browser.',
      sql(
        `SELECT browser AS slice,        -- try: page
  round(avg(CASE WHEN day = 'Mon' THEN wait END), 1) AS before,
  round(avg(CASE WHEN day = 'Wed' THEN wait END), 1) AS now
FROM visits
GROUP BY slice
ORDER BY now DESC`,
        'All browsers got slower by the same amount. Slice by `page` instead.',
        'browser AS slice,        -- try: page ~> page AS slice,',
        '/^slice[^\\n]*\\nmy orders/',
        `visits(day, browser, page, orders, wait): Mon, Chrome, start, 2, 0.3; Mon, Safari, start, 60, 0.3; Mon, Chrome, my orders, 60, 0.7; Mon, Safari, my orders, 70, 0.7; Wed, Chrome, start, 2, 0.3; Wed, Safari, start, 60, 0.3; Wed, Chrome, my orders, 60, 9.0; Wed, Safari, my orders, 70, 9.2; Wed, Chrome, show, 3, 0.4; Wed, Safari, show, 4, 0.4; Mon, Chrome, show, 3, 0.4; Mon, Safari, show, 4, 0.4`,
      ),
      'One word changed, and the average has turned into an answer. Next, you could slice by `orders`.',
    ),
  ],
} as Record<number, [Page, Page]>
