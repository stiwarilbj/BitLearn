import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  balance,
  chips,
  code,
  dial,
  flip,
  lengths,
  lesson,
  lines,
  machine,
  note,
  page,
  runs,
  stack,
  steps,
  story,
  strip,
  tiles,
  versus,
} from '../../read/model.ts'

export const testing = [
  lesson(
    [
      page(
        'Before the car leaves the factory',
        `Every screw’s checked on its own. That takes seconds. Then the engine on the test bench. That takes minutes. At the end, someone drives a lap. That takes an hour.

You could leave out the first two and only drive. But if there’s a rattle, *where’s it coming from?* The small tests don’t replace the lap. They make sure that it’s boring.`,
        stack('End to end: a few|Integration: some|Unit: very many'),
      ),
      page(
        'How long does it take?',
        `There’s a reason why there are so many small ones.

A test that takes half an hour is run once a day. One that takes a second is run every time you save. That makes all the difference.`,
        lengths(
          'Unit:5|Integration:500|End to end:20000',
          'milliseconds',
          'The bigger the test, the less often you’ll run it.',
        ),
      ),
    ],
    [
      page(
        'At the edge',
        `Free shipping from $50. What do you test? $20 and $80 would both work, even if there’s a mistake in there.

It’s called an [[off-by-one]] error. Always test *right at* the limit, and just next to it.`,
        python(
          `test = 80  # try 50

wrong_rule = test > 50
right_rule = test >= 50
# Both rules agree everywhere, except at one single value.
print("mistake found" if wrong_rule != right_rule
      else "nothing noticed")`,
          'Test exactly at the edge: `test = 50`.',
          'test = 80 ~> test = 50',
          'found',
        ),
      ),
      page(
        '“How would you test this?”',
        `This question comes up surprisingly often, sometimes even about an elevator or a coffee machine. Don’t start listing things right away. Ask first: *what’s it for, and who uses it?*

Then go through it in this order: the normal case, the limits, wrong input, and then what happens if something fails. *And if two people press at the same time?* With these five, you’ll always have something sensible to say.`,
        steps('The normal case|The limits|Wrong input|Something fails|Two at once'),
      ),
    ],
    [],
    [
      'A small test is quick and points right at the mistake. A big one shows that everything works together. How much do you *need* to have running to answer each question?',
      'The mistake is usually right at the limit. Which three numbers are closest to it?',
    ],
    [
      'Take the smallest test that can answer your question.',
      'One below, one exactly on it, one above: that’s where it goes wrong.',
    ],
    'That’s one function, nothing more.|For that, you need the real database.|For that, you need everything.',
  ),
  lesson(
    [
      page(
        'The flight simulator',
        `A pilot practices in a simulator. It’s excellent for emergencies. But if somebody forgot to build in the crosswind, they’ll never practice it. The simulator only knows what was thought of.

A [[mock]] is a simulator for one part of your program. It’s quick, and you can make it do anything. But it’s only as right as what you *believe* about the real thing.`,
        versus(
          'Mock: Quick; Plays every error; Knows only your idea',
          'Real part: Slower; Hard to break; Knows the truth',
        ),
      ),
      page(
        'The test that can’t fail',
        `Here’s one you’ll find in many projects. What’s it really checking?

Whenever a test’s green, ask yourself: *what would have to be broken for it to turn red?*`,
        flip(
          'What it looks like=The test saves a user and checks that they were saved.',
          'What it does=The stand-in always says “saved”. The test checks that it says so. **Your code isn’t even needed.**',
          code('db = Mock()\ndb.save.return_value = "ok"\n\nassert db.save(user) == "ok"', [3]),
          chips('Mock says ok|Test wants ok', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'When’s a stand-in good?',
        `It isn’t good or bad. It depends on what you want to know.

As a rule of thumb: put a stand-in where it’s *slow, expensive or unpredictable*. For your own database, take the real one.`,
        tiles(
          'An email provider=**Stand-in.** You don’t want to send a real email with every test.|“What if the bank’s down?”=**Stand-in.** You can hardly turn off the bank.|Your own database=**The real one.** In a container, it’s there in seconds.|Your own small function=**Neither.** Just call it.',
        ),
      ),
      page(
        'Real databases in tests',
        `It used to be a lot of work. Today, one line starts a fresh PostgreSQL in a container. Each test begins a transaction and undoes it at the end, so the next one finds everything clean.

It costs a few milliseconds for each test. In exchange, you’re testing your real constraints, your real migrations and your real SQL. If someone asks *mock or real?*, say: *for the database, real. For the outside world, a stand-in.*`,
        strip('BEGIN|insert|insert|check|ROLLBACK', [0, 4]),
      ),
    ],
    [],
    [
      'The fake database accepts everything. The real one doesn’t. What’s never been tried out so far?',
      'You start with an empty database. How do you get it to complain about a duplicate?',
    ],
    [
      'A fake can only do what you taught it.',
      'If you want to see whether a rule holds, you have to try to break it.',
    ],
  ),
  lesson(
    [
      page(
        'Checking without knowing the answer',
        `Someone multiplies two large numbers for you. How do you check whether it’s right without doing it again? If both are even, the result has to be even. If you swap them, the same thing has to come out.

These are *rules* and not examples. With a [[property test]], you write such rules down, and the computer throws hundreds of random numbers at them.`,
        machine('8, 4, 9|[]|7, 7|−5, 0', 'THE Rules', 'OK?'),
      ),
      page(
        'Find a rule',
        `For many functions, one of these four works.

You don’t have to know what comes out. You only have to know what *must never happen*.`,
        tiles(
          'There and back=Compress and unpack: **the same thing** has to come out.|Doing it twice=Sorting something sorted **changes nothing**.|The slow twin=Your clever version has to say the same as **the simple one**.|Something stays the same=After a transfer, there’s **as much money** as before.',
        ),
      ),
    ],
    [
      page(
        'What does the computer find?',
        `You’ve tested your function with *Anna*, *Ben* and *Cy*. Now the computer has a go.

And then comes the best part: it makes the input smaller and smaller until only the bare minimum is left that still goes wrong.`,
        python(
          `name = "Ann"  # try ""

# Nobody thinks of the empty one. A computer does.
try:
    print("initial:", name[0])
except IndexError:
    print("crash: there is no first letter")`,
          'Try a name without any letters: `""`.',
          'name = "Ann" ~> name = ""',
          'crash',
        ),
      ),
      page(
        'When’s it worth it?',
        `Wherever the rule’s simple and the code’s complicated: sorting, parsing, encoding, date calculations, prices. In interviews, you can use it without any tool.

After you’ve written your solution, say: *whatever goes in, the result has to be this long, sorted, and contain no duplicates.* Then test your example against that. It takes ten seconds, and it often finds the mistake before your interviewer does.`,
        code(
          'for _ in range(1000):\n    xs = random_list()\n    ys = my_sort(xs)\n    assert ys == sorted(xs)',
          [3],
          'The slow twin as a judge',
        ),
      ),
    ],
    [],
    [
      'Instead of examples, you can test rules that must always hold. One rule is often not enough. Go through the answers and ask only one thing: is it in ascending order?',
      'Now there are two rules. Which result is in ascending order *and* still has the same contents?',
    ],
    [
      'A rule on its own lets surprisingly many wrong answers through.',
      'Together, two simple rules leave only what’s right.',
    ],
    'It’s right, so it’s not what we’re looking for.|An empty list is always in order.|It’s going down, not up.|Three equal ones are in order.|In order, but something’s missing.|2 comes before 1. That’s not in order.',
  ),
  lesson(
    [
      page(
        'Boiling an egg',
        `*Six minutes*, says the recipe. But in the mountains, water boils at a lower temperature. The egg’s still runny. If you’d *looked* rather than relying on the clock, it wouldn’t have happened.

Tests have mountains, too: a slow computer, a busy server, a Monday morning. *Wait for 50 ms* works on your laptop. A test that depends on it is [[flaky|flaky test]].`,
        bars(
          'My laptop|Test server|Test server on Monday',
          [40, 85, 130],
          'Milliseconds until it’s done',
        ),
      ),
      page(
        'Does one percent matter?',
        `A test fails for no reason in 1% of cases. That doesn’t sound too bad. But how many tests do you have?

After a week, everyone clicks on *run again* without looking. And that’s when a real bug slips through.`,
        dial(
          'Tests',
          '1|20|*100|300',
          (n) =>
            'With {} such test' +
            (n > 1 ? 's' : '') +
            ', **' +
            Math.round(100 * (1 - 0.99 ** n)) +
            '%** of all runs turn red.',
          (n) => bars('Red for no reason', [Math.round(100 * (1 - 0.99 ** n))], '', '%', 100),
        ),
      ),
    ],
    [
      page(
        'Where the randomness comes from',
        `It’s hardly ever *just bad luck*. There’s usually one of these four behind it.

If you’re asked *how do you deal with flaky tests?*, first say: *I look for the cause*. Then name these four.`,
        tiles(
          'Time=It fails **at midnight**, or on February 29.|Order=It works only if another test **ran before it**.|Shared data=Two tests use **the same user**.|The network=A real service on the internet is **having a bad day**.',
        ),
      ),
      page(
        'Take the clock with you',
        `A coupon’s valid for 30 days. Do you have to wait 30 days to test that? No. You *give* the function the time instead of letting it look for itself.

In the test, you say: *it’s now March 1*. And then: *it’s now March 31*. That makes the test quick, and it always comes out the same. This trick works for everything unpredictable, for random numbers as well.`,
        code(
          'def is_valid(coupon, now):\n    return now < coupon.start + DAYS_30\n\nassert not is_valid(c, now=march_31)',
          [0],
          'The time comes from outside',
        ),
      ),
    ],
    [],
    [
      'A test that waits a fixed time is betting on the speed of the machine. For each way, ask: does it wait for the *event*, or only for a while?',
      'It’s done at a different time in each run. Which way of waiting always works?',
    ],
    [
      'Don’t wait for a time. Wait until it’s happened.',
      'If you wait for the condition, you don’t need to know how long it takes.',
    ],
    'It comes exactly when it’s done.|It looks until it’s there.|On a slow day, it’s not enough.|That only hides it.',
  ),
  lesson(
    [
      page(
        'An afternoon at city hall',
        `You were at city hall for three hours. The official worked on your case for four minutes. If you gave them a faster computer, you’d be there for two hours and 58 minutes.

[[Wall time|wall time]] is the three hours. [[CPU time|CPU time]] is the four minutes. Before you make anything faster, find out which of the two you’re dealing with.`,
        runs('You:wait wait wait wait wait desk'),
      ),
      page(
        'Which tool shows what?',
        `A profiler shows what the processor’s been doing. But what if it hasn’t been doing anything?

A great many hours have been wasted on making code faster that was only waiting.`,
        flip(
          'CPU profile=“*parse()* took 60% of the CPU time.” That’s **60% of 30 ms**. Good to know, but no help.',
          'Trace=“850 ms were spent **waiting for the database**.” Now you know where to look.',
          bars('parse|render|other', [18, 8, 4], 'Milliseconds of CPU'),
          bars('CPU|Database|Other waiting', [30, 850, 120], 'Milliseconds in total'),
        ),
      ),
    ],
    [
      page(
        'What’s it waiting for?',
        `If it’s waiting, these four are your suspects.

The last one is easily missed: the request isn’t slow. It just hasn’t had its turn yet.`,
        story(
          'Database=A slow query, or far too many of them.|Network=Another service, far away or slow.|Lock=Someone else has what it needs.|Queue=All workers are busy. It’s standing in line, **before anyone even begins**.',
        ),
      ),
      page(
        '“Our page is slow. What do you do?”',
        `It’s one of the most popular questions, and there’s no trick in it. They want to see whether you *measure* before you repair.

*Is it slow for everyone or for some? Always, or since yesterday? Then I’d look at a trace of a slow request and take the longest bar.* That’s a complete answer. Whoever begins with *I’d add a cache* has already gone wrong.`,
        steps('Who’s affected?|Since when?|Look at a slow one|Take the longest bar|Change one thing'),
      ),
    ],
    [],
    [
      'Two seconds have gone by, and only 40 ms of them were computing. Where’s the rest, and which tool would show it to you?',
      'Add up what you already know about this request. What’s missing to get to 2,000 ms?',
    ],
    [
      'If the processor’s hardly been busy, the time’s gone somewhere else.',
      'Whatever’s left over is what you’re looking for.',
    ],
  ),
  lesson(
    [
      page(
        'At which mile did it break?',
        `A water pipe is 100 miles long. At the beginning, there’s water, and at the end, there isn’t. Do you walk along it? You open it at mile 50. If there’s water, the leak’s in the second half. If there isn’t, it’s in the first.

With each look, half of the pipe’s ruled out. That’s how you find a bad change among hundreds, too: you [[bisect]].`,
        strip('ok|ok|ok|?|?|?|bad', [3], 'good|||look|||broken'),
      ),
      page(
        'How much does it save?',
        `Going through them one by one, or always taking the middle?

For twice as many changes, you need only *one* more test. You know this from searching in a sorted list. It’s the same idea.`,
        dial(
          'Changes',
          '16|128|*1024',
          (n) =>
            'With {} changes, you need at most **' +
            Math.log2(n) +
            '** tests, and not up to ' +
            n.toLocaleString('en-US') +
            '.',
          (n) => bars('One by one|Always the middle', [n, Math.log2(n)], 'Tests at most', '', 1024),
        ),
      ),
    ],
    [
      page(
        'The computer can do it alone',
        `*git bisect* asks you each time: *good or bad?* If you give it a test, it doesn’t even have to ask.

You go and get a coffee, and when you’re back, you know which change it was, and who to talk to.`,
        code(
          'git bisect start\ngit bisect bad            # today’s\ngit bisect good v2.3      # still fine\ngit bisect run ./test.sh  # go!',
          [3],
          'In the terminal',
        ),
      ),
      page(
        'When does it not work?',
        `Halving needs one thing: *before, everything’s good, and after, everything’s bad*. If a bug only shows up sometimes, a good result might be pure luck. Then test each version several times.

It also works for things other than versions, by the way. Is one of 200 lines in a file causing the crash? Delete the first half. Is it still crashing? This way of thinking is one of the most useful tools you’ll ever have, and it’s free.`,
        python(
          `times = 1  # for each version, try 7

# The bug only shows up in every second run.
print("wrongly called good:", round(100 * 0.5 ** times), "%")`,
          'Test each one `7` times.',
          'times = 1 ~> times = 7',
          '1 %',
        ),
      ),
    ],
    [],
    [
      'If you know a good version and a bad one, test the middle. Each test cuts the suspects in half. How often can you halve 64?',
      'Take the one that leaves about the same number on both sides, whichever way the test goes.',
    ],
    ['Each test throws out half of the suspects.', 'In the middle, you’ve got the least to lose.'],
  ),
  lesson(
    [
      page(
        'The grade average',
        `In one class of 30, the average grade is 90. In another with only 3 students, it’s 60. Is the average 75? No. It’s about 87, since there are ten times as many in the first class.

An average doesn’t say *how many* people are behind it. If you simply add up two of them and divide, you act as if both were equally important.`,
        balance('30 students', '3 students', -1),
      ),
      page(
        'Watch it move',
        `Server A answers in 10 ms, and server B in 110. What changes is how many requests go to B.

Averaging the two averages would give 60 every time, no matter how much is going on where.`,
        dial(
          'Percent to B',
          '1|10|*50|90',
          (n) => 'If {}% go to B, the real average is **' + (10 + n) + ' ms**.',
          (n) => bars('Real average|Average of averages', [10 + n, 60], 'Milliseconds', '', 110),
        ),
      ),
    ],
    [
      page(
        'When everything gets better and looks worse',
        `Every single customer group got faster last month. Still, the average is higher. Is that possible?

This is called *Simpson’s paradox*. If a number surprises you, take it apart by groups.`,
        python(
          `before = [(9, 100), (1, 400)]  # (customers, ms)
after = [(5, 90), (5, 380)]  # both groups got faster

def average(groups):
    return sum(n * ms for n, ms in groups) / sum(n for n, ms in groups)

print("before, average:", average(before))
# There are simply more people in the slow group now.
print("after, average:", average(after))`,
          'Bring as many slow ones as before: `9` and `1`.',
          '(5, 90), (5, 380) ~> (9, 90), (1, 380)',
          'average: 119',
        ),
      ),
      page(
        'What you’d rather see',
        `An average hides what’s interesting. So look at the *distribution*: how many are quick, how many are slow, and are there maybe two hills?

Two hills usually mean two *different* things, such as *from the cache* and *not from the cache*. The average’s right in between, where nobody is. If someone shows you a single number, ask: *what does it look like when you spread it out?* It’s a very good question.`,
        bars(
          '0–20 ms|20–40 ms|40–60 ms|60–80 ms|80–100 ms',
          [420, 60, 10, 70, 440],
          'Requests. The average is about 50',
        ),
      ),
    ],
    [],
    [
      'The average of two averages isn’t the overall average, unless both had the same amount of traffic. Work out first how much time all the requests took together.',
      'The two slow ones add up to 200 ms. How many quick ones do you need for the average to be 28?',
    ],
    [
      'First add everything up, and then divide by everyone.',
      'The more quick ones there are, the further they pull the average down.',
    ],
  ),
  lesson(
    [
      page(
        'Was it the medicine?',
        `You had a headache, took a pill, and an hour later it was gone. Was it the pill? Maybe. Maybe it would’ve passed anyway. To find out, you’d need someone with the same headache and *without* the pill.

With a new version, it’s the same. *Since the update, everything’s slow* could be the update. Or the sale that began on the same day.`,
        lines('Average:50 52 51 90 92 91', 'Days', 'ms'),
      ),
      page(
        'The fair comparison',
        `So let both versions run *at the same time*, on the same traffic.

During a [[rollout]], you get this comparison for free: a few people have the new version, and everyone else still has the old one.`,
        flip(
          'Yesterday and today=Another day, other customers, a different load. **It could be anything.**',
          'Side by side=Same day, same customers, same load. **Only the version’s different.**',
          versus('Yesterday: Old version; Sunday', 'Today: New version; Monday'),
          versus('90%: Old version; Monday', '10%: New version; Also Monday'),
        ),
      ),
    ],
    [
      page(
        'First stop the bleeding',
        `The new version’s slow, and customers are complaining. What do you do first?

Many people answer with *I’d look for the bug*. But in the meantime, all your customers are waiting.`,
        python(
          `first = "look for the cause"  # try "go back"

# You can still look for the cause afterward, without the pressure.
print("customers suffer for", 5 if first == "go back" else 90,
      "minutes")`,
          'Go back first: `first = "go back"`.',
          'first = "look for the cause" ~> first = "go back"',
          '5 minutes',
        ),
      ),
      page(
        'Tell the story afterward',
        `In the end, somebody writes down what happened: when it began, how it was noticed, what helped, and what you’ll change so that it can’t happen like that again.

Nobody’s blamed in it. *Ann pressed the wrong button* helps no one. *The button had no confirmation* does. In interviews, you’ll be asked: *tell me about a failure*. If you tell it like this, with a cause and a lesson, you’ll look good, even though something went wrong.`,
        note(
          'What happened',
          'Minute 0: rollout begins|Minute 7: alarm, p99 is up|Minute 10: back to the old version|Next day: missing index found',
        ),
      ),
    ],
    [
      page(
        'Testing in one minute',
        `Measure first, then guess, and only change one thing at a time.

You now have all the tools. In the last unit, you’ll put them together, in eight short interview rounds.`,
        tiles(
          'Which test?=The **smallest** that can answer the question.|Mock?=For the outside world. **Not for your database.**|Flaky?=Wait for the **event**, not for a time.|Slow?=First look at **where the time goes**.',
        ),
      ),
    ],
    [
      'The new version came, and then it got slow. Was it the new version, or just Monday? What would you have to compare to find out?',
      'Put both versions side by side. Which part’s different, and does it explain the whole difference?',
    ],
    [
      'If only one thing’s different, you know what it was.',
      'The part that’s grown by exactly the difference is your culprit.',
    ],
  ),
]
