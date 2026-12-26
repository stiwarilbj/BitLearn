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
  tiles,
  story,
  code,
  note,
  venn,
  lengths,
  labels,
  waffle,
  links,
  versus,
  strip,
} from '../../read/model.ts'

export default {
  1651: lesson(
    [
      page(
        'A shop on one table',
        `Posy sells bouquets online. Local florists bind them, couriers bring them. For two years, all of it was one program on one machine, and whatever it needed to remember, it kept in its own memory. That’s a fine way to start.

Then came a February with a dead machine, a new version at noon and a crowd at five. None of that was bad luck. Machines die, versions change and crowds arrive, every year. The question is whether the program expects it.`,
        tiles(
          ':memory: A dead machine=It takes everything with it that it knew.|A new version=The old program has to go before the new one comes.|A crowd=Five times the usual, for forty minutes.|A quiet night=You pay for the same machine as at five o’clock.',
        ),
      ),
      page(
        'What cloud native means',
        `[[Cloud native]] isn’t a place. A program can run in your basement and be cloud native, or run in a cloud and not be. It’s a way of building: small parts that know little about each other, that may vanish at any moment, and that can be replaced without a ceremony.`,
        parts(
          'stack',
          'Loosely coupled=A part can change without the others having to change too.|Resilient=It expects failures, and carries on with whatever is left.|Manageable=Everyday work is done by programs. People only decide.|Observable=You can tell from outside what’s going on inside.|Secure=Every part shows who it is, even to its neighbors.|Sustainable=It only takes what it needs, and gives the rest back.',
        ),
      ),
    ],
    [
      page(
        'Why three copies can be worse than one',
        `The first idea is always the same: run it three times. Against the crowd, that works. But if each copy keeps the baskets in its own memory, a visitor who puts roses into the basket on the left finds an empty one on the right.

That’s why the order matters. First, everything worth keeping moves out of the program. Only then are the copies truly alike, and it doesn’t matter which of them answers, or which of them dies.`,
        compare(
          'Memory inside=Three copies, three different truths about the same basket.',
          'Memory outside=Three copies that know nothing, and one store that knows it all.',
          wire('Ana:0:1|copy 1:1:0|copy 2:1:1|copy 3:1:2', '0>1 roses|0>2x my basket?', [2]),
          wire(
            'Ana:0:1|copy 1:1:0|copy 2:1:2|store:2:1',
            '0>1 roses|0>2 my basket?|1>3 keep|2>3 read',
            [3],
          ),
        ),
      ),
      page(
        'Ten seconds or ten minutes',
        `A program that can vanish also has to be able to appear. How long that takes decides what you can do with it: in a rush, a fourth copy is only worth something if it’s there before the rush is over.`,
        dial(
          'It starts in',
          '10|60|*600|1800',
          (n) =>
            `With a start time of {} seconds, a new copy misses ${Math.round((n / 60) * 5).toLocaleString('en-US')} orders of a crowd that sends five more a minute than you can serve. ${n <= 10 ? 'Nobody will talk about it.' : n <= 60 ? 'That’s all right.' : n <= 600 ? 'People will remember that.' : 'By then, the crowd has gone home.'}`,
          (n) =>
            runs(
              `Crowd:busy busy busy busy|New copy:${n <= 10 ? 'here here here here' : n <= 60 ? 'starts here here here' : n <= 600 ? 'starts starts here here' : 'starts starts starts starts'}`,
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Four habits',
        `None of these is new technology. They’re habits, and you can add them to an old program one by one. You’ll meet all of them again in this course, each with its own difficulties.

In the simulator, the one that saved the least was the polite goodbye: six orders on that day. It’s also the one that takes an afternoon. So it’s worth doing anyway, just not first.`,
        cheat(
          'Ready for bad days',
          'Remember nothing: What’s worth keeping lives outside|Be many: Several equal copies, on different machines|Appear quickly: Seconds, not minutes|Leave politely: No new work, finish the old, then go|In this order: Copies only help once they remember nothing',
        ),
      ),
    ],
  ),
  1652: lesson(
    [
      page(
        'Friday at Posy',
        `The shop team has a new search. It’s been ready since Monday. The florists’ team has fixed the calendar, ready since Tuesday. But everything is one program, so everything goes out together, on Friday. And on Friday, somebody finds a mistake in the payment.

So the search waits. The calendar waits. Next Friday, there’ll be twice as much on the train, and twice the chance that something is broken again.`,
        runs(
          'Search:done waits waits waits stays|Calendar:- done waits waits stays|Payment:- - - done bad!',
          [4],
          true,
        ),
      ),
      page(
        'Waiting for each other, in numbers',
        `Nobody notices it from the inside, because every team is always busy. You see it when you follow a single change, from “done” to “people can use it”.`,
        dial(
          'Changes on one train',
          '2|10|*25|60',
          (n) => {
            const p = Math.round(100 * 0.97 ** n)
            return `If 3 in 100 changes are broken, a train with {} of them leaves on time in **${p}%** of all weeks. ${p > 85 ? 'That’s a schedule.' : p > 50 ? 'That’s a coin with a good side.' : p > 30 ? 'Better not promise anybody a date.' : 'You might as well take the schedule off the wall.'}`
          },
          (n) => {
            const p = Math.round(100 * 0.97 ** n)
            return waffle(`On time:${p}|Stays:${100 - p}`)
          },
        ),
      ),
    ],
    [
      page(
        'Programs look like the people who make them',
        `In 1968, the programmer Melvin Conway wrote down something that has been observed ever since: whoever designs a system will produce a copy of how they talk to each other. Four groups build a compiler, and it gets four phases. People call it [[Conway’s law]].

You can fight it, or you can use it. If you want a part that changes on its own, you need a team that can decide on its own. A border in the code that runs right through the middle of a team won’t last. Neither will one team in the middle of three programs.`,
        links(
          'Shop team|Money team|Florists’ team',
          'Catalog, basket|Payment, invoices|Stock, calendar',
          '0>0|1>1|2>2',
          'Who talks to whom|What grows out of it',
        ),
      ),
      page(
        'Two kinds of waiting',
        `Give each team its own program and its own schedule, and the train is gone. But there’s a new kind of waiting for everything that needs two teams.`,
        flip(
          'One program=Every change waits for all the others, even if they have nothing to do with it.',
          'Three programs=Most changes wait for nobody. Those that need two teams wait for a meeting.',
          runs(
            'Search:done waits waits waits live|Calendar:- done waits waits live|Payment:- - - done live',
            [],
            true,
          ),
          runs(
            'Search:done live - - -|Calendar:- done live - -|Two teams:done waits waits waits talk!',
            [],
            true,
          ),
        ),
      ),
    ],
    [
      page(
        'What a cut is for',
        `“We need microservices, because we have so many users” is something you’ll often hear. For many users, copies of one program are usually enough. You cut because many people work on it, and they’re in each other’s way.

Whether a cut helps depends on one number: how many changes stay on one side of it. If nearly all of them cross, you’ve only made the way longer. That’s why the next two lessons are about where the line goes.`,
        cheat(
          'Before you cut',
          'Too many visitors? Add copies first|Teams wait for each other? Now a cut can help|Measure: Days from done to live|One owner: Every program belongs to exactly one team|Watch out: Changes that need two teams wait even longer than before',
        ),
      ),
    ],
  ),
  1653: lesson(
    [
      page(
        'Three people, one flower',
        `Ask Posy’s shop what a rose is, and you’ll hear: “A Dozen Thanks, 49 dollars, here’s the photo.” Ask the florist: “Red Naomi, 60 centimeters, in the water since Monday.” Ask the courier: “1.2 kilos, has to stand upright.”

All three are right. They just mean different things by the same word, and each of them leaves out what the others can’t do without.`,
        table(
          ',Needs,Doesn’t care about/Shop,title + photo + price,stem length/Florist,variety + stems + days,photo/Courier,weight + this side up,price',
        ),
      ),
      page(
        'One rose to rule them all',
        `The obvious plan is a big table called Rose with everything in it. It’s correct, and it’s the most expensive table in the house. Tap a column to see who has to agree before it may change.`,
        parts(
          'grid',
          'photo=Only the shop uses it. But since it’s in the big table, the florists’ programs load it too.|price=The shop shows it, money calculates with it. Dollars or cents? With tax? Two meetings.|stem=The florist measures in centimeters. The shop has built a filter on it, without telling anyone.|weight=The courier wants it with the vase. The shop wants it without.',
        ),
      ),
    ],
    [
      page(
        'Same number, different roses',
        `The way out is almost too simple: let there be three roses. Each place keeps its own, with its own words, and only the number is the same everywhere. If the courier needs to know more, they ask for number 4711.

Such an area, in which a word has exactly one meaning, is called a [[bounded context]]. It’s the most useful line you can cut along, because people have already drawn it. You only need to listen to where a word changes its meaning.`,
        venn('photo, price', '4711', 'stems, age', 'lbr'),
      ),
      page(
        'How words cross the border',
        `At the border, somebody has to translate. If you let the neighbor’s words in, they’ll soon be everywhere, and you’ll have to change whenever the neighbor does.`,
        walk(
          'It arrives=The florist’s program sends its own words: `stem_mm`, `cut`, `grower`.|It’s translated=One function at the door turns them into the shop’s words. It’s the only place that knows both languages.|It’s used=Behind the door, there’s only `length`. The catalog has never heard of millimeters.|It changes=The florist renames something. One function changes, and the rest of the shop sleeps on.',
          (i) =>
            code(
              "in:  { id: 4711, stem_mm: 600 }\ndoor: length = stem_mm / 10\nout: { number: 4711, length: '60 cm' }\nshop: show(rose.length)",
              [[0], [1], [2, 3], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Isn’t that duplicate work?',
        `It feels wrong at first. Three definitions of a rose, and somewhere the weight is written down twice! But what’s the same today isn’t necessarily the same thing. The price in the catalog may change tomorrow. The price on last week’s invoice never may. They only look alike.

A translator like this one is also called an [[anti-corruption layer]]. The name sounds dramatic, and the job is modest: keep the neighbor’s words outside.`,
        cheat(
          'Where does a word change its meaning?',
          'Listen: Who says “rose”, and what do they mean by it?|Draw: One area for each meaning|Share: The number, and little else|Translate: In one place, right at the door|Duplicates: Fine, if they change for different reasons',
        ),
      ),
    ],
  ),
  1654: lesson(
    [
      page(
        'How do you cut a cake that’s still moving?',
        `Posy’s program has nine jobs. Where should the lines go? Many teams cut by layers: everything with a screen here, all the logic there, the database over there. That looks tidy on a slide.

Then somebody wants a text field on the greeting card. It needs a change to the screen, one to the logic, and one to the database. Three programs and three releases, for a text field.`,
        compare(
          'By layers=Every wish goes through all of them.',
          ':target: By topic=Most wishes stay in one place.',
          table('Layer,A text field/Screens,change/Logic,change/Database,change'),
          table('Topic,A text field/Shop,change/Money,–/Florists,–'),
        ),
      ),
      page(
        'Glue you can count',
        `Two parts are [[coupled|coupling]] if one of them has to change whenever the other one does. That isn’t a matter of taste. It’s written in the history of your project: which files were touched by the same change?`,
        choose(
          'Pay and Invoice|Stock and Calendar|Cards and Stock',
          [
            '{} were changed together 13 times. A new kind of tax hits both. They belong in the same program.',
            '{} were changed together 15 times. A flower without a day on which it’s bound is useless. Keep them close.',
            '{} were changed together once, and that was a typo on both pages. Between them, you can cut without a second thought.',
          ],
          (i) =>
            columns(
              ['Pay + Invoice:13|Others:3', 'Stock + Calendar:15|Others:3', 'Cards + Stock:1|Others:20'][
                i
              ],
              '',
              'changes in the last months',
            ),
        ),
      ),
    ],
    [
      page(
        'The line goes where little crosses it',
        `In the simulator, a good cut leaves nine changes on the border, out of 107. The next best has more than twice as many. That’s typical. Usually, there aren’t ten equally good ways to cut a program, but one or two, and you can find them.

What’s left over on the border is worth a closer look. Three changes touched both the basket and the payment. Maybe both know how a discount is calculated, and only one of them should.`,
        lengths('Good cut:9|Next best:21|By shelf:102', ' changes', 'that cross a border, out of 107'),
      ),
      page(
        'Inside, it may be crowded',
        `Few lines across the border are one half. The other half is that what’s inside belongs together. Experts call it [[cohesion]]. There’s a simple test for it: describe what the part does, in one sentence.`,
        flip(
          'It looks after money=Takes payments, writes invoices, gives refunds. One sentence, no “and also”.',
          'It’s for all kinds of things=Sends mail, and also rounds prices, and also checks zip codes. Everyone depends on it, and nobody wants it.',
          table('Inside,Changes with/Payment,a new tax/Invoice,a new tax/Refund,a new tax'),
          table('Inside,Changes with/Mail,a campaign/Rounding,a new tax/Zip codes,a new city'),
        ),
      ),
    ],
    [
      page(
        'Two warnings from the field',
        `The company Segment once ran more than 140 services, one for each place it sent data to. All of them shared the same few libraries, so an update of a library meant 140 releases. They went back to one program, and wrote about it openly.

The second warning is about size. “Small” isn’t a goal. A service with a hundred lines that can’t do anything without three others isn’t small. It’s a slice of something bigger, with a network in between.`,
        cheat(
          'Finding the line',
          'Read the history: What changes together?|Cut by topic: Not by screen, logic and database|One sentence: Describe the part without “and also”|Check the border: What’s left there, and why?|Size: Comes last, and is mostly a result',
        ),
      ),
    ],
  ),
  1655: lesson(
    [
      page(
        'From one room to the next town',
        `As long as everything is one program, a part asks another by calling a function. That takes a few billionths of a second. Nobody thinks about it, and rightly so.

Move the other part to its own machine, and the same line of code now writes a letter, sends it through a cable, waits for somebody to read it, and waits for the reply. The code looks the same. It’s ten thousand times slower, and it can fail.`,
        table(
          'The other part is in,One question takes/the same program,0.00005 ms/another machine,0.5 ms/another house,1.2 ms/another continent,90 ms',
        ),
      ),
      page(
        'Small talk gets expensive',
        `A page with thirty bouquets asks for the list, then for each price. In one program, that’s perfectly normal code. Over a network, it’s thirty letters with one line each.`,
        dial(
          'Bouquets on the page',
          '5|10|*30|60',
          (n) =>
            `With {} bouquets and prices in another house, one after the other takes ${Math.round((n + 1) * 1.3)} ms. One question with the whole list takes ${(2.5 + n * 0.1).toFixed(1)} ms.`,
          (n) =>
            columns(
              `One by one:${Math.round((n + 1) * 1.3)}|One question:${Math.round(2.5 + n * 0.1)}`,
              ' ms',
            ),
        ),
      ),
    ],
    [
      page(
        'What the network doesn’t promise',
        `A function comes back, or your whole program crashes. There’s nothing in between. A letter can get lost on the way there or on the way back, and from your desk, both look the same: silence.

So everything that crosses a border needs a plan for silence. How long do you wait? What do you show in the meantime? May you ask a second time? That’s work, for every single line that used to be free. It’s the real price of a cut, and it’s paid by the people who write the code.`,
        story(
          ':play: It worked=You get the price. That’s nearly always the case.|Lost on the way there=Nothing happened. Asking again is harmless.|Lost on the way back=It happened, and you don’t know. Asking again could do it twice.|Slow=It’s still on its way. Or not. You can’t tell.',
        ),
      ),
      page(
        'Ask for a tray, not for a cup',
        `A question that’s fine inside a program can be the wrong one between two programs. The trick is to make few, larger ones.`,
        choose(
          'One by one|A list|A copy',
          [
            '{}: “What’s the price of the rose? And the tulip?” Simple, and every flower costs a trip.',
            '{}: “What do these thirty cost?” Two trips for any page. For most cases, that’s the best answer.',
            '{}: The shop keeps the prices itself and gets told when one changes. No trips at all, but the price may be a few seconds old.',
          ],
          (i) =>
            wire(
              'Shop:0:0|Prices:1:0',
              [
                '0>1 rose?|0>1 tulip?|0>1 lily?|0>1 and 27 more',
                '0>1 these 30, please|1>0 30 prices',
                '1>0 the rose costs $5 now',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Count the trips before you cut',
        `Before you put a wall between two parts, count how often they talk for one click. If it’s twice, fine. If it’s eighty times, you’re either cutting in the wrong place, or you need other questions.

You can do that today, while it’s still one program. Write a line into the log for each call between the two parts, and click through a normal order. The number that comes out is worth more than any diagram.`,
        cheat(
          'Every border costs',
          'Time: Half a millisecond next door, ninety across an ocean|Failure: Each trip can get lost, and you won’t know where|Ask for lists: One question for thirty, not thirty for one|Count first: Trips per click, while it’s still one program|Too many? Then the two belong together',
        ),
      ),
    ],
  ),
  1656: lesson(
    [
      page(
        'The third way',
        `“One big ball of mud, or many small services?” That’s the wrong question, because there’s something in between. The mud isn’t there because it’s one program. It’s there because everybody may reach into every drawer.

So build rooms first. One program, one release, one database server. But each room has its own tables, and anybody else has to ask at the desk. That’s a [[modular monolith]], and for many companies, it’s the end of the journey and not a stop on the way.`,
        versus(
          'Mud: one program; every table is open; a change breaks something far away',
          'Rooms: one program; each room has its own tables; others ask at the desk',
        ),
      ),
      page(
        'What the desk is for',
        `A desk is a handful of functions that a room promises to keep. What’s behind it is nobody else’s business.`,
        walk(
          'Reach into the drawer=Delivery reads the table `stock_items` directly. Quick to write, and nobody in Stock knows about it.|Stock tidies up=The table gets a new column and loses an old one. All of Stock’s tests are green.|It breaks elsewhere=At seven in the morning, no courier gets a route. It takes until ten to find out why.|Ask at the desk=Delivery calls `stock.available(day)`. Stock can turn its tables upside down, as long as this answer stays the same.',
          (i) =>
            code(
              "// delivery\nrows = sql('SELECT qty FROM stock_items')\n\n// delivery, better\nrows = stock.available('Friday')",
              [[0, 1], [1], [1], [3, 4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Not every shortcut is worth closing',
        `In the simulator, closing all eight shortcuts takes sixteen days. The four that matter take eight, and prevent three quarters of the trouble. The difference is how often somebody changes the room behind them.

Cards changes three times a year. A shortcut into it is ugly, and that’s all. Stock changes once a week. Every shortcut into that room is a broken morning waiting to happen.`,
        columns('None closed:27|The best four:6|All eight:0', '', 'broken mornings a year'),
      ),
      page(
        'Rooms can move out',
        `Suppose Photos needs forty times the memory of everything else. If it’s a real room, moving it out is a week’s work: the desk becomes a network address, and the callers hardly notice.`,
        flip(
          'With a desk=Eleven places call the desk. The desk now makes a phone call. Done.',
          'With open drawers=You’re searching the whole program for who reads which table, and you’ll miss one.',
          wire('Shop:0:0|Photos’ desk:1:0|Photos:2:0', '0>1 as before|1>2 now by network', [1]),
          wire('Shop:0:0|Basket:0:1|Mail:0:2|photo table:1:1', '0>3x ?|1>3x ?|2>3x ?', [3]),
        ),
      ),
    ],
    [
      page(
        'Rooms first, then houses',
        `If a line can’t be kept inside one program, a network won’t keep it either. It’ll just make breaking it slower. That’s why it’s worth starting with rooms, even if you already know that you’ll want houses. You’ll find out within weeks whether the lines are in the right place, and moving a wall costs an afternoon. Moving a border between two services costs a quarter.`,
        cheat(
          'A house with rooms',
          'Own tables: Each room only touches its own|A desk: A few functions that you promise to keep|A guard: A test that finds shortcuts, with every change|Close the busy ones first: Where a lot changes, shortcuts hurt|Move out: Only a room that really needs its own house',
        ),
      ),
    ],
  ),
  1657: lesson(
    [
      page(
        'The fig in the rainforest',
        `In the rainforests of Queensland, there’s a fig that starts its life high up in another tree. Birds bring the seed. Its roots grow down along the trunk, year after year, until they carry themselves. In the end, the old tree is gone, and the fig stands there in its shape.

The programmer Martin Fowler saw them on a vacation, and used them to describe how to replace an old program: not in one night, but around it, while it’s still standing. Today, the method is called the [[strangler fig]].`,
        story(
          'Old tree=Everybody uses it. It works.|A door in front=Every visitor passes it. Nothing else changes.|First root=One path goes to something new.|:swap: Many roots=Half the paths have moved.|:target: Fig=Nobody asks the old one anymore.',
        ),
      ),
      page(
        'Why not all at once?',
        `Writing it again from scratch is so tempting. A clean start, without the sins of the past! But for a year or two, you’ll have two programs: an old one that earns the money, and a new one that nobody uses.`,
        flip(
          'One big night=For two years, nobody can say whether it’s right. Then one night shows it, for everybody.',
          'Path by path=After three weeks, the first path is live. Each one that follows teaches you something for the next.',
          runs('Old:busy busy busy busy off|New:- - - - all!', [], true),
          runs('Old:100% 80% 50% 20% off|New:- 20% 50% 80% 100%', [], true),
        ),
      ),
    ],
    [
      page(
        'Small shares find big mistakes',
        `In the simulator, two paths had a mistake. With all visitors at once, 55 people would have run into it before anybody noticed. With 5 percent first, it was three.

And here’s the best part: a mistake isn’t a drama anymore. You turn the share back to 0, fix it in peace, and try again. The old program is still there, and it still works. That’s what makes the method slow and calm at the same time.`,
        columns('All at once:55|Five percent first:3', '', 'people who saw an error'),
      ),
      page(
        'The hard part is the data',
        `Sending visitors to a new program is easy. But both programs need to know the baskets, and for a while, some people write into the old one and some into the new one.`,
        parts(
          'stack',
          'One of them owns it=Decide for each kind of data which program is in charge. Never both.|The other one asks=If the new program needs something old, it asks the old one, through a translator.|Then it moves=First copy, then compare, then change the owner. The path follows its data.|Then it’s deleted=What nobody reads anymore gets removed. Otherwise, somebody will find it and use it.',
        ),
      ),
    ],
    [
      page(
        'Finish the job',
        `Most of these projects don’t fail. They stop at 80 percent. The easy paths have moved, the hard ones are left, and now the company pays for two programs, forever.

So start with something small, to try out the way. But don’t leave the most important path for last. Take it as the third or fourth, while everybody still has the patience. And put the day on which the old program gets switched off into the calendar, with cake.`,
        cheat(
          'A vine around the old tree',
          'A door in front: It changes nothing at first, that’s the point|One path at a time: Small share, look, then all|A way back: The share goes to 0 within a minute|One owner: For each kind of data, at any time|Finish: Pull out the old code and celebrate',
        ),
      ),
    ],
  ),
  1658: lesson(
    [
      page(
        'Everything on one sheet',
        `Posy has 22 people now, in four teams. The whole company still releases together on Fridays. You’ve been asked for one drawing: which jobs live together, and who looks after them?

You know the forces that pull. Teams want to be alone. Jobs that talk a lot want to stay close. Every additional program wants to be cared for. There’s no cut that makes all of them happy, and that’s exactly why somebody has to draw one.`,
        tiles(
          ':copy: Teams=Two in one program wait for each other.|:swap: Talk=Each trip between programs takes time.|:shield: Care=Each program needs updates, alarms and an owner.|:up: Size=What needs a lot of memory should grow alone.',
        ),
      ),
      page(
        'Who pulls how hard?',
        `Before you move anything, look at each force on its own. If it were alone, what would the drawing look like?`,
        choose(
          'waiting|talking|caring|growing',
          [
            'If only {} counted, every team would get its own program, and that would be it: four.',
            'If only {} counted, nothing would be cut at all. One order takes 70 ms, and nobody waits for a network.',
            'If only {} counted, you’d also stay with one. Each further program costs a day and a half a month.',
            'If only {} counted, Photos would move out, and the rest would stay. It needs forty times the memory of the others.',
          ],
          (i) =>
            strip(
              ['Shop|Money|Florists|Delivery', 'everything', 'everything', 'Photos|the other ten'][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Why not one per team?',
        `One program for each team is the first draft everyone makes, and it’s a good one. Nobody waits anymore. But Photos is still in the shop’s program. Whenever pictures need more memory, the catalog, the search and the basket get it too, ninety gigabytes of it for nothing.

Move Photos out, and you have five. That’s more care than three people on call can handle. So something has to be put back together. Florists and Delivery talk about the same thing all day: what gets bound, and when does it leave?`,
        wire(
          'Shop:0:0|Money:1:0|Florists + Delivery:0:1|Photos:1:1',
          '0>1 prices|0>2 stock|0>3 pictures',
          [2],
        ),
      ),
      page(
        'Write down why',
        `In a year, somebody will ask why Florists and Delivery share a program. You’ll have forgotten. A single page is enough, written on the day of the decision. It’s called an [[ADR|architecture decision record]].`,
        walk(
          'What’s the situation?=Four teams, one release on Fridays. Changes wait nine days on average.|What have we decided?=Four programs: Shop, Money, Florists with Delivery, and Photos.|What speaks against it?=Florists and Delivery still wait for each other, about eight times a month.|When do we look again?=When Delivery has more than five people, or if the waiting doubles.',
          () =>
            note(
              'Decision 7 · Four programs',
              'Decided: 14 March|Owner: all four teams|Look again: next spring',
            ),
        ),
      ),
    ],
    [
      page(
        'A drawing with an expiry date',
        `Next year, Posy will be different. Maybe Delivery grows and gets its own program, or a wall turns out to be in the wrong place. That isn’t a failure of the first drawing. A cut fits the people and the work of its time.

What stays is the way you got there: look at who waits for whom, count what crosses, write down why.`,
        labels(
          'stack',
          'Listen=Where does a word change its meaning?|Count=What’s changed together, and how often do they talk?|Rooms=Try the lines inside one program first.|Move out=One room at a time, with a door in front.|Write it down=Why, and when to look again.',
        ),
      ),
    ],
  ),
}
