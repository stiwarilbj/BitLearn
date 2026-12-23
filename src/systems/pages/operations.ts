import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  formula,
  labels,
  lanes,
  lesson,
  lines,
  loop,
  note,
  page,
  sim,
  stack,
  story,
  waffle,
} from '../../read/model.ts'

export const operations = [
  lesson(
    [
      page(
        'The average river',
        `A river is on average one meter deep. Can you walk across? Better not. In the middle, it may be four meters.

Averages are like that with waiting times. *Our average response takes 50 ms* sounds great and tells you nothing about the person who’s been staring at a white page for six seconds.`,
        bars('Most calls|A few|One', [20, 200, 3000], 'Response time in ms', '', 3000),
      ),
      page(
        'Line them up',
        `Sort all the requests from fast to slow, like children by height. Now you can point at a place in the line. The one in the middle is the *median*. At place 99 of 100, you find [[p99|percentile]].

It says: 99% were at least this fast, and 1% were slower.`,
        dial(
          'Percentile',
          '50|90|95|*99|100',
          (n) =>
            `At p{}, this service answers within **${n === 50 ? '20 ms' : n === 90 ? '35 ms' : n === 95 ? '80 ms' : n === 99 ? '400 ms' : '6 seconds'}**.`,
        ),
      ),
    ],
    [
      page(
        'Who’s in the last percent?',
        `*It’s only one percent* sounds harmless. But those aren’t random people. They’re often your best customers: the ones with the most orders, the longest lists and the largest files.

And someone who makes a hundred requests a day meets the slowest percent about once a day.`,
        bars(
          '1 request|10 requests|50 requests|100 requests',
          [1, 9.6, 39.5, 63.4],
          'Chance of meeting the slowest 1% at least once',
          '%',
          100,
        ),
      ),
      page(
        'Percentiles don’t add up',
        `Two servers report a p99 of 100 ms and 300 ms. Is it 200 ms together? No. You can’t average percentiles. The slow server may handle nearly all of the requests.

To combine them, you need the actual times, or at least a count of how many fell into each range.`,
        python(
          `slow_calls = 900  # try 5
fast = [100] * 1000
slow = [300] * slow_calls

both = sorted(fast + slow)
print("average of the two p99:", (100 + 300) // 2)
# Put everyone in one line, then look.
print("p99 of all calls:", both[int(len(both) * 0.99) - 1])`,
          'Give the slow server less work: set `slow_calls` to `5`.',
          'slow_calls = 900 ~> slow_calls = 5',
          'p99 of all calls: 100',
        ),
      ),
    ],
    [],
    [
      '',
      'Sort the 100 calls by time in your head: 95 fast ones, then four slower ones, then the slowest. At which place does the first 200 ms call stand?',
    ],
    [
      'Median, maximum and average answer three different questions about the same calls.',
      'A percentile shows the call at a certain place in the line, so where the slow ones begin matters.',
    ],
    'The one in the middle is a fast one.|The slowest single call.|The few slow ones pull it up.',
  ),
  lesson(
    [
      page(
        'Dinner with friends',
        `Five friends agree to order when everyone is there. Four of them are on time. The fifth is forty minutes late. When do you eat? Forty minutes late.

A page that’s built from five services works in the same way. This is called [[fan-out]], and it waits for the *last* one.`,
        bars('Profile|Orders|Ads|Reviews|Stock', [12, 18, 9, 22, 340], 'Response time in ms', '', 340),
      ),
      page(
        'Rare gets common',
        `Suppose each service is slow in only 1 of 100 calls. That’s rather good. But now your page asks many of them at once, and it’s slow if *any* of them is.

That’s how a small [[tail|tail latency]] in each part becomes a big problem for the whole.`,
        dial(
          'Services per page',
          '1|5|20|*50|100',
          (n) =>
            `A page that asks {} ${n === 1 ? 'service' : 'services'} is slow **${fmt(100 * (1 - 0.99 ** n))}%** of the time.`,
        ),
      ),
    ],
    [
      page(
        'Don’t wait for everyone',
        `Some friends are nice to have at dinner, but you’d start without them. Ads, for example. Give each optional part a small time budget, and if it’s late, show the page without it.

The visitor gets the page quickly and probably won’t miss anything.`,
        compare(
          'All required=The page appears after 340 ms, complete.',
          'Stock is optional=The page appears after 22 ms. “Checking stock…” is filled in later.',
        ),
      ),
      page(
        'Ask twice',
        `There’s a bold trick for reads. If a reply is late, ask *another* copy the same question and take whichever answers first. Two machines rarely have a bad moment at the same time.

Do it only for the slowest few percent, and it costs you hardly any extra load.`,
        story(
          'Ask=Copy A gets the question.|Wait=After 30 ms, still nothing. Usually it takes 10.|Ask again=Copy B gets the same question.|First wins=B answers after 9 ms. You’re done after 39 ms, not after 800.',
        ),
      ),
    ],
    [],
    [
      '',
      'One minus the chance that all branches are fast. Try a few numbers and find the first one above 5%.',
    ],
    [
      'A page that needs several answers is as slow as the slowest of them.',
      'Every additional branch raises the chance that at least one of them is slow.',
    ],
    'No outlier, so 40 ms in total.|60 ms, because of the last one.|90 ms, in spite of two very fast ones.|Two excellent services wait for the third.',
  ),
  lesson(
    [
      page(
        'The supermarket at six',
        `Half the checkouts are open, and the lines are long. A third of the shoppers haven’t even arrived yet. When will it be quiet again? Not when the current lines are served. New people keep coming.

Only the *spare* capacity shortens a line. If you’re just keeping up, it stays as long as it is.`,
        lines('Just keeping up:60 60 60 60 60|A bit faster:60 45 30 15 0', 'Minutes', 'In line'),
      ),
      page(
        'Near the limit, it gets ugly',
        `How busy should a machine be? You'd think 95% is efficient. But work doesn't arrive evenly. If there's no slack, every small burst turns into a line, and it takes forever to clear. Raise the requests one by one.

From five to six a second, not much happens. From eight to nine, the wait doubles. The worker hasn't become any slower. There's just no quiet moment left in which it could catch up.`,
        sim(
          'queue',
          { rate: 5, time: 100 },
          'Every request takes 100 ms. How many per second does it take for the average *wait* to pass 400 ms?',
          'wait>=400 busy<=100',
        ),
      ),
    ],
    [
      page(
        'Little’s law',
        `There’s a beautifully simple rule about lines. The number of people inside equals how many arrive per minute times how long each one stays. It holds for cafés, hospitals and servers.

If you know two of the three numbers, you have the third.`,
        formula('people inside|=|arrivals per minute|×|minutes each one stays'),
      ),
      page(
        'Use it on a server',
        `Your service gets 200 requests per second, and each takes 50 ms. So 10 of them are being worked on at any moment. If the database slows down and each takes 500 ms, it’s suddenly 100.

If you only have 60 connections, you’re in trouble, and the number of visitors hasn’t changed at all.`,
        dial(
          'Milliseconds per request',
          '50|100|*200|500',
          (n) =>
            `200 requests per second × {} ms = **${(200 * n) / 1000}** at the same time${(200 * n) / 1000 > 60 ? ', **more than your 60 connections**' : ''}.`,
        ),
      ),
    ],
    [
      page(
        'How much room to leave',
        `Leave enough room for a busy day *and* a broken machine. If you have four servers at 75%, and one fails, the other three are at 100%.

That’s why well-run systems look a little bored.`,
        bars(
          'A|B|C|D',
          [100, 100, 100, 0],
          'Four servers that were at 75%, after D has failed',
          '%',
          100,
        ),
      ),
    ],
    [
      'A queue shrinks only as fast as your spare capacity allows. Subtract what keeps coming in before you divide.',
      'In 5 seconds, the 150 waiting jobs have to go, and in the same time new ones keep coming. Work out how many per second that is.',
    ],
    [
      'A backlog shrinks only by the capacity that’s left after serving new arrivals.',
      'To catch up in time, you need enough capacity for the new work and for the old.',
    ],
  ),
  lesson(
    [
      page(
        '“Are we there yet?”',
        `One child asks once a minute. You can live with that. Now each of three children asks, and each of them asks three times, and each time their friends on the phone want to know as well.

Nobody is doing anything unusual. It’s only the *combination* that drives you mad.`,
        branch('Click{Try 1{1;2;3};Try 2{4;5;6};Try 3{7;8;9}}'),
      ),
      page(
        'An outage that feeds itself',
        `A database is slow for ten seconds. The requests time out, and all of them are tried again. Now there’s three times the load on a database that was already too slow.

When the original cause is gone, the retries are still there. The system stays down, held there by its own good intentions.`,
        loop('The database is slow|Requests time out|Everyone retries|The load triples'),
      ),
    ],
    [
      page(
        'A switch that turns itself off',
        `In your home, a fuse cuts the power before the wires burn. Services have the same thing. If most calls to a service fail, a [[circuit breaker]] stops calling it and answers *not available* right away.

After a short pause, it lets a single request through as a test. If that works, the switch closes again.`,
        story(
          'Closed=Everything is normal, and all calls go through.|Failing=8 of 10 calls have failed. The breaker opens.|Open=For 30 seconds, nobody calls. The service can breathe.|Testing=One call goes through, and it works. Closed again.',
        ),
      ),
      page(
        'Who should retry?',
        `Only one layer. But which one? If the lowest layer does it, it can fix a tiny hiccup quickly, and nobody notices. If the top layer does it, all the work in between is done again.

Whatever you choose, tell the others that you’re doing it. Many systems pass along a note: *this is already a retry*.`,
        choose('every layer|one layer', [
          'With 3 attempts in {} of 4, one click can cause **81** calls.',
          'With 3 attempts in {} of 4, one click can cause **3** calls.',
        ]),
      ),
    ],
    [],
    [
      'If several layers each retry three times, the retries multiply. Start with one layer and work out the next one from it.',
      'The two upper layers together cause four calls. How many attempts may the last layer make so that you stay at 12?',
    ],
    [
      'Retries in several layers multiply, so a short outage can turn into a flood.',
      'The total is the product of the attempts in every layer.',
    ],
  ),
  lesson(
    [
      page(
        'The alarm clocks of a whole city',
        `At 7:00 sharp, a million phones wake up and ask for the weather. At 7:01, it’s quiet. The weather service needs machines for a million requests a minute, for one minute a day.

Nobody planned it. People like round numbers, and programs do too.`,
        bars('6:59|7:00|7:01|7:02', [3, 100, 5, 3], 'Requests, in thousands per second', '', 100),
      ),
      page(
        'Spread by chance or by plan',
        `A thousand clients call again two seconds after each failure, all at once. The server can answer a hundred of them each time, so it takes 37 seconds and more than 12,000 calls to serve everybody.

With [[jitter]], everyone waits for a random moment. It costs nothing and works well, but not perfectly. By chance, some moments are still busier than others. If you need a hard limit, someone has to hand out the slots.`,
        sim(
          'storm',
          { clients: 1000, able: 100, wait: 'fixed' },
          'Find the rule that keeps every later wave below 300 calls.',
          'peak<300',
        ),
      ),
    ],
    [
      page(
        'Tell them when to come back',
        `A server that’s overloaded can do more than say no. It can say *try again in 40 seconds*. If it gives everyone a different number, it has organized the line without a list.

Web servers have a field for this: *Retry-After*. A polite client respects it.`,
        lanes(
          'Client|Server',
          '0>1 Order, please|1>0 Busy, in 40 s|0 Waits|0>1 Order, please|1>0 Here you go',
        ),
      ),
      page(
        'Cold starts',
        `The same crowd appears after every outage. All the caches are empty, all the clients are reconnecting, and every page has to be computed from scratch.

So don’t open the doors all at once. Let a tenth of the traffic in, wait until the caches are warm, and then open further.`,
        dial(
          'Traffic let in, in %',
          [10, 100, 10, 10],
          (n) =>
            `With empty caches, every request costs four times the usual work. Letting {}% in means a load of **${4 * n}%**${n > 20 ? ', and you’re **down again**' : ''}.`,
        ),
      ),
    ],
    [],
    [
      'They all arrive in one slot, and it has room for 15. What’s left over has to wait or fail.',
      'Divide the clients by the capacity of one slot. If you spread them evenly, that’s how many slots you need.',
    ],
    [
      'Whatever exceeds the capacity of a moment is refused, even if there’s plenty of room later.',
      'Spreading the same work over enough slots keeps every slot within its limit.',
    ],
  ),
  lesson(
    [
      page(
        'Throwing cargo overboard',
        `A ship in a storm is too heavy. The captain doesn’t throw *a bit of everything* overboard. The cargo goes first, then the furniture. The passengers stay.

[[Load shedding]] works like that. If you can’t do everything, decide in advance what goes first.`,
        stack('Payments|Search|Recommendations|Animations', 0),
      ),
      page(
        'The curve that falls off',
        `A good system does as much as it can and refuses the rest. A bad one accepts everything, and then every request takes so long that the users have left before the answer comes. This worker can do 10 requests a second, and it gets 12.

A long line helps nobody here. It only makes everyone wait. With a short one, a few people hear *no* right away, the others are served quickly, and the worker is exactly as busy as before.`,
        sim(
          'queue',
          { rate: 12, time: 100, room: 60 },
          "Don't touch the worker or the visitors. Get the average wait below 300 ms.",
          'wait<=300 busy>=120 servers<=1',
        ),
      ),
    ],
    [
      page(
        'Say no early',
        `Refusing should be cheap. If you find out only *after* three database queries that there’s no time left, you’ve paid for a request that nobody benefits from.

So check at the door. And look at how much time the caller still has.`,
        lanes('Caller|Service', '0>1 I have 80 ms left|1 The line takes 200 ms|1>0 Not possible'),
      ),
      page(
        'One customer, all the capacity',
        `Sometimes the flood comes from a single customer whose script has gone wild. Refusing everybody a little would punish the wrong people.

A [[rate limit]] gives everyone their share. Whoever uses it up has to wait, and the others don’t notice.`,
        compare(
          'No limit=One script sends 900 requests per second. Everyone gets errors.',
          'With a limit=The script gets 100 per second. Everyone else is fine.',
          bars('Script|Others', [90, 10], 'Share of the capacity', '%', 100),
          bars('Script|Others', [20, 35], 'Share of the capacity', '%', 100),
        ),
      ),
    ],
    [
      page(
        'Doing less instead of nothing',
        `Between *everything* and *an error message*, there’s a lot of room. Show yesterday’s recommendations. Show ten results instead of fifty. Leave out the exact number and say *many*.

Users forgive a simpler page much more easily than a broken one.`,
        python(
          `reviews_up = True  # try False

def reviews():
    if not reviews_up:
        raise OSError("no answer")
    return "4.6 stars"

page = "Lamp $40"
try:
    page += " | " + reviews()
except OSError:
    # The lamp can still be sold.
    page += " | reviews are back soon"
print(page)`,
          'Take the reviews offline: set `reviews_up` to `False`.',
          'reviews_up = True ~> reviews_up = False',
          'Lamp $40 | reviews are back soon',
        ),
      ),
    ],
    [
      '',
      'Payments and other core work come first. How many of the optional ones still fit, and how many have to go?',
    ],
    [
      'In a crisis, drop the extras so that the important work still fits.',
      'You shed only as much as the lost capacity requires, and only from the optional part.',
    ],
  ),
  lesson(
    [
      page(
        'Where did the package get stuck?',
        `Your package took nine days. With a tracking number, you can see it: one day on the road, *seven days in a warehouse in Leipzig*, one day to you. Now you know whom to call.

A [[trace]] is a tracking number for a request. It’s created at the front door, and every service passes it on.`,
        note('Package 4471', 'Pickup: 1 day|Warehouse: 7 days|Delivery: 1 day'),
      ),
      page(
        'Spans inside spans',
        `Each piece of work writes down when it started, when it ended and *who asked for it*. Such a piece is called a [[span]]. Together, they form a tree with the user’s click at the top.

Which of these pieces would you look at first?`,
        labels(
          'nest',
          'Page, 480 ms=The whole request, as the user saw it.|Shop service, 460 ms=Nearly all of it was spent in here.|Stock service, 410 ms=And nearly all of that was spent waiting for this one.|Database, 395 ms=Here it is. One query took most of the time.',
        ),
      ),
    ],
    [
      page(
        'The gaps matter as well',
        `Add up the inner spans and compare them with the outer one. If the page took 210 ms, and its two parts took 190 together, then 20 ms happened somewhere that nobody measured.

Often that’s waiting: for a free connection, for the network, for a pause in the program.`,
        dial(
          'Time in the database, in ms',
          [20, 200, 180, 20],
          (n) =>
            `The page took 210 ms, the cache 10, and the database {}. That leaves **${200 - n} ms** unexplained.`,
        ),
      ),
      page(
        'You can’t keep everything',
        `A busy site produces billions of spans a day. Storing them all would cost more than running the site. So you keep a *sample*, for example one request in a hundred.

But the interesting ones are the slow and the broken ones. Good systems wait until a request is finished and then decide.`,
        waffle('Normal, dropped:94|Normal, kept:1|Slow, kept:3|Failed, kept:2'),
      ),
    ],
    [
      page(
        'Slow isn’t the same as guilty',
        `The database span is the longest. Is the database to blame? Maybe. Or maybe the shop asked it 200 tiny questions when one would have done.

A trace shows you *where* the time went. The *why* is still detective work.`,
        python(
          `queries = 200  # try 1
items = 200

per_trip = 2  # ms on the way, for every query
per_item = 0.05  # ms to look up one item
wait = queries * per_trip + items * per_item
print("page waits", round(wait), "ms")`,
          'Ask for everything at once: set `queries` to `1`.',
          'queries = 200 ~> queries = 1',
          'page waits 12 ms',
        ),
      ),
    ],
    [
      'One request, two pieces of work inside it. Compare their times. Whatever isn’t covered by a piece is still unexplained.',
      'All the parts of one request carry the same ID, no matter which service they ran in.',
    ],
    [
      'A trace shows where the time went, and that’s where you start looking.',
      'A shared trace ID ties together the work of many services on one request.',
    ],
  ),
  lesson(
    [
      page(
        'The jam after the accident',
        `The accident on the highway was cleared an hour ago. The traffic jam is still there. It keeps itself alive, because cars arrive at the back as quickly as others leave at the front.

Systems can get stuck like that. The cause is gone, and the overload keeps feeding itself.`,
        loop('Everything is slow|Calls time out|Clients retry|The queue grows'),
      ),
      page(
        'How to recognize it',
        `In an ordinary overload, the system recovers as soon as the load goes down to normal. In a spiral, *normal* isn’t enough. The retries come on top of it.

So you have to go clearly *below* normal for a while. Say normal traffic takes up 60% of what you can handle.`,
        dial(
          'Normal traffic let in, in %',
          [20, 100, 100, 20],
          (n) =>
            `Letting {}% in, with every request tried 3 times, means a load of **${Math.round(n * 1.8)}%** of capacity. ${n * 1.8 > 100 ? 'Still stuck.' : 'Now it can recover.'}`,
        ),
      ),
    ],
    [
      page(
        'The order of repairs',
        `In the middle of the night, it helps to have the steps written down. They’re always about the same, and the order matters.

Notice that *find the root cause* isn’t the first item. First you stop the bleeding.`,
        story(
          'Stop the flood=Turn off retries, and refuse everything optional.|Drain=Let the queue empty itself. Throw away what’s too old.|Test=Let 5% of the traffic in and watch.|Open=Go up step by step. Then look for the cause.',
        ),
      ),
      page(
        'A practice run',
        `You don’t want to try this out for the first time in a real emergency. Many teams break something on purpose once a month, in daylight, with coffee.

They usually learn that something is missing: a password, a chart, or the person who knows how it works.`,
        python(
          `last_practice = 24  # months ago, try 1
steps = 10

# Systems change, and the instructions don't notice.
outdated = min(steps, last_practice // 4)
print("steps that still work:", steps - outdated, "of", steps)`,
          'Practice more often: set `last_practice` to `1`.',
          'last_practice = 24 ~> last_practice = 1',
          'steps that still work: 10 of 10',
        ),
      ),
    ],
    [],
    [
      'Everything here feeds on itself: slow answers, more tries, longer lines. Which step takes work away from the system right now?',
      'The line has to shrink before anyone new is let in. Start by stopping the flood, and open the doors last.',
    ],
    [
      'In a spiral of retries, less incoming work helps and more patience doesn’t.',
      'Recover in stages: stop the flood, drain the queue, test with a little traffic, then open up.',
    ],
  ),
]
