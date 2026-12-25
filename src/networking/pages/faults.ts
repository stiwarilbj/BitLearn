import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  cheat,
  compare,
  story,
  topo,
  columns,
  table,
  talk,
  code,
  term,
  lanes,
  strip,
  lines,
  lengths,
  venn,
  waffle,
} from '../../read/model.ts'

export default {
  1385: lesson(
    [
      page(
        'The recording doesn’t argue',
        `“It must be the network.” “No, it's the server.” Two teams can go on like this for days. There's a way to end it in ten minutes: record the packets and look.

Programs such as tcpdump write down every packet that passes a computer. Wireshark, which Gerald Combs released in 1998, also shows them in color and explains each field. A recording has no opinion. In this one, somebody asked for an address, and nobody answered for five seconds. No server was even involved yet.`,
        term(
          'recording',
          `$ tcpdump -n port 53
02.004  10.0.4.12 > 10.0.0.53  A? shop.example
07.009  10.0.4.12 > 10.0.0.54  A? shop.example
07.021  10.0.0.54 > 10.0.4.12  A 203.0.113.80`,
          [2],
        ),
      ),
      page(
        'What a line tells you',
        `At first sight, a recording looks like noise. But each line has the same five parts, and usually only one of them is the interesting one.`,
        parts(
          'row',
          'Time=Down to the millionth of a second. The gaps between lines are often worth more than the lines.|From=Who sent it, with the port. So you know who talks and who’s silent.|To=Who should receive it. If it shows up here and never there, it got lost in between.|Kind=First word, data, receipt, goodbye, or a rude “no”. Repeats show that something got lost.|Size=Many tiny packets or a few full ones? You’ve met both kinds of trouble.',
        ),
      ),
    ],
    [
      page(
        'From thousands to three',
        `One minute in a small office is easily ten thousand packets. Nobody reads that. The art is to throw away everything that isn't part of the question, one step after the other.

Who's complaining? Only their packets. When did it happen? Only those seconds. What comes first when a page opens? The question for the name. Three small decisions, and what's left fits on a sticky note. Here's what's left at each step of the recording in this lesson's simulator.`,
        columns('Everything:2405|Only Ana:431|Only names:3', '', 'Packets left'),
      ),
      page(
        'Three patterns you’ll meet again',
        `Most faults leave one of a few tracks. Once you've seen them, you'll recognize them at once, even in a recording with a million lines.`,
        choose(
          'Nobody answers|A clear no|A long pause',
          [
            '{}: the first word goes out again and again, and nothing comes back. It’s thrown away silently on the way, or the address is wrong.',
            '{}: the refusal comes within a millisecond. The machine is there, but the program isn’t running, or it listens on another port.',
            '{}: the connection is fine, but the answer takes three seconds. The network did its part. Go and ask the program or its database.',
          ],
          (i) =>
            lanes(
              'You|Server',
              [
                '0>1x hello?|0>1x hello?|0>1x hello?',
                '0>1 hello?|1>0 no',
                '0>1 hello?|1>0 hello|0>1 question|1 3 seconds …|1>0 answer',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Handle with care',
        `A recording catches everything: who talked to whom, and whatever isn't encrypted, word for word. So only record where you're allowed to, only as much as you need, and delete it afterward. In many countries, recording other people's traffic without permission is simply a crime.

One practical tip. If you can, record on both sides at the same time. A packet that left here but never arrived there got lost in between. Without the second recording, you'd only know that something is missing, and the arguing would start all over again.`,
        cheat(
          'Before you record',
          'Allowed? Ask first, and write it down|Where: As close to the complaint as possible|What: One address, one port, one minute|Both sides: Then you see where it gets lost|Afterward: Delete what you no longer need',
        ),
      ),
    ],
  ),
  1386: lesson(
    [
      page(
        'Don’t start at the beginning',
        `A page doesn't open. Between your laptop and the database, there are eight links, and any of them could be the culprit. Most people start with the first one and work their way along. On average, that takes more than four tests, and on a bad day seven.

Begin in the middle instead. If the middle answers, the first half is fine, and you've ruled out four places with a single question. Halve again, and once more. Eight places need three questions. A thousand places would need just ten.`,
        columns('At first:8|After 1 test:4|After 2:2|After 3:1', '', 'Places that could be broken'),
      ),
      page(
        'Watch it shrink',
        `Here's a real run through those eight links. The arrow in your head should always point at the middle of what's left.`,
        walk(
          'Eight left=The page doesn’t open. The provider is in the middle, so that’s the first thing to ask.|Four left=The provider answers. So the cable, the Wi-Fi and your router are all fine.|Two left=The balancer doesn’t answer. The fault lies between the provider and there.|Found=The firewall does answer. So it’s the link between firewall and balancer.',
          (i) => strip('1|2|3|4|5|6|7|8', [[0, 1, 2, 3, 4, 5, 6, 7], [4, 5, 6, 7], [4, 5], [5]][i]),
        ),
      ),
    ],
    [
      page(
        'Questions that cost nothing',
        `The best tests don't even need a keyboard. “Do others have it, too?” rules out half the world in three seconds. If your neighbor has the same problem, it isn't your laptop. “Did it ever work?” decides whether you're looking for a fault or a missing setting.

The most valuable one is the third: “What has changed since then?” Networks rarely break by themselves. Somebody updated, moved, unplugged or tidied up something. And if a person says “nothing”, ask once more, in a friendly way.`,
        table(
          'Question,Yes,No/Do others have it?,look at what you share,look at your own desk/Did it ever work?,what has changed?,was it ever set up?/Only one website?,not your line,look closer to home/Only big files?,packet size,go on asking',
        ),
      ),
      page(
        'Half the network, from the bottom up',
        `You can also cut it in a different direction: not by place, but by layer. Each layer only works if the one below does.`,
        parts(
          'stack',
          'Content=Does the page say what it should? Ask with curl.|Port=Does the program let you in? Ask with curl or nc.|Name=Does the name lead to an address? Ask with dig.|Way=Do packets get to that address? Ask with ping, and find the spot with traceroute.|Address=Do you have one, and a router? Ask with ip.|Cable=Is the light on? Look. Really, go and look.',
        ),
      ),
    ],
    [
      page(
        'Write down what you know',
        `Under stress, people test the same thing three times and forget what came out. So keep a list: what you asked, what the answer was, and what you conclude. Three columns on paper are enough. If a colleague joins you after an hour, they don't have to start from zero.

It protects you from your own favorite theory, too. If you're sure it's the firewall, you'll only look for things that prove it. The fair question goes the other way around: which test would show that I'm *wrong*? Do that one first.`,
        story(
          'The page doesn’t open=Eight places left|The provider answers=Everything before it is fine|The balancer doesn’t=Two places left|The firewall answers=It’s the link behind it',
        ),
      ),
    ],
  ),
  1387: lesson(
    [
      page(
        'The test measures the test',
        `You pay for 1,000 megabits per second, and the test on your phone says 117. Is your provider cheating you? Perhaps. But first, look at what was tested: Wi-Fi through two walls, a server on another continent, one connection, three seconds, and somebody streaming a film next door.

A speed test finds the narrowest place on its whole way and prints the number. It doesn't say *which* place that was. If you want to know what your line can do, you have to make sure that nothing else is narrower.`,
        table(
          'What’s in the way,What you’ve really measured/Wi-Fi,the walls of your home/A server far away,the distance/One connection,its window/Three seconds,how fast TCP starts/Others are online,what they left you',
        ),
      ),
      page(
        'Bits, bytes and disappointment',
        `Lines are sold in megabits, and files are measured in megabytes. A byte has eight bits. That's behind a good part of all angry calls. Pick a line.`,
        dial(
          'Line',
          '50|100|250|1000|2000',
          (n) =>
            `A line with {} Mbit/s carries ${n / 8} megabytes per second at best. A game of 80 gigabytes takes at least ${n >= 1000 ? Math.round((80000 * 8) / n / 60) + ' minutes' : ((80000 * 8) / n / 3600).toFixed(1) + ' hours'}.`,
          (n) => columns(`Megabits:${n}|Megabytes:${n / 8}`, '', 'The same speed, twice'),
        ),
      ),
    ],
    [
      page(
        'Fast isn’t the same as quick',
        `The large number in the middle of the test is the one from the advertisement. For most of what you do, another one matters more, and it's often printed very small: how long does an answer take while the line is *busy*?

If that value jumps from 14 to 480 milliseconds as soon as somebody uploads photos, no gigabit helps. You already know the cause from unit 5: a buffer that's far too big. So always run the test twice, once on a quiet line, and once while something large is being uploaded.`,
        lengths(
          'Answer on a quiet line:14|While photos are uploading:480',
          ' ms',
          'The same line, half a minute later',
        ),
      ),
      page(
        'Five gigabytes, three ways',
        `One line with 1,000 megabits, and one file. All that changes is the way it's fetched. Start the race and see.`,
        race(
          'Over a cable:42|Over Wi-Fi:88|From far away:188',
          's',
          'The file has 5 GB. The far server is 150 ms away, and one connection has 4 MB on the road.',
        ),
      ),
    ],
    [
      page(
        'Measure like a scientist',
        `One number is an anecdote. Networks breathe: at eight in the evening, the whole street is online, and at four in the morning, nobody is. So measure at different times and write down how you did it. If you complain with ten values from a week, all over a cable, you'll be taken seriously. With one screenshot from your phone, you won't.

Inside your own network, you don't need the Internet for this at all. A program called iperf3 runs on two computers and measures only what's between them. If that's slow, the provider has nothing to do with it.`,
        cheat(
          'A fair speed test',
          'Cable: Wi-Fi is a different test|Alone: Nobody else on the line|Near: A server in your own country|Many connections: Eight or more, for at least ten seconds|Twice: Quiet, and while uploading|Often: Morning, evening, weekend',
        ),
      ),
    ],
  ),
  1388: lesson(
    [
      page(
        'Thirty percent, says the graph',
        `The graph on the wall shows a line that's 30% busy. Quiet, green, plenty of room. Still, the shop's servers complain every day about lost packets, and the two teams don't talk to each other anymore.

Both are right. The graph shows an average over five minutes. Within those five minutes, there are moments in which three servers send to the same place at full speed. They last a few thousandths of a second. The buffer runs over, packets fall on the floor, and before anybody can blink, everything's quiet again. These are called [[microbursts]].`,
        lines(
          'Load:31 30 32 31 29 30 31 32 30 31 30|Full:100 100 100 100 100 100 100 100 100 100 100',
          'One hour',
          '%',
        ),
      ),
      page(
        'Look closer',
        `It's the same second in all three pictures, with the same data in it. Only the length of time behind each bar changes.`,
        choose(
          'one second|50 milliseconds|one millisecond',
          [
            'With one bar for {}, everything’s fine: 32%.',
            'With one bar for {}, there’s a bump of 51%. Hm. Nothing to worry about, though.',
            'With one bar for {}, you see it: 270% of what the line can carry wants to get in. Only for five milliseconds, but that’s enough.',
          ],
          (i) =>
            columns(
              [
                'The whole second:32',
                'Bar 4:26|Bar 5:51|Bar 6:27|Bar 7:26|Bar 8:50',
                '211 ms:25|212 ms:264|213 ms:270|214 ms:267|215 ms:262|216 ms:266|217 ms:24',
              ][i],
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Too fast for the camera',
        `In 2017, researchers looked at the switches of a Facebook data center in steps of some millionths of a second. Most bursts were over in less than a fifth of a *thousandth* of a second. The usual tools ask each switch once every few minutes. That's like filming a hummingbird with one photo per day.

So don't look at the load alone. Every switch counts the packets it had to throw away. This number doesn't care how short the burst was. If it's growing, there are bursts, whatever the green graph says.`,
        term(
          'switch',
          `$ show interface 12 counters
load, 5 minutes      31%
packets out          9120443118
errors               0
dropped, no room     48211`,
          [4],
        ),
      ),
      page(
        'Averages are too polite',
        `The same goes for waiting times. Sort 100 answers by how long they took, and look at a certain place in the line. That's called a [[percentile]]. Move along the line.`,
        dial(
          'Percentile',
          '50|90|95|99|100',
          (n) => {
            const v = ({ 50: 9, 90: 14, 95: 22, 99: 210, 100: 890 } as Record<number, number>)[n]
            return `At place {}, an answer takes ${v} ms. ${n < 90 ? 'Half of them are faster. So far, it all looks lovely.' : n < 99 ? 'Still fine.' : n < 100 ? 'One in a hundred is this slow. A page with 100 parts nearly always catches one of them.' : 'That’s the unlucky one who writes you an email.'} The average of all is 21 ms.`
          },
          () => columns('50:9|90:14|95:22|99:210|100:890', ' ms', 'Place in the line'),
        ),
      ),
    ],
    [
      page(
        'What helps against spikes?',
        `A faster line helps, but not as much as you'd think. If a server can send at ten gigabits, it will, and the spike is only shorter. It's cheaper to round off the corners: many systems can spread out their packets instead of throwing everything onto the line at once. The amount stays the same, and the peak is gone.

Or you use what you know from unit 8: don't ask all forty servers at the same moment. And whatever you do, put a second line into your graph. Beside the average, show the highest value and the dropped packets. Otherwise, nobody will ever see that it got better.`,
        cheat(
          'Finding what’s too short to see',
          'Drops: Count them, they don’t lie|Average and maximum: Always show both|Percentiles: The 99th says more than the mean|Calm it down: Let senders spread out|Look closely: Milliseconds, only when you search',
        ),
      ),
    ],
  ),
  1389: lesson(
    [
      page(
        'Sawing off your own branch',
        `You're connected to a router 120 kilometers away, and you give it new firewall rules. You press Enter. The screen freezes. Slowly, you understand: the first rule drops everything, and “everything” includes you.

It happens to everyone in this job, once. Afterward, there are two kinds of people. Some become so afraid that they never change anything again, and that's dangerous, too. The others learn to work so that a mistake costs ten minutes and not a night on the highway.`,
        talk(
          'You: I’ve just tidied up the rules a little.|Colleague: And?|You: Can you lend me your car?',
        ),
      ),
      page(
        'A net under the tightrope',
        `Many routers can undo a change by themselves. On those from Juniper, it's called “commit confirmed”, and the time limit is ten minutes unless you say otherwise. Go through it.`,
        walk(
          'Set the clock=“Try this. If you don’t hear from me within ten minutes, go back.”|Change=The new rules are running. If all is well, you notice nothing.|Check=Open a *second* connection. The old one may still work although nobody new can get in.|Confirm=“It’s fine, keep it.” Now the clock stops.|Or do nothing=You’re locked out? Then get a coffee. In ten minutes, everything’s as it was.',
          (i) =>
            lanes(
              'You|Router',
              [
                '0>1 undo in 10 minutes',
                '0>1 new rules',
                '0>1 am I still in?',
                '0>1 keep it',
                '0>1x …|1 back to the old rules',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'First one, then ten, then all',
        `Suppose you have to change 300 branches. A script would do it in a minute, and a mistake would take a minute as well. So begin with a single one, preferably your own office. Wait a day. Then ten that are as different as possible. Then the rest, in groups.

This feels slow, and it costs a week. But it answers the one question that no plan can: what did we overlook? There's always something. The question is only whether one branch finds out, or 300 do.`,
        table(
          'Wave,Branches,Then wait/1,your own office,a day/2,ten very different ones,two days/3,a quarter,a day/4,the rest,and keep watching',
        ),
      ),
      page(
        'At night, or in the morning?',
        `Changes used to be made at three in the morning, when nobody's working. Many teams have moved away from that. Turn it over and see what you'd prefer.`,
        flip(
          'At three at night=Few people notice a mistake. But you’re tired, you’re alone, and the ones who could help are asleep. And faults that need traffic only show up at nine.',
          'At ten in the morning=Everyone’s awake, and you see at once if something is off. But if it goes wrong, all your customers notice. So only for small steps that you can undo in seconds.',
        ),
      ),
    ],
    [
      page(
        'Let someone else read it',
        `Most lockouts could've been prevented by a second pair of eyes. That works best if the settings of your network live in files, like a program. Then a change is a short list of lines: red for what goes, green for what comes. A colleague reads it, finds the “drop everything” in the first line, and saves you a trip.

It has another advantage. In a year, someone will ask why this rule is there. The file knows who added it, when, and with which words. You'll be surprised how often that person was you.`,
        cheat(
          'Before you press Enter',
          'Way back: How do I undo it, and how long does that take?|Clock: Does it undo itself if I’m locked out?|Second way in: Is there a door that doesn’t need this network?|Eyes: Who has read it besides me?|Check: How will I notice that it worked?|Small: Can I start with one?',
        ),
      ),
    ],
  ),
  1390: lesson(
    [
      page(
        'The tunnel in Baltimore',
        `On July 18, 2001, a freight train caught fire in a tunnel under Baltimore. It burned for days. Shortly afterward, the Internet got slow along the whole East Coast, because fiber cables ran through that tunnel, and they belonged to *several* providers.

Many a company had thought of everything and bought two lines from two different names. On paper, that was two of everything. Under the street, it was one hole with a train in it. This is called a [[shared risk]]: two things that look separate and break together.`,
        topo(
          'office You:0:0.5*|router Provider A:1:0|router Provider B:1:1|tree Tunnel:2:0.5|net Internet:3:0.5',
          'You-Provider A|You-Provider B|Provider A-Tunnelx|Provider B-Tunnelx|Tunnel-Internet~',
        ),
      ),
      page(
        'What the arithmetic promises',
        `A line that works 99.5% of the time sounds good. It's off for nearly two days a year. Now add more of the same kind, and suppose that they really have nothing to do with each other.`,
        dial(
          'Lines',
          '1|2|3',
          (n) =>
            `With {} ${n === 1 ? 'line' : 'lines'}, you’re offline for ${['', '44 hours', '13 minutes', '4 seconds'][n]} a year. ${n === 1 ? 'That’s a lot of phone calls.' : n === 2 ? 'What a difference, for one more line!' : 'Nobody reaches this in practice. Something else always gets in the way first.'}`,
          () => columns('1 line:2628|2 lines:13|3 lines:0.1', ' min', 'Minutes offline per year'),
        ),
      ),
    ],
    [
      page(
        'So why isn’t it that good?',
        `The calculation multiplies: one in 200 times one in 200. That's only right if the two failures don't know each other. An excavator doesn't care how many cables lie in its way. Neither does a power cut, a faulty update that goes to both routers, or a person who types the same mistake twice.

So a second line is only as good as it is *different*. Another provider, another trench, another side of the building, perhaps even another kind: fiber and radio. If you want to know for sure, ask for the map. Not for the name on the contract.`,
        venn('Line A', 'Trench', 'Line B'),
      ),
      page(
        'What do your two lines share?',
        `Go through the list for something you rely on. Most people find at least one thing they'd never thought of.`,
        parts(
          'grid',
          'The way=Both cables enter the building through the same wall, a hand’s width apart.|The power=Two routers, one socket. Or two sockets on the same fuse.|The program=Both run the same version and stumble over the same packet at the same second.|The settings=A change goes to both at once, mistake included.|The person=Only one person knows how to switch over, and that person’s on vacation.',
        ),
      ),
    ],
    [
      page(
        'A spare that nobody has tried',
        `The saddest outages are those where a spare was there. It just didn't start. The certificate had expired, the battery was dead, a cable had been borrowed two years ago and never brought back. As long as nobody needs it, nobody notices.

There's only one cure. Switch over on purpose, on an ordinary Tuesday, with everybody watching. If you're afraid to, that tells you something. It's even better if both lines are in use every day, each at less than half. Then you'll know that the second one works, because it already does.`,
        cheat(
          'Two of everything?',
          'Different: Another way, provider, socket, version|Automatic: People take 40 minutes, routers take seconds|Tested: Pull the plug once a month|Half full: Each one must carry everything alone|Enough: What does an hour offline really cost?',
        ),
      ),
    ],
  ),
  1391: lesson(
    [
      page(
        'When the crowd isn’t real',
        `Your shop isn't broken, and nobody has broken in. It's only that there's a crowd at the door, thousands deep, and no one in it wants to buy anything. The real customers are somewhere behind them. This is a [[denial of service]], and the crowd consists of cameras, routers and set-top boxes that have been taken over without their owners noticing.

The size is hard to imagine. In December 2025, one such wave reached 31.4 terabits per second. It was stopped automatically, spread over data centers in hundreds of cities. A single one couldn't have done it.`,
        lengths(
          'A very fast home line:1|A large company’s line:100|The wave of December 2025:31400',
          ' gigabits',
          'Per second',
        ),
      ),
      page(
        'Three places that can fill up',
        `Not every flood is the same. Each kind aims at another narrow spot, and what helps in one place does nothing in another.`,
        parts(
          'row',
          'The line=Sheer mass. The cable into your building is full. Nothing you do inside can help anymore.|The guest list=Many say hello and never go on. Your system keeps a place free for each, until the list is full.|The server=Each one asks for something expensive, such as a search. A few thousand of those are enough.',
        ),
      ),
    ],
    [
      page(
        'Don’t write anything down yet',
        `When somebody says hello, a server normally writes down that a conversation has begun and waits for the reply. Fake guests give fake addresses, so the reply never comes. When this became a plague in 1996, someone had a beautiful idea. Don't write anything down!

Instead, the server hides everything it would have noted in the number that it sends back anyway. A real guest repeats this number in the next message. The server recalculates it, sees that it fits, and only then reserves a place. These are [[SYN cookies]]. The guest carries the server's notebook.`,
        lanes(
          'Guest|Server',
          '0>1 hello|1 calculates a number|1>0 hello, number 7f3a|0>1 thanks, 7f3a|1 fits! come in',
        ),
      ),
      page(
        'Which wall for which water?',
        `There are three kinds of waves, and three kinds of walls. Pick one, and see which of the doors it protects.`,
        choose(
          'Fewer requests per address|SYN cookies|A filter far away',
          [
            '{}: good against bots that ask for a lot. But a school with 900 pupils has one address, too. Set it too low, and you lock them out.',
            '{}: good against a full guest list, and they cost nearly nothing. Most systems switch them on by themselves.',
            '{}: the only thing that helps against a full line. A large provider spreads the flood over the whole world and only lets the clean part through.',
          ],
          (i) =>
            table(
              [
                'Place,Helps?/line,no/guest list,no/server,yes',
                'Place,Helps?/line,no/guest list,yes/server,no',
                'Place,Helps?/line,yes/guest list,yes/server,partly',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Prepare on a quiet day',
        `In the middle of a flood is a bad time to look for a phone number. The filter far away has to be arranged beforehand, because your address has to be moved there, and that takes days on paper. Find out what your provider does by itself, and what it only does if you call.

It also helps to know what your normal day looks like. How many requests, from where, for what? If you don't know that, you can't tell a flood from a good article about your shop. Both begin with a steep line. Only one of them is bad news.`,
        cheat(
          'Ready for the flood',
          'Know your normal: Requests, countries, pages|Phone numbers: Provider and filter service, on paper|Own address: Keep it secret behind the filter|Simple page: One that costs nothing to serve|Practice: Who decides, and who calls whom?',
        ),
      ),
    ],
  ),
  1392: lesson(
    [
      page(
        'The morning Canada went quiet',
        `On July 8, 2022, at 4:45 in the morning, a team at the Canadian provider Rogers was working on step six of a plan with seven steps. They removed a filter on some routers. From one second to the next, those routers learned about far more routes than they could hold, and the heart of the network collapsed.

Over 12 million people were without phone or Internet, many for the whole day. And the people who were supposed to fix it couldn't get in at first. Their own way to the routers led through the network that had just gone down.`,
        table(
          'Before,After/A filter at the edge,no filter/A few routes,far too many/Routers have room,out of memory/The team can log in,locked out as well',
        ),
      ),
      page(
        'Your first ten minutes',
        `Your phone rings at ten past three. You're half asleep, and the wish to do *something* is enormous. Here's an order that has proven itself.`,
        walk(
          'Look=Is it real, and how big is it? One minute. Who’s affected, and since when?|Tell=One sentence to everybody: we know, we’re on it, next news in 15 minutes. Now they stop calling you.|Ask=What changed shortly before? In most cases, that’s already the answer.|Undo=Take it back, even if you don’t know yet why it was wrong.|Watch=Is it really better? Look at the graphs, not at your hopes.',
          (i) => strip('look|tell|ask|undo|watch', [i], '1 min|2 min|2 min|3 min|2 min'),
        ),
      ),
    ],
    [
      page(
        'Stop the bleeding first',
        `Engineers want to understand. That's a wonderful quality, except at ten past three. While you're searching for the cause, the shop is closed. So undo first and understand later. The cause won't run away. It's in the recordings, the logs and the change list, and it'll still be there after breakfast.

Careful with the big hammer, though. “Just restart everything” feels like progress. But if the routers fall over because of too many routes, they'll learn them all again and fall over again, and you've lost twenty minutes and all traces.`,
        lengths(
          'Understand first, then repair:180|Undo first, then understand:15',
          ' min',
          'How long the shop is closed',
        ),
      ),
      page(
        'Two jobs, two people',
        `Nobody can repair and explain at the same time. So as soon as there are two of you awake, split up the work.`,
        flip(
          'The one who repairs=Looks, thinks, types. Says out loud what they’re about to do before doing it. Is spoken to by one person only.',
          'The one who talks=Answers the boss, writes the news every 15 minutes, keeps the time, and writes down what was tried. Never touches a router.',
        ),
      ),
    ],
    [
      page(
        'The morning after',
        `The worst question on the next day is “Who did it?” It teaches people to hide mistakes. Better ones are: why was it possible at all? Why didn't we notice sooner? What would have made it harmless? The person who pressed the button usually knows the most. They'll only talk if nobody's looking for a culprit.

And with this, you've gone the whole way, from voltage on a wire to a phone call at night. Every layer was somebody's good idea, and every one can break. You now know where to look, and what to do first. Sleep well.`,
        cheat(
          'After the outage',
          'What happened: Minute by minute, without names|What helped: Do more of that|What slowed us down: Missing keys, old lists, a dead phone|One change: That makes this kind of fault harmless|A date: When do we check that it’s done?',
        ),
      ),
    ],
  ),
}
