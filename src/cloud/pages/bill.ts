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
  strip,
  runs,
  wire,
  table,
  tiles,
  race,
  note,
  nest,
  stack,
  lengths,
  labels,
  loop,
} from '../../read/model.ts'

export default {
  1605: lesson(
    [
      page(
        'Like a receipt from the supermarket',
        `On the first of the month, the bill arrives: $6,675. That’s almost $2,000 more than last time. Below the total, there are 48 lines with names such as “data processing, regional, bytes”.

Nobody reads something like that from top to bottom, and you don’t have to. Three questions are enough: for what, for whom, and where? Every line belongs to a service, a team and a city. If you always sort by just one of them, a long list turns into four bars. And one of them sticks out.`,
        nest('Bill: $6,675|Diaries: $2,159|Covers: $1,928|Virginia: $1,862', 3),
      ),
      page(
        'What do you actually pay for?',
        `Almost everything on a cloud bill is one of four things. If you know the four, you can place any strange name.`,
        parts(
          'grid',
          'Time=Something is running, by the hour or second. Machines, databases, addresses.|Amount=Something is stored, for each gigabyte and month. Disks, buckets, backups, diaries.|Distance=Something moves, for each gigabyte. Mostly on the way out.|Number=Something is called, for each million times. Requests, letters, runs.',
        ),
      ),
    ],
    [
      page(
        'Follow the change, not the size',
        `At the top of the bill, there are the machines: $3,340. So start there? They cost $3,302 last month as well. The biggest line is the one you know best.

The mistake is hiding further down. Diaries went from $315 to $2,159. Somebody had set the cover program to “write down everything” to look for a bug. The bug’s long gone, and the program is still writing. So put two months next to each other and sort by the difference. That’s the whole trick.`,
        table(
          ',Last month,This month,More/Machines,$3302,$3340,$38/Disks,$653,$683,$30/Traffic,$489,$493,$4/Diaries,$315,$2159,$1844',
        ),
      ),
      page(
        'Go inside, one step at a time',
        `From 48 lines to one, in three steps. Each time, you only look at the group that has grown the most.`,
        walk(
          'All=48 lines, $1,916 more than last month.|Service=Diaries: 12 lines, $1,844 of it.|Team=Covers: 3 lines, all $1,844 of it.|City=Virginia: 1 line, $1,840 of it. Here it is.',
          (i) => columns(`Lines left:${[48, 12, 3, 1][i]}`),
        ),
      ),
    ],
    [
      page(
        'Names on everything',
        `You can only sort by team if every machine and every bucket says which team it belongs to. For that, there are labels, called [[tags]]: team, purpose, environment. Whatever has none ends up in a big heap called “other”, and nobody feels responsible for it. So nothing gets created without a tag.`,
        cheat(
          'A receipt with many lines',
          'Four kinds: Time, amount, distance, number|First look: What’s changed since last month?|Sort by: Service, then team, then city|Tags: Team, purpose, environment on everything|“Other”: Keep this heap small|Diaries: Often a surprise, set an end date|When: Every week, not only when it hurts',
        ),
      ),
    ],
  ),
  1606: lesson(
    [
      page(
        'Come in, it’s free',
        `Bringing data into a cloud costs nothing. A thousand photos, a whole archive, come on in! Getting it out again costs money, and quite a lot: about 9 cents for each gigabyte. This has a name of its own, [[egress]].

Clouds like you to stay. But there’s more behind it: every picture that a visitor looks at is data on its way out. For Owlbook, that’s ten terabytes a month. The photos lie there for $46, and showing them costs $900.`,
        wire('Eva’s photos:0:0|Cloud:1:0|Visitors:2:0', '0>1 free|1>2 9 cents for each GB', [1]),
      ),
      page(
        'Four directions, four prices',
        `The price depends on how far the data goes. Even inside the cloud, not every step is free, and that surprises many people.`,
        parts(
          'stack',
          'Out into the world=9 cents for each gigabyte. By far the most expensive direction.|To another city=2 cents. For copies far away, and for programs that live too far apart.|To another house=1 cent there and 1 cent back. It’s small, but programs talk to databases all day.|In the same house=Nothing.|Into the cloud=Nothing. Come on in.',
        ),
      ),
    ],
    [
      page(
        'The detour nobody saw',
        `The shop was in house A, and the database in house B. For safety, that’s fine. But for each page, the shop asked the database 40 questions, and got long answers. Eight terabytes a month walked across the street, at one cent there and one cent back.

$160 a month isn’t a disaster. But it’s a good example of what a bill can tell you: it doesn’t only show prices, it shows how a system is built. A strange line often means that two things are talking which should live together, or that somebody is asking far too often.`,
        compare(
          'Two houses=Each question crosses the street, 8 TB a month: $160.',
          'One house=They ask next door, and only the copy crosses the street.',
          wire('Shop:0:0|Database:1:0', '0>1 40 questions', [1]),
          wire('Shop:0:0|Database:0:1|Copy:1:1', '0>1 40 questions|1>2 the copy', [1]),
        ),
      ),
      page(
        'The largest saving is often the smallest file',
        `A photo from a phone has 4 megabytes. On a screen, a tenth of it looks just the same. Try what that means for the bill.`,
        dial(
          'Kilobytes for each picture',
          '4000|2000|*1000|400',
          (n) =>
            `With {} kilobytes for each picture, 2.5 million pictures a month are ${(n * 2.5).toLocaleString('en-US')} GB. That costs $${Math.round(n * 2.5 * 0.09).toLocaleString('en-US')}.`,
          (n) => columns(`Dollars:${Math.round(n * 2.5 * 0.09)}`, '', 'for one month'),
        ),
      ),
    ],
    [
      page(
        'Look at the arrows before you build',
        `When you draw a system, you usually draw boxes. For the bill, the arrows count. Write next to each one how many gigabytes pass through it in a month, and which kind of way it is. Two or three of them make up nearly everything, and those are the ones to think about.`,
        cheat(
          'It costs to leave',
          'In: Free|Out: The most expensive way|Front door: Often cheaper than straight from the bucket|Pictures: As large as the screen, no larger|Chatty pairs: Into the same house|Second city: Only for what really matters|Moving away: Taking everything out has a price, too',
        ),
      ),
    ],
  ),
  1607: lesson(
    [
      page(
        'The monthly pass for the train',
        `If you take the train every day, you buy a monthly pass. It’s much cheaper than single tickets. But you also pay for it on the days when you stay in bed.

It’s the same with machines. If you promise to rent four of them for a whole year, you pay 6 cents an hour instead of 10. That’s a [[commitment]]. Whether you use them or not is up to you, and the money’s gone either way. So the question isn’t “do we want a discount?” It’s “what do we know for sure?”`,
        compare(
          'Single tickets=10 cents an hour. You can leave at any time.',
          'A pass=6 cents an hour, for a year. In bed or not.',
          strip('go|–|go|go|–|–|go', [0, 2, 3, 6]),
          strip('go|bed|go|go|bed|bed|go'),
        ),
      ),
      page(
        'When is it worth it?',
        `A promised machine costs 60% of the normal price, around the clock. So it has to be busy for at least 60% of the time.`,
        dial(
          'Hours a day it’s needed',
          '6|12|*15|20|24',
          (n) =>
            `A machine that’s needed for {} hours a day costs $${(n * 0.1).toFixed(2)} with single tickets, and $1.44 with a promise. ${n * 0.1 < 1.44 ? 'Better without.' : n * 0.1 < 1.6 ? 'Just about worth it.' : 'The promise is clearly cheaper.'}`,
          (n) => columns(`Single:${Math.round(n * 10)}|Promised:144`, ' cents'),
        ),
      ),
    ],
    [
      page(
        'Sort the hours',
        `A whole week looks like a mountain range. If you sort the 168 hours by size, it turns into a slope, and suddenly you can read something from it. Far to the right are the quiet hours, when only four machines are running. Those four are always needed, even at 4 am.

Draw a line at some height. Everything below it is promised. Where the slope lies above the line, you pay the normal price for the rest. Where it’s below, you pay for nothing. A good line has little air under it.`,
        runs('Third:x x - - -|Second:x x x x -|First:x x x x x', [], true),
      ),
      page(
        'A year is a long time',
        `The cheapest line for today isn’t always the best one. Something may change within a year, and the promise won’t.`,
        choose(
          'business drops|you find a better machine|business grows',
          [
            'If {}, you pay for empty machines until the year’s over. So promise what you’d need even in a bad year.',
            'If {}, it depends. Some promises are tied to a type of machine, others only to an amount of money. The second kind is worth slightly less, and it moves along.',
            'If {}, nothing’s lost. You add another promise on top. It’s better to make several small ones over the year than a single big one.',
          ],
          (i) =>
            strip(
              ['used|used|empty|empty', 'old type|new type', 'promise 1|promise 2|extra'][i],
              [[2, 3], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'First tidy up, then promise',
        `Whoever promises machines that are twice as large as necessary has locked in the waste for a year. So first look at what’s really needed, then shrink it, then wait for a few weeks, and only then make a promise. And put the end date in the calendar.`,
        cheat(
          'Promise to stay',
          'Worth it: If it’s needed more than 60% of the time|How much: What’s running even at 4 am|How long: One year, three only if you’re very sure|Kind: For money, not for one type of machine|In steps: Several small ones, spread over the year|Before that: Tidy up and shrink|Calendar: When does it end?',
        ),
      ),
    ],
  ),
  1608: lesson(
    [
      page(
        'The last seats on the plane',
        `Shortly before takeoff, there are still seats free. Better cheap than empty. The cloud has the same problem, every hour. Thousands of machines are standing there with nobody renting them. So they’re offered for a third of the price or less.

There’s a catch: if somebody comes along who pays the full price, you have to get up. In one cloud, you’re told two minutes before. Then the machine is gone, with everything that was on it. These are called [[spot instances]]. They’re the same machines, just without a promise.`,
        compare(
          'Firm seat=$1.00 an hour. Nobody takes it away from you.',
          'Cheap seat=$0.30 an hour. Two minutes’ notice, and you’re standing.',
          strip('work|work|work|work'),
          strip('work|work|up!|work', [2]),
        ),
      ),
      page(
        'What can stand being disturbed?',
        `Not every kind of work is suited to it. One question decides: what happens if the machine disappears right now?`,
        choose(
          'posters for tomorrow|the live shop|the orders database',
          [
            'Disturb {}? No problem. A few minutes of work are lost, and another machine carries on.',
            'Disturb {}? With one machine, no. With ten, three of them can sit on cheap seats, and the firm ones catch it if they disappear.',
            'Disturb {}? Never. It’s the one thing that has to stay where it is.',
          ],
          (i) =>
            strip(
              ['cheap|cheap|cheap|cheap', 'firm|firm|firm|cheap', 'firm'][i],
              [[0, 1, 2, 3], [3], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Put a bookmark in it',
        `If you’re disturbed while reading, you need a bookmark. Otherwise you start at page one again. Programs need one, too: they save every few minutes how far they’ve gotten, and they save it where it survives the machine, in a bucket. That’s a [[checkpoint]].

How often? Saving takes time as well. Every minute is too much, and every three hours is too rare. If you’re disturbed about every two hours, and saving takes a minute, something around every 15 minutes is a good choice.`,
        runs('Without:1 2 3 1 2|With:1 2 3 4 5', [3], true),
      ),
      page(
        'Two minutes are enough, if you’re prepared',
        `A signal comes first. What a well-prepared program does with these two minutes always looks the same. It doesn’t even have to hurry.`,
        walk(
          'The signal=“In two minutes, this machine will be taken away.”|No new work=Take nothing more out of the queue.|Save=Write down how far you are.|Give back=Put unfinished letters back into the queue.|Gone=Somewhere else, a new machine starts and reads the bookmark.',
          (i) => columns(`Seconds left:${[120, 110, 60, 20, 0][i]}`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Don’t always want the same seat',
        `If all your machines are of the same type, they’re all taken away at the same moment. So ask for several types in several houses, and take whatever’s free. And think about what happens if there’s nothing cheap at all: does the work wait, or do you pay the full price tonight?`,
        cheat(
          'The cheap seats',
          'Good for: Work that can wait and be repeated|Bad for: Databases, and single machines|Bookmark: Save outside the machine|How often: Not every minute, not every three hours|Signal: Stop taking work, save, give back|Mix: Several types, several houses|Plan B: Wait, or pay the full price?',
        ),
      ),
    ],
  ),
  1609: lesson(
    [
      page(
        'Who’s left the lights on?',
        `At Owlbook, there’s a second shop where new things are tried out. It’s exactly as large as the real one, and it runs around the clock. People work with it from Monday to Friday, from 8 to 6.

That’s 50 hours out of 168. For the other 118, a complete shop is running with nobody in it. In an office, somebody would turn off the lights. In the cloud, nothing’s humming and nothing’s glowing. You only see it on the bill, and there it just says “machines”.`,
        lengths('Somebody’s there:50|Nobody’s there:118', ' h', 'one week of the test shop'),
      ),
      page(
        'Three kinds of bored machines',
        `They look alike on the bill, but each kind needs something else. So first find out which one you’re looking at.`,
        parts(
          'stack',
          'Too large=It’s needed, but only 8% of it. A machine two sizes smaller would do.|Too long=It’s needed, but not at night. Give it working hours.|Forgotten=Nobody needs it anymore. There’s usually a disk, an address and a backup left over as well.',
        ),
      ),
    ],
    [
      page(
        'How a night without Theo went',
        `The first plan was simple: lights on at 8, off at 6. On Thursday evening, Theo was in the middle of a test, and the machine disappeared. The next day, there was a note on the plan: “never turn off”. The saving had lasted for four days.

People don’t mind machines being off. They mind not being able to turn them on. So give them a bell: one button, one minute, and the shop’s awake and stays on for two hours. A plan with an exception lasts. A plan without one gets abolished.`,
        note(
          'Test shop',
          'Mon to Fri: 8 to 6|weekend: off|bell: on for 2 hours|who rang last: Theo, Thu 8 pm',
        ),
      ),
      page(
        'How large does it have to be?',
        `Most machines were chosen on a day when nobody knew better. “Rather one size larger” is what everybody says, and then nobody looks again.`,
        dial(
          'Busy at the peak',
          '10|*20|45|80',
          (n) => {
            const cut = n <= 10 ? 4 : n <= 20 ? 2 : n <= 45 ? 1 : 0
            return `A machine that’s {}% busy at its peak ${cut === 4 ? 'can be two sizes smaller, and costs a quarter.' : cut === 2 ? 'can be one size smaller. Even two are worth a try.' : cut === 1 ? 'could be one size smaller, if you watch it for a week.' : 'is the right size. Leave it.'}`
          },
          (n) => strip(`used ${n}%|free ${100 - n}%`, [0]),
        ),
      ),
    ],
    [
      page(
        'Tidying up without a fright',
        `What nobody needs can go. But who knows that for sure? So go in small steps. Write to the owner. Turn it off, but don’t delete it. Wait two weeks. Make a last copy. Only then delete it, along with its disk, its address and its old backups. Whoever deletes quickly will have to explain it slowly.`,
        cheat(
          'Lights off at night',
          'Test shops: Off at night and on weekends|Bell: Anybody can wake them up|Too large: Look at the peak, not the average|Forgotten: No owner, no visitors, for weeks|Carefully: Ask, stop, wait, copy, delete|Left over: Disks, addresses, old copies|From the start: Give test things an expiry date',
        ),
      ),
    ],
  ),
  1610: lesson(
    [
      page(
        'Thirty machines and a long weekend',
        `Kim wanted to test how the shop copes with a rush. Thirty big machines were started, the test took an hour, and it went well. Then came the weekend.

On the 30th, the bill arrived. The thirty machines had been waiting for work for 22 days, at $180 a day. That’s nearly $4,000, and nobody did anything bad. The only mistake was that nobody noticed. A normal month at Owlbook costs $1,200, and you don’t need a hacker for that to triple. One Friday afternoon is enough.`,
        columns('Day 7:41|Day 8:43|Day 9:221|Day 10:219', ' dollars'),
      ),
      page(
        'When should the bell ring?',
        `The same mistake, three bells. The only difference is when somebody hears about it, and every day until then costs another $180.`,
        choose(
          'when the money’s gone|when the forecast says so|when a day is unusual',
          [
            'If it rings {}, that’s day 14. A sum has been reached, and it’s been spent.',
            'If it rings {}, that’s day 10 or 11. If it goes on like this, it’ll be too much. That’s much better.',
            'If it rings {}, that’s day 9. Yesterday cost $43, and today $221. It doesn’t need to know your budget for that.',
          ],
          (i) => columns(`Wasted by then:${[1080, 450, 180][i]}`, ' dollars'),
        ),
      ),
    ],
    [
      page(
        'Sensitive, but not hysterical',
        `If the bell rings at 10% more than usual, it’ll ring every other day. After two weeks, nobody looks anymore, and then the real one comes. If it only rings at six times as much, it might as well be left out.

Look at the last few months: how much do normal days vary? Set the limit above that. And if a busy day is planned, such as the archive at the end of the month, it should stay below as well. A good bell rings a few times a year, and each time somebody jumps up.`,
        table(
          'Limit,False alarms,Thirty machines?/10% more,two a month,noticed/twice as much,none,noticed/six times,none,not noticed',
        ),
      ),
      page(
        'Whose are these?',
        `The bell has rung. Now somebody has to know whom to ask. A tag with a name saves three days here.`,
        flip(
          'Without a name=“Are these yours?” to eleven people. It’s Friday. Three days later, somebody answers. Nobody dared to turn them off before that.',
          'With a name=“Kim, are these still yours?” “Oh! No, one second.” That was it.',
          columns('Days until they’re off:3', ' days'),
          columns('Days until they’re off:0', ' days'),
        ),
      ),
    ],
    [
      page(
        'Nobody gets shouted at',
        `If a mistake is met with trouble, the next one gets hidden. Kim told everybody about the thirty machines, and since then, there’s been a limit in the playground: at most ten at a time. And everything there has an expiry date. A good brake is better than a good excuse.`,
        cheat(
          'Who ordered this?',
          'Unusual day: Rings first|Forecast: Rings if it goes on like this|Budget reached: Too late, but better than nothing|Limit: Above normal ups and downs|Name: On everything, or the search takes days|Brake: At most so many machines in the playground|Trouble: None. Ask what would have prevented it',
        ),
      ),
    ],
  ),
  1611: lesson(
    [
      page(
        'Half would be nice',
        `Paper has become more expensive, and Owlbook has to save. Ida gets a simple task: half of the cloud bill, in ten working days, and the visitors mustn’t notice anything.

You already know everything that’s needed. There are smaller machines, promises, cold shelves, lights off, smaller pictures. What’s missing is the plan: what first, what never, and what depends on what? Some measures get in each other’s way. If you do them in the wrong order, you’ll save half as much.`,
        lengths(
          'Machines:3400|Photos:900|Playground:600|Traffic:600|Diaries:500',
          ' dollars',
          '$6,000 in total',
        ),
      ),
      page(
        'Waste first, then price',
        `There are two ways to pay less. You can use less, or pay less for the same amount. The order isn’t a matter of taste.`,
        walk(
          'Remove=What does nobody need? Away with it.|Shrink=What’s too large? Smaller.|Switch off=What’s only needed at times? Give it working hours.|Move=What’s rarely needed? Onto cheap shelves.|Promise=What’s left, you’ll need for sure. Now ask for a discount.',
          (i) => columns(`Machines:${[3400, 1700, 1700, 1700, 1105][i]}`, ' dollars'),
        ),
      ),
    ],
    [
      page(
        'How long does it take, and what does it bring?',
        `Write two numbers next to each idea: working days, and dollars a month. Then the boring ones are suddenly at the top. “Keep diaries for 30 days” takes a day and brings $400 a month, every month.

“Rewrite the shop as functions” sounds much better, and it takes 25 days. Maybe it’s right all the same, but for other reasons. If you only want to save money, first pick up what’s lying on the floor. And count working time as well: whoever saves $20 a month in three days has lost money.`,
        table(
          'Idea,Takes,Saves each month/Smaller machines,3 days,1700 dollars/Old photos onto cold shelves,1 day,500 dollars/Diaries for 30 days,1 day,400 dollars/Lights off,1 day,390 dollars/Smaller pictures,2 days,400 dollars',
        ),
      ),
      page(
        'What must not be saved',
        `Some lines look like a gift. Nobody uses them, and they cost money every month. Look at them twice before you cross them out.`,
        parts(
          'grid',
          'The second house=“It’s only standing around.” Yes, until the first one is dark.|Old backups=Nobody has needed one for a year. That’s the plan.|The diary of logins=Boring, until somebody asks who was in there in March.|A bit of air=Machines at 95% are cheap, until the newsletter goes out.',
        ),
      ),
    ],
    [
      page(
        'What does one book cost?',
        `In December, the bill goes up, and that’s all right, because more books are sold. So divide it: the bill by the number of books. If each one costs 12 cents in January and 9 in June, you’re doing well, even though the total has gone up. That’s the number to hang on the wall.`,
        cheat(
          'Half the bill',
          'Order: Remove, shrink, switch off, move, promise|Two numbers: Working days, dollars a month|Lying on the floor: Diaries, old copies, test shops|Big rewrite: Rarely for the money alone|Hands off: Backups, second house, login diaries|Cost for each book: Better than the total|Keep going: An hour every month',
        ),
      ),
    ],
  ),
}
