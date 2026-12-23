import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  formula,
  lanes,
  lesson,
  lines,
  loop,
  machine,
  note,
  page,
  runs,
  sim,
  steps,
  strip,
  table,
  tiles,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

export const capacity = [
  lesson(
    [
      page(
        'How many chairs does a café need?',
        `60 guests come in every hour. Each one stays for half an hour. How many chairs do you need? 60 × ½ = 30.

It doesn’t matter whether they come evenly or in groups. On average, there are 30 of them. This is [[Little’s law]], and it applies to cafés, highways and servers. It may be the most useful formula in this course.`,
        formula('30:guests inside|=|60:per hour|×|½:hour each'),
      ),
      page(
        'When everyone stays longer',
        `8 requests come in per second, and each one keeps the server busy for 50 ms. So it's idle more than half of the time. Then the database behind it gets slow.

It's the *same* number of visitors, and suddenly there's no room. That's how a slow database brings down a perfectly healthy server. It doesn't happen gradually, either. Between 100 and 150 ms, everything tips over.`,
        sim(
          'queue',
          { rate: 8, time: 50 },
          "Don't touch the visitors. Make each request take longer, until more than 20 are waiting at once.",
          'line>20 busy>=100',
        ),
      ),
    ],
    [
      page(
        'How large should the pool be?',
        `500 queries per second, and each one takes 10 ms. How many connections do you need?

You’ve done in one line what other people solve by trial and error.`,
        python(
          `queries = 100  # per second
takes = 0.05  # seconds, try 0.01

# A few more on top, for the rush in between
print("needed:", round(queries * takes), "and a small reserve")`,
          'Make each query faster: `takes = 0.01`.',
          'takes = 0.05 ~> takes = 0.01',
          'needed: 1',
        ),
      ),
      page(
        'Do the sum out loud',
        `In design interviews, you’re almost always asked: *how many servers do you need?* Now you’ve got a way to work it out.

*A thousand requests per second, 100 ms each. That’s 100 at the same time. One server can handle 50, so two. With a reserve, and because one can fail, I’d take four.* Nobody expects the exact number. What they want is to be able to follow you.`,
        steps('1,000 per second|× 0.1 seconds = 100 at once|÷ 50 per server = 2|+ reserve = 4'),
      ),
    ],
    [],
    [
      'The number of customers in a shop is how many come in per minute, times how long they stay. Be careful with the units: 200 ms is a fifth of a second.',
      'There should be 48 at any time, and 120 come in each second. So how long does each one stay?',
    ],
    [
      'How many are inside depends on how many come and how long they stay.',
      'If you know two of the three, you can work out the third.',
    ],
  ),
  lesson(
    [
      page(
        'The average salary',
        `Nine people earn $3,000 a month, and the tenth earns $1 million. On average, everyone’s rich. Nobody would say that’s a good description.

It’s the same with response times. A few very slow ones drag the average up, and it describes *nobody*. That’s why you look at [[percentiles|percentile]]: at the one in the middle, and at the unlucky ones.`,
        bars('Person 1|Person 2|Person 3|Person 10', [3, 3, 3, 1000], 'Thousand dollars a month'),
      ),
      page(
        'Line them up',
        `Eight people waited, sorted from quick to slow. Tap a percentile to see where it is.

p50 is what it’s usually like. The high ones, such as p99, are what people complain about.`,
        choose(
          'p50|p75|p100',
          [
            'With {}, half waited **at most 60 ms**.',
            'With {}, six of eight waited **at most 80 ms**.',
            'With {}, even the last one’s included: **900 ms**.',
          ],
          (i) => strip('40|50|60|60|70|80|90|900', [[3], [5], [7]][i]),
        ),
      ),
    ],
    [
      page(
        'Who are the slow ones?',
        `A shop looks at its p99 and thinks: *that’s only one percent.* Who might it be?

Amazon noticed this years ago. That’s why they look at even higher percentiles.`,
        python(
          `slower_than = 0  # ms, try 1000
people = [(80, 2), (90, 1), (100, 3), (2400, 50)]  # (ms, orders)

orders = [n for ms, n in people if ms > slower_than]
# Whoever has a lot of data often waits the longest.
print("orders each:", sum(orders) / len(orders))`,
          'Look at the slow ones only: `slower_than = 1000`.',
          'slower_than = 0 ~> slower_than = 1000',
          'orders each: 50.0',
        ),
      ),
      page(
        'What you mustn’t do',
        `You have ten servers, and each one reports its p99. Can you average them? No. The result doesn’t mean anything.

You need the individual measurements, or at least counts per range: how many under 50 ms, how many under 100, and so on. That’s how monitoring tools do it. *You can’t average percentiles* is a sentence that wins you points, because it’s done wrong on so many dashboards.`,
        note('Counts can be added up', 'up to 50 ms: 812|up to 100 ms: 140|up to 500 ms: 41|above: 7'),
      ),
    ],
    [],
    [
      'p99 is the time that 99% of requests stay below. It talks about the unlucky ones. Sort all 100 in your mind, and count from the quickest.',
      'The slow ones begin somewhere in the row. Which is the very first position that’s one of them?',
    ],
    [
      'Each number tells a different story about the same hundred requests.',
      'A percentile stays harmless until it reaches the slow ones. Then it jumps.',
    ],
    'Half of them were this quick or quicker.|The 99th in the row.|The very last one.|(4,500 + 1,800 + 5,000) ÷ 100.',
  ),
  lesson(
    [
      page(
        'The group photo',
        `You take a photo of one person. The chance that their eyes are open is 95%. Fine. Now you photograph twenty people. *Someone* always has their eyes closed.

It isn’t anyone’s fault. For a good picture, *all* of them have to be lucky at the same moment. With a page that needs twenty services, it’s just the same. That’s called [[fan-out]].`,
        waffle('Eyes open:19|Closed:1'),
      ),
      page(
        'From rare to common',
        `Each service is slow in only 1% of cases. How often is the page slow?

At Google, they’ve got a term for this: *the tail at scale*. The [[slow end|tail latency]] of each service becomes the everyday life of the page.`,
        dial(
          'Services',
          '1|10|*50|100',
          (n) =>
            'If a page needs {} service' +
            (n > 1 ? 's' : '') +
            ', it’s slow in **' +
            Math.round(100 * (1 - 0.99 ** n)) +
            '%** of cases.',
          (n) => bars('Slow pages', [Math.round(100 * (1 - 0.99 ** n))], '', '%', 100),
        ),
      ),
    ],
    [
      page(
        'Depend on less',
        `You can’t make every service perfect. But you can depend on them less.

The last one is my favorite question in any design: *do we really need this to show the page?*`,
        tiles(
          'Ask fewer=Does it have to be twenty? Put some of them **together**.|Ask twice=If nothing’s there after 50 ms, **ask another copy**, and take whichever is first.|Leave something out=No recommendations today? **Show the page without them.**',
        ),
      ),
      page(
        'In a row or side by side?',
        `Three calls of 100 ms each. In a row, that’s 300 ms. Side by side, only 100, or as long as the slowest one.

So always ask what really *depends* on what. You often need the user first, and after that, everything else can happen at the same time. Draw it as a small diagram. It takes ten seconds, and everyone can see what you mean.`,
        runs('In a row:user cart ads|Side by side:user cart -|:- ads -', [], true),
      ),
    ],
    [],
    [
      'If a page needs many services, it only takes one slow one to make it slow. With one, it’s 90%. What do you multiply by for each additional one?',
      'Keep multiplying by 0.9. When do you fall below one half for the first time?',
    ],
    [
      'The chances get multiplied, and that goes down fast.',
      'Even with good services, a page that needs enough of them is slow more often than not.',
    ],
  ),
  lesson(
    [
      page(
        'The bathtub',
        `The faucet’s running, and the drain’s open. If more runs in than out, the tub gets full. A bigger tub? Then it’ll just take longer until it overflows.

With queues, many people forget this. *The queue’s full, so let’s make it bigger.* It only helps if the rush is over soon. If it isn’t, you’ve only postponed the flood.`,
        lines('In the queue:0 15 30 45 60 75 90', 'Seconds', 'Jobs'),
      ),
      page(
        'A rush or a flood?',
        `12 jobs arrive every second, and the worker can do 10. That's not a rush that will pass. It's too much all the time, and so the line only grows. Look at the curve below.

If it's only a rush, the queue catches it and is empty again later. If it's a flood, a longer queue merely delays the bad news. So the first question's always: *does it ever get empty again?*`,
        sim(
          'queue',
          { rate: 12, time: 100 },
          'Get the average wait below 100 ms without sending anyone away.',
          'wait<100 dropped=0 busy<100',
        ),
      ),
    ],
    [
      page(
        'How long does the last one wait?',
        `There are 6,000 jobs in the queue, and 40 are done every second.

By then, many of them have given up, and you’re working for nobody. That’s why a good queue has a limit.`,
        python(
          `limit = 6000  # jobs in line, try 100
done = 40  # per second

# Rather turn someone away at once than let them wait for nothing
print("the last one waits", limit / done, "s")`,
          'Allow only `100` in line.',
          'limit = 6000 ~> limit = 100',
          '2.5 s',
        ),
      ),
      page(
        'What to do when it’s too much',
        `There are only four options, and all of them are better than waiting: *more workers*, *less work per job*, *leaving out what isn’t important*, or *telling the sender to slow down*.

The last one is called [[backpressure]]. An honest *not now, please* right away is friendlier than silence for ten minutes. If you’re asked about a queue in an interview, always say what happens when it’s full.`,
        branch('Too much?{more out~Add workers;less in~Slow the sender}'),
      ),
    ],
    [],
    [
      '40 are done, and 50 come in. What’s left over each second, and where does it go?',
      'It’s growing at a steady rate. After how many seconds have exactly 70 jobs piled up?',
    ],
    [
      'If more comes in than goes out, no line is long enough.',
      'The line grows by the difference, second by second.',
    ],
  ),
  lesson(
    [
      page(
        'Everyone calls again',
        `The line’s busy at the doctor’s. So you call again right away. So does everyone else. Now the line’s busy *because* everyone’s calling again.

One retry is sensible. But when a service is overloaded, retries bring even more load. That’s a [[retry storm]], and it can keep a system down that would long since have recovered.`,
        lines('Calls per second:100 100 100 300 300 300 300', 'Minutes', 'Calls'),
      ),
      page(
        'Wait a little longer each time',
        `1,000 clients were cut off at the same moment, and the server can answer 100 per second. Each client waits for exactly 2 seconds and tries again. They all wait together, and so they all come back together.

A break that gets longer isn't enough. They'd still march in step. Add some chance to it, and the waves dissolve. In an interview, say both words: *exponential backoff* and *jitter*. The second one is what people forget.`,
        sim(
          'storm',
          { clients: 1000, able: 100, wait: 'fixed' },
          'Get all the answers out with fewer than 3,000 calls. Neither the clients nor the server may change.',
          'calls<3000 finished<=60',
        ),
      ),
    ],
    [
      page(
        'Who’s allowed to retry?',
        `There are three layers one above the other. Which one should do it?

The others pass on the error right away. That way, two attempts stay two attempts.`,
        python(
          `layers = 3  # that try again, try 1

# If only one of them repeats, it adds up instead of multiplying.
print("at most", 3 ** layers, "calls for one click")`,
          'Only let one do it: `layers = 1`.',
          'layers = 3 ~> layers = 1',
          '3 calls',
        ),
      ),
      page(
        'What mustn’t be repeated',
        `Not every error gets better with time. *Wrong password* is still wrong the second time. A *404* stays a 404.

Retry only when it might work the next time: with a timeout, a 503, or a broken connection. And only if repeating does no harm. That’s the [[idempotency key]] again. Say these three things together: *what, how often, and with which breaks*. Then you’ve covered the question.`,
        table(
          'Error,Try again?/503 busy,yes: after a break/timeout,yes: with the same ID/400 wrong input,no/401 not signed in,no',
        ),
      ),
    ],
    [],
    [
      'If three layers each try twice, the bottom one gets a lot more than two calls. Calculate for one attempt of the app first. How many arrive at the bottom?',
      'Three layers, and each has the same number of attempts. Which number, multiplied by itself three times, gives 27?',
    ],
    [
      'Attempts are multiplied from layer to layer, not added.',
      'A small number at each layer becomes a big one at the bottom.',
    ],
  ),
  lesson(
    [
      page(
        'The fuse in the basement',
        `If there’s a short circuit, the fuse goes. It’s dark, but the house doesn’t burn down. You repair the lamp, flip the switch, and it’s light again.

In software, it’s the [[circuit breaker]]. If a service keeps failing, you stop calling it for a while. It’s not a punishment. It protects both of you: it gets some rest, and you don’t have to wait for every timeout.`,
        loop('Closed: all through|Open: none through|Half open: one try'),
      ),
      page(
        'What you gain',
        `A service is down. Every call waits for 2 seconds, and then there’s an error.

Do you remember [[Little’s law]]? If everyone waits for 2 seconds, your own server fills up. That’s how one failure turns into two.`,
        compare(
          'Without it=100 users wait for **2 seconds each**, and then see an error.',
          'With it=100 users see right away: *not available at the moment*. **The rest of the page works.**',
          bars('Waiting', [2000], 'Milliseconds', '', 2000),
          bars('Waiting', [2], 'Milliseconds', '', 2000),
        ),
      ),
    ],
    [
      page(
        'The three states',
        `Tap through them, and think about who gets through in each one.

*Closed* means that everything’s OK. As with electricity, it’s the closed circuit that lets things flow. Many people mix this up in interviews.`,
        choose('closed|open|half open', [
          'When it’s {}, **everyone** gets through. Errors are counted.',
          'When it’s {}, **nobody** gets through. There’s an answer right away.',
          'When it’s {}, **one** goes ahead. If it works, it closes again.',
        ]),
      ),
      page(
        'And what do people see instead?',
        `An error message right away is better than one after two seconds. But something useful is better still.

*Reviews aren’t available right now*, while the product’s still for sale. Or the recommendations from yesterday. So plan for each service: *what do we show if it isn’t there?* This is called *graceful degradation*, and it’s a lovely thing to bring up in a design interview.`,
        machine('Product|Price|Reviews: down', 'THE Page', 'Still for sale'),
      ),
    ],
    [],
    [
      'The service is failing nearly every call. What’s the good thing about not even trying for a while?',
      'It might have recovered. How do you find out, without sending everyone there at once?',
    ],
    [
      'If you stop asking for a moment, both sides can catch their breath.',
      'First send one ahead. If it works for that one, the others may follow.',
    ],
  ),
  lesson(
    [
      page(
        'Pocket money for mistakes',
        `You promise to be on time 99% of the days. In a year, you may be late three or four times. That’s not a failure. It’s *within the budget*.

That makes it easier to talk about. *Can we risk this change?* If there’s plenty left of the [[error budget]], yes. If it’s nearly used up, better not this week.`,
        waffle('On time:99|Late:1'),
      ),
      page(
        'What do the nines mean?',
        `The numbers look nearly the same. What’s behind them doesn’t.

Each additional nine costs about ten times as much effort. So always ask: *who’d notice?*`,
        dial(
          'Percent',
          '99|*99.9|99.99|99.999',
          (n) =>
            'With {}%, it may be down for **' +
            { 99: '3.7 days', 99.9: '8.8 hours', 99.99: '53 minutes', 99.999: '5 minutes' }[n] +
            '** a year.',
        ),
      ),
    ],
    [
      page(
        'Chains get weaker',
        `Your page needs three services, and each one is up 99.9% of the time.

That’s why you can’t promise more than the services you depend on. Unless you can do without them for a while.`,
        python(
          `services = 3  # each is up 99.9% of the time, try 10

# All of them have to be up at the same moment.
print("your page is up:", round(100 * 0.999 ** services, 1), "%")`,
          'Depend on `10` of them.',
          'services = 3 ~> services = 10',
          '99.0 %',
        ),
      ),
      page(
        'Two teams, one number',
        `Developers want to release quickly. Those who run the system want it quiet. They could argue about it forever.

With a budget, there’s nothing to argue about. As long as there’s some left, you can release. When it’s used up, everyone works on stability. It’s from Google, and the idea is as good as it is simple. If you’re asked how to balance *speed* against *reliability*, that’s your answer.`,
        branch('Any budget left?{yes~Release;no~Make it stable}'),
      ),
    ],
    [],
    [
      'A target of 99.9% also says how much may go wrong. That’s your budget. Which share is left over from 100?',
      'Twelve requests have already failed. How many more can you afford before the budget’s used up?',
    ],
    [
      '99.9% means: one in a thousand may fail.',
      'A budget is there to be used, but not to be overdrawn.',
    ],
  ),
  lesson(
    [
      page(
        'Dinner at eight',
        `You’ve got guests at eight. It’s now seven. You ask a friend to get some wine and say: *take an hour if you like*. They come back at eight. But you still have to open it, pour it, and chill it first.

You should have said: *by half past seven*. A [[deadline]] is a time on the clock that everyone shares. A timeout starts over for each person.`,
        versus(
          'Timeout: You have 1 hour; Starts over each time',
          'Deadline: By 7:30; The same for everyone',
        ),
      ),
      page(
        'How the time disappears',
        `The client waits for one second. Follow it on its way down.

Each one passes on only what’s left. Many frameworks, gRPC for example, do this automatically.`,
        walk(
          'Client=It waits for **1,000 ms**.|API=It’s used 200. It passes on: *you have 750*. It keeps 50 for itself.|Service=It’s used 150, and keeps 50 as well. It passes on: *you have 550*.|Database=It knows that after 550 ms, there’s no point in going on.',
          (i) =>
            bars(
              'Used|Left',
              [
                [0, 1000],
                [200, 750],
                [350, 550],
                [350, 550],
              ][i],
              'Milliseconds',
              '',
              1000,
            ),
        ),
      ),
    ],
    [
      page(
        'Working for nobody',
        `The client has given up, and the page is closed. What does the database do?

Under heavy load, it gets worse and worse: the longer it takes, the more people leave, and the more work is wasted.`,
        python(
          `tell = False  # try True
report, customer_leaves = 30, 1  # seconds

# Without a word, it goes on calculating to the end.
print("the server stops after",
      customer_leaves if tell else report, "s")`,
          'Tell the others when the customer leaves: set `tell` to `True`.',
          'tell = False ~> tell = True',
          'stops after 1 s',
        ),
      ),
      page(
        'Passing on “stop”',
        `Knowing that time’s up is half of it. The other half is really stopping. The program has to look now and then: *does anyone still want this?*

In Go, it’s the *context*, in C#, the *CancellationToken*, and for the database, there’s *statement_timeout*. If you ask *and what happens to the work that’s already been started?* in a design interview, you’re asking a question that others only think of when it’s burning.`,
        lanes('Client|API|Database', '0>1 Report, please|1>2 Query|0>1 Never mind|1>2 Stop'),
      ),
    ],
    [
      page(
        'Capacity in one minute',
        `Overload isn’t bad luck. You can calculate it, and you can plan for it.

Now for something every company cares about: who’s allowed to do what?`,
        tiles(
          'How many are inside?=Arrivals × **time inside**.|Average or p99?=The average describes **nobody**.|Retry?=One layer, with **longer and longer breaks**.|Queue’s full?=Say so **right away**.',
        ),
      ),
    ],
    [
      '120 of the 300 ms are gone. What happens if the next service takes 300 for itself?',
      'What’s left once you’ve taken off both what’s been used and what’s been set aside?',
    ],
    [
      'If the caller’s gone, nobody needs the work any more.',
      'Pass on what’s left of the time, not a new clock.',
    ],
  ),
]
