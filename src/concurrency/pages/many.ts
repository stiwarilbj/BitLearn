import {
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  formula,
  lengths,
  lesson,
  lines,
  note,
  page,
  parts,
  shifts,
  stage,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  twig,
  versus,
  waffle,
  walk,
  wire,
  type Told,
} from '../../read/model.ts'

const limit = (alone: number, people: number) => 1 / (alone + (1 - alone) / people)

export default {
  1854: lesson(
    [
      page(
        'The premiere is on Friday',
        `Bo needs thirty costumes, and each one takes an hour. One person would sew for thirty hours. So Bo calls everyone who can hold a needle. With ten people, it should take three hours, shouldn’t it?

It takes nearly six. There’s only one pair of scissors that cuts velvet, and for ten minutes of each costume, somebody needs it. Thirty times ten minutes is five hours, and in that time, only one person can cut. The other nine wait, chat and drink Bo’s coffee.`,
        shifts(
          'Ivo:0-1! cut;1-6 sew|Mara:0-1? ;1-2! cut;2-7 sew|Pim:0-2? ;2-3! cut;3-8 sew|Bo:0-3? ;3-4! cut;4-9 sew',
          '× 10 min',
          '',
          'Red: the good scissors',
          10,
        ),
      ),
      page(
        'How much can’t be shared?',
        `Look at a job and ask which part of it only one person can do at a time. That share alone decides how far you can get, even with a crowd.`,
        dial(
          'Percent that only one can do',
          '1|5|*10|25',
          (n) =>
            `If {}% can’t be shared, 16 people are **${limit(n / 100, 16).toFixed(1)} times** as quick as one, and a thousand people ${limit(n / 100, 1000).toFixed(1)} times. It never gets better than ${100 / n} times.`,
          (n) => ({
            art: 'columns' as const,
            unit: '×',
            say: 'How many times as quick as one person',
            bars: [
              ['4 people', limit(n / 100, 4).toFixed(1)],
              ['16', limit(n / 100, 16).toFixed(1)],
              ['1,000', limit(n / 100, 1000).toFixed(1)],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'One law, and its cheerful sister',
        `Gene Amdahl pointed this out in 1967, and that’s why it’s called [[Amdahl’s law]]. It sounds sad: whatever you do, the scissors win.

But it assumes that you always do the same work, only quicker. In 1988, John Gustafson turned the question around. If you suddenly have a hundred people, you don’t sew thirty costumes in a few minutes. You put on a bigger show. The cutting stays about the same, and the part that can be shared grows. That’s why weather forecasts don’t come out earlier than twenty years ago. They’ve become more precise.`,
        versus(
          'Amdahl asks: same show; more people; how much sooner?',
          'Gustafson asks: same evening; more people; how much bigger?',
        ),
      ),
      page(
        'What else holds people up',
        `The scissors are only one reason why ten people aren’t ten times as quick. Tap the others. You know most of them already.`,
        parts(
          'grid',
          'Waiting for one thing=A lock, a file, a single connection. Hold it as briefly as you can.|Unequal pieces=One of them has the king’s coat, and the others have been done for an hour.|Getting started=Giving out the work takes time. It’s not worth it for a button.|Boxes on the road=Two cores write to the same 64 bytes. You met that in the last unit.|Too little work=If there are only six costumes, person seven to ten have nothing to do.',
        ),
        1,
      ),
    ],
    [
      page(
        'Measure before you hire',
        `You don’t have to guess where your scissors are. Run the same job with one thread, then with two, four and eight, and write down the times. At first, the line goes up nicely. Then it bends. From there on, more threads only cost memory.

Then don’t look at the threads, look at what they wait for. Make that shorter, cut it in two, or do it beforehand. After that, measure again: now something else is the slowest, and that’s a good sign.`,
        lines('perfect:1 2 3 4 5 6 7 8|yours:1 1.9 2.7 3.3 3.7 3.9 4 4', 'threads', 'times as quick'),
      ),
    ],
  ),
  1855: lesson(
    [
      page(
        'Two numbers for every plan',
        `For the king’s costume, somebody has to measure first. Then hat, coat, shoes and beard can be made at the same time, and in the end, everything is put on. How long does that take with as many helpers as you like?

Two numbers tell you nearly everything. The first is all minutes added up, and it’s called [[work]]. The second is the longest string of jobs that have to come one after another, and it’s called [[span]]. Nobody is quicker than the span, not even with a hundred people.`,
        wire(
          'Measure:0:1|Hat:1:0|Coat:1:1|Shoes:1:2|Beard:1:3|Dress:2:1',
          '0>1 10 min|0>2 10 min|0>3 10 min|0>4 10 min|1>5 60 min|2>5 40 min|3>5 30 min|4>5 20 min',
          [0, 1, 5],
        ),
      ),
      page(
        'One, two, three, enough',
        `Work is 180 minutes here, and the span is 90: measuring, the hat, dressing. Let’s add people one by one.`,
        dial(
          'People',
          '1|2|*3|6',
          (n) =>
            `With {}, the king is ready after **${{ 1: 180, 2: 110, 3: 90, 6: 90 }[n]} minutes**. ${{ 1: 'That’s all the work, one after the other.', 2: 'Both have something to do nearly all the time.', 3: 'Now the longest string decides.', 6: 'Three of them only watch the hat grow.' }[n]}`,
          (n) =>
            shifts(
              {
                1: 'Ivo:0-10 ;10-70* hat;70-110 coat;110-140 shoes;140-160 beard;160-180 dress',
                2: 'Ivo:0-10 ;10-70* hat;70-90 beard;90-110 dress|Mara:0-10? ;10-50 coat;50-80 shoes',
                3: 'Ivo:0-10 ;10-70* hat;70-90 dress|Mara:0-10? ;10-50 coat;50-70 beard|Pim:0-10? ;10-40 shoes',
                6: 'Ivo:0-10 ;10-70* hat;70-90 dress|Mara:0-10? ;10-50 coat|Pim:0-10? ;10-40 shoes|Bo:0-10? ;10-30 beard|Ada:0-90? |Ben:0-90? ',
              }[n]!,
              'min',
              '',
              '',
              190,
            ),
        ),
      ),
    ],
    [
      page(
        'A promise that’s hard to believe',
        `You’d think that you need a clever plan for this: who does what, and when? The surprise is that you hardly do. There’s just one rule: as long as there’s a job that can be done, nobody sits around.

If you keep to it, it never takes longer than the shared work plus the longest string. That means it’s at most twice as long as the best plan in the world. It’s why the thread pools in your language get along without a master plan. They only have to keep everybody busy.`,
        formula('Time:at most|=|Work ÷ people:shared|+|Span:the longest string'),
      ),
      page(
        'Not too fine, please',
        `Small pieces are easier to spread. But every piece costs something: you have to give it out and collect it again. Say one second of work, four people, and a tenth of a millisecond for each piece.`,
        dial(
          'Pieces',
          '1|10|*100|100000',
          (n) => {
            const ms = Math.ceil(n / 4) * (1000 / n + (n > 1 ? 0.1 : 0))
            return `Cut into {} ${n === 1 ? 'piece' : 'pieces'}, it takes **${Math.round(ms).toLocaleString('en-US')} milliseconds**. ${{ 1: 'Three people have nothing to do.', 10: 'Two people get three pieces, and two only get two.', 100: 'That’s close to the best you can get with four people.', 100000: 'Now they mostly hand out paper slips.' }[n]}`
          },
          (n) => ({
            art: 'columns' as const,
            unit: ' ms',
            say: 'One second of work for four people',
            bars: [
              ['Best possible', '250'],
              ['This way', String(Math.round(Math.ceil(n / 4) * (1000 / n + (n > 1 ? 0.1 : 0))))],
            ],
          }),
        ),
      ),
    ],
    [
      page(
        'Do these two at the same time',
        `In code, such a plan often looks surprisingly simple. You write a function that splits its work into two halves, starts both, waits for both, and puts the results together. Each half does the same again, until the pieces are small enough. It’s called [[fork and join]].

You never say how many threads there are. You only say what may happen at the same time. The library decides the rest while it runs, on your phone with six cores as well as on a server with ninety-six.`,
        code(
          'fn guests(rows) {\n    if rows.len() < 1000 { return count(rows); }\n    let (left, right) = halves(rows);\n    let (a, b) = join(|| guests(left), || guests(right));\n    a + b\n}',
          [3],
        ),
      ),
    ],
  ),
  1856: lesson(
    [
      page(
        'Fair isn’t the same as even',
        `Bo wants to be fair and gives each of the four a pile with the same number of costumes. Six hours later, three people are done. Ivo is still sitting there, because Ivo’s pile had the dragon in it, and a dragon has four hundred scales.

You often can’t know in advance how long something takes. One photo is large, one customer has 9,000 orders, one search goes deep. A plan that’s made once at the beginning is then as slow as its unluckiest pile.`,
        shifts(
          'Ivo:0-3 fox;3-12! dragon|Mara:0-2 owl;2-5 king;5-12? |Pim:0-3 fox;3-6 king;6-12? |Bo:0-2 owl;2-4 owl;4-12? ',
          'h',
          '12 Finally',
          '',
          13,
        ),
      ),
      page(
        'From which end?',
        `If you have nothing to do, you take something from somebody’s pile. This is called [[work stealing]]. Everybody works at the top of their own pile. Where should a guest reach in?`,
        flip(
          'At the top=You get what Ivo has just put down: a small piece, still warm. It’s gone in a minute, and you’re standing there again. And your hands keep meeting Ivo’s.',
          'At the bottom=There lie the oldest pieces, and they’re the largest, because nobody has cut them up yet. You’re busy for a long time, and Ivo doesn’t even notice.',
          strip('32|16|8|4|2|1', [5], 'bottom|||||top'),
          strip('32|16|8|4|2|1', [0], 'bottom|||||top'),
        ),
      ),
    ],
    [
      page(
        'Only those without work ask around',
        `What’s so clever about it? As long as everybody’s busy, nobody talks to anybody. There’s no boss who gives out work, and no shared pile where everyone queues up. Only when somebody runs dry do they look at a random neighbor’s pile. The larger the pieces, the less often that happens.

That’s why so many tools work this way: Java’s fork/join pool, the libraries Rayon and Tokio in Rust, and Go for all of its goroutines. Go even takes half of the other one’s pile at once.`,
        wire('Ivo:0:0|Ivo’s pile:1:0|Mara:2:0', '0>1 top|2>1 bottom, now and then', [1]),
      ),
      page(
        'Four ways to give out work',
        `Every parallel loop has to choose one of these, and many let you decide. It depends on how different the pieces are.`,
        choose(
          'all at the beginning|one at a time|in small packs|by stealing',
          [
            'Given out {}: costs nothing, and it’s perfect if all pieces take equally long. One dragon ruins it.',
            'Given out {}: always balanced. But for a million tiny pieces, everybody queues up at the counter.',
            'Given out {}: ten or a hundred pieces per visit. That’s good enough surprisingly often.',
            'Given out {}: the best choice if pieces split into new pieces, and nobody knows how many.',
          ],
          (i) => ({
            art: 'columns' as const,
            unit: '',
            say: 'Visits to the counter for 1,000 pieces and 4 people, roughly',
            bars: [
              ['Beginning', '4'],
              ['One by one', '1000'],
              ['Packs of 20', '50'],
              ['Stealing', '30'],
            ].slice(0, i + 1) as [string, string][],
          }),
        ),
      ),
    ],
    [
      page(
        'Please don’t fall asleep here',
        `One thing doesn’t go well with it: jobs that wait. If somebody takes a piece and then stands at the phone for ten seconds, a core has nothing to do, and the pool doesn’t know why. It has as many threads as there are cores, and it expects each of them to work.

So give waiting jobs a place of their own. In Java, there’s a separate pool for it. In Rust’s Tokio, you say \`spawn_blocking\`. And in Go, the scheduler notices many such cases by itself and puts another thread in place.`,
        talk(
          'Pim: I’m waiting for the shoemaker to call back.|Bo: On one of our four chairs?|Pim: Yes, why?|Bo: Because three costumes are waiting for a chair.',
        ),
      ),
    ],
  ),
  1857: lesson(
    [
      page(
        'Everybody wants to write the total',
        `The evening is over, and Bo wants to know how much money there is in sixteen boxes. Eight people help. If all of them add to the same slip of paper, they need a crown for it, and then they’re exactly as quick as one person.

So nobody touches a shared slip. Two boxes are added up, and there are eight sums. Then two sums each, and there are four, then two, then one. It’s like a tournament: pairs meet, one result goes on. This is called a [[reduction]], and it takes four rounds.`,
        twig('(73 (37 (19 10 9) (18 8 10)) (36 (16 10 6) (20 10 10)))', '73'),
      ),
      page(
        'Twice as many, one more round',
        `The number of rounds grows very slowly, and that’s the real treasure here. Provided there are enough people, of course.`,
        dial(
          'Numbers',
          '16|*1024|1048576',
          (n) =>
            `For {} numbers, one person needs **${(n - 1).toLocaleString('en-US')} steps**, one after the other. A tournament is over after ${Math.log2(n)} rounds.`,
          (n) =>
            formula(`${(n - 1).toLocaleString('en-US')}:steps alone|→|${Math.log2(n)}:rounds together`),
        ),
      ),
    ],
    [
      page(
        'When is that allowed?',
        `One person adds from left to right. The tournament puts the brackets differently: (a + b) + (c + d). So the result has to be the same no matter where the brackets are. For adding, multiplying, the largest and the smallest, that’s true. For subtracting and averages, it isn’t.

And there’s a trap: with decimal numbers, a computer rounds after every step. So even a plain sum can differ in the last digit, depending on how the work was split. If your test compares it exactly, it will fail on some days and pass on others.`,
        code('(0.1 + 0.2) + 0.3   // 0.6000000000000001\n0.1 + (0.2 + 0.3)   // 0.6', [0]),
      ),
      page(
        'Where does my group sit?',
        `Groups of 3, 1, 4 and 2 guests come in. Each one needs to know at which seat it ends. That looks like something you can only do one after another. It isn’t.`,
        walk(
          'The groups=3, 1, 4 and 2 guests. Everybody starts at the same time.|First round=Each one adds what the neighbor on the left has: 3, 3 + 1, 1 + 4, 4 + 2.|Second round=Now each one adds what’s two places to the left: 3, 4, 3 + 5, 4 + 6.|Done=3, 4, 8, 10. The third group knows that it ends at seat 8. With a thousand groups, it takes ten rounds.',
          (i) =>
            strip(
              ['3|1|4|2', '3|4|5|6', '3|4|8|10', '3|4|8|10'][i],
              [[], [1, 2, 3], [2, 3], [2]][i],
              [
                'guests',
                'my left neighbor added',
                'two places to the left added',
                'last seat of each group',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The same trick, much bigger',
        `That last one is called a [[prefix sum]], and graphics chips use it all the time to give thousands of threads a place to write.

Reductions are everywhere too. When a database adds up a year of sales, each thread takes some of the rows and reports a sum and a count. In 2004, Google described MapReduce: thousands of computers count something, each for itself, and then the results are combined. The question is always the same one. What does each piece have to report so that the pieces fit together?`,
        table(
          'You want,Each piece reports/The total,a sum/The average,a sum and a count!!/The three largest,its own three largest!!/Different visitors,a list and not a number',
        ),
      ),
    ],
  ),
  1858: lesson(
    [
      page(
        'Eight cores, so eight threads?',
        `It’s the most common answer, and for painting pictures, it’s right. A thread that only computes keeps its core busy all the time. A ninth one would have to share.

But most programs don’t paint. They ask a database, read a file, wait for a payment. In that time, the thread does nothing, and its core could work for somebody else. If a job computes for 10 milliseconds and waits for 20, one core can take care of three threads, and nobody gets in anybody’s way.`,
        shifts(
          'A:0-10 work;10-30? waits;30-40 work;40-60? waits|B:0-10? ;10-20 work;20-40? waits;40-50 work;50-60? |C:0-20? ;20-30 work;30-50? waits;50-60 work',
          'ms',
          '',
          'Three threads on one core',
          61,
        ),
      ),
      page(
        'A rule of thumb',
        `Take the number of cores and multiply it by “1 plus waiting divided by computing”. Say you have eight cores, and each job computes for 10 milliseconds.`,
        dial(
          'Milliseconds of waiting',
          '0|10|*90|990',
          (n) =>
            `If each job also waits for {} milliseconds, you need about **${(8 * (1 + n / 10)).toLocaleString('en-US')} threads** to keep all cores busy. ${{ 0: 'That’s one for each core.', 10: 'Half of the time, somebody waits.', 90: 'It sounds like a lot, but most of them are asleep.', 990: 'At this point, think of the event loop from unit 5.' }[n]}`,
          (n) =>
            formula(`8:cores|×|${1 + n / 10}:1 + waiting ÷ computing|=|${8 * (1 + n / 10)}:threads`),
        ),
      ),
    ],
    [
      page(
        'The line has only moved',
        `Let’s say your database can answer 40 questions at once, and each one takes 100 milliseconds. That’s 400 per second, and no more. If you give your program 200 threads, 160 of them stand in line. You don’t see that line anymore, but it’s there, and everybody waits longer.

There’s a neat rule that connects the three numbers. It’s called [[Little’s law]]: the number of people inside is the number that arrive per second, times the seconds that each one stays. If you know two of them, you know the third.`,
        formula('40:at once|=|400:per second|×|0.1 s:for each'),
      ),
      page(
        'One pool or two?',
        `In the same program, there are quick questions and slow reports. Ten threads are plenty for both, until the end of the month.`,
        flip(
          'One pool for everything=On the last of the month, ten people want their report. All ten threads are busy for a minute, and a customer who only wants to log in waits outside.',
          'A pool for each=Three threads for reports, seven for quick questions. The reports take longer that day. But logging in is as quick as ever.',
          waffle('Reports:10'),
          waffle('Reports:3|Quick questions:2|Free:5'),
        ),
        1,
      ),
    ],
    [
      page(
        'Or without counting at all',
        `Threads used to be heavy, and that’s why people counted them so carefully. Today, some languages have threads that weigh next to nothing: goroutines in Go, or virtual threads in Java since version 21. You can start a hundred thousand of them and forget about the pool.

But don’t forget the other side. The database still takes only 40 at once. So you don’t limit your threads anymore, you limit the thing that’s scarce: with a semaphore, just like the three lanterns in unit 4.`,
        cheat(
          'How many threads?',
          'Only computing: as many as there are cores|A lot of waiting: cores × (1 + waiting ÷ computing)|Nearly only waiting: light threads or an event loop|Scarce other side: a semaphore with its number|Not sure: measure, then change one thing',
        ),
      ),
    ],
  ),
  1859: lesson(
    [
      page(
        'Why it never happens to you',
        `Your test has run a thousand times, and it’s always been green. But on your quiet laptop, both threads start at the same moment, each on a core of its own, and take the same path every time. You haven’t tried a thousand orders. You’ve tried one of them, a thousand times.

On the evening of the premiere, the computer is hot, forty other programs are running, and somebody closes the lid. Then the threads take a path that nobody has ever seen. So don’t ask how often you’ve tested. Ask how many different orders you’ve seen.`,
        compare(
          'A thousand times the same=Green, green, green. You know a lot about one order.',
          'A thousand different ones=Now one of them is red, and that’s what you’ve been looking for.',
          strip('1|1|1|1|1|1', []),
          strip('1|2|3|4!|5|6', [3]),
        ),
      ),
      page(
        'Four ways to look',
        `None of them finds everything, so people combine them. Tap each one to see what it’s good at, and what it misses.`,
        parts(
          'grid',
          'Shake it=Put small random pauses in, use more threads than cores, and let it run all night. It’s cheap, and it’s luck.|Look for missing knots=A race detector finds two uses of the same thing that nothing puts in order, even if the run was fine. It can’t see that you looked and took in two separate steps.|Try the orders=You decide who goes next, not the system. Then you can try one order after the other, and none of them twice.|Think of a rule=Write down what always has to be true, and check it at every step. Without that, the other three don’t know what’s wrong.',
        ),
      ),
    ],
    [
      page(
        'Mistakes are simpler than they look',
        `There are far too many orders to try them all. But do you need to? In 2008, researchers looked closely at 105 real bugs from large programs like MySQL, Apache and Mozilla. For 92 percent of them, the right order of at most four steps was enough to make them appear.

So most bugs only need one or two switches at the wrong moment, and not twenty. That’s good news: begin with the orders in which hardly anybody is interrupted. There are few of them, and that’s where most of the mistakes are.`,
        waffle('At most four steps:92|More:8'),
      ),
      page(
        'Few switches, few orders',
        `Two threads with the same number of steps. How many orders are there in all, and how many with only a single interruption?`,
        dial(
          'Steps for each of the two',
          '5|*10|20',
          (n) =>
            `With {} steps each, there are **${{ 5: '252', 10: '184,756', 20: 'over 137 billion' }[n]}** orders in all, but only ${2 * n} in which somebody is interrupted once at most.`,
          (n) =>
            formula(
              `${{ 5: '252', 10: '184,756', 20: '137 billion' }[n]}:all orders|→|${2 * n}:one switch at most`,
            ),
        ),
      ),
    ],
    [
      page(
        'When you’ve finally caught one',
        `The worst thing about these mistakes is that they’re gone when you look for them. So once you’ve caught one, hold on to it. Write down the order or the random number it started with. Then you can play the same night again, as often as you like, and see whether your repair really helps.

There’s also a kind of dice that’s made for this. It gives every thread a random rank, and only changes the ranks a few times. For such simple mistakes, one can even calculate how likely it is to find them.`,
        steps('Catch it|Write down the order|Repair it|The same night again|Then all the others'),
      ),
    ],
  ),
  1860: lesson(
    [
      page(
        'Friday, half past six',
        `The hall is filling up. Backstage, three people do three things at once: Ivo carries a puppet from the left shelf to the right, Mara carries one the other way, and Pim counts. Bo only pulls the rope if Pim says three. Yesterday, at the rehearsal, Pim said two.

Everybody has counted again, and there have always been three. So nobody has made a mistake, and still, something’s wrong. You know what to do. You’ve got half an hour.`,
        stage(
          'king:Bo:Three?|dragon:Pim:Two!|fox:Ivo:What?',
          'Half an hour before the premiere',
          0.55,
          true,
        ),
      ),
      page(
        'The plan for the next half hour',
        `It’s the same five steps for every mistake of this kind, no matter whether it’s about puppets, bank accounts or seats.`,
        walk(
          'Say the rule=“Whenever somebody looks, there are three puppets on the two shelves.” One sentence, without the word usually.|Find a bad night=Move them line by line until Pim sees something else. Write down the order.|Find the gap=Between “one less on the left” and “one more on the right”, the rule isn’t true. In this moment, nobody may look.|Repair it=Put a crown around the gap, and around everything that relies on the rule. Pim too, even though Pim only looks.|Prove it=Play the bad night again. Then play all of them.',
          (i) => strip('Rule|Bad night|Gap|Repair|Proof', [i]),
        ),
      ),
    ],
    [
      page(
        'The smallest repair that works',
        `Now you could get clever: one crown for each shelf, so that two people can work at the same time. You’ve seen what happens if they aren’t taken in the same order. With one crown, there are six possible nights, and all of them are fine. With two in the wrong order, there are 26, and in ten of them, everybody waits for everybody.

So begin with the simple repair. If it’s too slow one day, you’ll see it in the numbers. Then you can still split it up, and you have a rule and a test that tell you whether it’s still right.`,
        lengths(
          'One crown:0|Two, each in their own order:10',
          'nights that get stuck',
          'All possible nights, with everybody keeping to the rule.',
        ),
      ),
      page(
        'What does it look like?',
        `When something goes wrong at half past six, you don’t have time to read eight units again. Start from what you see.`,
        choose(
          'a wrong number|nothing moves|it’s slow|only sometimes',
          [
            'You see {}. Somebody looks and writes in two steps. Look for the gap, and put a lock or one single move there.',
            'You see that {}. Ask every thread what it’s waiting for, and draw the arrows. If they form a circle, it’s a deadlock. If not, somebody’s missed a call.',
            'You see that {}. Don’t count the threads, look at what they wait for: a lock, a shared box of memory, or the other side.',
            'It happens {}. Be glad that you know about it. Write down the rule, shake it, and try orders with few switches.',
          ],
          (i) =>
            note(
              'Where to look again',
              [
                'Unit 1: gaps|Unit 2: locks|Unit 7: single moves',
                'Unit 3: circles|Unit 4: calls',
                'Unit 2: stripes|Unit 7: boxes|Unit 8: the scissors',
                'Unit 1: orders|Unit 8: the bad night',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'After the show',
        `Applause. The curtain went up at seven, with three puppets, and it would have gone up in every other order too. In 56 lessons, you’ve got from a wrong number on a wall to that sentence.

If you only take one thing home, take this: threads don’t make mistakes, gaps do. Share less. What you have to share, protect. What you’ve protected, write down as a rule. And when somebody says that it’s always worked, ask them how many orders they’ve tried.`,
        cheat(
          'The whole course in eight lines',
          'Who goes first?: one bad order is enough|A crown: one at a time|Knots: always in the same order|Cues: call, and check again|One alone: never stand still|Letters: give it away|Under the stage: written isn’t visible|Many hands: look for the scissors',
        ),
      ),
    ],
  ),
} as Record<number, Told>
