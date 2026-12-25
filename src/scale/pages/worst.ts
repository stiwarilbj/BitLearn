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
  wire,
  labels,
  table,
  strip,
  lengths,
  waffle,
  cascade,
  loop,
  steps,
  talk,
  mock,
  slices,
  venn,
} from '../../read/model.ts'

export default {
  1503: lesson(
    [
      page(
        'A fire in Strasbourg',
        `Shortly after midnight on March 10, 2021, a data center in Strasbourg, France, caught fire. Five floors full of servers. In the morning, nothing was left of the building, and the one next to it was damaged as well. Nobody was hurt. But thousands of companies woke up without a website.

Most of them had a backup. For some, it was in the *same building*. Two copies in one house are one copy as soon as the house burns. That's true for the USB stick next to your laptop, too. So the first question isn't "how many copies?", but "what would have to happen for all of them to be gone at once?"`,
        venn('Your data', 'one fire', 'The backup', 'b'),
      ),
      page(
        'How much is too much?',
        `On a Friday evening, Curtain needs 12 servers. One building may burn down at any time, and the rest has to carry everything. How many do you need in all?`,
        dial(
          'Buildings',
          '2|3|4',
          (n) =>
            ({
              2: 'With {} buildings, each one must be able to do everything: 12 and 12. You pay for twice as much.',
              3: 'With {} buildings, two have to be enough: 6 in each. That’s 18, only half as much on top.',
              4: 'With {} buildings, three have to be enough: 4 in each. That’s 16. It gets cheaper, but there’s more to look after.',
            })[n]!,
          (n) => columns(`Needed:12|Bought:${{ 2: 24, 3: 18, 4: 16 }[n]}`, ' servers'),
        ),
      ),
    ],
    [
      page(
        'Why three is the magic number',
        `Servers are the easy part. The database is the hard one. If there's a copy in a second building and the line between the two is cut, both think: "the other one's gone, I'm in charge now." Then both accept orders, and the two books no longer match.

That happened to GitHub in October 2018. Between two sites, the connection was gone for 43 seconds. Afterward, each side had something the other didn't, and it took 24 hours and 11 minutes to put it back together. With *three* buildings, there's a vote. Whoever can still reach a second one carries on. Whoever is alone stays quiet. That's why nearly every cloud offers its data centers in groups of three.`,
        wire(
          'Building A:0:0|Building B:2:0|Building C:1:1',
          '0<>1x the line is cut|0<>2 You still there? Yes!|1<>2x no answer',
          [0, 2],
        ),
      ),
      page(
        'How far apart?',
        `If the buildings are next to each other, they burn together. If they're too far apart, each order takes ages, since a second building has to confirm it. Try three distances.`,
        choose(
          'Next door|Same region|Another continent',
          [
            '{}: a confirmation takes 0.1 milliseconds. But one fire is enough for both, or one flood, or one excavator.',
            '{}: 20 miles apart, with their own power and their own lines. About one millisecond. That’s how clouds build their “zones”.',
            '{}: not even an earthquake reaches both. But each confirmation takes 90 milliseconds, and you notice that.',
          ],
          (i) => columns(`One confirmation:${[0.1, 1, 90][i]}|The blink of an eye:100`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'What else do they share?',
        `Three buildings, any two are enough, and the database votes. Done? Look at what's still there only once: the account with the cloud. The certificate that expires on Sunday. The one program that rolls out new versions to all three at the same time. A typo doesn't stop at the fire wall.

And do the sums honestly. If each building runs at 80 percent in everyday life, two can't carry the load of three. With three buildings, no single one may be more than two thirds full. That looks like waste on every single chart, until the one evening when it isn't.`,
        cheat(
          'One building burns',
          'The question: What would take out all copies at once?|Servers: Any building may be missing on a Friday|Three: Two thirds full at most, 18 instead of 24|Database: Three copies, and two must agree|Distance: Far enough for a fire, close enough for 1 ms|Still shared: Accounts, certificates, releases',
        ),
      ),
    ],
  ),
  1504: lesson(
    [
      page(
        'When did you last press “Save”?',
        `You've been writing for two hours, and the computer crashes. The first question isn't "how do I turn it on again?" It's "when did I last save?" There are two different kinds of damage in it. What's *gone*, that's the time between saving and the crash. And how long you *can't work*, that's the time after it.

For a company, it's the same, just with more at stake. How much data may be missing? That's the [[RPO|rpo]]. How long may it take until it's running again? That's the [[RTO|rto]]. Two numbers, and everything else follows from them: what you build, what you pay, and what you can promise.`,
        strip('2 am: copy|(gone)|6 pm: fire|(closed)|2 am: open', [1, 3], ' |16 hours| |8 hours| '),
      ),
      page(
        'What does a smaller gap cost?',
        `Four safety nets, from cheap to expensive. Each one has two numbers and a price. Which one would you buy for the orders?`,
        choose(
          'Every night|Every hour|Every change|A second shop',
          [
            '{}: up to a day is missing, and it takes eight hours to get going again. $20 a month.',
            '{}: up to an hour is missing, four hours until you’re back. $90.',
            '{}: goes to another city within seconds. A small copy is waiting there, and takes half an hour to grow. $400.',
            '{}: runs all the time and takes over within a minute. Nothing’s missing. $1,900.',
          ],
          (i) =>
            columns(`Missing at most:${[1440, 60, 0, 0][i]}|Closed:${[480, 240, 30, 1][i]}`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Not everything is worth the same',
        `Cleo says, "Nothing may ever be lost!" Then Kim puts the price on the table: $1,900 for each kind of data. Now they go through it together, and it gets interesting.

*Orders*: if one's missing, somebody's standing at the door on Friday, and has paid. A few seconds at most. *Pictures of the theaters*: the theaters have them. Once a night is plenty. *Statistics*: can be recalculated. *The seating plans*: change twice a year, but without them, nothing works. So a rarely changed copy, kept in three places. In the end, it's $460 instead of $7,600, and nobody has given up anything important.`,
        table(
          'What,May be missing,May take/Orders,seconds,30 minutes/Pictures,a day,a day/Statistics,everything,a week/Seating plans,nothing new,10 minutes',
        ),
      ),
      page(
        'A copy isn’t a backup',
        `"We have a copy that's always up to date. So we don't need a backup any more." Compare what happens on two different bad days.`,
        flip(
          'The server burns down=The copy takes over. Nothing’s missing, and nobody notices. It was exactly the right thing.',
          'Somebody deletes the orders=The copy does what it’s told, and deletes them as well. It took 0.2 seconds. Only last night’s backup still has them.',
          columns('Orders in the original:0|In the copy:3000000'),
          columns('In the copy:0|In last night’s backup:2998400'),
        ),
      ),
    ],
    [
      page(
        'Decide it on a calm day',
        `At 6:20 pm on a Friday, with smoke in the hallway, "how much may we lose?" is an awful question. Everyone says "nothing". On a calm Tuesday, with prices next to it, it's a normal conversation, and it takes an hour.

Write down the two numbers for everything you keep, and have them *signed* by someone who's responsible for money. It isn't about blame. It's so that nobody's surprised later. And then measure: the oldest copy right now, how old is it? If you've promised an hour, and it's from yesterday, something should ring. This number belongs on the wall, next to the four golden signals.`,
        cheat(
          'How much may you lose?',
          'RPO: How much may be missing? Decides how often you copy|RTO: How long may it take? Decides what’s standing by|Not equal: Orders need seconds, pictures a day|A copy: Helps against fire, not against “delete”|A backup: Helps against both, but it’s older|When to decide: On a calm day, with prices',
        ),
      ),
    ],
  ),
  1505: lesson(
    [
      page(
        'Eleven at night, two windows',
        `On January 31, 2017, someone at GitLab was working late, trying to repair a database. Two windows were open, both looked the same. The command to delete a folder went into the *wrong one*. It took a second or two to notice. By then, 4.5 of 300 gigabytes were left.

"No problem, we have backups." One after the other, they were opened. The daily export had been failing for a long time, because of a wrong version. The warnings were sent by mail, and the mail server had rejected them. The storage for the copies was empty. What saved them was pure luck: six hours earlier, somebody had made a copy for a test. Six hours of work by thousands of people was gone.`,
        waffle('Left after two seconds:2|Deleted:98'),
      ),
      page(
        'Where can it get stuck?',
        `Between "we have a backup" and "the shop is open again", there are five doors. Step through them. Behind each one, somebody has already gotten stuck.`,
        walk(
          'Open=Is there anything in it? A job that fails quietly leaves behind a file with 0 bytes.|Unlock=The key is on the server that burned down. That’s like locking the spare key in the car.|Copy back=900 gigabytes over a slow line. Has anyone ever worked out how long that takes?|Load=The new version of the database can’t read the old file.|Check=It’s running! But was the table with the seats part of it?',
          (i) => strip('open|unlock|copy back|load|check', [i]),
        ),
      ),
    ],
    [
      page(
        'Nobody needs backups',
        `There's an old saying among people who look after servers: nobody wants a backup. What everyone wants is a *restore*. The backup is only the first half, and the boring one. It's like a parachute. You don't want to own one, you want it to open.

So don't check whether the copy was made. Check whether you get it back. Each night, a machine can take the latest copy, load it into an empty database, count the rows, compare it with yesterday's count, and throw everything away again. It costs a few cents. From then on, the green light means something.`,
        loop('Copy|Load it elsewhere|Count the rows|Throw it away'),
      ),
      page(
        'How long does it take, really?',
        `Copying back 900 gigabytes depends on the line. Work out how long the shop stays closed, before anyone promises "one hour".`,
        choose(
          'Slow line|Fast line|Same building|A copy that’s ready',
          [
            '{}: 100 megabits per second. 20 hours. The weekend’s over.',
            '{}: 1,000 megabits. Two hours, if nothing else is on the line.',
            '{}: half an hour. But if the building’s gone, so is the copy. So have both.',
            '{}: nothing has to be copied. You only switch over. That’s why it costs more.',
          ],
          (i) => columns(`Closed for:${[1200, 120, 30, 1][i]}|Promised:60`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Three, two, one, zero',
        `Photographers have a rule that has saved many wedding albums. *Three* copies of everything. On *two* different kinds of storage. *One* of them somewhere else. These days, people add a zero: *zero* errors when you last tried to restore it.

And one more thing, because of the burglars from the security part. Whoever breaks in and wants a ransom deletes the backups *first*. So one copy has to be stored in such a way that nobody can delete it for 30 days, not even you, not even with the highest password. If you've got that, a letter from an extortionist is bad news, but it's not the end.`,
        cheat(
          'A backup is only half of it',
          '3: Three copies|2: On two kinds of storage|1: One of them somewhere else|0: No errors at the last rehearsal|Locked: One copy that nobody can delete for 30 days|Practice: By machine each night, by hand twice a year',
        ),
      ),
    ],
  ),
  1506: lesson(
    [
      page(
        'The monkey in the data center',
        `Around 2010, Netflix moved to rented servers. Those can disappear at any time. The engineers knew that. But knowing it wasn't enough, since it happened rarely, and always at a bad moment. So they wrote a little program and let it loose in their own systems: it picks a server at random and turns it off. On purpose, in the middle of a business day.

They called it *Chaos Monkey*. It sounds crazy, and it's quite sensible. If something is going to fail anyway, then please at two in the afternoon, when everybody's awake. After a few weeks, nobody was building anything any more that couldn't survive the loss of a server.`,
        columns('Fails at 3 am:62|Fails at 2 pm:6', ' min', 'Until it’s running again'),
      ),
      page(
        'An experiment, not vandalism',
        `Just pulling a plug and seeing what happens isn't an experiment yet. For that, you need four things. Tap through them one by one.`,
        parts(
          'row',
          'A sentence=“If a web server fails, nobody notices.” Write it down before you start.|A small circle=One server. One percent of people. Never everything at once.|A stop button=If the failures climb above one percent, it all goes back on its own.|A look=Was the sentence true? If it wasn’t, you’ve found something. Congratulations.',
        ),
      ),
    ],
    [
      page(
        'Why not in the test system?',
        `Start there, of course. But the test system is a dollhouse. It has two servers instead of forty, and nobody's walking around in it. The cache is always empty, the payment partner is a dummy, and the alarm is switched off because it was annoying.

Whether the *real* one holds, only the real one can tell you. Many teams shudder at the thought. But look at it the other way around: the plug will be pulled in the real system in any case. By a power cut, by a cleaner, by a falling tree. You only get to choose whether you're there when it happens.`,
        compare(
          'In the test system=Harmless, and a good start. But a dollhouse doesn’t burn like a house',
          'In the real one=With one percent, by day, with a stop button. Only here do you learn whether it holds',
        ),
      ),
      page(
        'What Curtain found',
        `Four afternoons, four plugs. Each time, Kim wrote down beforehand what should happen. Step through them and see what really did.`,
        walk(
          'A web server=“Nobody notices.” But for 60 seconds, people were still being sent there.|The cache=“It gets a bit slower.” The database got 20 times the load and fell over.|The mail partner=“Mails arrive later.” Buying took 30 seconds, because it was waiting for the mail.|The database=“The copy takes over.” It did, once somebody had found the password.',
          (i) =>
            table(
              [
                'Expected,Found/nobody notices,60 seconds of errors',
                'Expected,Found/a bit slower,the database falls over',
                'Expected,Found/mails arrive later,buying hangs',
                'Expected,Found/the copy takes over,11 minutes of searching',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Fire drill',
        `You don't need a clever program for it. An afternoon is enough. Someone who knows the system well thinks up a disaster and writes it on a card: "The payment partner sends nonsense." The others sit around a table and say what they'd do. Which graph do you open? Whom do you call? Who has the key?

After ten minutes at the latest, someone says "oh." *That's* what the hour was for. Nothing was turned off, and still, you've found two holes. Do it once a quarter, with cake. And let the newest person sit at the keyboard. If they manage it with the runbook, it's a good runbook.`,
        cheat(
          'Break it on purpose',
          'First: Say what should happen|Small: One server, one percent|When: By day, with everyone awake|Stop: On its own, as soon as it hurts|No system for it: Play it through at a table|Then: Fix it, and pull the same plug again',
        ),
      ),
    ],
  ),
  1507: lesson(
    [
      page(
        'What firefighters learned in 1970',
        `In the fall of 1970, Southern California was burning. Within two weeks, there were hundreds of fires, and 16 people died. Hundreds of fire departments came to help. And afterward, they said that the worst thing wasn't a lack of trucks. It was that nobody knew *who was in charge*. Each department had its own radio, its own words, its own plan. Some commanders had dozens of people reporting to them at once.

So they came up with a system: one person in command, clear roles, the same words for everyone, and nobody has to look after more than a handful of people. It's still used today, for fires, floods, and concerts. And for servers.`,
        wire(
          'Lead:1:0|Hands:0:1|Voice:1:1|Notes:2:1',
          '0>1 Try this next|0>2 Tell them this|0>3 Write that down',
          [0],
        ),
      ),
      page(
        'How many conversations?',
        `If everybody talks to everybody, the number of conversations grows much faster than the number of people. Try it with a few more.`,
        dial(
          'People in the call',
          '3|6|9|12',
          (n) =>
            ({
              3: 'With {} people, there are 3 lines between them. That works without any rules.',
              6: 'With {} people, it’s already 15. Somebody always hears something only half.',
              9: 'With {} people, it’s 36. Two of them are restarting the same server.',
              12: 'With {} people, it’s 66 lines. With someone in charge, it would be 11.',
            })[n]!,
          (n) =>
            columns(`Everyone with everyone:${(n * (n - 1)) / 2}|Everyone with one person:${n - 1}`),
        ),
      ),
    ],
    [
      page(
        'The one who does nothing',
        `The first one to notice the outage says a sentence out loud: "I'm leading this until somebody takes over." That's all it takes. And then comes the hard part: from now on, this person *doesn't touch the keyboard*. They ask, decide and hand out tasks: "Lou, check the releases. Dev, turn off suggestions. In five minutes, we'll compare notes."

It feels like laziness. But whoever's deep inside a log file can't see the whole picture any more. It doesn't have to be the most experienced person, either. It'd even be a pity, since you need those hands. And a lead gets tired. After two hours, hand over, out loud, by name.`,
        talk(
          'Kim: I’m leading this. Lou, you’ve got the database.|Lou: I’ve got the database.|Kim: Dev, please write to the customers.|Dev: I’m writing to the customers.',
        ),
      ),
      page(
        'What do people want to know?',
        `Dev writes the text for the status page. Customers aren't interested in your database, they want to go to the theater. Compare the two messages.`,
        flip(
          '“We’re investigating”=“We are investigating an issue with elevated error rates in one of our systems.” Nobody knows whether that’s about them, or what to do now.',
          'What, since when, what now=“Buying tickets hasn’t worked since 7:05 pm. Your seats are safe. The next message comes at 7:45 pm.” Now Ana can go and make dinner.',
          mock('card', 'quiet 7:20 pm\np We are investigating elevated error rates.'),
          mock(
            'card',
            'quiet 7:20 pm\nh Buying tickets isn’t working\np Since 7:05 pm. Your seats are safe.\nquiet Next message at 7:45 pm',
          ),
        ),
      ),
    ],
    [
      page(
        'Repair first, understand later',
        `An ambulance doesn't cure anyone. It makes sure that you arrive at the hospital alive. In an outage, it's the same: *stop the damage first*. Take back the release. Turn off the function. Close half of the doors. Why it happened can wait until tomorrow.

And write everything down, with the time: "7:12, restarted server 3, no effect." In the middle of it, that seems silly. An hour later, someone asks, "Have we already restarted server 3?" The next day, those lines are the only thing that everyone still remembers in the same way. What helps most is that you've practiced it on a small outage. For the big one, it's too late to learn.`,
        cheat(
          'Who does what?',
          'Lead: Decides, and touches nothing|Hands: Two or three who repair|Voice: Writes to customers, every 30 minutes|Notes: What, when, with what effect|First: Stop the damage. Reasons can wait|Handing over: Out loud, by name, after two hours',
        ),
      ),
    ],
  ),
  1508: lesson(
    [
      page(
        '“Who was it?”',
        `The outage is over. On Monday, the boss asks, "Who was it?" Lou was. Lou gets a warning. The case is closed, and everyone has learned something. Namely: *next time, I won't say anything*.

Three weeks later, Dev nearly deletes the same database. Dev notices in the last second, breathes out, and tells nobody. The hole is still there, and now it's a secret. Whoever punishes mistakes doesn't get fewer mistakes. They get fewer *reports*. Aviation understood that decades ago: in the US, pilots can report near misses to an independent agency, without having to fear a penalty for it. That's one of the reasons why flying has become so safe.`,
        loop('A mistake|“Who was it?”|Silence|The hole stays'),
      ),
      page(
        'Ask differently',
        `Lou isn't stupid, and didn't want to break anything. So it must have *made sense* at that moment. Tap a question and see where it leads.`,
        choose(
          'Who was it?|Why weren’t you careful?|What did you see?|What made it so easy?',
          [
            '{}: Lou. The conversation’s over. You know as much as before.',
            '{}: “Sorry. It was late.” True, and it doesn’t help the next person.',
            '{}: “Two black windows. Both said ‘curtain’.” Now it’s getting interesting.',
            '{}: one line was enough to delete everything. No question, no second person. There’s the hole.',
          ],
          (i) => columns(`Holes found:${[0, 0, 1, 3][i]}|Holes there are:5`),
        ),
      ),
    ],
    [
      page(
        'There’s never just one cause',
        `"Lou typed it into the wrong window." That's true, but it's only the last domino. What else had to be true for it to turn into a disaster? Both windows looked the same. One person was allowed to delete everything. It was 11 pm, after a 14-hour day. The backup had been failing since March. And the warning about that landed in a mailbox that nobody read.

Take away *any one* of these five, and it would have been an ordinary Tuesday. That's the good news: you have five places to start. And "Lou must be more careful" is the only one that doesn't work, since you can't build "careful".`,
        slices('Same windows|One person may do it|14-hour day|No backup|Silent warning', 5),
      ),
      page(
        'Which measure really helps?',
        `After each outage, there's a list with good intentions. Some of them will still work in a year. Tap the five steps, from weak to strong.`,
        parts(
          'stack',
          'Be careful=Works for a week. Then comes the next long day.|A rule=“Always check first!” On page 41. At 11 pm, nobody reads it.|A warning sign=The real window has a red bar at the top. That helps even when you’re tired.|A hurdle=Type in the name to delete it. Your fingers can’t do that in their sleep.|Impossible=Deleting only hides it for a week. Now the mistake is boring.',
        ),
      ),
    ],
    [
      page(
        'Two pages that are worth it',
        `In 2012, an engineer at Etsy described how they do it there, and many have copied it. After each outage, there's a meeting without blame, and a text that everyone in the company can read. What happened, minute by minute? What did people see, and what did they think it was? What went *well*? What do we change, who does it, and by when?

Use "someone" instead of names. And don't make a list of 20 measures. Three that actually get done are worth more. Then read old ones aloud from time to time, over lunch. It's the cheapest training there is: outages that others have already suffered through for you.`,
        cheat(
          'Nobody’s fault',
          'Not: Who was it?|But: What did you see? Why did it make sense?|Causes: There are always several. Take away one|Measures: Make it hard or impossible, not forbidden|Few: Three with a name and a date|Share it: So that others don’t have to repeat it',
        ),
      ),
    ],
  ),
  1509: lesson(
    [
      page(
        'Saturday, 10 am',
        `The biggest star in the country is giving a single concert. 50,000 seats, and Curtain sells them. Remember the first lesson? Back then, a hundred people were too many.

You've come a long way since then. Three things are coming at you this Saturday. A *wave*: 400,000 fans, all at the same second. An *army*: robots that want to buy the best seats and sell them on for five times the price. And, because life's like that, a *fire*: at 10:35, building A fails. Each of them belongs to one section of this course. But they don't come one after the other. They come within the same hour.`,
        tiles(
          'The wave=Scalability. 400,000 people in one second|The army=Security. Robots that look like fans|The fire=Reliability. One building is gone',
        ),
      ),
      page(
        'Does one help against the other?',
        `The three sections aren't three drawers. A good measure often helps twice, and sometimes one gets in the way of another. Tap a few.`,
        parts(
          'grid',
          'Waiting room=Holds back the wave, and slows down robots. If a building fails, you simply let in fewer people.|Four tickets per account=Stops the army. But the check needs the database, right in the middle of the wave.|Three buildings=Survive the fire. On the other two days, they’re a reserve for the wave.|Picture puzzle=Annoys fans, and robots solve it. It costs you more than it does them.',
        ),
      ),
    ],
    [
      page(
        'The order of the doors',
        `Draw Ana's way, from the click to the ticket. At the very front, the start page comes from a cache around the corner. No server of yours even notices. Then the waiting room: a number, and an honest estimate. It lets in 1,000 a minute, because by now, that's what the *payment partner* can do. That was the bottleneck all along, not your servers.

Behind it, the check: does the account exist since yesterday, does it have fewer than four tickets? Then the seat, held for eight minutes. Then the payment, with a number, so that nothing's charged twice. Every door does one thing. And if you look closely, there's hardly anything here that you haven't built yourself by now.`,
        steps(
          'Start page, from a cache|Waiting room, 1,000 a minute|Check the account|Hold the seat|Pay, with a number',
        ),
      ),
      page(
        'What happens at 10:35?',
        `Kim leads, Lou and Dev repair, Sam writes to the fans. Step through the minutes after the fire breaks out.`,
        walk(
          '10:35=Building A goes quiet. Within 20 seconds, the other two agree: it’s gone. The database carries on in B.|10:36=The waiting room drops to 600 a minute. Nobody inside notices it.|10:38=Sam writes, “It’s taking a bit longer. Your place in line is safe.”|10:44=Payments that were on their way are sent again. Each has its number, so nobody pays twice.|10:58=Sold out. The fire department says that the building is empty, and nobody’s hurt.',
          (i) => columns(`Let in each minute:${[0, 600, 600, 600, 600][i]}|Before the fire:1000`),
        ),
      ),
    ],
    [
      page(
        'What stays with you',
        `Much of what you've used here will have a different name in ten years. The ideas behind it won't. Find the bottleneck, and don't polish anything else. Say no early and kindly. Assume that someone's already inside. Trust, but check, at every door. Decide on a calm day how much may break. Make small steps, and always know the way back.

And it was never really about servers. On Saturday evening, there are 50,000 people in a stadium, the light goes out, and somebody starts to sing. In the second row, there's Ana, who has never heard of any of this. That's how you can tell that it worked.`,
        cheat(
          'Everything on one page',
          'Scalability: Find the bottleneck. Do less, then share|Security: Assume they’re inside. Check at every door|Reliability: Decide what may break, and practice it|In all three: Small, separate, and with a way back|In an interview: First the numbers, then the picture|In real life: On a calm day, with cake',
        ),
      ),
    ],
  ),
}
