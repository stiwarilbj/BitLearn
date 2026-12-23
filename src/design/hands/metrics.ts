import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  873: [
    hands(
      'The average feels fine',
      'Most visitors are happy, and a few wait forever. The average hides them. You need a number that looks at the slow ones.',
      python(
        `watch = "average"  # try "p95"
times = [80] * 90 + [3000] * 10  # ms

times.sort()
values = {
    "average": sum(times) / len(times),
    "p95": times[94],  # 95 of 100 are at least this fast
}

print("average:", values["average"], "ms")
print("limit: 1000 ms")
# Ten out of a hundred have been waiting for three seconds.
print("ALARM, somebody should look" if values[watch] > 1000
      else "all quiet")`,
        'Watch the slow ones: `watch = "p95"`.',
        'watch = "average" ~> watch = "p95"',
        'ALARM',
      ),
    ),
    hands(
      'How much do you measure?',
      'Each machine sends several values. More of them tell you more, and cost more.',
      lab('Find the most values per machine with at most 840 in total.'),
    ),
  ],
  874: [
    hands(
      'A label too many',
      'Every combination of labels becomes a line of its own. With the number of the customer as a label, there are suddenly millions.',
      python(
        `with_customer = False  # try True
labels = {"server": 20, "page": 30, "status": 5}
if with_customer:
    labels["customer"] = 2000

lines = 1
for name, values in labels.items():
    lines *= values  # each one multiplies all the others
    print("with", name + ":", lines)

print("lines:", lines)
# The customer belongs into the log, where it costs just one entry.
print("memory: about", lines * 3 // 1000, "MB")`,
        'Add the customer: set `with_customer` to `True`.',
        'with_customer = False ~> with_customer = True',
        'lines: 6000000',
      ),
    ),
    hands(
      'Another value for each label',
      'Each new value multiplies the number of lines, for all the servers and all the pages.',
      lab('Find the most values with at most 10,800 lines.'),
    ),
  ],
  875: [
    hands(
      'Don’t send each one alone',
      'Every trip over the network has a fixed cost. If you collect a few values first, you share it between them.',
      python(
        `batch = 1  # values in each trip, try 50
values = 200
trip_cost, value_cost = 40, 1

trips = -(-values // batch)  # round up
cost = trips * trip_cost + values * value_cost

print("trips:", trips)
print("cost:", cost)
print("only for the trips:", round(100 * trips * trip_cost / cost), "%")
# If the machine crashes, everything in the batch is lost.
print("at risk:", batch - 1, "values")`,
        'Collect `50` before you send.',
        'batch = 1 ~> batch = 50',
        'trips: 4',
      ),
    ),
    hands(
      'Fewer trips',
      'The more values go into one trip, the fewer trips you need.',
      lab('Find the smallest batch with at most 450 trips.'),
    ),
  ],
  876: [
    hands(
      'A value from five minutes ago',
      'A phone was offline and only now sends its values. They belong to the time when they were measured, and not to now.',
      python(
        `wait = 1  # minutes until a window is closed, try 5
# (measured at, arrives at)
values = [(0, 0), (0, 1), (1, 1), (1, 2), (0, 5), (2, 2)]

windows, late = {}, 0
for measured, arrives in values:
    # Once it's closed, the number doesn't change anymore.
    if arrives - measured > wait:
        late += 1
        print("too late, from minute", measured)
        continue
    windows[measured] = windows.get(measured, 0) + 1

print("per minute:", windows)
print("counted:", len(values) - late, "of", len(values))
print("final after", wait, "minutes")`,
        'Wait longer for them: `wait = 5`.',
        'wait = 1 ~> wait = 5',
        'counted: 6 of 6',
      ),
    ),
    hands(
      'When is it final?',
      'The longer you wait for late ones, the later you have the result.',
      lab('Find the longest wait with at most 120 seconds.'),
    ),
  ],
  877: [
    hands(
      'Don’t average the p95',
      'Each shop has its own p95. The middle of them isn’t the p95 of all. But you can add up how many fall into each box.',
      python(
        `limits = [100, 300, 1000]  # ms, three boxes
shops = {"A": [980, 15, 5],  # so many were under 100, 300, 1000
         "B": [20, 30, 50]}  # try 200, 300, 500

def p95(boxes):
    needed, so_far = 0.95 * sum(boxes), 0
    for limit, count in zip(limits, boxes):
        so_far += count
        if so_far >= needed:
            return limit

for name, boxes in shops.items():
    print(name, "p95 under", p95(boxes))
# Boxes can simply be added up. A finished p95 can't.
together = [a + b for a, b in zip(shops["A"], shops["B"])]
print("together:", together)
print("p95 of all: under", p95(together), "ms")`,
        'Let ten times as many visit shop B: `[200, 300, 500]`.',
        '"B": [20, 30, 50] ~> "B": [200, 300, 500]',
        'p95 of all: under 1000',
      ),
    ),
    hands(
      'How fine do the boxes need to be?',
      'More boxes are more exact, but each shop has to send all of them.',
      lab('Find the most boxes with at most 400 numbers.'),
    ),
  ],
  878: [
    hands(
      'A whole year on one page',
      'Nobody needs last year second by second. Store one value per hour instead. But keep the highest one too, or the peaks disappear.',
      python(
        `values = [20, 22, 21, 95, 20, 23, 19, 21, 24, 22, 20, 21]
size = 4  # put this many together

short = []
for i in range(0, len(values), size):
    group = values[i:i + size]
    short.append(sum(group) / len(group))  # try max(group)

chart(values, "Before")
chart(short, "After")
print("values:", len(values), "->", len(short))
# The peak at 95 is the reason why you look at this at all.
print("highest left:", max(short))`,
        'Keep the highest instead of the average: `max(group)`.',
        'sum(group) / len(group) ~> max(group)',
        'highest left: 95',
      ),
    ),
    hands(
      'How coarse may it be?',
      'Longer windows mean fewer values per day. That saves a lot of room.',
      lab('Find the shortest window with at most 14,400 per day.'),
    ),
  ],
  879: [
    hands(
      'Silence isn’t good news',
      'The alarm goes off when there are too many errors. But if the machine has died, it doesn’t report any errors at all.',
      python(
        `watch_silence = False  # try True
reports = [(0, 2), (10, 1), (20, 0)]  # (second, errors)
now = 90

last_time, last_errors = reports[-1]
silent = now - last_time
print("errors in the last report:", last_errors)
print("last report:", silent, "s ago")

if last_errors > 5:
    print("ALARM: too many errors")
elif watch_silence and silent > 30:
    # No data is something else than zero errors.
    print("ALARM: nothing heard for", silent, "s")
else:
    print("all quiet")`,
        'Watch out for silence: set `watch_silence` to `True`.',
        'watch_silence = False ~> watch_silence = True',
        'ALARM: nothing heard',
      ),
    ),
    hands(
      'How patient are you?',
      'One missing report can happen. After several, you should have a look.',
      lab('Find the most missing reports with at most 60 seconds.'),
    ),
  ],
  880: [
    hands(
      'One customer drowns out everyone',
      'One customer sends a hundred times more than all the others. Without a limit of their own, the others lose their data, too.',
      python(
        `limit = None  # per customer and second, try 100
room = 300  # that's what the system can take
sends = {"Loud Corp": 5000, "Ann": 60, "Ben": 40}

let_in = {n: min(x, limit) if limit else x for n, x in sends.items()}
total = sum(let_in.values())
share = min(1, room / total)  # if it's too much, all lose some

for name, n in let_in.items():
    kept = n * share
    print(name, "kept:", round(100 * kept / sends[name]), "%")

# The limit hits the loud one, and nobody else notices.
print("arrives:", total, "room:", room)`,
        'Give each one a limit: `limit = 100`.',
        'limit = None ~> limit = 100',
        'Ann kept: 100 %',
      ),
    ),
    hands(
      'Clean up after the storm',
      'After the rush, there’s still a pile of values waiting. Helpers work it off.',
      lab('Find the fewest helpers that leave at most 1,000.'),
    ),
  ],
} as Record<number, [Page, Page]>
