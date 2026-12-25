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
  loop,
  steps,
  balance,
  talk,
  lines,
  venn,
  ruler,
} from '../../read/model.ts'

export default {
  1495: lesson(
    [
      page(
        'Why it’s so quiet in late December',
        `Many operations teams know this odd thing: between Christmas and New Year, hardly anything breaks. The servers aren't rested, and there are plenty of visitors. But the people who *change* something are at home.

Google's engineers once put a number on it: about 70 percent of their outages came from changes to a running system. A new version, a new setting, a new table. So most trouble doesn't come from outside. We bring it along ourselves, with the best of intentions. That's good news, in a way. You can't do much about lightning. But how you change things is entirely up to you.`,
        waffle('We changed something:70|Everything else:30'),
      ),
      page(
        'How many suspects?',
        `Something's broken after the release. Now you have to find out what it was. And sometimes it isn't one change alone, but two that don't get along.`,
        dial(
          'Changes in the release',
          '1|5|20|60',
          (n) =>
            ({
              1: 'With {} change, there’s nothing to look for. It was that one.',
              5: 'With {} changes, you’ve got five suspects and 10 possible pairs. That’s half an hour.',
              20: 'With {} changes, it’s 190 pairs. Better cancel your evening.',
              60: 'With {} changes, it’s 1,770 pairs. And half of the people who wrote them are on vacation.',
            })[n]!,
          (n) => columns(`Suspects:${n}|Possible pairs:${(n * (n - 1)) / 2}`),
        ),
      ),
    ],
    [
      page(
        'The circle of fear',
        `A release went badly. Everyone agrees: "We have to be more careful." So from now on, there's one every three months, with a long checklist. In three months, a lot piles up. The next release is *enormous*. Naturally, it goes badly, too. So it's every six months from now on.

It feels like caution, and it does the opposite. If something hurts, do it more often, until it's so small that it stops hurting. You know that from flossing. Teams that release several times a day have fewer broken releases than those who do it twice a year, and they're back on their feet sooner. That sounds like a contradiction, but it's just the size of the steps.`,
        loop('It goes wrong|“Let’s be careful”|Release less often|More piles up'),
      ),
      page(
        'The same sixty changes',
        `Two teams make the same 60 changes within three months. Three of them have a mistake in them. Only the bundles are different.`,
        flip(
          'All in one night=On March 31, everything goes out. Three mistakes at once, and each one hides the others. It takes more than nine hours until everything’s calm.',
          'One at a time=Each day, one small change. Three times, something’s wrong for eight minutes. You know what it was, because it was the last thing you did.',
          columns('Broken:555|Longest:555', ' min'),
          columns('Broken:24|Longest:8', ' min'),
        ),
      ),
    ],
    [
      page(
        'Small needs a machine',
        `If a release takes an afternoon and three people, you won't do 60 of them. So small steps need something that makes them cheap: a program that builds, tests and delivers, always in the same way, without a checklist and without anyone typing at midnight.

Start with the most boring part. What do you do by hand each time? Write it down, then let the machine do that one thing. After a few months, a release is a button, and after a year, nobody talks about it any more. That's the goal. Releases should be as exciting as doing the dishes.`,
        cheat(
          'Most trouble is homemade',
          'Where from: About 70 percent comes from changes|Large bundles: Many suspects, and mistakes hide each other|Small steps: It was the last thing you did|If it hurts: Do it more often, and smaller|What it takes: A machine that tests and delivers|The goal: A release that nobody talks about',
        ),
      ),
    ],
  ),
  1496: lesson(
    [
      page(
        'The bird in the mine',
        `Miners used to take a canary underground. The little bird reacts to poisonous gas much sooner than people do. If it stopped singing, everyone got out.

It's a sad job for a bird, and a clever idea. For software, it's called a [[canary release]]: the new version goes to one percent of people first. Then you wait and look closely. If something's wrong, a few notice it, and you take it back. On July 19, 2024, a security company sent a faulty file to all its customers at once. Around 8.5 million Windows computers crashed, at airports, in hospitals and in banks. The file was withdrawn after 78 minutes. Since then, the company sends its updates out in stages.`,
        waffle('New version:1|Old version:99'),
      ),
      page(
        'Small, then larger',
        `The new version goes out in steps, and between them, there's a break for looking. Step through one that turns out well.`,
        walk(
          'One percent=360 people a minute. If it’s badly broken, you’ll know within three minutes.|Ten percent=Now rare things show up, too: old phones, long names, other languages.|Half=This is about load. Does the new version need more memory than the old one?|Everyone=The old version stays around for a day. You never know.',
          (i) =>
            waffle(
              `New version:${[1, 10, 50, 100][i]}${i < 3 ? `|Old version:${[99, 90, 50][i]}` : ''}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Compare with what?',
        `The canary has 0.6 percent failures. Is that a lot? You can't tell. Maybe the whole evening is a bit rough because the mail partner is slow. So don't compare it with yesterday, but with the *old version, at the same moment*. Both get the same evening, the same customers and the same weather.

It's best to set up a small group with the old version, too, just as big and started at the same time. A freshly started server is always a bit slower at first, and you'd blame that on the new version. If both groups struggle, it's the evening. If only one does, it's the change.`,
        columns('Canary:0.6|Old version, right now:0.1|Old version, yesterday:0.5', '%'),
      ),
      page(
        'How many canaries do you need?',
        `A slightly broken version fails for 0.5 percent of people instead of 0.1. How quickly do you notice? It depends on how many people use it.`,
        choose(
          '0.1 percent|1 percent|5 percent|Everyone',
          [
            '{}: that’s 36 people a minute. It’d take three and a half hours until you’re sure.',
            '{}: 20 minutes. A good balance: few are affected, and you still notice.',
            '{}: 4 minutes. About as many failed orders, just sooner. Fine for ordinary days.',
            '{}: you notice within seconds. But if it had been badly broken, everyone would have felt it.',
          ],
          (i) => columns(`Minutes until you’re sure:${[208, 21, 4, 1][i]}|Minutes in an hour:60`),
        ),
      ),
    ],
    [
      page(
        'Who’s in the one percent?',
        `If chance picks new people for every click, Ana sees the new page, then the old one, then the new one. That's confusing. So calculate it from the customer number: the same person always ends up in the same group.

And look at who's *not* in it. If you start with your own team, everyone has new phones, fast internet and admin rights. That's a good first step, but the canary sings for people like you. Someone in another country, with an old phone and a 40-letter name, is only in the next step. What must the machine do in the end? Compare, and stop on its own if it's bad. At 3 am, nobody watches a bird.`,
        cheat(
          'One canary first',
          'First: One percent, then ten, half, everyone|Compare with: The old version, at the same moment|Too few people: You won’t notice anything|Who: Always the same people, by customer number|Your own team: A start, but not a cross-section|Automatic: If it’s bad, it goes back on its own',
        ),
      ),
    ],
  ),
  1497: lesson(
    [
      page(
        '“Closed for remodeling”',
        `A bakery wants a new oven. It can close for a week. Or it can rent the empty shop next door, set everything up there, bake a few test loaves, and then hang the sign over the other door one morning. Customers walk three steps further, and that's that. If the new oven smokes, you hang the sign back.

You can do the same with servers. The old ones are called blue, the new ones green. Both run side by side for a while. In front of them is a load balancer, and it's the sign: one line in its settings decides where people go. It's called [[blue-green deployment]].`,
        wire(
          'People:0:1|Sign:1:1|Blue, old:2:0|Green, new:2:2',
          '0>1 Everyone|1>2 Until 10:00|1>3 From 10:00 on',
          [1, 3],
        ),
      ),
      page(
        'What does the closed shop cost?',
        `Three ways to replace ten servers. Pick one and see how long the door is closed, and how long the way back takes.`,
        choose(
          'Close, replace, open|One after the other|Two sets',
          [
            '{}: twelve minutes with a sign on the door. And if it’s broken, another twelve.',
            '{}: the door stays open. But for 20 minutes, half of the servers are old and half are new.',
            '{}: the door stays open, and going back takes a second. For an hour, you pay for 20 servers.',
          ],
          (i) => columns(`Closed:${[12, 0, 0][i]}|The way back:${[12, 20, 0][i]}`, ' min'),
        ),
      ),
    ],
    [
      page(
        'Cold ovens',
        `The green servers are ready. You turn the sign, 1,000 people a second arrive, and everything is slow. Why? Their caches are empty. Their connections to the database aren't open yet. The programs haven't loaded all their parts. On paper, they're the same machines. But one oven has been running all day, and the other one's cold.

So let them bake a few loaves first: send them copies of real requests, load the 100 most popular pages, open the connections. Only then turn the sign. Many teams do it in two steps, one percent first. There's your canary again.`,
        lines(
          'Blue, warm:40 40 41 40 40 40|Green, cold:900 420 210 110 60 42|Green, preheated:46 43 41 40 40 40',
          'Minutes',
          'Milliseconds',
        ),
      ),
      page(
        'What isn’t there twice?',
        `Servers are easy to double. Tap the other things that both sets use together. This is where the mishaps are.`,
        parts(
          'grid',
          'The database=There’s only one. Old and new have to get along with the same tables.|Files and pictures=If green changes the format, blue can’t read it any more.|Scheduled jobs=If both send the daily report, the boss gets it twice.|Open connections=Whoever’s in the middle of paying should be allowed to finish on blue. Give them a few minutes.',
        ),
      ),
    ],
    [
      page(
        'When is it worth it?',
        `Two sets cost twice as much, but only for an hour. If you rent machines by the hour, that's a few dollars. If you own them, you'd need twice as many for good, and then "one after the other" is the more sensible way.

In the end, it's about the way back. Replacing servers one by one takes 20 minutes, and undoing it takes 20 more, during which you're sweating. Turning a sign takes a second in either direction. How much is a calm hour worth to you? For the start page of a ticket shop, quite a bit. For the internal vacation calendar, nothing at all.`,
        cheat(
          'Two of everything',
          'Blue: The old set, which keeps running|Green: The new set, ready and tested|The sign: One line in the load balancer|Beforehand: Warm up caches and connections|Watch out: Database, files and jobs exist only once|Price: Twice the machines for an hour',
        ),
      ),
    ],
  ),
  1498: lesson(
    [
      page(
        'Delivered isn’t the same as unwrapped',
        `Your birthday present arrives on Monday. It's in the closet until Thursday, and nobody's stressed on Thursday morning because the mail is late.

You can treat software the same way. The code for the new seating plan has been on all servers since Monday, behind a switch: *if new_plan is on, show the new one, otherwise the old one*. The switch is off. On Thursday at 10 am, Cleo moves it, and everyone sees it a few seconds later. If it goes wrong, Cleo moves it back. No release, no night shift, no developer. Such a switch is called a [[feature flag]].`,
        term(
          'seats.py',
          'if flag("new_plan", ana):\n    show_new_plan()\nelse:\n    show_old_plan()',
          [0],
        ),
      ),
      page(
        'Four kinds of switches',
        `They all look alike in the code. But some live for a week and others for years, so it's worth keeping them apart.`,
        parts(
          'grid',
          'Release switch=“Not everyone yet.” Lives for a few weeks, then it has to go.|Experiment=“Half see blue, half see green.” Ends when you know which one is better.|Emergency switch=“Leave out the suggestions.” Lives for years, and gets tested once a month.|Permission=“Only for theaters with a contract.” Not really a switch, but part of the product.',
        ),
      ),
    ],
    [
      page(
        'The switch that cost $460 million',
        `On August 1, 2012, a stock trading firm rolled out new software to eight servers. On seven, it worked. On the eighth, somebody missed it, and the old version kept running.

The new version used a flag that already existed. Years ago, it had turned on an old test function, and *nobody had ever removed it*. On seven servers, the flag now meant something new. On the eighth, it woke up the old function, which started buying and selling shares like mad. After 45 minutes, the firm, Knight Capital, had lost more than 460 million dollars. It didn't survive as an independent company. So: never use a flag twice, and throw out the old ones.`,
        strip('1|2|3|4|5|6|7|8', [7], 'new|new|new|new|new|new|new|old'),
      ),
      page(
        'How many combinations?',
        `Each switch can be on or off. With a few of them, that quickly becomes more than anyone will ever try out.`,
        dial(
          'Switches',
          '1|3|5|10',
          (n) =>
            ({
              1: 'With {} switch, there are 2 shops. You’ve seen both.',
              3: 'With {} switches, there are 8. Nobody’s tested all of them.',
              5: 'With {} switches, there are 32. Some of them probably look terrible.',
              10: 'With {} switches, there are 1,024 different shops, and you’ve seen three of them.',
            })[n]!,
          (n) => columns(`Switches:${n}|Possible shops:${2 ** n}`),
        ),
      ),
    ],
    [
      page(
        'An expiration date for everything',
        `Milk has a date on it. So should a switch. When you build it, write down who it belongs to and when it goes. After that day, the test program complains until someone cleans up. It takes five minutes, and it saves you from the eighth server.

And ask yourself: what happens if the *switch service* is down? Then the code must know what to do without asking, and it should be the boring thing: the old plan. Otherwise you've built a tool against outages that can cause one.`,
        cheat(
          'A switch for every feature',
          'What for: Delivering and showing are two things|Who sees it: The team, volunteers, ten percent, everyone|Going back: One click, without a release|Never: Use a name twice|Clean up: A date and an owner for each switch|If in doubt: Off, and the old way',
        ),
      ),
    ],
  ),
  1499: lesson(
    [
      page(
        'Changing the tablecloth',
        `You want a new tablecloth, but the guests are still eating. You could yank it out like a magician. Now and then, that works. Or you lay the new one on the empty half, move the plates over one by one, and take the old one away at the end. It takes longer, and nobody spills their soup.

Databases are like that. Curtain wants to rename the column "name" to "guest", because there's a second name now. The command takes a second. But while it's running, old and new code are at work side by side, and one of the two always asks for a column that doesn't exist.`,
        table('Code,asks for,before,after/old,name,works,fails/new,guest,fails,works'),
      ),
      page(
        'Expand, move, tidy up',
        `So you do it in small steps. After each one, old *and* new code work, and you could stop for a week. Step through it.`,
        walk(
          'Expand=Add the column “guest”. It’s empty, and nobody uses it.|Write both=New code writes each name into both columns. From now on, nothing gets lost.|Copy=The old rows are copied over, 1,000 at a time, with a break in between.|Switch=The code now reads “guest”. If something’s wrong, it goes back to “name”.|Tidy up=A week later, nobody asks for “name” any more. Now it can go.',
          (i) =>
            table(
              [
                'name,guest/Ana,–/Ben,–',
                'name,guest/Ana,–/Ben,–/Kim,Kim',
                'name,guest/Ana,Ana/Ben,Ben/Kim,Kim',
                'name,guest/(still written),is read/Kim,Kim',
                'guest/Ana/Ben/Kim',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why copy slowly?',
        `Three million orders have to be copied. You could do that with a single command. It'd take ten minutes, and during that time, the rows would be *locked*. Nobody could order anything.

So take small bites. 1,000 rows, a short break, the next 1,000. That's 3,000 bites. Each one takes a fraction of a second, and nobody in the shop notices. Look at the copies for reading as well: if they start to lag, take longer breaks. In the end, it takes an hour instead of ten minutes, and it's a boring hour. That's exactly how you want it.`,
        lengths('In one go, everyone waits:600|In bites, nobody waits longer than:0.2', ' s'),
      ),
      page(
        'Which order is safe?',
        `Lou wants to save a step and copies the old rows first, before the code writes into both. That's an hour of copying. What happens in the meantime?`,
        flip(
          'Copy, then write both=While you’re copying, 212 new orders come in. They’re only in the old column. After switching, 212 people have no name.',
          'Write both, then copy=Everything new is already in both places. So the copy only has to catch up with the past, and at the end, nothing’s missing.',
          waffle('Copied:93|Missing:7'),
          waffle('Copied:93|Already there:7'),
        ),
      ),
    ],
    [
      page(
        'Old and new at the same table',
        `There's a rule behind all this: at any moment, *two versions* are running. During a release, after a step back, or on a phone that hasn't been updated for a year. So whatever you change has to work for both: the version before and the one after.

That goes for tables, for messages between services, and for files. Adding is harmless. Removing is only allowed once nobody asks any more. And nobody ever knows that by heart, so count: how often was the old column read this week? If it's zero, take it away. If it's three, go and find the three.`,
        cheat(
          'Change while people eat',
          'Expand: Add the new one, touch nothing old|Write both: From then on, nothing gets lost|Copy: Old rows, in small bites|Switch: Read the new one, with a way back|Tidy up: Only once nobody asks any more|The rule: Two versions are always running',
        ),
      ),
    ],
  ),
  1500: lesson(
    [
      page(
        'First put it back',
        `You've moved a shelf, and now the door won't open. What do you do first? Look for the ideal spot, measure, think? No. You push the shelf back so that people can get out. *Then* you think.

After a bad release, it should be the same. But developers love puzzles. "I've almost found it, just five more minutes!" Then it's an hour. A rule helps: if it started right after a release, go back. No discussion, even if you aren't sure. If it wasn't the release, you've lost two minutes. If it was, you've saved an hour, and you can look for the cause in peace.`,
        lengths('Go back first:2|“Just five more minutes”:60', ' min'),
      ),
      page(
        'What can’t be undone?',
        `Going back is easy as long as only code has changed. Tap the five releases and see what each one leaves behind.`,
        parts(
          'grid',
          'A new button=Two minutes, and it’s as if nothing had happened.|An empty column=The old version doesn’t even notice it. Leave it there.|A new format=The new version has written 1,200 orders that the old one can’t read.|A mail to everyone=40,000 mails are out there. You can only send another one.|Deleted accounts=They’re gone. The backup is from last night.',
        ),
      ),
    ],
    [
      page(
        'Learn to read before you write',
        `Say you want to save dates in a new format. If you release that in one go, there's a trap: an hour later, you have to go back, and the old version finds 1,200 orders with dates that it can't read.

So do it in *two* releases. The first one can read both formats, but still writes the old one. After a week, it's everywhere. Only then does the second one start to write the new format. If that goes wrong, you go back to a version that can read everything. It's the same idea as with the tablecloth: first the ability, then the use.`,
        story(
          'Week 1=The code can read both, and writes the old format|Week 2=The code writes the new format|If it breaks=You go back to week 1, and it can read everything|Week 6=Nobody has old dates any more. The old reader can go',
        ),
      ),
      page(
        'What if there’s no way back?',
        `Some things can't be undone. But you can nearly always make them *smaller*, or *slower*. Three examples, each done in two ways.`,
        choose(
          'Mails|Deleting|Payments',
          [
            '{}: send 100, and wait for an hour. If there’s a mistake in them, that’s a hundred apologies instead of 40,000.',
            '{}: first just hide it. After 30 days, it’s really deleted. Until then, it’s one click.',
            '{}: hold the amount first, and charge it an hour later. Letting go is easier than paying back.',
          ],
          (i) =>
            columns(
              [
                `In one go:40000|100 first:100`,
                `Gone right away:380|Hidden first:0`,
                `Pay back:210|Let go:0`,
              ][i],
              '',
              ['Wrong mails', 'Lost accounts', 'Refunds'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Practice walking backward',
        `When did you last go back? If you can't remember, you don't know whether it still works. Perhaps the old version has been deleted. Perhaps it takes 40 minutes because it has to be built again. You'd rather not find out during an outage.

So make it a habit. Once a month, on a quiet morning, go back one version and forward again. Time it. If it's more than five minutes, work on that before the next feature. A team that can go back within two minutes can afford to be brave. A team that can't has to be right every single time, and nobody is.`,
        cheat(
          'The way back',
          'After a release: Go back first, think later|Only code: Two minutes, no trace|New format: Learn to read first, write a week later|Mails: 100 first, then wait|Deleting: Hide first, for 30 days|Practice: Once a month, with a stopwatch',
        ),
      ),
    ],
  ),
  1501: lesson(
    [
      page(
        'One line, half the internet',
        `On July 2, 2019, someone at Cloudflare, which millions of websites run through, released a new rule against attacks. It wasn't a program, just a line in a list. It had been tested, too. But the pattern in it was so clumsy that the processors ran hot, on *all* servers around the world, within seconds. For 27 minutes, millions of pages only showed an error.

New programs went out in stages there. Rules went everywhere at once, because attackers don't wait. That's how it is in many places: strict rules for code, and for the settings, there's a text field with a "Save" button. But a computer doesn't care which file its instructions come from.`,
        compare(
          'A change to the code=Tests, a second person, a canary, one click to go back',
          'A change to a setting=A text field, a “Save” button, and it’s everywhere',
        ),
      ),
      page(
        'Is it right, or does it only look right?',
        `There are three ways in which a setting can be wrong. Each one slips past a different check. Tap through them.`,
        choose(
          'Wrong form|Wrong sense|Wrong effect',
          [
            '{}: a comma is missing. Any program finds that in a second, if you let it.',
            '{}: “The line may hold 0 people.” Neatly written, and it closes the shop. Ask: can this value be right?',
            '{}: the rule is correct and sensible, but it takes 400 times as long. Only a real server shows you that.',
          ],
          (i) => note('settings', ['line:20  door:open', 'line:0', 'block:(.*)*=.*'][i]),
        ),
      ),
    ],
    [
      page(
        'The same door for everything',
        `The cure is simple: treat settings like code. They live in a file, not in a text field. Each change is saved, with a name and a reason. A program checks the form and the sense. A second person sees what's different, in color. Then it goes to one server, to ten percent, and to everyone. And with one click, it's back.

"But if we're under attack, we have to be quick!" True. So there's an emergency lane, too. It skips the waiting, but never the check by a program. And afterward, somebody has to explain why it was needed. Then it stays an emergency lane, and doesn't become the main road.`,
        steps('Check the form|Check the sense|A second person|One server|Everyone'),
      ),
      page(
        'What the check should have stopped',
        `On October 4, 2021, Facebook, Instagram and WhatsApp disappeared for about six hours. It began with a single command. Step through what happened.`,
        walk(
          'The command=It was only meant to measure how much capacity was free.|The effect=It cut the lines between all data centers. A checking tool should have stopped it, but had a bug itself.|The consequence=The servers that tell the world where facebook.com is noticed they’d lost contact, and signed off.|The way back=The tools for repairs ran on the same network. People had to drive to the data centers.',
          (i) =>
            wire(
              'Data center A:0:0|Data center B:2:0|Signposts:1:1|You:1:2',
              [
                '0<>1 the backbone|0>2 I’m here|2>3 This way',
                '0<>1x the backbone|0>2 I’m here|2>3 This way',
                '0<>1x the backbone|0>2x silence|2>3 This way',
                '0<>1x the backbone|0>2x silence|2>3x No such name',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The ladder under the window',
        `There's a second lesson in that day. If the house is on fire, you don't want the ladder to be locked in the basement of that house. The tools you need for repairs mustn't depend on what they're supposed to repair.

So ask yourself: if our network is down, can we still get to the settings? Is the phone list in a document that you need our own login for? Does the door to the server room open without the network? It sounds like a detail until you're standing in front of that door. Print the phone list. Really, on paper. It's the cheapest measure in this course.`,
        cheat(
          'Settings are code, too',
          'Where: In a file, with a name and a reason|Form: A program checks it in a second|Sense: Can this value be right?|Effect: One server first, then ten percent|Emergency lane: Skips the waiting, never the check|The ladder: Tools for repairs must work without the house',
        ),
      ),
    ],
  ),
  1502: lesson(
    [
      page(
        'Friday, 4 pm',
        `Four things are ready. A prettier button. A fix, because some people are charged twice. An old column that can finally go. And a fix for a hole through which strangers can read other people's orders. Somebody posted about it on a forum an hour ago.

In many teams, there's an iron rule: no releases on Friday. There's something to it. If it breaks, it's broken all weekend, and the ones who know about it are at the lake. But is it wise for all four? Put each one on the scale: what happens if it goes wrong? And what happens if you *wait*?`,
        balance('If it goes wrong', 'If you wait', 1),
      ),
      page(
        'Two questions for each',
        `Go through the four things, one after the other. The answer isn't always the same, although it's the same Friday for all of them.`,
        choose(
          'The button|The double charge|The old column|The hole',
          [
            '{}: nobody’s waiting for it. It can go out on Monday, or right now to one percent.',
            '{}: 5 people an hour, all weekend. That’s 300. Better now, to a few first.',
            '{}: no hurry, and no quick way back. That’s a clear Monday.',
            '{}: right now. Each hour makes it worse, and 2,000 people are at risk.',
          ],
          (i) =>
            columns(
              `Hit if you wait:${[0, 300, 0, 2000][i]}|Hit if it breaks:${[120, 120, 1920, 120][i]}`,
            ),
        ),
      ),
    ],
    [
      page(
        'The rule behind the rule',
        `"No releases on Friday" is like a cast. It protects you as long as the bone is broken. If you're afraid of Fridays, the trouble isn't Friday. It's that going back takes hours, that nobody notices when something breaks, or that only one person knows how it works.

So use the fear as a *signpost*. What would have to be true for you to press the button at 4 pm and go home without a worry? A canary that stops on its own. A way back in two minutes. A runbook for whoever's on call. If you've got these, Friday is a day like any other. If you don't, Tuesday isn't safe, either.`,
        venn('A quick way back', 'Friday is fine', 'It stops on its own', 'b'),
      ),
      page(
        'What Kim says at 4 pm',
        `Kim decides. It takes five minutes, and everyone on the team can follow why. Step through the afternoon and see what goes out when.`,
        walk(
          '4:05=The hole goes first. One percent for five minutes, then everyone. It’s closed at 4:20.|4:25=The double charge. One percent until 5:00, then ten. On its own, it stops there overnight.|4:30=The button joins in, behind a switch. It’s off.|4:35=The column is on the list for Monday, 10 am. Nobody misses it until then.|5:15=Kim writes three lines to Lou, who’s on call, and goes home.',
          (i) =>
            cascade(
              [
                'The hole:5:15',
                'The hole:5:15|Double charge:25:50',
                'The hole:5:15|Double charge:25:50|Button, switched off:30:10',
                'The hole:5:15|Double charge:25:50|Button, switched off:30:10',
                'The hole:5:15|Double charge:25:50|Button, switched off:30:10|Note for Lou:70:5',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Courage you can build',
        `Lou's weekend was quiet. At 9:40 pm, the fix for the double charge stopped at ten percent, just as planned, and on Monday, it went to everyone.

Looking back at this unit, nothing in it makes *mistakes* rarer. People still slip, just as often. But a slip hits one percent instead of everyone, for three minutes instead of three hours, and it can be undone. That's the whole trick. You don't need people who never make mistakes, because there aren't any. You need steps small enough to stumble on without falling down the stairs.`,
        cheat(
          'Before you press the button',
          'Two questions: What if it breaks? What if I wait?|Small: One change, one percent|Notice: It’s compared, and it stops on its own|Back: Within two minutes, and practiced|No way back: Not before the weekend|A hole that’s known: Now, but with a canary',
        ),
      ),
    ],
  ),
}
