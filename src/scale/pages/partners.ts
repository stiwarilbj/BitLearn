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
  tiles,
  story,
  note,
  wire,
  labels,
  table,
  strip,
  lengths,
  waffle,
  mock,
  race,
  cascade,
  term,
} from '../../read/model.ts'

export default {
  1487: lesson(
    [
      page(
        '“Please hold the line”',
        `You call an office. Music. After two minutes, you hang up, or you put the phone on the table and do something else. A program can't do either. If nobody's told it how long to wait, it waits. For minutes, sometimes for hours, with the receiver at its ear.

One evening, Curtain's payment partner stops answering. It doesn't say no, it says *nothing*. 20 people a second want to pay, and each one takes a worker along to the phone. After ten seconds, all 200 workers are on hold. Now nobody can even look at a poster. The partner had a problem, and you've made it your own.`,
        columns('Healthy partner:7|Silent partner:200', '', 'Workers on the phone, of 200'),
      ),
      page(
        'A no is better than nothing',
        `The partner can fail in two ways. Oddly enough, the one that sounds worse does far less harm to the shop.`,
        flip(
          'It says no=“Out of order.” The answer comes after 5 milliseconds. The worker tells Ana, and moves on to the next customer. Annoying, but the shop stays open.',
          'It says nothing=The worker waits. And the next one. After ten seconds, there are no workers left, and even the start page won’t load.',
          columns('Workers busy:1|Workers in all:200'),
          columns('Workers busy:200|Workers in all:200'),
        ),
      ),
    ],
    [
      page(
        'Where do you draw the line?',
        `So you need a limit, a [[timeout]]. How long? Not by feeling. Look at how long good answers usually take. With this partner, half arrive within a quarter of a second, and 99 out of 100 within two.

Set the limit a little above that: three seconds. If you're stricter, you hang up on people who were just about to answer. If you're more generous, you gain nothing, because whoever hasn't answered after three seconds won't answer after thirty, either. The typical default in many libraries is 30 or 60 seconds, or none at all. That's the first thing to check tomorrow morning.`,
        lengths('Half of all answers:0.25|99 out of 100:2|Your limit:3|What many libraries do:30', ' s'),
      ),
      page(
        'Who’s waiting for whom?',
        `The app waits for the shop, the shop for the payment code, and that one for the partner. Each has its own limit. Which of the two orders is better?`,
        choose(
          'Everyone waits 10 seconds|Outside the longest, inside the shortest',
          [
            '{}: the app gives up just when the shop does. Nobody can say anything helpful any more, and the payment might still go through.',
            '{}: the payment code gives up after 3, and tells the shop. The shop has time to tell Ana, “your seats are safe, please try again.”',
          ],
          (i) =>
            cascade(
              [
                'App:0:10|Shop:0.2:10|Payment code:0.4:10|Partner:0.6:14!',
                'App:0:6|Shop:0.2:4.5|Payment code:0.4:3|Partner:0.6:14!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Take the clock with you',
        `Ana's patience is about five seconds in total, not five seconds per stop. If the sign-in has already used two, there are three left for everything else.

Careful teams pass the remaining time along with the request, like a parking meter: "you've got 2.8 seconds left." If the last one in the chain sees that there's only 0.1 left, it doesn't even start. Why work on something that nobody's waiting for any more? That's the most underrated effect of a limit. It doesn't only protect you while you wait. It saves everyone else work that'd be thrown away.`,
        cheat(
          'How long do you wait?',
          'Never: Without a limit|How long: A bit more than 99 of 100 good answers take|Check: What’s the default of your library?|In a chain: Outside the longest, inside the shortest|Better still: Pass on the time that’s left|Silence: Is worse than a no',
        ),
      ),
    ],
  ),
  1488: lesson(
    [
      page(
        'Did you press the button?',
        `The elevator isn't coming. You press again. And again, a bit harder. It doesn't help, but it doesn't hurt, either. The elevator doesn't get tired.

Servers do. A payment fails, so the app tries three times. Each time, the shop tries three times as well. And each time, the payment code tries three times. Three well-meaning people wrote that, and none of them knew about the others. If the partner is down, a single click turns into 27 calls. The partner is already on the floor, and you're pouring 27 buckets of water on it so that it'll get up.`,
        columns('Click:1|App:3|Shop:9|Payment code:27', '', 'Calls from one click'),
      ),
      page(
        'One place is enough',
        `Trying again isn't wrong. One in twenty calls fails by accident, and the second one nearly always works. How many attempts are worth it?`,
        dial(
          'Attempts',
          '1|2|3|5',
          (n) =>
            ({
              1: 'With {} attempt, 95 of 100 payments work. Five people are annoyed for no good reason.',
              2: 'With {} attempts, 99.75 of 100 work. That’s most of the benefit.',
              3: 'With {} attempts, 99.99 of 100 work. Beyond that, there’s hardly anything to gain.',
              5: 'With {} attempts, nearly all of them work. But if the partner is down, you’re calling five times as often.',
            })[n]!,
          (n) =>
            columns(
              `Still fail:${{ 1: 500, 2: 25, 3: 1, 5: 0 }[n]}|Without trying again:500`,
              '',
              'Payments, out of 10,000',
            ),
        ),
      ),
    ],
    [
      page(
        'The herd comes back',
        `At 8:00:00, the partner stumbles for half a second. A thousand calls fail. All of them wait exactly one second, politely. At 8:00:01, a thousand calls arrive at once. The partner falls over again. At 8:00:02, the same.

So wait *longer each time*: one second, two, four, eight. That gives the other side time to breathe. And add a bit of *chance*: not one second, but something between a tenth and two. Then the herd turns into a stream. The word for it is [[jitter]]. One line of code, and the wave becomes a ripple.`,
        columns(
          'All after 1 second:1000|With some chance:206',
          '',
          'The most calls in a quarter of a second',
        ),
      ),
      page(
        'What may you try again?',
        `Not everything can simply be done twice. Tap a few things the shop does, and see whether a second attempt is harmless.`,
        parts(
          'grid',
          'Load the seats=Harmless. Looking twice changes nothing.|Charge $80=Dangerous. The first call may have worked, and only the answer got lost.|Charge, with a number=Harmless again. The partner sees the number and says, “I already have that one.”|“No such card”=Pointless. It won’t exist in a second, either. Only try again if it was an accident.',
        ),
      ),
    ],
    [
      page(
        'A budget for trying',
        `Three attempts are fine as long as it's rare. If *everything* fails, they triple the load just when it hurts the most. So give yourself a budget: at most one retry for every ten ordinary calls. On normal days, you won't notice it. On a bad day, you send 1.1 times the load instead of 3 times.

And do it in *one* place, as close to the problem as possible. The others pass the error on. If you find a "try again" in the code, look for the next one above it. There nearly always is one.`,
        cheat(
          'Trying again',
          'Where: In one place, not on every level|How often: Two or three times|Wait: Longer each time, plus some chance|Budget: At most one retry for ten calls|Only if: It was an accident, and doing it twice does no harm|Payments: Always with a number',
        ),
      ),
    ],
  ),
  1489: lesson(
    [
      page(
        'The thing in the basement',
        `If there's a short circuit in the kitchen, a fuse blows. It's annoying, it's dark, and your house doesn't burn down. The fuse doesn't repair anything. It makes sure that something small stays small. And it's *quick*: it doesn't wait to see whether it'll get better on its own.

You can build the same thing into a program. After five failures in a row, it stops asking the partner. For the next few seconds, each call gets an instant "not now". Nobody waits for three seconds, no worker gets stuck. And the partner gets some peace to recover. It's called a [[circuit breaker]].`,
        wire('Shop:0:0|Fuse:1:0|Partner:2:0', '0>1 Charge $80|1>2x Not now', [1]),
      ),
      page(
        'Three positions',
        `A fuse in the basement has two positions. This one has three, since nobody wants to run down the stairs. Step through them.`,
        walk(
          'Closed=Everything flows. The fuse only counts: how many failures in a row?|Five failures=It opens. From now on, nobody asks the partner. Each call gets a no in under a millisecond.|A few seconds later=Half open. It lets exactly one call through, as a test.|The test fails=Open again, and the clock starts over.|The test works=Closed. Everything flows again, and nobody had to get up.',
          (i) => strip('closed|half open|open', [[0], [2], [1], [2], [0]][i]),
        ),
      ),
    ],
    [
      page(
        'Too jumpy, too patient',
        `A fuse has two screws, and you can get both wrong. If it blows after a single failure, each hiccup shuts off payments for everybody. If it needs fifty, half the evening is over.

And how long does it rest? If it's a second, you keep poking someone who needs peace. If it's a minute, the partner has long been back, and you're still turning customers away. Usually, a handful of failures and a rest of a few seconds are a good start. Then look at what really happens. The right setting is one you'd have liked last month.`,
        table(
          'Blows after,Rests for,What happens/1,20 s,out for each hiccup/5,5 s,good start/5,60 s,shut long after it’s over/50,5 s,notices too late',
        ),
      ),
      page(
        'What does Ana get?',
        `The fuse is open. The code gets an instant no. That's not the end, that's where your own part begins.`,
        flip(
          'Pass on the no=“Error 503.” Fast, honest and useless. Ana doesn’t know whether it’s about the card, the seat or the phone.',
          'Have a plan B=“Paying isn’t working right now. We’re holding your seats until 8 pm, and we’ll send you a mail.” That was only possible because the no came quickly.',
          mock('phone', 'alert Error 503\nghost Try again'),
          mock(
            'phone',
            'h Your seats are safe\np Row 7, seats 12 and 13\nquiet Paying isn’t working right now.\nmain Remind me by mail',
          ),
        ),
      ),
    ],
    [
      page(
        'One fuse for each partner',
        `In a house, there isn't just one fuse. If the kitchen blows, there's still light in the bedroom. So each partner gets its own. If the mail service is out, that must never stop payments.

And please make some noise. An open fuse is a message: "the payment partner has been gone for 40 seconds." It belongs on the wall, and if it stays open for longer than a minute, it's a reason to call somebody. Otherwise you'll have a wonderfully robust system that hasn't sold a ticket since Tuesday, and nobody has noticed.`,
        cheat(
          'The fuse',
          'Closed: Everything flows, failures are counted|Open: An instant no, nobody waits|Half open: One call as a test|Start with: Five failures, a few seconds of rest|One each: For every partner|Then: A plan B for Ana, and a line on the wall',
        ),
      ),
    ],
  ),
  1490: lesson(
    [
      page(
        'The ship with rooms',
        `Large ships have walls inside, from one side to the other. If water gets in, one room fills up, and the rest stays dry. The ship sits a bit lower and sails on.

The Titanic had 16 such rooms. It could float with the first four full. The iceberg opened five or more. And there was something else: the walls *didn't go high enough*. As the bow sank, the water ran over the top of one wall into the next room, and then into the next. So walls only help if they go all the way up. Keep that picture in mind. It fits servers surprisingly well.`,
        columns('Rooms in all:16|Could fill, and it still floats:4|Were filling that night:5'),
      ),
      page(
        'Who took all the workers?',
        `Curtain has 60 workers for everything. Tonight, the service for "You may also like" hangs. It's the least important thing on the page.`,
        walk(
          '7:00=Six workers are waiting for suggestions. 54 are free.|7:01=Each new visitor sends another worker there. 31 are free.|7:02=All 60 are waiting for suggestions. Nobody’s selling tickets.|The next day=Kim builds walls: six workers for suggestions, and not one more. If it hangs, 54 don’t even notice.',
          (i) =>
            waffle(['Waiting:10|Free:90', 'Waiting:48|Free:52', 'Waiting:100', 'Waiting:10|Free:90'][i]),
        ),
      ),
    ],
    [
      page(
        'Walls cost something',
        `Why doesn't everyone build walls everywhere? Because a wall also keeps out *help*. If ten people stand at the first of four counters and nobody at the others, you'd like the others to open up. With walls, that isn't possible.

So a ship with 40 tiny rooms can't carry anything. You need enough space in each one for an ordinary day, plus a little. And you need walls only where the damage would be large, or where somebody else decides when it leaks: around each partner, around the reports that run for hours, around everything that customers could do without.`,
        compare(
          'One large room=Everyone helps everywhere. A leak sinks the whole ship',
          'Many rooms=A leak stays where it is. But an idle room can’t help a crowded one',
        ),
      ),
      page(
        'What can you separate?',
        `Workers are just one thing that's shared. Tap the others. Each of them has already sunk a ship on its own.`,
        parts(
          'grid',
          'Connections=The report takes all 100 connections to the database. Give it five of its own.|The database=Reports read from a copy. Then the shop doesn’t notice when somebody adds up ten years.|Servers=Large customers get their own group. If one of them goes wild, the others stay dry.|The internet line=Backups run on their own, slow one. Otherwise, the shop goes quiet every night at 2.',
        ),
      ),
    ],
    [
      page(
        'Do they go all the way up?',
        `You've given suggestions a room of their own. Six workers, neatly separated. Then they hang, and the shop stands still anyway. Why? All rooms share *one* database, and the six wild ones kept it busy until nobody else got through. The wall ended one deck too low.

So follow a request all the way down: worker, connection, database, disk, network. At each level, ask: do they meet again here? You won't separate everything. But you should know where the water gets across, and it's better to find out on a Tuesday than on a Friday.`,
        cheat(
          'Watertight rooms',
          'The idea: One thing may sink, the rest sails on|Walls around: Each partner, reports, everything optional|Size: An ordinary day, plus a little|The price: An empty room can’t help a full one|All the way up: Workers, connections, database, disk|Test it: Flood a room on a quiet day',
        ),
      ),
    ],
  ),
  1491: lesson(
    [
      page(
        'The baker with 300 orders',
        `A baker can make 100 rolls an hour. On Sunday, 300 people come. The baker takes every order and is friendly to all of them. The first hundred are happy. The others wait, and wait, and leave. The baker keeps on baking: for people who left an hour ago. In the end, the shelf is full, the street's empty, and everyone's angry.

If a server takes in everything, the very same happens. It works at full speed, all lights are green, and *not one* answer arrives in time. An honest "sorry, we're full" would have made 100 people happy.`,
        columns(
          'Takes everyone:0|Says “full” in time:100',
          '',
          'Useful answers a second, at triple the load',
        ),
      ),
      page(
        'How long may the line be?',
        `Three times too many requests. The shop does 100 a second, and people stay for two seconds. How many may stand in line?`,
        dial(
          'Places in line',
          '0|100|200|1000',
          (n) =>
            ({
              0: 'With {} places, everyone who gets in is served right away. But each little bump makes you turn people away.',
              100: 'With {} places, you wait for one second at most. Small bumps are smoothed out.',
              200: 'With {} places, it’s two seconds. Right on the edge of what people put up with.',
              1000: 'With {} places, it’s ten seconds. Everybody’s gone by then, and all the work was for nothing.',
            })[n]!,
          (n) => columns(`Wait:${n / 100}|Patience:2`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Not all are equal',
        `If you have to turn someone away, whom? A hospital does it every night. It isn't first come, first served. Whoever has a heart attack goes in, and whoever has a splinter waits. That's called triage, and nobody finds it unfair.

At Curtain, it's: people who are *paying* go first, since they've already chosen their seats. Then people who are looking around. Then the search engine. Then the robots, and the internal report that could just as well run at night. With 300 requests a second, 90 are payments. All 90 get through. If you'd drawn lots, it would have been 30.`,
        labels(
          'stack',
          'Paying=always. They’re nearly done|Looking around=as long as there’s room|Search engines=please come back later|Reports and robots=not today',
        ),
      ),
      page(
        'Where do you say no?',
        `Saying no costs something, too. The further inside you do it, the more work has already been done for nothing.`,
        choose(
          'At the front door|In the shop|In the database',
          [
            '{}: costs next to nothing. One server can turn away 50,000 a second.',
            '{}: you’ve already checked who it is and loaded the page. That’s a tenth of the work for a no.',
            '{}: nearly all of the work is done, and then there’s no answer. The most expensive no there is.',
          ],
          (i) => columns(`Work for one no:${[1, 10, 80][i]}|Work for one yes:100`, '%'),
        ),
      ),
    ],
    [
      page(
        'A friendly no',
        `"Sorry" isn't enough. If you don't say when, people press the button again right away, and the 200 you turned away become 200 more. So: "We're really busy. Please try again in 30 seconds," and for programs, the same thing as a number in the answer. Give each one a slightly *different* number, and they won't all come back at once.

Practice it, too. Many teams build this and never see it work. Send triple the load to a test system, and look at a single number: how many useful answers are there per second? If it stays at 100, no matter how many come, you've done it.`,
        cheat(
          'Say no early',
          'Too many: Better 100 happy ones than 300 angry ones|Line: Only as long as people’s patience|Order: Paying, looking, search engines, robots|Where: As far outside as possible|How: With a time to come back, different for each|Measure: Useful answers, not busy servers',
        ),
      ),
    ],
  ),
  1492: lesson(
    [
      page(
        'The restaurant is out of salmon',
        `The waiter says, "We're out of salmon tonight. The trout is excellent." You have the trout. What would you think of a restaurant that turned off the lights and sent everyone home because there's no salmon?

Websites do that. The service for customer reviews is down, and the page for *Hamlet* says "Oops, something went wrong." You came to buy a ticket. The stars would've been nice, but nobody comes for the stars. If a small thing breaks, the page should get a *little worse*, and not disappear. That's called [[graceful degradation]].`,
        mock(
          'page curtain.example/hamlet',
          'h Hamlet\nrow Row 7, seats 12 and 13|$80\nquiet Reviews aren’t available right now.\nmain Buy tickets',
        ),
      ),
      page(
        'What’s it worth without …?',
        `Take one thing after the other off the page, and ask how many out of a hundred people would still buy a ticket.`,
        choose(
          'Without reviews|Without pictures|Without prices|Without seats',
          [
            '{}: 97 out of 100 still buy. They already knew that they wanted to see it.',
            '{}: the same. A gray box isn’t pretty, but it doesn’t scare anyone off.',
            '{}: 5 out of 100. Would you buy something if nobody tells you what it costs?',
            '{}: hardly anyone. This one really is the shop. So put your effort here.',
          ],
          (i) => columns(`Still buy:${[97, 97, 5, 3][i]}|On a good day:100`, '%'),
        ),
      ),
    ],
    [
      page(
        'Yesterday’s bread',
        `For many things, there's a third way between "right" and "nothing": the *last known* version. Prices hardly change within an hour. Reviews from yesterday will do. The program for the season has been fixed since May. So keep the last good answer, and if the service is down, show that one.

For free seats, it's dangerous. An hour-old seating plan sells seats that are long gone. There, an honest "we can't show the seats right now" is better. So ask for each piece: what happens if this is an hour old? If the answer is "nothing", you've got a free safety net.`,
        table(
          'Piece,An hour old?/Pictures,fine/Reviews,fine/Prices,usually fine/Free seats,sold twice/Your balance,better not',
        ),
      ),
      page(
        'Built in, or bolted on?',
        `The page asks five different services. In the code, the difference is just a few characters. For Ana, on the other side, it's everything.`,
        flip(
          'All or nothing=The page waits for all five. If one fails, the whole page fails. If each works 99.9 percent of the time, the page works 99.5.',
          'Two have to, three may=Without seats and prices, there’s no page. The other three get half a second. If they don’t make it, they’re left out.',
          columns('Down in a month:216', ' min'),
          columns('Down in a month:86', ' min'),
        ),
      ),
    ],
    [
      page(
        'Practice being worse',
        `A plan B that has never run usually doesn't work. The empty box breaks the layout, the "last known" copy is from 2023, and the error message says "undefined".

So switch things off on purpose. Build a small lever for each piece, and pull it once a month on a quiet morning. Then look at the page: would you still buy here? You can also pull the lever *before* something breaks. If 40,000 people are coming at 10 am, leave out the suggestions from 9:55 on. Nobody misses them, and it frees up a fifth of your power.`,
        cheat(
          'A little worse is fine',
          'Must work: Seats and prices|May be missing: Reviews, suggestions, pictures|Last known: If an hour doesn’t matter|Never old: Free seats, money|In the code: Half a second, then leave it out|Levers: Pull them once a month, and before a rush',
        ),
      ),
    ],
  ),
  1493: lesson(
    [
      page(
        'Between two lines of code',
        `Two lines. The first saves the order. The second sends the ticket. What could go wrong in between? A server that's being restarted. A power cut. A mail service that's hanging. It takes a millisecond, and Curtain sells three million tickets a year. Sooner or later, it hits just that spot.

Then Ben has paid, the order is in the books, and no ticket was ever sent. No error message anywhere. The program didn't *make* a mistake. It just stopped existing between two lines. The only one who'll notice is Ben, on Friday evening, at the door.`,
        term('order.py', 'save(order)\n# <- the power fails here\nsend(ticket)', [1]),
      ),
      page(
        'Then the other way around?',
        `You could simply swap the two lines. Or you could find something that isn't a swap at all. Try all three.`,
        choose(
          'Save, then send|Send, then save|Save both at once',
          [
            '{}: if it stops in between, there’s an order without a ticket. Ben is standing at the door.',
            '{}: if it stops in between, there’s a ticket without an order. The seat gets sold again.',
            '{}: the order, and a note next to it: “still to send”. Both or neither. The note survives the power cut.',
          ],
          (i) =>
            table(
              [
                'In the books,In Ben’s mailbox/an order,nothing',
                'In the books,In Ben’s mailbox/nothing,a ticket',
                'In the books,In Ben’s mailbox/order and note,soon',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The tray on the desk',
        `In the old days, an office had a tray that said "Outgoing mail". You wrote the invoice, put a copy into the folder and the letter into the tray. Then you went home. Somebody came by later and emptied the tray. If they didn't come today, they came tomorrow. The letter waited.

In a database, the tray is a small table. Order and note are saved in *one* transaction, so there's never one without the other. A second program looks into the tray every second, sends what's there and ticks it off. This is known as the [[outbox]], and it's one of the most useful patterns there is.`,
        wire(
          'Shop:0:0|Database:1:0|Runner:2:0|Mail:2:1',
          '0>1 Order + note, together|2>1 Anything in the tray?|2>3 Ticket for order 4711',
          [1],
        ),
      ),
      page(
        'What if the check mark is missing?',
        `The runner sends the ticket, and the power fails before it can tick it off. Step through what happens then.`,
        walk(
          'The note is there=“Send the ticket for order 4711.”|Sent=The ticket is on its way.|Power cut=Before the check mark. In the tray, it still says, “to be sent”.|Again=The runner starts, sees the note and sends it a second time. Better twice than never.|Seen before=The mail service recognizes number 4711 and does nothing. Ben gets one ticket.',
          (i) =>
            note(
              'Outgoing',
              [
                '4711:to be sent',
                '4711:sent, not ticked off',
                '4711:to be sent',
                '4711:sent again',
                '4711:done',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'At least once, please',
        `You can't have "exactly once" if there's a network in between. Whoever sends never knows whether the answer got lost or the message. So you have to choose: *at most once*, and sometimes it's missing. Or *at least once*, and sometimes it's there twice.

Nearly always, twice is better, as long as the other side can recognize it. That's why every message in the tray gets a number. This lesson and the one about the double click are two halves of the same idea: one makes sure that nothing gets lost, and the other makes sure that nothing happens twice.`,
        cheat(
          'Saved, but not sent',
          'The gap: Between two steps, everything can stop|Not enough: Swapping the two lines|The tray: Order and note in one transaction|The runner: Sends, then ticks off|Twice: Can happen, so give everything a number|Check: How old is the oldest note in the tray?',
        ),
      ),
    ],
  ),
  1494: lesson(
    [
      page(
        'Friday, 7:02 pm',
        `The payment partner answers after 40 seconds, or not at all. On their status page, everything's green. Curtain sells 5 tickets a second on Friday evenings. In less than a minute, all 200 workers will be on hold, and nobody will be able to open the start page.

You know six tools by now: a limit, a budget for trying again, a fuse, walls, an early no, and a tray for later. You can't use all of them at once, and you don't have to. This lesson is about the order. What saves the shop? What saves the sale? And what looks like help, but makes it worse?`,
        tiles(
          'Limit=don’t wait forever|Fuse=don’t ask in vain|Walls=don’t drag the others along|Tray=don’t lose anything|Early no=don’t take on too much',
        ),
      ),
      page(
        'First the shop, then the sale',
        `Kim switches on one thing after the other that evening. Watch what each of them saves, and also what it doesn't.`,
        walk(
          'Nothing yet=All workers are waiting. Even people who only want to look see a white page.|Give up after 3 seconds=Looking works again, mostly. Buying still fails for most.|A room of their own=Payments may use 40 workers and not one more. Now the rest of the shop is safe.|Hold the seat, charge later=“Your seats are safe. We’ll confirm by mail.” 93 of 100 buy anyway.',
          (i) => columns(`Can look:${[8, 82, 100, 100][i]}|Can buy:${[6, 38, 38, 93][i]}`, '%'),
        ),
      ),
    ],
    [
      page(
        '“We’ll charge you later”',
        `Is that allowed? You give away the seat without having the money. Most of the time, it's a very good deal. Out of a hundred people, one or two have a card that won't work. You write to them, and if they don't reply, the seat goes back on sale.

Compare that with the alternative: nobody can buy for an hour. On Friday evening, that's thousands of tickets. So it isn't a technical question, it's one for Cleo, who runs the shop: "how much would we risk in order to stay open?" Ask it on a quiet day. At 7 pm on Friday, nobody makes good decisions about money.`,
        lengths('Lost if you close for an hour:18000|Lost to bad cards:270', ' tickets'),
      ),
      page(
        'The helper that made it worse',
        `Lou wants to help, and quickly adds one more thing: "If it fails, try again five times." Compare the two evenings.`,
        flip(
          'With five attempts=The partner gets five times the load and stays down for longer. And since some of the calls did get through, 210 people are charged more than once.',
          'With a number=Each payment carries a number. A repeat is recognized. Now you can try again tonight, tomorrow or on Monday, and nobody pays twice.',
          columns('Charged twice:210|Sold:400'),
          columns('Charged twice:0|Sold:400'),
        ),
      ),
    ],
    [
      page(
        'On Monday',
        `The partner was back at 8:15 pm. The tray emptied itself: 20,000 payments within two hours, slowly enough not to knock the partner over again. 300 cards didn't work. The start page never went down. In the newspaper, there's nothing.

A second partner would have been even better. It'd have cost 15 days of work and a new contract. Eight days were enough. And what nobody could buy that evening was *time to think*. All four measures were ready, and had been tried out. Your partners will fail. You can't change that. You can only decide how much of you goes down with them.`,
        cheat(
          'When a partner is slow',
          'First: Save the shop. A limit, and a room of its own|Then: Save the sale. Hold the seat, charge later|Never: Try again without a number|Fuse: Gives the partner peace, and you quick answers|Decide early: How much risk is staying open worth?|Afterward: Empty the tray slowly',
        ),
      ),
    ],
  ),
}
