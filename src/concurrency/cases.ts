import { money, n0, nice, per, type Case } from '../interview/model.ts'
import {
  cheat,
  code,
  columns,
  knots,
  mock,
  runs,
  shifts,
  sim,
  strip,
  table,
  term,
  wire,
} from '../read/model.ts'

const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
const time = (s: number) =>
  s < 1e-6
    ? round(s * 1e9) + ' ns'
    : s < 1e-3
      ? round(s * 1e6) + ' µs'
      : s < 1
        ? round(s * 1000) + ' ms'
        : s < 90
          ? round(s) + ' s'
          : s < 5400
            ? round(s / 60) + ' min'
            : s < 172800
              ? round(s / 3600) + ' h'
              : s < 6.3e7
                ? n0(s / 86400) + ' days'
                : s < 3e10
                  ? n0(s / 31557600) + ' years'
                  : 'over 1,000 years'
const room = (bytes: number) =>
  bytes < 1e6
    ? round(bytes / 1e3) + ' KB'
    : bytes < 1e9
      ? round(bytes / 1e6) + ' MB'
      : bytes < 1e12
        ? round(bytes / 1e9) + ' GB'
        : round(bytes / 1e12) + ' TB'
const large = (n: number) => (n < 1e6 ? n0(n) : round(n / 1e6) + ' million')

