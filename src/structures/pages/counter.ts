import {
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
  loop,
  page,
  parts,
  race,
  stack,
  steps,
  story,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { cells, chain, row, shape, slots, web } from '../draw.ts'

export default {
  2885: lesson(
    [
      page(
        'The pile on Odile’s desk',
        `New forms land on top of the pile, and whoever works takes the top one. So the last form in is the first one out. The one at the bottom has been there since spring.

This is a [[stack]], and it has exactly two moves: *push* puts something on top, *pop* takes the top one away. Nobody reaches into the middle. That sounds like a limit. It’s the whole point.`,
        stack('the newest form|yesterday’s form|last week’s form|something from spring', 0),
      ),
      page(
        'A shelf with one open end',
        `You don’t need a new structure for this. Take an array and only ever touch its end. Push is “add at the end”, pop is “take the last one”. Nobody has to move, so both are *O(1)*.

The top is at the right here, not at the top. Don’t let that confuse you. What counts is that there’s only one end where anything happens.`,
        shape(row('form form form form* _ _', '3:top')),
      ),
    ],
    [
      page(
        'Brackets have to match',
        `Is \`( [ ] { } )\` written correctly? Read it from left to right. An opening bracket goes onto the pile. A closing one has to match the top of the pile, and then both are gone.

It works because the bracket that was opened *last* has to be closed *first*. Every editor does this while you type, and so does every browser with its tags.`,
        walk(
          'Read (=It opens something, so it goes onto the pile.|Read [=Another one on top.|Read ]=It matches the top. Both are gone.|Read )=Matches again. The pile is empty, and that’s the good ending.',
          (i) =>
            shape(
              row(['(*', '( [*', '(*', '_'][i], '', { from: false }),
              ['( [ ] )', '( [ ] )', '( [ ] )', 'All closed'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The pile inside every program',
        `When one function calls another, the computer has to remember where to go on afterward. It writes the place on a slip and puts it onto a pile, the [[call stack]]. When the function is done, it takes the top slip and continues there.

If a function calls itself forever, the pile gets higher and higher until there’s no room left. That’s the famous *stack overflow*.`,
        flip(
          'Three calls deep=`main` called `open`, and `open` called `read`. The top one is running.',
          'One is done=`read` is finished. Its slip is gone, and `open` goes on where it stopped.',
          shape(row('main open read*', '2:running', { from: false })),
          shape(row('main open*', '1:running', { from: false })),
        ),
      ),
      page(
        'Where piles turn up',
        `Whenever you go *into* something and have to come back *out* in reverse order, there’s a pile. The back button in your browser. A walk through a maze where you turn around at dead ends. A calculator that has to do the multiplication before the addition.

Once you’ve seen the shape, you’ll find it everywhere.`,
        tiles(
          ':undo: Undo=The last change goes first.|:search: Maze=Back to the last fork you passed.|:letters: Brackets=The last one opened is closed first.|:folder: Folders=In, in, in, and out again the same way.',
        ),
      ),
    ],
  ),
  2886: lesson(
    [
      page(
        'The most loved button in the world',
        `Undo is a pile of everything you’ve done. Each action goes on top. Press the button, and the top one is taken back.

But what goes onto the pile? You could put a copy of the whole document on it each time. Or only the *action* and how to reverse it: “deleted ‘hat’ at place 4”. The second one is much smaller, so most programs do that.`,
        table(
          'On the pile|To undo it\ntyped “hat” at 4|delete 3 letters at 4\ndeleted line 9|put it back in line 9\nmade it bold|make it normal',
        ),
      ),
    ],
    [
      page(
        'The second pile',
        `If you undo something, it isn’t gone. It moves to a second pile. Redo takes it from there and puts it back on the first one.

So the two piles are like a book that lies open. Undo turns a page to the left, and redo turns it back. What you see is always the page in between.`,
        dial(
          'Times undone',
          [0, 4, 1],
          (n) =>
            `After {} time${n === 1 ? '' : 's'} undo, **${4 - n}** action${4 - n === 1 ? '' : 's'} count${4 - n === 1 ? 's' : ''}, and **${n}** can be brought back.`,
          (n) => {
            const all = ['hat', 'key', 'ring', 'lamp']
            return shape([
              row(all.slice(0, 4 - n).join(' ') || '_', '', { name: 'done', from: false }),
              row(
                all
                  .slice(4 - n)
                  .reverse()
                  .join(' ') || '_',
                '',
                { name: 'undone', from: false },
              ),
            ])
          },
        ),
      ),
      page(
        'When the future disappears',
        `You undo three steps and then type something new. Now what should redo do? The three old steps belong to a world that doesn’t exist anymore. Putting them on top of the new text could make a mess.

So nearly every program throws the second pile away at that moment. It’s the right thing to do, and it has made people cry.`,
        story(
          'Three steps=Hat, key and ring are done.|Undo twice=Key and ring wait on the second pile.|Something new=A lamp. The second pile is thrown away.',
          (i) =>
            shape([
              row(['hat key ring', 'hat', 'hat lamp+'][i], '', { name: 'done', from: false }),
              row(['_', 'ring key', 'ring~ key~'][i], '', { name: 'undone', from: false }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Or keep every branch',
        `Some editors don’t throw anything away. In Vim and Emacs, a new action after an undo starts a *branch*. The old future stays where it was, and you can still get there.

Now it isn’t two piles anymore but a tree, and you need a map to find your way. Git works like this too. Most people are happier with two piles.`,
        shape(
          web('hat:0:1 key:1:0- ring:2:0- lamp:1:2* drum:2:2*', 'hat>key hat>lamp key>ring lamp>drum'),
          'Above the old future, below the new one',
        ),
      ),
      page(
        'The pile can’t grow forever',
        `Someone draws all day long, and each stroke is an action. After ten thousand of them, the pile is large. So you put a limit on it: with the 101st action, the oldest falls out at the *bottom*.

But a pile has only one open end! Here you need something that’s open on both sides. It’s waiting for you at the end of this unit.`,
        choose(
          'keep everything|keep the last 100|save a picture now and then',
          [
            'If you {}, undo always works, and the memory of a long day grows and grows.',
            'If you {}, the memory stays the same. Step 101 can’t be taken back, and hardly anybody notices.',
            'If you {}, you can jump far back at once, and only replay the last few steps from there.',
          ],
          (i) =>
            columns(
              [
                `In the morning:5|At noon:60|In the evening:140`,
                'In the morning:5|At noon:20|In the evening:20',
                'In the morning:5|At noon:12|In the evening:19',
              ][i],
              '',
              'Memory',
            ),
        ),
      ),
    ],
  ),
  2887: lesson(
    [
      page(
        'A line is a promise',
        `At the counter, whoever came first is served first. Everyone understands this, and everyone gets angry if it’s broken. New people join at the end, and the next one is taken from the front.

That’s a [[queue]]. It also has just two moves, but at *different* ends. That small difference causes surprisingly much work.`,
        shape(row('Ada* Ben Cleo Dan', '0:next 4:new_ones', { from: false })),
      ),
      page(
        'Everybody take one step forward',
        `Take an array and serve from the front. Ada leaves, and place 0 is empty. Now everybody else would have to move up by one. In a real line, that’s what people do, and it costs nothing, because they have legs.

In memory, somebody has to carry them. A line with 10,000 people means 9,999 moves for every single customer.`,
        flip(
          'Before=Ada is next, and three people are waiting behind.',
          'After=Ada has left. Three people were carried, and it’ll be the same for Ben.',
          shape(row('Ada* Ben Cleo Dan', '0:next', { from: false })),
          shape(row('Ben+ Cleo+ Dan+ _', '0:next', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Let the front move instead',
        `Why not leave everybody where they are and remember where the front is? Ada leaves, and the mark moves from place 0 to place 1. One number has changed, and nobody was carried anywhere.

There’s only one catch. Behind the mark, more and more empty places pile up, and the line slowly crawls to the right.`,
        dial(
          'Served',
          [0, 5, 2],
          (n) =>
            `After {} ${n === 1 ? 'customer' : 'customers'}, the front is at place **${n}**, and **${n}** ${n === 1 ? 'place is' : 'places are'} wasted.`,
          (n) =>
            shape(
              row(
                ['Ada', 'Ben', 'Cleo', 'Dan', 'Eve', 'Finn']
                  .map((p, i) => (i < n ? '_' : i === n ? p + '*' : p))
                  .join(' '),
                `${n}:front`,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Or use a string',
        `A chain can do it as well. Keep two addresses: the first piece and the last one. Whoever arrives is tied to the last piece. Whoever is served is taken from the front. Each takes one or two knots, and nobody moves.

It works, but each person needs their own piece of memory. In the next lesson, you’ll see how a shelf does it without that.`,
        shape(chain('Ada > Ben > Cleo', 'Ada:first Cleo:last')),
      ),
      page(
        'A line evens out the bumps',
        `Lines aren’t only about fairness. They also stand *between* two parts that work at different speeds. Your keyboard writes letters into a line, and the program reads them when it has time. A printer, a web server, a video player: there’s a line in front of each.

Without it, the faster side would have to wait for the slower one every time.`,
        tiles(
          ':letters: Keyboard=You type while the program is still busy.|:play: Video=A few seconds in advance, in case the network hiccups.|:server: Server=Visitors wait a moment instead of being lost.|:mail: Messages=One side sends, the other reads later.',
        ),
      ),
    ],
  ),
  2888: lesson(
    [
      page(
        'The snake bites its tail',
        `The line crawls to the right and leaves empty places behind. When it reaches the wall, there’s plenty of room, just on the wrong side. So go on at place 0. The place after the last one is the first one.

Think of a round table. You can walk around it all day, and nobody ever has to move. It’s called a [[ring buffer]].`,
        shape(
          web(
            '0:0:-1= 1:0.7:-0.7= 2:1:0- 3:0.7:0.7- 4:0:1- 5:-0.7:0.7* 6:-1:0= 7:-0.7:-0.7=',
            '0>1 1>2 2>3 3>4 4>5 5>6 6>7 7>0',
            '5:first 2:next_free',
          ),
          'Five people sit at places 5, 6, 7, 0 and 1',
        ),
      ),
    ],
    [
      page(
        'The remainder does the turning',
        `How do you get from place 7 back to place 0 without an extra case? With the remainder. \`(7 + 1) % 8\` is 0. \`(3 + 1) % 8\` is 4. The same line of code for every place, and the wall is gone.

If the size is a power of two, there’s an even quicker way. \`& 7\` gives the same result as \`% 8\`, and processors love it.`,
        dial(
          'Place',
          [0, 7, 7],
          (n) => `After place {} comes (${n} + 1) % 8 = **${(n + 1) % 8}**.`,
          (n) =>
            shape(
              row(
                Array.from({ length: 8 }, (_, i) =>
                  i === n ? 'here*' : i === (n + 1) % 8 ? 'next=' : '_',
                ).join(' '),
              ),
            ),
        ),
      ),
      page(
        'In memory, it looks torn apart',
        `On the shelf itself, the line can look strange. It begins near the end, stops at the wall, and continues at the front. To you it’s in two pieces. To the two marks, it’s one line.

Keep this in mind when you print such a shelf while searching for a mistake. 9, 10, 6, 7, 8 isn’t chaos. It’s a perfectly good line that starts at the 6.`,
        flip(
          'On the shelf=Five places, and the line starts at place 2.',
          'As a line=The same five, read from the mark on and around the corner.',
          shape(row('9 10 6* 7 8', '2:first')),
          shape(row('6* 7 8 9 10', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Nobody is asked for memory',
        `A ring has a fixed size. You ask for memory once, and never again. No moving, no surprises, each step takes the same time. That’s why it’s used wherever a hiccup would be audible or dangerous: in sound cards, in network cards, in cars.

Of course, it can be full. And *that* turns out to be a question of its own.`,
        labels(
          'stack',
          'Always the same time=No move, no search, no request for memory.|Always the same size=You know on day one how much it needs.|Close together=The next one is next door.|It can be full=Then somebody has to wait, or something is lost.',
        ),
      ),
      page(
        'When old things may go',
        `Sometimes you don’t care about everything, only about the *latest*. The last 1,000 lines of a log. The last ten seconds of a camera in a car. Then a full ring is no problem at all: the newest simply replaces the oldest.

A flight recorder works like this. It never stops recording, and it never runs out of tape.`,
        lengths(
          'Everything since the start:86400|The last ten minutes:600',
          'pictures',
          'One picture a second, after a day',
        ),
      ),
    ],
  ),
  2889: lesson(
    [
      page(
        'The same picture twice',
        `The ring has a mark for the first and a mark for the place where the next one goes. Serve everybody, and both marks are on the same place. Fine. That means *empty*.

Now let people arrive until every place is taken. The second mark goes once around the ring and ends up… on the same place as the first. That means *full*. Two opposite situations, and the numbers are identical.`,
        compare(
          'Empty=first is 2, and end is 2.',
          'Full=first is 2, and end is 2.',
          shape(row('_ _ _ _', '2:first,_end')),
          shape(row('a= b= c= d=', '2:first,_end')),
        ),
      ),
    ],
    [
      page(
        'First way out: count',
        `Keep a third number, how many there are. It goes up when somebody arrives and down when somebody leaves. If it’s 0, it’s empty. If it’s the size of the ring, it’s full.

Easy to read, hard to get wrong. Its only weakness: *both* sides change this number. If two threads use the ring at the same time, one on each end, that’s where they collide.`,
        formula('end:where the next one goes|=|(first + count):the line|%|size:around the corner'),
      ),
      page(
        'Second way out: leave one free',
        `Declare the ring full while one place is still empty. Then the two marks can only be the same when it’s truly empty. You lose a place, and you’re rid of the problem.

With eight places, that hurts a little. With a thousand, nobody cares.`,
        dial(
          'Places',
          '2|4|*8|64|1024',
          (n) =>
            `With {} places, **${n - 1}** can be used. That’s ${((100 * (n - 1)) / n).toFixed(n > 64 ? 1 : 0)}%.`,
          (n) => columns(`In use:${(100 * (n - 1)) / n}|Wasted:${100 / n}`, '%'),
        ),
      ),
    ],
    [
      page(
        'Third way out: never turn back',
        `Let both numbers simply count up. 13 people have come, 9 have left. So four are inside. If there are four places, it’s full. No doubt, no extra number, no wasted place.

Only when you look for the *place* do you take the remainder. And each side only ever changes its own number, which is why quick queues between two threads are built this way.`,
        table('Came|Left|Inside\n9|9|0: empty\n11|9|2\n13|9|4: full!!'),
      ),
      page(
        'Small question, old mistake',
        `This isn’t a riddle for clever people. Audio drivers have crackled because of it, and network cards have lost packets. Somebody compared two marks, thought “empty”, and threw away a full ring.

When two different situations look the same to your program, no amount of clever code will help. You have to remember one thing more.`,
        choose(
          'count|one free place|two growing numbers',
          [
            'With a {}, you remember how many there are. Both sides have to change it.',
            'With {}, you remember nothing, but “full” comes one earlier.',
            'With {}, you remember how many have ever come and gone. Each side has its own.',
          ],
          (i) =>
            shape(
              row(
                ['a= b= c= d=', 'a= b= c= _', 'i= j= k= l='][i],
                ['2:count_4', '3:stays_empty', '1:9_and_13'][i],
              ),
            ),
        ),
      ),
    ],
  ),
  2890: lesson(
    [
      page(
        'Turn the pile over',
        `You have two piles and need a line. Is that possible? A pile always gives you the *last* one. But take a pile of plates, and put them onto another pile one by one. Now the plate that used to be at the bottom is on top.

Turned over once, a pile becomes a line. That’s the whole trick.`,
        shape([
          row('1 2 3 4*', '3:top', { name: 'arrived in this order', from: false }),
          row('4 3 2 1=', '3:top', { name: 'turned over', from: false }),
        ]),
      ),
      page(
        'One for arriving, one for serving',
        `Everybody who arrives goes onto pile A. Everybody who’s served comes from pile B. If B is empty, turn A over onto it.

And *only* if B is empty. If you turn it over too early, the newcomers land on top of the people who’ve been waiting the longest. And then they’ll be served first.`,
        code(
          'def arrive(person):\n    a.append(person)\n\ndef serve():\n    if not b:            # only then\n        while a:\n            b.append(a.pop())\n    return b.pop()',
          [4],
        ),
      ),
    ],
    [
      page(
        'Who pays for the turning?',
        `Every now and then, one customer waits while the whole pile is turned over. Is that slow? Count what happens to *one* person. Put on A, taken from A, put on B, taken from B. Four moves, and never more, no matter how long the line is.

So on average, each step is cheap. You know this kind of counting from the shelf that doubles.`,
        walk(
          'Arrive=One step: onto pile A.|Turn over=Two steps: off A, onto B. This happens once in each person’s life.|Served=One step: off B.|All together=Four steps. Whether ten people are waiting or ten million.',
          (i) =>
            shape([
              row(['7+ _', '7~ _', '_ _', '_ _'][i], '', { name: 'A', from: false }),
              row(['_ _', '7+ _', '7~ _', '_ _'][i], '', { name: 'B', from: false }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Why would anybody do this?',
        `It looks like a puzzle from an interview, and it often is one. But it’s also real. Some programming languages have only piles that can’t be changed, and there, a line is built in exactly this way.

Databases do something similar. New things are collected quickly and unsorted, and now and then they’re turned into a shape that’s good for reading.`,
        loop('Collect quickly|Turn it over in one go|Read comfortably|Empty, so start again'),
      ),
      page(
        'The one who waits',
        `There’s still that one customer. If a million people are on pile A, the next one waits for a million moves. On average, it’s cheap. For this person, it isn’t.

If that’s a problem, turn over a few plates with *each* step, long before B is empty. It’s more complicated, and the longest wait becomes short. You’ll see the same trick with the lockers in unit 6.`,
        race('Usual customer:1|The unlucky one:1000', 'steps', 'With 1,000 people on pile A'),
      ),
    ],
  ),
  2891: lesson(
    [
      page(
        'Open on the left and on the right',
        `A pile has one open end. A line has one for coming and one for going. What if both ends could do both? Then you have a [[deque]], pronounced “deck”.

It can be a pile, it can be a line, and it can do what neither can: put somebody back at the *front*. Or let the oldest step fall out of a long undo history.`,
        shape(row('1* 2 3 4 5*', '0:in_and_out 4:in_and_out', { from: false })),
      ),
      page(
        'Why not just a ring?',
        `A ring can already do it. The first mark can go left just as well as right. Java’s \`ArrayDeque\` is a ring that doubles when it’s full.

But doubling means moving, and moving means new addresses. Python and C++ go another way. They put small blocks next to each other on a string, and add a block on either side when they need one. Nobody ever moves.`,
        shape(slots('block_1=_ _ 1* 2|block_2=3 4 5 6|block_3=7 8* _ _', true)),
      ),
    ],
    [
      page(
        'How it’s built',
        `In Python, each block has 64 places. Both ends are found at once, and a new block is only needed every 64th time. It’s the small shelf on a string from unit 3.

And the middle? There, you have to walk from block to block. \`line[50000]\` in a deque with 100,000 things takes hundreds of steps. So use it for its ends, and a list for the rest.`,
        race(
          'Left end:1|Right end:1|Middle of 100,000:780',
          'blocks',
          'How many blocks Python has to pass to get there',
        ),
      ),
    ],
    [
      page(
        'The longest wait in the last three minutes',
        `Here’s something only a deque can do well. A screen at the counter should always show the longest waiting time of the *last three* minutes. New numbers come in on the right, and old ones leave on the left.

The trick: when a 9 comes in, throw out all smaller ones on its left. They’re older *and* smaller. They’ll never be the largest again.`,
        story(
          'Now 4 7 5=The 7 is the largest. The 4 is already out.|A 6 arrives=It pushes the 5 out. The 7 is still larger.|The 7 is too old=It leaves on the left. Now the 6 is the largest.',
          (i) =>
            shape(
              row(['4~ 7* 5', '7* 5~ 6+', '7~ 6*'][i], ['1:largest', '0:largest', '1:largest'][i], {
                from: false,
              }),
            ),
        ),
      ),
      page(
        'Four shapes from one',
        `Stack, queue, deque and ring: they’re all the same row of things, with different rules about the ends. That’s worth remembering. A structure isn’t only what it stores, but also what it *forbids*.

If your program only ever calls push and pop, say so, and use a stack. The next person who reads it will know what can’t happen.`,
        parts(
          'row',
          'Stack=One end, for coming and going. Last in, first out.|Queue=In on one side, out on the other. First in, first out.|Deque=Both ends, both directions.|Ring=Not a rule, but a way to build any of them without moving.',
        ),
      ),
    ],
  ),
  2892: lesson(
    [
      page(
        'The line is out of the door',
        `Saturday, noon. Five people can be served each minute, and seven arrive. So every minute, the line gets two people longer. After an hour, a hundred people are waiting, and the last one will be there for twenty minutes.

No structure in the world makes this line shorter. If more comes in than goes out, it grows. All you can choose is *who* waits, and for how long.`,
        lines('In line:0 20 40 60 80 100 120', 'Minutes', 'People'),
      ),
      page(
        'How long will I wait?',
        `There’s a simple rule, and it’s true for every line on earth. Divide the number of people in front of you by how many are served per minute. Fifty people, five a minute: ten minutes.

It works the other way around, too. If nobody should wait more than ten minutes, the line must never be longer than fifty. This is a form of [[Little’s law|littles law]].`,
        formula('50:in front of you|÷|5:per minute|=|10:minutes'),
      ),
    ],
    [
      page(
        'Serving people who’ve already left',
        `Now the strange part. After ten minutes, people give up and run for their tram. But their number is still in the line. So Bram calls out a number, waits, nobody comes. Next number. Nobody comes.

The counter works as hard as before and helps nobody. Overloaded computers do exactly this: they answer questions whose askers hung up long ago.`,
        talk(
          'Bram: Number 41, please!|Nobody: …|Bram: Number 42?|Nobody: …|Number 203: Excuse me, I’m actually here.',
        ),
      ),
    ],
    [
      page(
        'Say no at the door',
        `The fairest rule sounds unkind: only fifty may stand in line. Number 51 is told right away, “Please come back later.” That’s annoying, but it costs one second and not twenty minutes. And everybody who gets in is helped.

So never build a line without an end. “As long as you like” is a decision too, and usually the worst one.`,
        dial(
          'Places in the line',
          '10|25|*50|100|500',
          (n) =>
            `With {} places and five served per minute, nobody waits longer than **${n / 5} minutes**.${n > 50 ? ' By then, most of them have given up.' : ''}`,
          (n) => columns(`Longest wait:${n / 5}|Patience:10`, 'min'),
        ),
      ),
      page(
        'Or the newest first',
        `When everything is on fire, some systems switch from a line to a pile. Whoever came *last* is served first. That’s terribly unfair, and it works: the newest are still there, and the oldest have given up anyway.

Facebook has described doing this on its servers. In quiet times, it’s a normal line. Only when it gets too long does it turn around.`,
        choose(
          'everybody gets in line|fifty may wait|the newest first',
          [
            'If {}, the wait grows until nobody is served in time.',
            'If {}, some are turned away at once, and all others are served in time.',
            'If {}, the counter stays useful, but some people wait for nothing.',
          ],
          (i) =>
            columns(
              [
                'Served in time:184|Too late:116',
                'Served in time:300|Turned away:75',
                'Served in time:300|Never served:120',
              ][i],
              '',
              'In the first hour, with seven arriving each minute',
            ),
        ),
      ),
    ],
  ),
}
