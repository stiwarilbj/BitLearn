import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  formula,
  lanes,
  lesson,
  page,
  parts,
  plane,
  runs,
  shifts,
  stage,
  steps,
  story,
  strip,
  tiles,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'
import { shuffles } from '../../sims/weave.ts'

const many = (n: number | bigint) => n.toLocaleString('en-US')

export default {
  1805: lesson(
    [
      page(
        'Welcome to The Loose Thread',
        `Between a bakery and a bus stop, there’s a very small puppet theater. Bo runs it. Ivo and Mara stand above the stage and hold the strings, and Pim, the apprentice, does whatever is left.

Tonight, Ivo has the fox and Mara has the king. Both of them have a script, and both scripts are fine. But neither of them says who goes first when both are ready. Bo hasn’t noticed yet.`,
        stage('fox:Ivo:Boo!|king:Mara:Help!'),
      ),
      page(
        'A finger on every script',
        `A program is a script as well: a list of moves, read from top to bottom. The finger that moves down the page is called a [[thread]]. Most programs you’ve written had exactly one.

Nothing stops you from giving a program a second finger. Both read from the same pages, and each one is at its own line.`,
        choose(
          'one thread|two threads|two threads and a slow one',
          [
            'With {}, there’s one order. You can point at any line and say what has happened before.',
            'With {}, every line still comes after the one above it. But between two of Ivo’s lines, any number of Mara’s can happen.',
            'With {}, it’s still the same two scripts. Mara is just late today, and suddenly it’s a different show.',
          ],
          (i) =>
            runs(
              ['Ivo:F1 F2 K1 K2', 'Ivo:F1 - F2 -|Mara:- K1 - K2', 'Ivo:F1 F2 - -|Mara:- - K1 K2'][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody promised you an order',
        `In a computer, the one who waves is the [[scheduler]], a part of the operating system. It has a few cores to hand out and many threads that want one. So it lets one run for a moment, stops it, and lets the next one run.

It’s fair, and it’s quick. But it doesn’t know your story. It may stop a thread between any two moves, and it won’t ask whether that’s a good moment.`,
        steps('Fox sneaks in|Stop!|King sits down|King falls over|Stop!|Fox shouts “Boo!”'),
      ),
      page(
        'At the same time, or just taking turns?',
        `Two things can be in progress without happening at the same instant. If one puppeteer plays both puppets and keeps switching hands, that’s [[concurrency]]: both stories are underway. If two people play at the very same moment, that’s [[parallelism]].`,
        flip(
          'One pair of hands=Bo plays both. Every move waits for the one before it, and still, both stories are half-told for most of the evening.',
          'Two pairs of hands=Ivo and Mara play at once. It’s over sooner, and now two moves can fall into the same instant.',
          shifts('Fox:0-1 1;2-3 2;4-5 3|King:1-2 1;3-4 2;5-6 3', 'min'),
          shifts('Fox:0-1 1;1-2 2;2-3 3|King:0-1 1;1-2 2;2-3 3', 'min'),
        ),
        1,
      ),
    ],
    [
      page(
        'Same script, different show',
        `The order inside each thread is certain. The order between them isn’t, unless you say so. That one sentence is the reason for this whole course.

Often, it doesn’t matter. If the fox plays on the left and the king on the right, and they never meet, any order will do. It gets interesting as soon as both want the same thing: the same chair, the same number, the same moment on stage.`,
        versus(
          'You can rely on: Ivo’s first move comes before the second; Mara’s first move comes before the second',
          'You can’t rely on: Ivo before Mara; Mara before Ivo; the same order as yesterday',
        ),
      ),
    ],
  ),
  1806: lesson(
    [
      page(
        'Two doors and one number',
        `The Loose Thread has 60 chairs, so somebody has to count. There’s a number on the wall behind the stage. Ivo stands at the left door, Mara at the right one. For every visitor, they walk to the wall, wipe out the number, and write one more.

In the evening, the wall says 57. On the chairs, there are 58 people. Nobody miscounted.`,
        compare(
          'On the wall=57 visitors, in Mara’s handwriting.',
          'On the chairs=58 visitors, and Bo has counted them twice.',
          strip('55|56|57', [2], 'Ivo|Ivo|Mara'),
          strip('56th|57th|58th', [1, 2], 'Ivo’s|Ivo’s|Mara’s'),
        ),
      ),
      page(
        'One line, three small moves',
        `“Add one to the number” sounds like a single thing to do. It’s three: read the old number, add one in your head, write the new one. Normally, that doesn’t bother anyone. Step through it with two people.`,
        walk(
          'Both read=Ivo reads 56 at the wall. Before anything has been written, Mara reads 56 as well. That’s still true, so far.|Both add=Each of them thinks “57”. Two people, two visitors, one number.|Ivo writes=The wall says 57. That’s correct: one visitor has been counted.|Mara writes=The wall says 57 again. That was right a moment ago. Now it’s old, and it has wiped out Ivo’s.',
          (i) =>
            lanes(
              'Ivo|Wall|Mara',
              ['1>0 56|1>2 56', '0 57!|2 57!', '0>1 57', '2>1 57'].slice(0, i + 1).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'It has a name',
        `If the result depends on who happens to be quicker, that’s a [[race condition]]. The version with the wall is the classic among them, the [[lost update]]: two people read the same old value, both build something on it, and the second one to write wipes out the first.

Look at what’s missing here. No typo, no wrong sum, no crash. Read either of the two scripts alone, and you won’t find anything.`,
        lanes('Ivo|Wall|Mara', '1>0 read 56|0>1 write 57|1>2 read 57|2>1 write 58'),
      ),
      page(
        'The more, the worse',
        `With two doors, a third of all orders are fine. That sounds almost acceptable, until more doors open. An order is only good if everybody reads and writes without anyone in between.`,
        dial(
          'Doors',
          '1|*2|3|4|5',
          (n) => {
            const all = Number(shuffles(...Array.from({ length: n }, () => 2)))
            let good = 1
            for (let k = 2; k <= n; k++) good *= k
            return `With {} ${n === 1 ? 'door' : 'doors'}, there ${all === 1 ? 'is one order, and it’s' : `are ${many(all)} orders, and ${many(good)} of them ${good === 1 ? 'is' : 'are'}`} right. That’s **${+((good / all) * 100).toPrecision(2)}%**.`
          },
          (n) => {
            const all = Number(shuffles(...Array.from({ length: n }, () => 2)))
            let good = 1
            for (let k = 2; k <= n; k++) good *= k
            const right = Math.max(n > 4 ? 0 : 1, Math.round((good / all) * 100))
            return waffle(`Right:${right}|Somebody is missing:${100 - right}`)
          },
        ),
        1,
      ),
    ],
    [
      page(
        'You’ve met this wall before',
        `It’s rarely a wall. But wherever something reads a value, thinks, and writes a new one, somebody else can get in between.

Will you see it in Python at once? Hardly. The usual Python only switches threads at certain spots, and this line is mostly safe by accident. Java, C and Go never were, and since version 3.14, Python officially supports a build where threads really run side by side.`,
        tiles(
          'Likes on a post=Two taps in the same instant, and the counter goes up by one.|Goods in stock=Two orders read “1 left”. Both are confirmed.|A bank balance=The rent goes out while the salary comes in, and one of them is forgotten.|A shared document=Two people save. The one who saves last wins everything.',
        ),
      ),
    ],
  ),
  1807: lesson(
    [
      page(
        'Six shows from four moves',
        `Ivo has two moves and Mara has two moves, and you’ve seen all six shows they can make. How many would there be with three moves each? With ten?

You could write them all down. For three moves each, it’s 20, and that’s a nice little exercise. Please don’t try it with ten.`,
        stage(
          'fox:Ivo:3 moves|king:Mara:3 moves',
          'Twenty different evenings, and each of them follows both scripts',
        ),
      ),
      page(
        'The number runs away',
        `Every show is a mix of two lists in which each list keeps its own order. There’s no trick to it, only a lot of ways to mix.`,
        dial(
          'Moves for each of them',
          '1|2|*3|4|6|8|10',
          (n) =>
            `With {} ${n === 1 ? 'move' : 'moves'} each, there are **${many(shuffles(n, n))}** possible shows.${n === 10 ? ' At one show per evening, that’s 506 years.' : n === 8 ? ' At one show per evening, that’s 35 years.' : ''}`,
          (n) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Possible shows, up to the number you’ve chosen',
            bars: [1, 2, 3, 4, 6, 8, 10]
              .filter((k) => k <= n)
              .slice(-4)
              .map((k) => [`${k} + ${k}`, String(shuffles(k, k))]),
          }),
        ),
      ),
    ],
    [
      page(
        'A show is a walk on a map',
        `Here’s a picture that helps. One step to the right: Ivo has made a move. One step up: Mara has. Every show is a path from the lower left to the upper right corner, and it never goes back.

To reach a corner, you must have come from the left or from below. So the number of ways to get there is the sum of those two. That’s how the boxes in the last model filled themselves.`,
        plane(
          'Ivo:sneaks in|looks|shouts “Boo!”',
          'Mara:sits down|yawns|falls over',
          '',
          'RURRUU',
          'One of the 20 shows: Ivo, Mara, Ivo, Ivo, Mara, Mara',
        ),
      ),
      page(
        'Fewer moves, fewer surprises',
        `The number of shows doesn’t depend on how much happens. It depends on how often somebody can get in between. Tie a few moves together so that nobody can split them, and the map shrinks.`,
        choose(
          'ten single moves|five pairs|two groups of five|one big block',
          [
            'With {} each, there are **184,756** shows. Somebody can get in between after every single move.',
            'With {} each, it’s **252**. The same moves, the same text, the same evening.',
            'With {} each, it’s **6**. You could go through these at breakfast.',
            'With {} each, it’s **2**: first Ivo and then Mara, or the other way around. Safe, and also a bit boring.',
          ],
          (i) =>
            formula(
              [
                '10 + 10:moves|→|184,756:shows',
                '5 + 5:moves|→|252:shows',
                '2 + 2:moves|→|6:shows',
                '1 + 1:moves|→|2:shows',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Two ways out',
        `You can’t rehearse 184,756 shows, and you shouldn’t hope for the good ones either. There are two honest ways to deal with a number like this.

The first is to make it small: share less, and tie moves together where it matters. That’s units 2 to 7. The second is to let a machine look at all of them, quickly and without getting bored. You’ll do that at the end of this unit, and again at the very end of the course.`,
        versus(
          'Make the number small: share fewer things; tie moves together; say who goes first',
          'Look at all of them: many orders lead to the same situation; a machine doesn’t get bored; one bad show is enough',
        ),
      ),
    ],
  ),
  1808: lesson(
    [
      page(
        'Three million hours without a problem',
        `On August 14, 2003, large parts of the northeastern United States and Canada lost power. In a control room in Ohio, the alarms had been silent for more than an hour, and nobody knew. People were watching old numbers.

It took weeks to find out why. Two parts of the program had written to the same data at the same moment. The gap was a few milliseconds wide, somewhere in about a million lines of code. The same software had run for more than three million hours before, without a single problem of this kind.`,
        story(
          'Three million hours=The gap is there all the time. Nobody ever hits it.|One afternoon=Two writes meet in the same few milliseconds.|The alarms stop=No message, no crash. The screens just stay as they are.|About eight weeks later=The gap is found, after a search through a million lines.',
        ),
      ),
      page(
        'Rare isn’t the same as never',
        `Let’s say your bug shows up once in 10,000 runs. You test it 100 times, and everything’s fine. Then it goes live, and people start using it.`,
        dial(
          'Runs',
          '100|1000|*10000|100000|1000000',
          (n) => {
            const p = 1 - Math.exp(n * Math.log1p(-1e-4))
            return `After {} runs, the chance that it has happened at least once is **${p > 0.9999 ? 'more than 99.99%' : (p * 100).toFixed(p > 0.1 ? 0 : 1) + '%'}**.${n === 1000000 ? ' By now, you should expect about 100 of them.' : ''}`
          },
          (n) => {
            const p = Math.round((1 - Math.exp(n * Math.log1p(-1e-4))) * 100)
            return waffle(`It has happened:${p}|Still nothing:${100 - p}`)
          },
        ),
      ),
    ],
    [
      page(
        'The bug that hides when you look',
        `You add a \`print\` to see what’s going on, and the bug is gone. You take it out, and it’s back. That kind has a nickname: [[heisenbug]].

There’s no magic in it. Printing takes time, and it makes threads wait for each other. You’ve moved the gap by a few microseconds, and the other thread now misses it. The bug is still there. It just has other habits now.`,
        shifts(
          'Ivo:0-1 read;1-2? gap;2-3 write|Mara:1.2-2.2! read;2.2-3.2? gap;3.2-4.2 write|With print:0-1 read;1-2? gap;2-3 write|Mara again:3.1-4.1 read;4.1-5.1? gap;5.1-6.1 write',
          'µs',
          '',
          'With a print in front, Mara comes a little later, and everything works',
        ),
      ),
      page(
        'What changes the odds?',
        `A test only tells you about one computer on one day. Any of these can turn “never seen it” into “twice a week”, without a single new line of code.`,
        choose(
          'more visitors|a faster computer|more cores|a slow disk',
          [
            'With {}, there are more moments in which two of them could meet. Twice the traffic means about four times as many meetings.',
            'With {}, everything is quicker, and the order changes too. Bugs have shown up just because a machine was replaced.',
            'With {}, threads that used to take turns now really run side by side. Gaps that were too small to hit are open all the time.',
            'With {}, a thread can sit in the middle of its gap for ages, waiting for the disk. A gap of microseconds becomes one of milliseconds.',
          ],
          (i) =>
            shifts(
              [
                'Ivo:0-1!;2-3!;5-6!;8-9!|Mara:0.6-1.6!;2.5-3.5!;5.4-6.4!;7.6-8.6!',
                'Ivo:0-0.6;2-2.6;5-5.6|Mara:1-1.6;2.4-3!;6.4-7',
                'Core 1:0-2!;2-4!;4-6!;6-8!|Core 2:0-2!;2-4!;4-6!;6-8!',
                'Ivo:0-0.7;0.7-6! disk;6-6.7|Mara:3-3.7!',
              ][i],
              'µs',
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'So what do we do instead?',
        `“It worked” is a fact about one order out of thousands. It’s nice to hear, but it isn’t an argument.

So don’t ask how often it works. Ask whether there’s an order in which it doesn’t. If there is one, somebody will play it for you, and probably on a day when you’re on vacation. Keep this card. The later units fill in the details.`,
        cheat(
          'When it works “nearly always”',
          'Look for gaps: Where does something read, think, and then write?|Open the gap: Put a short nap in there and run it again|Let two in: Start as many threads as you can at the same instant|Repeat the bad one: Note the order that failed, and play exactly that one again|Don’t trust silence: A thousand good runs only say that it’s rare',
        ),
      ),
    ],
  ),
  1809: lesson(
    [
      page(
        'Is this seat taken?',
        `Row three has one free seat. Ivo’s aunt sees it from the left aisle and goes there. Mara’s uncle sees it from the right aisle and goes there as well. A moment later, one of them sits on the other one’s lap, and both of them are right: the seat was free.

It *was*. What you see is always a photo of the past. Usually, it’s so recent that you don’t notice.`,
        stage('fox:Aunt:It’s free!|king:Uncle:It’s free!'),
      ),
      page(
        'Look, decide, act',
        `Programs do this all the time, and it even looks careful: first check whether something is allowed, and then do it. The check is fine. The act is fine. The danger lives in between, and it doesn’t appear in the code at all.`,
        walk(
          'Look=Is the seat free? Yes. The answer is correct.|Decide=Then I’ll take it. This takes a moment, even in a computer.|Meanwhile=Somebody else sits down. Nobody tells you, because you didn’t ask anyone to.|Act=You sit down, based on an answer that has expired.',
          (i) =>
            strip(
              ['free|?|?', 'free|free|?', 'free|taken|?', 'free|taken|taken twice'][i],
              [Math.min(i, 2)],
              'you look|the gap|you act',
            ),
        ),
      ),
    ],
    [
      page(
        'Where it hides',
        `This pattern is called [[check-then-act]]. You’ll recognize it by the little word \`if\`, followed by something that changes the very thing you’ve just checked.

Security people have their own name for it, time of check to time of use. If somebody can choose the moment, it’s no longer about bad luck. They just try it a few thousand times.`,
        code(
          'if not exists("report.txt"):\n    create("report.txt")\n\nif balance >= price:\n    balance -= price\n\nif name not in members:\n    members.append(name)',
          [0, 3, 6],
          'Three harmless lines, and three gaps right below them',
        ),
      ),
      page(
        'Don’t ask. Take, and see what you got.',
        `The best repair is to have no gap. Many tools offer a single move that checks and acts at once and tells you afterward whether it worked. You’ll find it in dictionaries, file systems and databases.`,
        flip(
          'Two moves=First the question, then the change. The answer can go stale in between.',
          'One move=The change itself carries the condition. Whoever comes second is told that there was nothing left.',
          code('if stock[item] > 0:\n    stock[item] -= 1'),
          code("UPDATE stock\nSET left = left - 1\nWHERE item = 'fox' AND left > 0"),
        ),
        1,
      ),
    ],
    [
      page(
        'Five dollars, twice',
        `In 2015, the security researcher Egor Homakov bought three Starbucks gift cards with five dollars each. The website let you move money from one card to another. So the same transfer went out twice, at the same moment, from two browsers.

Both requests looked: there are five dollars on the card. Both of them moved five dollars. After that, the three cards were worth 20 dollars instead of 15. One sandwich later, the point was proven. Homakov put the money back and told the company, and the gap was closed.`,
        lanes(
          'Browser 1|Card A|Browser 2',
          '1>0 $5, all right|1>2 $5, all right|0>1 move $5|2>1 move $5',
        ),
        1,
      ),
    ],
  ),
  1810: lesson(
    [
      page(
        'Your own dressing room',
        `Nobody can take your chair in a room that only you have a key for. Every thread has such a room. It’s called the [[stack]], and the variables you create inside a function live there. If ten threads call the same function, there are ten rooms and ten separate sets of variables.

Trouble only starts out on the stage, where everybody can walk around. So before you worry about orders, ask a simpler question: what’s out there at all?`,
        versus(
          'In your room: variables inside a function; numbers handed to you; a list only you have ever seen',
          'On the stage: global names; fields of an object that others know; files, rows and caches',
        ),
      ),
      page(
        'Whose is it?',
        `It’s not always obvious where something lives. Go through this small program, and look for the things that two threads could touch at once.`,
        parts(
          'stack',
          'visitors = 0=On the stage. A global name is the same for everyone.|def greet(name):=The code itself is shared, but nobody changes it while it’s running. That’s fine.|name=In the room. Every call gets its own.|line = "Hello, " + name=In the room, too. It’s created during the call and thrown away after it.|guests.append(name)=Careful! `guests` comes from outside, so it’s the same list for everyone.',
        ),
      ),
    ],
    [
      page(
        'Three things have to come together',
        `Shared isn’t bad. Ten people can look at the same poster all day. And changing isn’t bad either, as long as it’s your own sketchbook.

It gets dangerous if two threads can reach the same thing, at least one of them changes it, and nothing says who goes first. That’s called a [[data race]]. Take away any of the three, and it’s gone.`,
        tiles(
          'Don’t share it=Give everyone their own, and put the results together at the end.|Don’t change it=What’s never changed can be read by a thousand threads at once.|Say who goes first=Locks, cues and queues. That’s what most of this course is about.',
        ),
      ),
      page(
        'Things that are shared by surprise',
        `Some things look like yours and aren’t. All of these have cost somebody an evening, because the program looked so tidy.`,
        choose(
          'a list you were handed|a default list|a field of an object|a helper from a library',
          [
            'In Python, handing over {} doesn’t copy it. The caller still has it, and may be changing it right now.',
            'In `def pack(box=[])`, {} is created once, when the function is defined. Every call without a box fills the same one.',
            '`self.line` is {}, so it’s as shared as the object is. If two threads use the same object, they use the same `line`.',
            'It’s hard to see into {}. The documentation should say whether two threads may use it at once. If it doesn’t say anything, assume they may not.',
          ],
          (i) =>
            code(
              [
                'def pack(box):\n    box.append("crown")',
                'def pack(box=[]):\n    box.append("crown")\n    return box',
                'def say(self, name):\n    self.line = "Hello, " + name\n    print(self.line)',
                'formatter = DateFormatter()   # one for all?',
              ][i],
            ),
        ),
        1,
      ),
    ],
    [
      page(
        'Count alone, add up together',
        `So here’s the best trick of the whole unit, and it isn’t even a trick. Instead of ten people writing on one wall, everybody counts on their own piece of paper. In the evening, one person adds up ten numbers.

Same result, no race, and nobody waits in front of the wall. You’ll see this again and again: in unit 6 with messages, in unit 8 with big sums, and in nearly every fast program.`,
        steps(
          'Everyone gets their own paper|Everyone counts alone|One person collects the papers|Add up once',
        ),
      ),
    ],
  ),
  1811: lesson(
    [
      page(
        'Hope is not a plan',
        `You’ve seen that shows multiply, that rehearsals prove little, and that one bad order is enough. So for a small but important piece of code, let’s stop hoping and look at everything.

That’s less crazy than it sounds. Many orders lead to the same situation. If the wall says 1 and both have gone home, it doesn’t matter anymore how it came to that. The program with three shared names from the last lesson has 705,432 orders, but only 1,132 situations.`,
        formula('705,432:orders|→|1,132:situations|→|9:endings'),
      ),
      page(
        'Situations instead of stories',
        `A [[state]] is everything that matters for what can still happen: the shared values, and how far everyone has come. From each state, there are only a few moves. A machine can follow all of them, and tick off every state it already knows.`,
        walk(
          'Start=The wall says 0, and nobody has moved. Two moves are possible.|One move later=Ivo has read, or Mara has. That’s two states.|Two moves later=Both have read, or one of them is done. Two of the four ways lead to the same state.|The end=Two states are left: a 2 on the wall, or a 1. Nothing else can ever happen.',
          (i) =>
            strip(
              ['0', 'Ivo read|Mara read', 'Ivo done|both read|Mara done', '2|1'][i],
              i === 3 ? [1] : [],
              i === 3 ? 'right|wrong' : '',
            ),
        ),
      ),
    ],
    [
      page(
        'Red is a proof, and so is green',
        `If the search finds a red ending, it can also show you the exact way there, move by move. No more “sometimes, on Tuesdays”. You can replay it as often as you like.

And if it has seen every state without finding a red one, then there is none. Not “we tested a lot”. None. That only works for small pieces, though. Real programs have more states than anyone could visit, so people use this for the heart of a system and test the rest.`,
        versus(
          'A test says: this order went well; that order went well; I haven’t seen a problem',
          'A complete search says: here’s an order that fails; or there is no such order',
        ),
      ),
      page(
        'Four questions before you start a thread',
        `Everything in this unit fits into four questions. Take a piece of code that worries you, and ask them in this order.`,
        parts(
          'row',
          'What’s shared?=List every name, row and file that two threads can reach. If the list is empty, you’re done.|Who changes it?=If nobody does, you’re done as well.|Where’s the gap?=Look for read, think, write, and for look, then act.|What’s the worst order?=Imagine that you’re interrupted exactly in that gap, for an hour.',
        ),
        1,
      ),
    ],
    [
      page(
        'What Bo has learned',
        `Bo has taken the number off the wall. From now on, Ivo and Mara each have a small counter in their pocket. For the seats, there are tickets with numbers. And above the stage, there’s now a box with a paper crown in it. Whoever wants to speak has to wear it.

What that crown can do, and what it costs, is the next unit.`,
        stage(
          'fox:Ivo:Who has it?|king:Mara:I do.|dragon:Pim:Oh.',
          'One crown, and three puppets who’d like to say something',
        ),
      ),
    ],
  ),
} as Record<number, Told>
