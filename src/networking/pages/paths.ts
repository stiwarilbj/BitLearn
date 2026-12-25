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
  topo,
  columns,
  table,
  talk,
  lines,
  formula,
  lengths,
  steps,
} from '../../read/model.ts'

export default {
  1345: lesson(
    [
      page(
        'A sign at every corner',
        `A router doesn't know the way to the library. It only knows which neighbor is a bit closer. That's a signpost, not a map: “Library, this way.” The next router has a sign of its own, and so on, until somebody says “it's right here”.

In a small network, people put up these signs by hand. Four routers, a few lines each, done in an evening. And it works for years, as long as nothing changes.`,
        topo('laptop Ana:0:0*|router A:1:0|router B:2:0|server Library:3:0*', 'Ana>A*|A>B*|B>Library*'),
      ),
      page(
        'What signs can do wrong',
        `A single sign is simple. Trouble comes from how they fit together, because no router knows what the others have written on theirs. There are four classic cases.`,
        parts(
          'grid',
          'Missing=The router has no line for this destination. It throws the packet away and usually says so.|In a circle=A points to B, and B points to A. The packet goes back and forth until its lives are used up.|Into nowhere=The street behind the sign is closed. The sign stays up and keeps sending packets there.|One way only=The way there is right, and nobody thought of the way back.',
        ),
      ),
    ],
    [
      page(
        'The answer has to come home',
        `The last one catches nearly everybody once. You set up the way to the library, send a request, and nothing comes back. Is the way wrong?

It's fine. The request arrived. But the library's answer is a new packet with a new destination, namely you. It needs signs of its own, in the other direction. So always check both ways, and if you can, watch at the far end whether anything comes in.`,
        topo(
          'laptop Ana:0:1*|router A:1:0|router B:2:0|server Library:3:1*|router C:1.5:2',
          'Ana>A*|A>B*|B>Library*|Library>C:no sign for Ana x|C-Ana~',
        ),
      ),
      page(
        'Why not write everything by hand?',
        `Count the lines. Every router needs one for every destination, and if a single street closes, many of them are wrong at once.`,
        dial(
          'Routers',
          '4|10|50|200',
          (n) =>
            `With {} routers, there are ${(n * (n - 1)).toLocaleString('en-US')} lines to write. ${n < 5 ? 'That’s an evening.' : n < 20 ? 'That’s a week, with mistakes.' : 'No human keeps that right.'}`,
          (n) => columns(`Routers:${n}|Signs:${n * (n - 1)}`),
        ),
      ),
    ],
    [
      page(
        'Where signs by hand are still best',
        `Handwritten signs haven't died out. If there's only one way anyway, as in your home, one line is enough: everything goes out here. It never changes, it can't be fooled, and it needs no computing.

For everything with two or more ways, the routers should work it out themselves. How they do that without anybody in charge is what the next lessons are about.`,
        cheat(
          'Signs by hand',
          'Good for: One way out, small networks, special cases|Bad for: Detours, because nobody turns the sign|Always check: There and back|Circle: Two signs that point at each other',
        ),
      ),
    ],
  ),
  1346: lesson(
    [
      page(
        'Nobody has a map',
        `Imagine a country without maps. In each town, there's a list on the door of the town hall: so many hours to every other town. How does it get there? The mayor asks the neighbors, “How far is it from you?” and adds the hour to the neighbor's town. The best offer goes on the list.

That's all it takes. Routers do the same and call it [[distance vector]]. The first computer networks around 1970 worked this way.`,
        talk(
          'Lyon: How far is it to Ulm from your place?|Bern: One hop.|Nice: Four, I think.|Lyon: Then it’s two for me, through Bern.',
        ),
      ),
      page(
        'The knowledge spreads in rounds',
        `At the start, each town knows only itself. In every round, all of them read out their lists to their neighbors.`,
        walk(
          'Start=Bern only knows Bern.|Round 1=Now it knows its direct neighbors: Ulm, Graz and Lyon.|Round 2=The neighbors have learned something as well, and pass it on. Rome and Nice appear.|Done=After as many rounds as the longest way has hops, all lists are complete.',
          (i) =>
            topo(
              `router Ulm:0:1${i > 0 ? '*' : ''}|router Bern:1:0*|router Graz:1:2${i > 0 ? '*' : ''}|router Lyon:2:0${i > 0 ? '*' : ''}|router Rome:2:2${i > 1 ? '*' : ''}|router Nice:3:1${i > 1 ? '*' : ''}`,
              'Ulm-Bern|Ulm-Graz|Bern-Lyon|Graz-Rome|Lyon-Nice|Rome-Nice|Bern-Graz',
            ),
        ),
      ),
    ],
    [
      page(
        'Simple, and it repairs itself',
        `There's something beautiful about this. No town has to know the whole country. No one's in charge, and new towns just start talking. If a road closes, its two ends notice, their lists change, and the news travels on from neighbor to neighbor.

The price is trust. Each town believes what its neighbors say without knowing *why* they say it. Usually, that's fine. In the next lesson, it isn't.`,
        table('To,Hops,Through/Ulm,2,Bern/Graz,2,Bern/Rome,2,Nice/Nice,1,direct'),
      ),
      page(
        'How often should they talk?',
        `Lists aren't free, since they take up line and computing time. Older routers read theirs out every 30 seconds. Is that often enough?`,
        choose('every second|every 30 seconds|only when something changes', [
          'Talking {}, they notice a closed road quickly. A large network would be busy with nothing but lists.',
          'Talking {}, the lines stay free. But news needs up to 30 seconds per hop, so ten hops take minutes.',
          'Talking {}, they’re both quiet and fast. Then a short “I’m still here” is needed, so that silence means something.',
        ]),
      ),
    ],
    [
      page(
        'The idea is still in use',
        `You'd think that something this simple would be a thing of the past. But the largest network of all, the Internet itself, finds its ways by asking neighbors. The lists there contain a bit more: not just how far it is, but the whole chain of networks on the way.

That one addition solves the problem that you're about to see. Remember it.`,
        cheat(
          'Asking the neighbors',
          'Knows: Distance and next hop, but no map|Learns: From lists of the direct neighbors|Speed: One hop per round|Strength: Little memory, little computing|Weakness: Believes rumors',
        ),
      ),
    ],
  ),
  1347: lesson(
    [
      page(
        'Good news runs, bad news crawls',
        `Three routers stand in a row. The first one, A, has the library right next to it. B is two hops away, and C is three. Now an excavator cuts the library's cable.

A knows it at once. But before A can say anything, B speaks up as always: “I know a way to the library, two hops!” That's true, or it was. B just doesn't mention that this way leads through A.`,
        topo('server Library:0:0|router A:1:0*|router B:2:0|router C:3:0', 'Library-Ax|A-B|B-C'),
      ),
      page(
        'They talk each other into it',
        `A thinks: great, then I'll go through B, which makes three hops. B hears that A now needs three, so B itself needs four. And so it goes on. The distance grows, and no one notices that they're all talking about nothing.`,
        dial(
          'Round',
          '0|1|2|3|6|12',
          (n) => {
            const a = n ? (n % 2 ? n + 2 : n + 1) : 0,
              b = n ? (n % 2 ? n + 1 : n + 2) : 2
            return n
              ? `After {} ${n === 1 ? 'round' : 'rounds'}, A believes in ${a} hops, and B in ${b}. Packets for the library run back and forth between them.`
              : 'In round {}, A has just lost the cable. B still believes in 2 hops.'
          },
          (n) =>
            columns(
              n
                ? `A:${n % 2 ? n + 2 : n + 1}|B:${n % 2 ? n + 1 : n + 2}|C:${n % 2 ? n + 2 : n + 3}`
                : 'A:0|B:2|C:3',
              ' hops',
            ),
        ),
      ),
    ],
    [
      page(
        'Somebody has to call it infinity',
        `The first help is crude. The routers agree that 16 hops mean “unreachable”. Now the rumor ends after 16 instead of never. But the number cuts both ways: no network that uses it can be larger than 15 hops.

You'll find such emergency exits everywhere in networks. They don't fix the cause. They make sure that it's over at some point.`,
        lines(
          'A:1 16 3 5 5 7 7 9 9 11 11 13 13 15 16 16|B:2 2 4 4 6 6 8 8 10 10 12 12 14 14 15 16',
          'Rounds',
          'Hops',
        ),
      ),
      page(
        'Don’t tell me what you heard from me',
        `The second help is smarter. B learned its way *from A*. So it should never offer that way *to A*. With this rule, the bad news arrives in one round per hop, just like good news.

It doesn't help in every case. If three routers form a triangle, the rumor can go around the outside.`,
        flip(
          'Without the rule=A: I’ve lost the library. B: I know a way! A: Wonderful, then I’ll go through you.',
          'With the rule=A: I’ve lost the library. B has nothing to offer, since its way came from A. Now B has lost it, too.',
        ),
      ),
    ],
    [
      page(
        'What the Internet does',
        `A list that says only “five hops” can't tell you whether you're part of the way yourself. A list with the *whole* way can. If B says “library, through A”, then A sees its own name in it and throws the offer away.

This is what networks on the Internet tell each other, and it's the reason why nobody there has to count to 16. The rule behind it is useful far beyond networks. Don't only ask how good an offer is. Ask where it comes from.`,
        compare(
          'Distance only: Library, 2 hops=You can’t tell that the way leads through yourself.',
          'Whole way: Library, through B, A=You find your own name and ignore it.',
        ),
      ),
    ],
  ),
  1348: lesson(
    [
      page(
        'Give everybody the same map',
        `Asking neighbors has a weak spot, because nobody sees the whole picture. The other school of thought turns it around. Each town reports only what it knows for certain, namely its own roads and how long they are. This report goes to everybody, unchanged.

Once all reports are in, each one can draw the complete map and find the best ways by itself. That's called [[link state]]. Most company and provider networks work like this today.`,
        table(
          'From,Roads/Ulm,Bern 3 km and Graz 5 km/Bern,Ulm 3 and Lyon 4 and Graz 1/Lyon,Bern 4 and Nice 6',
        ),
      ),
      page(
        'Flooding, but with a memory',
        `How does a report reach everybody? Each router passes it on to all its neighbors. That sounds like the endless shout from unit 2. The difference is that every report has a number.`,
        walk(
          'New=Bern writes report number 8: “My road to Lyon is closed.”|Pass on=The neighbors get it. They don’t know number 8 yet, so they store it and pass it on.|Seen before=Graz gets the same report a second time, from the other side. It already has number 8 and drops it.|Everywhere=After a few milliseconds, everybody has it, and it’s quiet.',
        ),
      ),
    ],
    [
      page(
        'Twenty minutes in a café',
        `With the map in hand, one question is left: what's the shortest way to each place? In 1956, Edsger Dijkstra sat on a café terrace in Amsterdam and thought about it, without pen or paper. The method was ready in about twenty minutes. It's still in every router and every navigation app.

The idea is to always look at the nearest place that isn't certain yet. No detour can make it shorter, because every detour already starts further away. So it's certain now, and you go on from there.`,
        steps(
          'Start: 0 km|Look at all places next to the certain ones|The nearest one is certain|Repeat until none are left',
        ),
      ),
      page(
        'Two schools, side by side',
        `Neither one is better at everything. It depends on who runs the network, how large it is, and how much the towns want to tell each other.`,
        flip(
          'Ask the neighbors=Little memory, little computing. You don’t have to reveal your roads to strangers. After a failure, it can take a while, and rumors are possible.',
          'Everybody has the map=Detours are found in well under a second. But everybody has to trust everybody, and with ten thousand routers, the map gets heavy.',
          talk('Lyon: How far to Ulm?|Bern: One hop.'),
          topo('router Ulm:0:0*|router Bern:1:0*|router Lyon:2:0*', 'Ulm-Bern:3 km*|Bern-Lyon:4 km*'),
        ),
      ),
    ],
    [
      page(
        'Everybody has to have the same map',
        `The method has one condition. If two routers have different maps, their signs may point at each other, and you're back in the circle. For a moment after each change, that's exactly the case. Such tiny loops last for milliseconds, and the lives of the packets catch them.

It's a good example of a general rule. When many decide for themselves, they don't have to be clever as much as they have to know the *same* thing.`,
        cheat(
          'A map for everybody',
          'Report: Only your own roads, with a number|Flood: To everybody, but each number once|Calculate: Each one by itself, the nearest first|Condition: The same map everywhere|Used in: Companies, providers, data centers',
        ),
      ),
    ],
  ),
  1349: lesson(
    [
      page(
        'Short isn’t always good',
        `The shortest way from Ulm to Nice has three hops. One of them is an old line with a tenth of the speed. A detour with four fast hops would be better. So a router shouldn't count hops. It should add up *costs*, and somebody has to say what each road costs.

A common start is speed. A line with 100 gigabits costs 1, one with 10 gigabits costs 10. From then on, the math does what you'd do by feeling.`,
        topo(
          'router Ulm:0:1*|router Bern:1:0|router Lyon:2:0|router Nice:3:1*|router Graz:1:2|router Rome:2:2',
          'Ulm-Bern:1|Bern-Lyon:10|Lyon-Nice:1|Ulm-Graz:1*|Graz-Rome:1*|Rome-Nice:1*',
        ),
      ),
      page(
        'Everybody takes the same best road',
        `Now something happens that you know from navigation apps. If everybody is sent along the best road, it isn't the best one anymore. The other one stays empty.`,
        race(
          'Best road, all cars:52|Second best, empty:31',
          'ms',
          'The full road is the slower one now, although it’s shorter.',
        ),
      ),
    ],
    [
      page(
        'Raise a price, and the traffic moves',
        `Costs are only numbers, and you may set them as you like. If a road is too full, make it more expensive on the map. Some trips now find another way cheaper and switch over. You've shifted traffic without touching a cable.

But be careful. The number applies to *all* trips that use this road. Raise it a bit too much, and everybody moves at once, and the next road is overloaded.`,
        columns(
          'Cost 1:130|Cost 2:80|Cost 4:110',
          '%',
          'Load of the busiest road for three different prices',
        ),
      ),
      page(
        'What to look at before you turn a number',
        `People who plan networks do this with care, because every change is felt within a second, everywhere. These are the questions they ask first.`,
        parts(
          'stack',
          'Who moves?=Which trips will find a new way, and how much traffic is that?|Where to?=Is there enough room on their new road?|If one fails?=Does it still work if any single road closes?|Back again?=Can you undo it with one line if it goes wrong?',
        ),
      ),
    ],
    [
      page(
        'Leave some space',
        `A network whose roads are 90% full works well, until one of them closes. Then its traffic goes to the others, and they have 10% to spare. That's why the big lines are often only half full. It looks like waste and is the price of nobody noticing a failure.

A plan isn't good if it works today. It's good if it works on the day a road is missing.`,
        lengths(
          'Usual load:45|With one road closed:88|What fits:100',
          '%',
          'Half empty is just right, if you count the bad day.',
        ),
      ),
    ],
  ),
  1350: lesson(
    [
      page(
        'Four roads, all the same length',
        `In large networks, there's rarely just one best way. Between two halls of a data center, there may be four, or sixteen, all equally long. It would be a shame to use one and leave the others empty.

So the router takes them all in turn. But who goes where? You'd probably deal the packets out like cards, one here, one there. That's the most even way, and it causes trouble.`,
        topo(
          'server Shop:0:1.5*|switch S1:1.5:0|switch S2:1.5:1|switch S3:1.5:2|switch S4:1.5:3|server Data:3:1.5*',
          'Shop-S1|Shop-S2|Shop-S3|Shop-S4|S1-Data|S2-Data|S3-Data|S4-Data',
        ),
      ),
      page(
        'Overtaking confuses everybody',
        `Four roads of the same length are never equally fast at each moment. If the packets of one connection are spread over all of them, some overtake others.`,
        walk(
          'Send=Packets 1, 2, 3 and 4 leave in order, each on another road.|Overtake=The road of packet 1 is a bit full. The others arrive first.|Misread=The receiver sees 2, 3, 4 and reports three times that 1 is missing.|Slow down=The sender believes in a loss, sends 1 again and halves its speed. Nothing was ever lost.',
        ),
      ),
    ],
    [
      page(
        'Friends stay together',
        `The solution is that all packets of a connection take the same road. To find out which one, the router puts both addresses and both port numbers into a small calculation, a hash, and gets a number from 1 to 4. The same connection always gets the same number, and different ones are scattered as if by dice.

Nobody has to remember anything. Even after a restart, the same calculation gives the same answer.`,
        formula('addresses + ports:of one connection|→|hash:mix them up|→|road 3:the same each time'),
      ),
      page(
        'Dice need many throws',
        `With a few connections, chance isn't fair, and one road may get twice as many as another. With many, it evens out, just like with real dice.`,
        dial(
          'Connections',
          '4|20|100|1000',
          (n) =>
            `With {} connections, the fullest of four roads carries about ${{ 4: 'twice', 20: 'one and a half times', 100: '1.2 times', 1000: '1.06 times' }[n]} its fair share.`,
          (n) =>
            columns(
              {
                4: 'One:50|Two:25|Three:25|Four:0',
                20: 'One:37|Two:27|Three:20|Four:16',
                100: 'One:30|Two:26|Three:23|Four:21',
                1000: 'One:26|Two:25|Three:25|Four:24',
              }[n]!,
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Mice and elephants',
        `Most connections are mice: a click, a chat message, gone. A few are elephants, such as a nightly backup or the training of an AI model. A hash can't cut an elephant into pieces. If two of them land on the same road, it's full while the one next to it is idle.

That's why data centers for AI use other methods. They cut up the big transfers after all and give the receiver the job of putting them in order.`,
        cheat(
          'Several equal roads',
          'By connection: Keeps the order, not always even|By packet: Even, but things arrive mixed up|Many small ones: Chance does the work|A few huge ones: Chance fails. Split them or steer them|A new road: Many connections move, so do it at a quiet hour',
        ),
      ),
    ],
  ),
  1351: lesson(
    [
      page(
        'Between companies, it’s about money',
        `Inside your own network, the shortest way wins. Between networks, another question comes first: who pays? The Internet consists of about 80,000 independent networks, and each one is a business, a university or an agency.

There are only two kinds of relationships, more or less. Either one pays the other for being connected to the rest of the world. Or both are about equal, exchange traffic directly, and nobody pays.`,
        topo(
          'net Big A:0:0|net Big B:2:0|office Friend:0:1.6|router You:1:0.8*|shop Customer:2:1.6',
          'You-Big A:you pay|You-Big B:you pay|You-Friend:free|You-Customer:pays you*',
        ),
      ),
      page(
        'Telling is inviting',
        `Networks tell their neighbors which destinations can be reached through them. This protocol is called [[BGP]]. If you tell somebody “I know the way to X”, you're inviting them to send you their traffic for X. So think about who should hear what.`,
        choose('your customer|a friend|a provider', [
          'You learned a route from {}? Tell everybody. The customer pays you for being reachable.',
          'You learned a route from {}? Tell your customers. The other providers shouldn’t hear about it, or you’d carry their traffic for free.',
          'You learned a route from {}? Tell your customers, and nobody else. You’re paying for this line.',
        ]),
      ),
    ],
    [
      page(
        'A valley nobody should walk through',
        `Think of the networks as a landscape. Customers are down below, and big providers are up on the mountains. Healthy traffic climbs up, perhaps crosses one bridge at the top, and comes down again.

What should never happen is a way that goes down through a small network and up again. The small network would pay both sides for carrying strangers. If it happens anyway, somebody has told too much. That's called a [[route leak]].`,
        topo(
          'net Big A:0.6:0|net Big B:2.4:0|router You:1.5:1.2*|shop Customer:1.5:2.2',
          'Big A>You:90 Gbit/s x|You>Big B:90 Gbit/s x|You-Customer',
        ),
      ),
      page(
        'The metal company that was the Internet',
        `On June 24, 2019, parts of the Internet took a remarkable detour for about two hours. They went through the connection of a metal company in Pennsylvania.`,
        walk(
          'A small provider=It used a tool that split large blocks into smaller ones, for internal use only.|A customer=The metal company received these routes and passed them on to its second provider.|A giant=That one was among the largest in the world. It checked nothing and told everybody.|Everybody=More exact routes win. So the traffic for thousands of networks headed for one small line.|Two hours=It was over when the engineers finally reached each other, and the small provider stopped passing the routes on.',
        ),
      ),
    ],
    [
      page(
        'Trust, but filter',
        `The mistake was small, and it became big because nobody stood in its way. Three simple measures would each have stopped it. Accept only the routes from a customer that belong to that customer. Hang up if somebody suddenly sends a hundred times as many as usual. And check the signature that says who may announce a block.

The Internet has no headquarters that does this for you. Every network protects its neighbors, or it doesn't.`,
        cheat(
          'Good manners between networks',
          'Customer: Tell everybody about it|Friend or provider: Tell only your customers|Filter: Accept only what belongs to them|Limit: Too many routes at once? Hang up|Signature: Is this network allowed to say that?',
        ),
      ),
    ],
  ),
  1352: lesson(
    [
      page(
        'A ring around the city',
        `A city connects its hospital, its fire stations and the emergency call center. The cable forms a ring, since a ring is the cheapest way to have two routes everywhere. If somebody cuts it with an excavator, the traffic goes the other way around.

That's the promise. The question for this lesson is how long it takes. During an emergency call, two seconds of silence are an eternity.`,
        topo(
          'phone 911:0:0*|router North:1:0|factory Hospital:2:0*|router South:0:1|router River:1:1|router Park:2:1',
          '911-North*|North-Hospitalx|Hospital-Park*|Park-River*|River-South*|South-911*',
        ),
      ),
      page(
        'Four things that take time',
        `A failure isn't one moment. Four things have to happen in order, and each of them has its own way of being faster.`,
        parts(
          'row',
          'Notice=Is the neighbor still there? This usually takes the longest.|Tell=The news has to reach everybody.|Think=Each router works out the new ways.|Turn=The new signs have to be written into the hardware.',
        ),
      ),
    ],
    [
      page(
        'Are you still there?',
        `If a cable is cut, the light goes out, and both ends know within milliseconds. But sometimes a device freezes while its light stays on. Then only silence gives it away.

So the neighbors greet each other at fixed intervals. If several greetings in a row are missing, the line counts as dead. Short intervals notice more quickly. They also panic more easily, for example when a busy router is a bit late once.`,
        table(
          'Greeting,Missed,Notices after/every 1000 ms,3,3 seconds/every 200 ms,3,600 ms/every 30 ms,3,90 ms/every 10 ms,2,20 ms and false alarms',
        ),
      ),
      page(
        'Think before it happens',
        `Three of the four steps can be done in advance. Each router works out for every line: if this one fails, I'll take that one. The detour lies ready in the drawer.`,
        race(
          'Work it out then:115|From the drawer:5',
          'ms',
          'From noticing the failure until packets take the detour',
        ),
      ),
    ],
    [
      page(
        'Which number would you promise?',
        `Many providers promise that a ring switches within 50 milliseconds. On the phone, nobody hears that. It's possible because light, greetings and drawers work together.

If you plan something like this, don't begin with the technology. Ask first what a person at the other end can bear. For a movie, five seconds are no problem. For an emergency call, one lost word may be the street name. And then test it. Pull the plug yourself, on a quiet Sunday, before the excavator does.`,
        cheat(
          'A network that heals',
          'Two ways: Really separate, not in the same trench|Notice: Light for cuts, greetings for frozen devices|Prepare: Work out the detour in advance|Calm: Better three missed greetings than one|Test: Pull the plug yourself',
        ),
      ),
    ],
  ),
}
