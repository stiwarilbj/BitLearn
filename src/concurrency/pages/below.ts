import {
  arcs,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lanes,
  lengths,
  lesson,
  loop,
  page,
  parts,
  stage,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
  wire,
  type Told,
} from '../../read/model.ts'

export default {
  1847: lesson(
    [
      page(
        'Written isn’t the same as visible',
        `Under the stage, there’s a big board with everything on it. Every processor core can read it, but the way there is long. If a core walked there for every little change, it would spend most of the day on the stairs.

So each of them has a small notepad. Whatever it changes, it writes down there first and goes on right away. The note is carried to the board a little later. This notepad is called a [[store buffer]], and nearly every processor has one, in your phone as well as in your laptop.`,
        wire(
          'Ivo:0:0|Ivo’s pad:1:0|Mara:0:2|Mara’s pad:1:2|Board:2:1',
          '0>1 now|1>4 later|2>3 now|3>4 later',
          [1, 3],
        ),
      ),
      page(
        'What it saves',
        `In a small model, one step is one line of code, and the way to the board takes 100 steps. How long do a hundred lines take?`,
        dial(
          'Lines that write something',
          '1|5|*10|20',
          (n) =>
            `If {} of the 100 lines write something, it takes **${(100 + n * 100).toLocaleString('en-US')} steps** without a notepad, and 100 with one. ${n === 1 ? 'Even a single walk doubles the time.' : n === 20 ? 'That’s 21 times as long.' : 'Nobody would buy a computer like that.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Steps for 100 lines',
            bars: [
              ['Without', String(100 + n * 100)],
              ['With a notepad', '100'],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'The textbook says something else',
        `So far, we’ve always thought of it like this: all lines of all threads end up in one long row, and whatever is written can be read right after it. Leslie Lamport gave this idea a name in 1979: [[sequential consistency]]. It’s what everybody has in mind when they read a program.

Real computers don’t promise it. On them, Ivo can write something, look around, and be quicker than the note. Both signs were written before both looks, and still, nobody saw one.`,
        versus(
          'In a textbook: one row for everybody; what’s written is there; you can count the orders',
          'On a computer: everyone has a notepad; your own notes come first; others see them later',
        ),
      ),
      page(
        'The life of a note',
        `Who can see it, and when? Follow one single note from Ivo’s pen to Mara’s eyes. The program only says \`x = 1\`.`,
        walk(
          'Ivo writes=The note lies on Ivo’s pad. On the board, it still says 0.|Ivo reads=Ivo looks at the own pad first and sees the 1. For Ivo, everything’s as it should be.|Mara reads=Mara can’t look at Ivo’s pad. Mara goes to the board and sees 0.|The note arrives=Maybe ten steps later, maybe a hundred. From now on, there’s a 1 on the board.|Mara reads again=Now Mara sees it too. Nobody has made a mistake. It just takes a moment.',
          (i) =>
            wire(
              `Ivo:0:0|Pad ${i < 3 ? 'x = 1' : 'empty'}:1:0|Board ${i < 3 ? 'x = 0' : 'x = 1'}:2:0|Mara:2:1`,
              ['0>1 writes', '1>0 1', '2>3 0', '1>2 carries', '2>3 1'][i],
              [[1], [0], [3], [2], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why did nothing happen until now?',
        `You’ve read six units without a word about notepads. That wasn’t cheating. Every tool you’ve used so far empties the notepad on its way: giving back a lock, putting something into a queue, setting an event, ending a thread. Whoever takes the lock after that finds everything on the board.

The trouble only starts if two threads talk to each other through ordinary variables, like the two signs. Then nobody empties anything, unless you say so.`,
        table(
          'What you do,Is the notepad empty after it?/give back a lock,yes!!/put something into a queue,yes!!/end a thread,yes!!/write a plain variable,not yet',
        ),
      ),
    ],
  ),
  1848: lesson(
    [
      page(
        'First the kettle, then the bread',
        `Your recipe says: cut the bread, put the kettle on, set the table. A good cook starts with the kettle, because the water takes longest. The breakfast is the same, and nobody at the table notices.

Compilers and processors cook like that. They move your lines around, leave some out, and start the slow ones early. They only have to keep one promise: for the thread itself, the result has to be the same as in your order. About everybody else who happens to be looking, the promise says nothing.`,
        compare(
          'What you wrote=Cut the bread, kettle on, wait, set the table. Twelve minutes.',
          'What gets done=Kettle on, cut the bread, set the table. Seven minutes, same breakfast.',
          strip('Bread|Kettle|Wait|Table', [2]),
          strip('Kettle|Bread|Table', [0]),
        ),
      ),
      page(
        'The loop that never looks up',
        `Ivo waits for a sign from Mara: \`while (!ready) { }\`. The compiler looks at this loop on its own. What does it see?`,
        flip(
          'Your code=“Look at ready again and again, until it’s true.” That’s what you meant.',
          'What the compiler makes of it=In this loop, nobody changes ready. So one look is enough. If it’s false, it stays false, and Ivo waits forever.',
          code('while (!ready) {\n  // wait for Mara\n}\nperform();', [0]),
          code('if (!ready) {\n  while (true) { }\n}\nperform();', [1]),
        ),
      ),
    ],
    [
      page(
        'A deal between you and the language',
        `If compilers may do all that, how can anybody write a program with threads? There’s a deal, and most languages have it in their rules in one form or another. Your part: whenever two threads use the same thing and one of them changes it, you say so, with a lock or with a special kind of variable. In other words, no [[data race]].

The language’s part: then your program behaves as if there were no notepads and nobody had moved a line. You can think like in the textbook again. If you break your part, C and C++ don’t promise anything at all.`,
        talk(
          'you: I’ll put a lock on everything we share.|Compiler: Then I’ll act as if I’d never moved a line.|you: And if I forget one?|Compiler: Then I can’t promise you anything.',
        ),
      ),
      page(
        'The same word, four meanings',
        `Many people have heard that \`volatile\` helps here. That’s true in some languages and wrong in others, so it’s worth a look.`,
        choose(
          'C and C++|Java|Go|Python',
          [
            'In {}, volatile is meant for devices, not for threads. What you need is an atomic variable.',
            'In {}, volatile does exactly that: whoever sees the new value also sees everything written before it.',
            'In {}, the word doesn’t exist. You send a message, or you use the package for atomics.',
            'In {}, there’s no such word either. Take an Event, a lock or a queue. They work in every version of Python.',
          ],
          (i) =>
            code(
              [
                '_Atomic bool ready = false;\nready = true;',
                'volatile boolean ready = false;\nready = true;',
                'var ready atomic.Bool\nready.Store(true)',
                'ready = threading.Event()\nready.set()',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'A trick that fooled the experts',
        `Making a big thing only once, and only when somebody needs it: for that, many programs first looked without a lock whether it’s already there. Only if it wasn’t, they took the lock and looked again. It’s called double-checked locking, and it stood in books and articles.

In Java, it was broken. The note “it’s there” could arrive before the thing itself was finished, just like Mara’s “ready” before the letter. Around the year 2000, a whole group of experts signed a declaration about it. Since Java 5, one word repairs it: \`volatile\`.`,
        code(
          'if (props == null) {              // no lock: is it ready?\n  synchronized (this) {\n    if (props == null) {\n      props = new Props();        // seen too early\n    }\n  }\n}',
          [0, 3],
        ),
      ),
    ],
  ),
  1849: lesson(
    [
      page(
        'What ties two threads together?',
        `Inside one thread, it’s easy: line 3 comes after line 2. Between two threads, there’s no such order at first. Ivo’s line 3 and Mara’s line 2 have nothing to do with each other, no matter what the clock on the wall says.

Certain moves tie a knot between them. If Mara sends a message and Ivo receives it, everything that Mara did before sending comes before everything that Ivo does after receiving. This order is called [[happens-before]]. If there’s a chain of knots from a write to a read, the read is safe. If there’s none, you have a race.`,
        lanes('Mara|Ivo', '0 writes letter|0>1 “ready”|1 reads letter'),
      ),
      page(
        'Knots, and things that look like one',
        `Some of these tie two threads together, and one of them doesn’t. Tap them all, and find the one that only feels safe.`,
        parts(
          'grid',
          'Give back a lock, take it=Ties them. Whoever takes the lock sees all that was done under it.|Send, receive=Ties them. With a queue, a channel or an event.|Start a thread=Ties them. The new thread sees everything that was there before.|Wait for its end=Ties them. After join, you see all that it’s done.|Sleep for a minute=Doesn’t tie anything. It nearly always works, and that’s the worst thing about it.',
        ),
      ),
    ],
    [
      page(
        'Half a fence is enough',
        `A fence stops everything in both directions, and that’s expensive. For a message, you need much less. Mara says: “Nothing I’ve done before this may slip behind it.” That’s called [[release]]. Ivo says: “Nothing I do after this may slip in front of it.” That’s called [[acquire]].

Only both together make a knot. On a laptop, they’re nearly free, because Intel’s and AMD’s processors keep that much order anyway. A phone has its own commands for it, and they’re still cheaper than two fences.`,
        strip(
          'letter|price|release|acquire|letter?|price?',
          [2, 3],
          'Mara: nothing goes past|||Ivo: nothing gets ahead',
        ),
      ),
      page(
        'How strict should it be?',
        `Languages like C++ and Rust let you choose for every single atomic variable. The stricter it is, the easier it is to think about.`,
        choose(
          'Relaxed|Release and acquire|The strictest',
          [
            '{}: only the number itself stays right. Good for counting clicks, and for nothing that others wait for.',
            '{}: a message. Whoever sees it also sees what came before it.',
            '{}: all threads see all of these moves in the same order, as in the textbook. That’s the default, and the right choice if you aren’t sure.',
          ],
          (i) =>
            table(
              'What’s promised,Is it?/No update gets lost,yes!!/' +
                ['', 'The things before it are there,yes!!/', 'The things before it are there,yes!!/'][
                  i
                ] +
                ['', '', 'One order for everybody,yes!!/'][i] +
                [
                  'The things before it are there,no/One order for everybody,no',
                  'One order for everybody,no',
                  'It’s free,no',
                ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'What the checker sees',
        `Tools that look for data races don’t wait for something to go wrong. They follow the knots. For every variable, they remember who used it last. If two uses come up and there’s no chain between them, they report it, even if this time everything went well.

That’s why “it’s always worked” doesn’t impress them. Go has such a tool built in, and with C and C++ it’s called ThreadSanitizer. When Go’s own library was checked with it, 42 races came to light, in code that many people had read.`,
        arcs('write|send|receive|read', 3, [2, 1, 0]),
      ),
    ],
  ),
  1850: lesson(
    [
      page(
        'One question, one move',
        `With a lock, you say: “Nobody touch this, I’m counting.” There’s a more relaxed way. You look at the number and think about it as long as you like. Then you say: “If it still says 3, make it 4.” Looking and changing happen in one single move, and the processor makes sure that nobody gets in between.

This move is called [[compare and swap]], or CAS for short. If the number has changed, it does nothing and tells you so. Then you look again and start over.`,
        code('do {\n  seen = wall.read();\n} while (!wall.swapIf(seen, seen + 1));', [2]),
      ),
      page(
        'Once around the loop',
        `Ivo wants to count a guest, and Mara gets in the way. Follow what happens, and watch the number on the wall.`,
        walk(
          'Look=The wall says 3. Ivo keeps it in mind.|Think=3 + 1 = 4. It may take as long as it wants, nobody’s waiting for Ivo.|Mara is quicker=Mara has counted one, and the wall says 4 now.|Try=“If it still says 3, make it 4.” It doesn’t. Nothing happens, and Ivo learns about it.|Once more=Ivo sees 4, thinks 5, and says: “If it still says 4, make it 5.” This time, it works.',
          (i) =>
            strip(`Wall: ${[3, 3, 4, 4, 5][i]}|Ivo: ${['3', '3 → 4', '3 → 4', 'again', '4 → 5'][i]}`, [
              i === 2 || i === 4 ? 0 : 1,
            ]),
        ),
      ),
    ],
    [
      page(
        'Nobody waits for a sleeper',
        `What if the system takes Ivo off the stage in the middle of it, for ten milliseconds? With a lock, everybody waits, because Ivo has the key in the pocket. Here, Ivo has nothing. The others go on, and Ivo’s next try fails. That’s all.

This is called [[lock-free]]: whatever happens, somebody always gets on. It doesn’t say who, though. If you’re unlucky, you can try again and again while others get through. And for plain counting, there’s an even simpler move: “add one”, without any loop.`,
        versus(
          'With a lock: a sleeper stops everybody; nobody works for nothing; easy to read',
          'With tries: a sleeper stops nobody; some tries are for nothing; good for one small change',
        ),
      ),
      page(
        'When it gets crowded',
        `If everybody looks at the same moment, only one gets through, and all others start over. In the worst case, that adds up.`,
        dial(
          'People at the wall',
          '2|4|*8|32',
          (n) =>
            `With {} people, there can be up to **${((n * (n - 1)) / 2).toLocaleString('en-US')} tries for nothing** for ${n} that count. ${n < 8 ? 'You’d hardly notice that.' : n === 8 ? 'It helps to wait for a random moment before trying again.' : 'Better give them more than one wall. We’ll do that in a moment.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Tries, if it goes as badly as possible',
            bars: [
              ['Successful', String(n)],
              ['For nothing', String((n * (n - 1)) / 2)],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'You’ve met it before',
        `The idea is much bigger than a number on a wall. Remember the seating plan in unit 6: Bo draws version 8 and hangs it up only if version 7 is still there. That’s the same move, with a whole plan in place of a number.

Databases do it with a version in each row, and websites with a tag for each page. Git does it whenever you push: if somebody was quicker, it says no, and you have to look at their work first.`,
        code(
          "UPDATE plans\nSET    seat_7 = 'Ada', version = 8\nWHERE  id = 1 AND version = 7;\n-- 0 rows? Somebody was quicker. Look again.",
          [2],
        ),
      ),
    ],
  ),
  1851: lesson(
    [
      page(
        'The red car is still there',
        `In the morning, your neighbor’s red car is in front of the house. In the evening, it’s in the same place. So they’ve been at home all day? Maybe. Or they’ve driven to the sea and come back.

“If it still says 3, make it 4” has the same blind spot. It only compares what’s there now with what was there before. If the value has changed to something else and back again, the move goes through. It’s called the [[ABA problem]], because first there’s an A, then a B, then an A again.`,
        strip('Fox|King|Fox', [0, 2], 'Ivo looks||Ivo looks again'),
      ),
      page(
        'How a puppet gets lost',
        `For a counter, that doesn’t matter: 3 is 3. It gets bad if you also remember something else that belongs to it. Follow the pile.`,
        walk(
          'Ivo looks=The Fox is on top, and the King comes next. Ivo keeps both in mind.|Mara takes two=The Fox and the King are gone. Only the Owl is left on the hook.|Mara brings one back=The Fox hangs on top again. But now the Owl comes next, not the King.|Ivo takes the Fox=“If the Fox is still on top, make it the King.” It is. So now the hook points to the King, and Mara is holding it.',
          (i) =>
            wire(
              [
                'Hook:0:0|Fox:1:0|King:2:0|Owl:3:0',
                'Hook:0:0|Owl:1:0|Mara:3:1',
                'Hook:0:0|Fox:1:0|Owl:2:0|Mara:3:1',
                'Hook:0:0|King:1:0|Owl:2:0|Mara:3:1',
              ][i],
              [
                '0>1 on top|1>2 next|2>3 next',
                '0>1 on top',
                '0>1 on top|1>2 next',
                '0>1 on top?|1>2 next|3>1 holds it',
              ][i],
              [[1], [1], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Three ways out',
        `You can put a number next to the value that goes up with every change. Then it’s “Fox, change 0” in the morning and “Fox, change 3” in the evening, and nobody mixes them up.

You can also make sure that nothing comes back as long as somebody’s still looking at the old one. That’s work in C and C++. In languages with a garbage collector, you get a part of it for free: as long as Ivo has the old thing in mind, nobody makes a new one in the same place.`,
        tiles(
          'A number for every change=Simple, and good in most cases. It needs room next to the value.|Don’t use it again yet=Put old pieces aside until nobody’s looking at them anymore.|Let the collector do it=Always make new pieces. Java, Go and Python only clear away what nobody has anymore.',
        ),
      ),
      page(
        'How long does a number last?',
        `Every counter starts over at some point, and then the same number comes back. Say there are ten million changes per second.`,
        dial(
          'Bits for the counter',
          '8|16|*32|64',
          (n) =>
            `With {} bits, it starts over after **${{ 8: '26 microseconds', 16: '7 milliseconds', 32: '7 minutes', 64: '58,000 years' }[n]}**. ${{ 8: 'That’s no help at all.', 16: 'A thread that’s sent to sleep can easily miss that.', 32: 'It’s unlikely, but not impossible.', 64: 'That should do.' }[n]}`,
          (n) =>
            strip(
              { 8: '256', 16: '65,536', 32: '4.3 billion', 64: '18 quintillion' }[n]! + '|0|1|2',
              [1],
              'last||first again',
            ),
        ),
      ),
    ],
    [
      page(
        'Should you build one yourself?',
        `Probably not. A pile or a queue without locks fits on half a page, and still, even experts have published some with mistakes in them. The good news: good ones are already in your language’s library, tested by millions of programs a day.

What you’ve learned here is still worth it. You know what such a queue promises, why it’s quick, and what the bug is called if you ever find one in the wild.`,
        story(
          '1986=R. Kent Treiber at IBM describes a pile without a lock. It’s still in use.|1996=Maged Michael and Michael Scott publish a queue without a lock. Java’s library has a version of it.|Today=You write one line and get one that works.',
        ),
      ),
    ],
  ),
  1852: lesson(
    [
      page(
        'Nobody buys a single egg',
        `When a core needs one number, it doesn’t get one number. Memory comes in boxes, like eggs: 64 bytes at a time on most computers, and that’s room for eight large numbers. Such a box is called a [[cache line]].

To write in it, a core needs the box for itself. Say your counter and mine are in the same box. Then it goes back and forth between us with every guest, although neither of us ever looks at the other one’s number. It’s called [[false sharing]]: we share nothing but the box.`,
        strip('Ivo|Mara|Pim|Bo|-|-|-|-', [0, 1, 2, 3], 'one box: 64 bytes'),
      ),
      page(
        'How far away is it?',
        `A number can be in very different places. It’s only roughly right, but the order of magnitude is what counts.`,
        choose(
          'in my own cache|with another core|in main memory',
          [
            'If it’s {}, it takes about one billionth of a second. That’s next to nothing.',
            'If it’s {}, I have to fetch the box from there, and that takes about fifty times as long.',
            'If it’s {}, it takes about a hundred times as long. A traveling box isn’t much better than that.',
          ],
          (i) => ({
            art: 'columns' as const,
            unit: ' ns',
            say: 'Rough values for a computer of today',
            bars: [
              ['Own cache', '1'],
              ['Another core', '50'],
              ['Memory', '100'],
            ].slice(0, i + 1) as [string, string][],
          }),
        ),
      ),
    ],
    [
      page(
        'Everyone counts for themselves',
        `If a thousand guests come in through eight doors, nobody runs to the same wall for each one. Everybody at a door has a counter of their own, in a box of its own. If you want to know the total, you add up eight numbers. That’s a [[sharded counter]].

There’s a price: the total takes longer, and while you’re adding, guests keep coming. For “17,204 people have watched this”, that’s fine. For “is there still a seat left?”, it isn’t.`,
        wire('Door 1:0:0|Door 2:0:1|Door 3:0:2|Total:2:1', '0>3 412|1>3 390|2>3 405', [3]),
      ),
      page(
        'How many counters?',
        `Eight cores count as quickly as they can, and now and then, somebody wants to know the total. So more counters aren’t always better.`,
        dial(
          'Counters',
          '1|4|*8|256',
          (n) =>
            `With {} ${n === 1 ? 'counter' : 'counters'}, **${Math.min(8, n)} of the 8 cores** can count at the same time, and for a total, you read ${n}. ${n === 1 ? 'Everybody stands in line.' : n === 4 ? 'Two cores share each one.' : n === 8 ? 'One for each core.' : 'Nobody gets any quicker, but every total takes 256 boxes.'}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'For 8 cores',
            bars: [
              ['Count at once', String(Math.min(8, n))],
              ['Read for a total', String(n)],
            ],
          }),
        ),
        1,
      ),
    ],
    [
      page(
        'How do you notice it?',
        `Your program looks right, there’s no lock in it, and still it gets slower with every core you add. That’s the typical sign. Try it with one thread, then with two, four and eight, and write down how much gets done. If the bars shrink, somebody’s fetching boxes.

Don’t put gaps between everything now. They cost memory, and most data is only read, which many cores can do at the same time. It’s only worth it for the few numbers that several threads write to all the time.`,
        lengths(
          '1 thread:100|2 threads:62|4 threads:41|8 threads:30',
          'million',
          'Counted per second, in an example with false sharing.',
        ),
      ),
    ],
  ),
  1853: lesson(
    [
      page(
        'A test strip for computers',
        `Chemists dip a strip of paper into a glass and see at once whether it’s sour. The people who build processors have something like that too: programs with only a few lines, and one question. Can this result ever come out? They call it a [[litmus test]].

It’s how Intel and ARM explain in their manuals what their processors promise, and how language designers check whether they’ve understood it. You already know the two most famous ones: the two signs, and the letter with its flag.`,
        code(
          'x = 0, y = 0\n\nIvo          Mara\nx = 1        y = 1\na = y        b = x\n\nCan it be a = 0 and b = 0?',
          [6],
        ),
      ),
      page(
        'Three kinds of computers',
        `The same four lines get three different answers, depending on the computer. So that’s why “it works on my machine” means so little here.`,
        choose(
          'textbook|laptop|phone',
          [
            'In the {}, everybody’s lines are put in one row. That’s easy to think about, but nobody builds it like that, because it would be slow.',
            'A {} with an Intel or AMD processor has notepads. A note may be late, but the notes of one core always arrive in order.',
            'A {} with an ARM processor may also swap lines that have nothing to do with each other. New Macs and many servers have one as well.',
          ],
          (i) =>
            table(
              'Can this happen?,Answer/Two signs: nobody sees one,' +
                ['no', 'yes!!', 'yes!!'][i] +
                '/Flag first: letter missing,' +
                ['no', 'no', 'yes!!'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Going around in circles',
        `How do you find out whether the textbook allows a result? Ask what would have to come before what. Ivo sees no sign from Mara, so Ivo looked before Mara wrote. Mara sees none from Ivo, so Mara looked before Ivo wrote. And both write before they look.

Put the four in a circle, and each one has to come before the next. That’s impossible, so in the textbook, it can’t happen. On a real computer, one of the arrows is missing. A fence puts it back.`,
        loop('Ivo writes|Ivo sees nothing|Mara writes|Mara sees nothing'),
      ),
      page(
        'Your tools, from the bottom up',
        `You rarely have to go all the way down here. Tap the floors, and begin at the top whenever you can.`,
        parts(
          'stack',
          'Finished tools=Task groups, thread pools, parallel loops. Somebody has thought about all of this for you.|Messages=Queues, channels, actors. There’s nothing shared that could go wrong.|Locks and cues=For things that really have to be shared. They empty the notepads for you.|Atomics=For one number or one pointer that many threads change. Take the strictest kind first.|Fences=For people who write libraries and operating systems.',
        ),
      ),
    ],
    [
      page(
        'What you take with you',
        `You’ve been under the stage now, and you know why it rattles. Writing isn’t the same as being seen. Lines may change places. And a promise between two threads only exists if both of them keep to it.

You can go back up with a good conscience: with locks, queues and atomics, you’re on the safe side of the deal. Until now, we’ve mostly tried not to get in each other’s way. In the last unit, it’s about something nicer: getting done sooner because there are many of us.`,
        cheat(
          'Under the stage, in short',
          'Notepad: others see it later|Deal: no data race, no surprises|Release and acquire: a message|CAS: only if it’s still the same|ABA: same name, other puppet|Box: 64 bytes travel together',
        ),
      ),
    ],
  ),
} as Record<number, Told>
