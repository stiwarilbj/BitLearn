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
  atlas,
} from '../../read/model.ts'

export default {
  1479: lesson(
    [
      page(
        'A cockpit in the kitchen',
        `Kim has built a screen for the wall. It shows 64 curves: processor of each server, memory, room temperature, lines of code. It looks fantastic. When something breaks, everyone stands in front of it, and nobody can say what's wrong.

A car could show you the pressure in each cylinder. It doesn't. It shows how fast you are, how much gas is left, how hot the engine is, and it has one red light. Those four are enough to drive. For a service, there are four as well, and Google's engineers wrote them down as the [[golden signals]].`,
        tiles(
          'Traffic=how many people want something?|Errors=how often does it go wrong?|Waiting time=how long does it take?|Fullness=how close are we to the limit?',
        ),
      ),
      page(
        'What each one tells you',
        `One number alone can be misleading. Tap each of the four to see what it notices, and what it misses.`,
        parts(
          'grid',
          'Traffic=Notices when nobody’s coming any more. That’s often the worst outage of all, and it produces no errors.|Errors=Notices when something fails. Doesn’t notice when it fails politely, with a page that says “Sorry”.|Waiting time=Notices slow pages. Look at the slowest, not at the average.|Fullness=The only one that looks ahead: the disk will be full in four hours.',
        ),
      ),
    ],
    [
      page(
        'Nobody’s complaining',
        `On Sunday evening, there are no errors at all. Pages load in 40 milliseconds. The processor's nearly asleep. A perfect day?

A cable is cut, and nobody can reach the shop. Not a single request gets through, so not a single one can fail. Three of the four needles are where you'd like them to be. Only the first gives it away: at this hour, there should be 210 visitors, and there are 3. So always compare with what's *normal at this time*. "3 visitors" is fine at 4 am. On Sunday evening, it's an alarm.`,
        columns('Usual on a Sunday:210|This Sunday:3', '', 'Visitors at 7 pm'),
      ),
      page(
        'Failing fast looks good',
        `The database is gone, and each request is answered with an error after 5 milliseconds. What does the waiting time say?`,
        flip(
          'All together=On average, 41 milliseconds instead of 400. It looks as if somebody had made the shop ten times as fast.',
          'Good and bad apart=Good ones take 400 milliseconds, as always. There are just very few of them. The rest are errors, and they’re quick.',
          columns('Before:400|Now:41', ' ms'),
          columns('Good ones:400|Errors:5', ' ms'),
        ),
      ),
    ],
    [
      page(
        'Cause and symptom',
        `Why isn't the processor on the wall? Because it's a *cause*, and causes come in hundreds. A processor at 95 percent can be a problem, or a server that's earning its money. You can't tell by looking at it.

The four signals are *symptoms*. They say whether people are suffering. If they are, you go looking, and then the processor, the memory and the other 60 curves are worth a lot. Just one level down. So: symptoms on the wall, causes in the drawer. Whoever hangs up everything sees nothing.`,
        cheat(
          'Four numbers on the wall',
          'Traffic: How many want something? Compared with the usual|Errors: What share goes wrong?|Waiting time: The slowest ones, and errors counted separately|Fullness: When will it be full?|On the wall: Symptoms|In the drawer: Causes, for when you go looking',
        ),
      ),
    ],
  ),
  1480: lesson(
    [
      page(
        '“Error in line 214”',
        `Ana's on the phone. "I wanted to pay, and it said 'Oops'." You open the log for that evening. It holds 90 million lines. Most of them say "entered function" and "left function". One says "Error in line 214". There are 3,000 of those.

A log is a diary that you write for somebody who's under pressure, and doesn't know what happened. That somebody is usually you. So when you write a line, picture the question it'll have to answer. "Whose order? When? What exactly went wrong?" If it can't answer that, it's just noise with a time on it.`,
        compare(
          'Written in a hurry=18:04 Error in line 214',
          'Written for later=18:04:12 order=4711 customer=812 payment refused: timeout after 9.2s',
        ),
      ),
      page(
        'From a sentence to a table',
        `People like to write sentences. Machines like to search. Put names in front of the values, and you can do both.`,
        flip(
          'As a sentence=“Payment of Ana’s order failed after a while.” Nice to read. Now find all payments that took longer than five seconds.',
          'As names and values=`order=4711 took=9.2s result=timeout`. Still easy to read, and now each line is a row in a table that you can sort.',
          mock(
            'card',
            'p Payment of Ana’s order failed\np Ben’s order took a while\np Another failed order',
          ),
          table('order,took,result/4711,9.2,timeout/4712,0.4,ok/4713,9.1,timeout'),
        ),
      ),
    ],
    [
      page(
        'What doesn’t belong in there',
        `Just write down the whole request, then you've got everything? You'd have the card number, too. And the password. Logs are read by many people, copied to other services, and kept in backups for years. It has happened to large companies: they found millions of passwords in their own logs, in plain text.

So decide what goes *in*, not what gets crossed out. A customer number instead of a name. The last four digits instead of the card. If you ever need more, the number leads you to the database, and there, somebody watches the door.`,
        strip(
          'order|customer number|what|how long|name|card|password',
          [4, 5, 6],
          'yes|yes|yes|yes|no|no|never',
        ),
      ),
      page(
        'What does it cost?',
        `Curtain writes down about six million events a day. Whatever you add to one line, you add six million times. How chatty should the diary be?`,
        dial(
          'Bytes for each event',
          '100|1000|3400',
          (n) =>
            ({
              100: 'At {} bytes, it’s $9 a month. Exactly what you need, and nothing else.',
              1000: 'At {} bytes, it’s $90 a month. The whole request, including things that mustn’t be in there.',
              3400: 'At {} bytes, it’s $306 a month. Every step of every function, and the line you need is somewhere in between.',
            })[n]!,
          (n) =>
            columns(`A month:${{ 100: 9, 1000: 90, 3400: 306 }[n]}|All of Curtain’s servers:400`, '$'),
        ),
      ),
    ],
    [
      page(
        'Loud and quiet',
        `Each line gets a level. *Error:* somebody should look at it. *Warning:* odd, but we managed. *Info:* an order was placed. *Debug:* everything, for the search party.

In everyday life, you leave debug switched off. You turn it on for ten minutes, for one customer, if you're looking for something. And be strict with "error". If someone types in the wrong password, that isn't an error of yours. If your log has 4,000 errors a day and nobody cares, the 4,001st won't be noticed, either. An error line is a promise that it matters.`,
        cheat(
          'A diary worth reading',
          'Each line: When, which order, which customer number, what, how long|Form: Names and values, not sentences|Never: Passwords, cards, whole requests|Error: Only if somebody has to look at it|Debug: Off, until you’re searching|Test: Does it answer Ana’s question?',
        ),
      ),
    ],
  ),
  1481: lesson(
    [
      page(
        'Where did the parcel get stuck?',
        `You're waiting for a parcel. The sender says, "we shipped it." The driver says, "I never had it." Without a tracking number, that's where it ends. With one, you type it in and see: it's been lying in Memphis since Tuesday.

A click on "Buy" also travels through many hands: the door, the shop, the database, the partner, the mail. Each of them has its own log, and each says, "it was quick here." So give each click a number at the door, and have everyone pass it on. Later, you can put all the pieces next to each other. That's a [[trace]].`,
        wire(
          'Door:0:0|Shop:1:0|Database:2:0|Partner:1:1',
          '0>1 Request 7f3a|1>2 Request 7f3a|1>3 Request 7f3a',
        ),
      ),
      page(
        'Read a staircase',
        `In a trace, each step is a bar: where it starts, and how long it takes. The shape often tells you what's wrong before you've read a single word.`,
        choose(
          'A staircase|One long bar|Gaps',
          [
            '{}: many short steps, one after the other. Usually a loop that asks for each seat separately.',
            '{}: one step takes nearly all the time. Look there, and only there.',
            '{}: nobody’s working, and time still passes. It’s waiting in line for something that has no bar of its own.',
          ],
          (i) =>
            cascade(
              [
                'Sign-in:0:40|Seat 1:40:60|Seat 2:100:60|Seat 3:160:60|Seat 4:220:60',
                'Sign-in:0:40|Seats:40:60|Partner:100:420!|Mail:520:40',
                'Sign-in:0:40|Seats:40:60|Partner:330:90',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Eight little steps',
        `Buying a ticket takes 1.5 seconds. "The database is slow," says Lou, and wants to buy a bigger one. In the trace, each question to the database takes 60 milliseconds. That's not slow.

But there are eight of them, one for each seat, one after the other. A bigger database would make each a little quicker. Asking for all eight at once makes seven of them disappear. Nobody had noticed, since every single line in the log looked fine. You can't see a staircase if you look at one step at a time.`,
        lengths('Eight times one seat:480|Once for eight seats:60', ' ms'),
      ),
      page(
        'What’s worth your time?',
        `You have one afternoon to make buying faster. The trace shows you all the steps and how long they take. Try both ideas.`,
        flip(
          'Halve the shortest=Sign-in takes 40 milliseconds. You work until the evening and get it down to 20. Ana still waits 1.45 seconds.',
          'Halve the longest=The eight questions about seats take 480. You turn them into one, before lunch. Ana waits 1.05 seconds.',
          columns('Before:1470|After:1450', ' ms'),
          columns('Before:1470|After:1050', ' ms'),
        ),
      ),
    ],
    [
      page(
        'One in a thousand is enough',
        `Google described its tracing system in 2010. It was called Dapper, and one detail surprised many people: it kept only a small part of all requests. With so many of them, that's plenty. If something's slow every hundredth time, you'll still find it among thousands of samples.

The rare ones are the problem. The one failure at 3 am probably isn't in the sample. So many systems today decide *afterward*: keep everything that failed or took long, and one in a thousand of the rest. You don't need photos of everyone who walked through the door. You need the one who tripped.`,
        cheat(
          'Follow one request',
          'At the door: Give each request a number|Everyone: Passes it on, and writes it into the log|A staircase: Ask once instead of eight times|One long bar: Look there|A gap: Somebody’s waiting in line|Keep: Failures, slow ones, and a small sample',
        ),
      ),
    ],
  ),
  1482: lesson(
    [
      page(
        'The $50,000 bill',
        `Dev adds a label to a counter. Until now, it counted errors. Now it counts errors *per customer*, just to be able to look it up. A tiny change, one word. At the end of the month, there's a bill for $50,000.

Curtain has a million customers. One counter turned into a million, and each of them is stored every few seconds, day and night. A number costs next to nothing. But a label doesn't add numbers, it *multiplies* them. The word for it is [[cardinality]]: how many different values a label can have.`,
        columns('Before:2|With “customer”:2000000', '', 'Numbers to keep'),
      ),
      page(
        'Labels multiply',
        `Take a counter for requests. Add one label after the other, and see how long the bill stays at "next to nothing".`,
        walk(
          'Went well or not=Two numbers. That’s all you need for the wall.|And which page=2 × 12. Now you can see that only “My orders” is broken.|And which server=2 × 12 × 8. Still cheap, and very useful.|And which country=2 × 12 × 8 × 60. More than eleven thousand, and most of them are always zero.',
          (i) => columns(`Numbers:${[2, 24, 192, 11520][i]}|Fine:1000`),
        ),
      ),
    ],
    [
      page(
        'Three tools, three questions',
        `There's a simple division of labor. *Counters* know how many, for everyone together, and they're cheap forever. "Two percent of all purchases fail." *Logs* know who and what, one line at a time. "Order 4711, customer 812, timeout." *Traces* know where the time went. "Nine seconds at the partner."

You nearly always use them in this order. The counter wakes you. The trace shows you where. The log tells you why. Trouble starts when you ask one of them the question that belongs to another: "which customer?" isn't a question for a counter.`,
        table(
          'Tool,Answers,Costs/Counter,how many?,next to nothing/Trace,where?,some/Log,who and why?,with each line',
        ),
      ),
      page(
        'Split it up',
        `You'd like to know whether a page, a server or a country is in trouble. Do you really need all combinations of the three?`,
        flip(
          'One counter for everything=12 pages × 2 × 8 servers × 60 countries. You could look up how many people from Iceland failed on page 7 of server 3. Nobody ever will.',
          'Two counters=Pages and servers in one, countries in the other. It answers the same three questions.',
          columns('One counter:11520|Fine:1000', ''),
          columns('Pages and servers:192|Countries:120|Fine:1000', ''),
        ),
      ),
    ],
    [
      page(
        'Which labels are allowed?',
        `A handy rule: a label may have as many values as you could write on *one sheet of paper*. Pages, servers, countries, yes or no. Those lists are short, and they hardly grow.

Never: customer, order, mail address, or the complete web address with everything after the question mark. Those lists grow every day, and with them, the bill. Attackers can even use it: if somebody calls a million invented addresses, your monitoring collapses before your shop does. So put "other" in for everything you don't know. Boring, and very effective.`,
        cheat(
          'Count without going broke',
          'Each label: Multiplies the numbers|Fine: Lists that fit on a sheet of paper|Never: Customer, order, whole addresses|Unknown values: Go into “other”|Several counters: Add up instead of multiplying|Who was it?: Ask the log, not the counter',
        ),
      ),
    ],
  ),
  1483: lesson(
    [
      page(
        'A quiet day',
        `Kim opens the chart for yesterday. A gentle wave, a third of a second all day long. "Nothing happened," says Kim. Meanwhile, there are 40 mails: "At 6:20 pm, nothing worked!"

They're both looking at the same day. The peak lasted 20 minutes. The chart has room for just four points, so each of them is the *average* of six hours. Twenty bad minutes among 340 good ones hardly make a dent. The computer didn't lie. It answered the question "how was it on average?", and nobody lives on average.`,
        columns('The chart said:0.6|People waited:6', ' s'),
      ),
      page(
        'Slowly step back',
        `It's the very same day, and the very same numbers. Each time, one point on the chart covers more minutes. Watch the highest point.`,
        dial(
          'Minutes in one point',
          '5|60|360',
          (n) =>
            ({
              5: 'With {} minutes in one point, the peak is as high as it really was: 6 seconds.',
              60: 'With {} minutes in one point, it’s 2.2 seconds. Somewhat slow, you’d think.',
              360: 'With {} minutes in one point, it’s 0.6 seconds. Nothing to see here.',
            })[n]!,
          (n) => columns(`Highest point:${{ 5: 6, 60: 2.2, 360: 0.6 }[n]}|What people felt:6`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Four numbers, four pictures',
        `In 1973, the statistician Francis Anscombe made up four small sets of numbers. Same average, same spread, same trend line. On paper, they're quadruplets. Then came the drawing: one is a cloud, one's a curve, one's a line with a single outlier, and one's a wall with a dot far away.

The point: draw it before you believe it. An average of 2 seconds can mean that everyone waits 2 seconds. Or that half wait half a second, and the others three and a half. The second one is two different problems, and there isn't a single customer who waits 2 seconds.`,
        table(
          'Ten visitors,Average/2 2 2 2 2 2 2 2 2 2,2 seconds/0.5 0.5 0.5 0.5 0.5 3.5 3.5 3.5 3.5 3.5,2 seconds/0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5 15.5,2 seconds',
        ),
      ),
      page(
        'The picture’s little tricks',
        `Even with the right numbers, a chart can mislead you, and usually nobody meant to. Tap a few classics that you'll surely meet.`,
        parts(
          'grid',
          'The axis starts at 90=99.1 percent looks like half of 99.9. Panic about nothing.|Two axes=You can stretch two curves until they fit together. It doesn’t mean that one causes the other.|Gaps drawn as lines=The server was gone for an hour. The chart connects the ends, as if nothing had been there.|The average of averages=A quiet server and a busy one count the same. They shouldn’t.',
        ),
      ),
    ],
    [
      page(
        'Averages can’t be repaired',
        `Can you calculate the peak from the averages later? No. Once you've mixed the paint, you won't get the blue back out. That's why you have to think about it when you *store* it.

Keep the longest wait for each minute along with the average. Better still, count how many visits fell into which drawer: under a tenth of a second, under a half, under one, under five. Those counts can be added up as often as you like, across servers, hours and months, and you can still say what the slowest hundredth had to go through.`,
        cheat(
          'A picture that lies',
          'Average: Hides short peaks|Zooming out: Makes them disappear entirely|Keep: The longest, or counts in drawers|Averages: Don’t average them again|Gaps: Draw them as gaps|Before you believe it: Look at the raw points once',
        ),
      ),
    ],
  ),
  1484: lesson(
    [
      page(
        'The boy and the phone',
        `You know the story. A boy shouts "Wolf!" for fun, and the village comes running. The third time, there really is a wolf, and nobody comes.

Dev's phone does the same. 26 times a week, it shouts: processor high, disk at 70 percent, server restarted. 23 times, it's nothing. In the first week, Dev gets up each time. In the fourth, Dev turns over. In the fifth, the phone is under the pillow, and the payments fail for six hours. Nobody was lazy. People just learn quickly what a ringing phone usually means.`,
        waffle('Was worth it:12|For nothing:88'),
      ),
      page(
        'The fourth week',
        `Each call for nothing makes the next one count a bit less. Turn up the number, and see how often Dev still gets up.`,
        dial(
          'Calls for nothing each week',
          '0|5|20',
          (n) =>
            ({
              0: 'With {} false alarms a week, Dev gets up every time. A call means something.',
              5: 'With {} false alarms a week, Dev checks the phone first, and sometimes falls asleep again.',
              20: 'With {} false alarms a week, nine out of ten calls go unheard. The real ones, too.',
            })[n]!,
          (n) => columns(`Dev gets up:${{ 0: 100, 5: 78, 20: 10 }[n]}`, '%'),
        ),
      ),
    ],
    [
      page(
        'More than a hundred at once',
        `In March 1979, something went wrong in the nuclear power plant at Three Mile Island. Within the first few minutes, more than a hundred alarms went off in the control room. Each one had been added by somebody with good intentions. Together, they were a wall of noise, and the one thing that mattered was lost in it: a valve that was stuck open.

The commission that investigated it noted that there was no way to suppress the unimportant ones. Every single alarm was correct. That doesn't help if you can't hear the right one. Attention is a budget, too, and it's smaller than you'd think.`,
        strip('pump|tank|valve|door|filter|steam|light', [2], ' | |this one| | | | '),
      ),
      page(
        'Three questions for each alarm',
        `Kim goes through the list of alarms and asks the same three questions about each one. Watch how the list gets shorter and shorter.`,
        walk(
          'All of them=26 calls a week.|Do customers notice?=“Processor at 80 percent” drops out. So does “disk at 70”. They go on the wall instead.|Can a person do something?=“A server has restarted” drops out. It’s already running again.|Does it have to be now?=“The certificate runs out in 60 days” becomes a note for the morning.|What’s left=Three. And each time, somebody gets up.',
          (i) => columns(`Calls a week:${[26, 11, 6, 3, 3][i]}`),
        ),
      ),
    ],
    [
      page(
        'What the phone should say',
        `"ALERT: threshold exceeded, id 88213." It's 3 am. What do you do with that? A good alarm reads like a note from a colleague who thought ahead.

*What* is wrong, in the words of a customer. *How bad* it is. *Since when.* And a link to a page with the first three things to try. That page is called a [[runbook]], and it's written by the person who was last woken by this alarm, the morning after, while it still hurts. Then have a look at the list every month: whatever hasn't been useful in the last quarter gets deleted. Not muted, deleted.`,
        cheat(
          'An alarm that’s believed',
          'Only if: Customers notice, and a person can help, and it can’t wait|Everything else: On the wall, or as a note|It says: What, how bad, since when, what to try first|Aim: Two or three calls a week, at most|After each one: Was it worth getting up?|Every month: Delete what wasn’t',
        ),
      ),
    ],
  ),
  1485: lesson(
    [
      page(
        'It works on my machine',
        `"I can't get onto the site!" writes a customer from Los Angeles. Kim tries it: works fine. "Must be on your end," Kim writes back. Ten minutes later, there are 200 mails from Los Angeles.

If you check your own shop from your own office, you're going through your own network, with your own name server, a few feet from the server. You're testing whether the door opens from the *inside*. To find out what customers see, you have to stand where customers are. That can be bought for a few dollars a month: small robots in many cities that go shopping every minute.`,
        atlas('Los Angeles>New York:fails!|London>New York:fine|São Paulo>New York:fine'),
      ),
      page(
        'Which cities say no?',
        `Robots in several cities go shopping every minute. You don't even need to know what's broken. The pattern of their answers narrows it down.`,
        choose(
          'One says no|All say no|They take turns',
          [
            '{}: a cable or a provider near that city. Your shop is fine. Tell people, and wait or go around it.',
            '{}: it’s you, or something you depend on. Get up.',
            '{}: one of your servers is broken, and whoever lands on it has bad luck.',
          ],
          (i) =>
            table(
              [
                'City,Answer/New York,fine/Denver,fails/Toronto,fine',
                'City,Answer/New York,fails/Denver,fails/Toronto,fails',
                'City,6:01,6:02,6:03/New York,fine,fails,fine/Denver,fails,fine,fine/Toronto,fine,fine,fails',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The board that couldn’t turn red',
        `On February 28, 2017, Amazon's storage service S3 had an outage in one of its largest regions. Thousands of websites were affected. On Amazon's own status page, everything was green, for nearly two hours.

It wasn't a cover-up. The tool with which they'd have changed the page needed S3. It's a bit like a fire alarm that runs on the same cable as the kitchen. So whatever tells people about an outage must not stand on the thing that's out: the status page with another company, the phone list on paper, the chat somewhere else.`,
        wire(
          'Status page:0:0|Its tool:1:0|Storage:2:0',
          '0>1 “Turn red!”|1>2x Needs S3 to do that',
          [2],
        ),
      ),
      page(
        'Us, them, or in between?',
        `Three quick checks sort nearly every case, and none of them takes longer than a minute. Go through them in this order.`,
        parts(
          'row',
          'From outside=Do robots in other cities get in? If only one can’t, it’s something in between.|From inside=Does it work without the internet, server to server? Then it’s the name, the certificate or the way in.|The partners=Does a test payment go through? If not, it isn’t you. It’s still your customers, though.',
        ),
      ),
    ],
    [
      page(
        'Say it before they ask',
        `Once you know it's *them*, there's a temptation to lean back. For Ana, it makes no difference whose fault it is. The ticket didn't come.

So write on your status page, early and in plain words: "Card payments aren't working right now. It's our payment partner. Your seats are held for you. We'll write again at 7:30." Four sentences. The third one is the most important, and the fourth is a promise you'll keep even if there's nothing new. People are surprisingly patient if they know somebody's looking after it. They get angry when it's quiet.`,
        cheat(
          'Is it me or them?',
          'Your desk: Only shows you your desk|Robots: In several cities, every minute|One city: Something in between|All cities: You, or a partner|Partners: A small test payment|Status page: Must not stand on what it reports about|Tell people: Early, in plain words, with the time of the next update',
        ),
      ),
    ],
  ),
  1486: lesson(
    [
      page(
        '“It feels slower”',
        `Four customers wrote this week that the shop feels slow. Kim looks: 0.9 seconds on average. It used to be 0.4. No errors, no alarm, everything's green. Is that worth an afternoon?

A doctor who hears "I'm more tired than I used to be" doesn't operate right away. The doctor asks: since when? Always, or only after eating? What's different? You'll do the same now. You have a number that got worse on *Tuesday*, and five ways to slice it. Don't look for the cause yet. First look for the *difference*.`,
        columns('Monday:0.4|Tuesday:0.8|Wednesday:0.9|Thursday:0.9', ' s', 'Average wait'),
      ),
      page(
        'Slice it',
        `An average is a crowd of people. Split the crowd into groups, and see whether all of them are equally unhappy, or just one.`,
        choose(
          'By browser|By page|By number of orders',
          [
            '{}: all the same, 0.9 seconds. So it isn’t the browser. That’s good to know, too.',
            '{}: only “My orders” got slower, from 0.5 to 2.4. Now you’re looking at one page instead of twelve.',
            '{}: whoever has more than 50 orders waits 9 seconds. Everyone else hardly notices.',
          ],
          (i) =>
            columns(
              [
                'Chrome:0.9|Safari:0.9|Firefox:0.9',
                'Start:0.3|Show:0.4|My orders:2.4',
                '1 to 5:0.4|6 to 50:0.8|Over 50:9.1',
              ][i],
              ' s',
            ),
        ),
      ),
    ],
    [
      page(
        'What changed on Tuesday?',
        `Nothing gets slower on its own from one day to the next. Something was different. So lay the curve and the list of changes on top of each other. On Tuesday, there were two: a new text in the mail, and "My orders" now shows the seats as well.

You know that it's "My orders", and that it hits people with many orders. Now the second one reads like a confession. For each order, the page asks for the seats. One question per order. If you have 3 orders, you won't notice. If you have 60, you wait nine seconds. It's the staircase again.`,
        table(
          'Day,Change/Monday,new color for the button/Tuesday,new text in the mail/Tuesday,“My orders” shows the seats/Wednesday,a fourth server',
        ),
      ),
      page(
        'Guess, or narrow down?',
        `Two people are looking for the same fault, and both are clever and experienced. One of them starts guessing. Watch how their afternoons go.`,
        race(
          'Lou, guessing:9|Kim, slicing:3',
          'tries',
          'Lou buys a bigger database, restarts two servers and takes back the button. Kim slices three times, reads the list of changes, and undoes one.',
        ),
      ),
    ],
    [
      page(
        'Who was hit?',
        `0.4 to 0.9 seconds on average sounds harmless. But it wasn't *everyone* a little slower. It was *a few* people, terribly slow. And those few are the ones with more than 50 orders: the most loyal customers Curtain has.

That's the lesson of this unit. The four numbers on the wall told you that something's different. The slices told you *where*. The trace showed the staircase, and the list of changes gave you the culprit. An afternoon, without a single guess. In the evening, Kim adds one line to the wall: the slowest wait of people with many orders.`,
        cheat(
          'Slow since …',
          'First: Since when? Exactly|Then: Slice by page, browser, country, server, customer|All the same: It isn’t that. Next slice|One stands out: Look there|Lay on top: The list of changes|Then: One trace from the slow group|Only now: Change something. One thing',
        ),
      ),
    ],
  ),
}
