import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  lines,
  runs,
  lengths,
  tiles,
  story,
  note,
  wire,
  labels,
  ladder,
  strip,
  stack,
  table,
  waffle,
  race,
  code,
  map,
  folders,
} from '../../read/model.ts'

export default {
  1417: lesson(
    [
      page(
        'Fifty walks to the kitchen',
        `You're making a salad. You walk to the kitchen for a tomato, back to the table, to the kitchen for a cucumber, back again. After the tenth trip, somebody asks if you've heard of trays.

Programs do this all the time. A page shows 50 concerts. The program asks for the list, which is one question. Then it goes through the list and asks for the price of each show, which is 50 more. Each one takes a single millisecond, so nothing looks slow. It's called the [[N+1 problem]], and it's probably the most common reason for slow pages.`,
        lengths('51 small questions:51|One larger one:3', ' ms', 'Two ways to the same page'),
      ),
      page(
        'Why nobody notices',
        `It hides well, because it works perfectly on the computer of whoever wrote it. Turn up the number of shows and see.`,
        dial(
          'Shows on the page',
          '5|50|500',
          (n) =>
            `With {} shows, the page asks ${n + 1} times. ${n === 5 ? 'That’s what the programmer sees, with five test shows. It feels instant.' : n === 50 ? 'With 1 ms per trip, it’s a twentieth of a second. Bearable, and a waste.' : 'Half a second, just for walking. And that’s when each trip takes only 1 ms.'}`,
          (n) => columns(`Questions:${n + 1}|With a tray:2`),
        ),
      ),
    ],
    [
      page(
        'The walk is the problem, not the work',
        `A question to the database has two parts. There's the work: look something up, which often takes a few hundredths of a millisecond. And there's the way there and back. In the same building, that's about half a millisecond to one. Between two cities, it can be 20.

So the same page that was fine yesterday takes a second today, just because somebody moved the database to another region. Nothing got slower, except the walk. That's why you count trips and don't just measure each one.`,
        columns(
          'The work:0.03|The way, same building:0.6|The way, next city:20',
          ' ms',
          'For one small question',
        ),
      ),
      page(
        'Take a tray',
        `Two ways lead out of it. Both of them ask for everything at once, so the length of the list doesn't matter anymore.`,
        flip(
          'A second question for all=First the 50 shows. Then: “Prices for these 50 numbers, please.” Two trips, no matter how many shows there are.',
          'One question for everything=The database puts shows and prices together itself, with a join. One trip. It’s made for that.',
          code('SELECT * FROM shows;\nSELECT * FROM prices\nWHERE show_id IN (1, 2, 3, …);', [2]),
          code(
            'SELECT shows.name, prices.amount\nFROM shows\nJOIN prices\n  ON prices.show_id = shows.id;',
            [2, 3],
          ),
        ),
      ),
    ],
    [
      page(
        'Where it comes from',
        `Few people write 51 questions on purpose. Usually, a library does it for you. You write \`show.price\`, which looks like reading a variable, and behind the scenes, it goes off to the database. In a loop, it does that again and again.

So let the program tell you. Print how many questions each page has asked, right there while you're developing. If you see 51 where you expected 2, you've found it in a minute. And always try a page with as much data as your biggest customer has. Five test shows will never show you the problem.`,
        cheat(
          'Find the hidden trips',
          'Count: How many questions does this page ask?|Suspicious: The number grows with the length of the list|Fix: Ask for all at once, with IN or a join|Test: With as much data as your biggest customer has',
        ),
      ),
    ],
  ),
  1418: lesson(
    [
      page(
        'Readers and writers',
        `In a library, a thousand people read for each person who writes a book. Most websites are the same. People look at far more than they change, often a hundred times more.

That's an opening. Changes all go to one database, the main one. It passes each change on to a few copies, and the readers use those. If there are more readers, you add another copy. Such a copy is called a [[read replica]], and it's usually the first thing people do when a database gets too busy.`,
        wire(
          'Program:0:1|Main one:1:0|Copy 1:2:1|Copy 2:2:2',
          '0>1 Changes|1>2 Each change|1>3 Each change|0>2 Reading|0>3 Reading',
          [1],
        ),
      ),
      page(
        'Where’s my comment?',
        `The copies are always a moment behind, normally much less than a second. That's called [[replication lag]]. Nobody would ever notice, if it weren't for this.`,
        walk(
          'You write=“Great show!” The main database saves it.|The page reloads=It’s read from a copy. The copy hasn’t heard of your comment yet.|It’s gone=You see the page without it. You think something went wrong.|You write it again=Now it’s there twice, and you’re annoyed.',
          (i) =>
            table(
              [
                'Main one,Copy/1 comment,0 comments',
                'Main one,Copy/1 comment,0 comments',
                'Main one,Copy/1 comment,0 comments',
                'Main one,Copy/2 comments,2 comments',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Read your own writing',
        `Other people don't care if your comment shows up half a second later. *You* do. So the rule doesn't have to be strict for everyone. It's enough if each person sees what they've just done.

The simple way: whoever has changed something reads from the main database for the next few seconds. That's a tiny share of all visitors, so it hardly costs anything. A more precise one: remember how far the main one was when you wrote, and only use a copy that has gotten at least that far.`,
        labels(
          'stack',
          'You, right after writing=Read from the main one, for ten seconds or so.|Everybody else=Any copy will do.|Money and tickets=Always the main one, just before you sell.',
        ),
      ),
      page(
        'What copies can’t do',
        `Every change has to be made on every copy, too. So see how much copies help if people write a lot, not just read.`,
        dial(
          'Writes, in percent of the work',
          '5|20|50',
          (n) =>
            `If {} percent of the work is writing, one machine carries 100. With three copies, each of them still has all the ${n} for the writes, and a third of the rest. That’s ${Math.round(n + (100 - n) / 3)}. ${n === 5 ? 'A big relief.' : n === 20 ? 'Still about half.' : 'Three more machines, and not even a third less work.'}`,
          (n) => columns(`One machine:100|Each of three copies:${Math.round(n + (100 - n) / 3)}`),
        ),
      ),
    ],
    [
      page(
        'Watch the gap',
        `Half a second is normal. But if somebody deletes ten million rows in one go, the copies have to do that as well, and they fall behind. Minutes go by, sometimes hours. The site shows old prices, and all the lights are green.

So measure how far the copies are behind, and don't use one that's too far. There's one more thing to be clear about. A copy isn't a backup. If somebody deletes the wrong table, the copies delete it, too, half a second later. They're very obedient.`,
        lines('Behind:1 1 1 1 7 10 9 6 3 1 1', 'one evening', 'seconds behind'),
      ),
    ],
  ),
  1419: lesson(
    [
      page(
        'The phone book in 26 volumes',
        `Copies help with reading. Someday, that's not enough, because the data itself is too big for one machine, or people write too much. Then you do what the makers of phone books did. You cut it: A to F in the first volume, G to M in the second.

Each piece is a [[shard]], and it lives on a machine of its own. Six machines can hold six times as much and write six times as much. It sounds like the solution to everything. But now each question has to know which volume it needs. And what you cut by decides whether that's easy or painful.`,
        strip('A to F|G to M|N to S|T to Z', [], 'volume 1|volume 2|volume 3|volume 4'),
      ),
      page(
        'One cut, four ways',
        `Curtain has 100 million orders and six machines. Try each cut, look at the busiest machine, and think about who has to search where.`,
        choose(
          'By day|By country|By customer|By a scrambled number',
          [
            '{}: all of today’s orders go to the newest machine. It sweats, and five others are museums.',
            '{}: the United States are as big as all the others together. And tomorrow’s sale is in France.',
            '{}: millions of small customers spread out nicely, and each one’s orders stay together.',
            '{}: perfectly even. But one person’s orders are now all over the place.',
          ],
          (i) =>
            columns(
              [
                '1:1|2:1|3:2|4:4|5:6|6:85',
                '1:52|2:20|3:12|4:8|5:5|6:3',
                '1:18|2:15|3:16|4:18|5:17|6:16',
                '1:17|2:17|3:16|4:16|5:17|6:17',
              ][i],
              '%',
              'Share of the work',
            ),
        ),
      ),
    ],
    [
      page(
        'Cut along the most common question',
        `What do people ask most? In a shop, it's "my orders". If you cut by customer, one machine has the whole answer. If you cut by order number, all six have to search, and you wait for the slowest.

So don't start with the data. Start with a list of questions and how often each one is asked. Then choose the cut that lets the most common one stay on a single machine. The rare questions may ask everyone. "How much did we sell today?" can take a second, as long as it's asked by one person and not by a million.`,
        compare(
          'Cut by customer=“My orders” asks one machine. “Sales of today” asks all six',
          'Cut by order number=“My orders” asks all six. “Order 1042” asks one',
        ),
      ),
      page(
        'What you give up',
        `As long as everything lived together, the database did a lot for you without being asked. Tap a part to see what gets harder now.`,
        parts(
          'grid',
          'Joins=Customer here, order there. Now your program has to fetch both and put them together.|All or nothing=Two changes on two machines: one can fail while the other one works.|Unique names=Is this email address taken? You’d have to ask every machine.|Counting=“How many in all?” means asking everyone and adding it up.|Moving=A machine is full, so part of it has to go somewhere else, while people use it.',
        ),
      ),
    ],
    [
      page(
        'Many small pieces, few machines',
        `If you cut into six pieces for six machines, what do you do with a seventh machine? Cut everything again. It's smarter to cut into far more pieces than you need. When Notion divided its database in 2021, it made 480 small pieces and put 15 on each of 32 machines.

A small piece can be moved in one go, without cutting anything. And 480 can be divided by 32, 40, 48, 60, 80 and 96, so there was room to grow. Two years later, they went to 96 machines with 5 pieces each.`,
        runs(
          'Machine 1:p1 p2 p3 p4|Machine 2:p5 p6 p7 p8|Later, 1:p1 p2|Later, 2:p5 p6|Later, 3:p3 p4 p7 p8',
          [],
          true,
        ),
      ),
    ],
  ),
  1420: lesson(
    [
      page(
        'Changing the wheels on a moving train',
        `You've decided how to cut. Now a billion rows have to move to their new home, and that takes days. You could close the shop for that long. More likely, your boss has another idea.

It works without closing. The trick is to stop thinking of it as one big move. It's a row of small steps, and after each one, everything works and you can still go back. Nobody has to hold their breath at three in the morning.`,
        story(
          'Write to both=New rows land in both homes.|Copy=The old rows follow, bit by bit.|Compare=Are both the same?|Read=Visitors use the new one.|Tear it down=Much later.',
        ),
      ),
      page(
        'Step by step',
        `Follow the data through the move. At each step, watch who writes where, who reads from where, and how you'd get back.`,
        walk(
          'Write to both=Every new order goes to the old home and to the new one. Reading stays as it was.|Copy the rest=A program carries over the old rows, a thousand at a time, at night a bit faster.|Compare=Count, and look at random samples in both. Fix what’s different.|Read from the new one=First 1% of visitors, then 10, then all. If it’s odd, switch back.|Clean up=Stop writing to the old one, wait two weeks, and then delete it.',
          (i) =>
            columns(
              `Old home:${[100, 100, 100, 100, 0][i]}|New home:${[4, 100, 100, 100, 100][i]}`,
              '%',
              [
                'Reading: old',
                'Reading: old',
                'Reading: old',
                'Reading: new, little by little',
                'Reading: new',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the order matters',
        `Say you copy first and only write to both afterward. The copying takes three days, and in these three days, 60,000 new orders come in. They're in the old home, and the new one has never heard of them.

If you do it the other way around, there's no gap. A row that's written while you're copying lands in both places, and it doesn't matter if the copier comes by later and finds it already there. That only works if copying something twice does no harm. So write it as "put this row there", and never as "add one more".`,
        ladder(
          'Orders|Old home|New home',
          '0>1:0:8:Order 1|1>2:14:30:Copy|0>1:36:44:Order 2|0>1:52:60:Order 3|0>2:66:80:From now on, both',
          '2:90:2 and 3?',
        ),
      ),
      page(
        'Trust, but compare',
        `How do you know that both homes are really the same? Don't just hope. There are two good ways to check, and in one of them, the visitors help you.`,
        flip(
          'Count and sample=Compare the number of rows for each day, and look at a few thousand random ones in detail.',
          'Shadow reading=For each real question, ask both homes. The visitor gets the old answer. You write down each time the new one says something else.',
          table('Day,Old,New/Mon,48120,48120/Tue,51733,51732/Wed,49006,49006'),
          wire(
            'Visitor:0:0|Program:1:0|Old home:2:0|New home:2:1',
            '0>1 Order 7?|1>2 Real question|1>3 Same one, in the shadow',
            [2],
          ),
        ),
      ),
    ],
    [
      page(
        'When may you delete the old one?',
        `Later than you'd like. Once it's gone, there's no way back, so keep it for a week or two, even if everything looks perfect. Some things only happen on the first of the month.

When Notion moved to its 32 databases, it also wrote to both, copied, compared, and checked in the shadow. In the end, the switch took five minutes of planned maintenance. It sounds boring, and that's the whole point. The good moves are the ones nobody has a story about.`,
        cheat(
          'Moving with the lights on',
          'First: Write to both, then copy|Twice is fine: Copying the same row again must do no harm|Compare: Before anybody reads from the new one|Little by little: 1%, 10%, all|Wait: Delete the old one last, and late',
        ),
      ),
    ],
  ),
  1421: lesson(
    [
      page(
        'Everybody at the counter at once',
        `A post office with eight clerks, and 400 customers. In one office, all 400 rush to the counter, wave their letters and talk at the same time. Next door, there's a line, and eight to sixteen people at a time step forward. Which one would you rather work in?

A database has the same problem. Each program that wants something needs a connection. With 400 open connections and 8 processor cores, the database keeps switching between 400 conversations. All of them take longer, even though the work hasn't changed.`,
        strip(
          'Clerk|Clerk|Clerk|Clerk|Clerk|Clerk|Clerk|Clerk',
          [],
          'busy|busy|busy|busy|busy|busy|busy|busy',
        ),
      ),
      page(
        'Fewer is faster',
        `It feels wrong to make people wait in front of the door. Look at the numbers for a database with 8 cores.`,
        dial(
          'Open connections',
          '4|16|100|400',
          (n) =>
            ({
              4: '{} connections: half the clerks have nothing to do. The last of 400 people is done after 640 milliseconds.',
              16: '{} connections: everybody’s busy, and nobody’s in the way. All 400 are done after 305 milliseconds.',
              100: '{} connections: a crowd at the counter. The same 400 now need 743 milliseconds.',
              400: '{} connections: nobody waits outside anymore. They all wait inside, for 2,648 milliseconds.',
            })[n]!,
          (n) => columns(`Until all are done:${{ 4: 640, 16: 305, 100: 743, 400: 2648 }[n]}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Keep the line open',
        `Opening a connection is expensive. Both sides greet each other, check a password and set aside memory. That can take longer than the question itself. So programs keep a few connections open and lend them out. This is a [[connection pool]].

A question borrows one, uses it for two milliseconds and gives it back. If all are taken, the next one waits its turn. A pool of ten can serve a few thousand questions per second that way. The PostgreSQL community has an old rule of thumb for a starting point: twice the number of cores, plus the number of disks.`,
        wire(
          '400 requests:0:0|Pool of 16:1:0|Database:2:0',
          '0>1 Take one, or wait|1>2 Always the same 16',
          [1],
        ),
      ),
      page(
        'Count them all',
        `Ten connections sound modest. But every server has its own pool, and the database gets the sum of them all. Add a few servers and see.`,
        dial(
          'Servers',
          '2|10|50|200',
          (n) =>
            `{} servers with 10 connections each make ${n * 10} at the database. ${n === 2 ? 'Fine.' : n === 10 ? 'That’s already a crowd.' : n === 50 ? 'Most databases have hit their limit long before this.' : 'And you’ve probably switched on automatic growth, so it happens at the worst moment.'}`,
          (n) => columns(`At the database:${n * 10}|What’s good for it:20`),
        ),
      ),
    ],
    [
      page(
        'The slow one who holds everyone up',
        `A program borrows a connection, and then calls the payment partner while it's still holding on to it. The partner takes three seconds. In that time, the connection does nothing at all, but nobody else can have it. Ten such calls, and the whole pool is gone. The site is down, and the database is bored.

So borrow late and give back early. Never wait for anything else while you're holding a connection. If there are too many servers, a small program in front of the database can collect everyone's questions and pass them on over a few lines.`,
        cheat(
          'Connections',
          'Few: Start with twice the cores, then measure|Add them up: Pool size times number of servers|Short: Don’t call anyone while holding one|Limit the wait: After two seconds in line, say no|Many servers: Put a collector in between',
        ),
      ),
    ],
  ),
  1422: lesson(
    [
      page(
        'Cooking to order, or in advance?',
        `A sushi place can make each roll when you order it, or have a hundred ready on the counter. The first one is always fresh, and you wait. The second one is quick, and if nobody comes, the fish goes in the bin.

Programs face the same choice. A dashboard shows how much was sold today. Adding up two million orders takes a while. You can do it whenever somebody looks. Or you keep a running total, and each sale adds to it. Then looking costs nothing, and selling costs a little more.`,
        compare(
          'When somebody looks=Always right, and slow to read',
          'When something changes=Quick to read, and each change costs more',
        ),
      ),
      page(
        'Count both sides',
        `Which one's better? That depends on one simple comparison: are there more looks, or more changes? Here are three real cases, with three different answers.`,
        choose(
          'Sales board|Rarely read report|Star’s post',
          [
            '{}: 600 looks an hour, 100 sales. Keep a running total. It’s 60 times less work.',
            '{}: 20,000 changes an hour, and two people look on Mondays. Add it up when they ask.',
            '{}: 100 million followers. Writing the post into each one’s feed would take forever. So fetch it when they look.',
          ],
          (i) =>
            columns(
              ['Looks:600|Changes:100', 'Looks:1|Changes:20000', 'Looks:20|Changes:100'][i],
              '',
              ['per hour', 'per hour', 'copies to write, in millions'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The feed of your friends',
        `A social network shows you the latest posts from 300 people. If it searches all 300 each time you open the app, that's slow. So when a friend posts something, the network puts it into the feed of each follower, right away. When you open the app, your list is ready. This is called [[fan-out]].

It works well for people with 300 followers. For a star with 100 million, one photo means 100 million writes. So big networks mix both: ordinary posts are delivered in advance, and the stars' posts are added at the moment you look.`,
        wire(
          'A friend posts:0:1|Your feed:1:0|Another feed:1:1|300 more:1:2|A star posts:2:1|You look:2:0',
          '0>1 Now|0>2 Now|0>3 Now|1>5 It’s ready|4>5 Added only now',
          [5],
        ),
      ),
      page(
        'A total that drifts',
        `If you keep a second number, it can go wrong. Each way of keeping it up to date has its own weakness.`,
        parts(
          'grid',
          'With every change=Always right, if you change both together, all or nothing. Many sales at once all want to change the same row.|A little later=Changes go on a list, and someone works through it. Quick, and a few seconds behind.|By the clock=Add up everything again every five minutes. Simple and never far off, but up to five minutes old.',
        ),
      ),
    ],
    [
      page(
        'Check it at night',
        `Whichever way you choose, write one extra program. Once a night, it adds up everything from scratch and compares. If the running total is off by three, it corrects it and tells you.

That sounds like distrust, and it is. The real data is the list of orders. The total is only a copy of it in another form, and copies drift. With a nightly check, a mistake lives for a day at most. Without one, somebody finds it in March, and by then, nobody knows since when.`,
        cheat(
          'Early or late?',
          'More looks than changes: Prepare it|More changes than looks: Add it up when asked|A few giants: Treat them differently|Always: Know which one is the truth, and check the copy at night',
        ),
      ),
    ],
  ),
  1423: lesson(
    [
      page(
        'Everything you’ve ever owned, on the kitchen table',
        `Imagine that you never put anything away. Your winter coat, tax papers from 2019 and three old phones are all on the kitchen table. You can find a spoon, but it takes a while.

That's what most databases look like after a few years. Curtain has all orders since the first day in one table. Nearly every question is about the last few weeks, and each one has to find its way past five years of old stuff. Every night, all of it is backed up again, too, although nothing has changed in there since 2021.`,
        columns(
          'This month:100|Last month:44|3 months ago:12|A year ago:1|Older:1',
          '',
          'How often people ask about orders',
        ),
      ),
      page(
        'Three temperatures',
        `People speak of hot, warm and cold data. It's a matter of how soon somebody needs it. Tap through what that means in practice.`,
        parts(
          'stack',
          'Hot=The last few weeks. Fast disks, plenty of memory, several copies. Expensive, and worth it.|Warm=The last year. Slower disks. An answer may take a second.|Cold=Everything older. Files in cheap storage, for a tenth of the price or less. It may take a minute, or hours.|Gone=What you don’t need and aren’t allowed to keep. It costs nothing, and nobody can steal it.',
        ),
      ),
    ],
    [
      page(
        'A drawer for each month',
        `How do you get rid of old rows? If you tell the database to delete 40 million of them, it's busy for hours. It has to touch each row, write it down in its journal, and pass it on to all copies.

It's much easier if the table was split into drawers from the start, one for each month. These are called [[partitions]]. To the outside, it still looks like one table. If somebody asks for March, only the March drawer is opened. And getting rid of an old month means taking out one drawer. That takes a second.`,
        folders(
          'orders/\n  2021-03\n  2021-04 - taken out\n  2026-10\n  2026-11\n  2026-12 * the busy one',
        ),
      ),
      page(
        'What does the attic save?',
        `Curtain stores 100 gigabytes a month. On fast disks with copies, that costs $23 a month, for each month of data. In the attic, it's 80 cents.`,
        dial(
          'Months kept on fast disks',
          '60|24|12|6',
          (n) =>
            `Keep {} months at hand and move the other ${60 - n}. That costs $${Math.round(n * 23 + (60 - n) * 0.8).toLocaleString('en-US')} a month. ${n === 60 ? 'Nothing has moved yet.' : n === 24 ? 'Less than half, and hardly anyone will notice.' : n === 12 ? '93 of 100 questions still get a quick answer.' : 'Cheaper again, but now 14 of 100 questions have to wait.'}`,
          (n) =>
            columns(`Fast disks:${n * 23}|Attic:${Math.round((60 - n) * 0.8)}`, '', 'Dollars per month'),
        ),
      ),
    ],
    [
      page(
        'Don’t forget where you put it',
        `An attic is only useful if you can find things. So write down what's in there, in a format that can still be read in ten years. Try once to get something back, before a tax inspector asks for it.

And be honest about what may not go there. If somebody asks you to delete their data, that includes the attic. If the law says you must keep invoices for seven years, it doesn't say you may keep everything else as well. The nicest kind of old data is the kind you no longer have.`,
        note(
          'Before you move anything',
          'Who still asks for it?:the tax office|How soon do they need it?:in a day|Can you get it back?:yes, tried in May|Deleted for good:in 2031',
        ),
      ),
    ],
  ),
  1424: lesson(
    [
      page(
        'One table is a good start',
        `Curtain wants reviews. People can give stars and write a few words, and the page of each show displays them. On the first day, there are none. In five years, there may be a billion.

It's tempting to build for the billion right away. But each thing you build needs care: updates, alarms, and somebody who understands it at night. So start with a single table, and know what the next step will be. This unit has given you all the steps. Now it's about taking them in the right order, and not before they're needed.`,
        stack('One table|An index|A cache|Copies for reading|An attic|Pieces on many machines', 0),
      ),
      page(
        'What breaks first?',
        `At each size, something else gets tight, and a different tool helps. Move up, and see what it is and how much work it takes.`,
        walk(
          'A thousand=Nothing’s wrong. Searching the whole table takes a millisecond.|A million=Searching takes half a second. An index on the show brings it back to one millisecond. One day of work.|A hundred million=20,000 people a second read reviews, mostly for the same shows. A cache and two or three copies.|A billion=Too big for one machine, and the backup takes all night. Now it’s time to cut.',
          (i) =>
            columns(
              `Days of work:${[0, 1, 9, 57][i]}|Machines:${[1, 1, 4, 20][i]}`,
              '',
              ['1,000 reviews', '1,000,000 reviews', '100,000,000 reviews', '1,000,000,000 reviews'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Cut by show, or by person?',
        `When the time comes, what do you cut by? Ask what people do. The page of a show needs all of its reviews, a hundred thousand times a day. "My own reviews" is asked for by one person now and then. So cut by show, and the busy question stays on one machine.

One show may be a giant, with ten million reviews. For this one, only the newest hundred and the average are kept ready. The average is a running total: the sum of all stars, and how many there are. Nobody adds up ten million numbers for a little yellow star.`,
        tiles(
          'Reviews of a show=Asked for constantly. One machine has them all.|My own reviews=Rare. Ask everyone, or keep a second list.|The average=Prepared with each new review.|Page 400=Nobody goes there. It may be slow.',
        ),
      ),
      page(
        'Turning pages',
        `Reviews come in pages of ten. "Skip 100,000 and give me ten" makes the database count off 100,000 rows first. There's a better way to ask.`,
        flip(
          'Skip=The further back you go, the slower it gets. If a new review comes in meanwhile, you see one of them twice.',
          'Continue after=“Ten more, older than this one.” The index jumps right there. Page 10,000 is as fast as page one.',
          columns('Page 1:1|Page 100:12|Page 10000:900', ' ms'),
          columns('Page 1:1|Page 100:1|Page 10000:1', ' ms'),
        ),
      ),
    ],
    [
      page(
        'The next step, not the last one',
        `In interviews and at work, the same mistake is common: somebody draws sixteen machines before they've asked how many reviews there are. It's a better sign if you say, "One table with an index will do for the first million. I'd watch these two numbers. When they get here, I'd add a cache."

That shows you know the whole ladder, and that you also know what it costs to climb it. And keep one thing in mind from the first day on: don't build anything that makes the next step impossible.`,
        cheat(
          'The ladder',
          'Slow search: An index|Same questions again and again: A cache|Too many readers: Copies|Old stuff in the way: Drawers, and an attic|Too much for one machine: Pieces, cut by the most common question|Always: Not before the numbers say so',
        ),
      ),
    ],
  ),
}
