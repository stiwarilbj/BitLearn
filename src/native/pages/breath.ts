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
  runs,
  wire,
  table,
  story,
  code,
  note,
  labels,
  waffle,
  lanes,
  strip,
  loop,
  links,
} from '../../read/model.ts'

export default {
  1681: lesson(
    [
      page(
        'Everybody can be sent home',
        `In the old days, a server had a name. It ran for years, somebody looked after it, and when it was ill, people sat up with it at night. In a cluster, copies come and go. At noon, there are twenty of them, at night there are three. A machine gets an update, and everything on it moves. No one asks first.

That only works if a copy has nothing that would be missed. What it knows and nobody else does is gone when it goes. A copy without such things is called [[stateless]], and everything else in this unit builds on it.`,
        runs(
          'Copy A:run run run - - -|Copy B:run run run run run run|Copy C:- - run run run -|Copy D:- - - - run run',
        ),
      ),
      page(
        'What’s in the pockets?',
        `Nobody puts a whole database into a pocket. It’s the small things that people overlook. Tap through the five that turn up most often.`,
        parts(
          'grid',
          'Baskets=“We’ll keep it in memory for a moment.” The moment lasts until the next update.|Files=An uploaded photo in the folder `/tmp`. The next request lands on another copy, and there’s no photo.|Timers=“In eight hours, send a mail.” Who remembers that if the program’s gone?|Counters=“At most five tries per minute.” With ten copies that count for themselves, that’s fifty.|Connections=An open chat. It breaks when the copy goes, so the browser has to be able to call again.',
        ),
      ),
    ],
    [
      page(
        'Where does it go instead?',
        `Outside, to a place that’s made for keeping things. Baskets go into a quick store that all copies share. Photos go into object storage. A reminder becomes a row with a date in it, and any copy that’s awake looks for rows that are due. Some things can travel with the customer: a login can be a signed cookie.

The work of keeping things safe hasn’t gone away. You’ve moved it to a few places that are good at it, so that the many others can be simple.`,
        links(
          'Basket|Photo|Reminder|Login',
          'Shared store|Object storage|A table|A signed cookie',
          '0>0|1>1|2>2|3>3',
          'From the pocket|To the shelf',
        ),
      ),
      page(
        'Borrowed or owned?',
        `Does that mean a copy may not remember anything at all? It may. Ask one question: what if it’s suddenly gone?`,
        choose(
          'The prices of today|The last ten orders|A key for the bank',
          [
            '{}: borrowed. If they’re gone, the next copy gets them again. It takes a moment, and nothing’s lost. That’s a cache.',
            '{}, not written down yet: owned! If the copy goes now, ten people have paid for nothing.',
            '{}: borrowed. It gets a fresh one from the safe at each start, and never writes it on the disk.',
          ],
          (i) =>
            strip(
              ['fetched|kept|lost|fetched', 'taken|kept|lost|gone', 'fetched|kept|lost|fetched'][i],
              [[3], [3], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Leaving takes a moment, too',
        `A copy that’s sent home doesn’t disappear at once. It gets a signal and usually has 30 seconds. That’s enough for a good goodbye: take nothing new, finish what’s in your hands, put back what you’ve taken from the queue.

The best test is a rude one. Close a random copy in the middle of the day, every day. If nobody notices, your pockets are empty. If somebody does, it’s good that it happened at two in the afternoon.`,
        cheat(
          'Nothing in the pockets',
          'Baskets, logins: A shared store|Files: Object storage|Reminders: A row with a date|A cache: Fine, it’s only borrowed|Being sent home: Finish what you’ve started|The test: Close one at random, every day',
        ),
      ),
    ],
  ),
  1682: lesson(
    [
      page(
        'The line goes around the block',
        `On Friday evening, 90 photos a minute come in. One helper puts them on cards and can do ten. Next to it, a scaler is watching, with a clear rule: if the CPU goes above 70%, call for help.

The CPU is at 24%. The helper sends a photo to another service, waits, gets it back, waits again. Waiting doesn’t cost any CPU. So the scaler sees a relaxed helper and does nothing, while the line grows by 80 photos a minute.`,
        columns(
          'CPU:24|Alarm at:70|In line after 5 min:400',
          '',
          'what the scaler sees, and what it doesn’t',
        ),
      ),
      page(
        'What are they waiting for?',
        `CPU isn’t a bad sign in general. It just answers a certain question. So first ask what your program is short of when it’s busy.`,
        choose(
          'Resizing photos|Waiting for others|Holding open chats',
          [
            '{} is real work. Here, CPU is a good sign: at 70%, it’s time for another copy.',
            '{} makes a program busy without sweat. Count what’s waiting: letters in a queue, or requests that are open right now.',
            '{} hardly needs anything, except memory and connections. Count those: 5,000 per copy, and then call the next one.',
          ],
          (i) =>
            columns(
              [
                'CPU:92|Memory:30|Waiting:8',
                'CPU:14|Memory:25|Waiting:95',
                'CPU:9|Memory:78|Waiting:20',
              ][i],
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'From a line to a number',
        `The calculation is short. Say one helper should have at most 20 photos ahead of it. With 170 in the line, you need nine helpers. That’s what a tool such as [[KEDA]] does in Kubernetes: every 30 seconds, it looks at your queue, and passes the result on.

How do you find the 20? From the wait that you can accept. A helper does ten photos a minute. If nobody’s supposed to wait for more than two minutes, 20 is just right. So start with the promise to the customer, and not with a number that feels good.`,
        code('helpers = line / per_helper\n        = 170 / 20\n        = 8.5, so 9', [2]),
      ),
      page(
        'Quick to call, slow to send home',
        `The two directions aren’t equally urgent. If you call too late, it costs customers. If you send somebody home too late, it costs a few cents.`,
        flip(
          'In both directions at once=The line gets short for a moment, and seven helpers go home. A minute later, the next photos arrive, and all seven have to come back.',
          'Send them home later=Calling is immediate. Sending somebody home takes a few quiet minutes in a row. The curve gets a gentle back.',
          runs('Helpers:9 2 8 1 9 2', [1, 3, 5]),
          runs('Helpers:9 9 9 9 7 4'),
        ),
      ),
    ],
    [
      page(
        'The limits of calling for help',
        `More helpers don’t always help. Each of them talks to the database, and it only has 200 connections. The service that puts photos on cards allows 100 calls at once. From there on, every new helper just makes the others wait longer. So set an upper limit, and choose it by what’s behind.

And watch the age of the oldest photo, besides the length of the line. Forty photos can mean four minutes or four seconds. The customer only feels the minutes.`,
        cheat(
          'Count the line, not the sweat',
          'Real calculating: CPU is fine|Mostly waiting: Length of the line|Helpers: Line, divided by what one can manage|Up: At once|Down: After a few quiet minutes|At most: What the database can take',
        ),
      ),
    ],
  ),
  1683: lesson(
    [
      page(
        'Ninety seconds is a long time',
        `The scaler has done its job: it’s called ten more copies of the shop. But where are they supposed to go? All three machines are full. So the cluster orders a fourth one. The cloud finds a machine, starts it, loads the images, checks if everything’s all right. After about a minute and a half, the first copy can sit down.

During that time, the old copies have to do the work alone. The ad on TV lasts 20 seconds. By the time the seats are there, half of the people have given up.`,
        story(
          ':bolt: 0 s=Ten copies are called.|:letters: 5 s=No room. A machine is ordered.|:calendar: 60 s=It starts and gets ready.|:key: 90 s=The first copy sits down.',
        ),
      ),
      page(
        'Four parts of a slow start',
        `Before you pay for warm chairs, make the way to them shorter. It has four parts. Tap each one to see what helps.`,
        parts(
          'row',
          'Notice=The scaler looks every 15 or 30 seconds. Something that’s coming at a fixed time, such as an ad, can be put in the calendar.|Order=The cloud needs 30 to 60 seconds to hand over a machine. There’s not much you can do about that.|Load=Fetching the image takes a second if it’s small and half a minute if it’s two gigabytes. Keep it small.|Warm up=The program connects, reads, fills its cache. Do as little as possible of that before the first visitor.',
        ),
      ),
    ],
    [
      page(
        'Guests who are paid to get up',
        `Here’s the trick. Start a few copies that do nothing at all. They sleep, and they take up as much room as a real copy. To the cluster, they’re guests like any others, so it keeps enough machines for them, too.

What makes them different is their rank. They have the lowest [[priority]] in the house. When a real copy needs a seat and there isn’t one, the cluster asks a sleeper to leave, and that takes a second. The sleeper then waits for a new machine. It’s got all the time in the world.`,
        code(
          'kind: PriorityClass\nmetadata:\n  name: keeps-a-chair-warm\nvalue: -1000',
          [3],
          'Everybody else has 0',
        ),
      ),
      page(
        'What does a warm chair cost?',
        `You pay for sleeping guests just as you do for working ones. So how many of them do you want?`,
        dial(
          'Chairs kept warm',
          [0, 16, 4],
          (n) =>
            `{} ${n === 1 ? 'chair' : 'chairs'} at $15 a month ${n === 1 ? 'costs' : 'cost'} **$${n * 15}**. With them, a rush of ${n ? `up to ${n}` : 'any size'} ${n ? 'gets a seat at once' : 'has to wait for a machine'}. ${n === 0 ? 'That’s fine for a report at night.' : n < 9 ? 'A cheap insurance for a shop.' : 'Did you ever have that many at once? Look it up first.'}`,
          (n) => waffle(n ? `Working:20|Kept warm:${n}` : 'Working:20'),
        ),
      ),
    ],
    [
      page(
        'Only as warm as you need it',
        `Don’t guess the number. Look at the worst two minutes of the last month: how many copies came in the time that a machine needs to start? That’s how many chairs you need. Make it a rule and not a number, and it grows along with the shop, for example one chair for every four copies at work.

At night, when nobody orders flowers, you can let the sleepers go home. And if machines start in ten seconds someday, you won’t need this lesson anymore.`,
        cheat(
          'Keep a chair warm',
          'First: Smaller images, quicker starts|Then: Placeholders with the lowest rank|How many: What comes while a machine is starting|As a rule: One chair for every few copies|Known dates: Call them before the ad|At night: Send the sleepers home, too',
        ),
      ),
    ],
  ),
  1684: lesson(
    [
      page(
        'Fast in front, slow behind',
        `The shop can take twelve orders a minute. Binding manages twelve as well, and wrapping does six. What happens? For the first two minutes, nothing. The box in front of the wrapping table fills up, and nobody thinks anything of it. Then bouquets are lying on the floor.

In software, the floor is the memory. A queue without a limit looks patient. It takes and takes, every letter gets older, and one night the program falls over, along with everything that was in it.`,
        runs('Shop:12 12 12 12 12|Wrap:6 6 6 6 6|Box:6 12 18 24 30'),
      ),
      page(
        'A box with an edge, and then?',
        `So every box gets a limit. That’s the easy half. The other half: what happens when it’s full? There are exactly three answers.`,
        choose(
          'Throw it away|Drop the oldest|Make them wait',
          [
            '{}: good for things that come again anyway, such as the position of a courier. In five seconds, there’s a new one.',
            '{}: good if only the latest counts. Yesterday’s weather can go when today’s comes in.',
            '{}: right for orders. The one in front may only go on when there’s room. The word for this is backpressure.',
          ],
          (i) =>
            strip(
              ['1|2|3|4', '2|3|4|5', '1|2|3|4'][i],
              [[], [3], []][i],
              ['|||', '|||new', '|||5 waits'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The brake has to reach the front',
        `Once wrapping says “I’m full”, binding has to stop. Then binding’s own box fills up, and it also says “I’m full”. And so on, station by station, until the message is at the front door. This is called [[backpressure]].

If a single station in the middle doesn’t play along, it ends there, and it’s the floor again. Look for those places: a list in memory that anybody can add to, a queue without a limit, an “I’ll do that later” without a number. In the simulator, a brake in the back alone didn’t save a single bouquet.`,
        wire(
          'Shop:0:0|Binding:1:0|Wrapping:2:0|Customer:0:1',
          '2>1 I’m full|1>0 me, too|0>3 from 3 pm?',
          [0],
        ),
      ),
      page(
        'Push or pull?',
        `There’s an elegant way to have all this for free: turn the direction around. Then the slow one sets the pace.`,
        flip(
          'Push=The one in front hands over whatever’s ready. The one behind has to cope. You need a brake.',
          'Pull=The one behind says “next, please” when there’s room. Nobody can be flooded, because nothing comes that wasn’t asked for.',
          lanes('Binding|Wrapping', '0>1 here|0>1 here|0>1 here|1>0 stop!'),
          lanes('Binding|Wrapping', '1>0 next, please|0>1 here|1>0 next, please|0>1 here'),
        ),
      ),
    ],
    [
      page(
        'Tell the customer',
        `What does the front door do with the message? That’s not a technical question anymore. The shop can say “delivery from 3 pm”. It can take fewer orders, or show only bouquets that are quick to bind. All of that is better than taking the money and hoping.

And one more thing: the brake doesn’t make anything faster. It only stops things from breaking. If you want to sell more, strengthen the slowest station. Everything else is already waiting for it.`,
        cheat(
          'Slower, please',
          'Every box: Has an edge|Full: Drop, replace, or make them wait|The brake: Goes all the way to the front|Best of all: Pull instead of push|The front door: Gives an honest time|More speed: Only at the slowest station',
        ),
      ),
    ],
  ),
  1685: lesson(
    [
      page(
        'A number in a file',
        `Somewhere in Posy’s code, there’s a line: at most 40 calls to the bank at once. Someone tried it out two years ago. It was right back then.

Since then, the bank has moved, its database has grown, and on Mondays it does its bookkeeping. Sometimes it has room for 40, sometimes for 14. If you call with 40 anyway, each answer takes three times as long, and all of them do. If you carefully write 10 instead, most of the room stays empty. There’s no right number. There’s only a right number for now.`,
        columns(
          'At noon:40|On Mondays:14|In the evening:30',
          '',
          'how many calls the bank has room for',
        ),
      ),
      page(
        'What more pushing does',
        `Up to a point, more calls at once mean more answers. After that, there’s only more waiting. Find that point here.`,
        dial(
          'Calls at once',
          [2, 60, 10],
          (n) => {
            const ms = Math.round(50 * Math.max(1, n / 20)),
              done = Math.round((1000 / ms) * n)
            return `With {} calls and room for 20, an answer takes **${ms} ms**, and the bank does **${done}** a second. ${n < 18 ? 'There’s still room.' : n < 23 ? 'This is the sweet spot: full, and nobody’s waiting.' : 'Not one more than with 20, and everybody waits longer.'}`
          },
          (n) =>
            columns(
              `Answers per second:${Math.round((1000 / (50 * Math.max(1, n / 20))) * n)}|ms per answer:${Math.round(50 * Math.max(1, n / 20))}`,
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'The answer time gives it away',
        `The bank doesn’t tell you how much room it has. But you can feel it. As long as there’s room, an answer takes 50 milliseconds. If it suddenly takes 100, there’s a line inside, and half of your calls are in it. So take half as many. If it’s back to 50, carefully try a few more.

That’s [[adaptive concurrency]]. Netflix has published a library for it, and the proxy Envoy has it built in. The idea is a lot older, by the way: TCP has been feeling its way through the Internet like this since the eighties.`,
        loop('Measure the time|Slower? Take fewer|Normal? Try a few more|Wait a moment'),
      ),
      page(
        'What to compare with',
        `“Slower” than what? You need to know the best time to compare with, and that one can change over the months, too.`,
        walk(
          'Remember the best=The quickest answer of the last minutes: 50 ms. That’s what an empty bank looks like.|Compare=Now it’s 100 ms. 50 divided by 100 is a half, so take half as many.|Look again=The bank has moved, and even the best answer takes 70 ms now. If you still compare with 50, you’ll always think it’s busy.|Step aside=So now and then, take very few calls for a second, and measure the best time anew.',
          (i) =>
            columns(['Best:50|Now:50', 'Best:50|Now:100', 'Best:50|Now:70', 'Best:70|Now:70'][i], ' ms'),
        ),
      ),
    ],
    [
      page(
        'And the ones that don’t fit?',
        `If only 14 fit, what do you do with the 15th? Let it wait for a moment, or send it back right away with “please try again soon”. A quick no is better than a slow maybe, because whoever gets a no can do something else.

It works on both sides, by the way. A program can protect others by calling less. And it can protect itself, by letting fewer in. The second one is safer, since you can’t rely on all your callers to be this polite.`,
        cheat(
          'How many at once?',
          'A fixed number: Right on the day you measured it|The sign: Answers get slower|Slower: Take fewer, in proportion|Normal: Try a few more|Best time: Measure it again now and then|Doesn’t fit: A quick no',
        ),
      ),
    ],
  ),
  1686: lesson(
    [
      page(
        'The accident has been cleared',
        `You know it from the highway. There’s a jam, you crawl along for an hour, and in the end, there’s nothing there. No accident, no roadworks. There was something, much earlier. The jam has outlived its cause.

Computers can do that, too. For two minutes, the shop’s database was slow. Then it was fine again. But an hour later, nearly every order still fails, though the load is no higher than before. Whoever looks for the broken part won’t find one. Nothing’s broken anymore.`,
        runs('Database:ok bad! bad! ok ok ok ok|Orders:ok bad! bad! bad! bad! bad! bad!', [], true),
      ),
      page(
        'The circle that feeds itself',
        `There has to be something that keeps the jam alive, long after its cause is gone. Step around the circle once to see it.`,
        walk(
          'Too full=For two minutes, the shop can’t keep up. Answers come late, or not at all.|Try again=Whoever gets no answer clicks again. Now it’s twice as many, and later three times.|Work for nobody=The shop works through the line. But the people at the front gave up long ago.|Even fuller=All capacity goes into answers that nobody’s waiting for. So the next ones fail as well, and try again.',
          (i) =>
            columns(
              [
                'Room:300|Asked:280',
                'Room:300|Asked:560',
                'Useful:110|For nobody:190',
                'Room:300|Asked:840',
              ][i],
              '',
              'requests per second',
            ),
        ),
      ),
    ],
    [
      page(
        'Two states, same load',
        `The strange part is that the same shop, with the same 280 orders a second, can be in two states. In one, everything runs. In the other, nearly nothing does, and it stays that way. All it takes is a push to get from the first to the second.

Researchers call this a [[metastable failure]]. They collected 22 such cases at 11 organizations, many of them well-known outages that lasted for hours. Retries were the most common fuel. A cache that had been emptied was another: without it, the database is overloaded, so it never gets around to filling the cache again.`,
        compare(
          ':home: Running=280 come in, 280 work. Nobody tries twice.',
          ':bolt: Stuck=280 come in, and with all the second tries, it’s 760. About 66 work.',
          columns('Asked:280|Works:280', ''),
          columns('Asked:760|Works:66', ''),
        ),
      ),
      page(
        'How do you get out?',
        `Waiting doesn’t help, and neither does a restart: the crowd outside is still there. You have to break the circle.`,
        choose(
          'Shut the door halfway|Stop the second tries|Add more copies',
          [
            '{}: let only half of them in for a few minutes. The shop clears the line, and then you open up again, bit by bit.',
            '{}: the best cure, if you can reach the callers. That’s why each program should have a limit for its retries, long before.',
            '{}: it helps if they come quickly. But at three times the load, you’d need three times as many, and the database is still the same one.',
          ],
          (i) =>
            columns(
              ['Asked:140|Room:300', 'Asked:280|Room:300', 'Asked:840|Room:900'][i],
              '',
              'requests per second',
            ),
        ),
      ),
    ],
    [
      page(
        'Keep away from the edge',
        `At 180 orders a second, the shop recovers by itself every time. At 280, one push is enough. And nobody can tell the difference by looking at a screen, since both are green.

So test it. Take away part of the capacity for two minutes, at the load of a busy day, and give it back. Does everything return to normal on its own? If it does, you’re far enough from the edge. If not, better find out on a Tuesday morning, with a coffee next to you.`,
        cheat(
          'The jam that stays',
          'The sign: The cause is gone, and it’s still down|The fuel: Second tries, empty caches|Out of it: Shut the door halfway, open it slowly|No use: Waiting, or restarting everything|Before: Limit the retries, answer the newest first|Test: Take capacity away, and give it back',
        ),
      ),
    ],
  ),
  1687: lesson(
    [
      page(
        'One rotten apple',
        `Posy also offers its service to other florists: 56 small shops order through it. One Tuesday, one of them gets a new app. It has a mistake in it, and its requests make a program crash. Copy 1 goes down. The app tries again and lands on copy 2.

After half a minute, it’s been through all eight copies, and then it starts again from the front. 55 shops can’t sell flowers, because the 56th has a mistake in its app. More copies wouldn’t have helped. The apple would have rolled a little longer.`,
        strip('✗|✗|✗|✗|✗|6|7|8', [4], '||||now here|||'),
      ),
      page(
        'Compartments, like in a ship',
        `The first idea is a good one: don’t let everybody go everywhere. Split the copies into groups, and give each customer one group.`,
        flip(
          'One big room=Eight copies for all 56. If one of them breaks everything it touches, all 56 are affected.',
          'Four compartments=Two copies each, for 14 shops. The broken app sinks one compartment, and 13 neighbors with it. The other 42 are dry.',
          waffle('Affected:56'),
          waffle('Affected:14|Dry:42'),
        ),
      ),
    ],
    [
      page(
        'Now shuffle',
        `Thirteen neighbors still have bad luck, only because they’re in the same compartment. Can we do better with the same eight copies? Yes, if you deal them out like cards. Shop A gets copies 1 and 5. Shop B gets 1 and 7. Shop C gets 3 and 5.

Eight cards make 28 different hands of two. When A’s app breaks copies 1 and 5, B still has 7, and C still has 3. Only somebody with exactly the same hand has nothing left. This is [[shuffle sharding]]. Amazon uses it for its DNS service, among other things.`,
        table(
          'Shop,Copies,After A’s app/A,1 and 5,nothing left/B,1 and 7,7 still works/C,3 and 5,3 still works/D,2 and 6,didn’t notice',
        ),
      ),
      page(
        'More cards in the deck',
        `The nice thing about it is how quickly the number of hands grows. Add a few copies, and watch both numbers.`,
        dial(
          'Copies',
          [4, 40, 8],
          (n) => {
            const h = (n * (n - 1)) / 2
            return `{} copies make **${h}** different hands of two. A broken app takes ${h < 1000 ? `**${(100 / h).toFixed(100 / h < 1 ? 2 : 1)}%** of all customers` : 'hardly anybody'} down with it. ${n < 7 ? 'That’s hardly better than fixed groups.' : n < 20 ? 'No extra machine needed, only another way to share them out.' : 'At this point, most customers have a hand of their own.'}`
          },
          (n) => columns(`Copies:${n}|Hands:${(n * (n - 1)) / 2}`, ''),
        ),
      ),
    ],
    [
      page(
        'Two things it needs',
        `It only works if everybody can play their second card. If copy 1 doesn’t answer, B’s app has to try copy 7 by itself. Without that, half of B’s requests fail, and the trick is worth only half as much.

And all copies must be able to serve everybody. If the data of a customer is only on one of them, there’s nothing to shuffle. So it suits front doors, DNS, queues and workers. You deal the hands once, for example with a calculation from the customer’s number, and then leave them alone.`,
        cheat(
          'Dealt like cards',
          'All for all: One bad customer, everybody down|Fixed groups: One group down|Shuffled hands: Only those with the same hand|8 copies, 2 each: 28 hands|Needs: Apps that try the second card|Fits: Front doors, queues, workers',
        ),
      ),
    ],
  ),
  1688: lesson(
    [
      page(
        'Everything at the same time',
        `February 13, ten to midnight. The shop runs in four copies. One of them crashed a minute ago and is coming back right now. At this moment, an ad runs on TV, and instead of 250, there are 520 requests a second.

“What do you do?” is the question in the interview. The interviewer doesn’t want to hear a tool. They want to see if you know which of these problems makes the others worse, and what you’d do first. Each one alone would be harmless.`,
        note('23:50', 'Copies: 3 and a half|Can do: 300 to 400|Come in: 520|How long: 3 minutes'),
      ),
      page(
        'A long line is a promise you can’t keep',
        `Three hundred requests a second get done. If there’s room for 6,000 in the line, the last one waits for 20 seconds.`,
        dial(
          'Room for how many hundred?',
          [2, 60, 30],
          (n) =>
            `With room for {} hundred, the last one waits for about **${((n * 100) / 300).toFixed(1).replace('.0', '')} seconds**. ${n <= 6 ? 'That’s all right. Whoever doesn’t fit hears it at once.' : n <= 18 ? 'Many will click again in that time, and be in the line twice.' : 'By then, they’ve closed the page. You’re working for nobody.'}`,
          (n) => columns(`Patience:3|Wait:${((n * 100) / 300).toFixed(1).replace('.0', '')}`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Welcome back, take it easy',
        `The fourth copy is back, and the load balancer is happy: finally! It sends a quarter of all requests right away. But the copy has just started. Its cache is empty, its connections aren’t open yet, and each request takes four times as long. The health check says “too slow”, and it’s taken out again. A minute later, the same thing happens again.

What helps is a [[slow start]]: first a few requests, and then more every second, until it carries its share. Most load balancers can do that. It’s one line, and in most places it isn’t turned on.`,
        strip('15|30|45|60|75|90|100', [6], 'start||||||all'),
      ),
      page(
        'Who can go home?',
        `520 come in, and even with four copies, only 400 get done. Somebody has to be sent away. Decide who, before it’s decided by chance.`,
        parts(
          'stack',
          'Orders=They pay for everything else. They get in as long as there’s any room at all.|Looking at bouquets=Important, but it works from a cache. An old price for a minute is all right.|Previews=Nice to have. For three minutes, there’s just a photo without the text.|Statistics=Can wait until tomorrow. They’re the first to go.',
        ),
      ),
    ],
    [
      page(
        'In this order',
        `Begin with what works at once and by itself: a short line, with orders first. That keeps the shop alive, even if nothing else works. Then make sure that the fourth copy stays up, because each time it falls, you lose a quarter. Only then come new copies. They need 90 seconds, and that’s half of the burst.

And then say what you’d do on February 12: put the ad into the calendar, call the copies an hour before, and rehearse all of this once. The best answer to a burst is to be expecting it.`,
        labels(
          'stack',
          'Now=A short line. A quick no for the rest.|Now=Orders before previews.|In a minute=The fourth copy, slowly.|In two minutes=More copies, by the length of the line.|The day before=The date in the calendar, and a rehearsal.',
        ),
      ),
    ],
  ),
}
