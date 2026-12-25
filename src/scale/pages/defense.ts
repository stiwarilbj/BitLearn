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
  box,
  formula,
  letter,
} from '../../read/model.ts'

export default {
  1464: lesson(
    [
      page(
        'One cookie per guest',
        `At a buffet, there's a plate of cookies and a friendly sign: "Just one each, please." It isn't there for the ninety guests who'd only have taken one anyway. It's for the one with the bag.

Curtain has an interface for partners. Most of them ask twice a second. Last night, one partner had a mistake in a loop and asked 9,000 times a second. That wasn't an attack. It was a typo, and everyone else waited. A [[rate limit]] says how much each one may take, so that there's something left for the others.`,
        columns('Usual partner:2|One with a typo:9000', '', 'Requests per second'),
      ),
      page(
        'Start over every 30 seconds',
        `The simplest way is a tally sheet: 20 requests each, and a fresh sheet every 30 seconds. It has a gap, though. Step through it.`,
        walk(
          'A quiet start=The partner asks for nothing at all. The sheet is empty.|Second 29=Twenty requests at once. That’s allowed, the sheet is just full.|Second 30=The bell rings. A fresh sheet for everyone.|Second 30, too=Another twenty. That’s allowed as well. Forty within two seconds, and no rule was broken.',
          (i) => columns(`On this sheet:${[0, 20, 0, 20][i]}|In two seconds:${[0, 20, 20, 40][i]}`),
        ),
      ),
    ],
    [
      page(
        'A bucket with a drip',
        `Picture a small bucket under a dripping tap. Each drop is a token, and each request takes one out. If the bucket's full, the rest runs over. If it's empty, you wait for the next drop.

It says two things at once, and that's what makes it so handy. The tap decides how much you get *in the long run*. The bucket decides how much you may take *at once*. Somebody who's been quiet for a while can briefly ask for a bit more, just like a person who opens a page with ten pictures. This [[token bucket]] is what most services use.`,
        labels(
          'row',
          'The tap=two tokens a second, day and night|The bucket=holds ten. Nobody can save up more|A request=takes one, or gets a friendly “later”',
        ),
      ),
      page(
        'Count what?',
        `A limit needs a name at the top of the sheet. Whose is it? Each answer also hits somebody who doesn't deserve it.`,
        choose(
          'Each address|Each account|Each key',
          [
            '{}: easy, and it works without a sign-in. But a whole school shares one address, and a robot has ten thousand.',
            '{}: fair, once people have signed in. Doesn’t help at the sign-in page itself.',
            '{}: good for partners. They know their limit, and you can raise it for the one who pays.',
          ],
          (i) =>
            table(
              [
                'Sheet,Asked/198.51.100.7,1200 children/203.0.113.4,1 robot',
                'Sheet,Asked/ana,14/ben,9',
                'Sheet,Asked/Tickets & More,40000/Theater guide,900',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Say no nicely',
        `Whoever hits the limit should find out three things: that it was the limit, when they can come back, and what they're entitled to. The web has a number for it, *429, Too Many Requests*, and a line for the waiting time.

Without that line, programs do what impatient people do: they press the button again, right away. Then your limit makes more work than it saves. And start by only *writing down* whom you would have refused. In the first week, it's nearly always the largest customer.`,
        cheat(
          'Not so fast',
          'What for: So that one can’t take everything|Take: A bucket with a drip|Two numbers: Per second, and at once|Count: Accounts and keys. Addresses only if nothing else works|Say no: 429, and when to come back|First: Only write down whom it would hit',
        ),
      ),
    ],
  ),
  1465: lesson(
    [
      page(
        '3,900 visitors who aren’t anyone',
        `Tickets for a star go on sale at 10 am. By 10:01, everything's gone, and at 10:05 the first ones appear elsewhere, at five times the price. Of 4,700 visitors, 3,900 were robots.

How do you tell them apart? A simple robot gives itself away: it clicks within a tenth of a second and comes from a data center. A good one doesn't. It waits, moves the mouse a little unsteadily, and comes from a hacked camera in someone's living room. The better it gets, the more it looks like Ana. So the question itself may be the wrong one.`,
        waffle('Robots:83|People:17'),
      ),
      page(
        'Who else looks odd?',
        `Any sign that marks robots also marks some people. Tap a few of those who are stopped again and again, without having done anything.`,
        parts(
          'grid',
          'With a screen reader=Jumps from link to link, without a mouse. To many detectors, that’s a robot.|At a school=Sixty people behind one address, all at 10 am.|With a VPN=Comes from a data center, as robots do. It’s a nurse on the hospital’s network.|Never been here=New customers look exactly like throwaway accounts.|The search engine=It really is a robot. You’d like to keep it.',
        ),
      ),
    ],
    [
      page(
        'Make it expensive, not impossible',
        `A dealer who runs a thousand robots does math. If a robot costs ten cents and a ticket brings $80, no puzzle in the world will stop them. For a cent or two, there are people who solve puzzles all day.

So don't ask, "are you human?" Ask for something that's cheap *once* and expensive a *thousand times*. An account that's older than a week. A phone number. A card that's only good for four tickets. For Ana, that's nothing. The dealer suddenly needs a thousand phones.`,
        table(
          'Hurdle,For Ana,For 1000 robots/A puzzle,20 s and annoyed,$2/A phone number,has one,1000 numbers/An account since May,has one,since May/Name on the ticket,has one,can’t resell',
        ),
      ),
      page(
        'What if speed didn’t matter?',
        `Robots win because they're fast. So far, everyone has tried to slow them down. What if being fast simply gets you nothing?`,
        flip(
          'First come, first served=At 10:00:00.1, a robot is first. It always will be. People lose by the length of a finger.',
          'A draw=Everyone who’s there between 9 and 10 gets a lot. At 10, it’s drawn. Being first is worth nothing, so nobody builds anything for it.',
          columns('Fastest robot:0.1|Fastest person:1.4', ' s'),
          columns('Chance for a robot:12|Chance for a person:12', '%'),
        ),
      ),
    ],
    [
      page(
        'Change the rules of the game',
        `The best protection against robots often isn't a detector. It's a better rule. If tickets carry a name and can only be passed on through your own site, at the original price, there's nothing to be earned. The robots stay at home by themselves.

A detector starts a race that never ends. They get better, you get better, and in between, honest people fail at traffic lights. A rule that takes away the profit ends the race. So before you ask how to spot them, ask why they come.`,
        cheat(
          'Customers or robots?',
          'Detecting: Stops the simple ones, and a few honest people|Puzzles: Cost robots a cent, and people their patience|Better: Something that’s only expensive in large numbers|Draw lots: Speed is worth nothing|Best: Take away the profit|Always: A way in for those who were wrongly stopped',
        ),
      ),
    ],
  ),
  1466: lesson(
    [
      page(
        'Right 99 percent of the time',
        `You buy a detector for break-ins. It looks at each sign-in and says "thief" or "fine". The brochure says that it's right 99 percent of the time. You switch it on, and get 10,098 alarms on the first day. You look at a hundred of them. One is real.

Was the brochure lying? No. There are a million sign-ins a day, and just a hundred of them are thieves. The detector finds 99. But it's also wrong about one percent of the honest ones, and one percent of a million is ten thousand. It's not that the detector is bad. Thieves are *rare*.`,
        columns('Real:99|False:9999', '', 'Alarms on the first day'),
      ),
      page(
        'The rarer, the worse',
        `Keep the same detector, with the same 99 percent. Change only how many thieves there are, and see what the alarms are worth.`,
        dial(
          'Thieves among a million sign-ins',
          '100|10000|100000',
          (n) =>
            ({
              100: 'With {}, 1 out of 100 alarms is real. Nobody reads them any more.',
              10000: 'With {}, half of all alarms are real. The very same detector is useful now.',
              100000: 'With {}, 92 out of 100 are real. By now, you’d have noticed on your own.',
            })[n]!,
          (n) =>
            waffle(
              `Real:${{ 100: 1, 10000: 50, 100000: 92 }[n]}|False:${{ 100: 99, 10000: 50, 100000: 8 }[n]}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Look where they are',
        `You don't have to wait for more thieves. You can look for them in a smaller haystack. A thief nearly always comes from a device that this customer has never used. That's true of only 5 in 100 honest sign-ins.

So look only at those. The haystack is twenty times smaller, and nearly all the needles are still in it. Of a hundred alarms, 16 are now real, and not one. Doctors do the same: they don't test everyone for a rare disease, only those who have symptoms. It's called the [[base rate]], and most people forget about it.`,
        lengths('All sign-ins:1000000|On new devices:50000', ''),
      ),
      page(
        'Ask a second witness',
        `Now have each alarm checked by something that works *differently*. The first one looks at the device. The second looks at what the person does then.`,
        choose(
          'One witness|The same one, twice|Two different ones',
          [
            '{}: of 100 alarms, 16 are real.',
            '{}: still 16. It makes the same mistakes again, and just sounds more convincing.',
            '{}: 78 out of 100. The mistakes of one aren’t the mistakes of the other.',
          ],
          (i) => waffle(`Real:${[16, 16, 78][i]}|False:${[84, 84, 22][i]}`),
        ),
      ),
    ],
    [
      page(
        'Listen for silence',
        `Some alarms need no statistics. Put a customer into your database who doesn't exist: *Walter Nobody*. No program ever asks for this customer. If somebody does anyway, it's either a mistake or a thief. Both are worth getting up for.

This is called a [[canary token|canary]], after the birds that miners took underground. You can hide them anywhere: a file named "passwords.txt", a key that opens nothing, an account named "admin2". They're free, they're almost never wrong, and thieves can't resist them.`,
        cheat(
          'Something isn’t right',
          'Rare things: Even a good alarm is nearly always wrong|Smaller haystack: Only look where they’d be|Second witness: One that works differently|Rule of thumb: Half of all alarms should be real|Free: A customer who doesn’t exist|Compare: Always with what’s usual at this hour',
        ),
      ),
    ],
  ),
  1467: lesson(
    [
      page(
        'Don’t mop up yet',
        `You come home, the window's broken, and there are drawers all over the floor. What do you do? You'd like to tidy up. The police say, "Please don't touch anything." The footprint under the window is the only clue as to who it was, and how they got in.

A server is the same. The first reflex is to switch it off. Then it's quiet, and a lot is gone. In the memory, there was the thief's program, the addresses it was talking to, perhaps even the password. After switching off, all that is empty. You'll never know how they got in. So you don't know if they still can.`,
        table(
          'Where,After switching off/Memory: running programs,gone/Memory: open connections,gone/Memory: keys,gone/Disk,still there/Logs on the server,if nobody deleted them',
        ),
      ),
      page(
        'Pull the cable instead',
        `The thief must get out, and the traces must stay. There's a way to have both: let the server run, but alone.`,
        flip(
          'Switched off=The thief is out. So are the traces.',
          'Cut off=It keeps running, but can’t talk to anyone. The thief is out, and everything’s still there to look at.',
          table('Server 3,/Thief,out/Traces,gone/Shop,runs on 1 and 2'),
          table('Server 3,/Thief,out/Traces,all there/Shop,runs on 1 and 2'),
        ),
      ),
    ],
    [
      page(
        'The order',
        `Four steps, and none of them can be swapped. *Contain:* cut the line, so that it doesn't get worse. *Look:* copy the memory, the disk and the logs. *Throw out:* new passwords, and a new server from scratch. *Come back:* watch closely for a few days.

Why not change the passwords first? Because the thief is still listening. You type in the new one, and they read along. Why not repair the server? Because you'd have to find *everything* they changed. They only need you to miss one thing. A new one takes twenty minutes, and you know what's on it.`,
        story(
          'Contain=Cut the line. Nothing more gets out.|Look=Copy memory, disk and logs.|Throw out=New passwords, a new server.|Come back=And watch for a few days.',
        ),
      ),
      page(
        'What’s it worth to wait?',
        `Sometimes, somebody suggests leaving the thief in for a while, to learn more. That has a price. Move the hours.`,
        dial(
          'Hours of watching',
          '0|2|12',
          (n) =>
            ({
              0: 'After {} hours, nothing more is lost. You know the one server where you saw them.',
              2: 'After {} hours, you know they’re also on server 7. That has cost another 12,000 customers.',
              12: 'After {} hours, you know their whole route. And 72,000 more people get a letter from you.',
            })[n]!,
          (n) => columns(`Customers copied:${2000 + n * 6000}`),
        ),
      ),
    ],
    [
      page(
        'Write it down as you go',
        `At three in the morning, nobody remembers who did what an hour ago. So one person does nothing but write. "3:24, Kim pulls the cable on server 3. 3:31, Sam copies the memory." It seems like a waste, with so much going on.

It's worth gold later. For the police, for the insurance, for the letter to the customers. And above all, for you: half the odd traces you find the next day are your own. Without notes, you spend a whole day chasing Sam.`,
        cheat(
          'A thief on the server',
          'First: Cut the line, but don’t switch it off|Then: Copy memory, disk and logs|Only then: Change passwords and keys|The server: Build a new one, don’t repair the old one|One person: Writes down everything, with the time|Afterwards: How did they get in? Close that first',
        ),
      ),
    ],
  ),
  1468: lesson(
    [
      page(
        'The best-protected data',
        `Curtain asks for your date of birth when you sign up. Why? Kim looks into it. It was once meant for a birthday greeting. That never got built. The question stayed, and for six years, a million people have answered it.

You can put that behind walls, encrypt it, guard it. Or you can just not have it. Data that you never collected can't be stolen, can't be demanded, can't be sent to the wrong person, and needs no backup. It's the only protection that never has a gap. And the form gets shorter, too.`,
        mock(
          'page curtain.example/signup',
          'h Create an account\nfield Mail|ana@…\nfield Date of birth|why, actually?\nfield Gender|why?\nmain Sign up',
        ),
      ),
      page(
        'Three harmless facts',
        `"But we've taken the names out!" That sounds safe. See how many people are left if you know a few harmless things.`,
        walk(
          'All of the US=About 335 million people. It could be anyone.|The ZIP code=About 10,000 people live there, on average.|The gender=5,000.|The date of birth=Fewer than one, on average. Mostly, just one person fits.',
          (i) => columns(`People who fit:${[335000000, 10000, 5000, 1][i]}`),
        ),
      ),
    ],
    [
      page(
        'The governor’s medical file',
        `In the 1990s, the state of Massachusetts gave medical data to researchers. Without names, of course. A student, Latanya Sweeney, bought the public list of voters for $20 and laid the two side by side. Date of birth, gender, ZIP code. Just one person fit: the governor.

Sweeney later calculated that those three facts single out 87 percent of all Americans. Another researcher came up with 63 percent. Either way, "anonymous" is a big word. If you remove the names, you've removed the *easiest* way to find somebody. The others are still there.`,
        wire(
          'Medical data:0:0|Voter list:0:1|One person:1:0',
          '0>2 Birthday, ZIP, gender|1>2 Birthday, ZIP, gender, name',
          [2],
        ),
      ),
      page(
        'An end date for everything',
        `What you do need, you don't need forever. A ticket for last March's show has done its job. How long should it stay?`,
        dial(
          'Months you keep orders',
          '3|12|60',
          (n) =>
            `With {} months, there are ${(14000 * n).toLocaleString('en-US')} people on the list that somebody could steal. ${n === 3 ? 'Enough for refunds and complaints.' : n === 12 ? 'Enough for “buy again?” next season.' : 'Nobody has looked at most of them in years.'}`,
          (n) => columns(`People on the list:${14000 * n}`),
        ),
      ),
    ],
    [
      page(
        'Coarser is often enough',
        `You don't always have to choose between everything and nothing. To suggest theaters nearby, the first three digits of the ZIP code will do. That's hundreds of thousands of people, and nobody stands out. For "is this person over 18?", store *yes*, and not the birthday. For statistics, count, and throw away the individual lines.

Before each new field in a form, ask three questions. What do we do with it? What if it's stolen? When do we delete it? If nobody has an answer to the first one, you're done. That was the most effective security measure of the week, and it took five minutes.`,
        cheat(
          'What you don’t have',
          'Before each field: What for? What if it’s stolen? Until when?|Coarser: Three digits, not five. “Over 18”, not the birthday|Without names: Isn’t anonymous yet|An end date: For everything, automatically|Cards: Leave them with the payment partner|Backups: Have to forget, too',
        ),
      ),
    ],
  ),
  1469: lesson(
    [
      page(
        'Please try to break in',
        `In October 1995, Netscape did something strange. The company promised money to anyone who found mistakes in its new browser. Others shook their heads. Paying people to attack you?

But the gaps are there, whether you know about them or not. Somebody's going to find them. You can only choose whether that person writes to *you*. Today, thousands of companies have such a program, called a [[bug bounty]]. You set a price, say where people may look, and promise not to sue anybody who follows the rules. That last part matters more than the money.`,
        compare(
          'Without a program=Somebody finds a gap. Tell you? They might get a letter from a lawyer. So they keep quiet, or sell it',
          'With a program=Somebody finds a gap. They write to you, get $1,000, and you close it on Tuesday',
        ),
      ),
      page(
        'What’s a gap worth?',
        `For each gap, you pay a reward. For each one nobody tells you about, you pay later, and more. Where's the best price?`,
        dial(
          'Reward for each gap, in dollars',
          '0|1000|5000',
          (n) =>
            ({
              0: 'For ${}, you hear about none of the 24. In an average year, they cost $96,000.',
              1000: 'For ${}, you hear about 10. All in all, the year costs $68,000. That’s about as low as it gets.',
              5000: 'For ${}, you hear about 17. But the rewards cost more than the gaps, and the mailbox is full of nonsense.',
            })[n]!,
          (n) =>
            columns(
              `Rewards:${{ 0: 0, 1000: 10500, 5000: 86500 }[n]}|Damage:${{ 0: 96000, 1000: 57200, 5000: 28700 }[n]}`,
              '$',
            ),
        ),
      ),
    ],
    [
      page(
        'Rules of the house',
        `Such a program is an invitation, and guests need to know where the bathroom is. What may they look at? Which systems are off limits? No real customer data, no slowing things down, no tricks on your employees. If they find one file that isn't theirs, they stop there, and write.

And you keep your side of it. Reply within days. Say thank you. Pay for what you promised to pay for. Fix it, and then let them talk about it. If you don't answer for three months, they'll tell the whole world. By then, they'd be right to.`,
        letter(
          'To security@curtain.example',
          'Hello!\n\nWith two accounts of my own, I could open the order of one from the other.\nI stopped there. The steps are attached.\nHow long do you need?\nRobin',
        ),
      ),
      page(
        'Who looks at what?',
        `A bounty isn't the only way to have someone look. Each way finds things that the others miss, so tap through them.`,
        parts(
          'grid',
          'Tools=Run each night, cheap, never tired. They find known patterns, and never ask whose order it is.|Colleagues=Know what the system is for. They’re also used to it, and overlook what’s always been like that.|A hired team=Two weeks, thorough, with a report. After that, they’re gone.|The whole world=Hundreds of eyes, all year long. They look where it’s fun, not where it’s important.',
        ),
      ),
    ],
    [
      page(
        'Not as the first step',
        `If you open your doors to the world with a hundred easy gaps, you'll get a hundred letters in the first week, pay ten thousand dollars for things a free tool would have found, and give up.

So clean up first. Run the tools. Let a colleague look. Hire a team once. Then start small: ten people you've picked, one system, modest rewards. If the letters become rare, open it up. The nicest moment is when somebody who has never met you writes, "I tried for three weeks and didn't find anything." You'll want to print that one out.`,
        cheat(
          'Pay someone to break in',
          'First: Your own tools and colleagues|At least: An address for letters, and a promise not to sue|Then: A few people you’ve picked|Then: The whole world|Rules: What’s allowed, what isn’t, when to stop|Your part: Reply within days, pay, say thank you',
        ),
      ),
    ],
  ),
  1470: lesson(
    [
      page(
        'Saturday, 2:10 am',
        `Somebody has the password of a former employee, and nobody had closed the account. Since 2 am, customer data has been going out, 12,000 people an hour. Curtain has 240,000 customers.

It's a holiday weekend. The person with the most experience is on a mountain. The others are asleep. What happens now was decided weeks ago, on some boring Tuesday, when there was time to think. On the worst day, you won't rise to the occasion. You'll do what you've prepared.`,
        columns('In one hour:12000|By 1 pm:132000|All customers:240000', '', 'Customers copied'),
      ),
      page(
        'Who notices, and when?',
        `According to the company Mandiant, thieves went unnoticed for a median of 11 days in 2024. Compare three ways of finding out.`,
        choose(
          'An alarm|A colleague at lunchtime|A stranger',
          [
            '{}: “40 times as many customers read as usual at this hour.” After one hour, a phone rings.',
            '{}: Sam looks at the statistics over lunch, out of habit, and stops short. After eleven hours. Lucky.',
            '{}: a journalist writes on Thursday, “Would you like to comment?” All data has been gone since Saturday night.',
          ],
          (i) => columns(`Customers copied:${[24000, 180000, 240000][i]}`),
        ),
      ),
    ],
    [
      page(
        'Who has to be told?',
        `If your customers live in the European Union, you have 72 hours to inform the authorities. The clock starts when *you* know about it. In the US, each state has its own rules, from "without delay" to 60 days. You won't look that up at 3 am.

And then there are the customers. Whom do you write to? If your logs were on a safe server, you know the 24,000 names. If the thief could delete them, you only know that you know nothing. Then you write to all 240,000, and it says, "We can't rule it out." It's the most expensive sentence in this unit.`,
        table(
          'Whom,Until when/The team,now/The boss,within the hour/Authorities in the EU,72 hours/Customers,as soon as you know who/Everyone else,before a journalist does',
        ),
      ),
      page(
        'A letter that helps',
        `Two companies write to their customers after the same break-in. Read both, and ask yourself what you’d do next as a customer.`,
        flip(
          'For the lawyers=“We take your security very seriously. We recently became aware of an incident in which certain information may have been affected.” What should Ana do now? Nobody knows.',
          'For Ana=“On Saturday, someone copied your name, your address and your orders. Not your password, not your card. Please be careful with mails that mention your order. We’re sorry. This is what we’re changing.”',
          mock('card', 'h Important information\nlines 4\nquiet We take security very seriously.'),
          mock(
            'card',
            'h What happened to your data\nrow Copied|name, address, orders\nrow Not copied|password, card\nmain What you can do',
          ),
        ),
      ),
    ],
    [
      page(
        'The boring Tuesday',
        `Five things made the difference, and all of them were done weeks before. An alarm for "far more than usual". Two people who may decide on a weekend, with phone numbers on *paper*. The logs in a safe place. A cable that has been pulled before, as a drill. And a letter that only needs a date.

Together, that was 23 hours of work. It didn't prevent the break-in. Closing the account of someone who leaves would have done that, in two minutes. Put that on the list as well. Security isn't one big wall. It's a lot of boring Tuesdays.`,
        cheat(
          'Ready for the weekend',
          'An alarm: For “far more than usual”|Two names: Who may decide? Numbers on paper|Logs: Where a thief can’t delete them|Practice: Pull the cable, twice a year|A letter: What was taken, what wasn’t, what to do|When someone leaves: Close the account the same day',
        ),
      ),
    ],
  ),
}
