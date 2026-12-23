import { python } from '../../run/model.ts'
import { sum } from '../../llm/model.ts'
import { row } from './boards.ts'
import {
  choose,
  code,
  compare,
  dial,
  formula,
  labels,
  lesson,
  lines,
  machine,
  note,
  page,
  ruler,
  sim,
  story,
  strip,
  tiles,
  versus,
} from '../../read/model.ts'

export const arrays = [
  lesson(
    [
      page(
        'Votes for pizza',
        `Twelve people call out what they want on their pizza. You could write down twelve words and count later. Or you keep one line per topping and add a mark for each vote.

The second way is shorter, and at the end the result is already there. In code, the sheet is a [[dictionary]]: the topping is the name, and the count is the value.`,
        note('Pizza votes', 'Cheese: 5|Mushroom: 3|Salami: 4'),
      ),
      page(
        'One vote at a time',
        `There are only two situations. Either the word is new, or it's on the sheet already. Python has a short way to handle both: \`counts.get(v, 0)\` says 0 for a word it has never seen.

Watch the dictionary while the votes come in. A new word opens a new entry, and an old one just goes up by one. Nobody had to list the toppings in advance.`,
        sim(
          'code',
          {
            code: `votes = ["cheese", "ham", "cheese", "olives"]
counts = {}
for v in votes:
    counts[v] = counts.get(v, 0) + 1
print(counts)
print("most votes:", max(counts.values()))`,
          },
          'Add votes to the list until one topping has 4 of them.',
          'edited=1 ended=1 answer=4',
        ),
      ),
    ],
    [
      page(
        'How long does the sheet get?',
        `A book has a million letters. How many lines do you need to count them? Twenty-six, plus a few for punctuation.

Now count a million visitors by name, and you might need a million lines. The memory depends on how many *different* things there are, so ask about that. *Only lowercase letters* is a very welcome sentence.`,
        versus('A million letters: 26 lines at most', 'A million visitors: Up to a million lines'),
      ),
      page(
        'It’s a tie',
        `Finding the highest [[frequency]] takes one more look at the sheet. Then comes the small print.

Ties are one of those things you can’t see in the example you were given. They show up in the tests.`,
        python(
          `on_tie = "first"  # try "all"
votes = {"cheese": 5, "salami": 5, "olives": 2}

most = max(votes.values())
winners = [name for name, n in votes.items() if n == most]
# The task has to say which of these it wants.
print(winners if on_tie == "all" else winners[0])`,
          'Return everyone who ties: set `on_tie` to `"all"`.',
          'on_tie = "first" ~> on_tie = "all"',
          "['cheese', 'salami']",
        ),
      ),
    ],
    [],
    [
      '',
      'Count each letter first and only then decide. Afterward, mark all the places where the winner stands.',
    ],
    [
      'A dictionary of counts needs one entry per different thing, not one per occurrence.',
      'Once the counting is done, one more walk finds every place where the most frequent letter stands.',
    ],
    'It shows up three times.|It shows up twice.|Just once, at the front.|It never came by, so nobody wrote it down.',
  ),
  lesson(
    [
      page(
        'The only red car',
        `You’re watching the traffic, and a red car goes by. Is it the only red car today? You can’t say. Ask again in the evening.

With letters, it’s the same. In *kayak*, the first k looks unique until the very end. A decision that depends on the future needs a second look.`,
        row('k a y a k', [2]),
      ),
      page(
        'Two walks with different jobs',
        `So you walk through the word twice, and each walk has a single job.

Trying to do both in one go makes the code longer and easier to break.`,
        compare(
          'First walk=Count every letter. Don’t decide anything yet.',
          'Second walk=Go from left to right and stop at the first count of 1. It’s the y.',
          note('kayak', 'k: 2|a: 2|y: 1'),
          row('k a y a k', [2]),
        ),
      ),
    ],
    [
      page(
        'Twice through is still linear',
        `Isn’t two passes twice as slow? Yes, and it doesn’t matter much. If the word gets ten times longer, both walks get ten times longer. The growth is the same.

People often work hard to squeeze two loops into one. It rarely makes the program faster, and it nearly always makes it harder to read.`,
        formula('n:counting|+|n:looking|=|2n:still linear'),
      ),
      page(
        'Can the dictionary do it alone?',
        `After the first walk, the sheet knows all the counts. Why walk through the word again?

If the text is long and the alphabet is small, going through the sheet is even quicker. Just know what you’re relying on.`,
        python(
          `order = "arrival"  # try "alphabet"
word = "xxbca"

counts = {}
for letter in word:
    counts[letter] = counts.get(letter, 0) + 1

# Python keeps the order of arrival. Not every language does.
keys = sorted(counts) if order == "alphabet" else list(counts)
print("first loner:", [k for k in keys if counts[k] == 1][0])`,
          'Hand out the entries by `"alphabet"` instead.',
          'order = "arrival" ~> order = "alphabet"',
          'first loner: a',
        ),
      ),
    ],
    [
      page(
        'When the letters never stop',
        `Now imagine that letters keep arriving, and after each one, you should name the first unique letter so far.

Keep the candidates in a line. When the one at the front has been seen twice, it leaves. Nobody ever returns to the line.`,
        story(
          'a=First unique letter: a.|b=Still a. The b waits behind it.|a again=The a is out. Now it’s b.|c=Still b. The c waits.',
          (i) => strip(['a', 'a|b', 'b', 'b|c'][i], [0]),
        ),
      ),
    ],
    [
      '',
      'Count all the letters first. Then walk from the left again and stop at the first one with a count of one.',
    ],
    [
      'You can only call a letter unique once you’ve seen the whole word.',
      'The first pass counts, and the second one keeps the original order.',
    ],
    'It comes back later.|The w returns near the end.|It never shows up again, and it’s the earliest.|This is the second s.|The third one already.|Another e follows.|The second w.|The second e.|Unique as well, but later.',
  ),
  lesson(
    [
      page(
        'The odometer',
        `A car counts its miles from the first day on. It doesn’t know anything about trips. But if you note the reading at every stop, you can work out any distance later.

From lunch to the beach? Look at two readings and subtract. A [[prefix sum]] is an odometer for a list.`,
        ruler('0:Home|40:Gas|100:Lunch|180:Beach', 'miles'),
      ),
      page(
        'Writing down the readings',
        `Let’s do it for a list with 3, 1 and 4. You start with 0, because before the first number, nothing has been added.

Each total needs only the one before it and one new number. You never add anything twice.`,
        story('Before=Nothing added yet: 0.|Add 3=0 + 3 = 3.|Add 1=3 + 1 = 4.|Add 4=4 + 4 = 8.', (i) =>
          strip(['0|-|-|-', '0|3|-|-', '0|3|4|-', '0|3|4|8'][i], [i]),
        ),
      ),
    ],
    [
      page(
        'One more than you’d think',
        `A fence with four panels needs five posts. Totals are like posts: they stand *between* the numbers, plus one at each end.

So a list of n numbers has n + 1 totals. The zero at the front feels unnecessary, and people like to leave it out. Then every range that starts at the beginning needs its own \`if\`.`,
        strip('0|3|4|8', [0], 'before 3|before 1|before 4|after all'),
      ),
      page(
        'Does it pay off?',
        `Building the table costs one pass. Say the list has 10,000 numbers, and an average question covers half of them.

For one question, just add. For a thousand, you’d be sorry you didn’t build the table.`,
        dial(
          'Number of questions',
          '1|10|*100|1000|10000',
          (n) =>
            'For {} question' +
            (n > 1 ? 's' : '') +
            ', adding every time takes ' +
            (5000 * n).toLocaleString('en-US') +
            ' additions. With a table, it’s **' +
            (10000 + n).toLocaleString('en-US') +
            '**.',
        ),
      ),
    ],
    [
      page(
        'What it can’t do',
        `There’s a weakness. Change the first number in the list, and every total after it is wrong.

If the data changes all the time, you need a structure that repairs itself more cheaply. Those exist, and they’re called Fenwick trees and segment trees. It’s enough to know their names and when you’d want one.`,
        strip('0|5|6|10', [1, 2, 3], 'fine|wrong|wrong|wrong'),
      ),
    ],
    [
      '',
      'A prefix stands *before* a position. Count how many values must have been added to get to 10.',
    ],
    [
      'A running total turns a list into answers you can look up.',
      'The entry at position 4 holds the sum of the first four values, because entry 0 stands for none.',
    ],
  ),
  lesson(
    [
      page(
        'From lunch to the beach',
        `The odometer said 100 at lunch and 180 at the beach. The part from home to lunch is in both numbers. Subtract, and it’s gone. What’s left is 80 miles.

That’s all there is to it. The total up to the end, minus the total before the start.`,
        formula('80|=|180:up to the beach|−|100:up to lunch'),
      ),
      page(
        'Move the end',
        `Here’s the rain of six days. We always start at day 1, so we always subtract the total before it, which is 3.

However long the range gets, it’s one subtraction.`,
        dial(
          'End of the range',
          [2, 6, 4],
          (n) =>
            'From day 1 up to day {}, not included: ' +
            sum([3, 1, 4, 1, 5, 9].slice(0, n)) +
            ' − 3 = **' +
            sum([3, 1, 4, 1, 5, 9].slice(1, n)) +
            '**.',
          (n) => row('3 1 4 1 5 9', [1, 2, 3, 4, 5].slice(0, n - 1)),
        ),
      ),
    ],
    [
      page(
        'Why the end is left out',
        `“From 2 up to, but not including, 5” sounds clumsy. Programmers do it all the time, and for good reasons.

The length is simply 5 − 2. The next piece starts at 5, with no gap and no overlap. And an empty range is easy to write: [5, 5). This is called a [[half-open range]].`,
        versus(
          '[2, 5): 5 − 2 = 3 items; The next one starts at 5',
          '[2, 4]: 4 − 2 + 1 = 3 items; The next one starts at 5',
        ),
      ),
      page(
        'What about negative numbers?',
        `Sliding windows get confused by negative numbers. Is it the same here?

Odometers only go up, but bank balances don’t. Subtracting two balances still tells you what happened in between.`,
        python(
          `changes = [5, -2, 4]  # a bank account, try -20

balance = [0]
for c in changes:
    balance.append(balance[-1] + c)
print(balance)
# Going down is fine. The difference still tells the story.
print("last two changes:", balance[3] - balance[1])`,
          'Lose even more: change the `-2` to `-20`.',
          'changes = [5, -2, 4] ~> changes = [5, -20, 4]',
          '[0, 5, -15, -11]',
        ),
      ),
    ],
    [
      page(
        'The same trick on a photo',
        `How bright is this rectangle of a photo? You can prepare totals in two dimensions, each covering everything above and to the left.

Take the big total, subtract the strip above and the strip on the left. The corner has now been removed twice, so you add it back once. Four lookups for a rectangle of any size.`,
        formula('all|−|above|−|left|+|corner:removed twice'),
      ),
    ],
    [
      '',
      'The range [2, 5) starts at index 2 and stops before index 5. Which two totals stand exactly at those borders?',
    ],
    [
      'Two totals and one subtraction give you the sum of any stretch, whatever its length.',
      'Everything before the start is contained in both totals, so it cancels.',
    ],
  ),
  lesson(
    [
      page(
        'When was it $40?',
        `Your bank account shows $100 today. Was there a period in which you gained exactly $60?

You don’t have to add up any transactions. Look for a moment in the past when the balance was $40. From then until today, you gained 60, whatever happened in between.`,
        lines('Balance:0 40 70 30 100', 'Week', 'Dollars'),
      ),
      page(
        'Working backward',
        `The current total is fixed. The gain you’re looking for tells you which old balance to search for.

So one question about stretches has become a question about a single number: *was it there before?* You know a tool for that.`,
        dial(
          'Gain you’re looking for',
          [10, 100, 60, 10],
          (n) => 'You’re at $100. A gain of ${} started when the balance was **$' + (100 - n) + '**.',
        ),
      ),
    ],
    [
      page(
        'Yes or no isn’t enough',
        `What if the balance was $40 twice, in March and in June? Then there are two periods with a gain of 60. A [[set]] would say *yes, 40 was there* and forget that it happened twice.

So use a [[dictionary]] that counts how often each balance occurred. And don’t forget the very first entry: before anything happened, the balance was 0, once.`,
        note('Balances so far', '$0: 1|$40: 2|$70: 1'),
      ),
      page(
        'Count along',
        `The list is 1, −1, 2, and we’re looking for stretches with a sum of 2.

Two stretches: the 2 on its own, and the whole list. The second one is easy to miss by eye.`,
        story(
          'Start=Total 0. We’ve seen it once.|Add 1=Total 1. We’d need −1. Never seen.|Add −1=Total 0. We’d need −2. Never seen. Now 0 has been there twice.|Add 2=Total 2. We need 0, and it was there twice. Two stretches.',
          (i) => note('Totals so far', ['0: 1', '0: 1|1: 1', '0: 2|1: 1', '0: 2|1: 1|2: 1'][i]),
        ),
      ),
    ],
    [
      page(
        'Ask, then write it down',
        `There's an order to respect, just like with pairs. First look for the earlier total, and only then record the current one. This program does it the wrong way around, and with a target of 0, it finds stretches that contain nothing at all.

For any other target, both orders give the same result. That's what makes this bug so hard to find. Try it with a target of 2 before and after your repair.`,
        sim(
          'code',
          {
            code: `nums = [1, -1, 2]
target = 0
total = 0
count = 0
seen = {0: 1}
for n in nums:
    total += n
    seen[total] = seen.get(total, 0) + 1
    count += seen.get(total - target, 0)
print("stretches:", count)`,
          },
          'Only 1, −1 adds up to 0, so the answer should be 1. Swap two lines to repair it.',
          'edited=1 ended=1 answer=1',
        ),
      ),
    ],
    [
      'You’re at a running total of S, and you want a stretch that adds up to exactly k. How high was the total just before that stretch began?',
      'Work out which earlier total you need. Then look for *all* the places where it occurred, since each one is a different start.',
    ],
    [
      'A stretch with sum k ends here if the total was exactly k lower at some earlier point.',
      'The same earlier total can occur several times, and every occurrence counts.',
    ],
  ),
  lesson(
    [
      page(
        'How the mail gets sorted',
        `A mail center doesn’t compare letters with each other. *Does this one go to the same town as that one?* It would take years. It looks at the ZIP code and drops the letter in the right box.

If you want to group things, find them a ZIP code: a label that’s the same for everything that belongs together. For [[anagrams|anagram]], sorting the letters does the job.`,
        machine('listen|silent|enlist', 'Sort letters', 'eilnst'),
      ),
      page(
        'A good label and a bad one',
        `A label must do two things. Things that belong together get the same one, and things that don’t get different ones. Take *too* and *tot*, which aren’t anagrams.

Test your label on the nastiest pair you can think of. That’s quicker than testing it on a hundred ordinary ones.`,
        choose('the sorted letters|the set of letters|the length', [
          'With {}, they become oot and ott. **Kept apart**, as they should be.',
          'With {}, both become o and t. **Mixed up.** It forgets how often.',
          'With {}, both become 3. **Mixed up**, along with every other short word.',
        ]),
      ),
    ],
    [
      page(
        'From label to groups',
        `Once you have the label, the rest is a [[dictionary]] with a list for every label. Each word goes straight into its box.

You never compare two words. With a thousand words, you compute a thousand labels and you’re done.`,
        code(
          'groups = {}\nfor word in words:\n    label = "".join(sorted(word))\n    groups.setdefault(label, [])\n    groups[label].append(word)',
          [2],
          'One label, one box',
        ),
      ),
      page(
        'When words get long',
        `Sorting is quick for short words. Is there anything better for very long ones?

For everyday words, sorting is fine and shorter to write. Mention the other one, and choose the simple one.`,
        python(
          `def tally(word):  # how often each letter appears
    return [word.count(c) for c in "abcd"]

def total(word):  # a=1, b=2, c=3, d=4, all added up
    return sum(ord(c) - 96 for c in word)

label = tally  # try total
print("ad and bc:", "same box" if label("ad") == label("bc")
      else "different boxes")`,
          'Use a cheaper label that fails: set `label` to `total`.',
          'label = tally ~> label = total',
          'same box',
        ),
      ),
    ],
    [
      page(
        'One way to write it',
        `Choosing one spelling for things that count as equal is called a [[canonical form]]. Once you know the idea, you’ll see it everywhere.

The next time you have to compare things that *look* different and *are* the same, rewrite them first.`,
        tiles(
          '2/4 and 3/6=Reduce both. They become 1/2, and now they’re obviously equal.|Ana@Mail.com=Make it lowercase, and nobody can sign up twice by accident.|05/04/2027=Is it May or April? Write 2027-05-04, and nobody has to ask.',
        ),
      ),
    ],
    [
      '',
      'A label must keep repeated letters. Go through each word and check that it has two o’s, one p and one l.',
    ],
    [
      'A label that depends only on the letters puts all anagrams in the same group.',
      'Two words are anagrams only if every letter occurs equally often in both.',
    ],
    'Sorted, it’s aet.|The same three letters: aet.|Sorted, it’s ant.|The same letters: ant.|Sorted, it’s att, with two t’s.',
  ),
  lesson(
    [
      page(
        'Everyone except you',
        `Friends collect money for a present, and you’d like to know how much the *others* gave. Take the total and subtract your share. Simple.

With multiplication, you’d divide by your own number instead. It looks like the same trick. Keep an eye on it, because it isn’t quite as harmless.`,
        formula('the others|=|total|−|your share'),
      ),
      page(
        'Look left, look right',
        `Here’s another way to see it. You’re standing in a row. The others are the people on your left plus the people on your right.

Left part times right part. Nobody has to be taken out again, because you were never in.`,
        labels(
          'row',
          'Left=Everything before you. You can collect it on the way from left to right.|You=You’re left out. That’s the point.|Right=Everything after you. Collect it on the way back.',
        ),
      ),
    ],
    [
      page(
        'Two sweeps',
        `Let’s do it for 2, 5 and 3. For the first item, there’s nothing on the left, so its left product is 1, the number that changes nothing.

Six multiplications or so, and each result excludes exactly one item. No division anywhere.`,
        story(
          'From the left=Before 2: 1. Before 5: 2. Before 3: 10.|From the right=After 2: 15. After 5: 3. After 3: 1.|Multiply=1 × 15 = 15. 2 × 3 = 6. 10 × 1 = 10.',
          (i) => strip(['1|2|10', '15|3|1', '15|6|10'][i], i === 2 ? [0, 1, 2] : []),
        ),
      ),
      page(
        'With a single extra list',
        `You don’t need two helper lists. Write the left products into the result. Then go back from the right and carry the right product in one variable.

Interviewers often ask for exactly this improvement. The idea stays the same. You’ve only noticed that the second list is used once, from back to front.`,
        code(
          'out = [1] * n\nfor i in range(1, n):\n    out[i] = out[i-1] * a[i-1]\nright = 1\nfor i in reversed(range(n)):\n    out[i] *= right\n    right *= a[i]',
          [5, 6],
          'The second sweep, with one variable',
        ),
      ),
    ],
    [
      page(
        'Counting zeros',
        `Now you can also say what zeros do, without computing anything.

That’s a nice check for your tests: one list for each of these three cases.`,
        choose('no zero|one zero|two zeros', [
          'With {}, every result is a real product, and even **dividing works**.',
          'With {}, only the zero’s own position gets a result **other than 0**.',
          'With {}, someone always has a zero among the others. **Everything is 0.**',
        ]),
      ),
    ],
    [
      'Dividing is a kind of undoing: it takes one factor back out of the product. Think of a factor that can’t be taken out again.',
      'The product of the others becomes zero as soon as one of them is zero. Where do you have to stand so that this doesn’t happen?',
    ],
    [
      'Multiplying can destroy information that no division brings back.',
      'With a single zero in the list, only its own position escapes it.',
    ],
  ),
  lesson(
    [
      page(
        'Pages on the floor',
        `A book fell apart. On the floor you see the pages 12, 4, 13, 5 and 14. How long is the longest run?

You pick up page 13 and look for 12 and for 14, in both directions. That works. But if you do this for every page, you’ll walk along the same run again and again.`,
        row('12 4 13 5 14', [0, 2, 4]),
      ),
      page(
        'The cost of starting anywhere',
        `Suppose there’s one long run, and you begin a walk at each of its pages, always going up.

The [[set]] makes each single step cheap. The trouble is the number of steps, and that depends on where you begin.`,
        dial(
          'Pages in the run',
          [5, 100, 20, 5],
          (n) =>
            'With {} pages, starting everywhere takes **' +
            (n * (n + 1)) / 2 +
            ' steps**. Starting at the right place takes **' +
            n +
            '**.',
        ),
      ),
    ],
    [
      page(
        'One line saves the day',
        `Here’s the whole thing. The third line skips every number that has a predecessor, because its run will be counted from the front.

Go through the set and not through the list. If the list contains the same start five times, you’d otherwise walk its run five times.`,
        code(
          'ids = set(nums)\nfor x in ids:\n    if x - 1 in ids: continue\n    end = x\n    while end + 1 in ids:\n        end += 1\n    best = max(best, end - x + 1)',
          [2],
          'Only starts may go on',
        ),
      ),
      page(
        'A loop inside a loop',
        `Two nested loops usually mean n² steps. Look closely before you say it. The inner one only runs for numbers that start a run, so each number is touched at most twice.

Counting *how often each item can be touched* is often easier than multiplying loops. You'll need that argument again with windows and stacks. And the program shows what a single \`if\` is worth.`,
        sim(
          'code',
          {
            code: `ids = {1, 2, 3, 4, 5, 6}
best = looks = 0
for x in ids:
    looks += 1
    if x - 1 in ids:
        continue
    end = x
    while end + 1 in ids:
        end += 1
        looks += 1
    best = max(best, end - x + 1)
print("longest run:", best)
print("looks:", looks)`,
          },
          'Delete the `if` and the `continue`. How many looks does it take now?',
          'edited=1 ended=1 answer>=21',
        ),
      ),
    ],
    [
      page(
        'Or just sort them',
        `Sorting makes the runs visible, and then one pass is enough. It’s slower for large inputs, but it needs less memory and hardly any thought.

Offer it first. *I could sort, that’s n log n. With a set, I can get it down to linear.* Two sentences, and the interviewer knows that you see the whole landscape.`,
        versus(
          'Sort: n log n steps; Little memory; Easy',
          'Set: About n steps; Memory for all; One clever line',
        ),
      ),
    ],
    [
      'Think of numbers as links in a chain. You want to walk along each chain only once, so choose carefully where a walk may begin.',
      'For each number, ask whether the one before it is in the list as well. If it isn’t, a chain begins here.',
    ],
    [
      'A chain has exactly one number without a predecessor, so starting there walks every chain once.',
      'The starts are the numbers whose predecessor is missing, wherever they stand in the list.',
    ],
  ),
]
