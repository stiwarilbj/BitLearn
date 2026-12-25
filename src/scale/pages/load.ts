import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  cheat,
  compare,
  columns,
  lines,
  talk,
  runs,
  lengths,
  formula,
  tiles,
  story,
  note,
  waffle,
  table,
  wire,
  labels,
  ruler,
} from '../../read/model.ts'
import { wait } from '../../sims/load.ts'

export default {
  1393: lesson(
    [
      page(
        'Fine, fine, fine, broken',
        `October 1, 2013. The United States opens a website where people can sign up for health insurance. Millions come on the first day. By that evening, six of them have managed to sign up.

The strange part is how *suddenly* such things happen. A site doesn't get a little slower with each new visitor. It stays quick for a long time, and then, within a few minutes, nothing works anymore. This lesson shows you why, and how to know in advance where that point is.`,
        lines(
          'Waiting time:0.4 0.4 0.45 0.5 0.6 0.8 1.4 4 9.5',
          'more and more visitors',
          'how long you wait',
        ),
      ),
      page(
        'One cook, one order at a time',
        `Picture a kitchen with a single cook who needs 20 milliseconds for each order. That's 50 orders per second, and not one more. This number is the [[capacity]].`,
        dial(
          'Cooks',
          '1|2|4|8',
          (n) =>
            `{} ${n === 1 ? 'cook manages' : 'cooks manage'} ${n * 50} orders a second. At ${n * 45}, they’re busy 90% of the time, and an order takes ${Math.round(wait(n * 45, n))} ms on average, although the work is still only 20.`,
          (n) =>
            columns(
              `Work:20|Waiting:${Math.round(wait(n * 45, n) - 20)}`,
              ' ms',
              'At 90% of the capacity',
            ),
        ),
      ),
    ],
    [
      page(
        'Why the line grows before it’s full',
        `If orders came in like a metronome, a kitchen could be 100% busy and nobody would ever wait. But visitors come in clumps. Three at once, then nobody for a while. The three have to line up, and the quiet moment afterward can't be saved for later.

The fuller the kitchen, the fewer quiet moments there are to catch up. That's why the curve bends upward long before the end. At half load, you hardly wait at all. At 90%, the waiting is most of it.`,
        runs('Orders:3 - - 1 2 - - 1|Cook:A B C D E F - G|In line:2 1 - - 1 - - -', [0], true),
      ),
      page(
        'Leave some air',
        `So nobody plans for 100%. How much room you leave depends on how well you know your visitors, and on how bad it is if they have to wait.`,
        choose(
          '50%|70%|90%',
          [
            'Planned for {}: quiet and expensive. You can lose half of your servers and nobody notices. Banks and emergency lines do this.',
            'Planned for {}: the usual answer. Clumps are absorbed, and there’s time to react when the numbers climb.',
            'Planned for {}: works on a normal Tuesday. A small surprise is enough, and the line starts to grow.',
          ],
          (i) => columns(`Used:${[50, 70, 90][i]}|Air:${[50, 30, 10][i]}`, '%'),
        ),
      ),
    ],
    [
      page(
        'Your number, on a sticky note',
        `You don't need fancy math to use any of this. Measure how long one request really works, count how many can be worked on at once, and divide. You'll be off by a bit, and it's still worth more than a feeling.

Then write the number where everybody sees it. When somebody from marketing asks if the shop can take a mention on television, you won't have to say "I think so".`,
        formula('4:cooks|×|1,000 ms:one second|÷|20 ms:for each order|=|200:per second'),
      ),
    ],
  ),
  1394: lesson(
    [
      page(
        'The wrong server',
        `A shop is slow. The team buys three new web servers, moves everything over on a Sunday, and on Monday it's just as slow. What went wrong?

Every order goes through several places, one after the other, and each can do a certain amount. What comes out at the end is decided by the weakest of them. This one is called the [[bottleneck]], after the narrow part of a bottle. Make the rest of the bottle wider, and it still won't pour faster.`,
        columns(
          'Web page:500|Shop logic:150|Database:400|Payment:350',
          '',
          'What each part can do per second',
        ),
      ),
      page(
        'Fix it, and it moves',
        `Something odd happens once you widen the narrow place: another one takes over. Follow the shop through three improvements, and watch the shortest bar.`,
        walk(
          'Start=The shop logic can do 150 orders a second. Everybody waits for it, and the database is bored.|Three times the shop logic=Now it can do 450. The payment partner is next, with 350.|Twice the payment=That makes 700. Suddenly it’s the database, with 400.|Remember answers=Half of the questions don’t reach the database anymore, so it’s good for 800. Now the shop logic is last again, with 450.',
          (i) =>
            columns(
              [
                'Web page:500|Shop logic:150|Database:400|Payment:350',
                'Web page:500|Shop logic:450|Database:400|Payment:350',
                'Web page:500|Shop logic:450|Database:400|Payment:700',
                'Web page:500|Shop logic:450|Database:800|Payment:700',
              ][i],
              '',
              'per second',
            ),
        ),
      ),
    ],
    [
      page(
        'How to find it',
        `Look for the place with a line in front of it and boredom behind it. Everything before the bottleneck piles up, and everything after it has nothing to do.

A processor at 100% is an easy case. Often, though, nothing looks busy at all. All processors are at 20%, and it's still slow. Then people are waiting for something you can't see on that chart: a lock in the database, a free connection, a disk, or an answer from another company.`,
        labels(
          'row',
          'Web page=Busy? No. In front of it: 900 people waiting.|Shop logic=Busy? Yes, at 100%. This is the one.|Database=Busy? Hardly, at 30%. It’s waiting for work.',
        ),
      ),
      page(
        'An hour here, an hour there',
        `An idea that sounds obvious, and that expensive projects forget again and again: an hour saved at the bottleneck is an hour saved for everybody. Anywhere else, it's worth nothing.`,
        flip(
          'Make the web page 30% faster=It can do 650 now. The shop still takes 150 orders a second, and a week of work is gone.',
          'Make the shop logic 30% faster=It can do 195 now. So can the whole shop, from the same week of work.',
          columns('Web page:650|Shop logic:150|Database:400|Payment:350'),
          columns('Web page:500|Shop logic:195|Database:400|Payment:350'),
        ),
      ),
    ],
    [
      page(
        'Know when to stop',
        `There's always a bottleneck. You can chase it forever, and your servers will thank you while your company goes broke. So decide first how much you need, for example twice your busiest hour of last year. Widen the narrow place until you're there, and then go and do something else.

One more thing: some bottlenecks belong to others. If your payment partner allows 350 a second, no server of yours will change that. You can ask for more, add a second partner, or let people line up nicely.`,
        cheat(
          'Finding the narrow place',
          'Look for: A line in front, boredom behind|Widen: Only this one|Then: Measure again, because it has moved|Stop: When you have what you need|Not yours? Ask, add another, or make people wait politely',
        ),
      ),
    ],
  ),
  1395: lesson(
    [
      page(
        'A question for the café',
        `Six people come in every minute, and each stays for eight. How many are inside? You don't have to watch the door with a clicker. It's six times eight: 48.

This little rule is named after John Little, who proved it in 1961, and it's almost suspiciously general. It doesn't matter if people come evenly or in groups, or who's served first. It works for cafés, parking lots, hospital beds and servers. All you need is that, over time, as many leave as come in.`,
        formula('6:come per minute|×|8:minutes each stays|=|48:people inside'),
      ),
      page(
        'What a server has open',
        `For a server, "inside" means requests that have started and aren't finished. Each of them holds a bit of memory and often a connection to the database.`,
        dial(
          'Milliseconds per request',
          '50|100|500|2000',
          (n) =>
            `1,000 requests come in every second, and each takes {} ms. So ${(1000 * n) / 1000} are open at any time. ${n > 1000 ? 'With 200 seats, this server fell over long ago.' : n > 200 ? 'The server has 200 seats. The rest is standing in the rain.' : 'With 200 seats, that’s comfortable.'}`,
          (n) => columns(`Open:${n}|Seats:200`),
        ),
      ),
    ],
    [
      page(
        'Slow is the same as crowded',
        `Here's what the rule tells you on a bad day. The number of visitors hasn't changed. A partner behind you has become slow, so each request takes two seconds instead of a tenth. Now you have twenty times as many people inside, with the *same* traffic.

Your server runs out of seats, and it looks like a rush. People add machines, search for an attack, and find nothing. It isn't a rush. It's a guest who won't leave the table.`,
        compare(
          'A rush=20 times as many come in, and each one is quick',
          'A slow partner=As many as ever come in, and nobody leaves',
          columns('Come in:20|Stay:1|Inside:20'),
          columns('Come in:1|Stay:20|Inside:20'),
        ),
      ),
      page(
        'Three numbers, and you need two',
        `The rule also works backward. If you know two of the numbers, you have the third for free, even if it's the one that's hard to measure.`,
        choose(
          'How many are inside?|How long do they stay?|How many come?',
          [
            '{} You know that 200 calls arrive per second and each takes 0.3 seconds. 200 × 0.3 = 60 calls are open.',
            '{} You count 90 open orders, and 30 new ones come in per hour. 90 ÷ 30 = 3 hours until one is done.',
            '{} There are 400 cars in the parking garage, and each stays two hours. 400 ÷ 2 = 200 cars drive in per hour.',
          ],
          (i) =>
            formula(
              [
                '200:per second|×|0.3 s:each|=|60:open',
                '90:open|÷|30:per hour|=|3 h:each',
                '400:inside|÷|2 h:each|=|200:per hour',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where you’ll use it',
        `Once you know this rule, you'll see it everywhere. How many connections does the pool need? Requests per second, times the seconds each one holds a connection. How many people work on support tickets? Tickets per day, times the days each one takes. How much memory does the queue need? You get the idea.

And if two numbers in a report don't fit together, someone has measured wrong. It's a cheap way to check a chart that looks too good.`,
        tiles(
          'Connections=300 a second × 0.02 seconds = 6 in use|Support=40 tickets a day × 3 days = 120 open|Waiting room=500 let in per minute × 6 minutes = 3,000 in the shop',
        ),
      ),
    ],
  ),
  1396: lesson(
    [
      page(
        'The river that’s one meter deep',
        `There's an old joke about a man who drowned in a river that was one meter deep on average. Your average response time tells the same kind of story. It mixes a thousand people who waited 60 milliseconds with ten who waited a second, and says "70". Not a single visitor has experienced that number.

That's why people who run big sites hardly look at averages. They sort all answers from fast to slow, and then ask how long the one at a certain place took.`,
        waffle('Fast:99|A second or more:1'),
      ),
      page(
        'Line them up',
        `Imagine 1,000 visitors in a row, the fastest in front. A [[percentile]] is simply a place in this row, counted from the front.`,
        choose(
          'p50|p95|p99|p99.9',
          [
            '{} is number 500, right in the middle. It took 48 ms. Half were faster, and this is what a normal visit feels like.',
            '{} is number 950. It took 95 ms. One in twenty had to wait longer than this.',
            '{} is number 990. It took 98 ms, and the next one took over a second. You’re standing right at the edge.',
            '{} is number 999. It took 1.5 seconds. That’s where the phone networks, the full disks and the biggest customers are.',
          ],
          (i) =>
            ruler(
              ['p50:48', 'p50:48|p95:95', 'p50:48|p95:95|p99:98', 'p50:48|p95:95|p99:98|p99.9:1500'][i],
              ' ms',
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'One slow part is enough',
        `One percent sounds like something you could live with. But a page today isn't one answer. It asks for prices, pictures, reviews, stock and recommendations, and it's only done when the *last* one is there.

If a page needs 100 answers, and each has a one percent chance of being slow, then the chance that all hundred are fast is 0.99 multiplied by itself a hundred times. That's 37%. Nearly two out of three pages are slow, although 99% of all answers are quick. Engineers call this [[tail latency]].`,
        lengths(
          '1 answer:1|10 answers:10|50 answers:39|100 answers:63',
          '%',
          'Pages that are slow, if 1% of the answers are',
        ),
      ),
      page(
        'Who sits in the tail?',
        `You might think the slow one percent are unlucky strangers, a different one each time. Often they're the people you'd least like to annoy.`,
        flip(
          'A new visitor=Looks at one page, has nothing in the cart, no history, no friends. The database finds everything at once.',
          'Your best customer=Ten years of orders, 300 saved addresses, a cart with 80 things. Every page has to collect all of it, and every page is slow.',
          columns('Orders:0|Pages today:1|Wait:60', '', 'ms'),
          columns('Orders:900|Pages today:40|Wait:1400', '', 'ms'),
        ),
      ),
    ],
    [
      page(
        'Never average the averages',
        `There's a trap when you have several servers. Each reports its p99, and it's tempting to add them up and divide. The result means nothing. If nine servers did hardly anything and one did all the slow work, the average hides precisely the one you're looking for.

Percentiles can't be put back together. Count how many answers fell into each range instead, such as 0 to 100 ms, 100 to 200 ms and so on. Those counts can be added up, and you can read any percentile from the sum.`,
        cheat(
          'Reading response times',
          'The usual visit: p50|The bad ones: p99, and p99.9 if you’re big|Average: Good for bills, not for people|Several servers: Add up the counts, never the percentiles|Many parts on a page: The slowest one decides',
        ),
      ),
    ],
  ),
  1397: lesson(
    [
      page(
        'Ten cooks, one oven',
        `One cook makes a feast in ten hours. You hire nine more, so it should take one hour. It doesn't, because the turkey needs two hours in the oven, and there's only one oven. With ten cooks, a hundred or a thousand, dinner is never ready in less than two.

Gene Amdahl described this in 1967, back when people argued about whether to build one fast computer or many slow ones. His point is called [[Amdahl’s law]]: the part that can't be shared decides how fast you'll ever get.`,
        runs('Cook 1:C C O O S|Cook 2:C C - - S|Cook 3:C C - - S|Oven:- - O O -', [2, 3], true),
      ),
      page(
        'What does the oven cost you?',
        `The size of the oven's part matters far more than the number of helpers. Make it smaller, step by step, and see what a hundred cooks can do then.`,
        dial(
          'Percent for one alone',
          '50|25|10|5|1',
          (p) => {
            const a = p / 100
            return `{} percent of the work can’t be shared. With 10 helpers, you’re ${(1 / (a + (1 - a) / 10)).toFixed(1)} times as fast, with 100 helpers ${(1 / (a + (1 - a) / 100)).toFixed(1)} times. More than ${1 / a} is impossible, whatever you pay.`
          },
          (p) => {
            const a = p / 100
            return columns(
              `10 helpers:${(1 / (a + (1 - a) / 10)).toFixed(1)}|100 helpers:${(1 / (a + (1 - a) / 100)).toFixed(1)}`,
              ' ×',
            )
          },
        ),
      ),
    ],
    [
      page(
        'Where are the ovens in software?',
        `They're rarely called that. A counter that everybody has to update. A table that gets locked while somebody writes. A single process that hands out order numbers. A log file that all threads write to. As long as one program is using it, the others wait outside.

With four servers, you won't even notice. With forty, all of them are standing in front of that one door. That's why a system can run beautifully at first and then refuse to get any faster, no matter what you add.`,
        tiles(
          'One counter=Everybody adds to the same number, one after the other.|One lock=While someone writes to the table, the rest waits outside.|One giver of numbers=Order 1041, 1042, 1043. Only one process may decide.',
        ),
      ),
      page(
        'When more makes it worse',
        `There's a second effect, and it's nastier. Helpers don't only wait. They also have to talk to each other. Two people need one conversation, and ten need 45.`,
        dial(
          'People in the team',
          '2|5|10|20',
          (n) =>
            `With {} people, there are ${(n * (n - 1)) / 2} pairs who may have to agree on something. ${n < 6 ? 'That’s a chat over lunch.' : n < 15 ? 'That’s a weekly meeting.' : 'That’s a job of its own. At some point, one more person makes everybody slower.'}`,
          (n) => columns(`People:${n}|Pairs:${(n * (n - 1)) / 2}`),
        ),
      ),
    ],
    [
      page(
        'What you can do about it',
        `Neil Gunther put both effects into one formula, the [[universal scalability law]]. You don't have to learn it by heart. What it says is enough: first the curve gets flatter, and then it goes *down*.

So before you add helpers, look for the ovens. Give each server its own counter and add them up at night. Hand out order numbers in blocks of a thousand, so nobody has to ask each time. Split a table so that people who never meet don't share a lock. And let helpers work without asking each other whenever the answer doesn't matter right now.`,
        compare(
          'One oven for all=Every server asks the same process for the next order number',
          'An oven for each=Each server fetches 1,000 numbers at once, and then has peace for a while',
        ),
      ),
    ],
  ),
  1398: lesson(
    [
      page(
        'A stronger horse or more horses',
        `Your server is too slow. There are two ways out, and people have argued about them for fifty years. Buy a bigger one: that's [[vertical scaling]]. Or put several side by side: that's [[horizontal scaling]].

The first is wonderfully simple. You change nothing in your program, restart it on a machine with 64 cores, and go home. Don't let anyone talk you out of it too early. A single modern server can carry a surprisingly large company.`,
        compare(
          'Bigger=Nothing to change, but there’s an end, and it’s expensive',
          'More=No end in sight, but your program has to be able to do it',
          wire('Visitors:0:0|One giant:0:1', '0>1 Everything'),
          wire('Balancer:1:0|Small:0:1|Small:1:1|Small:2:1', '0>1 A third|0>2 A third|0>3 A third'),
        ),
      ),
      page(
        'The price curve',
        `Twice the machine costs twice as much, up to a point. After that, you pay for the engineering, and for the fact that only few people buy such a thing.`,
        choose(
          'Small|Large|Giant',
          [
            '{}: $40 a month for 500 requests per second. That’s about 13 for each dollar.',
            '{}: $190 for 2,000. Still about 11 per dollar, and only one machine to look after. A good place to be.',
            '{}: $1,700 for 7,000. That’s 4 per dollar, and there’s nothing bigger. If you grow further, you have to rebuild anyway, under pressure.',
          ],
          (i) =>
            columns(
              `Small:12.5${i === 0 ? '' : ''}|Large:10.5|Giant:4.1`,
              '',
              `Requests per dollar, and you’re looking at ${['the small', 'the large', 'the giant'][i]} one`,
            ),
        ),
      ),
    ],
    [
      page(
        'It’s not only about speed',
        `The better reason for many small ones comes at four in the morning. If your only server dies, you're gone. If one of ten dies, you've lost a tenth, and the other nine carry on.

The same goes for repairs. With ten, you take one out, update it, put it back, and take the next. With one, you write "We'll be back soon" and hope. So even small companies often run two or three machines that would all fit into one, just to sleep better.`,
        waffle('Still working:9|Broken:1'),
      ),
      page(
        'One more than you need',
        `Count how many machines you need, and then add one. It's called [[N + 1]], and it's cheaper the more machines you have.`,
        dial(
          'Machines you need',
          '1|2|4|10',
          (n) =>
            `You need {}, so you run ${n + 1}. The spare adds ${Math.round(100 / n)}% to the bill. ${n === 1 ? 'You pay double, just to be safe.' : n < 5 ? 'It’s starting to feel reasonable.' : 'You hardly notice it, and one of them may always be broken.'}`,
          (n) => columns(`Needed:${n}|Spare:1`),
        ),
      ),
    ],
    [
      page(
        'What usually happens',
        `In practice, it's rarely one or the other. The programs that answer visitors run on many small machines, because they don't remember anything and can be swapped at will. The database sits on one big machine, because it remembers *everything* and doesn't like to be split.

That's a perfectly good plan. Stack Overflow, one of the most visited sites for programmers, was known for running on a small handful of web servers for years, with a big database behind them. When you do have to split the database, unit 4 is waiting for you.`,
        table(
          '|Bigger|More\nYour program|Stays as it is|Must not remember anything\nThe end|The largest machine you can buy|Far away\nOne breaks|All gone|A bit slower\nUpdates|At night, with a pause|One by one, in daylight\nGood for|The database|Everything in front of it',
        ),
      ),
    ],
  ),
  1399: lesson(
    [
      page(
        'Pretend visitors',
        `You've done the math, and it says 400 per second. Now you want to know if that's true, and you'd rather not ask real people to find out. So you write a program that behaves like a crowd, point it at your site and turn it up slowly. That's a [[load test]].

It's easy to do and just as easy to do badly. A bad test won't tell you that it's bad. It will hand you a beautiful curve and a number that's five times too high.`,
        story(
          'Quiet=Start with a normal day, and see if the test shows the numbers you know|Climb=Add visitors, a few every minute|The bend=Note where the waiting time starts to rise|Too much=Go past it on purpose, and watch what breaks first|Back=Go down again. Does it recover by itself?',
        ),
      ),
      page(
        'The polite crowd',
        `Most simple tools make the same mistake: each pretend visitor waits for an answer before asking again. If your site gets slow, the crowd gets quiet. Real people don't do that.`,
        flip(
          'A polite crowd=100 pretend visitors ask, wait, and ask again. The site needs 5 seconds now, so only 20 requests a second arrive. The curve looks harmless.',
          'A real crowd=New people come in every second and know nothing about the ones who are waiting. The site gets slow, and it still gets 500 more every second.',
          lines('Asked:5 5 4 2 1 1 1|Waiting:1 1 2 3 3 3 3', 'time', ''),
          lines('Asked:5 5 5 5 5 5 5|Waiting:1 1 2 4 6 8 10', 'time', ''),
        ),
      ),
    ],
    [
      page(
        'Four ways to lie to yourself',
        `The polite crowd is only one of them. If all your pretend visitors open the same product, the answer is always in the cache. If the test database has a hundred orders instead of two million, every search is instant. And in a one-minute test, you won't see the memory that slowly fills up until it's full at five in the afternoon.

None of these is a trick. They're shortcuts that people take because it's late. Each one makes your system look better than it is.`,
        tiles(
          'They wait nicely=Real people keep coming, even if you’re slow.|All look at one page=Real people want the odd things, too.|A tiny database=Searching a hundred rows is always fast.|One minute long=Leaks and full disks need an hour.',
        ),
      ),
      page(
        'What kind of test?',
        `There isn't one load test but several, and each answers a different question. What changes is how the crowd grows over time.`,
        choose(
          'Load|Stress|Spike|Soak',
          [
            '{} test: “Can we take next Saturday?” You go up to the crowd you expect and a bit further, and stay there.',
            '{} test: “Where does it break, and how?” You go on until something gives, and look at what breaks first.',
            '{} test: “What if they all come at ten sharp?” From quiet to full in seconds, just like after a television ad.',
            '{} test: “What happens after a day?” A normal crowd for many hours. It finds the leaks.',
          ],
          (i) =>
            lines(
              [
                'Visitors:1 3 6 6 6 6 1',
                'Visitors:1 3 5 7 9 10 2',
                'Visitors:1 1 10 10 1 1 1',
                'Visitors:4 4 4 4 4 4 4',
              ][i],
              'time',
              'crowd',
            ),
        ),
      ),
    ],
    [
      page(
        'Where do you test?',
        `Best where it counts: on the real system, at a quiet hour, with an off switch in your hand. Copies are never quite the same. They have less data, smaller machines, or a setting that nobody has thought of since spring.

If you do it for real, tell people beforehand. Mark your pretend orders so that nobody packs 8,000 parcels. Ask your payment partner, because for them it looks like an attack. And only ever test what's yours. Sending a flood to somebody else's site isn't a test. It's a crime.`,
        note(
          'Before you press start',
          'Everybody knows: yes|Pretend orders are marked: yes|Payment partner said yes: yes|Off switch works: tried it twice',
        ),
      ),
    ],
  ),
  1400: lesson(
    [
      page(
        'Meet Curtain',
        `From here on, one small company will come up again and again. *Curtain* sells tickets for theaters and concerts. It has six people, one database, a few servers, and most days it's quiet.

Then a band that hasn't played together for twenty years picks Curtain for its comeback. There are 5,000 tickets. The sale starts tomorrow at ten, and by the sound of it, 40,000 people will be there at 9:59. You've got one evening and a sheet of paper.`,
        note(
          'Tomorrow, 10:00',
          'People: 40,000|Tickets: 5,000|Servers today: 6|A server takes: 300 clicks per second|Payment partner: 600 payments per minute',
        ),
      ),
      page(
        'All at once?',
        `First try: just open the doors. Everybody is in the shop and clicks every other second. Do the multiplication step by step.`,
        walk(
          'People=40,000 people are in the shop at the same time.|Clicks=Everybody clicks every other second. That’s 20,000 clicks per second.|Servers=One server takes 300. At 70% load, that’s 210, so you’d need 95 of them.|Payment=Let’s say you rent 95. Then 5,000 people pay within two minutes, and the partner allows 600 a minute. It’s over anyway.',
          (i) =>
            columns(
              [
                'Now:40000|Inside:40000',
                'Clicks:20000|You can do:1800',
                'Needed:95|You have:6',
                'Want to pay:2500|Allowed:600',
              ][i],
              '',
              ['people', 'per second', 'servers', 'per minute'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Let them in slowly',
        `Look at it from the other end. The payment partner takes 600 a minute, and that won't change until tomorrow. So 5,000 tickets take at least eight and a half minutes, whatever you do. There's no point in having 40,000 people in the shop when only 600 can pay.

So you build a [[waiting room]]: a simple page that shows your place in line and costs almost nothing. From there, you let in 1,000 people a minute. With five minutes each, that makes 5,000 in the shop, and that's a number your servers can live with.`,
        wire(
          '40,000 people:0:0|Waiting room:1:0|Shop:2:0|Payment:3:0',
          '0>1 At ten sharp|1>2 1,000 a minute|2>3 600 a minute',
          [1],
        ),
      ),
      page(
        'How long to pay?',
        `One number on your sheet looks harmless: how many minutes you hold a ticket for somebody while they look for their credit card.`,
        dial(
          'Minutes to pay',
          '2|3|5|10|15',
          (n) =>
            `With {} minutes, ${((n + 2) * 1000).toLocaleString('en-US')} people are in the shop at once, and you need ${Math.ceil(((n + 2) * 500) / 210)} servers. ${n < 3 ? 'But some people are slower than that, and lose their ticket.' : n < 6 ? 'That’s enough time for most people.' : 'And a lot of tickets are held by people who won’t buy them.'}`,
          (n) => columns(`In the shop:${(n + 2) * 1000}|Can buy:5000`),
        ),
      ),
    ],
    [
      page(
        'What’s on the sheet at midnight',
        `Twelve servers instead of six. A waiting room that lets in 1,000 a minute. Three minutes to pay. The payment partner knows, and has written "good luck". You ran a rehearsal at nine, and it bent where the math said it would.

None of this was magic. You used the ceiling, the narrow place and Little's rule, and noticed that the number that decides it all isn't even yours. Tomorrow at 10:14, it'll be sold out. Thirty-five thousand people won't get a ticket, but all of them will know where they stand, and that makes the difference between disappointed and furious.`,
        cheat(
          'One sheet for a big day',
          'What gives in first? Often a partner, not you|Let in: As many as the narrowest place can take|In the shop: Let in per minute × minutes they stay|Servers: Clicks ÷ what one does at 70%|Everyone else: A page that shows their place in line',
        ),
      ),
    ],
  ),
}
