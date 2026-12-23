import { hands, lab, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  785: [
    hands(
      'How many are in the store?',
      'If ten people come in per minute and everyone stays for five minutes, there are about fifty inside. This simple calculation also works for servers.',
      python(
        `arrive = 100  # requests per second
stay = 0.2  # seconds each, try 0.5

# Let's count it for real, with one request every 10 ms.
inside = []
for tick in range(200):
    now = tick / 100
    inside = [end for end in inside if end > now + 0.001]
    inside.append(now + stay)
print("counted:", len(inside))

# The formula knows it without counting.
print("at the same time:", round(arrive * stay))`,
        'Everyone stays longer: `stay = 0.5`.',
        'stay = 0.2 ~> stay = 0.5',
        'at the same time: 50',
      ),
    ),
    hands(
      'Forty-eight at once',
      'The number of arrivals is fixed. Only the time that each one stays can change.',
      lab('Get to 48 at the same time.'),
    ),
  ],
  786: [
    hands(
      'The last one in line',
      'Nine out of ten requests are quick. Two in a hundred take five seconds, and you can’t see them in the middle value.',
      python(
        `percent = 50  # try 90, then 99
times = [50] * 90 + [200] * 8 + [5000] * 2  # ms

times.sort()  # from the fastest to the slowest
place = -(-len(times) * percent // 100)  # round up
value = times[place - 1]

print("average:", sum(times) / len(times), "ms")
print("p" + str(percent) + ":", value, "ms")
# With a million visits a day, 1 percent is 10,000 people.
print("slower than that:", sum(t > value for t in times))`,
        'Look further back: `percent = 99`.',
        'percent = 50 ~> percent = 99',
        'p99: 5000',
      ),
    ),
    hands(
      'When does it get slow?',
      'Move along the row, from the fastest to the slowest. At some point, it jumps up.',
      lab('Find the first percentile that reaches 800 ms.'),
    ),
  ],
  787: [
    hands(
      'One slow one is enough',
      'A page asks several services and waits for all of them. Each is quick 90% of the time, but all of them together rarely are.',
      python(
        `services = 10  # try 2
quick = 0.9  # each one, 90% of the time

chance = 1
steps = {}
for n in range(1, services + 1):
    chance *= quick  # all of them have to be lucky
    steps[n] = round(chance * 100)

chart(steps, "Percent of quick pages, by services")
print("page is quick:", steps[services], "%")`,
        'Ask only `2` services.',
        'services = 10 ~> services = 2',
        'page is quick: 81 %',
      ),
    ),
    hands(
      'When is it less than half?',
      'Each additional call makes it a bit less likely that the page is on time.',
      lab('Find the first number of calls at which fewer than half are on time.'),
    ),
  ],
  788: [
    hands(
      'More come in than go out',
      '50 jobs arrive every second, and 40 get done. The line grows by ten each second, and it never stops by itself.',
      python(
        `arrive = 50  # per second
workers = 1  # each one does 40, try 2

line, history = 0, []
for second in range(10):
    line = max(0, line + arrive - 40 * workers)
    history.append(line)

chart(history, "Jobs in line")
print("waiting at the end:", line)
# And whoever joins now has all of them in front.
print("new ones wait:", round(line / (40 * workers), 1), "s")`,
        'Let one more help: `workers = 2`.',
        'workers = 1 ~> workers = 2',
        'waiting at the end: 0',
      ),
    ),
    hands(
      'Seventy in line',
      'The line gets longer with each second. Stop at the right moment.',
      lab('Stop when exactly 70 jobs are waiting.'),
    ),
  ],
  789: [
    hands(
      'Two times two times two',
      'The app tries twice, the server behind it does too, and so does the one behind that. In the end, the database gets far more calls than anyone expected.',
      python(
        `tries = 2  # in each layer, try 3
layers = ["app", "server", "library"]

def call(n):
    if n == len(layers):
        return 1  # the database, and it's down
    # Each try goes all the way through the layers below.
    return sum(call(n + 1) for _ in range(tries))

for n, name in enumerate(layers):
    print(name, "makes", tries ** (n + 1), "calls")
print("one click, calls:", call(0))`,
        'Let each layer try `3` times.',
        'tries = 2 ~> tries = 3',
        'calls: 27',
      ),
    ),
    hands(
      'Twenty-seven at the bottom',
      'Three layers, one on top of the other, and each tries equally often.',
      lab('Find the number of tries that makes 27 calls.'),
    ),
  ],
  790: [
    hands(
      'Take a break from calling',
      'If a service only fails, it’s better not to call it for a while. That saves everybody’s time, and it can recover.',
      python(
        `limit = 99  # failures until it stops calling, try 2
down_until = 8  # second
rest = 4  # seconds without calling

failures, closed_until, waited = 0, 0, 0
for second in range(12):
    if second < closed_until:
        print(second, "not even tried")
        continue
    if second < down_until:
        failures += 1
        waited += 2  # each failure costs two seconds
        if failures >= limit:
            closed_until = second + rest  # then one careful test
        print(second, "failed")
    else:
        failures = 0
        print(second, "works")
print("waited for nothing:", waited, "s")`,
        'Give up after `2` failures.',
        'limit = 99 ~> limit = 2',
        'waited for nothing: 6 s',
      ),
    ),
    hands(
      'One careful test',
      'After a break, you don’t want to let everyone in at once. First comes a single test.',
      lab('Find the phase in which it tests carefully.'),
    ),
  ],
  791: [
    hands(
      'You may break this much',
      '99.9% sounds strict, but it also means that one in a thousand may go wrong. You can use this budget, for example for a risky update.',
      python(
        `goal = 99.9  # percent, try 99.99
requests = 20_000
failed = 12

budget = round(requests * (100 - goal) / 100)
left = budget - failed
row = ["red"] * min(failed, budget) + ["green"] * max(0, left)
grid([row], "Red is used up, green is left")

print("may fail:", budget)
# Nothing left means: no risky changes for now.
print("left:", left if left > 0 else "nothing, so fix things first")`,
        'Aim for `99.99` percent.',
        'goal = 99.9 ~> goal = 99.99',
        '/may fail: 2$/',
      ),
    ),
    hands(
      'Use it all, but no more',
      'Some of the budget is already gone. How many more failures are allowed?',
      lab('Use up the whole budget, without going over it.'),
    ),
  ],
  792: [
    hands(
      'The clock keeps running',
      'The customer waits 300 ms at most. Whatever has already passed isn’t available anymore, and the next one needs to know that.',
      python(
        `pass_on = False  # try True
deadline = 300  # ms, then the customer is gone
used = 120  # already spent
needs = 250  # what the database would need

allowed = deadline - used if pass_on else deadline
print("the database may take", allowed, "ms")

if needs <= allowed:
    end = used + needs
    print("answer after", end, "ms")
    wasted = needs if end > deadline else 0
else:
    # It can say no right away and help someone else.
    print("the database says at once: I can't do that in time")
    wasted = 0
print("worked for nobody:", wasted, "ms")`,
        'Pass on what’s left: set `pass_on` to `True`.',
        'pass_on = False ~> pass_on = True',
        'worked for nobody: 0',
      ),
    ),
    hands(
      'Everything has to fit',
      'Some of the time is already planned for other steps. How much may the database use?',
      lab('Give the database as much time as possible.'),
    ),
  ],
} as Record<number, [Page, Page]>
