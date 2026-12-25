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
  lengths,
  tiles,
  story,
  note,
  wire,
  labels,
  ladder,
  stack,
  table,
  waffle,
  race,
  venn,
  steps,
  balance,
  cascade,
} from '../../read/model.ts'

export default {
  1425: lesson(
    [
      page(
        'One kitchen, or eight?',
        `In a small restaurant, one kitchen does everything. The cook shouts "two fries!", and they're there. Now somebody suggests a kitchen for each dish, spread over the city. The fries would come by courier.

It's the same with programs. If all parts live in one program, a [[monolith]], they talk to each other in no time at all. If you cut it into separate services, each conversation goes over the network. It takes a few milliseconds and can fail. So why would anybody do that? Mostly because of the cooks, and not because of the food.`,
        compare(
          'One program=Calls take nanoseconds and never get lost. Everybody works on the same thing',
          'Many services=Calls take milliseconds and may fail. Each team works on its own',
        ),
      ),
      page(
        'Where do you cut?',
        `Look at who talks to whom. Between some parts, there's a constant chat. Others exchange a word a day. Cut through the quiet lines.`,
        choose(
          'Seats and cart|Tickets and mail|Everything apart',
          [
            '{}: nine calls per click go across the cut. Each click gets 27 ms slower, and whatever you change, you change twice.',
            '{}: one call per order, and it’s fine if the mail goes out a minute later. A perfect place to cut.',
            '{}: 39 calls over the network for a single click. And 20 people have to look after eight programs.',
          ],
          (i) => columns(`Calls across the cut:${[9, 1, 39][i]}`, '', 'per click'),
        ),
      ),
    ],
    [
      page(
        'It’s about people',
        `Six people can share one program. They sit in the same room and know what the others are doing. With sixty, somebody's always breaking something for somebody else, and before every release, everyone waits for everyone.

That's the best reason to cut: a team gets its own part, and can change it on a Tuesday without asking anyone. A good rule of thumb is one service per team, or a few at most. If there are more services than people, you've gone too far. Each one wants updates, alarms and somebody who still knows it in two years.`,
        columns(
          '6 people:1|20 people:3|60 people:9|200 people:28',
          '',
          'About as many services as teams',
        ),
      ),
      page(
        'Rooms, without moving out',
        `There's a step in between that many people skip. You put up walls inside the one program, and it stays one program.`,
        flip(
          'A big ball=Every part reaches into every other one. Changing the price of a ticket breaks the monthly report.',
          'Rooms with doors=Each part has a door, and the others may only use that. No network, no couriers. If you do want to move a part out someday, it’s ready.',
          wire(
            'Shows:0:0|Cart:1:0|Mail:0:1|Reports:1:1',
            '0<>1 prices|0<>2 texts|1<>3 totals|2<>3 names|0<>3 dates|1<>2 people',
            [],
          ),
          wire(
            'Shows:0:0|Cart:1:0|Mail:0:1|Reports:1:1',
            '0>1 “Add this seat”|1>2 “Order 7 is paid”|1>3 “Order 7 is paid”',
            [],
          ),
        ),
      ),
    ],
    [
      page(
        'Big companies do both',
        `Shopify runs an enormous shop system. In 2017, its developers were getting in each other's way in one huge program. They didn't cut it into hundreds of services. They built walls inside it, and gave each room an owner.

Others went back. A team at Amazon's Prime Video had built a tool out of many small pieces that kept handing pictures to each other. In 2023, it put them into one program, and reported far lower costs. Neither is a law. Both teams looked at where their parts talk to each other, and cut there or didn't.`,
        cheat(
          'Before you cut',
          'Reason: Teams wait for each other, or one part needs far more machines|Where: Along the quietest line|How many: About one per team|First: Walls inside the one program|Never: Two services that always have to change together',
        ),
      ),
    ],
  ),
  1426: lesson(
    [
      page(
        'Dinner for ten',
        `Ten friends meet for dinner, and nobody orders until everybody's there. Each of them is on time nine out of ten times. How often do you eat late? Two out of three evenings.

A page that asks ten helpers and waits for all of them has the same problem. Each helper is quick 97 times out of 100. But the chance that all ten are quick *today* is only 74%. With forty helpers, it's 30%. So most of your pages are slow, although each helper looks just fine on its own.`,
        waffle('Quick pages:30|Slow pages:70'),
      ),
      page(
        'Turn up the number of helpers',
        `Each helper is slow 3 times out of 100, and that doesn't change. Watch what's left of the quick pages if you ask more of them.`,
        dial(
          'Helpers',
          '1|10|40|100',
          (n) =>
            `With {} ${n === 1 ? 'helper' : 'helpers'}, ${Math.round(100 * 0.97 ** n)} of 100 pages are quick. ${n === 1 ? 'Just like the helper.' : n === 10 ? 'One in four is slow.' : n === 40 ? 'Slow has become normal.' : 'You’ve built a machine that finds the slowest one.'}`,
          (n) =>
            columns(
              `Quick:${Math.round(100 * 0.97 ** n)}|Slow:${100 - Math.round(100 * 0.97 ** n)}`,
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Ask a second one',
        `Here's a trick that Google described in 2013. Send a question to one helper. Nearly always, the answer's there within 40 milliseconds. If it isn't after 50, ask another one, and take whichever answer comes first. That's a [[hedged request]].

It works because slowness is usually bad luck. The first helper was just tidying up its memory. The second one probably isn't. And since you only ask twice in the few slow cases, it means about 3% more work. In Google's experiment, the slowest answers went from 1,800 milliseconds down to 74.`,
        ladder(
          'Page|Helper 1|Helper 2',
          '0>1:0:8:Question|0>2:30:38:Same question|2>0:46:56:Answer|1>0:84:94:Too late',
          '1:20:tidying up|0:30:50 ms',
        ),
      ),
      page(
        'Do you need everyone?',
        `Another way is to go without the stragglers. Whether you may do that depends on what would be missing. Tap a few cases.`,
        parts(
          'grid',
          'Search results=99 of 100 parts have answered. Show them. Nobody misses the last one.|Recommendations=One source is late. Show the others.|Account balance=Nothing may be missing. You have to wait, or show an error.|Is it still free?=If it doesn’t answer, you may not guess. Wait, or ask later.',
        ),
      ),
    ],
    [
      page(
        'Not everything twice',
        `Careful with one thing. If helpers are slow because they're overloaded, asking again makes it worse. So limit yourself: no more than 5% extra questions, and none when everything's slow. You'll see in the section on reliability how a small, helpful repetition can bring down a whole system.

And it only works for questions where asking twice does no harm. "What's the weather?" is fine. "Charge $40 to this card" isn't.`,
        cheat(
          'Against stragglers',
          'Ask fewer: Each helper less is a chance less to be slow|At the same time: Never one after the other|Second chance: After a short while, ask somebody else|Good enough: Do without the last few percent, if it’s allowed|Limit: At most 5% extra',
        ),
      ),
    ],
  ),
  1427: lesson(
    [
      page(
        'The party on the third floor',
        `You live in a house with thin walls. Most nights, it's quiet. Then somebody on the third floor turns fifty, and nobody sleeps. You've done nothing wrong, and it's still your night that's ruined.

Software for companies usually works like such a house. A thousand customers share the same servers and the same database, because that's cheaper for all of them. Then one of them imports two million addresses, and for the other 999, everything's slow. This is known as the [[noisy neighbor]] problem.`,
        labels(
          'grid',
          'Customer 1=quiet|Customer 2=quiet|Customer 3=imports 2 million rows|Customer 4=can’t work|Customer 5=can’t work either',
        ),
      ),
      page(
        'Three kinds of houses',
        `How much do the customers share? There are three common answers. Each step costs you more, and disturbs the neighbors less.`,
        choose(
          'Shared flat|Own apartment|Own house',
          [
            '{}: all in the same tables, each row marked with a customer number. Cheap, and one forgotten filter shows them each other’s data.',
            '{}: the same building, but a database of their own. Easier to move, easier to restore, more to look after.',
            '{}: their own machines. For banks and hospitals, and for the customer who pays as much as all the others together.',
          ],
          (i) => columns(`Cost:${[1, 4, 12][i]}|Quiet:${[2, 6, 12][i]}`),
        ),
      ),
    ],
    [
      page(
        'House rules',
        `Most neighbors aren't mean. They just don't notice. So agree on a limit for each one: so many requests per second, so many large reports at once. Whoever goes beyond gets a friendly answer, "slow down, try again in two seconds". That's an ordinary thing and has its own code, 429.

Too strict a limit is a waste. At night, when everyone else is asleep, one customer may well use the whole house. The best limits are generous if there's room, and only get strict when it's crowded. And a big import shouldn't stand in the same line as someone clicking a button.`,
        columns(
          'Quiet neighbors:480|The loud one, limited:520|Free:0',
          '',
          'Requests per second, of 1,000',
        ),
      ),
      page(
        'Split the house, and split the damage',
        `Limits don't help if one customer's data makes a server crash. Then all that matters is who else lives on it.`,
        dial(
          'Separate parts',
          '1|4|10',
          (n) =>
            n === 1
              ? 'With {} part, a crash hits all 1,000 customers. Your phone won’t stop ringing.'
              : `With {} separate parts, it hits ${1000 / n} of them. ${n === 4 ? 'The other 750 don’t even know.' : 'And you can try out new versions on one part first.'}`,
          (n) => columns(`Hit:${1000 / n}|Didn’t notice:${1000 - 1000 / n}`, '', 'customers'),
        ),
      ),
    ],
    [
      page(
        'Know who’s loud',
        `If it's slow and you can't say which customer is responsible, you can't do anything about it. So write the customer's number next to everything you measure, or at least next to the ten largest. Then a look is enough: "It's number 3, since 9:40, an import."

It helps with the bill as well. Quite often, the loudest customer pays the smallest fee. That's not their fault. Nobody ever told them, because nobody ever knew.`,
        table('Customer,Requests,Fee/Bakery,1200,20/Museum,9400,90/Theater,8100,90/Startup,612000,20'),
      ),
    ],
  ),
  1428: lesson(
    [
      page(
        'Nobody can hurry light',
        `From Sydney to New York and back, it's about 32,000 kilometers. In a glass fiber, light covers 200 kilometers in a millisecond. So a question and its answer need at least 160 milliseconds, even if your server answers in zero. Real cables take detours, which makes it 200 to 250.

No faster machine and no better code will change that. If you want people in Sydney to have a quick page, there's just one way: something of yours has to be in Sydney.`,
        lengths(
          'In the same city:2|Across a continent:60|Around the world:240',
          ' ms',
          'There and back',
        ),
      ),
      page(
        'Four times back and forth',
        `Distance is bad. What's worse is how often you travel it. Before a page appears, a browser and a server often talk several times.`,
        dial(
          'Round trips',
          '1|3|6',
          (n) =>
            `{} ${n === 1 ? 'trip' : 'trips'} from Sydney to New York ${n === 1 ? 'takes' : 'take'} ${(n * 0.24).toFixed(2)} seconds. ${n === 1 ? 'Far, but bearable.' : n === 3 ? 'Say hello, agree on encryption, ask for the page. That’s already three.' : 'The page asks for its data only after it has loaded, and then for more. Now it feels broken.'}`,
          (n) => columns(`From Sydney:${n * 240}|From New York:${n * 5}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'What moves easily, and what doesn’t',
        `Pictures, videos and program code can be copied to hundreds of places. They're the same for everyone and rarely change. For this, you rent a [[CDN]], a network of servers near all big cities. It's usually the first step, and it brings the most for your money.

The next step is harder: programs near the people. And the hardest is data. If somebody in Sydney changes something, somebody in New York should see it. The message needs time for the trip, no matter who carries it. So there's one place where changes are made, and all others are copies.`,
        labels(
          'stack',
          'Pictures and code=Copy them everywhere. Easy.|Reading data=Copies in three regions, a moment behind.|Changing data=One home. The way there stays long.',
        ),
      ),
      page(
        'One home, or several?',
        `Do changes really have to travel around the world? Not if you decide for each customer where home is. That has a price, too.`,
        flip(
          'One home for all=New York keeps the truth. Someone in Tokyo waits 160 ms for each purchase. Simple, and there’s never an argument.',
          'A home for each customer=Someone from Tokyo has their account in Tokyo. Quick for them, and the law may even demand it. But a trip to New York means a long way home.',
          wire('Tokyo:0:0|Frankfurt:0:1|New York:1:0', '0>2 Every change|1>2 Every change', [2]),
          wire(
            'Tokyo person:0:0|Tokyo:1:0|Frankfurt person:0:1|Frankfurt:1:1',
            '0>1 2 ms|2>3 2 ms',
            [1, 3],
          ),
        ),
      ),
    ],
    [
      page(
        'Go where the people are',
        `Don't draw a map with twenty flags. Look at where your visitors are. With three well-chosen places, most of the world is within 60 milliseconds, and each further one helps fewer people. But every place has to be paid for, updated and watched.

And first, fix the trips. A page that asks one question instead of four is four times faster in Sydney, at no cost. That's often more than a new data center would bring.`,
        cheat(
          'Closer to the people',
          'First: Fewer trips per page|Then: Pictures and code from the edge|Then: Copies for reading, where most people are|Last: More than one home for changes|Remember: Each place has to be fed and watched',
        ),
      ),
    ],
  ),
  1429: lesson(
    [
      page(
        'What does a cup of coffee cost?',
        `A café owner knows it: beans 30 cents, milk 10, cup 5, rent and wages 90. If beans get more expensive, they know what to do.

Ask a software team what a click costs, and most of them shrug. They know the bill at the end of the month, one large number. But a number like that can't tell you anything. Is $48,000 a lot? For 40 million clicks, it's 0.12 cents each. If a visitor brings you 5 cents, you're doing well. If a visitor brings 0.1 cents, each new one makes you poorer.`,
        balance('One visit brings 0.10 ¢', 'One visit costs 0.12 ¢', 1),
      ),
      page(
        'Take the bill apart',
        `Divide each line by the number of clicks. Then you can see what one of them costs, and where it goes. Tap through Curtain's bill.`,
        parts(
          'stack',
          'Data sent out=27%. Two megabytes for each page, mostly posters. It’s the biggest line, and no one had looked at it.|Logs=22%. Every success is written down in detail and kept for a year.|Servers=18%. They’re idle 70% of the time.|Database=15%. One of the three copies isn’t used by anyone.|Outside helpers=12%. The same address is looked up again and again, for a fee.|Between buildings=8%. Services in different zones call each other.',
        ),
      ),
    ],
    [
      page(
        'The surprise is always somewhere else',
        `When people want to save money, they start with the servers. Those are easy to imagine. But the big surprises hide in lines that nobody understands: data transfer, log storage, a test system that has been running since March.

So start with the largest bar, whatever it's called. Cutting the biggest one in half brings more than getting rid of the smallest one completely. It's the same rule as for speed. First find out where it goes, and only then change something.`,
        columns(
          'Data out:320|Logs:260|Servers:210|Database:180|Helpers:140|Between:90',
          '',
          'Dollars per million clicks',
        ),
      ),
      page(
        'More visitors, more cost?',
        `The line to watch isn't the total. It's the cost per click, over time. It can go in three directions, and each one tells you something.`,
        choose(
          'It falls|It stays|It rises',
          [
            '{}: healthy. The fixed things, such as a database, are shared by more and more people.',
            '{}: fine. Twice as many visitors cost twice as much. At least you can plan with it.',
            '{}: careful. Something grows faster than your visitors. Maybe each page searches through everything that has ever been sold.',
          ],
          (i) =>
            lines(
              [
                'Cost per click:10 8 6.5 5.4 4.6 4',
                'Cost per click:6 6 6 6 6 6',
                'Cost per click:4 4.4 5 6 7.6 10',
              ][i],
              'month by month',
              'cents',
            ),
        ),
      ),
    ],
    [
      page(
        'What isn’t on the bill',
        `One evening of work by two people costs more than a small server does in a year. So don't spend three weeks to save $40 a month. And don't build something yourself just because the finished one seems expensive, before you've added up your own time.

The other way around, some savings are expensive. If you leave out the spare server, you save $300, until the day the only one breaks. Write down what each saving might cost you on a bad day. Then it's a decision, and not an accident.`,
        cheat(
          'Money per click',
          'Divide: Each line of the bill by the number of clicks|Start: With the largest bar|Watch: Is the cost per click going up?|Count: Your own time, too|Before you cut: What does it cost on a bad day?',
        ),
      ),
    ],
  ),
  1430: lesson(
    [
      page(
        'The suitcase',
        `There are two ways to get a heavy suitcase up the stairs. You can find someone stronger. Or you open it and ask yourself why there are four coats in there.

Most talk about growth is about stronger people: more servers, bigger machines, better networks. But the cheapest work is the work you don't do. If a page is half as big, your network is suddenly twice as fast, for all visitors at once. No server was bought, and nobody has to look after anything new.`,
        columns('Today:3940|After cleaning up:507', ' KB', 'Curtain’s start page'),
      ),
      page(
        'What’s in the suitcase?',
        `Take the page apart, and look at each piece. For nearly all of them, there's a simple fix that nobody will notice.`,
        parts(
          'grid',
          'Posters=1,900 KB. Sent as big as a wall and shown as big as a stamp. In the right size, 210.|Program=620 KB. Two thirds are for pages you haven’t opened. Load those later.|Trackers=540 KB from eleven companies. Nobody remembers why.|Data=480 KB. All the fields of all the shows, for a list of names.|Fonts=310 KB for four styles. Two are used.|The page itself=90 KB. Compressed, it’s 22.',
        ),
      ),
    ],
    [
      page(
        'On your desk, it’s always fast',
        `Your computer is new, and the office has a fast line. You'll never see the problem there. A train passenger with a three-year-old phone sees it every day.

So look at your page the way they do. Every browser has a switch for it in its developer tools: slow network, slow phone. Try it for five minutes, and you'll want to clean up at once. Then set a limit, such as "the start page stays under 600 KB", and let a program check it with every change. Weight comes back one harmless little piece at a time.`,
        lengths(
          'In the office:0.6|At home:3.5|On the train:21',
          ' s',
          '3,940 KB, until everything’s there',
        ),
      ),
      page(
        'Not just pages',
        `The same question works everywhere: does anybody really need this? Look at three more places where work can simply disappear.`,
        choose(
          'A message|A calculation|A feature',
          [
            '{}: a service sends 40 fields, and the receiver uses three. Send three, and there’s less to pack, carry and unpack.',
            '{}: the ranking is recalculated every minute. People look at it twice a day. Once an hour is plenty.',
            '{}: an export that two people used last year. It needs care with every change. Ask those two, and take it out.',
          ],
          (i) =>
            columns(
              ['Sent:40|Used:3', 'Calculated:1440|Looked at:2', 'Who can use it:50000|Who does:2'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Weigh it before you lift it',
        `Before you add something, ask four questions in this order. Can we leave it out? Can we make it smaller? Can we do it less often? Can we do it later? Only if the answer is no four times is it time for a bigger machine.

It's a question of habit. Every server you didn't need can't break, doesn't have to be updated and costs nothing at night. The best systems are often the ones where somebody was good at saying, "Do we really need that?"`,
        steps('Leave it out|Make it smaller|Do it less often|Do it later|Then: a bigger machine'),
      ),
    ],
  ),
  1431: lesson(
    [
      page(
        'Six people and a garage',
        `Curtain started with one server under a desk. Everything ran on it: the pages, the program, the database. For a hundred users, that was exactly right.

In this lesson, it grows from 100 to 10 million. At each size, something new gets tight, and you have to decide what to build. If you're too late, it breaks at the worst moment. If you're too early, you spend money and weeks on something that nobody needs, and have to look after it, too. The art is to do the *next* right thing.`,
        columns(
          '100:1|1,000:2|10,000:3|100,000:5|1 million:12|10 million:60',
          '',
          'Users, and how many servers they need',
        ),
      ),
      page(
        'One step at a time',
        `Walk up the stairs, one size after the other. At each one, look at what starts to hurt, and at what helps against it.`,
        walk(
          '1,000=Nothing’s slow. But if the disk dies, everything’s gone. So: backups, and try to restore one.|10,000=The program and the database fight over one machine. Give each its own, and add a second server.|100,000=The same pages, over and over. A cache, and posters from the edge.|1 million=The database can’t answer everyone. Copies for reading, and a list for whatever can wait.|10 million=It doesn’t fit anymore, and 60 people step on each other’s toes. Cut the data and the program.',
          (i) => columns(`Servers:${[1, 3, 5, 12, 60][i]}|People:${[2, 6, 12, 25, 60][i]}`),
        ),
      ),
    ],
    [
      page(
        'Know the next stair',
        `You don't have to build the next step. But you should know what it is, and what will tell you that it's time. Write down two or three numbers for that. "If the database is above 60% on a Friday evening, we'll start with the copies."

Then nobody has to argue about feelings. Look at how fast it's growing, too. If you double every three months and need two months to build something, you have to start at about 60 percent. Not when it hurts.`,
        lines('Load:10 13 17 22 29 38 50|Limit:50 50 50 50 50 50 50', 'months', ''),
      ),
      page(
        'What would you regret?',
        `Most decisions can be changed later. A few can't, or only with a lot of pain. Spend your time on those.`,
        flip(
          'Easy to change=Which cloud region, how many servers, which cache, the color of the buttons. Choose something sensible and go on.',
          'Hard to change=What identifies a customer. What a price is made of. Which data belongs together. Which addresses you’ve given to others.',
          columns('Days to change it:2'),
          columns('Days to change it:200'),
        ),
      ),
    ],
    [
      page(
        'The next right thing',
        `Looking back, it seems like a plan: one server, then three, then sixty. While it was happening, it was a row of ordinary Mondays. Somebody looked at the numbers, found the narrowest place and widened it.

That's the whole first section. Measure first. Find the one place where it's tight. Leave out what nobody needs, remember what's asked for often, share what's left. And build it when it's time. Next, we'll look at the same shop through different eyes: those of somebody who wants to get in without paying.`,
        cheat(
          'Growing',
          'Measure: Where is it tight, and how much room is left?|Leave out: The cheapest work is none|Remember: Answers that are asked for often|Share: Between servers that don’t remember anything|Cut: As late as you can, along quiet lines|Decide well: Only what’s hard to change',
        ),
      ),
    ],
  ),
}
