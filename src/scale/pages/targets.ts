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
  formula,
  letter,
} from '../../read/model.ts'

export default {
  1471: lesson(
    [
      page(
        'Everything’s green',
        `It's 6 pm, and Curtain's phone won't stop ringing. Nobody can pay. Kim looks at the big screen in the office: all servers are green. "It's up," says Kim. "It isn't," says Ana, who's been trying to buy a ticket for ten minutes.

They're both right. Kim's robot asks each server every minute, "are you there?", and each one says yes. That's a bit like a shop where the lights are on, the door's open, and the register is broken. From the street, everything looks fine. Before you can say how often you're up, you have to decide *what that means*.`,
        mock(
          'card',
          'h Curtain, 6:12 pm\nok Server 1 is there\nok Server 2 is there\nok Server 3 is there\nalert 38 calls waiting: “I can’t pay!”',
        ),
      ),
      page(
        'Four ways to ask',
        `Kim's robot can ask in four ways. Each of them is stricter than the last, and closer to what Ana wants.`,
        parts(
          'row',
          'Are you there?=The server answers. It also answers when the database is gone.|Is there a page?=Something comes back. It could be a friendly “Sorry!”.|Within a second?=Now it also counts if people have to wait, because most of them don’t.|Can I buy?=The robot buys a test ticket, from start to finish. That’s what Ana came for.',
        ),
      ),
    ],
    [
      page(
        'Good ones out of all of them',
        `You can write nearly everything as one simple fraction: the *good* visits divided by *all* visits. What "good" means is up to you, but you have to write it down. "The page was there within a second, and without an error."

That's called an [[SLI|sli]], a service level indicator. The name is awkward, and the idea is very handy. It's always between 0 and 100. It means the same thing for the shop, for the mails and for the search. And everyone can check it, because it doesn't say "fast" but "within a second".`,
        formula('Good visits:fast, no error|÷|All visits:good or not|=|SLI:97.4 percent'),
      ),
      page(
        'An hour isn’t an hour',
        `On this day, the shop was broken twice, for an hour each. If you count hours, both are the same. Count visits.`,
        flip(
          'Count hours=Two bad hours out of 24. That makes 92 percent, whether it happened at night or not.',
          'Count visits=At 3 am, 2 people were affected. At 10 am, there were 420. One of them hurts 210 times as much.',
          columns('3 am:1|10 am:1', ' h'),
          columns('3 am:2|10 am:420'),
        ),
      ),
    ],
    [
      page(
        'Measure close to people',
        `You can measure in many places. In the server, you see everything that arrives. What doesn't arrive, you don't see: if the internet connection is broken, the server has a lovely quiet day with no mistakes at all.

The closer you are to people, the more honest it gets, and the harder. The load balancer already sees when a server doesn't answer. The browser even sees that a picture took nine seconds. A good mixture: count at the load balancer, and send a robot shopping every minute. That way, you'll hear about it at 4 am, when nobody's there to complain.`,
        cheat(
          'What does “up” mean?',
          'Not: The server answers|But: People can do what they came for|SLI: Good ones out of all of them|“Good”: Write it down, with a number of seconds|Count: Visits, not hours|Measure: At the load balancer, plus a robot that shops',
        ),
      ),
    ],
  ),
  1472: lesson(
    [
      page(
        '99 percent sounds great',
        `If you get 99 percent on an exam, you're the best in the class. If your heart beats 99 percent of the time, it stands still for fourteen minutes a day.

It depends on what's in the missing percent. For a website, 99 percent means more than seven hours a month in which nobody can buy anything. That's why people talk about *nines*: two nines are 99 percent, three are 99.9, four are 99.99. It sounds like a tiny step after the decimal point. But each additional nine means that you may be down for only a *tenth* of the time.`,
        table(
          'Nines,In a year,In a month/99%,3.7 days,7.2 hours/99.9%,8.8 hours,43 minutes/99.99%,53 minutes,4.3 minutes/99.999%,5.3 minutes,26 seconds',
        ),
      ),
      page(
        'What fits into a month?',
        `Percentages don't tell you much. Minutes do. How much can go wrong in one month before you've missed your target?`,
        dial(
          'Nines',
          '2|3|4|5',
          (n) =>
            ({
              2: 'With {} nines, you have 432 minutes. A whole working day of trouble, each month.',
              3: 'With {} nines, you have 43 minutes. Enough for one real problem, if somebody’s awake.',
              4: 'With {} nines, you have 4 minutes. By the time you’ve opened your laptop, it’s over.',
              5: 'With {} nines, you have 26 seconds. You wouldn’t even hear the phone.',
            })[n]!,
          (n) =>
            columns(
              `Allowed in a month:${{ 2: 432, 3: 43, 4: 4, 5: 1 }[n]}|Finding your laptop:5`,
              ' min',
            ),
        ),
      ),
    ],
    [
      page(
        'Who does the repairing?',
        `The number of nines decides how you'll have to work. With two, someone looks after it in the morning. With three, you need a phone that rings at night, and someone who's there within ten minutes. With four, people are too slow. Machines have to notice and switch over on their own.

And with five? No update may ever cause a hiccup, no data center may ever matter, and every partner you rely on has to be just as good. Phone networks took decades to get there. So "five nines" isn't a setting. It's a different company.`,
        labels(
          'stack',
          'Five nines=nothing and nobody may ever matter|Four nines=machines switch over by themselves|Three nines=a phone rings, and someone gets up|Two nines=we’ll have a look in the morning',
        ),
      ),
      page(
        'The sum of small holes',
        `Last year, Curtain never had a real catastrophe. Nobody remembers it as a bad year. Step through it anyway, and add up the minutes.`,
        walk(
          'January=Each week, an update takes two minutes. Nobody ever counted that.|February=A disk breaks. Three hours until a new one is in.|May=A certificate runs out, because nobody remembered. 95 minutes.|August=The database moves to a bigger server. Four hours, planned and announced.|December=In total: 749 minutes, and the shop reaches 99.86 percent. Not even three nines.',
          (i) => columns(`Down so far:${[9, 189, 319, 611, 749][i]}|Three nines allow:526`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Does planned time count?',
        `"We announced the four hours in August, so they don't count." Do they? Ana wanted to buy a ticket that evening. For Ana, planned and unplanned feel just the same.

Some contracts leave planned work out, and the number looks nicer. If you want to know how your customers are doing, leave it in. It also helps you to decide: of all of last year's holes, the planned move was the biggest. Nobody was looking there, because nobody was shocked by it.`,
        cheat(
          'How many nines?',
          'Two: 7 hours a month. Fine for a tool nobody waits for|Three: 43 minutes. A phone that rings at night|Four: 4 minutes. Only machines are that fast|Five: 26 seconds. A different company|Think in: Minutes, not percent|Add up: Small holes, and planned ones, too',
        ),
      ),
    ],
  ),
  1473: lesson(
    [
      page(
        'Five good parts, one bad day',
        `Each part of the shop is good. The load balancer works 99.99 percent of the time, the web server 99.5, the database 99.9, the payment partner 99.8, the mail sender 99. How good is the shop?

You'd like to say "about 99". But to buy a ticket, *all five* have to work at once. So you multiply: 0.9999 × 0.995 × 0.999 × 0.998 × 0.99. That makes 98.2 percent, worse than the worst part. A chain isn't as strong as its weakest link. It's weaker, because sometimes one breaks, and sometimes another.`,
        wire(
          'Balancer:0:0|Web:1:0|Database:2:0|Payment:2:1|Mail:0:1',
          '0>1 99.99% × 99.5%|1>2 × 99.9%|2>3 × 99.8%|3>4 × 99%',
        ),
      ),
      page(
        'The longer the chain',
        `Each part works 99.9 percent of the time. That's really good. Hang more and more of them behind each other.`,
        dial(
          'Parts in a row',
          '1|5|20|100',
          (n) =>
            `With {} ${n === 1 ? 'part' : 'parts'}, the whole works ${n === 1 ? '99.9' : n === 5 ? '99.5' : n === 20 ? '98' : '90.5'} percent of the time. ${n === 1 ? '43 minutes a month.' : n === 5 ? 'Three and a half hours a month.' : n === 20 ? 'Fourteen hours a month.' : 'Nearly three days a month, although each part is excellent.'}`,
          (n) =>
            waffle(
              `Works:${{ 1: 100, 5: 99, 20: 98, 100: 90 }[n]}${n === 1 ? '' : `|Doesn’t:${{ 5: 1, 20: 2, 100: 10 }[n]}`}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Side by side',
        `Now put a second web server *next* to the first. Each of them is down half a percent of the time. For the shop to be down, both have to be down at the same moment. That's half a percent *of* half a percent: 0.0025 percent.

Two mediocre servers side by side are better than one excellent one. In a row, mistakes add up. Side by side, they cancel out. It's probably the most important sentence in this section, and it has a small print: it's only true if the two *don't break for the same reason*.`,
        columns('One server:2628|Two side by side:13', ' min', 'Down in a year'),
      ),
      page(
        'One cable for both',
        `What do two spares have in common? Tap something you've doubled, and see which part of it is still there only once.`,
        parts(
          'grid',
          'Two servers=Same rack, same power strip. One foot on the cable, and both are gone.|Two disks=From the same box, equally old. The second one often breaks while you’re replacing the first.|Two connections=From two companies, but in one trench. The excavator doesn’t care whose they are.|Two programs=Same update on both, at the same time. Same mistake, too.|Two people=Both on the same ski trip.',
        ),
      ),
    ],
    [
      page(
        'Make the chain shorter',
        `There's a third way, and it's often the cheapest. Does this link have to be in the chain at all? The mail sender is the weakest of the five. But a purchase doesn't have to fail because a mail can't be sent *right now*. Write it down, send it in five minutes. With that, the link is out of the chain, and the shop goes from 98.2 to 99.1 percent. Without a single new server.

So before you buy spares, go through the chain and ask at each link: do we have to wait for you?`,
        cheat(
          'Chains and spares',
          'In a row: Multiply. It gets worse with each part|Side by side: Both have to break at once|But only if: They don’t share a cable, an update, a building|First: Take out links nobody has to wait for|Then: Spares for the weakest|Partners: Count, too',
        ),
      ),
    ],
  ),
  1474: lesson(
    [
      page(
        'Two teams, one argument',
        `Lou builds new things and wants to release them today. Sam looks after the servers and would rather not change anything, because each change can break something. They've had this argument every week for a year. The louder one wins.

They're both being paid for opposite things. How do you settle that? With a number that both of them agreed to *in advance*. If the target is 99.9 percent, then 0.1 percent may go wrong. That isn't a failure. It's money in a shared account: 43 minutes a month. Lou may spend it.`,
        compare(
          'Lou=New things, today. If nothing ever breaks, we’re too slow',
          'Sam=No changes, please. If something breaks, I’m the one who gets up',
        ),
      ),
      page(
        'What’s left in the account?',
        `This is an [[error budget]]. It's full on the first of the month, and each disruption takes something out. Step through March.`,
        walk(
          'March 1=43 minutes. Lou releases three updates.|March 8=One of them went wrong. 12 minutes gone, and nobody’s angry. That’s what it’s for.|March 19=The payment partner was down for 26 minutes. That counts, too. Five are left.|March 20=From now on, Lou only releases repairs, and spends the time on a faster way back.|April 1=The account is full again.',
          (i) => columns(`Minutes left:${[43, 31, 5, 5, 43][i]}|Full:43`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Nobody wants a full account',
        `What if there are still 43 minutes left at the end of the month, every month? "Great," you'd think. But then you were too careful. You could have released faster, tried more, done the risky move that everyone's been putting off.

An unspent budget can't be saved up. It's gone. That's the unusual part of the idea: *too few* mistakes are a sign as well. A teacher whose class gets full marks on every test isn't giving hard enough tests. So the budget doesn't only slow you down when it's empty. It also says "go on!" when it's full.`,
        lengths(
          'Empty, so only repairs:1|Half full, go on as usual:22|Full on the 30th, so take more risks:43',
          ' min',
        ),
      ),
      page(
        'Many small steps',
        `40 improvements have to go out this month. If something breaks, it takes 30 minutes to undo. How do you pack them?`,
        choose(
          'All in 2 updates|In 8 updates|In 40 updates',
          [
            '{}: almost every one breaks something, and then you search among twenty changes. 210 minutes down.',
            '{}: two of them go wrong. 98 minutes down.',
            '{}: one goes wrong, and it’s obvious which. 34 minutes down, and you’re within your budget.',
          ],
          (i) => columns(`Down:${[210, 98, 34][i]}|Budget:43`, ' min'),
        ),
      ),
    ],
    [
      page(
        'What it takes',
        `An error budget only works if everyone sticks to it on the day it's empty. That's the hard part. There's always a reason to release *just this one* thing. So write down beforehand what happens, while everyone's relaxed: only repairs, until the account has recovered. And who may make an exception? One person, by name, who has to explain it afterwards.

Then something pleasant happens. The argument between Lou and Sam stops being about character. Nobody's a coward, nobody's reckless. They look at a number, and it's either above zero or not.`,
        cheat(
          'A budget for mistakes',
          'Budget: 100 percent minus the target|Full: Release, try things, move the database|Empty: Only repairs, until it has recovered|Always full: You’re too careful|Small updates: Break less, and are found faster|Written down: What happens when it’s empty, and who may make exceptions',
        ),
      ),
    ],
  ),
  1475: lesson(
    [
      page(
        '3:10 am',
        `The phone rings. "Error rate too high!" Dev sits up, finds the laptop, signs in. Everything's fine. There was a hiccup, 40 seconds long, and it was over before the phone rang. Dev lies awake until five.

The next day, a tiny part of all purchases fails. Not enough for the alarm. It goes on for 25 hours and costs more customers than ten hiccups. Nobody hears about it. So the alarm rang when it didn't matter, and kept quiet when it did. That's what happens if you ask, "are there errors right now?" It's the wrong question.`,
        columns('The hiccup:2|The quiet leak:24', '%', 'Of the monthly budget'),
      ),
      page(
        'How fast is it burning?',
        `Ask instead: "if it goes on like this, when will the budget for this month be gone?" That speed is the [[burn rate]].`,
        dial(
          'Times faster than planned',
          '1|6|14|1000',
          (n) =>
            ({
              1: 'At {} time the planned speed, the budget lasts exactly until the end of the month. Sleep on.',
              6: 'At {} times the planned speed, it’s gone in five days. Somebody should look at it today.',
              14: 'At {} times the planned speed, it’s gone in two days. Call someone.',
              1000: 'At {} times the planned speed, everything is failing. The budget is gone in 43 minutes.',
            })[n]!,
          (n) =>
            columns(
              `Hours until it’s gone:${{ 1: 720, 6: 120, 14: 51, 1000: 0.7 }[n]}|A month:720`,
              ' h',
            ),
        ),
      ),
    ],
    [
      page(
        'Look back, but how far?',
        `Now you need a stretch of time to look back over. If it's short, five minutes, each hiccup looks like the end of the world. If it's long, three days, even a serious outage drowns in all the good hours around it.

Six hours are a good middle ground. A 40-second hiccup hardly leaves a mark there. A total outage is noticed after two and a half minutes. The quiet leak after five hours, and that's early enough, since it would've gone on for 25. One alarm, three very different troubles, and each gets the attention it deserves.`,
        table(
          'Looking back,Hiccup,Outage,Quiet leak/5 minutes,rings,rings,rings/6 hours,quiet,2.5 min,5 hours/3 days,quiet,13 min,never',
        ),
      ),
      page(
        'When does it stop?',
        `A long look back has an unpleasant side. The trouble's been over for hours, but it's still inside the window you look at.`,
        flip(
          'Only the last six hours=The outage was fixed at 12:40. The phone keeps ringing until 6:30 pm. By the second time, Dev has thrown it into a drawer.',
          'Also the last half hour=It only rings if it was bad for a while *and* is still bad now. Half an hour after the repair, it’s quiet.',
          columns('Rings after the repair:358', ' min'),
          columns('Rings after the repair:30|Before:358', ' min'),
        ),
      ),
    ],
    [
      page(
        'Wake someone, or write a note?',
        `Not everything that's wrong is a reason to wake someone. There are two kinds of alarms. The first rings at night: the budget will be gone in two days, and a person can do something about it *now*. The second one writes a note for the morning: if it goes on like this, it'll be tight at the end of the month.

Everything else isn't an alarm. "Processor at 90 percent" is interesting, not a problem, as long as customers don't notice. Before each new alarm, ask: what should Dev do about it at 3 am? If the answer's "nothing", let Dev sleep.`,
        cheat(
          'When should the phone ring?',
          'Not: “There are errors”|But: “The budget will be gone in two days”|Look back: Hours, not minutes|And: Only if it’s still going on|Fast fire: Wake someone|Slow fire: A note for the morning|Test: What should somebody do about it at 3 am?',
        ),
      ),
    ],
  ),
  1476: lesson(
    [
      page(
        'What if you can’t tell?',
        `Ana's phone has reception about 99.5 percent of the time. In the elevator and in the subway, it doesn't. Curtain works 99.99 percent of the time. Could Ana tell if it were 99.95?

Hardly. For every time that Curtain is down, there are ten in which the phone has no signal. Ana presses again and thinks nothing of it. All the work that goes into the last nine disappears in the noise of the subway. *Perfect* isn't just expensive. Beyond a certain point, nobody can see it.`,
        columns(
          'No reception:219|Curtain at 99.95%:22|Curtain at 99.99%:4',
          ' min',
          'In an average month',
        ),
      ),
      page(
        'Each nine costs more',
        `One more nine, ten times less downtime. What it costs grows just as quickly. Compare the bill for the ticket shop.`,
        choose(
          '99%|99.9%|99.99%',
          [
            '{} costs $8,000 to build, and $175,000 in lost sales. You’ve saved in the wrong place.',
            '{} costs $64,000 to build, and $17,500 in lost sales. Together, that’s the smallest bill.',
            '{} costs $512,000 to build, and $1,750 in lost sales. You spend half a million to save sixteen thousand.',
          ],
          (i) =>
            columns(
              [`Building:8|Lost sales:175`, `Building:64|Lost sales:18`, `Building:512|Lost sales:2`][i],
              'k',
            ),
        ),
      ),
    ],
    [
      page(
        'Too good is a problem, too',
        `At Google, there's a service called Chubby that nearly all others rely on. It was so reliable that people forgot it could ever fail. They built things that would collapse without it. When it did have a hiccup one day, all of them fell over.

So the team did something odd. If Chubby has been *better* than promised over three months, they switch it off on purpose for a moment. Everyone who relied on more than was promised notices right away, on a quiet day. People don't rely on what you've written down. They rely on what they're used to.`,
        story(
          'Too good=It never fails, so nobody plans for it.|Forgotten=Others build on it without a net.|Switched off=For a moment, on a quiet day.|Repaired=Now they can do without it for a while.',
        ),
      ),
      page(
        'Good enough for whom?',
        `There's no right number of nines, only a right one *for this*. Tap through a few things you know from everyday life.`,
        parts(
          'grid',
          'A lamp app=Down for a day? You get up and press the switch.|A ticket shop=Three nines. Each hour costs money, but nobody gets hurt.|A bank’s ATM=People are standing in line and need the cash. Four.|An emergency number=There’s no “please try again later”. Whatever it takes.|The monthly report=Two nines are plenty. Nobody will notice before Tuesday.',
        ),
      ),
    ],
    [
      page(
        'Say it out loud',
        `"How reliable should it be?" If you ask that in a meeting, everyone says, "always!" It costs nothing to say. So ask differently. "Another nine takes two people a whole year. What shall we leave out for it?" Suddenly, there's a conversation.

It's like choosing a train. You could take one that's never late. It would have two spare locomotives and leave once a day. Most people would rather have the one that leaves every hour and is sometimes five minutes late. A target isn't a wish. It's a decision about what you *won't* do.`,
        cheat(
          'The price of perfect',
          'Each nine: Ten times less downtime, much more expensive|Nobody sees: What’s better than their own connection|Compare: What it costs, and what an hour down costs|Too good: Others forget that you can fail|Not everything: Needs the same target|Ask: “What shall we leave out for it?”',
        ),
      ),
    ],
  ),
  1477: lesson(
    [
      page(
        'Three letters with money attached',
        `A chain of theaters wants to sell all its tickets through Curtain. "How reliable are you?" they ask. "Very," says Cleo. "Can we have that in writing?"

Until now, the target was a matter between Kim and Lou. Now it's a promise to others, and if you break it, you pay. That's called an [[SLA|sla]], a service level agreement. Three abbreviations, three questions. How good *are* we? That's the SLI. How good do we *want* to be? The [[SLO|slo]]. And what have we *promised*? The SLA. Many people mix them up. The third one is the only one with a lawyer.`,
        labels(
          'stack',
          'SLI=what we measure: 99.93 percent in March|SLO=what we aim for: 99.9 percent|SLA=what we’ve promised: 99.5 percent, or money back',
        ),
      ),
      page(
        'Leave some room',
        `Your own target is 99.9 percent. The theaters want to know what they can count on. What do you promise them?`,
        choose(
          'The same|A little less|More',
          [
            '{}: 99.9 percent. If you miss your own target by a hair, you’re already paying. No time to react.',
            '{}: 99.5 percent. If you slip below 99.9, your own alarm goes off. You still have three hours before it gets expensive.',
            '{}: 99.99 percent, since it looks good in the brochure. You’ll pay nearly every month.',
          ],
          (i) => columns(`Your target allows:43|Your promise allows:${[43, 216, 4][i]}`, ' min'),
        ),
      ),
    ],
    [
      page(
        'What do you get back?',
        `When Amazon first made such a promise for its storage in 2007, it read: 99.9 percent a month. If it's less, you get 10 percent of your bill back. Below 99 percent, 25.

Do the math from the other side. If you pay $200 a month and the storage is down all afternoon, you get $20. Your shop lost $8,000 in the meantime. So it's *not* an insurance. It's more like a signal: here's what we're confident about. You still have to prepare for the day it fails. The $20 won't cover the coffee.`,
        lengths('Your loss that afternoon:8000|You get back:20', ' dollars'),
      ),
      page(
        'Read the small print',
        `A chain is only as reliable as its small print. Tap the sentences that decide what a promise is worth.`,
        parts(
          'grid',
          '“Per month”=Or per year? Per year, you could be down for a whole day at 99.7 percent, all in one go.|“Except for planned work”=Then four hours in August don’t count. Is there a limit?|“If you request it”=You have to notice it yourself, and write to them within 30 days.|“Unavailable means”=Does nine seconds of waiting count? Usually not.|“As a credit”=You don’t get money. You get more of what just didn’t work.',
        ),
      ),
    ],
    [
      page(
        'Your promise stands on others',
        `Curtain promises the theaters 99.5 percent. The payment partner promises Curtain 99. Do you see the problem? If the partner uses up what it's allowed, Curtain breaks its own promise without having done anything wrong.

So before you promise anything, look at everything that's underneath. Either you promise less than your weakest partner. Or you have a second one. Or you write into the contract that it doesn't count, and explain that to somebody who's standing in front of a theater with 800 people.`,
        cheat(
          'A promise with a price',
          'SLI: What we measure|SLO: What we aim for|SLA: What we’ve promised, and what it costs to break it|Order: Promise less than you aim for|Money back: Covers hardly anything|Small print: Per month? What counts? Who has to ask?|Underneath: What did your partners promise?',
        ),
      ),
    ],
  ),
  1478: lesson(
    [
      page(
        'One number for everything?',
        `Curtain wants to write down its targets. "99.9 percent for everything!" says Cleo. It's short, it fits on a poster, and it's wrong.

The shop isn't one thing. People look at shows, buy tickets, show them at the door, and once a month, theaters get a report. If the report is a day late, nobody notices. If the ticket won't open at the door, 800 people are standing in the rain, and the show starts in ten minutes. Not everything needs the same amount of care. So go through the *journeys*, one by one, and ask what happens if this one fails.`,
        table(
          'Journey,If it fails for an hour/Looking at shows,people come back later/Buying a ticket,some buy elsewhere/Showing it at the door,800 people in the rain/Monthly report,nobody notices',
        ),
      ),
      page(
        'Where do 20 weeks help the most?',
        `The team has 20 weeks for all of it, and each additional nine costs some of them. Try three ways of spreading them.`,
        choose(
          'Everything a bit|Everything into buying|Where it hurts',
          [
            '{}: 99.9 percent for all four. 16 weeks, and failures still cost $99,000 a year.',
            '{}: four nines would take 24 weeks. And the payment partner only reaches 99.95 percent, so you’d never see them.',
            '{}: four nines at the door, three for looking and buying, two for the report. 18 weeks, $55,000.',
          ],
          (i) => columns(`Weeks:${[16, 24, 18][i]}|You have:20`),
        ),
      ),
    ],
    [
      page(
        'At the door, without a net',
        `Why are four nines at the door so cheap? Because you can *cheat*. If the ticket's already on the phone, it doesn't need a server any more. The scanner at the door has downloaded tonight's list in the afternoon, and checks it without any connection at all.

That's the nicest kind of reliability: not a server that never fails, but a moment in which you don't need one. For buying, there's no such trick, because somebody has to know which seats are still free. So you don't only choose targets. While you're at it, you find out where a clever idea is worth more than another server.`,
        wire(
          'Phone:0:0|Scanner:1:0|Curtain:2:0',
          '0>1 Ticket, already on the phone|2>1 Tonight’s list, at 4 pm',
          [1],
        ),
      ),
      page(
        'Write it so that Ana understands it',
        `A target that only engineers can read won't be used by anyone else. Compare two versions of the very same sentence.`,
        flip(
          'For engineers=“p99 latency of checkout under 800 ms at an availability SLO of 99.9 percent, 28 days rolling.” Correct. Cleo nods and forgets it.',
          'For everyone=“Of 1,000 people who want to pay, 999 can, and within a second.” Everyone in the room can say whether that’s enough.',
          mock('card', 'h Checkout SLO\nquiet p99 < 800 ms, 99.9%, 28 d'),
          waffle('Can pay:100'),
        ),
      ),
    ],
    [
      page(
        'One page for the wall',
        `In the end, Curtain has a sheet of paper with four lines. For each journey: what's "good", how much of it, and who's looked after when it isn't. It took one afternoon, and most of that was arguing about the door.

It'll be wrong. After three months, they'll look at it again: were customers unhappy although the number was fine? Then you're measuring the wrong thing. Was the number missed, and nobody complained? Then it's too strict. A target isn't carved in stone. It's a best guess about what people need, and they'll tell you if you listen.`,
        cheat(
          'Targets for a ticket shop',
          'Looking: 99.9 percent, within a second|Buying: 99.9 percent. More isn’t possible with this partner|At the door: 99.99 percent, even without a connection|Report: 99 percent, by the 5th|Budget empty: Only repairs on this journey|Every three months: Does it still match what customers say?',
        ),
      ),
    ],
  ),
}
