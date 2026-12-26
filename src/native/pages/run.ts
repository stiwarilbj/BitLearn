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
  labels,
  waffle,
  strip,
  versus,
  letter,
  mock,
  links,
  branch,
} from '../../read/model.ts'

export default {
  1696: lesson(
    [
      page(
        '“It’s not us”',
        `The order page is slow. In the old days, you’d have opened the program and looked. Now eleven services work on a single order, and eleven teams look at their own screens. “We’re at 60 milliseconds, it’s not us.” Everybody’s right, and the page still takes half a second.

What’s missing isn’t more numbers. It’s the story of one order: who worked on it, when they started, and who they were waiting for. That story is called a [[trace]], and each piece of work in it is a [[span]].`,
        table(
          'Team,Says,Is it true?/Login,30 ms,yes/Prices,60 ms,yes/Stock,210 ms at times,yes/Ana,half a second,yes',
        ),
      ),
      page(
        'How the story gets written',
        `No one collects it in one place while it’s happening. Each service only writes down its own part. Step through to see how they find each other later.`,
        walk(
          'A number=The front door makes up a number for the order, such as `7f3a`. From now on, it’s in every request.|Handed on=Shop calls Stock and passes the number along, together with its own: “This is for 7f3a, and I’m the one who called.”|Written down=Everybody notes: number, who called me, start, end. Then they send it off, without making anyone wait.|Put together=In the evening, you search for 7f3a. All the parts line up by who called whom.',
          (i) =>
            code(
              [
                'traceparent:\n00-7f3a…-a1-01',
                'traceparent:\n00-7f3a…-b2-01',
                'trace 7f3a, span b2\nparent a1, Stock\n80 ms to 290 ms',
                '7f3a\n└ a1 Shop\n   └ b2 Stock',
              ][i],
              [[1], [1], [0, 1], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who was everybody waiting for?',
        `Ana waited for 550 milliseconds. If you add up all the bars, you get nearly 1,600, because much of it happened at the same time. So the longest bar isn’t always the problem. The two longest ones, Statistics and Mail, don’t matter to Ana at all. “Thank you” was already on the screen when they started.

Follow it backward from the end. What was the last thing the shop waited for? And what did that wait for? This chain is the [[critical path]]. Here, four of eleven are on it. Only what you do to those four can be felt.`,
        columns('Basket:80|Stock:210|Payment:260|Statistics:0', ' ms', 'what Ana really waited for'),
      ),
      page(
        'Read these three pictures',
        `Most slow pages have one of three shapes in their story. Once you’ve seen them, you’ll recognize them from across the room.`,
        choose(
          'Stairs|One long bar|A gap',
          [
            '{}: one after the other, though none of them needs the one before. Start them together, and you only wait for the slowest.',
            '{}: everything else is quick, and one is slow. That’s where you look next, inside that one service.',
            '{}: nobody’s working, and still time goes by. Usually, someone’s waiting in line, for a connection or a free worker.',
          ],
          (i) =>
            runs(
              [
                'A:run - - - -|B:- run - - -|C:- - run - -|D:- - - run -',
                'A:run - - - -|B:- run run run run|C:- run - - -',
                'A:run - - - -|B:- - - - run|Line:- wait wait wait -',
              ][i],
              [[], [], [1, 2, 3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Your part of the story',
        `Much of this works by itself. A kit such as OpenTelemetry adds the number to requests and writes down the usual things. Two places are left for you. When work goes into a queue, the number has to go into the letter. Otherwise the story ends there. And only you know what matters: add the order number, the city, the version.

Then, instead of “page is slow”, you can ask a real question: “Show me orders over a second, from Graz, with version 7.” The answer is ten stories, and usually they all have the same shape.`,
        cheat(
          'Follow the bouquet',
          'Trace: The story of one order|Span: One piece of work in it|Critical path: What the customer waited for|Stairs: Start them together|One long bar: Look inside|A gap: Somebody’s waiting in line|Queues: The number goes into the letter',
        ),
      ),
    ],
  ),
  1697: lesson(
    [
      page(
        'Too many stories',
        `On a good day, Posy answers 40 requests a second. Each one leaves behind a story of about 60 kilobytes. That’s 200 gigabytes a day, and more than 99% of it says the same: everything went as usual. In some companies, keeping these stories has cost more than running the shop.

So you throw most of them away. The question is which ones, and when you decide. Whoever throws away at random will mostly keep boring ones, since nearly all of them are.`,
        waffle('As usual:97|Slow:2|Error:1'),
      ),
      page(
        'At the start, or at the end?',
        `The easiest moment is the first one: the order comes in, and you roll the dice. It’s also the moment when you know the least.`,
        flip(
          'At the start=The front door decides, and everybody follows. It costs nothing, needs no memory, and is blind. An error gets no better chance than anything else.',
          'At the end=All parts are kept in memory for a few seconds. Once the story’s over, you look at it: an error? Slow? Then keep it. That’s [[tail sampling]].',
          strip('?|?|?|?|error', [0], 'dice||||'),
          strip('80|210|60|200|error', [4], '||||keep!'),
        ),
      ),
    ],
    [
      page(
        'What waiting costs',
        `Deciding at the end sounds like a gift, but it has a price. You have to remember every story until it’s over. And how do you know that it is? Nobody says “that was the last part”. So you wait for a certain time, say ten seconds, and then decide with whatever’s there.

There’s a second condition: all parts of a story have to arrive at the same place. With three collectors that share the work evenly, each one gets a third of every story, and nobody ever sees an error together with its beginning. So sort them by the number of the trace.`,
        wire(
          'Shop:0:0|Stock:0:1|Sorter:1:0|Collector A:2:0|Collector B:2:1',
          '0>2 7f3a|1>2 7f3a|2>3 all of 7f3a|2>4 all others',
          [2, 3],
        ),
      ),
      page(
        'A few boring ones, please',
        `If you only keep the strange ones, you’ve got a new problem: you can’t say anymore what a normal order looks like.`,
        dial(
          'Percent of normal stories',
          [0, 20, 1],
          (n) =>
            `Keep {}% of the normal ones, and it’s **${(n * 2).toLocaleString('en-US')} GB** a day, plus a bit for the strange ones. ${n === 0 ? 'But was Payment always this slow, or only in the bad cases? You can’t tell.' : n < 4 ? 'That’s still over 30,000 stories a day, and plenty to compare with.' : 'More than anybody will read. A few percent will do.'}`,
          (n) => columns(`Everything:200|What you keep:${n * 2 + 6}`, ' GB'),
        ),
      ),
    ],
    [
      page(
        'Count first, then throw away',
        `One trap is left. If you count your errors in the stories you’ve kept, you’ll get a frightening result: half of all orders are broken! Of course they are, since you’ve only kept the broken ones.

So count everything before you throw anything away: how many orders, how many errors, how long they took. Those are a few numbers a minute, they cost nearly nothing, and they’re exact. The numbers tell you that something’s wrong. The story tells you why.`,
        cheat(
          'Keep the strange ones',
          'At the start: Cheap, but blind|At the end: Sees errors, needs memory|Wait: As long as your slowest orders take|Several collectors: Sort by trace number|Also keep: A few normal ones|Count: Before you throw anything away',
        ),
      ),
    ],
  ),
  1698: lesson(
    [
      page(
        'What a test can’t know',
        `The new price service is ready. It has 214 tests, and all of them are green. Will it calculate the same as the old one, for all the real orders out there? With a coupon from 2024, three free cards, and a customer who has nine addresses?

The tests know what you’ve thought of. The real orders know the rest. The problem is that you usually only meet them once you’re live, and then a wrong price is a wrong price. It would be nice if you could practice with real customers, without their noticing.`,
        versus(
          'Your tests: 214 cases; all thought up by you; green',
          'Real orders: thousands a day; thought up by nobody; surprising',
        ),
      ),
      page(
        'The understudy in the dark',
        `In a theater, the understudy learns the part and speaks along quietly behind the curtain. That’s how it works here, too.`,
        walk(
          'A copy=The order goes to the old service, as always. The new one gets a copy of it.|Two answers=Both calculate. The customer gets the old one’s answer and doesn’t wait for the other.|A notebook=The new answer is compared with the old one. If they’re different, both are written down, along with the order.|Reading=In the evening, you read the notebook. Each line is a test that nobody would’ve thought of.',
          (i) =>
            wire(
              'Ana:0:0|Old one:1:0|New one:1:1|Notebook:2:1',
              [
                '0>1 order|0>2 a copy',
                '1>0 $13.47|2>3 $13.48',
                '1>3 $13.47|2>3 $13.48',
                '1>3 old|2>3 new',
              ][i],
              [[2], [1, 2], [3], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Not everything may be rehearsed',
        `A copied order for the price service does no harm. It only calculates. But what about the service that charges the card? If you let that one “speak along”, Ana pays twice. Whatever has an effect on the outside must get a dummy during a rehearsal: a mailbox nobody reads, a bank that isn’t one, a database of its own.

Engineers call the whole thing [[shadow traffic]]. A mesh such as Istio can do the copying for you, and throws the answers away. If you want to compare them, you need a few lines of your own. GitHub has published a small library for that, called Scientist.`,
        links(
          'Calculate a price|Search for roses|Charge the card|Send a mail',
          'Rehearse as it is|Only with a dummy',
          '0>0|1>0|2>1|3>1',
          'What it does|In the dark',
        ),
      ),
      page(
        'Who’s wrong here?',
        `The notebook only says “different”. It doesn’t say who’s right. Look at three kinds of lines that you’ll find in it.`,
        choose(
          'A cent too much|The coupon is missing|The free card',
          [
            '{}: the new one rounds up. Repair it, and start counting from the beginning, since it’s a new version now.',
            '{}: only shows up once in 700 orders. If you’d stopped after an hour, you’d have found it on a live page.',
            '{}: here, the old one has been wrong for years. Now you’ve got a decision to make, and that’s worth more than a silent repair.',
          ],
          (i) =>
            note(
              ['Three roses, 10% off', 'Coupon and points', 'A free card'][i],
              ['Old: $13.47|New: $13.48', 'Old: $21.00|New: $26.00', 'Old: −$0.01|New: $0.00'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When is it enough?',
        `Count how many orders you’ve compared since the last change without a new difference. If something happens once in 5,000 orders, you need well over 5,000 to have a good chance of seeing it. As a rule of thumb: after three times as many with nothing new, you’re about 95% sure.

And mind the audience: both services ask the same database. If you copy everything, it has twice as much to do, and real customers will feel it. Begin with a tenth. After that comes the usual way: 1% of real customers, then more. But that step has lost most of its horror.`,
        cheat(
          'Rehearse in the dark',
          'Copy: The new one gets every order, too|Answer: Always from the old one|Compare: Write down each difference|Effects: Only with a dummy|Load: Begin with a tenth|Enough: Three times as many as the rarest case you fear',
        ),
      ),
    ],
  ),
  1699: lesson(
    [
      page(
        'Thursday is release day',
        `Thirty teams, one shared test shop, and every Thursday they release together. All versions are put up side by side, and for two days, everybody clicks through everything. If one thing doesn’t fit, nobody gets to go.

It feels safe, but it’s the opposite of what the services were for. Each of them should be able to go out when it’s ready. For that, only one question needs an answer: does what I’m about to send understand what’s out there right now? You don’t need 30 teams and two days to find that out.`,
        runs('Shop:done wait wait wait go|App:- done wait wait go|Stock:- - - done go', [4]),
      ),
      page(
        'Write down what you read',
        `You know the contract from unit 2: whoever asks writes down which fields they need. Here’s the new part: keep a record of who has been tested against whom.`,
        walk(
          'The shop writes=“I ask for a rose, and I need `price` from the answer.” That goes to a shared place, along with the version: Shop 1.|Stock checks=For each new version, Stock plays through all these wishes. Can I still answer them? Yes, yes, no.|The result=Shop 1 × Stock 3: no. This goes into a big table, and stays there.|The question=Before every release, a program asks the table: “May Stock 3 go?” The answer takes a second.',
          (i) =>
            [
              letter('Shop 1 needs', 'GET /stock/red-naomi\nfrom the answer: price'),
              table('Wish of,Stock 3 can do it/Shop 2,yes/App 2,yes/Shop 1,no'),
              table('Pair,Fits/Shop 1 × Stock 2,yes/Shop 1 × Stock 3,no'),
              code('$ can-i-deploy stock 3\nShop 1 is live\nShop 1 x Stock 3: no\n=> No, not yet', [3]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Not the newest. What’s live.',
        `Here’s the mistake that nearly everybody makes at first: testing the new version against everybody else’s newest one. The newest app has been able to read \`cents\` for weeks! But it’s only on half of all phones. The other half still has the old one, and next month, some of them still will.

So the question is always: what’s live at this moment? Several versions of the same thing can be. The table has to know that, which means each release also reports back: “I’m out there now.” With that, a tool such as Pact answers in a second. It even calls the command [[can-i-deploy]].`,
        columns('App 2:55|App 1:45|Shop 2:100', '%', 'what’s live at this moment'),
      ),
      page(
        'Getting rid of a field',
        `Stock wants to replace \`price\` with \`cents\`. In a table like this, you can see the only way that works.`,
        flip(
          'All at once=Stock 3 goes out on Monday and only knows `cents`. Everybody who still reads `price` sees an empty page.',
          'In four steps=Stock 2 sends both. Then the shop and the app switch, each on a day of their own. Only when nobody reads `price` any longer does Stock 3 follow.',
          runs('Stock:1 3 3 3|Shop:1 1! 1! 2|App:1 1! 1! 1!', [1]),
          runs('Stock:1 2 2 2 3|Shop:1 1 2 2 2|App:1 1 1 2 2', [4]),
        ),
      ),
    ],
    [
      page(
        'What the table doesn’t know',
        `A tested contract says: we understand each other. It doesn’t say that the answer is right. If Stock says there are 40 roses, and there are really none, all the fields are there, and the table is green.

So you still need two things: tests inside each service, and a slow start with real customers. What you can do without is the big hall in which everything is tested with everything else. Posy’s Thursday is an ordinary Thursday now, and there are 30 small releases on it. Or on Tuesday. Nobody asks anymore.`,
        cheat(
          'May I go now?',
          'Contract: What I read from your answer|Table: Which pairs have been tested|Ask: Does it fit what’s live?|Not: Does it fit the newest?|Afterward: Report “I’m live now”|A field goes: Last of all, not first|Doesn’t replace: Tests inside, a slow start',
        ),
      ),
    ],
  ),
  1700: lesson(
    [
      page(
        'Twenty-one thousand dollars',
        `The bill for April has arrived: $21,000. Is that a lot? Nobody in the room knows. In March, it was $16,000, so it must be bad. Or has the shop sold more? Someone says: “Turn off a few machines.” Which ones? Silence.

A total by itself can’t be judged. It takes a second number that makes it small enough for a person to understand. For Posy, that’s easy to find: what does one bouquet cost? $21,000 for 60,000 bouquets is 35 cents. Everybody can discuss that.`,
        mock('card April', 'h $21,000\np for 60,000 bouquets\nb 35 cents each'),
      ),
      page(
        'Paid for is not the same as used',
        `Where do 35 cents go? In a cluster, everybody reserves room for their copies. You pay for the room, whether anybody’s in it or not.`,
        dial(
          'Cores reserved for the shop',
          [60, 240, 180],
          (n) =>
            `The shop reserves {} cores and uses 24 on a normal day. That’s **${Math.round((100 * 24) / n)}%**. It costs $${(n * 30).toLocaleString('en-US')} a month. ${n < 70 ? 'Careful: in the busiest hour, it needs 62.' : n < 100 ? 'There’s room for the busiest hour, and some to spare.' : 'Most of it is an empty hall with the lights on.'}`,
          (n) => columns(`Reserved:${n}|Busiest hour:62|Normal day:24`, ' cores'),
        ),
      ),
    ],
    [
      page(
        'Why everybody asks for too much',
        `No one does this out of malice. If you reserve too little, your service gets slow, and they call you at night. If you reserve too much, nothing happens. Somebody else gets the bill, if anybody does. So people take a number that feels good and double it.

One company that sells tools for this looked at tens of thousands of clusters in 2026, and found that 8% of the reserved cores were at work. You don’t have to believe the exact figure, since they earn money with it. But look at your own. Few people are pleasantly surprised.`,
        waffle('At work:8|Reserved, not used:92'),
      ),
      page(
        'Give every dollar a name',
        `What helps isn’t a savings campaign. It’s that everybody can see their own part. For that, each thing in the cluster needs a label with a team on it.`,
        parts(
          'stack',
          'Shop, $5,400=Team Shop sees it each Monday, next to the number of bouquets. After three weeks, they’ve halved it without being asked.|Search, $4,200=Did you know that four fifths of that is a copy for tests that runs all night?|Everybody’s, $2,800=Network, logs, the control plane. Split it up openly, by any rule that’s simple.|Nobody’s, $3,600=A trial from last spring. No label, no team, no visitor. This line is always the most interesting one.',
        ),
      ),
    ],
    [
      page(
        'Not cheap, but worth it',
        `The lowest bill isn’t the goal. A shop that falls over on Mother’s Day to save $200 has done bad math. Keep enough room for the busiest hour, plus some for surprises. Then look at the cost of one bouquet each month. If it goes down while the shop grows, you’re doing well, even if the bill gets longer.

And when you plan something new, do the math first. A recommendation that costs 2 cents per visit and brings in 1 cent is a bad idea, however clever it is. Better to find that out on paper.`,
        cheat(
          'What does one bouquet cost?',
          'The total: Says nothing by itself|Per bouquet: Everybody can discuss it|You pay for: What’s reserved, not what’s used|Reserve: The busiest hour, and a bit more|Labels: Each dollar belongs to a team|No label: Look there first',
        ),
      ),
    ],
  ),
  1701: lesson(
    [
      page(
        'One person and nine services',
        `A small flower shop, one person, 40 orders a day. The website was built by an enthusiastic friend: nine services, a cluster, a log for news, a mesh. It’s beautiful. It costs $900 a month, and since the friend moved away, nobody dares to touch it. Changing the opening hours took a week.

Everything you’ve learned in this course solves a problem. If you don’t have the problem, you only get the price. That’s the most important sentence for an interview, and the one that’s most often missing.`,
        mock('page', 'h Opening hours\np Monday to Friday, 9 to 6\np Last change: took a week'),
      ),
      page(
        'What each one is an answer to',
        `Turn it around: which pain does each tool take away? If you don’t feel that pain, leave it in the box.`,
        parts(
          'grid',
          'Many services=“We keep waiting for each other.” That starts at around 30 to 50 people, not at five.|A log for news=“Six others want to know about each order.” For one or two of them, a simple queue will do.|A cluster=“We’ve got dozens of programs with their own rhythm.” For three, let somebody else run them.|A mesh=“Our 80 services speak six languages, and all of them need the same rules.”|A platform team=“Thirty teams each build the same road.” With four teams, a good example is enough.',
        ),
      ),
    ],
    [
      page(
        'There’s a way back, too',
        `In 2018, the company Segment wrote openly about its return. Three engineers were spending most of their time keeping more than 140 small services alive. They put them back together into one program, and from then on, they got more done. The services hadn’t been a mistake at the start. The situation had changed.

That’s a good attitude for all of this. It isn’t a ladder with “services” at the top. It’s a toolbox. What fits today can be too big or too small in three years, and putting something together again isn’t a defeat.`,
        compare(
          ':copy: Before=More than 140 services, 3 engineers',
          ':target: After=One program, the same 3 engineers',
          columns('Programs:140|Engineers:3', ''),
          columns('Programs:1|Engineers:3', ''),
        ),
      ),
      page(
        'Start like this',
        `If somebody starts a company today and asks you, here’s an answer that’s hardly ever wrong. Step through the years.`,
        walk(
          'Year 1=One program with clean rooms inside. One database that somebody else runs. Tests that run by themselves. That’s it.|Year 2=Something takes long, such as photos? Put it in a queue, with a small helper next to the program.|Year 4=Two teams keep getting in each other’s way. Now cut out one room, the one with the clearest door.|Year 7=Thirty teams. Now you need the road, the guardrails and the big log. And now you can pay for them, too.',
          (i) =>
            columns(
              [
                'People:3|Programs:1',
                'People:8|Programs:2',
                'People:20|Programs:3',
                'People:180|Programs:40',
              ][i],
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Say no, with a number',
        `In an interview, you’ll often get a system that’s far too small for what you’ve just learned. It’s a test, and the good answer goes like this: “40 orders a day are one every 36 minutes. One program on one rented service will do, for about $30 a month. I’d think again when a second team joins, or when we reach 50 orders a second.”

Three things are in there: a calculation, a simple solution, and the point at which it’s no longer enough. The last one shows that you know the big solution. You’ve just decided that it isn’t time for it.`,
        branch('Does it hurt today?{yes~Which tool helps?;not yet~At which number will it?}'),
      ),
    ],
  ),
  1702: lesson(
    [
      page(
        'Ten days until Sunday',
        `Mother’s Day. 50,000 orders in one day, most of them between nine and one. You know the date years in advance, and still, each year, something somewhere breaks. This lesson puts together what you’ve seen in seven units.

“How would you get this system through the day?” It’s a popular interview question, since there’s no single right answer. There’s only an order that makes sense. Begin with the customer: what must never go wrong? Here it’s clear. Whoever has paid gets their bouquet on Sunday, and gets it exactly once.`,
        note(
          'Sunday',
          'Orders: 50,000|Busiest hour: 12,000|Copies as usual: 3|Florists: 900|Second chance: none',
        ),
      ),
      page(
        'The way of one order',
        `Go through the order step by step, and ask at each step what happens if it’s slow, missing, or comes twice.`,
        walk(
          'Ordering=Must work, always. A short line, orders first. Recommendations and points are switched off, if necessary.|Paying=Goes to somebody else’s computer. A time limit, a number that’s used only once, and a clear “we’re not sure yet”.|Florist=Gets a letter from the log. If a florist doesn’t answer, the conductor asks the next one.|Courier=Will be slow, you can count on it. So nobody waits for them. A letter again.|Knowing=Each order has a story. At noon, you see in a minute which courier isn’t answering.',
          (i) =>
            strip(
              'Order|Pay|Florist|Courier',
              i < 4 ? [i] : [0, 1, 2, 3],
              i < 4 ? ['must work|||', '|once only||', '||a letter|', '|||a letter'][i] : 'one story|||',
            ),
        ),
      ),
    ],
    [
      page(
        'Practice until it’s boring',
        `Ten days is plenty, if you spend them on the right things. A rehearsal comes first, on day one or two, and not at the end. Eight times the load, on the real system, at four in the morning. Something will break, and it won’t be what you expected. At Posy, it was the database that only allows 200 connections.

After that, you know what to do with the other eight days. And a list of what you’ll switch off, in which order, and who’s allowed to decide it. On Sunday at ten, nobody wants to have that discussion.`,
        story(
          ':target: Day 1=Rehearsal. Find out what breaks first.|:key: Day 3=Repair that. Only that.|:letters: Day 6=The courier gets letters.|:undo: Day 8=Rehearse again. Practice switching things off.|:lock: Day 10=No more changes.',
        ),
      ),
      page(
        'What you leave out',
        `At some point in those ten days, someone will suggest the big solution. Listen to it, and then look at the calendar.`,
        choose(
          'A second cluster in Dublin|A service mesh|A fresh database',
          [
            '{}: a good idea for next spring. Within ten days, it’s a second thing that can break, and nobody has practiced with it.',
            '{}: solves a problem that Posy doesn’t have this Sunday, and takes five of your ten days.',
            '{}: please don’t. The worst week for moving house is the one in which 50,000 guests are coming.',
          ],
          (i) =>
            columns(
              [
                `Days you have:10|Days it takes:7`,
                `Days you have:10|Days it takes:5`,
                `Days you have:10|Days it takes:60`,
              ][i],
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'Monday',
        `50,000 bouquets, no order lost, one florist’s printer on fire. You sit down for an hour and write: what surprised us, what nearly went wrong, what do we keep?

That’s also how you’d end the interview. Say what you’d look at afterward, and what you’d do differently with more time. Cloud native was never about owning as many tools as possible. It’s being able to change a big thing in small steps, every day, without holding your breath. If you can explain that with a bouquet of peonies, you’re ready.`,
        tiles(
          ':swap: Cut=Along the teams|:letters: Talk=Letters, if nobody has to wait|:memory: Data=One owner, many copies|:wipe: Breathe=Count the line|:folder: Road=One good way for all|:target: Watch=Follow one order',
        ),
      ),
    ],
  ),
}
