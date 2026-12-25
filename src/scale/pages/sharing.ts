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
  talk,
  runs,
  lengths,
  formula,
  tiles,
  story,
  note,
  table,
  wire,
  labels,
  ladder,
  letter,
  code,
  links,
  stack,
} from '../../read/model.ts'
import { ride } from '../../sims/sharing.ts'

export default {
  1401: lesson(
    [
      page(
        'The basket that comes and goes',
        `You put a book in your basket, then a lamp. You look again: only the lamp. One more click, and there's the book, but no lamp. Is this shop haunted?

No, it just has two servers now, and each one keeps baskets in its own memory. The book is on the first, the lamp on the second, and every click lands on whichever one is free. While there was a single server, this program worked perfectly. It broke on the day it became successful.`,
        wire(
          'You:0:0|Server A, a book:1:0|Server B, a lamp:1:1',
          '0>1 First click|0>2 Second click|0>1 Third click',
        ),
      ),
      page(
        'Three places for a basket',
        `The way out is a server that remembers *nothing* between two clicks. That's called [[stateless]]. The basket still has to live somewhere, though.`,
        choose(
          'In a shared store|With the visitor|In the server',
          [
            '{}: all servers ask the same small database for the basket. It costs a millisecond, and any server can help anyone.',
            '{}: the browser carries a note and shows it each time. No store at all, but the note must be short, and signed so that nobody can write “$0” on it.',
            '{}: the fastest way, as long as there’s only one. With the second server, you’re back in the haunted shop.',
          ],
          (i) =>
            [
              wire('You:0:0|Any server:1:0|Store:2:0', '0>1 My name is 81|1<>2 Basket of 81?', [2]),
              wire(
                'You, with the note:0:0|Any server:1:0',
                '0>1 Here’s my basket, signed|1>0 A new note',
                [0],
              ),
              wire('You:0:0|Only server A:1:0|Server B:1:1', '0>1 My name is 81|0>2x Who are you?', [1]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'What you get for it',
        `Once no server is special, many things get easy that used to be hard. Add one, and it helps from the first second. Take one away for repairs, and nobody notices. If one dies in the middle of the night, the next click goes to another, and the basket is still there.

It's like a bank with many counters. Any clerk can help you, because your account isn't in their head. That's the condition for everything else in this unit, from adding servers by the hour to starting them on demand.`,
        tiles(
          'Add one=It’s useful at once, without having to learn anything.|Take one away=For repairs, in the middle of the day.|Lose one=The next click goes somewhere else.',
        ),
      ),
      page(
        'What hides in memory?',
        `Baskets are easy to spot. Other things hide better, and you'll only find them once two servers disagree. Go through the list before that.`,
        parts(
          'stack',
          'Logins=Who’s signed in? If only server A knows, server B asks for the password again.|Uploads=The picture was saved on the disk of server A. On server B, it’s a broken image.|Timers=A job at midnight now runs on every server. Customers get their reminder three times.|Counters=“Five tries, then wait” is suddenly fifteen tries on three servers.',
        ),
      ),
    ],
    [
      page(
        'Somebody has to remember',
        `You haven't made the problem disappear, only moved it. All servers now depend on one store, so this store has to be fast and must not fail. That sounds like a bad deal, and it's a very good one. It's far easier to look after *one* thing that remembers than after forty.

So most systems end up with the same shape. In front, many servers that know nothing and can be swapped at will. Behind them, a few places that know everything and are treated like eggs.`,
        stack(
          'Many servers that forget everything|A store for baskets and logins|A database that never forgets',
          2,
        ),
      ),
    ],
  ),
  1402: lesson(
    [
      page(
        'The person at the door',
        `Eight servers are ready, and a request arrives. Somebody has to decide who gets it. That's the job of the [[load balancer]]: a small, fast program at the door that does nothing but point.

The simplest rule is to take turns: first server, second server, third. It's called round robin, and it's perfectly fine as long as all servers are the same and all requests are about equally hard. Sadly, neither is ever quite true.`,
        wire(
          'Visitors:1:0|Balancer:1:1|Server 1:0:2|Server 2:1:2|Server 3:2:2',
          '0>1 Next, please|1>2 1st, 4th, 7th|1>3 2nd, 5th, 8th|1>4 3rd, 6th, 9th',
          [1],
        ),
      ),
      page(
        'Fair is not the same as clever',
        `Think of a supermarket. If somebody in a green vest sent you to register 1, 2, 3 in turn, no matter how long the lines were, you'd find that rather strange.`,
        flip(
          'Take turns=Each register gets the same number of people. The third one has a cashier in training, and the line reaches the milk.',
          'Look first=People go where the line is short. The trainee gets fewer of them, and nobody had to plan it.',
          columns('Register 1:2|Register 2:2|Register 3:9|Register 4:2', '', 'waiting'),
          columns('Register 1:4|Register 2:4|Register 3:3|Register 4:4', '', 'waiting'),
        ),
      ),
    ],
    [
      page(
        'Two are nearly as good as all',
        `Looking at every line is easy with four registers. With a thousand servers and fifty balancers, it isn't: by the time you've asked everybody, the answer is old. Worse, all fifty balancers see the same empty server at the same moment and jump on it together.

Now comes one of the nicest results in computer science. Pick *two* servers by chance and take the emptier one. That's all. Michael Mitzenmacher and others showed in the 1990s that this small second look makes the longest line dramatically shorter. A third or a fourth look hardly adds anything. It's called [[the power of two choices]].`,
        lengths(
          'One random server:9|The better of two:3|The best of all eight:2',
          ' jobs',
          'Longest line in a small run like the one in the simulator',
        ),
      ),
      page(
        'Which rule when?',
        `Most balancers let you choose, and the names are nearly always the same. Here's what each of them is good at.`,
        choose(
          'Round robin|Least connections|Two choices|Weighted',
          [
            '{}: one after the other. No questions, no memory. Good for equal servers and short, equal requests.',
            '{}: whoever has the fewest open requests is next. Good if some take a second and others a minute, such as downloads.',
            '{}: ask two, take the emptier one. Good when there are many servers and many balancers.',
            '{}: the big machine gets three times as many as the small one. Good for a mix of old and new servers.',
          ],
          (i) =>
            columns(
              ['A:3|B:3|C:3|D:3', 'A:5|B:2|C:4|D:1', 'A:3|B:4|C:3|D:2', 'A:6|B:2|C:2|D:2'][i],
              '',
              [
                'The next one goes to: whoever’s turn it is',
                'The next one goes to D',
                'Asked B and D, so D',
                'A is three times as strong',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The server that says no the fastest',
        `One trap has surprised many teams. A server is broken and answers every request with an error, within one millisecond. Its line is always empty. A balancer that looks for short lines finds this server irresistible and sends it everybody.

So a balancer also has to check if a server is *well*. It knocks every few seconds, usually at a page made for that purpose, and it watches how many answers are errors. Whoever fails three times in a row gets no more visitors until it has recovered.`,
        cheat(
          'Handing out work',
          'All equal: Take turns|Very different requests: Fewest open ones first|Many servers: Ask two, take the emptier|Too quick to be true: Look at the errors, too|Keep one empty place: For the server that’s down',
        ),
      ),
    ],
  ),
  1403: lesson(
    [
      page(
        'Your usual?',
        `You walk into your café, and the coffee is already on its way, because they know you. At the café next door, you'd have to explain it again. Both can make the same coffee. One just has a head start.

Servers have this, too. If you come back to the same one, it still has your data in memory and doesn't have to ask the database. Unlike the basket from lesson 1, nothing breaks if you end up elsewhere. It's merely slower. That's called [[affinity]], or a sticky session.`,
        lengths(
          'Your usual server:4|Any other one:38',
          ' ms',
          'The other one has to ask the database first.',
        ),
      ),
      page(
        'A rule instead of a list',
        `You could write down who sits where. With millions of guests, that's a long list, and every balancer needs it. A calculation is nicer: it always gives the same answer, and nobody has to remember anything.`,
        walk(
          'Name=Take something that stays the same, such as the number of the customer: 81.|Scramble=Turn it into a large number that looks random: 2,846,193,301. The same name always gives the same one.|Divide=There are 4 servers. Divide by 4, and take the rest: 1.|Sit down=Customer 81 belongs to server 1, today and tomorrow. Every balancer gets the same result.',
          (i) =>
            formula(
              [
                '81:customer',
                '81:customer|→|2846193301:scrambled',
                '2846193301:scrambled|÷|4:servers|→|1:rest',
                '81:customer|→|1:server',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'And then a fifth server comes',
        `The rule with the rest has one ugly moment. Add a fifth server, and suddenly you divide by five. Nearly every rest changes, and four out of five guests are sent to a server that has never seen them. All that knowledge is useless at once, and the database gets hit by everybody at the same time. You added a server because it was getting full, and made it worse.

There's a gentler rule, [[rendezvous hashing]]. For each guest, every server makes a bid: a scrambled number from both names. The highest bid wins. A fifth server makes bids as well, and wins about a fifth of the guests. All others stay where they are.`,
        table('Guest,Bid of A,Bid of B,Bid of C,Goes to/81,14,88,37,B/82,62,9,55,A/83,40,21,93,C'),
      ),
      page(
        'How many have to move?',
        `Compare both rules when you go from some number of servers to one more. The bars show how many guests have to stand up and move.`,
        dial(
          'Servers before',
          '2|4|9|19',
          (n) =>
            `From {} to ${n + 1} servers: with the rest, about ${Math.round((100 * n) / (n + 1))}% of the guests move. With the highest bid, only ${Math.round(100 / (n + 1))}%, just enough to fill the new one.`,
          (n) =>
            columns(
              `With the rest:${Math.round((100 * n) / (n + 1))}|Highest bid:${Math.round(100 / (n + 1))}`,
              '%',
              'Guests who have to move',
            ),
        ),
      ),
    ],
    [
      page(
        'Be careful with favorites',
        `Stickiness has a price. If a school with 900 children sits behind one address, they all stick to the same server, and it sweats while the others are bored. And if a server dies, all its regulars are strangers for a while.

So use it as an extra, never as a condition. The program must work if somebody lands at the wrong server. A good compromise: send people to their usual place, unless it's much fuller than the others. Then they go next door, and wait 38 milliseconds longer.`,
        compare(
          'As an extra=It’s faster at the usual server, and it works at every other one',
          'As a condition=At the wrong server, the login is gone. That’s lesson 1 all over again',
        ),
      ),
    ],
  ),
  1404: lesson(
    [
      page(
        'Paying for the night',
        `Curtain is quiet in the morning, busy at noon, and at eight in the evening everyone wants tickets at once. If you rent enough servers for eight o'clock, they stand around for twenty hours a day. Rent fewer, and you lose exactly the hour in which you earn your money.

A restaurant solves this with shifts. In a cloud, you can do the same by the minute: a rule watches how busy the servers are, and adds or removes some. That's [[autoscaling]].`,
        columns('6 am:2|10 am:3|1 pm:8|5 pm:5|8 pm:15|11 pm:3', '', 'Servers that are really needed'),
      ),
      page(
        'One simple rule',
        `Nearly all of these rules work the same way. You say how busy a server should be, and the rest is a division.`,
        dial(
          'Percent busy right now',
          '30|50|70|90|100',
          (n) =>
            `You have 10 servers and want them 60% busy. Right now, they’re at {} percent. 10 × ${n} ÷ 60 makes ${Math.ceil((10 * n) / 60)} servers. ${n < 60 ? 'So some may go home.' : n < 80 ? 'So a few more, please.' : 'Hurry up.'}`,
          (n) => columns(`Now:10|Soon:${Math.ceil((10 * n) / 60)}`, '', 'servers'),
        ),
      ),
    ],
    [
      page(
        'Too late by design',
        `The rule has a weak spot: it only looks at the present. Somebody first has to notice that it's getting full. Then a new server is ordered, it starts, loads its program, warms up, and passes its first check. That can take minutes.

If the crowd grows slowly over an hour, it doesn't matter. If the box office opens at eight sharp, the new servers arrive when the worst is over. So leave some air in the plan, and for things you know in advance, don't wait for the rule. Put them on the calendar.`,
        story(
          '8:00=The sale starts, and all servers are full at once|8:01=The rule notices|8:02=New servers are ordered|8:05=They’ve started, loaded and said hello|8:06=The rush is over, and there are plenty of servers now',
        ),
      ),
      page(
        'Slow to leave',
        `Adding servers should be quick. Removing them shouldn't be. Look at what happens on an evening with ups and downs.`,
        flip(
          'Leave at once=Every dip sends servers home, and two minutes later they’re missing. The number goes up and down like a yo-yo.',
          'Wait ten minutes=The rule only removes a server if it was quiet for ten minutes. That costs a little and saves a lot of nerves.',
          lines('Wanted:4 7 3 8 3 7 4|Servers:4 4 7 3 8 3 7', 'time', ''),
          lines('Wanted:4 7 3 8 3 7 4|Servers:4 4 7 7 8 8 8', 'time', ''),
        ),
      ),
    ],
    [
      page(
        'What are you measuring?',
        `Most rules look at the processor. That's right for programs that calculate, and wrong for those that wait. A server can have 500 people waiting for a slow database, with its processor at 5%. The rule thinks everybody could go home.

Pick the number that hurts first: open requests per server, or the length of a line. And set an upper limit. If it's not a crowd but a bug that calls itself in a loop, you'll get a thousand servers by morning, and the bill to go with them.`,
        cheat(
          'Rules for adding servers',
          'Aim for: 50 to 70% busy, so there’s air|Watch: What gets full first, not always the processor|Go up: Quickly, and several at once|Go down: Slowly, after ten quiet minutes|Known rush: Put it on the calendar|Upper limit: Always, or a bug spends your money',
        ),
      ),
    ],
  ),
  1405: lesson(
    [
      page(
        'Nothing runs until you knock',
        `Imagine a shop that builds itself when a customer comes up the path, and folds away when they've gone. You'd never pay rent for an empty room. That's the idea behind [[serverless]]. You hand over a piece of a program, and it's started when somebody needs it. If nobody comes, it costs nothing.

The name is a bit silly, because of course there are servers. They're just not your problem anymore.`,
        compare(
          'A server=Runs day and night. You pay by the hour, even if nobody comes',
          'Serverless=Starts when somebody asks. You pay for the milliseconds it worked',
        ),
      ),
      page(
        'Good morning!',
        `The first visitor pays for it. Before the program can answer, somebody has to wake it up. This is a [[cold start]], and it has several steps.`,
        walk(
          'Find room=A computer with free space is found, and a small closed box is set up on it.|Fetch=Your program is copied over. 2 MB are quick, 200 MB aren’t.|Load=Python or Java starts and reads all the parts that your program brought along.|Prepare=Your own code sets things up: it reads settings and connects to the database.|Answer=Only now does the visitor’s request begin. From here on, it’s fast.',
          (i) =>
            columns(
              `Room:${i >= 0 ? 90 : 0}|Fetch:${i >= 1 ? 180 : 0}|Load:${i >= 2 ? 350 : 0}|Prepare:${i >= 3 ? 280 : 0}|Answer:${i >= 4 ? 20 : 0}`,
              ' ms',
            ),
        ),
      ),
    ],
    [
      page(
        'Who has to wait?',
        `After an answer, the program isn't thrown away at once. It sleeps in memory for some minutes, in case somebody else comes along. So on a busy site, only very few visitors ever meet a cold one. Amazon says that it's typically less than one percent.

You notice it in two cases. On quiet sites, *every* visitor is the first one in a while. And in a sudden rush, a hundred people come at the same time, but only three programs are awake. The other 97 each have to start their own.`,
        columns(
          'One visit an hour:100|A steady stream:1|A sudden rush:97',
          '%',
          'Visitors who have to wait for a start',
        ),
      ),
      page(
        'Make it wake up faster',
        `Some of the start is up to you, and it's usually the larger part. Open the parts to see what helps.`,
        parts(
          'row',
          'Pack light=Do you need the whole toolbox to draw one picture? Each part you leave out saves time.|Prepare once=Connect to the database outside of the function. Then only the first visitor pays for it.|Keep one awake=For a few dollars, one or two are always ready. Good for a login page.|Don’t wait=For jobs at night, a cold start doesn’t matter at all.',
        ),
      ),
    ],
    [
      page(
        'When is it a good deal?',
        `It's wonderful for things that happen now and then: a form, a nightly report, shrinking uploaded pictures. It's also great for a new idea, because it costs nothing while nobody uses it.

It gets expensive if the program is busy around the clock. A taxi is cheaper than a car, as long as you don't sit in it all day. And watch out for your database. If a thousand small programs wake up at once, each wants its own connection, and unit 4 will tell you how that ends.`,
        lines('Taxi:0 1 2 3 4 5 6 7 8 9|Own car:4 4 4 4 4 4 4 4 4 4', 'how much it’s used', 'cost'),
      ),
    ],
  ),
  1406: lesson(
    [
      page(
        'Thanks, we’ll take it from here',
        `When you hand in a coat at the cleaner's, you get a slip and leave. Nobody expects you to wait next to the machine. Many websites do just that to their visitors. You press "Buy", and the server saves the order, draws the ticket, sends an email, tells the accounting system, and only *then* says thank you.

Of these, only one thing really has to happen now: save the order. The rest can go on a list. That list is called a [[queue]], and another program works through it in peace.`,
        ladder(
          'You|Shop|Mail server',
          '0>1:0:10:Buy|1>0:14:24:Thank you|1>2:40:52:Ticket',
          '1:12:saved|1:36:from the list',
        ),
      ),
      page(
        'What has to happen now?',
        `Ask one question about each step of an order: would the visitor be harmed in any way if this happened a minute later?`,
        parts(
          'grid',
          'Take the money=Now. The visitor has to know if the card works.|Reserve the seat=Now. Otherwise, two people will sit on it.|Send the ticket=Later. A minute doesn’t matter to anyone.|Count for statistics=Much later. Tonight is fine.',
        ),
      ),
    ],
    [
      page(
        'A list that swallows the rush',
        `The best thing about a list is what it does on a wild day. At ten, 600 orders come in every minute, and your mail program can do 240. Without a list, 360 people a minute would see an error. With one, they all see "Thank you", and the list gets longer. At five past ten the rush is over, and the mail program catches up.

You built for the *average* instead of the peak, and nobody noticed. That's how the post office does it before the holidays, with a lot more snow.`,
        lines('Orders:9 9 9 1 1 1 1 1|On the list:0 3 6 9 7 4 2 0', 'time', ''),
      ),
      page(
        'How long until it’s empty?',
        `A list only helps if you're faster than what comes in, at least on average. Here, 600 orders a minute came in for five minutes, and then 60.`,
        dial(
          'Mails per minute',
          '60|120|240|360|480',
          (n) => {
            const most = (600 - n) * 5,
              left = n > 60 ? Math.ceil(most / (n - 60)) : 0
            return `At {} mails a minute, ${most.toLocaleString('en-US')} are on the list at the worst moment. ${left ? `It’s empty ${left} minutes after the rush.` : 'It never gets empty, because just as many keep coming in. This isn’t a buffer. It’s a leak.'}`
          },
          (n) => columns(`On the list:${(600 - n) * 5}`),
        ),
      ),
    ],
    [
      page(
        'What can go wrong with a list',
        `First, somebody can stop reading it, and nobody notices, because the shop looks healthy. So watch the *age* of the oldest entry. "The oldest mail has been waiting for 40 minutes" is a much better alarm than "8,000 entries".

Second, a job may run twice, for example if the worker crashes just after sending. So build jobs that don't mind: before sending, check if it's been done. And third, there's always one entry that makes every worker stumble. After five tries, put it aside and let a human look at it, so the rest can move on.`,
        cheat(
          'Working with a list',
          'Now: Whatever the visitor needs to know|Later: Everything else|Watch: The age of the oldest entry|Twice? Must not hurt|Stuck? After five tries, put it aside',
        ),
      ),
    ],
  ),
  1407: lesson(
    [
      page(
        'Ten trips for ten eggs',
        `You need ten eggs, so you walk to the store, buy one, walk home, and start again. Nobody shops like that, but a lot of programs do. They send one row to the database, wait, and send the next one.

Most of the time goes into the walk, not the egg. Each trip has its own costs: say hello, read the request, look for the place, write it to the disk safely, and say it's done. With 1,000 rows in one trip, you pay for that once. This is called [[batching]], and it's the cheapest speedup you'll ever find.`,
        lengths(
          '1,000 rows, one by one:4200|1,000 rows in one go:35',
          ' ms',
          'A typical picture. The exact numbers depend on your database and the way there.',
        ),
      ),
      page(
        'How full should the bus be?',
        `Requests don't come all at once, so you have to wait until enough have gathered. Here, 400 come in every second.`,
        dial(
          'Passengers per trip',
          '1|4|10|40',
          (n) => {
            const r = ride(n, 500)
            return `With {} ${n === 1 ? 'passenger' : 'passengers'} on board, there are ${Math.round(r.trips)} trips a second, and the first one waits ${Math.round(r.wait)} ms for the bus to fill up. ${n === 1 ? 'The road is jammed.' : n < 20 ? 'Nobody notices a wait like that.' : 'That’s beginning to feel slow.'}`
          },
          (n) => {
            const r = ride(n, 500)
            return columns(`Trips a second:${Math.round(r.trips)}|Wait in ms:${Math.round(r.wait)}`)
          },
        ),
      ),
    ],
    [
      page(
        'Leave when full, or when it’s time',
        `A bus that only leaves when it's full is great at eight in the morning and terrible at eleven at night, when you sit in it alone until sunrise. So every good bus has a second rule: it also leaves after a certain time, no matter who's on board.

Computers do it the same way. "Send when you have 100 rows, or after 20 milliseconds, whichever comes first." In a rush, the first rule applies, and it's efficient. When it's quiet, the second one does, and it's quick. You don't have to choose.`,
        labels(
          'row',
          'Full=100 on board. Off it goes, after only 3 ms.|Not full, but time’s up=Seven on board after 20 ms. It leaves anyway.',
        ),
      ),
      page(
        'One bad apple',
        `Traveling together has a downside, too. What happens to the other 99 if one of the hundred rows is broken?`,
        flip(
          'All or nothing=The database refuses the whole load because of one bad row. The 99 others have to go again.',
          'Each for itself=The answer says who made it: “99 saved, number 42 has no price.” Only this one comes back.',
          columns('Saved:0|To do again:100'),
          columns('Saved:99|To do again:1'),
        ),
      ),
    ],
    [
      page(
        'Buses are everywhere',
        `Once you've seen it, you find it in every corner. Disks write whole blocks, never single letters. Databases gather several customers' changes and save them with one push to the disk. Graphics chips answer many people's questions to an AI in the same round. Your phone collects notifications and wakes the radio once.

The pattern is always the same: a trip is expensive, a passenger is cheap, and a short wait buys you a lot.`,
        tiles(
          'Disk=Writes a whole block, even for a single letter.|Database=Saves the changes of many customers with one push.|AI chip=Answers many people in the same round.|Phone=Wakes its radio once for several messages.',
        ),
      ),
    ],
  ),
  1408: lesson(
    [
      page(
        'Five things, one evening',
        `Back to Curtain. Unit 1 told you *how much* will come: 40,000 people at ten. Now you know the tools to deal with it, and you have one evening to choose. You can't do everything, and you don't have to.

The program that serves the shop has a few habits that never mattered. It keeps baskets in its memory. It draws tickets and sends mails while the buyer waits. And it runs on four servers that someone set up two years ago.`,
        note(
          'What’s there tonight',
          'Servers: 4|Baskets: in each server’s memory|Mails: while the buyer waits|New server takes: 4 minutes|Budget: $200',
        ),
      ),
      page(
        'What each one does alone',
        `Look at the measures one by one before you mix them. None of them is enough, and each fails in its own way.`,
        choose(
          'More servers|A waiting room|Mails later|Shared baskets',
          [
            '{} alone: twelve instead of four, and a lot of baskets that come and go, because each server keeps its own.',
            '{} alone: only 1,000 people a minute get in. That’s still too many for four slow servers.',
            '{} alone: each server does twice as much. Twice of far too little is still too little.',
            '{} alone: nothing gets faster. But without it, additional servers don’t help much.',
          ],
          (i) =>
            columns(`Wanted a minute:${i === 1 ? 1000 : 12000}|Can help:${[300, 180, 400, 180][i]}`),
        ),
      ),
    ],
    [
      page(
        'The order matters',
        `Some measures only work after others. More servers are useless as long as each remembers its own baskets, so the shared store comes first. Then the slow work goes onto a list, because that doubles what each server can do, for $20. Only then does it make sense to pay for more machines.

And the waiting room goes in front of all of it. It doesn't make anything faster. It makes sure that whatever you've built is never asked for more than it can do.`,
        story(
          'Share the baskets=So that any server can help anyone|Mails onto a list=Each server does twice as much|Twelve servers=Started at 9:30, not at 10:01|Waiting room=Lets in only as many as the rest can take',
        ),
      ),
      page(
        'Why not just add servers automatically?',
        `It's tempting to rely on the rule from lesson 4. Watch the first minutes of the sale with it, and compare the two bars.`,
        walk(
          '10:00=40,000 people. Four servers. The rule sees that they’re full.|10:01=New servers have been ordered. People press “reload”, which makes it worse.|10:03=They’re still starting. The first angry posts appear.|10:04=Twelve servers are ready. By now, half of the people have seen an error page.',
          (i) => columns(`Servers:${i < 3 ? 4 : 12}|Needed:12`),
        ),
      ),
    ],
    [
      page(
        '10:14, sold out',
        `The rush you were afraid of looked boring on the charts. In the shop, there were never more than 5,000 people. The list of mails grew to a few hundred and was empty by half past ten. Twelve servers were 70% busy, and at eleven, eight of them were given back.

What did the trick wasn't one clever tool. It was the order: forget nothing important, do only what's needed now, start early, and don't let in more than you can serve.`,
        cheat(
          'Sharing the work',
          'First: No server may remember anything alone|Then: Slow work goes onto a list|Then: More servers, early enough|In front: A door that only lets in what fits|Small things: Send them together',
        ),
      ),
    ],
  ),
}