// Eight interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'A gift card that paid twice',
    brief:
      'We run 900 coffee shops. People put money on gift cards, and in the app, they can move it from one card to another. Yesterday, somebody showed us three cards with $5 each. A minute later, there were $20 on them. How did that happen, and what do you change?',
    aim: 'Do you find the gap between looking and writing? And do you close it where the money is, and not in one of twelve programs?',
    asks: [
      [
        'What exactly happens when I move $5?',
        'The server reads both cards, checks if there’s enough, calculates, and writes both new amounts.',
        'Look, think, write. If two of these run at the same time, both see the $5, and both give it away.',
      ],
      [
        'How long is it from reading to writing?',
        'About 40 milliseconds. We ask the fraud service in between.',
        'That’s a gap you can drive a truck through. The slow question has to come before it, not in the middle.',
      ],
      [
        'How many servers do you have?',
        'Twelve. They all use the same database.',
        'So a lock inside the program doesn’t help. Each server would have its own.',
      ],
      [
        'Can you see what happened to a card last week?',
        'No. We only store how much is on it now.',
        'Then nobody can say how often this has happened. We need a list of all moves, and not only the last amount.',
      ],
    ],
    dials: [
      { name: 'Moves a day', min: 1000, max: 1000000, step: 1000, start: 200000 },
      { name: 'Milliseconds from reading to writing', min: 1, max: 500, step: 1, start: 40 },
      { name: 'Double taps in 1,000 moves', min: 0, max: 50, step: 1, start: 3 },
      { name: 'Dollars for each move', min: 1, max: 200, step: 1, start: 15 },
    ],
    math: ([moves, gap, taps, dollars]) => {
      const twice = (moves * taps) / 1000,
        hits = twice * (gap / 1000)
      return [
        ['Double taps a day', n0(twice)],
        ['The second one lands in the gap', per(gap / 10)],
        ['Paid twice, each day', round(hits)],
        ['Lost in a year', money(hits * dollars * 365)],
      ]
    },
    say: ([moves, gap, taps, dollars]) => {
      const hits = ((moves * taps) / 1000) * (gap / 1000),
        year = hits * dollars * 365
      return hits < 0.05
        ? 'By accident, that hardly ever happens. But somebody who knows about it can send two requests at the same moment, as often as they like. So we close it anyway.'
        : year < 50000
          ? `That’s ${money(year)} a year, only from people who tapped twice by accident. A shorter gap makes it rarer. It doesn’t make it right.`
          : `${money(year)} a year, and that’s without anybody doing it on purpose. I assume that the second tap comes at some moment within one second. I’d stop moves between cards today and switch them on again when the gap is closed.`
    },
    plan: wire(
      'App:0:0|Server:1:0|Card database:2:0|List of moves:3:0|Fraud check:1:1|Nightly check:3:1',
      '0>1 $5, request a81f|1>2 only if there’s enough|2>3 one line per move|1>4 before, not in between|3>5 does it add up?',
      [2],
    ),
    steps: [
      [
        'Look and take in one move',
        'I’d leave the decision to the database, in a single statement: take $5 off this card, but only where there are still $5 on it. If it says “no row changed”, there wasn’t enough. Both cards change in one transaction, or neither does. And we always start with the smaller card number, so that two moves in opposite directions can’t block each other.',
        3,
        2,
      ],
      [
        'Write down every move',
        'Each move becomes a line in a list, and nobody ever changes a line. The app gives each request a number, and the list accepts every number only once. If somebody’s in a tunnel and the app asks again, the second request gets the same answer as the first. It doesn’t move anything.',
        4,
        3,
      ],
      [
        'Nothing slow in the middle',
        'The fraud service is asked first. Only then does the transaction start, and it takes about a millisecond. At night, a small program adds up all lines and compares the sum with the amounts on the cards. If one cent is missing, I want to know it the next morning, and not from a customer.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'UPDATE cards SET cents = cents - 500\nWHERE id = 71 AND cents >= 500;\n-- 1 row:  go on with card 72\n-- 0 rows: not enough, stop here',
        [1],
      ),
      table('Request,From,To,Amount/a81f,71,72,$5.00/a81f again,71,72,refused!!/b20c,72,73,$5.00'),
      shifts(
        'Before:0-1 ;1-41! asks the fraud service;41-42 |After:0-40* asks the fraud service;40-41 ',
        'ms',
        '',
        'Red: everybody else can still see the old amount',
        42,
      ),
    ],
    twists: [
      {
        name: 'Just put a lock around it',
        ask: 'One of us says: put a lock around the function, and we’re done by lunch.',
        weak: 'Good idea. Then only one of them can be in there.',
        strong:
          'Only one per server. We have twelve of them, and each has its own lock. The two requests can easily end up on two different servers, and then it’s like a room with twelve doors and a key for each. If it’s a lock, then one that all twelve can see: the row in the database. That’s exactly what the statement uses.',
        at: [1, 2],
        look: runs('Server 1:read think write -|Server 2:- read think write', [1]),
      },
      {
        name: 'Three thousand coffees',
        ask: 'A company has one card for its 3,000 employees. At eight in the morning, they all want a coffee.',
        weak: 'A database can take 3,000 requests.',
        strong:
          'On 3,000 different rows, yes. Here, everybody wants the same one, and only one can change it at a time. At five milliseconds each, the last person waits for 15 seconds. First, I’d get it down to one millisecond. If that’s not enough, the card gets ten parts with a tenth of the money each, and every payment picks one. If a part is empty, it tries the next.',
        at: [2],
        look: columns(
          '5 ms each:15|1 ms each:3|1 ms, ten parts:0.3',
          ' s',
          'How long the last of 3,000 people waits',
        ),
      },
      {
        name: 'Who else has done it?',
        ask: 'Our boss wants to know how many people have already used this.',
        weak: 'We look for cards with a lot of money on them.',
        strong:
          'The cards don’t say it. But the web servers have logs. I’d look for two moves from the same card within 40 milliseconds. Then I’d compare for all cards: money loaded, minus money spent, minus what’s left. The difference is the damage. Most of these people only tapped twice. And whoever reported it should get a thank-you and a year of coffee, and no letter from a lawyer.',
        at: [3, 5],
        look: table(
          'All cards together,Million dollars/Loaded,8.412/Spent,5.961/Should be left,2.451/Is left,2.468!!',
        ),
      },
    ],
    more: [
      [
        'Would it be enough to set the database to “serializable”?',
        'It would refuse one of the two, and then we have to try that one again. So yes, if the program does that everywhere. I like the condition in the statement better, because everybody can see it. For more complicated rules, I’d use both.',
      ],
      [
        'How do you test this?',
        'Fifty requests at the same time, for one card with $5. After that, exactly one move has worked, and the sum is the same as before. I’d run this test against the old version first. If it doesn’t fail there, the test is no good.',
      ],
      [
        'What if the database goes down between the two cards?',
        'Then neither of them has changed. That’s the promise of a transaction. The app doesn’t know if it worked, so it asks again with the same request number, and gets an honest answer.',
      ],
    ],
    sheet: cheat(
      'Money that moves',
      'Gap: Look, think, write|One move: Take only if there’s enough|Where: In the database, for all servers|Request number: Counts only once|List: Lines are added, never changed|Slow things: Before the transaction|At night: Does it add up?',
    ),
    model: sim(
      'luckystreak',
      {},
      'Find a gap where *99%* of all test runs with 1,000 moves look fine. What happens with ten million moves?',
      'calm>=99 storm>=99 season>=10000000',
    ),
  },
  {
    title: 'Faster computer and slower shop',
    brief:
      'Our online shop keeps its prices in memory, in one big table with a lock around it. With 8 cores, that was quick. Now we’ve bought a computer with 64 cores, and the shop has become slower. Nobody understands it. What’s going on?',
    aim: 'Do you ask what happens while the lock is held? And do you know what makes a lock expensive, even if it’s only held for a moment?',
    asks: [
      [
        'What does a page do while it has the lock?',
        'It looks up the price. If it’s not there, it asks the database and puts it in.',
        'So sometimes, 63 cores wait for a database. That’s the first thing to change, before anything clever.',
      ],
      [
        'How long do these two take?',
        'Looking up takes 2 microseconds. Asking the database takes 20 milliseconds.',
        'That’s ten thousand times as long. One missing price costs as much as ten thousand others.',
      ],
      [
        'How often does a price change?',
        'We ask for 400,000 prices a second and change about ten.',
        'Nearly everybody only wants to look. That opens other doors than a simple lock.',
      ],
      [
        'May a price be a little old?',
        'Up to a minute. In the cart, we always ask the database.',
        'Then we can get a new price before the old one expires, while the shop still shows the old one.',
      ],
    ],
    dials: [
      { name: 'Prices a second', min: 10000, max: 5000000, step: 10000, start: 400000 },
      { name: 'Microseconds with the lock', min: 0.1, max: 20, step: 0.1, start: 2 },
      { name: 'Cores', min: 1, max: 128, step: 1, start: 64 },
      { name: 'Locks', min: 1, max: 256, step: 1, start: 1 },
    ],
    math: ([asks, micro, cores, locks]) => [
      ['Each lock is taken', per(Math.min(100, (asks * micro) / 1e4 / locks))],
      ['Fits through at most', large((Math.min(cores, locks) * 1e6) / micro) + '/s'],
      ['Can work at the same time', n0(Math.min(cores, locks)) + ` of ${n0(cores)} cores`],
      ['Arrive while one asks the database', n0(asks * 0.02)],
    ],
    say: ([asks, micro, cores, locks]) => {
      const busy = (asks * micro) / 1e6 / locks
      return busy >= 1
        ? 'More arrives than fits through. The line gets longer and longer, and more cores can’t change that. They only stand in it.'
        : busy > 0.5
          ? `The lock is taken ${per(busy * 100)} of the time. That sounds as if there’s room left, but nearly everybody finds it closed. And it only takes a few missing prices to fill it up.`
          : locks >= cores
            ? 'With as many locks as cores, two of them hardly ever want the same one. Now it’s the most popular price that decides.'
            : 'The lock itself is fine now. I’d still never ask the database while I’m holding it.'
    },
    plan: wire(
      'Shop page:0:0|Price table:1:0|“I’m asking”:1:1|Database:2:1|Drawers:2:0|Refresher:3:0',
      '0>1 how much is it?|1>2 not there|2>3 one question for all|1>4 name → drawer|5>4 a new one in time|5>3 before it’s old',
      [2],
    ),
    steps: [
      [
        'Put the lock down before you ask',
        'Look with the lock, put it down, then ask the database. But now a thousand pages can miss the same price at once, and a thousand questions go out. So the first one leaves a note: “I’m asking.” Everybody else waits for that one answer, without holding anything. In Go, there’s a ready-made package for this. It’s called singleflight.',
        4,
        3,
      ],
      [
        '64 drawers instead of one',
        'The name of the product decides which drawer its price is in, and each drawer has its own lock. Two pages only meet if they want something from the same drawer. I wouldn’t write that myself. Most languages have a table like this ready to use, such as ConcurrentHashMap in Java.',
        5,
        4,
      ],
      [
        'A new price before the old one expires',
        'A price is good for a minute. After 50 seconds, the refresher gets a new one, and until it’s there, pages show the old one. So popular prices never go missing. It also spreads the work: not all prices expire at the same second, because each one gets a few random seconds on top.',
        6,
        6,
      ],
    ],
    looks: [
      code(
        'with lock:\n    if name in prices:\n        return prices[name]\n    answer = asking.get(name) or ask_database(name)\nreturn answer.wait()      # without the lock',
        [4],
      ),
      columns(
        'One lock:0.5|8 locks:4|64 locks:32',
        ' million',
        'Prices a second that fit through at most, at 2 µs each',
      ),
      runs('Old price:9.99 9.99 9.99 9.99 -|Refresher:- - asks asks -|New price:- - - - 8.49', [4]),
    ],
    twists: [
      {
        name: 'Only three times as quick',
        ask: 'Now we have 64 locks. We expected 64 times as much, and we got three times.',
        weak: 'Then we take 1,024 locks.',
        strong:
          'I’d measure where the cores wait. I have three suspects. A lot of pages want the same product, so they all meet at one drawer. Or the locks are next to each other in memory, and several share a block of 64 bytes. My favorite is the third: a harmless little counter for “found” and “not found” that all 64 cores write to, for every price.',
        at: [4],
        look: table(
          'Suspect,How it shows/one product,one lock is busy and 63 aren’t/neighbors in memory,better with 64 bytes between them/one counter for all,better as soon as it’s gone!!',
        ),
      },
      {
        name: 'New prices at midnight',
        ask: 'For the big sale, all 200,000 prices change at midnight. Last year, we emptied the table, and the shop was down for ten minutes.',
        weak: 'We do it at three in the morning.',
        strong:
          'An empty table sends everybody to the database at once. I’d fill a second table next to the old one, before midnight and without any hurry. At midnight, one single move turns the sign from the old table to the new one. Whoever’s still reading in the old one finishes there. Nobody waits, and nobody sees half of the new prices.',
        at: [1, 3],
        look: strip('old|old|old|new|new|new', [3], '23:57|||0:00'),
      },
      {
        name: 'Readers and writers',
        ask: 'Somebody suggests a lock where many can read at the same time. We hardly ever write.',
        weak: 'Perfect. That’s what it’s made for.',
        strong:
          'It sounds perfect. But everybody who reads has to sign in and sign out, and all 64 cores write that on the same note. If reading takes 2 microseconds, they spend most of the time passing the note around. Such a lock pays if people look for a long time. For quick looks, I’d take drawers, or a table that nobody ever changes, only replaces.',
        at: [1, 4],
        look: table(
          'You look for,Drawers,Many readers/a microsecond,good!!,crowded at the note/ten milliseconds,good,good!!/a second,somebody’s blocked,good!!',
        ),
      },
    ],
    more: [
      [
        'What if the one who’s asking falls over?',
        'Then everybody who waits for the note would wait forever. So the note always gets an answer, even if it’s “that didn’t work”. And after a second, the next one is allowed to ask.',
      ],
      [
        'Why not a table of its own for each core?',
        'Then nobody shares anything, and that’s wonderful for a small table. For 200,000 prices, it’s 64 times the memory and 64 times the questions to the database. I’d do it for the hundred most popular ones, if I had to.',
      ],
      [
        'Why was it better with 8 cores?',
        'With 8, there were never more than 7 in line. And each time the lock changes hands, its block of memory travels from one core to another. With 64 cores on two chips, that way is longer. So the same lock costs more on the bigger computer.',
      ],
    ],
    sheet: cheat(
      'One table, many cores',
      'First: What happens with the lock held?|Slow things: Never while holding it|Same question: One asks, the others wait|Drawers: A lock for each|Expiring: Get the new one early|All at once: A second table, then turn the sign|Still slow: Look for a shared counter',
    ),
    model: sim(
      'stripes',
      {},
      'Hand out the keys so well that each one gets exactly a quarter: *25%* for the busiest.',
      'busiest<=25',
    ),
  },
  {
    title: 'It freezes every other Tuesday',
    brief:
      'Our program moves money between bank accounts. About every two weeks, mostly on a Tuesday, it stands still. There’s no error, the computer isn’t busy, and nothing moves. Somebody restarts it, and it’s fine again. We’ve been living with this for a year. Can you help?',
    aim: 'Do you ask who’s waiting for whom, or do you only restart it more quickly? And can you prove that it’s gone without waiting for two Tuesdays?',
    asks: [
      [
        'What’s different on Tuesdays?',
        'Two large companies pay their people. That’s a lot of moves in both directions.',
        'Both directions, that’s the word. If A pays B while B pays A, each could be holding what the other one needs.',
      ],
      [
        'What are the threads doing when it stands still?',
        'Nobody’s looked. When that happens, everybody only wants it to run again.',
        'So next time, first a photo of all threads, then the restart. It takes two seconds and is worth a year of guessing.',
      ],
      [
        'Which locks does a move take?',
        'First the account that pays, then the one that gets the money.',
        'There’s the circle. The order depends on the direction, and it should depend on nothing at all.',
      ],
      [
        'Who else locks accounts?',
        'At night, the program for interest. It takes a branch, and then all of its accounts.',
        'Then it has to follow the same order. One stranger who doesn’t is enough.',
      ],
    ],
    dials: [
      { name: 'Moves a second', min: 10, max: 20000, step: 10, start: 500 },
      { name: 'Microseconds between the two locks', min: 1, max: 20000, step: 1, start: 1000 },
      { name: 'Accounts that take part', min: 2, max: 200000, step: 2, start: 20000 },
      { name: 'Threads', min: 2, max: 500, step: 1, start: 40 },
    ],
    math: ([moves, gap, accounts, threads]) => {
      const often = (moves * moves * gap) / 1e6 / (accounts * (accounts - 1))
      return [
        ['Two block each other every', time(1 / often)],
        ['With twice as many moves, every', time(1 / often / 4)],
        ['With half the gap, every', time(2 / often)],
        ['Then all threads hang after', time((threads * accounts) / (4 * moves))],
      ]
    },
    say: ([moves, gap, accounts]) => {
      const often = (moves * moves * gap) / 1e6 / (accounts * (accounts - 1)),
        s = 1 / often
      return s > 6.3e7
        ? 'That’s once in years. It will still happen, and by then, nobody who works here will remember this conversation.'
        : s > 172800
          ? `Every ${time(s)} on average. Twice as many moves don’t make it twice as often, but four times. That’s why it likes paydays.`
          : `Every ${time(s)}. With numbers like these, you’d have found it in the first week. Fewer accounts or more moves, and two of them meet all the time.`
    },
    plan: wire(
      'Move:0:0|Smaller number first:1:0|Accounts:2:0|Interest:1:1|Photo of all threads:3:0|Who waits for whom?:3:1',
      '0>1 71 pays 12|1>2 takes 12, then 71|3>1 same rule|2>4 nothing for 10 s|4>5 draw the arrows',
      [1],
    ),
    steps: [
      [
        'One order for everybody',
        'Accounts have numbers. Whoever needs two of them takes the smaller number first, no matter who pays whom. Then nobody can wait for a smaller number while holding a larger one, and without that, the arrows can’t form a circle. It’s one line of code. The hard part is finding every place that needs it.',
        3,
        2,
      ],
      [
        'And I mean everybody',
        'The interest program takes a branch and then its accounts. So the rule is: branches before accounts, and within both, the smaller number first. I’d write this at the top of the file. Then I’d make sure that there’s only one function that locks two things, and nobody does it by hand anymore.',
        4,
        3,
      ],
      [
        'If it still happens',
        'If no move has finished for ten seconds, although some are waiting, the program takes a photo by itself: every thread, what it holds, and what it’s waiting for. Another small program draws the arrows and looks for a circle. Only then may somebody restart it. Next time, we’ll know in a minute what took us a year.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'def move(payer, payee, amount):\n    first, second = sorted([payer, payee], key=number)\n    with first.lock, second.lock:\n        payer.cents -= amount\n        payee.cents += amount',
        [1],
      ),
      table(
        'Who,Takes first,Then/A move,the smaller account,the larger account/Interest,the branch,its accounts from 1 up/A report,the branch,its accounts from 1 up',
      ),
      term(
        'photo',
        '$ threads --who-waits\npay-7    has 71   waits for 12\npay-19   has 12   waits for 71\n! a circle of 2, and 38 more behind it',
        [1, 2],
      ),
    ],
    twists: [
      {
        name: 'Why not just a timeout?',
        ask: 'Couldn’t we wait for two seconds at most, then give up and try again?',
        weak: 'Yes. Then nobody waits forever, and it’s solved.',
        strong:
          'As a safety net, yes. But both may give up at the same moment, try again, and meet again. So each needs a different, random pause. And whoever gives up has to put everything back that’s already done. The timeout only makes the freeze shorter. The order makes it impossible. I’d do both, and I’d count the timeouts. That number should be zero, and if it isn’t, I want to know.',
        at: [1],
        look: runs('71 pays 12:take wait stop pause take|12 pays 71:take wait stop pause take', [4]),
      },
      {
        name: 'Now the database complains',
        ask: 'Since last week, there’s a line in the log of the database: “deadlock detected”.',
        weak: 'Then the database has a bug.',
        strong:
          'It’s doing its job. It has found a circle and sent one of the two home. For our program, that means: this transaction never happened, so start it again from the beginning. Do we do that? And the same trick helps here: lock the rows in the order of their numbers, before changing any of them.',
        at: [2, 5],
        look: code(
          'SELECT id, cents FROM accounts\nWHERE id IN (71, 12)\nORDER BY id\nFOR UPDATE;   -- 12 first, then 71',
          [2],
        ),
      },
      {
        name: 'A lock we can’t see',
        ask: 'We use a library for messages. It calls our function when there’s something new, and in there, we lock an account.',
        weak: 'We can’t change the library, so there’s nothing we can do.',
        strong:
          'Maybe the library is holding a lock of its own while it calls us. And we call the library while we’re holding an account. There’s the circle, and half of it is in code we’ve never read. So I’d never call somebody else’s code with a lock in my hand. And in that function, I’d only put the message on a pile and leave. One of our own threads takes care of it a moment later.',
        at: [1, 3],
        look: knots(
          'Us|#Account|Library|#Inbox',
          'Us>Account has|Us>Inbox? wants|Library>Inbox has|Library>Account? wants',
          'Half of this circle is somebody else’s code',
        ),
      },
    ],
    more: [
      [
        'How can you prove that it’s gone?',
        'Not by waiting. I’d write a test with only two accounts and a thousand moves in both directions at once. The old version freezes within seconds, every time. The new one has to get through. Then I’d use a tool that notes in which order locks are taken. It complains about a wrong order even if nothing got stuck.',
      ],
      [
        'What about one big lock for all accounts?',
        'That’s a good first aid for tonight, and I’d say so. 500 moves of a millisecond each keep it busy half of the time. It’s just about enough on a normal day. On payday, it isn’t, so it can’t stay.',
      ],
      [
        'Why did one stuck pair stop everybody?',
        'Because the two are holding accounts that others need. Those wait as well, and each of them is holding something, too. At some point, all 40 threads stand in that line, and nobody’s left who could even say “sorry, please wait”.',
      ],
    ],
    sheet: cheat(
      'When nothing moves',
      'First: A photo, then the restart|Look for: Arrows in a circle|Cure: One order for everybody|Also for: Night jobs and reports|Timeouts: A net, not a cure|Strangers: Never call them with a lock|Proof: Two accounts, a thousand moves',
    ),
    model: sim(
      'doomed',
      {},
      'Lead both of them to the top right corner without getting stuck even *once*.',
      'made=1 stuck=0',
    ),
  },
  {
    title: 'The photo lab before Christmas',
    brief:
      'People send us photos, and we print calendars. Each photo gets straightened, then brightened, then printed. All year, that works. But last December, the program ate 60 GB of memory and died, and 9,000 orders were gone. Design it again, before it’s December.',
    aim: 'Do you give every line an end? And do you notice that lost orders and full memory are two different problems?',
    asks: [
      [
        'Where do the photos wait today?',
        'In a list in memory. Whoever uploads one puts it there, and the workers take them out.',
        'A list without an end, and it’s gone if the program dies. That explains both problems.',
      ],
      [
        'Which step is the slowest?',
        'Printing, with 2 seconds a photo. We have 8 printers.',
        'That’s 240 photos a minute, and no more. Everything before it only has to be as quick as that.',
      ],
      [
        'And how many arrive?',
        'On a normal day, 50 a minute. In the week before Christmas, 300.',
        'So in that week, the line grows no matter what we do. The question is where it grows, and what we tell people.',
      ],
      [
        'Is anybody in a hurry?',
        'One in ten pays extra and gets the calendar the next day.',
        'Then there has to be a second line. But the others may not wait forever because of it.',
      ],
    ],
    dials: [
      { name: 'Photos a minute', min: 1, max: 2000, step: 1, start: 300 },
      { name: 'Megabytes for each photo', min: 1, max: 100, step: 1, start: 12 },
      { name: 'Seconds to print one', min: 0.5, max: 20, step: 0.5, start: 2 },
      { name: 'Printers', min: 1, max: 64, step: 1, start: 8 },
    ],
    math: ([photos, size, seconds, printers]) => {
      const fits = (printers * 60) / seconds,
        extra = Math.max(0, photos - fits)
      return [
        ['Printed a minute, at most', round(fits)],
        ['The line grows by', extra ? round(extra) + ' a minute' : 'nothing'],
        ['In memory after 8 hours', room(extra * 480 * size * 1e6)],
        ['Printers to keep up', n0(Math.ceil((photos * seconds) / 60))],
      ]
    },
    say: ([photos, size, seconds, printers]) => {
      const extra = photos - (printers * 60) / seconds
      return extra <= 0
        ? 'The printers keep up. A few places between the stations are enough, for the moments when somebody’s a bit slower.'
        : `Each minute, ${round(extra)} photos too many. After 8 hours, that’s ${room(extra * 480 * size * 1e6)} if they all sit in memory. So they have to wait on the disk, and in memory, there may only be as many as fit on a small shelf.`
    },
    plan: wire(
      'Upload:0:0|Orders on disk:1:0|Shelf for 20:2:0|Straighten:3:0|Print:3:1|Fast lane:2:1',
      '0>1 safe before we say thanks|1>2 only if there’s room|2>3 whoever is free|3>4 a second shelf|1>5 paid extra|5>3 three times out of four',
      [2],
    ),
    steps: [
      [
        'Safe first, then say thanks',
        'An upload goes to the disk, together with a line in the list of orders. Only then does the page say thank you. In memory, there’s only the number of the order, and not the photo. If the program dies now, nothing’s gone. After the restart, it goes through the list and continues with everything that isn’t printed yet.',
        2,
        1,
      ],
      [
        'Shelves with an end',
        'Between two stations, there’s a shelf with 20 places. If it’s full, whoever wants to put something there has to wait. So the slowest station sets the pace for all others, all by itself, and there are never more than a few dozen photos in memory. In December, the line grows on the disk, where there’s room for years.',
        5,
        4,
      ],
      [
        'A fast lane that leaves some room',
        'Whoever has paid extra gets a shelf of their own. A free worker looks there first, three times out of four. The fourth time, it’s the normal shelf’s turn, even if there’s still something in the fast lane. Otherwise, a normal order could lie there until January.',
        6,
        6,
      ],
    ],
    looks: [
      mock(
        'phone',
        'h Thank you!\np Your photo is safe with us.\np 4,120 calendars are ahead of you\np It will be printed on Thursday\nbutton Get it tomorrow for $6',
      ),
      strip('full|full|full|full|-|-|-|-', [0, 1, 2, 3], 'in front||||behind'),
      table('Turn,Fast lane,Normal shelf/1,takes one,/2,takes one,/3,takes one,/4,,takes one!!'),
    ],
    twists: [
      {
        name: 'An update in December',
        ask: 'We have to install a new version, and it’s the busiest day of the year. How do you stop the program?',
        weak: 'I stop it. The orders are on the disk.',
        strong:
          'It takes nothing new from the list. Then I put a note on the shelf for each worker: “closing time”. They finish what they have in their hands and go home when they get to the note. After 30 seconds, we stop whoever’s still there. Their photos start again later. So every step has to be fine with being done twice, and the printer is asked first: have you already printed number 4711?',
        at: [1, 2, 4],
        look: strip('photo|photo|closing|closing|closing', [2, 3, 4], 'next||note 1|note 2|note 3'),
      },
      {
        name: 'One broken photo',
        ask: 'One photo makes the program crash. It starts again, takes the next order from the list, and that’s the same photo.',
        weak: 'We catch the error and carry on.',
        strong:
          'Some crashes can’t be caught, so I’d count. Next to each order, there’s the number of tries, and it’s written down before the work begins. After the third one, the order goes to a separate pile, and a person looks at it. Everybody else’s calendars are printed in the meantime. And that person gets a message as soon as there’s more than one on the pile.',
        at: [1, 3],
        look: table('Order,Tries,State/4710,1,printed/4711,3,put aside!!/4712,1,printed/4713,0,waits'),
      },
      {
        name: 'New printers, same pace',
        ask: 'We’ve bought printers that are three times as quick. And we print exactly as many calendars as before.',
        weak: 'Maybe they’re set up wrong.',
        strong:
          'Or they aren’t the slowest anymore. I’d look at the shelves. In front of the slowest station, the shelf is always full. Behind it, it’s always empty. If the shelf before straightening is full now, that’s where the next worker belongs. After every repair, something else is the slowest. That’s normal.',
        at: [3, 4],
        look: columns(
          'Straighten:240|Brighten:900|Print:720',
          '',
          'Photos a minute that each station can do',
        ),
      },
    ],
    more: [
      [
        'How many places should a shelf have?',
        'Enough to get over a slow moment, and that’s all. If the times vary a lot, eight places already bring around 95 percent of the best pace. A longer shelf doesn’t print more. It only means that everything on it is older.',
      ],
      [
        'Would you take a ready-made queue?',
        'Yes. In memory, my language has one that waits when it’s full. For the list on the disk, a table in the database is enough for 300 photos a minute. If several computers should share the work, I’d take a message service.',
      ],
      [
        'Threads or processes?',
        'It depends on what they do. Printing is waiting, so threads are fine. Straightening is calculating. In Python, I’d use processes for that, or a library that does the work outside. In Java or Go, threads are fine for both.',
      ],
    ],
    sheet: cheat(
      'A line that can’t explode',
      'Safe: On the disk before you say thanks|Shelf: Always with an end|Full: Whoever brings something waits|Hurry: Own shelf, but not every turn|Closing: A note for each worker|Broken: Three tries, then aside|Slowest: Full shelf in front, empty behind',
    ),
    model: sim(
      'betweenrooms',
      {},
      'The times vary wildly. Reach *90%* of the best pace, with no more than *4* places on the shelf.',
      'spread>=100 pace>=90 size<=4',
    ),
  },
  {
    title: 'Nine thousand prices before breakfast',
    brief:
      'We compare the prices of bicycles. Every morning, a program looks at 9,000 pages in 300 shops. One after the other, that takes five hours. So somebody changed it to all of them at once. Now it’s done in a minute, and forty shops have blocked us. What would you do?',
    aim: 'Do you see that nearly all of this is waiting? And do you care about the shops, and not only about your own five hours?',
    asks: [
      [
        'What takes so long about one page?',
        'About two seconds, and we wait for nearly all of it.',
        'So we don’t need more cores. One thread can take care of hundreds of pages, if it never stands still.',
      ],
      [
        'How are the pages spread over the shops?',
        'Most have around 20. The four largest have 900 each.',
        'The largest shop sets the limit. With one page at a time, 900 pages take half an hour.',
      ],
      [
        'Are we even allowed to do this?',
        'We have a contract with most of them. The others have a file that says what robots may do.',
        'Then we read that file and stick to it. For the four large ones, I’d ask for a list of prices. That would save us 3,600 pages.',
      ],
      [
        'What if a shop doesn’t answer?',
        'Then yesterday’s price is better than an empty field.',
        'Good. So no single shop has to hold up the morning.',
      ],
    ],
    dials: [
      { name: 'Pages', min: 100, max: 200000, step: 100, start: 9000 },
      { name: 'Pages at the largest shop', min: 1, max: 20000, step: 1, start: 900 },
      { name: 'At the same time, per shop', min: 1, max: 20, step: 1, start: 3 },
      { name: 'Seconds for each page', min: 0.1, max: 30, step: 0.1, start: 2 },
    ],
    math: ([pages, most, each, seconds]) => {
      const shop = Math.min(pages, most),
        slow = Math.ceil(shop / each) * seconds
      return [
        ['One after the other', time(pages * seconds)],
        ['The largest shop alone', time(slow)],
        ['Open at once, to be done by then', n0(Math.ceil((pages * seconds) / slow))],
        ['Pages a second at that shop', round(each / seconds)],
      ]
    },
    say: ([pages, most, each, seconds]) => {
      const slow = Math.ceil(Math.min(pages, most) / each) * seconds,
        open = Math.ceil((pages * seconds) / slow)
      return each / seconds > 5
        ? `${round(each / seconds)} pages a second at a single shop. If I ran that shop, I’d block us, too. I’d go down with that number, even if it takes longer.`
        : slow > 3600
          ? `The largest shop alone takes ${time(slow)}. More speed everywhere else doesn’t help. I’d ask that shop for a list, or start earlier.`
          : `${time(slow)} for the largest shop, and all the others fit in next to it with ${n0(open)} pages open at once. One thread can do that easily.`
    },
    plan: wire(
      'Pages:0:0|A line per shop:1:0|One thread:2:0|Shops:3:0|Prices:2:1|Report:3:1',
      '0>1 sorted by shop|1>2 three at a time|2>3 ten seconds at most|2>4 saved at once|4>5 what’s missing?',
      [1],
    ),
    steps: [
      [
        'A line for each shop',
        'One thread is enough, with an event loop. While one page is on its way, it takes care of the others. There are two limits: no more than 3 open pages per shop, and no more than 100 in all. Both are semaphores. As soon as a page of this shop is done, the next one starts. We don’t wait until all three are back.',
        4,
        3,
      ],
      [
        'Save each answer at once',
        'Each price goes into the table as soon as it’s here, with the shop, the product and today’s date. If the program stops at half past five, 6,000 prices are safe, and it continues with the rest. If a price comes in twice, it only replaces itself.',
        5,
        4,
      ],
      [
        'Say what’s missing',
        'A page gets ten seconds and two more tries, with growing pauses that are a bit random. If a shop says “too many” and tells us how long to wait, we wait that long. In the end, there’s a short report: which shops were slow, which didn’t answer, and how many old prices we’re showing. Nobody has to find that out by accident.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'async def price(page):\n    async with everywhere, shop[page.shop]:\n        async with asyncio.timeout(10):\n            return await get(page)',
        [1],
      ),
      table(
        'Shop,Product,Day,Price/Bike Barn,Comet 3,Dec 14,$649/Bike Barn,Comet 5,Dec 14,$899/Two Wheels,Comet 3,Dec 13,$639!!',
      ),
      mock(
        'page Good morning',
        'h 8,912 of 9,000 prices are new\np Done at 5:14, after 11 minutes\np Two Wheels didn’t answer. 61 old prices\np Hill & Dale: 27 pages are gone\nbutton Ask Two Wheels again',
      ),
    ],
    twists: [
      {
        name: 'A shop that says nothing',
        ask: 'One shop accepts our connection and then never answers. No error, nothing.',
        weak: 'Then we skip that shop.',
        strong:
          'How would we know? Without a time limit, its three places are taken forever, and if I wait for all pages in the end, I wait forever as well. So everything gets a limit: connecting, answering, and the shop as a whole. After five failures in a row, I’d leave it alone for an hour. The other 299 don’t notice any of this, because each has its own line.',
        at: [1, 3],
        look: runs(
          'Two Wheels:wait wait wait stop -|Bike Barn:ok ok ok ok ok|Hill & Dale:ok ok ok ok ok',
          [],
        ),
      },
      {
        name: 'Prices in pictures',
        ask: 'Some shops only show the price in a picture. Since we’ve been reading those, even the other shops seem slow.',
        weak: 'Then we need more threads for the shops.',
        strong:
          'Reading a picture is calculating, and it takes 300 milliseconds. During that time, our one thread can’t accept any answers. They’ve arrived long ago, but nobody picks them up, and so we even get timeouts that are our own fault. I’d hand the pictures to a few separate processes, one for each core. The thread only waits for the result, like for a shop.',
        at: [2],
        look: shifts(
          'Thread:0-1 ;1-4! picture;4-5 ;5-8! picture|Answers:0-1? ;1-4? waiting;4-5 ;5-8? waiting',
          '× 100 ms',
          '',
          'Red: nobody answers the door',
          9,
        ),
      },
      {
        name: 'Seven o’clock, sharp',
        ask: 'At seven, the page goes online, whatever happens.',
        weak: 'Then we start an hour earlier.',
        strong:
          'I’d give the whole thing a time when it has to stop, and every single request gets the same one. At 6:50, everything that’s still open is canceled properly: connections are closed, and what’s here is already saved. So that the right ones are missing then, I’d sort them beforehand. The oldest prices and the most popular bikes go first.',
        at: [1, 4],
        look: strip('popular|old|old|normal|normal|normal', [0], 'first|||||last'),
      },
    ],
    more: [
      [
        'Why not a hundred threads?',
        'That would work. A hundred threads that wait are nothing for a computer. I like the event loop because it’s easy to cancel things, and because it would also work with ten thousand. If the team knows threads well, I’d take threads.',
      ],
      [
        'How do you find out how many pages a shop can take?',
        'I’d ask. If nobody answers, I’d begin with one at a time and slowly go up. As soon as the answers get slower, or the shop refuses one, I’d go down to half. It’s the same idea that every download on the internet uses.',
      ],
      [
        'What if one page breaks our program?',
        'Then only that page may fail, and not the whole morning. Each page is its own task, and a task that falls over reports its error to the group. The group notes it, and carries on.',
      ],
    ],
    sheet: cheat(
      'Asking politely, but quickly',
      'Waiting: One thread is enough|Limits: Per shop, and for all|Next one: As soon as a place is free|Save: Each answer at once|Silence: Ten seconds, two more tries|Calculating: Somewhere else|End: One time for everybody',
    ),
    model: sim(
      'fewatatime',
      {},
      'Get all 40 through within *17* seconds, and don’t get refused a single time.',
      'refused=0 time<=17',
    ),
  },
  {
    title: 'Three, two, one, sold',
    brief:
      'We run live auctions on the internet. In the last ten seconds, up to 2,000 bids arrive per second, all for the same painting. Last Friday, we told two people that they’d won. Please design the part that accepts the bids.',
    aim: 'Do you make sure that only one place decides? And can you say what happens if this place fails three seconds before the end?',
    asks: [
      [
        'How could two people win?',
        'Two servers had the highest bid in their memory, and both of them closed the auction.',
        'Two copies of the truth. For each painting, there has to be exactly one place that knows it.',
      ],
      [
        'How many auctions run at the same time?',
        'Around 3,000. Usually, no more than ten of them are busy.',
        'They have nothing to do with each other. So we only need an order within one auction, and different ones can run side by side.',
      ],
      [
        'What counts as “in time”?',
        'Good question. Some people say that they tapped before the end.',
        'Clocks on phones can be wrong, or changed. The bid counts when it arrives at the one who decides. It’s the only clock we can trust.',
      ],
      [
        'May we ever lose a bid?',
        'Not if we’ve said yes to it.',
        'Then we write it down first and say yes after that. This decides how quick we can be.',
      ],
    ],
    dials: [
      { name: 'Bids a second, for one painting', min: 1, max: 50000, step: 1, start: 2000 },
      { name: 'Microseconds for each bid', min: 5, max: 5000, step: 5, start: 100 },
      { name: 'Auctions at the same time', min: 1, max: 100000, step: 1, start: 3000 },
      { name: 'Cores', min: 1, max: 128, step: 1, start: 16 },
    ],
    math: ([bids, micro, auctions, cores]) => {
      const busy = (bids * micro) / 1e6
      return [
        ['The one who decides is busy', per(Math.min(100, busy * 100))],
        ['Bids a second, at most', n0(1e6 / micro)],
        [
          'A bid is decided after',
          busy < 1 ? time((micro / 1e6) * (1 + busy / (2 * (1 - busy)))) : 'longer and longer',
        ],
        ['Auctions for each core', n0(Math.ceil(auctions / cores))],
      ]
    },
    say: ([bids, micro]) => {
      const busy = (bids * micro) / 1e6
      return busy >= 1
        ? 'One alone can’t do it anymore. But there’s only one highest bid, so I can’t split it up. We need fewer bids that get this far, or less work for each.'
        : busy > 0.7
          ? `It’s busy ${per(busy * 100)} of the time. That’s tight. A few seconds with more bids, and there’s a line. I’d turn down hopeless bids at the door.`
          : `One single task can decide up to ${n0(1e6 / micro)} bids a second, so it’s busy ${per(busy * 100)} of the time. No locks, no second server, and no doubt about who’s won.`
    },
    plan: wire(
      'Bidders:0:0|Door:1:0|One per painting:2:0|List of bids:2:1|All screens:3:0|Stand-in:3:1',
      '0>1 $4,200 from Ada|1>2 always the same mailbox|2>3 written down first|2>4 the new highest bid|3>5 reads all bids again',
      [2],
    ),
    steps: [
      [
        'A mailbox for each painting',
        'For each painting, there’s one small task with a mailbox. Only this task knows the highest bid, so there’s nothing to lock. It opens one letter after the other: higher than before? Then it’s the new one. “Time’s up” is also a letter in the same mailbox. What’s in front of it counts, and what’s behind it doesn’t. There can’t be two winners, because there’s only one line.',
        3,
        2,
      ],
      [
        'Write it down, then say yes',
        'Each accepted bid goes into a list on the disk, with a running number, and only then does the bidder get a yes. 2,000 single writes a second would be a lot. So the task collects for five milliseconds and writes everything at once. That makes 200 writes a second, and nobody notices the five milliseconds.',
        4,
        3,
      ],
      [
        'Tell everybody, and have a stand-in',
        'All screens show the newest bid, five times a second. If a phone is slow, it skips a few and gets the latest. And there’s a stand-in: if the task dies, another computer takes the list, reads it from the start, and has the same highest bid. That takes a second or two. The auction gets this time back at the end.',
        6,
        5,
      ],
    ],
    looks: [
      table(
        'In the mailbox,Answer/Ada bids 4200,yes/Ben bids 4100,no: too low/Time’s up,Ada has won!!/Cleo bids 4500,no: it’s over',
      ),
      runs('Bids:3 7 12 9 4|Writes:1 1 1 1 1|Yes:- 3 7 12 9', [], true),
      mock(
        'phone',
        'label Lot 214\nh The Blue Horse\np Highest bid: $4,200\np 3 seconds left\nmain Bid $4,300',
      ),
    ],
    twists: [
      {
        name: 'Back from the dead',
        ask: 'The task doesn’t answer for four seconds. A stand-in takes over. Then the first one wakes up and carries on.',
        weak: 'That’s very unlikely.',
        strong:
          'It’s exactly what happened on Friday. The one who wakes up can’t know that it’s been replaced. So the list has to protect itself. Whoever takes over gets a higher number: the first one had 7, the stand-in has 8. The list only accepts lines from the highest number it has seen. The old one tries to write with a 7, gets a no, and stops. And without a line in the list, nobody ever gets a yes.',
        at: [2, 3, 5],
        look: table(
          'Writes to the list,Number,Answer/first task,7,yes/stand-in,8,yes/first task again,7,no: stop!!',
        ),
      },
      {
        name: 'The guitar',
        ask: 'Next month, we’re selling a famous guitar. We expect 40,000 bids a second.',
        weak: 'Then this auction gets more servers.',
        strong:
          'I can’t split one highest bid between servers. But most of these bids are too low anyway. The door knows a highest bid that’s maybe 200 milliseconds old, and it can turn down everything below it. That’s always right, because the highest bid only ever goes up. So an old one can never be too high. A few hundred per second are left for the task.',
        at: [1, 2],
        look: columns(
          'At the door:40000|For the task:600',
          '',
          'Bids a second, if the door turns down what’s too low',
        ),
      },
      {
        name: 'I was in time!',
        ask: 'People keep complaining that they tapped in time, and the auction closed anyway.',
        weak: 'Then we wait for two more seconds in the end.',
        strong:
          'Then they’d all bid two seconds later. It’s better if a late bid moves the end: whoever bids in the last ten seconds gives everybody ten more. After that, a quick connection is no advantage anymore. The letter “time’s up” needs a number for that, because the old one is already on its way. If the end has been moved since, the task ignores it.',
        at: [2, 4],
        look: runs('Bids:- - bid - - - -|Old end:- - - x - - -|New end:- - - - - - end', [2]),
      },
    ],
    more: [
      [
        'Isn’t one row in the database enough?',
        'For 2,990 of the 3,000 auctions, yes, and I’d say that first. “Set the bid to 4,200 where it’s below 4,200” is right without any mailbox. If each change takes a millisecond, it’s over at 1,000 per second. The mailboxes are for the last ten seconds of the big ones.',
      ],
      [
        'What if the mailbox gets too full?',
        'It has an end, at 10,000 letters, for example. After that, the door says no at once: please try again. That’s annoying, but honest. A yes that comes after the auction is worse.',
      ],
      [
        'How would you test it?',
        'With real evenings. The task only does what’s in its letters. So if I put last Friday’s letters into it in the same order, the same person has to win, every time. Then I shoot it down in the middle, and the stand-in has to come to the same result.',
      ],
    ],
    sheet: cheat(
      'One winner, please',
      'Decides: One task per painting|Order: As in the mailbox|The end: Is a letter, too|Yes: Only after it’s written down|Stand-in: Reads the list again|Old master: Its number is too low|Rush: The door turns down what’s hopeless',
    ),
    model: sim(
      'ticketoffice',
      {},
      'Be sold out after *7* minutes, without a single mistake, and answer within *2* seconds.',
      'twice=0 lost=0 worst<=2 time<=7',
    ),
  },
  {
    title: 'The counter that stopped the traffic',
    brief:
      'We’re an internet provider. One of our computers has 64 cores and forwards 40 million packets a second. Last week, somebody added a counter, because we want to bill customers for their traffic. Now it only manages 8 million. All because of a “plus one”. What’s happened?',
    aim: 'Do you know that adding costs nothing and sharing costs a lot? And do you keep a rough graph apart from an exact bill?',
    asks: [
      [
        'What exactly was added?',
        'One total for the whole computer, and one number for each customer. Both with an atomic add, so nothing gets lost.',
        'It’s right, and that’s the good news. But all 64 cores write to the same total, for each packet.',
      ],
      [
        'Who looks at these numbers?',
        'A graph, once a second. And the bill, once an hour.',
        'Written 40 million times, read once. Then writing has to be cheap, and reading may be a bit of work.',
      ],
      [
        'How exact do they have to be?',
        'The graph can be off by a second. The bill has to be right to the last byte.',
        'That’s two different promises. I’d solve them in two different ways.',
      ],
      [
        'Is the traffic spread evenly over the customers?',
        'Not at all. A quarter of it is one video service.',
        'So even with one number per customer, a lot of cores meet at the same one.',
      ],
    ],
    dials: [
      { name: 'Million packets a second', min: 1, max: 200, step: 1, start: 40 },
      { name: 'Nanoseconds to pass the number on', min: 10, max: 500, step: 5, start: 100 },
      { name: 'Cores', min: 1, max: 256, step: 1, start: 64 },
      { name: 'Customers', min: 1000, max: 2000000, step: 1000, start: 200000 },
    ],
    math: ([packets, nano, cores, customers]) => [
      ['One total for all, at most', round(1000 / nano) + ' million/s'],
      ['Time a core has for a packet', time(cores / (packets * 1e6))],
      ['A total for each core', room(cores * 64)],
      ['Every customer, on every core', room(customers * cores * 8)],
    ],
    say: ([packets, nano, cores]) => {
      const most = 1000 / nano
      return cores === 1
        ? 'With a single core, there’s nobody to share with. An ordinary “plus one” is right and costs nothing.'
        : most < packets
          ? `The number has to travel from core to core, and that takes ${nano} nanoseconds each time. So ${round(most)} million a second is the end, no matter how many cores there are. We need ${packets} million.`
          : `On paper, it’s enough: ${round(most)} million a second, and we need ${packets}. But every core that waits for the number isn’t forwarding packets. I’d separate them anyway.`
    },
    plan: wire(
      'Packets:0:0|Core:1:0|Its own page:1:1|Collector:2:1|Graph:3:0|Bill:3:1',
      '0>1 one after the other|1>2 plus one, alone|2>3 once a second|3>4 roughly|3>5 closed pages only',
      [2],
    ),
    steps: [
      [
        'Everybody counts for themselves',
        'Each core gets a page of its own, for the total and for its customers. Nobody else writes on it, so it stays in the core’s own memory, and a “plus one” costs about a nanosecond. The pages have to be at least 64 bytes apart, and 128 on some chips. Otherwise, two of them end up in the same block, and the block travels again.',
        3,
        2,
      ],
      [
        'Collect once a second',
        'The collector reads all 64 pages and adds them up. While it reads, the others keep counting. So the sum isn’t a photo of one moment. But it’s at least what it was when the collector started, and at most what it was at the end. For a graph, that’s more than enough.',
        4,
        3,
      ],
      [
        'A bill needs closed pages',
        'For the bill, that isn’t enough. On the hour, each core gets a note: turn the page. After its current packet, it starts a new page and hands in the old one. Nobody writes on that anymore, so it’s exact. It goes to the disk, with the hour and the number of the core on it. If it’s sent twice, it still counts once.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'struct page {\n    long bytes;\n    char empty[56];      // fills the block of 64\n};\nstruct page mine[64];    // one for each core',
        [2],
      ),
      strip('812|790|805|...|798', [], 'core 1|core 2|core 3||core 64'),
      table(
        'Page,Hour,Customer 7,Written down/core 1,14:00,812 MB,yes/core 2,14:00,790 MB,yes/core 2 again,14:00,790 MB,already there!!',
      ),
    ],
    twists: [
      {
        name: 'Cores that sleep',
        ask: 'At night, we switch off half of the cores to save power. On some mornings, the bill is too low.',
        weak: 'Then we don’t switch off any cores.',
        strong:
          'A core went to sleep and took its page along. The page shouldn’t belong to the core, but to the collector, and the core only borrows it. Before a core goes to sleep, it hands it in, like at the end of an hour. And if it can’t, because it crashed, the page is still there, and the collector reads it anyway. I’d check that number: pages handed out, minus pages back, must be zero in the end.',
        at: [2, 3],
        look: strip('back|back|missing|back', [2], 'core 1|core 2|core 3|core 4'),
      },
      {
        name: 'It goes backward',
        ask: 'On the graph, the total sometimes jumps down for a moment and then up again.',
        weak: 'That’s a rounding error.',
        strong:
          'A counter can’t go down, so somebody read something wrong. Maybe the number was written in two halves, and the collector saw the new half together with the old one. That can happen with 64-bit numbers on small, old chips. Reading it in one piece solves that. Or the collector skipped a page. I’d let it check: if a sum is smaller than the last one, it’s not drawn, but reported.',
        at: [3, 4],
        look: table('Second,Million packets/1,40/2,80/3,76!!/4,160'),
      },
      {
        name: 'How many different ones?',
        ask: 'Now they also want to know how many different addresses were active in the last hour.',
        weak: 'We put them all into one big set.',
        strong:
          'Then we’d have one thing again that all 64 write to. Each core keeps its own set, and the collector merges them. You can’t just add up the sizes, because the same address may be in several. If there are millions, I’d ask if “about” is good enough. HyperLogLog needs around 12 KB, is off by about one percent, and can be merged just like a sum.',
        at: [2, 3],
        look: table(
          'Each core keeps,Can be put together,Memory/a count,no: counts some twice!!,8 bytes/a set,yes,many MB/an estimate,yes,12 KB',
        ),
      },
    ],
    more: [
      [
        'Why is it 8 million, and not the 10 you calculated?',
        'Because the cores don’t only count. They also have to look at each packet and send it on, and they’re out of step. My 100 nanoseconds are a rough number, too. I only wanted to know if it’s the counter at all, and for that, it’s good enough.',
      ],
      [
        'Isn’t there something ready-made?',
        'Yes. In Java, it’s called LongAdder. It spreads one number over several places by itself and adds them up when you ask. The Linux kernel has counters for each core. I’d take one of those before I write my own.',
      ],
      [
        'Could we just count every hundredth packet?',
        'For the graph, that’s a great idea: it’s simple and nearly free. You take a random one in a hundred and multiply. But I wouldn’t want to explain that on a bill.',
      ],
    ],
    sheet: cheat(
      'Counting with 64 cores',
      'Expensive: Sharing, not adding|One total: 10 million/s at most|Own pages: 64 bytes apart, or 128|Graph: Add up, and it’s roughly right|Bill: Closed pages only|Cores leave: The page stays|Different ones: Merge, don’t add',
    ),
    model: sim(
      'closetogether',
      {},
      'Let all four count at full speed, even on a chip with blocks of 128 bytes. That takes *448* bytes.',
      'own=1 pace>=100 bytes>=448',
    ),
  },
  {
    title: 'Four million bills before six',
    brief:
      'We sell electricity. Every night, a program calculates 4 million bills. It has to be done by six, because then the print shop starts. Two years ago, it took three hours. Now it’s seven, on a computer with 32 cores. And when I look at it at five, 31 of them are asleep. What do you do?',
    aim: 'Do you see why 31 cores have nothing to do? And do you think of the night when it breaks at four?',
    asks: [
      [
        'How is the work split up?',
        'Into 32 equal piles, by customer number. One for each core.',
        'Equal in number, but probably not in work. The unluckiest pile decides when we’re done.',
      ],
      [
        'Does every bill take equally long?',
        'A household takes 60 milliseconds. But we have factories now, with a price for every quarter of an hour. The largest one takes 45 minutes.',
        'There it is. Whoever gets a few factories sits there until seven. And even alone, the largest one needs 45 minutes.',
      ],
      [
        'Where do the finished bills go?',
        'All into one file. There’s a lock, so that they don’t mix.',
        'So there’s something that only one of them can do at a time. I’d like to know how long that takes.',
      ],
      [
        'What happens if it stops at four?',
        'Then somebody gets a call and starts it again. From the beginning.',
        'That’s the bigger risk. A long job has to remember what’s already done.',
      ],
    ],
    dials: [
      { name: 'Million bills', min: 0.1, max: 50, step: 0.1, start: 4 },
      { name: 'Milliseconds for each', min: 1, max: 500, step: 1, start: 60 },
      { name: 'Cores', min: 1, max: 512, step: 1, start: 32 },
      { name: 'Minutes for the largest customer', min: 0, max: 300, step: 1, start: 45 },
    ],
    math: ([bills, ms, cores, most]) => {
      const work = bills * 1e6 * (ms / 1000),
        span = most * 60
      return [
        ['All the work, for one core', time(work)],
        ['Shared evenly', time(work / cores)],
        ['It can’t be done before', time(Math.max(work / cores, span))],
        ['If nobody sits around, at most', time(work / cores + span)],
      ]
    },
    say: ([bills, ms, cores, most]) => {
      const work = (bills * 1e6 * (ms / 1000)) / cores,
        span = most * 60
      return span > work
        ? `With ${n0(cores)} cores, the largest customer takes longer than everybody else together. More cores won’t help now. That one bill has to be cut into pieces.`
        : work + span < 6 * 3600
          ? `Somewhere between ${time(Math.max(work, span))} and ${time(work + span)}, if nobody sits around. So the computer is big enough. It’s only the way the work is given out.`
          : 'Even with perfect sharing, that’s too much for one night. Then I’d look at what takes so long in a single bill, before I rent more computers.'
    },
    plan: wire(
      'Customers:0:0|Small packs:1:0|Workers:2:0|A file for each pack:3:0|List of done packs:2:1|Print shop:3:1',
      '0>1 the largest first|1>2 whoever is free|2>3 no lock|2>4 pack 812 is done|4>1 only what’s missing|3>5 put together in order',
      [1],
    ),
    steps: [
      [
        'Small packs, large ones first',
        'No more 32 piles. There are packs of 500 households, and each factory is a pack of its own. Whoever is free gets the next one. We begin with the largest, because at the start, there’s enough other work next to it. If it comes last, everybody waits for it. We know how long each customer took last night, and that’s a very good guess.',
        3,
        2,
      ],
      [
        'Nobody shares a file',
        'Each pack writes its own file, with the pack’s number in its name. It’s written under a different name first, and renamed when it’s complete. So there’s never half a file, and nobody needs a lock. In the end, the 8,000 files are put together in order. That only takes a few minutes.',
        4,
        3,
      ],
      [
        'Go on where it stopped',
        'If a pack is done, it gets a line in a list. If the program starts again at four, it only calculates what’s missing. A pack that was half done starts again and replaces its own file, so doing it twice does no harm. And at three, the program compares: at this pace, will we make it by six? If not, somebody gets a message while there’s still time.',
        6,
        6,
      ],
    ],
    looks: [
      shifts(
        'Core 1:0-2 homes;2-7! factories|Core 2:0-2 homes;2-7? |Core 3:0-1.8 homes;1.8-7? |Core 4:0-2.1 homes;2.1-7? ',
        'h',
        '6 Print',
        'Last night: four of 32 cores',
        8,
      ),
      shifts(
        'Core 1:0-0.75* factory;0.75-2.5 homes|Core 2:0-0.6 factory;0.6-2.5 homes|Core 3:0-0.5 factory;0.5-2.4 homes|Core 4:0-2.5 homes',
        'h',
        '6 Print',
        'The large ones first, then small packs',
        8,
      ),
      table(
        'Pack,Took,State/1: steel works,45 min,done/2: bakery,31 min,done/811: homes,30 s,done/812: homes,,missing!!',
      ),
    ],
    twists: [
      {
        name: 'Ten computers, one is slow',
        ask: 'We’ve spread it over ten computers now. And every night, we wait half an hour for the last few packs, because one of them is slow.',
        weak: 'Then we throw that computer out.',
        strong:
          'Tomorrow, it’s another one. I’d do this: as soon as there are no new packs left, whoever is free gets a pack that’s still running somewhere else. The one who’s done first counts. Google did that in 2004 with its MapReduce, and without this trick, a large sort took 44 percent longer. It only works because doing a pack twice does no harm.',
        at: [1, 2],
        look: runs('Slow one:812 812 812 812|Free one:- 812 ok -', [2]),
      },
      {
        name: 'A few cents are missing',
        ask: 'The sum of all bills is a few cents different, each time we run it.',
        weak: 'That’s normal with so many numbers.',
        strong:
          'It’s normal for numbers with a decimal point: a computer rounds after each step, and every night, the packs are added up in a different order. For money, that isn’t good enough. I’d count in whole numbers, in hundredths of a cent if we have to. Then the order doesn’t matter, and the sum is the same every time. If it still differs one day, we know that something’s really wrong.',
        at: [2, 5],
        look: code(
          '0.1 + 0.2 + 0.3   // 0.6000000000000001\n0.3 + 0.2 + 0.1   // 0.6\n10 + 20 + 30      // 60, always',
          [0],
        ),
      },
      {
        name: 'Ten times as many cores',
        ask: 'We could rent 320 cores for the night. Would it be done in 15 minutes?',
        weak: 'Ten times the cores, a tenth of the time.',
        strong:
          'All the work would fit into 13 minutes, yes. But the steel works alone take 45, on a single core. So first, I’d cut that one up: calculate each month by itself and add up the results. With twelve pieces, it’s four minutes. After that, 320 cores make sense. And I’d ask if anybody needs it that quickly. Three hours are fine for the print shop.',
        at: [0, 2],
        look: columns('32 cores:125|320 cores:45|320 cores, cut up:13', ' min', 'Earliest possible end'),
      },
    ],
    more: [
      [
        'How large should a pack be?',
        '500 homes take half a minute. That’s long enough that giving it out doesn’t matter, and short enough that nobody waits long in the end. I’d try 50 and 5,000 as well, and look at the clock.',
      ],
      [
        'Threads or processes?',
        'It’s calculating, so there should be about as many as there are cores. In Java, C# or Go, I’d use threads. In Python, processes, because in the usual version, only one thread can calculate at a time. Here, it hardly matters, since the packs share nothing.',
      ],
      [
        'It’s five o’clock, and we won’t make it. What now?',
        'Then we should have known at three. At five, I’d let the packs run for customers who get a letter today, and move everyone who gets an email to the morning. It’s good that they’re packs. With 32 piles, I couldn’t choose.',
      ],
    ],
    sheet: cheat(
      'A long night, shared',
      'Idle cores: The piles aren’t equal|Packs: Small ones, for whoever is free|Largest: First, or cut into pieces|Files: One for each pack, no lock|Restart: Only what’s missing|Slow computer: Give the last packs out twice|Money: Whole numbers',
    ),
    model: sim(
      'costumes',
      {},
      'Every job needs the shared scissors. Be done within *3.5* hours, with *10* people at most.',
      'hours<=3.5 people<=10',
    ),
  },
]

export const cases: Case[] = nice(all)
