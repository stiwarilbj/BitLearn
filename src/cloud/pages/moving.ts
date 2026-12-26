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
  story,
  code,
  note,
  nest,
  stack,
  lengths,
  labels,
  loop,
} from '../../read/model.ts'

export default {
  1626: lesson(
    [
      page(
        'What goes into the moving truck?',
        `Owlbook has bought Paperfox, a small company that makes greeting cards. Its programs run in a basement in Graz, on nine old machines. The lease ends in two months.

The first idea: pack everything and unpack it in the cloud. You’ve moved house before, so you know what’s wrong with that. You carry boxes that you haven’t opened since the last move. The old couch doesn’t fit through the door. And the new place has a kitchen, so why bring yours? For each piece, there’s a different answer. There are seven of them, and they’re called the [[seven Rs]].`,
        tiles(
          'Throw away=Gone for good.|Leave there=It’s bolted down.|Take along=As it is.|Adapt=Swap one part.|Buy new=As a service.',
        ),
      ),
      page(
        'All seven at a glance',
        `They go from “do nothing” to “do everything again”. Tap one to see when it’s the right one for a program.`,
        parts(
          'stack',
          'Retire=Turn it off. Nobody has used it in a year.|Retain=Leave it there. It’s tied to a machine or a law.|Rehost=Move it as it is. Quick, and rarely cheap afterward.|Relocate=Move a whole host with all its machines at once.|Repurchase=Use a service instead. Payroll, mail, accounting.|Replatform=Swap one part, such as the database for a managed one.|Refactor=Write it again. Slow, only for what makes you special.',
        ),
      ),
    ],
    [
      page(
        'Quickly over, slowly paid for',
        `“Move it as it is” is popular, because nobody has to understand anything. The machine from the basement gets a twin in the cloud, just as large.

In the basement, that didn’t matter. The machine was paid for, and whether it was busy or bored made no difference. In the cloud, you pay by the hour, and it’s bored for 22 of them. So the first bill is often higher than the old costs. That doesn’t make it wrong. If the lease ends in two months, being quick is what counts. You just need a second date in the calendar, for tidying up.`,
        columns('Basement:300|Moved as is:380|Tidied up:210', ' dollars', 'the card shop, each month'),
      ),
      page(
        'Who moves first?',
        `Nobody starts with the most important program. Go in small groups, and let each one teach you something for the next.`,
        walk(
          'Empty=First turn off what nobody needs. That’s one less to carry.|Practice=One small program that may fail for a day. You learn the way.|Friends=Programs that talk to each other all the time move together.|The big one=The card shop comes last, when everybody knows how it’s done.|Lights out=Turn the basement off, but wait two weeks before you give back the key.',
          (i) => columns(`Left in the basement:${[4, 3, 1, 0, 0][i]}`, '', 'of 5 programs'),
        ),
      ),
    ],
    [
      page(
        'First the list, then the truck',
        `The most surprising part of every move is the list. Nobody knows all the programs. There’s one that sends a file somewhere every night at 4 am, and nobody remembers why. So listen for a month before you plan: who talks to whom? What nobody talks to goes on the pile marked “turn it off and see who complains”.`,
        cheat(
          'Seven ways to move',
          'First: A list, and who talks to whom|Nobody needs it: Turn it off|Bolted down: Leave it there|Like everybody else’s: Use a service|In a hurry: Move it as it is, tidy up later|Swap a part: Often the best deal|Write it again: Only what makes you special',
        ),
      ),
    ],
  ),
  1627: lesson(
    [
      page(
        'Never underestimate a station wagon',
        `There’s an old joke among network people: never underestimate the bandwidth of a station wagon full of tapes. It’s true to this day.

Paperfox has 200 terabytes of photos and a line with 500 megabits a second. That’s a good line. You’d need 46 days, day and night, and nobody else in the office could watch a video. A truck with a few boxes full of disks needs two weeks, loading and unloading included. It has terrible [[latency]] and a fantastic bandwidth. For mountains of data, only the second one matters.`,
        columns('By line:46|By truck:13', ' days', '200 TB at 500 Mbit a second'),
      ),
      page(
        'Where does it tip over?',
        `For small amounts, the line is there before the truck has found a parking space. So when does the truck pay off?`,
        dial(
          'Terabytes',
          '5|20|*50|200',
          (n) => {
            const line = n / 4.32,
              truck = 8 + (2 * n) / 75
            return `The line needs ${line < 2 ? Math.round(line * 24) + ' hours' : Math.round(line) + ' days'} for {} TB, and the truck needs ${Math.round(truck)} days. ${line < truck ? 'The line wins.' : line < truck * 1.6 ? 'It’s nearly a tie.' : 'The truck wins, clearly.'}`
          },
          (n) =>
            columns(
              `Line:${Math.max(1, Math.round(n / 4.32))}|Truck:${Math.round(8 + (2 * n) / 75)}`,
              ' days',
            ),
        ),
      ),
    ],
    [
      page(
        'The photos that come in meanwhile',
        `The truck is rolling, and the shop is open. Every day, people upload another half a terabyte, to the old place. When the truck arrives after 13 days, about seven terabytes are missing.

Close the shop and copy the rest? That takes a day and a half. Better: the shop stays open while the line catches up. Seven terabytes take under two days. In that time, one more comes in, and that takes six hours. Then a little more, a few minutes. When almost nothing’s left, close for a moment, copy the last bit, and open on the other side.`,
        lengths('Truck:200|First round:7|Second round:1', ' TB', 'what still has to be moved'),
      ),
      page(
        'Is everything really there?',
        `200 terabytes are 50 million pictures. If one in a million is broken, that’s 50 people without a wedding photo.`,
        walk(
          'Fingerprint=Before the trip, a short number is worked out for each picture.|Lock=Everything’s encrypted. If the box gets lost, it’s only an annoying piece of metal.|Compare=On the other side, work out the numbers again. Same number, same picture.|Keep=The old disks stay in the closet until nobody has missed anything for a month.',
          (i) =>
            strip(['photo|a7f3', 'box|locked', 'a7f3|=|a7f3', 'old|new'][i], [[1], [1], [1], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'No truck? There are other ways',
        `Not every provider sends a box. With some, you drive to a hall with your own disks and plug them in there. And sometimes, a third answer is best: don’t move at all. New photos go straight to the new place, and an old one only moves when somebody asks for it. Whatever hasn’t been asked for in a year goes onto a cold shelf, slowly.`,
        cheat(
          'A truck full of disks',
          'Calculate: Amount divided by the line, minus a fifth|Up to 20 TB: Usually the line|From 100 TB: Usually the truck|Meanwhile: The line catches up on what’s new|Closed: Only for the last few minutes|Check: A fingerprint for each file|Afterward: Keep the old disks for a month',
        ),
      ),
    ],
  ),
  1628: lesson(
    [
      page(
        'One foot on the dock',
        `No move happens in a single day. For months, one half is already in the cloud, and the other is still in the basement. Some companies stay that way forever, because a machine in the workshop can’t wait for the cloud, or because a law says so. It’s called [[hybrid cloud]].

There’s one foot on the boat and one on the dock. That works as long as the two stay close together. The question is always the same: how often does one half need the other? If it’s once a night, it’s no problem. If it’s forty times for each page, you’re doing the splits.`,
        wire('Visitors:0:0|Shop, cloud:1:0|Database, basement:2:0', '0>1 one trip|1>2 40 trips', [2]),
      ),
      page(
        'Forty times nothing is something',
        `In the same house, a question takes half a millisecond. From the cloud to the basement, it’s 26. Multiply that.`,
        dial(
          'Questions for each page',
          '1|5|*40|200',
          (n) =>
            `With {} ${n === 1 ? 'question' : 'questions'}, a page waited ${(n * 0.5).toLocaleString('en-US')} ms before the move. Now it’s ${(n * 26).toLocaleString('en-US')} ms.`,
          (n) => columns(`Before:${Math.round(n * 0.5)}|After:${n * 26}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'What belongs together moves together',
        `So the first cut decides everything. The shop and its database chat all day, so they belong on the same side. The archive hears from the shop once a night. That’s the line you cut along.

If you can’t do that because the database has to stay, there are three ways to help. Ask once for everything instead of forty times. Keep a copy of what’s often needed up in the cloud. And don’t wait for things that nobody’s waiting for: put a letter in the queue, and the basement works through it when it has time.`,
        compare(
          'Cut in the wrong place=The two that talk all day are far apart.',
          'Cut in the right place=Only a letter a night crosses the line.',
          wire('Shop:0:0|Database:1:0', '0>1 40 times a page', [1]),
          wire('Shop:0:0|Database:0:1|Archive:1:0', '0>1 all day|0>2 once a night', [2]),
        ),
      ),
      page(
        'The street in between',
        `Between cloud and basement is a street, and somewhere, somebody’s always digging. So how do you connect the two halves?`,
        choose(
          'a tunnel through the internet|a line of your own|both',
          [
            'With {}, everything’s encrypted and set up in an hour. It costs $40, and at 8 pm, it’s slower because everybody’s streaming.',
            'With {}, it’s always equally fast. It costs $650, takes six weeks to order, and it’s still a single cable.',
            'With {}, the own line does the daily work, and the tunnel waits for the excavator. That’s what most larger companies do.',
          ],
          (i) => strip(['tunnel', 'own line', 'own line|tunnel'][i], [[0], [0], [0, 1]][i]),
        ),
      ),
    ],
    [
      page(
        'Two of everything',
        `Whoever lives in two places has two of everything: two kinds of locks, two address books, two teams that call each other. That’s the real price, and it’s not on any bill. So if it’s only meant to be for the move, write down an end date. Nothing lasts as long as a temporary solution.`,
        cheat(
          'Half here, half there',
          'Question: How often does one half need the other?|Together: Whatever talks all day|Fewer trips: Ask once for everything|Copy: Keep what’s often needed nearby|Letter: For what nobody’s waiting for|Two ways: A line and a tunnel, from two providers|End date: If it’s only for the move',
        ),
      ),
    ],
  ),
  1629: lesson(
    [
      page(
        'Moving in is easy',
        `A new apartment, fully furnished. The kitchen is built in, the light switches talk to your phone, everything fits. Two years later, you want to move. The couch doesn’t come apart, the lamps only work here, and your keys are in the landlord’s app.

Clouds are like that. Many services exist only in one of them, and they’re brilliant, because they take a lot of work off your hands. Every one of them ties you down a bit. It’s called [[lock-in]]. That isn’t bad in itself. You’re also tied to your programming language. The question is what you get for it, and what it would cost to leave.`,
        compare(
          'Furnished=Everything’s there, and nothing of it can come along.',
          'Your own=More to carry, and it fits everywhere.',
          strip('kitchen|lamps|keys', [2]),
          strip('table|bed|books'),
        ),
      ),
      page(
        'What ties you down the most?',
        `It’s rarely what people think. The machines are the smallest part. Tap through the layers, from very loose to very tight.`,
        parts(
          'stack',
          'Boxes=Hardly at all. The same image runs in every cloud.|Database=Depends. An ordinary one moves in a weekend, a special one takes months.|Data=The amount itself. 200 terabytes don’t move just because you’re annoyed.|Rights=Very much. The rules for who may do what are different everywhere.|Heads=The most. Your team knows this one cloud, with all its quirks.',
        ),
      ),
    ],
    [
      page(
        'Insurance has a price',
        `“We’ll build it so that it runs everywhere!” That sounds wise. In practice, it means you only use what all clouds have in common, and you do the rest yourself. For Owlbook, that would be twelve days of work every month, instead of two.

In three years, that’s over 400 days, for a move that may never happen. Leaving from the comfortable version would take 225 days. So the insurance costs more than the damage. It’s different in single spots: with the boxes, being ordinary costs almost nothing. That’s where you do it.`,
        table(
          ',Care in 3 years,Leaving/All special,61 days,225 days/All plain,432 days,55 days/Mixed,115 days,97 days',
        ),
      ),
      page(
        'And two clouds at the same time?',
        `“If one fails, we’ll simply use the other.” It’s a sentence for presentations. Look at what it means on a Monday.`,
        flip(
          'On the slide=Two clouds, twice as safe.',
          'In real life=Two of everything, two teams, and the data has to be in both all the time. The most frequent cause of outages is your own mistake, and it now exists twice. Two cities in the same cloud are usually simpler and safer.',
          strip('cloud A|cloud B'),
          strip('A|bridge|B|2 teams', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'Know the way out',
        `You don’t have to be able to leave tomorrow. But you should know what it’d take. Write a page once a year: which parts, how many days, how much data? Often it’s this page that gets you a better price. In the European Union, clouds also have to help with switching, and from January 2027, they may no longer charge you for it. The work itself remains.`,
        cheat(
          'How hard is it to leave?',
          'Lock-in: What do I get, what does leaving cost?|Boxes: Being ordinary costs almost nothing|Special: Where it saves a lot of work|Adapter: One place that knows the cloud|Biggest ties: Data, rights, people’s heads|Two clouds: Only with a very good reason|Once a year: Write down the way out',
        ),
      ),
    ],
  ),
  1630: lesson(
    [
      page(
        'A hand on the cutting table',
        `In the Paperfox workshop, there’s a machine that cuts 300 sheets at once. A camera watches it. If a hand is on the table, the knife has to stop, within 50 milliseconds.

The cloud is brilliant at recognizing hands. But the picture has to get there, and the answer has to come back. That alone takes 90 milliseconds. More money doesn’t make the way any shorter. So the decision has to be made where the hand is. Computing close to where something happens is called [[edge computing]]. It’s not a competitor of the cloud. It’s its outermost fingertip.`,
        lengths(
          'Camera’s answer:12|Knife comes down:50|Cloud’s answer:94',
          ' ms',
          'after a hand has appeared',
        ),
      ),
      page(
        'Three reasons to stay nearby',
        `Each of them is enough on its own. If none of the three applies, take the cloud. It’s much simpler.`,
        parts(
          'grid',
          'Time=The answer is needed faster than the way there and back.|Amount=There’s more data than the line can carry. 25 pictures a second fill it twice.|Independence=It has to work even if the internet’s gone. A knife, a cash register, a door.',
        ),
      ),
    ],
    [
      page(
        'Sieve first, then send',
        `The camera takes 25 pictures a second. That’s two million a day, and 99 out of a hundred show the same thing: paper, straight, all’s well. Sending all of them would fill the line and the bill, and nobody would learn anything.

So a small box in the workshop looks at them first. Straight page? Forget it. Unclear? Off to the cloud. There, a model learns from the difficult cases during the night. In the morning, the box gets the new version. That way, everybody does what they’re good at: the box is quick, and the cloud has all the time and all the memory in the world.`,
        wire('Camera:0:0|Box:1:0|Cloud:2:0', '0>1 every picture|1>2 1 in 100|2>1 new model', [1]),
      ),
      page(
        'What if there are 400 workshops?',
        `One box in one workshop is nice. Four hundred of them, all over the country, are a job of their own.`,
        choose(
          'gets an update|disappears|fills up',
          [
            'If a box {}, it’s done in groups: first five, then fifty, then all. Whichever doesn’t start afterward goes back to the old version by itself.',
            'If a box {}, somebody has carried it off. So the disk is encrypted, and its key gets blocked in the cloud.',
            'If a box {}, because the internet was gone for a week, the oldest unimportant pictures go first. Somebody has to have thought about that before.',
          ],
          (i) => strip(['5|50|400', 'locked|blocked', 'old|new|new'][i], [[0], [1], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'Keep the edge small',
        `Every machine outside is one that you can’t see, can’t cool and can’t easily replace. So put as little as possible out there: just what needs to be quick, or has to work alone. Everything else, such as learning, storing and comparing, stays in the cloud. And test once a month what happens when you pull the plug.`,
        cheat(
          'Close to the camera',
          'Time: The way there and back takes too long|Amount: More than the line can carry|Independence: Has to work without internet|None of the three: Take the cloud|Sieve: Only send what’s unclear|Many boxes: Update in groups, go back by itself|Test: Pull the plug once a month',
        ),
      ),
    ],
  ),
  1631: lesson(
    [
      page(
        'The cloud has a chimney',
        `“In the cloud” sounds light and white. But it’s a hall full of machines that need electricity, for computing and for cooling. And electricity comes from somewhere.

At noon, the sun shines on a million roofs. At 8 pm, everybody’s cooking, and gas plants are started up. So the same kilowatt-hour causes about three times as much CO₂ in the evening as it does at noon. That number is the [[carbon intensity]]. For many places, there’s even a forecast for tomorrow. And a cloud has something that your kitchen doesn’t: much of its work isn’t in a hurry at all.`,
        columns(
          '6 pm:373|8 pm:460|Midnight:370|Noon:142',
          ' g',
          'CO₂ for each kilowatt-hour, a sunny day',
        ),
      ),
      page(
        'Three things to turn',
        `The order matters. The first one helps everywhere and always. The other two only help with work that can wait.`,
        walk(
          'Less=What doesn’t run doesn’t need anything. Smaller machines, no test shops at night, nothing computed twice.|Later=What isn’t urgent waits for sun or wind.|Elsewhere=Another country may have much cleaner electricity. But the data has to be allowed to go there.',
          (i) => columns(`Kilograms:${[51, 18, 3][i]}`, ' kg', 'the covers, step by step'),
        ),
      ),
    ],
    [
      page(
        'Where you are counts most',
        `Within a day, the number changes by a factor of two or three. Between countries, it can be forty. A region with a lot of water and wind causes so little that the time of day hardly matters.

So should everything move north? Slowly. The photos of customers from Vienna have to stay in Europe. Moving them costs money and electricity, too. And the way gets longer for visitors. For the live shop, being close is more important. But the covers, the reports, the training of a model? Nobody’s waiting for them. They can go where the wind’s blowing.`,
        table(
          'Work,May wait?,May move?/Live shop,no,hardly/Orders,no,within Europe/Covers,until tomorrow,yes/Yearly report,for days,yes',
        ),
      ),
      page(
        'How much does it really save?',
        `Researchers have worked it out with data from real clouds, and they pour a bit of water into the wine.`,
        flip(
          'Hope=Shift everything to the greenest hour, and the problem’s solved.',
          'Study=Much of the work can’t wait, much of it can’t move, and the clean places are soon full. What’s left is a real, but limited, gain. The first step, doing less, has no such limit.',
          strip('shift all|solved?'),
          strip('can’t wait|can’t move|can shift', [2]),
        ),
      ),
    ],
    [
      page(
        'Clean and cheap often go together',
        `Doing less saves CO₂ and money. A machine that’s off costs neither. So most of what you did in the unit about the bill was good for the air as well. What’s new is the clock: put a job that isn’t urgent in the calendar at noon, not at midnight. It’s a change of one line, and nobody notices anything.`,
        cheat(
          'When the wind blows',
          'First: Do less, compute nothing twice|Then: Later, when sun and wind are there|Then: Elsewhere, if the data may go there|Not urgent: Covers, reports, training, copies|Urgent: Shop and orders, close to visitors|Limit: Not everything can wait or move|One line: Start at noon, not at midnight',
        ),
      ),
    ],
  ),
  1632: lesson(
    [
      page(
        'Ten days before Christmas',
        `Owlbook has changed. It started with a single rented machine on which everything ran. Now there are boxes that look after themselves, helpers that only exist for seconds, photos on three kinds of shelves, and a recipe that everything can be rebuilt from.

It’s the second week of December, and each day brings more orders than all of March. Ida has one last task: if a whole city goes dark now, nobody should notice. For that, you need everything from this course at once. Places, storage, boxes, keys, the bill and the recipe. And a number that you can say beforehand.`,
        story(
          'January=One machine|April=Boxes in two houses|July=Helpers and queues|October=Everything as a recipe|December=Two cities',
        ),
      ),
      page(
        'Four ways to have a second city',
        `The more that’s already running there, the faster you’re back, and the more it costs you on every ordinary day.`,
        choose(
          'only the data is there|a small flame is burning|a small shop is running|both are open',
          [
            'If {}, it takes hours. You build the shop from the recipe and pour the data into it.',
            'If {}, the database is running along, and the machines are off. It takes tens of minutes.',
            'If {}, it only has to grow. It takes minutes, as long as the control room is alive.',
            'If {}, there’s nothing to start. Visitors go to the other door. It costs the most, and it’s the only one you test every day.',
          ],
          (i) =>
            strip(
              ['data', 'data|database', 'data|database|2', 'data|database|14'][i],
              [[0], [1], [2], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Say the number beforehand',
        `“What happens if Frankfurt fails?” “It’ll get slower.” That’s not an answer. You can work it out.

A page needs two trips and 80 milliseconds of work. Eva’s trip to Frankfurt takes 15 milliseconds, and to Virginia 105. That makes 110 before and 290 afterward. For Ben in New York, nothing changes. On average, it goes from 165 to 255 milliseconds. Then the second number: Virginia has to be able to do the work of both, all twelve machines, and with some air, that’s 14. If there are only eight, a third are turned away, and no short trip helps with that.`,
        table(',Before,Afterward/Vienna,110 ms,290 ms/New York,104 ms,104 ms/Sydney,490 ms,490 ms'),
      ),
      page(
        'What can’t be fast and safe at once',
        `The two cities are 90 milliseconds apart. So for every single order, there’s a decision that you have to make beforehand.`,
        flip(
          'Wait=An order only counts once both cities have it. Nothing’s ever lost, but every purchase takes 90 ms longer, all year. And if the line between them breaks, nobody can buy anything.',
          'Don’t wait=It counts right away, and the copy follows within a second or three. If the city fails right then, a handful of orders is missing. You find them by comparing with the bank.',
          runs('Frankfurt:saves waits done|Virginia:- saves -', [], true),
          runs('Frankfurt:saves done -|Virginia:- - saves', [], true),
        ),
      ),
    ],
    [
      page(
        'December 24, 6 pm',
        `The phones are quiet. On the 14th, Frankfurt was gone for 40 minutes, on purpose, in the middle of the morning. Ida had announced it a week before. The average rose to 255 milliseconds, just as the note on the wall said. Three orders were missing and were found by noon. Eva’s book arrived on the 23rd. Eva never knew that any of this existed, and that’s the nicest thing you can say about a cloud.`,
        cheat(
          'December',
          'Second city: Data, small flame, small shop, both open|Before: Work out trips, machines, orders lost|Enough: One city has to manage alone|Copy: Wait and lose nothing, or be quick|Switch: Set up beforehand, no control room|Budget: What does an hour without a shop cost?|Rehearsal: Turn it off on purpose, in the daytime',
        ),
      ),
    ],
  ),
}
