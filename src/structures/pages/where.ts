import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  lengths,
  lesson,
  lines,
  page,
  parts,
  race,
  stack,
  steps,
  story,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'
import { cells, chain, row, shape, slots, tree } from '../draw.ts'

export default {
  2861: lesson(
    [
      page(
        'The office under the tram depot',
        `Every city has a room like this one. People leave umbrellas, keys and teddy bears on the tram, and somebody puts them away. Odile has run the lost-and-found office for decades. Bram started on Monday and writes small programs for it.

On the first morning, a customer asks for a green hat. Bram knows that it’s here. But where? That’s the question this whole course is about: how do you put things away so that you can find them again?`,
        shape(row('umbrella key hat* teddy glove phone', '', { from: false }), 'It’s here somewhere'),
      ),
      page(
        'The same six things, three ways',
        `Put them down in the order they came in, and nothing could be quicker. Sort them by tag, and you can find any of them without looking at all. Or give each tag its own locker, calculated from its number.

The things are the same each time. Only the order and the connections between them are different. That’s what a [[data structure]] is: not the data, but the way it’s kept.`,
        flip(
          'As they came=Putting away is free. To find tag 41, you look at one after the other.',
          'In their lockers=The last digit of the tag is the number of the locker. 41 has to be in locker 1.',
          shape(row('17 52 41 88 23 70')),
          shape(slots('0=70|1=41*|2=52|3=23|7=17|8=88')),
        ),
      ),
    ],
    [
      page(
        'Every way makes one thing easy',
        `There’s no way of keeping things that’s quick at everything. If you sort, you pay whenever something new arrives. If you use lockers, you can’t say anymore which tag comes next. And if you do neither, you pay whenever somebody asks.

So a good structure isn’t the cleverest one. It’s the one that makes the *frequent* question cheap and lets the rare one be expensive.`,
        table(
          'Way|Cheap|Expensive\nA plain row|putting away|finding!!\nSorted|finding, lists|putting away!!\nLockers|finding one|a sorted list!!',
        ),
      ),
    ],
    [
      page(
        'Ask the questions first',
        `Odile never begins with shelves. A better start is to stand at the counter for an hour and write down what people want. How often does something come in? Do they know the exact tag, or only “something around the 20th of May”? Does anybody ever want the oldest thing?

Change the question, and another structure wins.`,
        choose(
          'this exact tag|all tags from 20 to 40|the oldest thing|whether we’ve seen this tag',
          [
            'If most people ask for {}, lockers are hard to beat. One calculation, one look.',
            'If most people ask for {}, keep it sorted. Everything they want lies side by side.',
            'If most people ask for {}, a simple line is enough. It’s always the one at the front.',
            'If most people ask {}, you don’t even need the things. A set of tags will do.',
          ],
          (i) =>
            shape(
              [
                slots('1=41*|2=52|3=23|7=17|8=88'),
                row('17 23* 31* 38* 52 70'),
                row('17* 52 41 88 23'),
                row('17= 23= 41= 52= 88=', '', { from: false }),
              ][i],
            ),
        ),
      ),
      page(
        'What you’ll build here',
        `You’ll build every one of these yourself, in small programs that draw their own memory. When a program moves something, you’ll see it move.

By the end, you’ll know what’s behind the lists and dictionaries you use every day, and which structures wait behind databases, text editors and maps. Most of all, you’ll look at a problem and see the shelf it needs.`,
        tiles(
          ':list: Rows and chains=Arrays, linked lists, stacks, queues.|:hash: Lockers=Hash tables, sets, caches.|:split: Trees=Search trees, heaps, tries, trees of sums.|:network: Nets and sketches=Graphs, groups, filters, and trees on disk.',
        ),
      ),
    ],
  ),
  2862: lesson(
    [
      page(
        'One street, millions of houses',
        `A computer’s memory is a single long street. Every house is a box for one [[byte]], a small number from 0 to 255, and every house has a number of its own, its [[address]]. There are no rooms, no shelves and no names. Just boxes, one after the other.

All the structures in this course are drawn on this one street. Some of them use neighbors. Others write down addresses.`,
        shape(
          cells('72 97 116 0 41 0 0 0', '1000 1001 1002 1003 1004 1005 1006 1007'),
          'Eight boxes, and their house numbers above them',
        ),
      ),
      page(
        'A box only holds a small number',
        `A letter fits into one box. A whole number such as 41 usually gets four boxes, so that it can also be 2 billion. An address needs eight on today’s computers.

The boxes don’t know what’s in them. The program decides whether those four bytes are a number, four letters or part of a picture.`,
        parts(
          'row',
          'Letter=One byte. In `UTF-8`, letters such as é need two, and an emoji needs four.|Number=Four bytes, for values up to about 2.1 billion in both directions.|Address=Eight bytes. It says where something else is.|Yes or no=One bit would do, but the smallest box you can address is a whole byte.',
        ),
      ),
    ],
    [
      page(
        'Two ways to say “next”',
        `Here are three hats. In the upper picture, they stand side by side, and the next one is simply at the next address. In the lower one, they’re somewhere on the street, and each holds a slip of paper with the address of the next.

Side by side or by address. Everything in this course is built from these two ideas and mixtures of them.`,
        shape([
          row('hat hat hat', '', { name: 'side by side' }),
          chain('red > green > blue', 'red:start', '', { name: 'by address' }),
        ]),
      ),
    ],
    [
      page(
        'Gaps between the houses',
        `A number of four bytes may only begin at an address that 4 divides. Processors like it that way, because then it never lies across two deliveries. If a letter comes before it, three boxes stay empty. This is called [[padding]].

Three bytes don’t matter. Three bytes in each of a million records do.`,
        compare(
          ':x: Letter, number, letter, number=16 bytes, and six of them are empty.',
          ':check: Letter, letter, number, number=12 bytes for the same record.',
          shape(cells('A ×! ×! ×!/4= 4= 4= 4=/A ×! ×! ×!/4= 4= 4= 4=')),
          shape(cells('A A ×! ×!/4= 4= 4= 4=/4= 4= 4= 4=')),
        ),
      ),
      page(
        'What an address costs',
        `A chain of numbers writes an eight-byte address next to every number of four bytes. With the gaps, that’s 16 bytes for 4 bytes of content. And each piece usually gets a few more bytes from the program that hands out memory.

It’s often worth it. But whoever follows an address should know the price.`,
        dial(
          'Numbers',
          '1000|*1000000|100000000',
          (n) => `{} numbers need **${size(n * 4)}** side by side, and **${size(n * 16)}** as a chain.`,
          (n) => columns(`Side by side:${(n * 4) / 1000}|As a chain:${(n * 16) / 1000}`, 'KB'),
        ),
      ),
    ],
  ),
  2863: lesson(
    [
      page(
        'The counter and the back room',
        `Customers only see the counter. They hand in a tag and get an umbrella. What happens behind the curtain is none of their business, and that’s good for both sides.

A [[data structure]] has such a curtain too. In front is what it promises: *put this away, give me that, is this here?* Behind it is how it does it. The front is called an [[abstract data type]], or simply the interface.`,
        stack('The counter: put, get, has|A curtain|The back room: lockers, trees', 0),
      ),
      page(
        'One promise, many ways to keep it',
        `“Put and get by name” is the promise of a [[map]]. Python calls it a dictionary. You can keep this promise with a plain row, with lockers or with a tree. All of them give the same answers.

They only differ in how long you wait, and in what else they can do.`,
        choose(
          'a plain row|lockers|a sorted tree',
          [
            'A map made from {} needs no extra room. With five names, it’s often the quickest of all.',
            'A map made from {} answers in one step, no matter how many names there are. It’s what Python’s `dict` does.',
            'A map made from {} takes a few steps more, but it can also list all names in order.',
          ],
          (i) =>
            shape(
              [
                row('hat:3 key:7 bag:1', '', { from: false }),
                slots('0=key:7|1=|2=hat:3|3=bag:1'),
                tree('(hat:3 bag:1 key:7)'),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the curtain is worth it',
        `One winter, the plain row in the back room gets too slow. Bram replaces it with lockers overnight. In the morning, no customer notices anything, except that the line is shorter.

That only works because nobody in front ever relied on the row. If another program had reached through the curtain and taken “the third from the left”, it would now hold the wrong umbrella.`,
        versus(
          'In front of the curtain: put(tag, thing); get(tag); has(tag); how many?',
          'Behind it: a row, or lockers; how full it may get; where the empty places are; tricks nobody has to know',
        ),
      ),
    ],
    [
      page(
        'A promise also has a price tag',
        `An honest interface says more than what it does. It also says what it costs. “Get the thing in place 5” exists for a row and for a chain, and both give the right answer. But one of them walks.

If the price isn’t on the label, somebody will call it in a loop a million times. It happens to good people.`,
        race(
          'Row, place 5:1|Chain, place 5:5|Chain, place 500:500',
          'steps',
          'Same question, same answer. Only the way there is longer.',
        ),
      ),
      page(
        'The names you’ll meet',
        `Different languages use different words for the same promise. It helps to know them, because the word alone doesn’t tell you what’s behind the curtain. A \`List\` in Java may be a row or a chain. A \`list\` in Python is always a row.`,
        cheat(
          'Front of the curtain',
          'Map: put and get by name. `dict`, `HashMap`, `unordered_map`|Set: only names. `set`, `HashSet`|List: places with numbers. `list`, `ArrayList`, `vector`|Stack: last in, first out|Queue: first in, first out|Priority queue: the most urgent first',
        ),
      ),
    ],
  ),
  2864: lesson(
    [
      page(
        'The problem with a stopwatch',
        `Bram times the search for a tag: 3 milliseconds. Then again: 5. On Odile’s old computer, it takes 40. Which number belongs to the idea, and which one to the computer?

A clock measures everything at once: the machine, the music playing in the background, and how warm it is. If you want to compare two *ideas*, you need something that’s the same everywhere.`,
        lengths(
          'New laptop:3|New laptop, again:5|Old computer:40',
          'ms',
          'The same program, three times',
        ),
      ),
      page(
        'Count what you do most',
        `So you count steps. Pick the one thing that happens most often, such as looking at a tag or moving a thing, and count how often you do it. The count doesn’t depend on the computer. It only depends on how many things there are, and on where the one you want happens to be.

In this course, a shelf counts for you: every look and every move.`,
        shape(row('17* 52* 41* 88 23 70', '2:found'), 'Three looks for tag 41'),
      ),
    ],
    [
      page(
        'Lucky, unlucky, usual',
        `How many looks does it take to find a tag in a row of 1,000? It depends. If it’s the first one, one look. If it’s the last one, or if it isn’t there at all, a thousand. On average, if it’s there, about 500.

When people name one number, they usually mean the [[worst case]]. It’s a promise you can keep on a bad day.`,
        walk(
          'Best case=The tag is right at the front. One look. Nobody plans with that.|Average=It’s anywhere. Half of the row, so about (n + 1) / 2 looks.|Worst case=It’s at the end or not there. All n looks, and there’s no way around it.',
          (i) =>
            shape(
              row(
                ['41* 17 52 88 23 70', '17* 52* 41* 88 23 70', '17* 52* 88* 23* 70* 41*'][i],
                ['0:found', '2:found', '5:found'][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'From a count to a formula',
        `Count for 10 things, then for 20, then for 40. If the number doubles every time, the cost grows with the number of things, which is written as *O(n)*. If it stays the same, it’s *O(1)*. If it grows by one each time, it’s *O(log n)*.

You don’t need the exact formula for that. Three counts and a look at the pattern usually do.`,
        table(
          'Things|Row|Sorted shelf|Lockers\n10|10 looks|4 looks|1 look\n20|20 looks|5 looks|1 look\n40|40 looks|6 looks|1 look',
        ),
      ),
      page(
        'What the count leaves out',
        `A count is honest, but it isn’t everything. It treats a look at the next box and a look at the other end of memory as the same, and the second one can take a hundred times longer. It also says nothing about the space you use.

So first count, to throw out the bad ideas. Then measure what’s left, on your own data.`,
        dial(
          'Things',
          '10|100|*1000|100000',
          (n) =>
            `With {} things, a full search takes ${n.toLocaleString('en-US')} looks. Side by side in memory, that’s about **${span(n * 0.5)}**. Scattered all over it, about **${span(n * 90)}**.`,
          (n) => columns(`Neighbors:${0.5 * n}|Scattered:${90 * n}`, 'ns'),
        ),
      ),
    ],
  ),
  2865: lesson(
    [
      page(
        'What happens when the office grows?',
        `A new tram line opens, and the office gets twice as many umbrellas. Does everything take twice as long now? For some jobs, yes. For others, nothing changes at all. And a few jobs suddenly take four times as long.

That’s the question behind *Big O*. Not “how long does it take?” but “what happens when there’s twice as much?”`,
        columns('Lockers:1|Sorted shelf:1.1|A row:2|Everyone with everyone:4', '×'),
      ),
      page(
        'Five curves for everything',
        `You’ll meet the same five curves over and over. One doesn’t grow at all. One grows by a single step whenever the amount doubles. One grows along with it, and one only slightly faster.

The last one compares everybody with everybody. It looks harmless in a test with fifty things. It’s the most common reason why a program is fine on Monday and dead by Friday.`,
        lines(
          'n × n:1 4 9 16 25 36|n log n:0 2 5 8 12 15.5|n:1 2 3 4 5 6|log n:0 1 1.6 2 2.3 2.6',
          'Things',
          'Steps',
        ),
      ),
    ],
    [
      page(
        'How often can you halve it?',
        `*Log n* sounds like school, but it’s a simple question: how often can you cut this pile in half until one thing is left? Eight things: three times. A thousand: ten times. A million: twenty.

Each time the pile doubles, you need just one cut more. That’s why everything that halves is so calm when it gets big.`,
        dial(
          'Things in the pile',
          '8|64|*1024|1000000|1000000000',
          (n) =>
            `A pile of {} can be cut in half **${Math.ceil(Math.log2(n))} times** before a single thing is left.`,
          (n) =>
            shape(
              row(
                [n, n / 2, n / 4, n / 8, n / 16]
                  .map((v) => Math.round(v))
                  .filter((v) => v >= 1)
                  .map((v) =>
                    v >= 1e6 ? Math.round(v / 1e6) + 'M' : v >= 10000 ? Math.round(v / 1000) + 'K' : v,
                  )
                  .join(' ') + (n > 16 ? ' … 1*' : '*'),
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Why small factors disappear',
        `Big O throws away everything that doesn’t matter in the long run. Three walks through the row are still *O(n)*, and so is one walk plus seventeen extra steps. With a million things, nobody will notice the seventeen.

It’s rough on purpose. It tells you which curve you’re on. Which of two programs on the *same* curve is quicker, only a measurement can tell.`,
        formula('3 × n:three walks|+|17:a few extras|→|O(n):what’s left'),
      ),
      page(
        'Read it from the code',
        `You can often see the curve in a program. A loop over everything is n. A loop inside a loop is n × n. Halving inside a loop is n log n.

The dangerous one is the loop you don’t see. \`if tag in tags\` looks like one step. If \`tags\` is a list, it’s a walk through the whole row.`,
        walk(
          'One loop=Every tag once. That’s n steps.|A loop inside a loop=For each tag, all the others. That’s n × n.|A hidden loop=`in` walks through the list each time. Also n × n, though you only see one loop.|With a set=`in` calculates the place. The loop that’s left is the only one: n.',
          (i) =>
            code(
              [
                'for tag in tags:\n    print(tag)',
                'for a in tags:\n    for b in tags:\n        compare(a, b)',
                'for tag in new:\n    if tag in tags:\n        print(tag)',
                'known = set(tags)\nfor tag in new:\n    if tag in known:\n        print(tag)',
              ][i],
              [[1], [2], [2], [3]][i],
            ),
        ),
      ),
    ],
  ),
  2866: lesson(
    [
      page(
        'The trip costs more than the thing',
        `Imagine the umbrellas are in a warehouse across town. You drive there for one umbrella. Of course you’d bring a whole box of them, because the trip is the expensive part.

A processor thinks the same way. It works within a billionth of a second, but it waits about a hundred times as long for memory. So whenever it needs one byte, it brings 64, a [[cache line]].`,
        lengths('A step of work:0.5|From the nearest cache:1|From memory:90', 'ns'),
      ),
      page(
        'Good neighbors come along for free',
        `64 bytes are eight numbers of eight bytes each. Ask for the first, and the other seven are already there. In a row, seven of eight looks are therefore nearly free. In a chain, every piece may lie somewhere else, and each look can be a trip of its own.

The processor even guesses: after a few neighbors, it fetches the next box before you ask.`,
        shape([
          row('1= 2= 3= 4= 5= 6= 7= 8= 9 10', '0:asked_for', { name: 'one trip brings eight' }),
          row('1= _ _ 2! _ _ 3! _ 4! _', '', { name: 'scattered: a trip for each', from: false }),
        ]),
      ),
    ],
    [
      page(
        'Nearby in time, nearby in space',
        `Two habits make memory quick. You use something again soon after you’ve used it. Or you use what’s next to it. Programs that do neither spend most of their time waiting.

This is called [[locality]]. You can’t see it in the count of steps, and that’s exactly why it surprises people.`,
        compare(
          ':loop: Again soon=The counter of a loop, the top of a pile, the customer in front of you.',
          ':copy: Right next to it=The next tag in a row, the next letter in a text.',
          shape(row('0 0 41* 0 0', '2:again')),
          shape(row('40* 41* 42* 43 44', '1:then', { from: 40 })),
        ),
      ),
    ],
    [
      page(
        'The small cache next to the big memory',
        `There isn’t just one cache. There are usually three, each larger and slower than the one before. What you’ve used recently is in the small, quick one. If it isn’t there, the processor looks in the next.

As long as your data fits into one of them, everything flies. The moment it doesn’t, the same program gets slower, without a single extra step.`,
        parts(
          'nest',
          'L1=About 32 to 48 KB, and about a nanosecond away. Each core has its own.|L2=About 1 to 2 MB. A few nanoseconds.|L3=Tens of megabytes, usually shared by all the cores. About 10 to 20 nanoseconds.|Memory=Gigabytes. Around 80 to 100 nanoseconds.',
        ),
      ),
      page(
        'So which is quicker?',
        `Two programs add up the same million numbers, and both take a million steps. One reads them side by side, the other jumps around. On paper, they’re equal. In reality, the second one often takes ten times as long or more.

Keep this in mind for the next units. When two structures take the same number of steps, the one that keeps its things together usually wins.`,
        dial(
          'Numbers on one cache line',
          '1|2|4|*8|16',
          (n) =>
            `With {} on each line, a look takes about **${((90 + (n - 1)) / n).toFixed(0)} ns** on average.`,
          (n) => columns(`Each look:${Math.round((90 + (n - 1)) / n)}|A trip:90`, 'ns'),
        ),
      ),
    ],
  ),
  2867: lesson(
    [
      page(
        'One sentence on the wall',
        `Next to the sorted shelf hangs a yellowed card in Odile’s handwriting: *“The tags on this shelf go up from left to right.”* That’s all.

Everyone who uses the shelf relies on it. If it’s true, you can find a tag in a few looks. If a single umbrella is in the wrong place, the card is a lie, and people will swear that things are gone that are right in front of them.`,
        shape(row('12 17 23 31 41 52'), 'The tags go up from left to right'),
      ),
      page(
        'True before, true after',
        `A sentence like that is an [[invariant]]. It’s true before every change and after every change. In between, while your hands are full, it may be broken for a moment.

Programs that keep a structure are mostly about this. Each change breaks the promise a little, and then repairs it.`,
        story(
          'Before=The tags go up. The promise holds.|In between=31 is being put in. For a moment, 41 is there twice.|After=The gap is filled, and the tags go up again.',
          (i) =>
            shape(row(['12 23 41 52 _', '12 23 41! 41! 52', '12 23 31+ 41 52'][i], '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'One wrong thing makes others disappear',
        `On a sorted shelf, somebody puts tag 60 between 17 and 23. Now look for 23. You open the middle, see 60, and go left, because 23 is smaller. But it’s on the right. It hasn’t moved. Only the promise is broken.

That’s what makes these mistakes so nasty. They show up somewhere else, and often much later.`,
        flip(
          'The promise holds=Looking for 23: first 31, go left, then 17, go right. Found.',
          'One tag is wrong=Looking for 23: first 60, go left, and there’s nothing there.',
          shape(row('12 17* 23= 31* 41 52', '3:first 1:second')),
          shape(row('12* 17* 60! 23 41 52', '2:first')),
        ),
      ),
    ],
    [
      page(
        'Write it down and check it',
        `An invariant is the best comment you can write, because it can be checked. One small function looks at the whole shelf and complains if the card on the wall isn’t true anymore.

Call it after every change while you’re testing. It finds the mistake at the moment it happens, not a week later at the counter.`,
        steps('Change something|Check the promise|Complain at once|Or carry on'),
      ),
      page(
        'The promises in this course',
        `Each structure you’ll meet is held together by one or two such sentences. Learn the sentence, and you can nearly always work out the program yourself.

That’s also the best advice for an interview: say the invariant out loud before you write the first line.`,
        parts(
          'stack',
          'Sorted array=Each one is at least as large as the one before it.|Linked list=Following the strings from the start, you reach every piece exactly once.|Hash table=Everything is in the locker its formula says, or can be reached from there.|Search tree=Smaller ones are on the left of every fork, larger ones on the right.|Heap=Nobody waits behind someone who’s less urgent.',
        ),
      ),
    ],
  ),
  2868: lesson(
    [
      page(
        'The first real morning',
        `It’s seven o’clock, and there’s a line outside. Three hundred umbrellas have come in from last night’s storm. The drawer with broken things gets two hundred more. And the auction house wants lists: all tags from 300 to 320, then the next twenty, and so on.

Three drawers and three kinds of questions. Bram gets to choose how each one is kept.`,
        table(
          'Drawer|Comes in|Asked for\nUmbrellas|300|10 single tags\nBroken things|200|never\nAuction list|hardly ever|50 lists of 20',
        ),
      ),
      page(
        'How to think about it',
        `Start with the questions and how often they come. Then multiply: how many steps does one question take, and how often does it happen? The sum tells you which way is cheapest for *this* drawer.

Most of the time, one line of this calculation is a hundred times larger than all the others. That’s the line to work on.`,
        formula('how often|×|steps for one|=|the price of a day'),
      ),
    ],
    [
      page(
        'When two ways are close',
        `Sometimes the numbers come out nearly the same. Then take the simpler one. It’s done sooner, it has fewer mistakes in it, and everybody understands it.

And with few things, simple usually wins anyway. For a drawer with ten tags, a walk from left to right beats every clever formula.`,
        dial(
          'Things in the drawer',
          '5|20|*100|1000|10000',
          (n) =>
            n <= 20
              ? 'With {} things, just walk along the row. Anything else is more work than it saves.'
              : `With {} things, a walk takes about **${n / 2} looks**, and a sorted shelf **${Math.ceil(Math.log2(n))}**.`,
          (n) => columns(`Walk along:${Math.round(n / 2)}|Halve:${Math.ceil(Math.log2(n))}`, 'looks'),
        ),
      ),
    ],
    [
      page(
        'One thing, two shelves',
        `What if a drawer gets two kinds of questions, and both are frequent? Then keep two structures for the same things, such as lockers for single tags and a sorted list for the auction.

It costs space, and each change has to be made twice. Databases do exactly this, and call the second one an index.`,
        labels(
          'stack',
          'Lockers=Find one tag at once.|A sorted list=Read off all tags from 300 to 320.|The price=Every change twice, and never forget one of them.',
        ),
      ),
      page(
        'Your checklist for the counter',
        `Before you choose, ask these five questions. They work for a drawer full of umbrellas, and for a program with ten million users as well.

In the next unit, you’ll take the simplest shelf of all and look at it more closely than most people ever do.`,
        parts(
          'stack',
          'What comes in, and how often?=If things only come in, keep it simple.|What do people ask?=One exact thing, a range, the oldest, the most urgent?|How many will there be?=Ten, ten thousand, or more than fits into memory?|Does the order matter?=If not, you can save a lot of moving around.|What must never happen?=A long wait now and then, a lost thing, or a wrong answer?',
        ),
      ),
    ],
  ),
}
function size(bytes: number) {
  return bytes >= 1e9
    ? (bytes / 1e9).toFixed(1) + ' GB'
    : bytes >= 1e6
      ? Math.round(bytes / 1e6) + ' MB'
      : Math.round(bytes / 1e3) + ' KB'
}
function span(ns: number) {
  return ns >= 1e6
    ? +(ns / 1e6).toFixed(1) + ' ms'
    : ns >= 1e3
      ? +(ns / 1e3).toFixed(1) + ' µs'
      : Math.round(ns) + ' ns'
}
