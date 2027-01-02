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
  lesson,
  nest,
  note,
  page,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, curve, rods, row, shape, slots, tree } from '../../structures/draw.ts'

const say = (n: number) => n.toLocaleString('en-US')
const fib = (n: number) => {
  let [a, b] = [1, 1]
  for (let i = 2; i < n; i++) [a, b] = [b, a + b]
  return b
}

export default {
  3015: lesson(
    [
      page(
        'Two mirrors, face to face',
        `Put two mirrors face to face, and stand in between. In the mirror, there’s a mirror, and in that one, there’s another. Each is a bit smaller than the one before.

A function can do that as well. It solves a problem by calling *itself* with a smaller one. This is [[recursion]]. It sounds like cheating, as if somebody explained a word with the same word. It works because “smaller” can’t go on forever.`,
        nest('in the mirror:|a smaller mirror:|a smaller one:|still smaller:|too small to see:stop', 4),
      ),
      page(
        'How many are in front of me?',
        `You’re in a long line and can’t see the front. But you can talk to the person in front of you, and so can they.`,
        walk(
          'You ask=“How many are in front of you?” Then you wait.|They ask the same=Each one asks the next one, and everybody waits.|The first one knows=“In front of me? Nobody.” That’s **0**, without asking anyone.|The answers come back=Everybody adds one: 1, 2, 3. Your answer is **4**, and nobody ever saw the whole line.',
          (i) =>
            shape(
              row(
                [
                  'first second third fourth you*',
                  'first second* third* fourth* you*',
                  'first/0= second* third* fourth* you*',
                  'first/0= second/1= third/2= fourth/3= you/4=',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Two things, and no more',
        `Every recursion has the same two parts. The [[base case]] is a problem so small that you know the answer at once. The step makes the problem smaller, hands it on, and does something with the answer.

Leave out the first part, and it never ends. Leave out the “smaller”, and it never ends either.`,
        code(
          `def ahead(person):
    if person == 1:
        return 0  # the base case
    return ahead(person - 1) + 1`,
          [1, 3],
          'First the smallest case, and then the step that leads to it',
        ),
      ),
    ],
    [
      page(
        'How deep does it get?',
        `That depends on how quickly the problem shrinks. One less each time is slow. Half each time is very, very quick.`,
        dial(
          'Size',
          '8|*64|1000|1000000',
          (n) =>
            `With a problem of size {}, “one less” takes ${say(n)} calls. “Half of it” takes only **${Math.floor(Math.log2(n)) + 1}**.`,
          (n) => columns(`One less:${n}|Half of it:${Math.floor(Math.log2(n)) + 1}`, '', ''),
        ),
      ),
      page(
        'Before you run it',
        `Recursion has a reputation for being hard. Most of the trouble comes from four small things, and you can check them without running anything.`,
        cheat(
          'Four questions',
          'What’s the smallest case?: No cards, one card, an empty text. Write it first|Is it smaller?: Really smaller, in every single call|Can it miss the stop?: With steps of two, 7 never reaches 0. “0 or less” is safer|What comes back?: If you forget the return, you get nothing',
        ),
      ),
    ],
  ),
  3016: lesson(
    [
      page(
        'Everybody waits on a pile',
        `When a function calls another one, it has to remember where it was. So the computer writes a note, “tell(4), waiting in line 3”, and puts it on a pile. The new call gets a note on top of that.

Only the top note is at work. When it’s done, it gets thrown away, and the one below goes on. This pile is the [[call stack]].`,
        shape(
          slots('top=tell(1),_at_work*|=tell(2),_waiting-|=tell(3),_waiting-|bottom=tell(4),_waiting-'),
          'Four calls are open, and three of them are waiting',
        ),
      ),
      page(
        'On the way in, on the way out',
        `The same two lines in a different order. One of them counts down, and the other one counts up. Nothing else has changed.`,
        flip(
          'Work, then call=First print, then call. You see something at once, while the pile is still growing: 3, 2, 1.',
          'Call, then work=First call, then print. Nothing happens until the smallest one is done. Then the pile shrinks, and you read: 1, 2, 3.',
          code('print(n)\ntell(n - 1)', [0], 'Prints 3 2 1'),
          code('tell(n - 1)\nprint(n)', [1], 'Prints 1 2 3'),
        ),
      ),
    ],
    [
      page(
        'Four people, all named n',
        `How can n be 4 and 3 at the same time? Because there isn’t just one n. Every note on the pile has its *own*. When tell(3) changes its n, nobody else notices.

It’s like four actors who all play “the butler” on different evenings. Same name, same lines, but each one holds their own tray.`,
        shape(
          row('n_=_4/tell(4) n_=_3/tell(3) n_=_2/tell(2) n_=_1/tell(1)*', '', {
            from: false,
          }),
          'One name, four separate values',
        ),
      ),
    ],
    [
      page(
        'How high may the pile get?',
        `Every note needs a bit of memory, and the place for the pile isn’t large. A language stops you before it’s full.`,
        dial(
          'Calls on top of each other',
          '20|500|*1000|50000|1000000',
          (n) =>
            `With {} calls on top of each other, ${
              n <= 500
                ? 'nobody has a problem.'
                : n === 1000
                  ? 'Python says stop. That’s its normal limit: `RecursionError`.'
                  : n === 50000
                    ? 'Python has given up long ago. A C program with 8 MB for its pile may still be fine.'
                    : 'it’s too much for nearly every language. Use a loop.'
            }`,
        ),
      ),
      page(
        'The pile falls over',
        `If it gets too high, it’s called a [[stack overflow]]. A large website for programmers has taken its name from it. There are really only three reasons.`,
        tiles(
          ':stop: No way to stop=The base case is missing, or the numbers jump past it. That’s by far the most common one.|:mountain: Too deep=Everything’s correct, but there are a million items and one call for each of them.|:loop: A circle=A folder has a link to itself. You go in, and in there, you go in again.',
        ),
      ),
    ],
  ),
  3017: lesson(
    [
      page(
        'Don’t follow it down',
        `Timo wants to understand the function that adds up cards. So Timo follows the first call, and then the one in there, and then the next. In the fifth mirror, everything gets blurry.

The trick is *not* to do that. Look at one single mirror, and trust the one behind it.`,
        talk(
          'Timo: And what does the next one do?|Vesna: The same, with one card less.|Timo: But how do I know that it’s right?|Vesna: Say it is. Is yours right, then?|Timo: Yes. I only add my card.|Vesna: Then you’re done.',
        ),
      ),
      page(
        'One step, seen from up close',
        `The helper gives you the sum of all cards but the last one. Whatever it did for that isn’t your business.`,
        dial(
          'Cards',
          [1, 5, 4, 1],
          (n) => {
            const all = [4, 7, 2, 5, 9].slice(0, n),
              sum = all.reduce((a, b) => a + b, 0)
            return `With {} ${n === 1 ? 'card' : 'cards'}, the helper says ${sum - all[n - 1]}. You add the ${all[n - 1]}, and get **${sum}**. ${n === 1 ? 'The helper had no cards at all, so it said 0.' : ''}`
          },
          (n) =>
            shape(
              cards(
                [4, 7, 2, 5, 9]
                  .slice(0, n)
                  .map((c, i) => c + (i === n - 1 ? '*' : '-'))
                  .join(' '),
                `${n - 1}:yours`,
                {
                  from: false,
                },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Two sentences are a proof',
        `First: *with 0 cards, the answer is right*. Second: *if it’s right for some number of cards, it’s right for one more*.

From 0 follows 1, from 1 follows 2, and so on, as far as you like. It’s a row of dominoes. You check that the first one falls, and that each one hits the next. Nobody has to watch all of them. This is called [[induction]], and it’s the same idea as the sentence that stays true in a loop.`,
        shape(
          cells('right= right= right= right= right= right= …', '0 1 2 3 4 5 6'),
          'The first one is checked. Each one brings down the next',
        ),
      ),
    ],
    [
      page(
        'Find the smaller one',
        `Half of the work is to see *which* smaller problem is hiding in there. Here are four, all in the same way.`,
        choose('The largest card|A word backward|How many files|The same from both sides', [
          '{}: ask for the largest of the others, and compare it with yours.',
          '{}: turn around everything but the first letter, and put the first letter at the end.',
          '{}: for each folder in there, ask the same question. Add the files that lie around next to them.',
          '{}, like “level”: compare the first and the last letter. If they’re equal, ask about the part in between.',
        ]),
      ),
      page(
        'Read it like a promise',
        `Say what the function promises, in one sentence, before you write it. “\`weigh(box)\` is the weight of everything in the box.” Then use this promise *in* the function as if somebody else had already kept it.

If you can’t say the sentence, the recursion isn’t the problem. You don’t know yet what you want.`,
        compare(
          ':check: A promise=“weigh(box) is the weight of everything in the box, bags included.”',
          ':x: A description=“weigh goes through the box, and then it calls itself, and then it adds something…”',
        ),
      ),
    ],
  ),
  3018: lesson(
    [
      page(
        'A tower and three rods',
        `A mathematician, Édouard Lucas, sold this puzzle in 1883. The tower has to move from the left rod to the right one. Only one disc at a time, and a large one may never lie on a smaller one.

With it came a story: somewhere, monks are moving 64 golden discs, and when they’re done, the world ends. The story is invented. The puzzle is one of the best recursions there are.`,
        shape(rods('left:5 4 3 2 1|middle:|right:', 5), 'Five discs. Which one would you move first?'),
      ),
      page(
        'Think about the largest disc',
        `Don’t ask where the smallest one goes. Ask what has to happen before the *largest* one can move at all.`,
        walk(
          'The start=The largest disc can’t move. Three others are on top of it.|Everything else aside=The three small ones have to be in the middle. All of them, or the right rod isn’t empty. How? That’s the same puzzle with three discs.|The large one moves=One move, and it never has to move again.|Everything else on top=The three from the middle go to the right. Again the same puzzle, with three discs.',
          (i) =>
            shape(
              rods(
                [
                  'left:4! 3 2 1|middle:|right:',
                  'left:4|middle:3* 2* 1*|right:',
                  'left:|middle:3 2 1|right:4=',
                  'left:|middle:|right:4= 3* 2* 1*',
                ][i],
                4,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody can do it faster',
        `The largest disc has to move at least once. Before that, the others have to be somewhere else, and after that, they have to come back. There’s no way around it.

So n discs take twice the moves for n − 1 discs, and one more. Starting at 1, that’s 1, 3, 7, 15, 31. It’s always one less than a power of two.`,
        formula('15:tower aside|+|1:large disc|+|15:tower on top|=|31:moves'),
      ),
    ],
    [
      page(
        'How long for 64?',
        `One move per second, day and night, and never a mistake. Every disc more doubles the time, and adds one more second.`,
        dial('Discs', '3|*10|20|30|64', (n) => {
          const time = {
            3: '7 seconds',
            10: '17 minutes',
            20: '12 days',
            30: '34 years',
            64: '585 billion years',
          }[n]
          return `With {} discs, it takes ${n < 40 ? say(2 ** n - 1) : '18 quintillion'} moves, or about **${time}**. ${n === 64 ? 'The universe is about 14 billion years old. So no need to worry about the end of the world.' : ''}`
        }),
      ),
      page(
        'A hidden ruler',
        `Write down which disc moves, one after the other. With four discs, it’s 1 2 1 3 1 2 1 4 1 2 1 3 1 2 1. The small one takes every second turn, the next one every fourth.

You’ve seen this before: it’s what the lines on a ruler look like, and it’s how the digits flip when you count in binary. Nobody has planned it. It follows from the recursion.`,
        shape(
          bars('1:1 2:2* 3:1 4:3* 5:1 6:2* 7:1 8:4* 9:1 10:2* 11:1 12:3* 13:1 14:2* 15:1', undefined, 4),
          'Which disc moves, for all 15 moves with four discs',
        ),
      ),
    ],
  ),
  3019: lesson(
    [
      page(
        'Rabbits, in the year 1202',
        `A pair of rabbits needs a month to grow up, and then it has a new pair every month. How many pairs are there after a year? Leonardo of Pisa, known as Fibonacci, put this into a book in 1202.

Every month, all pairs from last month are still there. And all those from *two* months ago have had a new pair. So you add up the last two numbers.`,
        shape(
          bars('1:1 2:1 3:2 4:3 5:5 6:8 7:13 8:21*', undefined, 21),
          'Pairs of rabbits in months 1 to 8. 13 + 8 = 21',
        ),
      ),
      page(
        'One mirror or two?',
        `The code says just that: ask about last month, ask about the month before, and add. But that’s *two* calls.`,
        flip(
          'One call=Each call makes one more. That’s a chain, and for month 6, it has six links.',
          'Two calls=Each call makes two, and each of those makes two. That’s a tree, and it’s already 15 calls for month 6.',
          shape(tree('(6 (5 (4 (3 (2 1)))))', '', { calls: true })),
          shape(tree('(6 (5 (4 (3 2 1) 2) (3 2 1)) (4 (3 2 1) 2))', '', { calls: true })),
        ),
      ),
    ],
    [
      page(
        'It grows like the rabbits themselves',
        `Every month more means about 1.6 times as many calls. That’s less than doubling, but it’s the same kind of curve. For a while, nothing happens. Then it’s suddenly too much.

It doesn’t help to buy a faster computer. A machine that’s twice as fast gets you one or two months further.`,
        shape(
          curve(
            { 'two calls': (n) => 0.894 * 1.618 ** n - 1, 'one call': (n) => n },
            [1, 16],
            'months',
            'calls',
          ),
        ),
      ),
    ],
    [
      page(
        'Wait for month 50',
        `Say a computer manages ten million of these calls per second. You’d like to know the number of rabbits in a certain month.`,
        dial('Month', '10|30|*40|50|100', (n) => {
          const time = {
            10: 'no time at all',
            30: 'a sixth of a second',
            40: '20 seconds',
            50: '42 minutes',
            100: 'two million years',
          }[n]
          return `For month {}, there are ${n < 60 ? say(2 * fib(n) - 1) : '700 quintillion'} calls. That takes **${time}**. ${
            n < 40 ? '' : 'With pen and paper, it would be ' + (n - 2) + ' additions.'
          }`
        }),
      ),
      page(
        'Two calls aren’t always bad',
        `It depends on *how much* smaller the problem gets. With “a little less” twice, both calls have nearly all the work again. With “half” twice, the two share the work between them.

The second tree is the secret behind the next two units. It has two calls everywhere, and it’s still small.`,
        compare(
          ':mountain: One less, twice=Each floor has up to twice as many calls, and there are n floors.',
          ':scissors: Half, twice=There are only log n floors, and then nothing’s left to split.',
          shape(tree('(5 (4 (3 2 1) 2) (3 2 1))', '', { calls: true })),
          shape(tree('(8 (4 (2 1 1) (2 1 1)) (4 (2 1 1) (2 1 1)))', '', { calls: true })),
        ),
      ),
    ],
  ),
  3020: lesson(
    [
      page(
        'Timo’s notebook',
        `“How many rabbits in month 5?” Timo works it out. A minute later, somebody asks again, and Timo works it out again. After the third time, Timo buys a notebook.

Before doing anything, look whether the answer is in there. After working something out, write it down. That’s all. It’s called [[memoization]], without an r, and it turns thousands of years into a blink.`,
        shape(
          cells('1 1 2 3 5* ?', '1 2 3 4 5 6', 'pairs'),
          'The notebook: months above, rabbits below. Month 5 has just been added',
        ),
      ),
      page(
        'Cut off branch after branch',
        `The tree for month 6, and what’s left of it when answers get written down. Red is work that somebody has done before.`,
        walk(
          'Without a notebook=15 calls. Everything in red has been worked out before, and it gets worked out again.|The first branch=Down to the bottom once: 6, 5, 4, 3, 2, 1. On the way back, the answers go into the notebook.|Everything else is there already=The other 2, the 3 and the 4 only need a look. Nine calls in total, and no branch ever grows again.',
          (i) =>
            shape(
              tree(
                [
                  '(6 (5 (4 (3 2 1) 2) (3! 2! 1!)) (4! (3! 2! 1!) 2!))',
                  '(6* (5* (4* (3* 2* 1*) _) _) _)',
                  '(6 (5 (4 (3 2 1) 2=) 3=) 4=)',
                ][i],
                '',
                { calls: true },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Three things have to be true',
        `A notebook helps a lot, but not everywhere. Before you go and buy one, go through these three questions first.`,
        labels(
          'stack',
          ':equal: Same question, same answer=The answer may only depend on what you ask.|:loop: It comes up again=If each question is asked once, the notebook is only extra work.|:folder: It fits=100 different questions are fine. A billion need a lot of paper.',
        ),
      ),
    ],
    [
      page(
        'Is it worth a note?',
        `Four functions, all of them slow. For which of them would you write down the answers, and for how long?`,
        choose('the rabbits in a month|a random card|the price of a share|the longest word in a book', [
          'For {}: yes. Month 40 had the same answer yesterday, and it’ll have the same one tomorrow.',
          'For {}: no. Then it would be the same card every time.',
          'For {}: only for a short while. The answer changes, so the note needs a date on it.',
          'For {}: yes, as long as nobody changes the book.',
        ]),
      ),
      page(
        'In Python, it’s one line',
        `You don’t even have to build the notebook. The line with the @ puts one in front of the function. The function itself stays as it was.

In the last unit of this course, you’ll take this idea further. There, you’ll fill the notebook from the front, without any recursion. It solves an astonishing number of problems.`,
        code(
          `from functools import cache

@cache
def rabbits(m):
    if m <= 2:
        return 1
    return rabbits(m - 1) + rabbits(m - 2)`,
          [2],
          'Month 100, and the answer is there at once',
        ),
      ),
    ],
  ),
  3021: lesson(
    [
      page(
        'First this one, then the rest',
        `“Show me every order of these three cards.” Where do you start, so that you don’t forget any?

Put one card first, and then ask the *same* question about the rest. Do that for each card. With A first, the rest is K Q or Q K. Each such order is called a [[permutation]], and the recursion walks through them like a tree.`,
        shape(
          tree('(▪ (A (K Q=) (Q K=)) (K (A Q=) (Q A=)) (Q (A K=) (K A=)))', '', { calls: true }),
          'Every way from the top to the bottom is one order. There are six',
        ),
      ),
      page(
        'It explodes',
        `For the first place, you can choose among n cards. For the next one, there’s one less. Multiply them all, and you have n factorial, written n!`,
        dial('Cards', '3|*5|8|10|13', (n) => {
          let f = 1
          for (let i = 2; i <= n; i++) f *= i
          return `{} cards have **${say(f)}** orders. ${
            {
              3: 'You can write them down in a minute.',
              5: 'Still fine.',
              8: 'No trouble for a computer.',
              10: 'That takes a moment.',
              13: 'At a million per second, that’s nearly two hours.',
            }[n]
          }`
        }),
      ),
    ],
    [
      page(
        'In or out?',
        `Another question: which *hands* could you pick from three cards, if the order doesn’t matter? For each card, there are two choices. It’s in, or it’s out.

Two choices, three times: 2 · 2 · 2 = 8 hands. One of them is empty, and one has them all. Each is a [[subset]]. With 20 cards, that’s a million, and every card more doubles it.`,
        shape(
          cells(
            '· · · · ■* ■* ■* ■*/· · ■* ■* · · ■* ■*/· ■* · ■* · ■* · ■*',
            '1 2 3 4 5 6 7 8',
            'A K Q',
          ),
          'The eight hands. If you read a dot as 0 and a square as 1, it’s counting in binary',
        ),
      ),
    ],
    [
      page(
        'Order or choice?',
        `The two sound similar, and people mix them up all the time. Ask yourself whether swapping two items changes anything.`,
        choose(
          'The running order of five acts|Which three acts get a poster|A lock with four digits|The guests on the list',
          [
            '{}: an order. Fire before doves isn’t the same evening as doves before fire. 5! = 120.',
            '{}: a choice. Nobody cares which poster gets printed first.',
            '{}: neither. Digits can come up twice, so it’s ten choices, four times. That’s 10,000.',
            '{}: a choice. Each person is either on it or not. With 20 people, there are 1,048,576 lists.',
          ],
        ),
      ),
      page(
        'Nobody has ever held this deck',
        `Shuffle 52 cards well, and look at them. Most likely, no person in history has ever held them in this order, and nobody ever will again.

It’s good to have a feeling for these numbers. “Try everything” is a fine plan for eight things. For twenty, you need something better, and a large part of this course is about that.`,
        note(
          'How many orders?',
          '3 cards: 6|10 cards: 3.6 million|20 cards: 2.4 quintillion|52 cards: an 8 with 67 zeros',
        ),
      ),
    ],
  ),
  3022: lesson(
    [
      page(
        'Who keeps the pile?',
        `There’s nothing in a recursion that a loop can’t do. The computer puts notes on a pile while you call yourself. You can just as well keep the pile on your own.

Write a note with the first thing to do. As long as there are notes, take one, do it, and write new notes for whatever comes up. The mirror is gone, and the work is the same.`,
        compare(
          ':loop: The computer’s pile=Comes for free and reads well. It has a limit that you can’t see.',
          ':list: Your own pile=A few lines more. It can grow as long as there’s memory, and you can look into it.',
        ),
      ),
      page(
        'Notes instead of calls',
        `A trunk with a rope and a bag in it. In the bag, there’s a dove. Each note says “still to open”.`,
        walk(
          'One note=“trunk”. Take it.|Open the trunk=There’s a rope and a bag in it. Two new notes, the bag first, so that the rope is on top.|Take the rope=Nothing in there. No new note.|Take the bag=There’s a dove in it. One new note, and then the pile is empty. Done.',
          (i) =>
            shape([
              row(['trunk*', 'bag rope*', 'bag*', 'dove*'][i], '', { from: false, name: 'Notes' }),
              row(['_', 'trunk=', 'trunk= rope=', 'trunk= rope= bag='][i], '', {
                from: false,
                name: 'Opened',
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Sometimes, you need no pile at all',
        `Look at the countdown. After the call, there’s nothing left to do. So nobody has to be remembered, and nothing has to wait. Then it’s just a loop in disguise.

That’s called a [[tail call]]. Some languages notice and turn it into a loop by themselves. Python doesn’t, so write the loop.`,
        code(
          `def countdown(n):
    if n == 0: return
    print(n)
    countdown(n - 1)  # last

while n > 0:  # the same thing
    print(n)
    n -= 1`,
          [3, 5],
          'The call at the very end becomes the next round',
        ),
      ),
    ],
    [
      page(
        'With or without a mirror?',
        `Both always work. The question is which one is easier to read, and how deep it goes. Pick a job.`,
        choose(
          'adding up a list|a folder with folders in it|the tower with three rods|a chain of a million links',
          [
            'For {}, take a loop. There’s only one direction, and nothing to come back to.',
            'For {}, take recursion. The thing itself looks like a mirror in a mirror, and it’s rarely more than 20 deep.',
            'For {}, take recursion. Three lines, and they say what happens. The loop for it is a riddle.',
            'For {}, take a loop. One call for each link would be far too many.',
          ],
        ),
      ),
      page(
        'What a call costs',
        `One last idea before you go on. In each of these, you’ve only ever looked at a single step. The rest came from trust, and from a problem that gets smaller.`,
        table(
          'What you saw|What it costs\none call, one less|n calls\none call, half|log n calls\ntwo calls, one less|about 1.6ⁿ to 2ⁿ calls\ntwo calls, half|2n calls\ntwo calls and a notebook|2n calls\nall orders|n! of them\nall choices|2ⁿ of them',
        ),
      ),
    ],
  ),
}
