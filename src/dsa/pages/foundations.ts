import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import { net, row, squares, tall } from './boards.ts'
import {
  choose,
  code,
  dial,
  formula,
  lengths,
  lesson,
  lines,
  loop,
  machine,
  page,
  sim,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const foundations = [
  lesson(
    [
      page(
        'What exactly are they asking?',
        `“Bring me two socks that match.” Easy. But what if you only find one? Holding it up twice won’t help.

Many interview problems hide a question like that. The first minute is for finding it. *May I use the same item twice? Can values repeat? What should I return if there’s nothing?* Asking isn’t a sign of weakness. It’s the first thing a good engineer does.`,
        talk(
          'Interviewer: Find two numbers that add to 10.|You: May I use one number twice?|Interviewer: Good question. No.',
        ),
      ),
      page(
        'The same value isn’t the same item',
        `Think of money. One five-dollar bill and two five-dollar bills are different situations, although it’s the same number on the paper.

In a list, the *position* tells items apart. Two entries can hold the same value and still be two things.`,
        choose('one $5 bill|two $5 bills', [
          'With {}, you can’t give two friends $5 each. **It’s only one item.**',
          'With {}, you can give two friends $5 each. **Same value, two items.**',
        ]),
      ),
    ],
    [
      page(
        'Look first, save second',
        `Here’s the usual solution. It keeps a [[dictionary]] of the numbers it has passed. For each new number, it asks whether the missing part is already in there.

The order of the last two steps matters. If you saved the number first, a lone 3 would look for its partner and find itself.`,
        code(
          'seen = {}\nfor i, x in enumerate(nums):\n    if want - x in seen:\n        return seen[want - x], i\n    seen[x] = i',
          [2, 4],
          'Ask, and only then save',
        ),
      ),
      page(
        'Watch it find a pair',
        `The list is 3, 8, 3, and we want a total of 6. The only solution uses both threes. Step through the program and watch the set grow.

One walk through the list is enough, because whichever of the two comes later will find the earlier one. The order of the two steps matters, though. If you save a number before you look, it finds itself.`,
        sim(
          'code',
          {
            code: `nums = [3, 8, 3]
target = 6
seen = set()
for n in nums:
    if target - n in seen:
        print("pair:", target - n, n)
    seen.add(n)`,
          },
          'Take the second 3 out of the list. Then move the last line above the `if` and see which pair it claims to have found.',
          'edited=1 ended=1 answer=3',
        ),
      ),
    ],
    [
      page(
        'Three questions for nearly any problem',
        `You don’t have to think of new questions every time. These three uncover most surprises.

Write the answers down where the interviewer can see them. They’re the [[contract]] your code has to keep.`,
        tiles(
          'Can it be empty?=Then you need a result for “nothing”, and it has to be agreed on.|Can values repeat?=Then positions matter, and a plain set may forget something.|Is it sorted?=Then you may be able to skip most of the work.',
        ),
      ),
    ],
    [
      '',
      'Move through the list and ask at each step whether the partner has already gone by. A number can’t be its own partner.',
    ],
    [
      'Two equal values in different places count as two items, and one value never counts twice.',
      'If you look for the partner before you save a number, it can’t be paired with itself.',
    ],
    'Two fours, in two different places.|3 and 5 are different items that fit.|It would need its only 4 twice.|No two of them add to 8.',
  ),
  lesson(
    [
      page(
        'The tallest person in an empty room',
        `Who’s the tallest person in an empty room? There’s no right answer. There’s only one you agree on: *nobody*, or an error, or maybe −1.

Inputs like this are called [[edge cases|edge case]]. They look like nitpicking, and they’re where most solutions fail. Decide what should happen before you write the loop.`,
        talk(
          'You: What should I return for an empty list?|Interviewer: None, please.|You: Then I’ll check that first.',
        ),
      ),
      page(
        'Some questions do have an answer',
        `Not every calculation is helpless without data. Try this one.

A sum starts at 0, and a product starts at 1. Those are numbers that change nothing. For the *largest* item, no such number exists among ordinary integers, so you need another plan.`,
        python(
          `nothing = []

print("sum:", sum(nothing))  # try max
print("all fine:", all(nothing))
# A sum has a natural start value. A maximum doesn't.`,
          'Ask for the largest: change `sum` to `max`.',
          'print("sum:", sum(nothing)) ~> print("max:", max(nothing))',
          'ValueError',
        ),
      ),
    ],
    [
      page(
        'A start value is a claim',
        `\`best = 0\` says: *I’ve already seen a zero.* If that isn’t true, you’ve invented data.

So start with something you’ve really seen, the first item. It’s the largest so far, because it’s the only one so far. From there, the loop keeps that sentence true.`,
        code(
          'if not temps:\n    return None\nbest = temps[0]\nfor t in temps[1:]:\n    best = max(best, t)\nreturn best',
          [2],
          'Start with a real value',
        ),
      ),
      page(
        'Three ways to begin',
        `It's January, and the temperatures were −8, −3 and −11. What was the warmest? This program starts at 0 and says that it was 0 degrees. No day was that warm.

You could begin with the first item, or with minus infinity, which Python knows as well. Both work here. Just remember what each of them does with an empty list: one crashes, and the other returns minus infinity.`,
        sim(
          'code',
          {
            code: `temps = [-8, -3, -11]
best = 0
for t in temps:
    if t > best:
        best = t
print("warmest:", best)`,
          },
          'Repair the start value so that the program finds the right day.',
          'edited=1 ended=1 answer=-3',
        ),
      ),
    ],
    [
      page(
        'The small inputs that find bugs',
        `Before you say *done*, run your code in your head on these four. It takes a minute.

If your solution survives all of them, it’ll probably survive the interviewer’s tests as well.`,
        tiles(
          'Empty=Does it return what you agreed on, or does it crash at index 0?|One item=Do your loops run at all? Do they need to?|All equal=Do ties work? Is “larger” maybe “larger or equal”?|All negative=Did a zero sneak in as a start value?',
        ),
      ),
    ],
    [
      '',
      'Imagine the loop with a start value of 0. Which lists contain nothing that could ever beat that zero?',
    ],
    [
      'A start value that isn’t in the list can end up as the answer.',
      'Zero is only a safe start if at least one item is zero or larger.',
    ],
    'The header is fine.|Zero isn’t in the list, and it can win.|Every number gets its turn.|Keeping the larger one is right.|It returns whatever survived.',
  ),
  lesson(
    [
      page(
        'Handshakes at dinner',
        `Four friends meet for dinner, and everybody shakes hands with everybody. How many handshakes is that?

You could count for each person: three hands each, so twelve. But then you’ve counted every handshake twice, once from each side. It’s six.`,
        net('Ana Ben Cal Dan', '01 02 03 12 13 23'),
      ),
      page(
        'One guest after another',
        `It’s easier to count if they arrive one at a time. Each newcomer greets the people who are already there.

In code, it’s the same idea: pair each item only with the ones *after* it. No pair comes up twice, and nobody shakes their own hand.`,
        walk(
          'Ana=Nobody’s there yet. 0 handshakes.|Ben=Greets Ana. 1 in total.|Cal=Greets two people. 3 in total.|Dan=Greets three. 6 in total.',
          (i) => net('Ana Ben Cal Dan', ['', '01', '01 02 12', '01 02 12 03 13 23'][i], [i]),
        ),
      ),
    ],
    [
      page(
        'Half of a square',
        `Write all combinations into a grid. On the diagonal, everyone meets themselves. Below it, you find the same pairs as above, just the other way around.

What’s left is a bit less than half of the square. For n items, that’s n(n − 1)/2.`,
        squares(4, 'AA AB AC AD BA BB BC BD CA CB CC CD DA DB DC DD', [1, 2, 3, 6, 7, 11]),
      ),
      page(
        'When it starts to hurt',
        `Suppose your program compares a million pairs per second. For a short list, you won’t notice anything.

Ten times the items means about a hundred times the pairs. That’s why *compare everything with everything* is a fine first idea and a bad last one.`,
        dial(
          'Items',
          '100|1000|*10000|100000|1000000',
          (n) =>
            'Comparing all pairs of {} items takes **' +
            ['5 milliseconds', 'half a second', '50 seconds', '1.4 hours', '5.8 days'][
              Math.round(Math.log10(n)) - 2
            ] +
            '**.',
        ),
      ),
    ],
    [
      page(
        'When it’s good enough',
        `Don’t be ashamed of two nested loops. If the list has five hundred items, they’re finished before you’ve let go of the key, and they’re easy to get right.

Say the simple version first, say what it costs, and *then* ask whether the input is large enough to need something better. Interviewers like that order.`,
        versus(
          'A few thousand items: Compare all pairs; Simple and safe',
          'Hundreds of thousands: Far too slow; Look for a shortcut',
        ),
      ),
    ],
    [
      '',
      'Each new item adds one check for every item before it. How long can you go on before you’ve spent 45?',
    ],
    [
      'Every new item can be paired with all the earlier ones, so pairs grow faster and faster.',
      'With n items there are n(n − 1)/2 pairs, so a budget of checks limits the size of the list.',
    ],
  ),
  lesson(
    [
      page(
        'Looking for a name',
        `You’re looking for a name in a printed phone book. You could read every line from the front. Or you open it in the middle and throw away half.

Both work. The difference shows when the book gets thicker. [[Big O]] describes exactly that: not how long something takes, but how it *grows*.`,
        lines(
          'Compare all pairs:1 4 9 16 25 36|Read every line:1 2 3 4 5 6|Halve it:0 1 1.6 2 2.3 2.6',
          'Items',
          'Work',
        ),
      ),
      page(
        'A thousand names',
        `Let’s give all three the same job, with a thousand items each.

Notice that nobody mentioned a computer. A faster machine shortens every lane by the same factor, so the order stays the same.`,
        lengths(
          'Halve it:10|One pass:1000|All pairs:1000000',
          'steps',
          'Halving is done before you can look. The last one takes a thousand times as long as a single pass.',
        ),
      ),
    ],
    [
      page(
        'What it leaves out',
        `Big O ignores constant factors. 100 × n and 2 × n are both *O(n)*. That’s fair for large inputs, since growth wins in the end.

For small ones, it can mislead you. Below 100 items, the “bad” n² in this picture needs fewer steps than 100 × n.`,
        lines('n²:0 1.6 6.4 14.4 25.6 40|100 × n:0 4 8 12 16 20', 'n, up to 200', 'Thousand steps'),
      ),
      page(
        'From steps to seconds',
        `Big O tells you how the work grows, not how long it takes. Here, the same bars get sorted twice. The upper method takes about n² steps, and the lower one n log n. For ten bars, you wouldn't care.

A computer does very roughly a hundred million simple steps in a second. So look at the limits in the problem. If n can be 100,000, they're telling you that n² isn't what they want.`,
        sim(
          'sorts',
          { a: 'selection', b: 'merge', n: 10 },
          'Add bars until the upper method needs more than 1,000 steps. How many does the lower one need?',
          'left>=1000',
        ),
      ),
    ],
    [
      page(
        'Memory has a Big O, too',
        `Work isn’t the only thing that grows. If you copy the input, you need as much space again.

Say both when you describe a solution: *linear time, linear space*. It takes three seconds and shows that you’ve thought about it.`,
        python(
          `keep = "everything"  # try "largest"
memory = set()

for value in range(1000):
    if keep == "everything":
        memory.add(value)  # grows with the input
    else:
        memory = {max(memory | {value})}  # never more than one
print("values in memory:", len(memory))`,
          'Remember only the best: set `keep` to `"largest"`.',
          'keep = "everything" ~> keep = "largest"',
          '/in memory: 1$/',
        ),
      ),
    ],
    [
      '',
      'Multiply the size by itself and compare the result with 400. The other two methods would allow a much larger list.',
    ],
    [
      'What matters is how the work reacts when the input grows, not how much there is today.',
      'With a square loop, even a generous budget pays only for a short list.',
    ],
    'Halving once more takes care of the second half.|Each item costs the same, and there are twice as many.|Both loops are twice as long.|Each added item doubles it, and you add n of them.',
  ),
  lesson(
    [
      page(
        'The biggest climb of the hike',
        `Here’s the height profile of a hike. You want to know the biggest climb: from some point up to a *later* one.

The highest point and the lowest point won’t do if the low one comes last. You can’t hike backward in time.`,
        tall('4 2 6 3 9 5', [1, 4], true),
      ),
      page(
        'What do you carry along?',
        `Walk along the profile and keep two numbers: the lowest point so far, and the best climb so far.

At each step, you ask *what if the climb ended here?* The best start for it is always the lowest point you’ve passed.`,
        story(
          '4=Lowest: 4. Best climb: 0.|2=New lowest: 2. Best climb: still 0.|6=6 − 2 = 4. That’s the best so far.|3=3 − 2 = 1. Not better.|9=9 − 2 = 7. New best.',
          (i) => tall('4 2 6 3 9', [i]),
        ),
      ),
    ],
    [
      page(
        'Why you may forget the rest',
        `Suppose you’ve passed heights of 5 and 2. Whatever comes later, starting at 2 beats starting at 5. So the 5 can go, for good.

A sentence that’s true at every step is called an [[invariant]]. Ours is: *low is the lowest point so far, and best is the best climb that has ended so far.* If it’s true at the end, you have the answer.`,
        formula('low:lowest so far|→|best:best so far'),
      ),
      page(
        'Forget one of them',
        `You’ve seen 4, 2 and 6. Now imagine that your memory loses one of these numbers.

This is a useful habit for any problem. Ask what the future could still need. The rest is luggage.`,
        choose('the 4|the 2|the 6', [
          'Without {}, **nothing is lost**. The 2 is a better start anyway.',
          'Without {}, **you lose the best start** for everything that’s still to come.',
          'Without {}, **nothing is lost**, as long as you noted that the best climb is 4.',
        ]),
      ),
    ],
    [
      page(
        'Say it in one sentence',
        `In an interview, you’ll be asked *why* a single pass is enough. You don’t need a formal proof. You need one clean sentence for the end point and one for the start point.

If you can say that, you’ve understood it. If you can’t, you’ve memorized it.`,
        talk(
          'Interviewer: Why is one pass enough?|You: Every climb ends somewhere, and I look at every end.|You: For each one, the lowest point before it is the best start.',
        ),
      ),
    ],
    [
      '',
      'For every possible selling day, picture the cheapest day before it. A low price that comes too late doesn’t help.',
    ],
    [
      'The cheapest earlier price is the only thing about the past that you need.',
      'The best trade pairs a day with the lowest price before it, never with one after it.',
    ],
  ),
  lesson(
    [
      page(
        'Have we met?',
        `A doorman has a list of a thousand guests. For every person at the door, he goes through all the names. The line gets long.

His colleague has a good memory. She looks at a face and *knows*. A [[set]] is that kind of memory. It takes up space, and it answers in roughly one step.`,
        machine('Is Ana here?|Is Zoe here?', 'ONE Set', 'Yes|No'),
      ),
      page(
        'A million names',
        `How much does good memory help? Let’s say there are a million names, and the one you want is somewhere in the middle.

That’s the trade behind many good solutions. You spend some memory to never search again.`,
        lengths(
          'Walk through a list:500000|Ask a set:1',
          'comparisons',
          'And that’s for one question. If you ask for every guest, the difference is what decides.',
        ),
      ),
    ],
    [
      page(
        'How does it know?',
        `A set doesn’t search. It uses a [[hash function]], which turns a value into a number, and that number says which shelf to look at. The same value always leads to the same shelf.

Now and then, two values share a shelf, and then there’s a second look. On average, it’s still about one.`,
        machine('“Ana”|“Ben”|“Ana”', 'Hash', 'Shelf 3|Shelf 7|Shelf 3'),
      ),
      page(
        'What the memory costs',
        `A set puts each item on a shelf that's computed from the item itself. If two items end up on the same shelf, you have to look through both. So Python keeps a lot of shelves empty, and a number in a set takes up about 60 bytes.

That's the bargain: more memory, shorter searches. For most interview problems, it's no trouble. On a small device, or with a billion items, it might be.`,
        sim(
          'hash',
          { how: 'good', buckets: 4 },
          "Add shelves (they're called buckets here) until each of the six words has its own.",
          'longest<=1 keys>=6',
        ),
      ),
    ],
    [
      page(
        'The other way to pay',
        `There’s an alternative for finding repeats. Sort the list, and equal values end up side by side. You need no extra memory if you may change the list.

It’s slower than the set, and you lose the original order. Neither one is *better*. Say what each one costs, and let the problem decide.`,
        versus(
          'Use a set: One pass; Extra memory; Order is kept',
          'Sort first: More work; No extra memory; Order is lost',
        ),
      ),
    ],
    [
      'You keep asking the same question about the past: *was this value there before?* Pick the tool that answers it without searching.',
      'Read from left to right and remember everything you’ve passed. Stop at the first value that’s already in your memory.',
    ],
    [
      'A set answers “have I seen this before?” in about one step, however long the past is.',
      'The first repeat is the earliest position whose value is already in the set.',
    ],
  ),
  lesson(
    [
      page(
        'The slow friend who’s always right',
        `You add up a long bill in your head. Your friend types every line into a calculator. It takes forever, but when you disagree, you know who’s right.

A [[brute force|brute force]] solution is that friend. It tries everything, so there’s no clever step in it that could be wrong. Write it, and use it to test the fast version.`,
        loop('Make a small list|Run both versions|Compare|Same? Go again'),
      ),
      page(
        'Trying everything, once',
        `Which stretch of 2, −1, 3 has the largest sum? Let’s simply try them all.

Fix the left end, move the right end outward, and add as you go. There are only six stretches.`,
        story(
          'Start at 2=2, then 2 − 1 = 1, then 1 + 3 = 4. The best is 4.|Start at −1=−1, then −1 + 3 = 2. Still 4.|Start at 3=3. So the answer is 4, the whole list.',
          (i) => row('2 −1 3', [[0, 1, 2], [1, 2], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'Let the computer look for trouble',
        `You can automate the comparison. Make random lists, run both versions, and stop at the first difference.

Keep the lists *short*. A mistake that shows up with five hundred items nearly always shows up with four, and with four you can see why.`,
        code(
          'for _ in range(1000):\n    a = random_list(length=4)\n    assert fast(a) == slow(a), a',
          [2],
          'Prints the list that breaks it',
        ),
      ),
      page(
        'Or try really everything',
        `Random is good. For tiny inputs, you can go further and test *every* list there is. Suppose each number is −1, 0 or 1.

If a solution is right for all of those, it’s hard to imagine what it could still get wrong.`,
        dial(
          'Length of the list',
          [1, 8, 4],
          (n) =>
            'There are **' +
            (3 ** n).toLocaleString('en-US') +
            '** lists of length {}. A laptop checks them in a moment.',
        ),
      ),
    ],
    [
      page(
        'Read the evidence',
        `Here are both versions of the same task, the fast one and the slow one that's always right. They agree on this list. That doesn't prove much. Somewhere, there's a list on which they don't.

When the two disagree, the input tells you what kind of mistake it is. The fast one begins at 0, so it never returns a negative sum. Then you fix it and keep that input as a test. A bug you've met once shouldn't get a second chance.`,
        sim(
          'code',
          {
            code: `nums = [2, -1, 3]

fast = now = 0
for x in nums:
    now = max(0, now + x)
    fast = max(fast, now)

slow = nums[0]
for i in range(len(nums)):
    total = 0
    for x in nums[i:]:
        total += x
        slow = max(slow, total)

print("fast:", fast, "slow:", slow)
print("difference:", fast - slow)`,
          },
          'Change only the list. Find one on which the two versions disagree.',
          'edited=1 ended=1 answer>=1',
        ),
      ),
    ],
    [
      'An independent check should be simple enough that you trust it more than your clever solution. Speed doesn’t matter for small inputs.',
      'Try the obvious segments first, and check whether adding a neighbor would help or hurt. Negative numbers can still connect two good parts.',
    ],
    [
      'Trying every range is slow, simple and hard to get wrong, which makes it a good judge.',
      'The best segment is the one that can’t be improved by growing or shrinking it.',
    ],
  ),
  lesson(
    [
      page(
        'One card is under the couch',
        `You have cards numbered from 0 to 5, and you’re holding only five of them. Which one is missing?

You could sort them and look for the gap. Or you add them up. All six cards together make 15. Whatever your hand is short of, that’s the card under the couch.`,
        strip('0|1|2|-|4|5', [3]),
      ),
      page(
        'Weigh it',
        `Try it with other hands. The full deck from 0 to 5 always adds up to 15.

You never compared two cards with each other. One pass, one number to remember, and that’s all.`,
        dial(
          'Sum of the cards you hold',
          [10, 15, 12],
          (n) => 'Your cards add up to {}, so card **' + (15 - n) + '** is missing.',
        ),
      ),
    ],
    [
      page(
        'Where the formula comes from',
        `You don’t have to add 1 to 100 one by one. Take the first and the last: 101. The second and the second to last: 101 again. There are fifty such pairs, so it’s 5,050.

In general, that’s n(n + 1)/2. The picture shows the pairs for 1 to 6.`,
        table('Pair,Sum/1 and 6,7/2 and 5,7/3 and 4,7'),
      ),
      page(
        'When the trick lies',
        `The trick relies on a promise: every number from 0 to n is there exactly once, except for one. What if somebody breaks it? Take the cards 0 to 3, which add up to 6.

You get an answer in each case. Only the first one means anything.`,
        choose('one is missing|one is doubled|one is foreign', [
          'If {}, as in 0, 1, 3, the sum is 4, and **2 is missing**. Correct.',
          'If {}, as in 1, 1, 3, the sum is 5, and it says **1 is missing**. It isn’t.',
          'If {}, as in 0, 1, 7, the sum is 8, and it says **−2 is missing**. Nonsense.',
        ]),
      ),
    ],
    [
      page(
        'The same idea without a big sum',
        `In some languages, a long sum can cause an [[overflow]]. [[XOR]] avoids that. A number XORed with itself disappears, in any order.

So combine all the positions with all the values. Everything that’s there cancels with its own number, and the missing one is left over.`,
        code(
          'left = len(ids)\nfor i, x in enumerate(ids):\n    left ^= i ^ x\nreturn left',
          [2],
          'Pairs cancel, one remains',
        ),
      ),
    ],
    [
      'The sum formula describes a complete set of numbers. Ask what must be true of your list so that *one number* explains the whole difference.',
      'Check each list for two things: does any number appear twice, and is any number outside the allowed range?',
    ],
    [
      'Subtraction finds the missing number only if everything else is there exactly once.',
      'A repeated or foreign number shifts the sum, and the result looks right although it isn’t.',
    ],
  ),
]
