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
  lengths,
  labels,
  waffle,
  lanes,
  strip,
  versus,
  loop,
  links,
} from '../../read/model.ts'

export default {
  1667: lesson(
    [
      page(
        'The shop that talks too much',
        `When somebody orders, Posy’s shop has a long list. Charge the card. Hold the roses. Send a mail, tell the courier, add bonus points, count it for the statistics. It calls one after the other and waits for each. After a good half second, the customer sees “Thank you!”.

Every new idea makes the list longer. When the marketing team wanted points, the shop team had to build it in. And since then, nobody can buy flowers when the points are down.`,
        wire(
          'Shop:0:1|Mail:1:0|Points:1:1|Statistics:1:2',
          '0>1 send this|0>2 add 49|0>3 count it',
          [0],
        ),
      ),
      page(
        'An order or a piece of news?',
        `There are two ways to say something to another program. They sound alike, and they lead to very different systems.`,
        flip(
          'A command=“Add 49 points for Ana!” It’s for one program, and it expects an answer. Whoever says it has to know who can do it.',
          'An event=“Ana has ordered a bouquet.” It’s over, nobody can say no to it. Whoever is interested does something with it.',
          lanes('Shop|Points', '0>1 add 49 points|1>0 done'),
          lanes('Shop|News|Points|Mail', '0>1 Ana ordered|1>2 Ana ordered|1>3 Ana ordered'),
        ),
      ),
    ],
    [
      page(
        'Who has to say yes?',
        `So turn everything into news? The simulator shows where that ends: “Thank you!” on the screen, and then the card gets declined. Before you promise something, you need to know that you can keep it. The card and the roses have to say yes, right now.

For everything else, look at it from the customer’s side. Do they have to wait for the mail? Would they notice if the points came a minute later? If not, it’s an [[event]], and it can take its time.`,
        table(
          ',The customer waits for it?,So/Card,yes,ask/Roses,yes,ask/Mail,no,tell/Courier,no,tell/Points,no,tell/Statistics,certainly not,tell',
        ),
      ),
      page(
        'A name in the past tense',
        `You can tell a good event by its name. It says what happened, and not what somebody should do now.`,
        choose(
          'bouquet.ordered|send.confirmation|bouquet.updated',
          [
            '{} is fine. It’s a fact, and it’ll still be true in ten years. Seven programs can make seven different things of it.',
            '{} is a command in disguise. Somebody already has a certain listener in mind, and expects something from it.',
            '{} is a fact, but a lazy one. What’s new? The address? The price? Every listener has to find out for itself.',
          ],
          (i) =>
            strip(['it happened|to whom|when', 'do this|for me|now', 'something|is|different'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'The price of freedom',
        `The shop has become quick and calm, and new ideas don’t need a meeting anymore. But something got lost as well. In the old program, you could read from top to bottom what happens after an order. Now that’s spread over seven programs, and no single file shows the whole picture.

So keep a list: which news exists, who tells it, who listens? It’s boring work. It’s also the first thing you’ll want to see at three in the morning.`,
        cheat(
          'News or orders?',
          'Needs a yes: Ask, and wait|Can come later: Tell it, and go on|Name: What happened, in the past tense|New listener: The teller doesn’t change|Listener down: It reads the news later|Keep a list: Who tells what, and who listens',
        ),
      ),
    ],
  ),
  1668: lesson(
    [
      page(
        'A note or a parcel?',
        `The shop wants to tell everybody about order 4711. How much should it say? The short version is a note: “4711 was ordered. If you need to know more, ask me.” The long version is a parcel with everything in it, down to the text on the card.

Both have their fans, and both have a catch. With notes, everybody calls back at the same moment. With parcels, Ana’s address ends up in the logs of a program that only adds up numbers.`,
        compare(
          ':file: Thin=Small, private, and it never goes out of date. But the shop has to be there when they call back.',
          ':folder: Fat=Everybody can start at once, even if the shop is down. But everything’s everywhere.',
          note('ordered', 'number: 4711'),
          note('ordered', 'number: 4711|flowers: 12 roses|total: $49|address: 8 Mill Lane'),
        ),
      ),
      page(
        'What’s printed on every envelope',
        `So that mail from many teams can be sorted, everybody should write the outside in the same way. There’s a standard for that, called [[CloudEvents]]. Only four things have to be there.`,
        parts(
          'stack',
          '`type`=What happened: `com.posy.bouquet.ordered`. Listeners choose by it.|`source`=Who says so: `/shop`. Two sources can use the same numbers.|`id`=A number from that source. Same source and same number means: it’s the same letter again.|`specversion`=Which edition of the rules this follows. For years now, that’s been `1.0`.',
        ),
      ),
    ],
    [
      page(
        'A photo is old as soon as it’s taken',
        `There’s one more thing about parcels. What’s inside was true when it was packed. If Ana changes the address ten minutes later, there’s a second parcel with the new one. As long as they’re read in order, all is well.

With a note, that can’t happen, because whoever asks gets today’s answer. But sometimes you don’t want today’s answer! The invoice needs the price at the time of the order, and not the one from after the sale. So a fact about the past belongs in the envelope.`,
        runs(
          'Address:Mill Mill Elm Elm Elm|Parcel:Mill Mill Mill Mill Mill|Note:ask ask ask ask ask',
          [],
          true,
        ),
      ),
      page(
        'When everybody calls back',
        `A thin envelope looks harmless. It’s one small message, after all. But count what it sets off, a second after it’s been sent.`,
        dial(
          'Listeners',
          [1, 12, 4],
          (n) =>
            `With {} ${n === 1 ? 'listener' : 'listeners'} and 20 orders a second, the shop gets **${20 * n}** calls back each second. ${n < 3 ? 'It won’t even notice.' : n < 7 ? 'Its own news now makes more work than its customers do.' : 'It’s attacking itself, politely.'}`,
          (n) => columns(`Orders:20|Calls back:${20 * n}`, '', 'each second'),
        ),
      ),
    ],
    [
      page(
        'The middle is usually right',
        `In most cases, the answer is a medium-sized envelope: the number, what happened, and the few facts that nearly everybody needs. No photos, no addresses, nothing you wouldn’t write on a postcard.

And please don’t just send the row from your database. Then every column you rename breaks something at a neighbor’s, and you’re back in the lesson about promises.`,
        cheat(
          'What goes into the envelope?',
          'Always: Type, source, number, time|Usually: Facts that most listeners need|If it’s about the past: The value from back then|Never: Private things, large files|Big or secret? Send a number, and let them ask|Twice the same: Source and number tell you',
        ),
      ),
    ],
  ),
  1669: lesson(
    [
      page(
        'A letter box and a diary',
        `When you take a letter out of a letter box, it’s gone. That’s how many queues work: one reader, one letter, done. Good for work that has to be done exactly once by somebody.

For news, a diary is better. Every event gets written on the next page, and nothing is torn out. Whoever wants to read has a bookmark. Ten readers can be in ten different places, and none of them takes anything away from the others. Such a diary is called a [[log]].`,
        versus(
          'Letter box: taken out, then gone; one reader per letter; no way back',
          'Diary: read, and it stays; everybody reads everything; the bookmark can move back',
        ),
      ),
      page(
        'Three readers, three places',
        `The diary doesn’t know its readers. It only has pages. Who has read what is a matter of bookmarks, and those can be moved.`,
        walk(
          'Together=Mail, Stock and Statistics have read all six pages.|One falls behind=Statistics gets a new version. Two pages are written in the meantime.|It catches up=It comes back, looks at its bookmark, and reads the two pages. Nobody had to send anything again.|A new one=Reviews joins today, puts its bookmark on page 1, and reads the whole story.',
          (i) =>
            strip(
              ['1|2|3|4|5|6', '1|2|3|4|5|6|7|8', '1|2|3|4|5|6|7|8', '1|2|3|4|5|6|7|8'][i],
              [[5], [5, 7], [7], [0, 7]][i],
              ['|||||all', '|||||Statistics||Mail + Stock', '|||||||all', 'Reviews|||||||the others'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Mistakes with a way back',
        `Statistics had counted each bouquet as a single rose, for weeks. In a normal system, that would be a sad story: the wrong numbers are there, and what they were made from is gone.

Here, it’s an afternoon. Repair the program, throw away its result, move the bookmark to page 1, and let it read. The word for that is [[replay]]. It’s the best argument for a diary, and it comes with one warning: rereading must not do anything in the outside world. Nobody wants last month’s mails again.`,
        loop('Repair it|Throw the result away|Bookmark to page 1|Read everything'),
      ),
      page(
        'How long do you keep the pages?',
        `Paper is cheap, but not free, and private things shouldn’t lie around forever. What you keep decides how far back you can go.`,
        choose(
          'a week|for good|only the latest page about each bouquet',
          [
            'Keep the pages for {}: enough for every breakdown and most mistakes. After that, they’re gone.',
            'Keep them {}: then the diary is the truth, and everything else can be rebuilt from it. Think about private data before you do.',
            'Keep {}: you lose the story, but every new reader can still find out how things stand today.',
          ],
          (i) => strip(['-|-|-|12|13|14|15', '1|2|3|4|…|14|15', '-|4711|-|-|4709|-|4715'][i], [6]),
        ),
      ),
    ],
    [
      page(
        'How far behind are you?',
        `With a diary, there’s one number you should always see: the distance between the last page and each bookmark. It’s called the [[lag]]. If it’s small and steady, all is well. If it grows, a reader is too slow, or it’s stuck. And it says so long before the first customer calls.`,
        cheat(
          'A diary you can read twice',
          'Pages: Written once, never changed|Bookmark: Each reader has its own|Behind: That’s fine, it catches up|Mistake: Repair, clear the result, read again|Careful: No mails and no payments while rereading|Watch: The distance to the last page',
        ),
      ),
    ],
  ),
  1670: lesson(
    [
      page(
        'One lane is not enough',
        `Until now, there was one diary and one reader for each job. On Mother’s Day, 40 letters a second come in, and a reader can do 15. So you need several readers side by side, and each of them needs its own part of the diary.

These parts are called [[partitions|partition]]. Think of lanes on a road. Within a lane, nobody overtakes. Between lanes, anything goes: a letter in lane 2 can be read before an older one in lane 1.`,
        runs('Lane 1:A1 A2 C1 A3 C2|Lane 2:B1 D1 B2 D2 B3|Lane 3:E1 E2 E3 F1 F2'),
      ),
      page(
        'Where would somebody notice?',
        `Keeping things in order is expensive, so only do it where it matters. Which two letters may never trade places?`,
        choose(
          'about the same bouquet|from the same city|from two strangers',
          [
            'Two letters {}: “ordered” and “canceled” in the wrong order means flowers that nobody wanted. This order you have to keep.',
            'Two letters {}: Ana’s bouquet before Ben’s, or after? Neither of them will ever know.',
            'Two letters {}: No connection at all. Keeping them in order would only make both of them wait.',
          ],
          (i) => strip(['ordered|canceled', 'Ana|Ben', 'Vienna|Graz'][i], i === 0 ? [0, 1] : []),
        ),
      ),
    ],
    [
      page(
        'The key decides',
        `You don’t choose the lane yourself. You choose a [[key|partition key]], and a small calculation makes a lane number out of it. All letters with the same key end up in the same lane.

The order number is a good key: there are thousands of different ones, and none has more than a handful of letters. The city is a bad one. Seven out of ten bouquets go to Vienna, so one reader drowns while the others file their nails. And a clock as the key is the worst of all: every letter of this hour goes into the same lane.`,
        columns('Vienna:28|Graz:8|Linz:4', '', 'letters per lane, with the city as the key'),
      ),
      page(
        'One stuck letter, one stuck lane',
        `Lanes have a dark side. Whoever stands at the front holds up everybody behind, even those who have nothing to do with it.`,
        walk(
          'It flows=Four letters in lane 2, one after the other.|It gets stuck=B2 has a heart on the card, and the reader can’t handle it. It tries again. And again.|A jam=C1 and D1 have nothing to do with that. But they’re in the same lane.|Out of the way=After three tries, B2 goes into a side box. The lane is free, and somebody looks at B2 later.',
          (i) =>
            strip(
              ['B1|B2|C1|D1', '✓|B2|C1|D1', '✓|B2!|C1|D1', '✓|box|✓|✓'][i],
              [[0], [1], [2, 3], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Choose the number of lanes early',
        `More lanes mean more readers, up to one per lane. A ninth reader on eight lanes has nothing to do. So people like to add lanes later, and that has a catch: with a new number of lanes, the small calculation gives new results. Bouquet 4711 was in lane 2 yesterday, and is in lane 5 today. For a moment, its letters can overtake each other.

So start with a few more lanes than you need. And if order doesn’t matter at all, use a plain queue: some tools, such as newer versions of Kafka, can do both.`,
        cheat(
          'Lanes for what belongs together',
          'Order: Only within a lane|Key: What must stay in order, such as the order number|A good key: Many values, none much bigger than the rest|Readers: At most one per lane|Stuck: Side box after a few tries|More lanes later: Mixes things up for a moment',
        ),
      ),
    ],
  ),
  1671: lesson(
    [
      page(
        'Halfway there and no courier',
        `Twelve roses are on hold. The card has been charged. The florist has planned the bouquet for Friday. And then the courier says: sorry, everything’s full.

In one program with one database, you’d say “forget it”, and everything would be as before. But these are four programs with four databases. Nobody can turn back time for all of them. What’s done is done. All you can do is something that cancels it out: pay back the money, free the time, put the roses back. Such a chain of steps and opposites is called a [[saga]].`,
        story(
          ':lock: Roses=On hold.|Card=Charged with $49.|Florist=Planned for Friday.|:wipe: Courier=No tour left.',
        ),
      ),
      page(
        'Dancers or an orchestra',
        `How do five programs know what comes next, and who takes care of it when something fails? There are two schools.`,
        flip(
          'Dancers=Everyone watches the one before. Money hears “roses held” and charges the card. Florists hear “charged” and start planning. No boss, no plan on paper.',
          'An orchestra=One program has the score. It tells each one when to start, writes down what’s done, and knows what to do if somebody can’t play.',
          wire('Stock:0:0|Money:1:0|Florists:1:1|Courier:0:1', '0>1 held|1>2 charged|2>3 planned'),
          wire(
            'Conductor:1:1|Stock:0:0|Money:2:0|Florists:0:2|Courier:2:2',
            '0<>1 hold|0<>2 charge|0<>3 plan|0<>4 book',
            [0],
          ),
        ),
      ),
    ],
    [
      page(
        'What it costs when it goes wrong',
        `On a good day, dancing is lovely. Four links, and everybody’s independent. But in the simulator, three more were needed as soon as something could go wrong, and each of them is easy to forget. Nobody notices until there’s money missing.

With a conductor, it’s five links, whether it goes well or not. And when Ana calls to ask where her flowers are, there’s one place to look. On the other hand, everybody now has to come to an agreement with the conductor’s team.`,
        columns('Dancers, good day:4|Dancers, with undo:7|Conductor:5', '', 'links between programs'),
      ),
      page(
        'Not everything can be undone',
        `Some steps have an opposite, and some don’t. That decides in which order you should take them. Look at the three groups.`,
        parts(
          'row',
          'Easy to undo=Hold roses, plan a time. Put those first. If something fails later, let go of them.|The one that counts=Charge the card, or book the courier. From here on, there’s no more “maybe”.|Can’t be undone=Send a mail, cut the flowers, print the card. Put those last, when nothing can go wrong anymore.',
        ),
      ),
    ],
    [
      page(
        'Which one should you take?',
        `Two or three steps, nothing to undo, teams that don’t want to wait for each other: let them dance. Five steps with money in them: take a conductor. Many companies do both. Inside the ordering process, somebody conducts. To the outside, it says “bouquet ordered”, and whoever likes can dance to that.`,
        cheat(
          'With or without a conductor',
          'Few steps, nothing to lose: Dance|Money, many steps: A conductor|Every step: Needs its opposite, from the first day|Order: Easy to undo first, no way back last|Undo can fail too: Try again until it works|Where is it now? One place should know',
        ),
      ),
    ],
  ),
  1672: lesson(
    [
      page(
        'The conductor drops the baton',
        `So one program has the plan and leads the others through it. Good. And what if that program dies in the middle?

It starts again, a few seconds later, on another machine. It’s forgotten everything. Were the roses already held? Has the card been charged? If it begins at the top, Ana pays twice. If it gives up, Ana pays and gets nothing. For a long time, people solved this by hand, with status columns, timers and cleanup jobs, all over the code.`,
        links(
          'Start from the top|Give up',
          'Ana pays twice|Ana pays, and gets nothing',
          '0>0|1>1',
          'After the crash|What happens',
        ),
      ),
      page(
        'The trick with the notebook',
        `Write down the result of each step as soon as it’s done. After a crash, start at the top, but don’t do anything that’s already in the notebook. That’s called [[durable execution]].`,
        walk(
          'First try=Hold the roses. Done, note it. Charge the card. Done, note it.|Power cut=The program’s gone. The notebook isn’t. It’s in a database.|From the top=Hold the roses? It’s in the notebook, take that. Charge the card? Also there.|Go on=The first step without a note is “plan the bouquet”. From here, it’s real work again.',
          (i) =>
            code(
              "hold('4711')      // ✓ noted\ncharge('4711')    // ✓ noted\nplan('4711')\nmail('4711')",
              [[0, 1], [], [0, 1], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The gap that a notebook can’t close',
        `First do it, then note it. Between those two moments is a tiny gap, and sooner or later, the power goes out exactly there. The card has been charged, but the notebook doesn’t know. Doing it the other way around doesn’t help either: then it’s noted, and may never have happened.

So the other side has to help. Each request carries a number that stays the same with every try. The bank sees it for the second time, and answers: “Already done, here’s the receipt.” Notebook and number belong together. Neither is enough alone.`,
        runs('Program:pay cut! pay note|Bank:done - seen -|Notebook:- - - ✓', [1], true),
      ),
      page(
        'Rules for a recipe that’s read again',
        `The program is run from the top after every crash, so it has to do the same thing each time. Some innocent lines break that.`,
        choose(
          'What time is it?|Roll a die|Wait for three days',
          [
            '“{}” gives another answer after the crash. Take the time as a step, so it ends up in the notebook.',
            '“{}”, and the second run may turn left where the first one turned right. Note the result, or it doesn’t match anymore.',
            '“{}” is no problem at all. The program sleeps, may crash in between, and wakes up on Thursday, right on time.',
          ],
          (i) =>
            code(
              [
                'const now = Date.now()            // no\nconst now = step(() => Date.now())  // yes',
                'if (Math.random() < 0.5)            // no\nif (step(() => Math.random()) < 0.5) // yes',
                "sleep('3 days')\naskForReview('4711')",
              ][i],
              [[1], [1], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When it’s worth it',
        `Tools such as Temporal, and similar services from the big clouds, bring the notebook along. Your code looks like a normal program, top to bottom, and it can run for three weeks: order, wait, deliver, ask for a review on Monday.

For a single step, that’s too much. For everything with money in it, several programs and a “but what if” after each line, it saves you the part of the code that nobody likes to write and nobody tests.`,
        cheat(
          'A recipe that survives a power cut',
          'Notebook: Each result, as soon as it’s there|Again: From the top, skipping what’s noted|Number: Each request has one, the same for every try|Same path: No clock and no dice outside of a step|Long waits: Fine, even for weeks|Changing the recipe: Old orders still run by the old one',
        ),
      ),
    ],
  ),
  1673: lesson(
    [
      page(
        'Everything is green',
        `Ida ordered peonies for a grandmother’s birthday. A mail said thank you, and $49 left Ida’s account. No flowers came. On Posy’s screens, everything’s green: all programs are running, there are no errors, and nobody’s waiting.

This is the most unpleasant kind of failure, because nobody sees it. A program that crashes makes noise. A letter that gets lost doesn’t. So the question in this interview isn’t “why did it fail?”, but “why did Ida have to tell us?”.`,
        note('Order 4698', 'Paid: yes|Bound: ?|Errors: none|Known to us: no'),
      ),
      page(
        'Four ways to lose a letter',
        `Follow the letter from the shop to the door. Tap a place to see how it can disappear there, without a single error.`,
        parts(
          'row',
          'Shop=It saves the order and crashes before it can tell anybody. The order’s there, and the news isn’t.|Lane=A reader fails, tries again, fails. Or the letter waits behind one that’s stuck.|Reader=It takes the letter, notes “done”, and crashes before it does anything.|Side box=Unreadable letters land here. Very tidy. Nobody has opened the box since March.',
        ),
      ),
    ],
    [
      page(
        'A box that nobody opens',
        `Nearly every team has a [[dead letter queue]], the side box for letters that can’t be read. And in nearly every team, it’s full of surprises. Setting it up takes one line. What’s missing is an answer to three questions: who gets a call? How quickly? And how do the letters get back into the lane once the mistake’s been repaired?

A box without an owner isn’t a safety net. It’s a trash can with a nicer name.`,
        tiles(
          ':key: Owner=One team, by name.|:bolt: Bell=The first letter rings, not the hundredth.|:calendar: Age=How old is the oldest one?|:undo: Way back=One button, tried out before.',
        ),
      ),
      page(
        'Watch the age, not the number',
        `“Five letters are waiting” can be good news or a disaster. It depends on how long they’ve been there, so ask for that.`,
        flip(
          'Count them=5 letters are waiting. Is that a lot? On a Sunday, yes. On Valentine’s Day, it’s nothing.',
          'Ask the oldest=The oldest has been waiting for 26 hours. No explanation needed. Somebody has no flowers.',
          columns('Waiting:5', '', 'letters'),
          columns('Normal:1|The oldest:1560', ' min', 'waiting'),
        ),
      ),
    ],
    [
      page(
        'Two lists that should be the same',
        `You can’t think of every way to lose a letter. That’s why there’s one last tool, and it’s the oldest of all: compare. Here are yesterday’s orders, there are yesterday’s deliveries. Whatever’s only on one side gets looked at.

It’s called [[reconciliation]], and accountants have done it for five hundred years. It doesn’t need to know why something went wrong. That’s its strength: it also finds the mistakes that nobody has thought of.`,
        labels(
          'stack',
          'Try again=Three times. That heals most of it.|Side box=For the rest, with a bell and an owner.|Write together=The order and its news, or neither.|Age=An alarm for the oldest letter, not for how many.|Compare=Every night, two lists. For everything else.',
        ),
      ),
    ],
  ),
}
