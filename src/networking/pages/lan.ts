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
  talk,
  topo,
  columns,
  header,
  anatomy,
  table,
  links,
  ladder,
  term,
  panel,
  story,
  tiles,
  waffle,
  labels,
} from '../../read/model.ts'

export default {
  1329: lesson(
    [
      page(
        'A cable through the whole building',
        `In May 1973, Bob Metcalfe had a problem at a research lab in California. There were hundreds of new computers on the way, all in one building, and one printer that everybody wanted. So Metcalfe wrote a memo. Lay a single cable past every desk, it said, and let everybody talk on it.

The name on the memo was Ethernet. There's no center and nobody in charge. Whatever one computer sends, all the others hear.`,
        topo(
          'laptop Ana:0:0|laptop Ben:1:0*|laptop Cleo:2:0|printer Printer:3:0',
          'Ana-Ben|Ben-Cleo*|Cleo-Printer*',
        ),
      ),
      page(
        'Manners at a dinner table',
        `Ten people at one table manage without a chairperson, because they follow a few rules. Ethernet uses the same ones. Go through them.`,
        walk(
          'Listen=Is somebody talking? Then wait.|Talk=It’s quiet, so you begin.|Crash=Somebody else began at the same moment. Both notice it at once.|Stop=Both fall silent. Nobody finishes a sentence that can’t be understood.|Wait=Each waits for a random moment, and one of them is first.',
        ),
      ),
    ],
    [
      page(
        'How much do manners bring?',
        `The idea had a rougher ancestor. In 1971, the University of Hawaii connected its islands by radio, and there, everybody simply talked. If no answer came, they tried again. With many users, at most 18% of the airtime carried something useful. The rest was silence and crashes.

Each rule from the last page makes the shared line better. Together, they use nearly all of it.`,
        columns(
          'Just talk:18|Listen first:64|Listen and stop:88',
          '%',
          'of the line is useful when many want to talk',
        ),
      ),
      page(
        'Why the wait has to be random',
        `If both waited for the same time, they'd crash again, and again. So each one picks a waiting time by chance. And because nobody knows how many others are waiting, the range doubles after every crash.

That's called [[backoff]]. You'll meet it again in web servers, in phones, and in unit 7 of this course.`,
        dial(
          'Crashes in a row',
          '1|2|3|4|5',
          (n) =>
            `After {} ${n === 1 ? 'crash' : 'crashes'}, each picks one of ${2 ** n} waiting times. The chance that two of them pick the same one is ${n === 1 ? 'one half' : `1 in ${2 ** n}`}.`,
          (n) =>
            waffle(`Same again:${Math.round(100 / 2 ** n)}|Different:${100 - Math.round(100 / 2 ** n)}`),
        ),
      ),
    ],
    [
      page(
        'The cable is gone, the problem isn’t',
        `Today, every desk has a cable of its own. It ends in a box called a switch, and nobody crashes into anybody. You'll build one in a moment.

In the air, though, everything is still like in 1973. All devices share one channel, listen before they talk, and wait at random. When the Wi-Fi in a full lecture hall crawls, you're watching a dinner table with three hundred guests.`,
        compare(
          'Shared: One cable, or the air=Everybody hears everybody. Only one can talk at a time.',
          'Your own: A cable to the switch=You talk whenever you like. The switch sorts it out.',
        ),
      ),
    ],
  ),
  1330: lesson(
    [
      page(
        'An envelope for the next room',
        `On a shared cable, a message needs a name on it, or nobody knows who it's for. So your computer puts every piece of data into a [[frame]]. In front stands who should get it, who sent it, and what's inside. A checksum follows at the end.

This envelope only counts inside your own network. At the first router, it's thrown away, and the contents get a new one.`,
        header('To:6!|From:6!|Type:2|Contents:1500|Checksum:4'),
      ),
      page(
        'Field by field',
        `The order isn't an accident. Tap the fields, and think of a switch that reads them as they come in, one byte after the other.`,
        parts(
          'row',
          'To=First, so that a switch can look for the right socket before the rest has arrived.|From=The sender. Whoever answers copies it into the “To” of the reply.|Type=What’s inside: an IP packet, a question, or something else.|Contents=From 46 to 1,500 bytes.|Checksum=Last, because it can only be calculated once everything else has gone out.',
        ),
      ),
    ],
    [
      page(
        'A name that comes from the factory',
        `Where does a network card get its address? The maker writes it into the hardware. The first half says who built it, and the second half is a running number. It's called a [[MAC address]].

That was handy for stores that wanted to recognize your phone each time you walked in. Since 2020, phones therefore make up a different address for each Wi-Fi network. The factory address stays private.`,
        anatomy('3c 22 fb:the maker|10 4e 05:this card'),
      ),
      page(
        'A lot of paper for one letter',
        `The envelope always costs the same: 18 bytes, plus a short pause between two frames. Whether that matters depends on how much you put inside.`,
        dial(
          'Bytes of contents',
          '1|50|*200|1500',
          (n) => {
            const wire = Math.max(46, n) + 38
            return `To send {} ${n === 1 ? 'byte' : 'bytes'}, ${wire.toLocaleString('en-US')} bytes go over the cable. So ${n / wire > 0.9 ? Math.round((1000 * n) / wire) / 10 : Math.max(1, Math.round((100 * n) / wire))}% of it is your message.`
          },
          (n) => {
            const s = Math.max(1, Math.round((100 * n) / (Math.max(46, n) + 38)))
            return waffle(`Message:${s}|Envelope and filling:${100 - s}`)
          },
        ),
      ),
    ],
    [
      page(
        'Why 1,500, of all numbers?',
        `Around 1980, memory for a network card was expensive, so nobody wanted to store longer frames. And if one computer talks for too long, the others have to wait. 1,500 bytes was a good compromise.

It has never changed since. Almost every packet that you send is cut to this size, because somebody saved money on memory chips more than forty years ago. Inside data centers, people do agree on 9,000. You'll soon see what happens if they forget to tell one of the machines.`,
        cheat(
          'A frame in five lines',
          'Reach: Only the local network, never beyond a router|Address: 6 bytes, from the factory or made up|To everybody: ff ff ff ff ff ff|Contents: 46 to 1,500 bytes|Extra: 2.5% for full frames, a lot more for tiny ones',
        ),
      ),
    ],
  ),
  1331: lesson(
    [
      page(
        'From shouting to delivering',
        `The first boxes that joined network cables were simple. Whatever came in at one socket went out at all others. They were called hubs, and they were one long cable in disguise.

A [[switch]] looks just the same from the outside. Inside, it reads who each frame is for and sends it to that one socket. The others don't notice anything and can talk at the same time.`,
        compare(
          'Hub: Repeats everything=Six devices share one line. Everybody can read everything.',
          'Switch: Delivers=Each device has its full speed. A frame only goes where it belongs.',
        ),
      ),
      page(
        'How it learns without a teacher',
        `Nobody types a list into a switch at home. It starts out empty and learns by listening. Watch it do that.`,
        walk(
          'Ana writes to the printer=The frame comes in at socket 1. The switch has no idea where the printer is.|Note the sender=But it knows now who’s at socket 1. It writes down: Ana, 1.|Send it everywhere=To be safe, the frame goes out at all other sockets. Only the printer keeps it.|The printer answers=Now the switch notes: printer, 3. And it already knows where Ana is.|From now on=Every frame between the two takes one way only.',
          (i) =>
            topo(
              `laptop Ana/${i ? 'socket 1' : ''}:0:0${i === 0 ? '*' : ''}|switch Switch:1.3:0${i === 1 ? '*' : ''}|laptop Ben:2.6:0|printer Printer/${i > 2 ? 'socket 3' : ''}:2.6:1${i === 3 ? '*' : ''}|camera Camera:0:1`,
              `Ana-Switch${i === 0 || i > 2 ? '*' : ''}|Switch-Ben${i === 2 ? '*' : ''}|Switch-Printer${i > 1 ? '*' : ''}|Switch-Camera${i === 2 ? '*' : ''}`,
            ),
        ),
      ),
    ],
    [
      page(
        'It learns from “From”',
        `Look closely at which field it reads. The switch learns from the *sender* and delivers by the *receiver*. It never asks a question, and no device has to report anywhere. Speaking once is enough.

That's why you can plug anything into any socket, and it works. Nobody planned your home network. It worked itself out from the first few frames.`,
        table(
          'Device,Socket,Last heard/Ana’s laptop,1,just now/Printer,3,8 seconds ago/Camera,4,2 seconds ago',
        ),
      ),
      page(
        'What if its notes are wrong?',
        `A list like this can be out of date. The switch has a simple answer to that. It forgets whoever hasn't spoken for five minutes, and it believes the latest frame more than its notes.`,
        choose('moves to another socket|says nothing for an hour|was never heard of', [
          'If a device {}, frames go to the old place until it speaks. Usually, that’s a matter of seconds.',
          'If a device {}, the switch forgets it. The next frame for it goes out everywhere, just like at the start.',
          'If the receiver {}, the frame goes to everybody. It’s wasteful but safe, since nobody misses anything.',
        ]),
      ),
    ],
    [
      page(
        'Quiet, but not private',
        `Because frames only go where they belong, Ben can't simply read what Ana prints. For a while, people took that for security. It isn't. A switch falls back to shouting whenever it doesn't know better, and its memory has a limit.

It was built to save time, not to keep secrets. Encryption keeps secrets. Still, on the counter of a switch, this habit is a great help: if you see many frames going everywhere, somebody is missing.`,
        cheat(
          'A switch in short',
          'Learns: From the sender of every frame|Delivers: To one socket, if it knows which|Doesn’t know: Sends it everywhere|Forgets: After about five minutes of silence|Can’t do: Leave the local network. That’s a router’s job',
        ),
      ),
    ],
  ),
  1332: lesson(
    [
      page(
        'Two addresses for one printer',
        `Your laptop wants to print, and it knows the printer as 10.0.0.7. That's its IP address, the one that people and programs use. A switch can't do anything with it, though. It delivers by the factory address of the network card.

So something has to connect the two. A list would be easy to get wrong, and it would be out of date by tomorrow. The answer is much more charming: you ask.`,
        links(
          '10.0.0.5|10.0.0.6|10.0.0.7',
          '3c:22 Ana|8c:85 Ben|9a:40 Printer',
          '0>0|1>1|2>2',
          'IP address|Network card',
          [2],
        ),
      ),
      page(
        'A question to everybody',
        `The question is called [[ARP]], and it takes two messages: one that everybody hears, and one that only the asker gets. Watch who does what with them.`,
        walk(
          'Ask=“Who has 10.0.0.7? Tell 10.0.0.5.” The frame goes to everybody.|Ignore=Ben’s laptop hears it too, sees that it isn’t meant, and stays silent.|Answer=“That’s me, my card is 9a:40.” This goes to Ana only.|Remember=Ana’s laptop writes it down for a few minutes, so it doesn’t have to ask for every frame.',
          (i) =>
            ladder(
              'Ana|Ben|Printer',
              [
                '0>2:10:30:Who has 10.0.0.7?!',
                '0>2:10:30:Who has 10.0.0.7?|0>1:14:26:Not me!',
                '0>2:10:30:Who has 10.0.0.7?|2>0:45:65:It’s me, 9a:40!',
                '0>2:10:30:Who has 10.0.0.7?|2>0:45:65:It’s me, 9a:40|0>2:80:100:My document!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Nobody checks the answer',
        `ARP comes from 1982, when everybody on a network knew each other. Your laptop doesn't ask for proof. It takes whatever comes, even if it never asked. The latest answer wins.

A stranger in the same café can therefore say “10.0.0.1? That's me”, and your traffic to the router runs through their laptop first. It's still one of the oldest tricks on shared networks. Internet Fundamentals showed why the lock in the browser takes the sting out of it.`,
        talk(
          'Ana: Who has 10.0.0.1?|Router: I do. My card is 40:9b.|Stranger: No, I do! My card is 66:66.|Ana: All right, thanks!',
        ),
      ),
      page(
        'Two ways to stay safe',
        `The first way belongs to whoever runs the network, and the second one belongs to you. Both are worth having, because they protect against different things.`,
        flip(
          'The switch checks=A better switch remembers which address it gave to which socket. If a false answer comes in somewhere else, it throws it away. Offices and universities turn this on.',
          'You don’t rely on it=On a network that isn’t yours, assume that somebody is reading. With encryption, they see that you’re talking to your bank, but not what you say.',
        ),
      ),
    ],
    [
      page(
        'The printer that works every other minute',
        `Sometimes, nobody is lying and it still goes wrong. Two devices have the same IP address by mistake, and both answer honestly. The latest one wins, then the other, and so on. The connection works, breaks, and works again.

If you ever see that, look at your computer's own list. An address whose card keeps changing has two owners.`,
        term(
          'ana@laptop',
          '$ arp -a\n10.0.0.1  at 40:9b:cd:3a:51:0e\n10.0.0.7  at 9a:40:11:c2:70:88\n$ arp -a\n10.0.0.1  at 40:9b:cd:3a:51:0e\n10.0.0.7  at d8:3a:dd:04:19:f6',
          [2, 5],
        ),
      ),
    ],
  ),
  1333: lesson(
    [
      page(
        'Two cables are safer than one',
        `If the only cable between two rooms breaks, everybody in one of them is offline. So you lay a second one, by a different route. That's sensible, and it can bring the whole building down within a second.

The reason is that switches send some frames everywhere. In a circle, “everywhere” has no end.`,
        topo('switch Hall:1:0*|switch Office:0:1|switch Lab:2:1', 'Hall>Office*|Office>Lab*|Lab>Hall*'),
      ),
      page(
        'A shout that never ends',
        `A question like “Who has 10.0.0.7?” goes to everybody. Each switch passes it on at all its other sockets. In a circle, it comes back, and is passed on again. If there are several circles, it even multiplies.

IP packets carry a counter that ends their life after a while. Frames have nothing of the sort.`,
        dial(
          'Rounds',
          '1|2|4|8|12',
          (n) =>
            `If every switch passes on two copies, there are ${(2 ** n).toLocaleString('en-US')} on their way after {} ${n === 1 ? 'round' : 'rounds'}. A round takes about ten millionths of a second.`,
          (n) => columns(`Shouts sent:1|Copies:${2 ** n}`),
        ),
      ),
    ],
    [
      page(
        'A poem about a tree',
        `In 1985, Radia Perlman was asked to solve this. The idea was that the switches agree among themselves which cables they won't use, until no circle is left. What remains is a tree. The other cables stay plugged in, silent, as a reserve.

The solution was ready so quickly that there was time left in the week for a poem about it. It begins: “I think that I shall never see / A graph more lovely than a tree.”`,
        topo(
          'switch Hall/root:1:0*|switch Office:0:1|switch Lab:2:1',
          'Hall-Office*|Hall-Lab*|Office-Lab:in reserve~',
        ),
      ),
      page(
        'How five boxes agree',
        `There's no meeting and no boss at the start. Every switch only talks to its direct neighbors, and still they all end up with the same tree.`,
        parts(
          'stack',
          'Pick a root=Each one tells its neighbors the smallest number it has heard of. After a moment, everybody knows the smallest of all.|Find the way=Each switch asks: which of my cables is the shortest way to the root?|Close the rest=Cables that nobody needs for that are closed for ordinary frames.|Keep listening=The root says hello every two seconds. If it stays quiet, they start again and open a reserve.',
        ),
      ),
    ],
    [
      page(
        'Days on paper',
        `In November 2002, the network of a large hospital in Boston collapsed. It had grown for years, and some switches were about ten hops away from the root. The tree is only built for seven. Then a new program sent so much data that the switches lost track of each other, and the circles were back.

Removing the program didn't help, because the tree was too deep to settle again. For days, the network came and went. In the meantime, the staff wrote on paper, and runners carried lab results from place to place.`,
        cheat(
          'Lessons from the circle',
          'Loops: Wanted as a reserve, deadly without a tree|Edges: Sockets for desks should refuse other switches|Limits: Let a switch cap the frames that go to everybody|Size: Keep local networks small, and put routers in between',
        ),
      ),
    ],
  ),
  1334: lesson(
    [
      page(
        'The guest and the till',
        `In a café, the guests' phones, the owner's laptop and the cash register all hang on the same switch. Technically, that works at once. And technically, a guest can then knock at the cash register.

You could buy three switches. Or you tell the one that you have which sockets belong together. From then on, it behaves like three separate boxes that happen to share a case. Such a group is called a [[VLAN]].`,
        panel(
          'Behind the counter',
          'Office:0|Till:2|Till:2|Guests:1|Guests:1|Camera:0|-|Uplink:*',
          'Office|Guests|Tills',
        ),
      ),
      page(
        'Everybody means: everybody in here',
        `What changes is the meaning of “everybody”. A shout only reaches the sockets of the same color. And whoever can't hear a question can't answer it, either.`,
        choose(
          'the owner’s laptop|a guest’s phone|the till',
          [
            'When {} shouts, the camera in the storeroom hears it. The tills and the guests don’t.',
            'When {} shouts, only the other guests hear it. The rest of the café doesn’t exist.',
            'When {} shouts, the second till hears it. That’s all it ever needs.',
          ],
          (i) =>
            topo(
              `switch Switch:1.5:1|laptop Owner:0:0${i === 0 ? '*' : ''}|camera Camera:0:2${i === 0 ? '*' : ''}|phone Guest:1.5:0${i === 1 ? '*' : ''}|phone Visitor:1.5:2${i === 1 ? '*' : ''}|shop Till:3:0${i === 2 ? '*' : ''}|shop Till 2:3:2${i === 2 ? '*' : ''}`,
              ['Owner', 'Camera', 'Guest', 'Visitor', 'Till', 'Till 2']
                .map((n, k) => `${n}-Switch${Math.floor(k / 2) === i ? '*' : '~'}`)
                .join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'One cable for all three',
        `Upstairs, there's a second switch with guests and tills of its own. Do you need three cables between the floors now? One is enough, if each frame says which network it belongs to.

For that, the switch slips in four bytes when a frame goes upstairs, and the other one takes them out again. The devices never see this tag. Such a shared cable is called a [[trunk]].`,
        header('To:6|From:6|Network 20:4!|Type:2|Contents:1500|Checksum:4'),
      ),
      page(
        'And if they have to meet?',
        `The owner wants to see today's sales, and those are on the till. The two networks are separate now. So how does that work?`,
        flip(
          'Through a router=A router stands with one foot in each network. All traffic between them passes through it, and there you can write rules: the owner may reach the till, and guests may not.',
          'Without a router=Nothing gets across, whatever the devices try. For a machine that must never be online, that’s exactly right.',
          topo(
            'phone Guest:0:0|router Router/rules:1:0*|shop Till:2:0',
            'Guest-Router:no x|Router-Till',
          ),
          topo('phone Guest:0:0|shop Till:2:0', 'Guest-Tillx'),
        ),
      ),
    ],
    [
      page(
        'The three classic mistakes',
        `Most trouble with these networks isn't mysterious. A socket has the wrong color, and a device lands with the guests. The trunk doesn't carry one of the networks, so it works on each floor but not between them. Or somebody leaves every socket in network 1, and there's no separation at all.

So when something is unreachable, ask first: which network is this socket in? It takes ten seconds to check, and it's right surprisingly often.`,
        cheat(
          'Separate networks',
          'Why: Smaller shouts, fewer surprises, clear rules|Socket: Belongs to one network|Trunk: Carries several, with a tag on each frame|Between them: Only through a router, with rules|How many: Up to 4,094. That was plenty, until the cloud came',
        ),
      ),
    ],
  ),
  1335: lesson(
    [
      page(
        'In the air, you can’t hear yourself think',
        `On a cable, a computer notices a crash because it can listen while it talks. An antenna can't do that. Its own signal is a million times stronger than anything that arrives, so it's deaf while it speaks.

Wi-Fi therefore can't stop halfway. It talks to the end and waits for a short “got it” from the other side. If that doesn't come, something went wrong, and nobody can say what.`,
        labels(
          'row',
          'Listen=Is the channel free?|Wait=A random moment on top|Talk=The whole packet, without hearing anything else|Hope=Did a “got it” come back?',
        ),
      ),
      page(
        'The neighbor behind the router',
        `There's an even nastier case. The router stands in the middle. Ana is on one side and Ben on the other, each at the edge of the range.`,
        walk(
          'Ana listens=Nothing to hear, so Ana begins to send.|Ben listens=Ana is too far away to be heard. On Ben’s side, it’s quiet as well.|Both talk=At the router, the two signals land on top of each other. Neither can be read.|Again=No “got it” arrives. Both try once more, and they still can’t hear each other.',
          (i) =>
            topo(
              `laptop Ana:0:0${i !== 1 ? '*' : ''}|router Router:1.2:0|laptop Ben:2.4:0${i ? '*' : ''}`,
              [
                'Ana>Router*|Router-Ben~',
                'Ana-Router*|Router-Ben~',
                'Ana>Router*|Ben>Router*',
                'Ana-Routerx|Router-Benx',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ask, then talk',
        `If the two can't hear each other, somebody has to help who can hear both. That's the router. Ana first sends a tiny question: may I, for two milliseconds? The router answers so loudly that Ben hears it, too, and keeps quiet for that long.

The questions can still crash, but they're so short that it hardly hurts. For big packets, it pays off. For small ones, it takes longer than just trying.`,
        ladder(
          'Ana|Router|Ben',
          '0>1:0:8:May I?|1>0:14:22:Yes, 2 ms!|1>2:14:22:Quiet, please!|0>1:32:70:The packet|1>0:78:86:Got it',
        ),
      ),
      page(
        'One slow guest at the table',
        `Air is shared by *time*, not by data. A device at the edge of the garden talks slowly, as you saw with the dots. It needs many times longer for the same photo, and everybody else waits in the meantime.`,
        race(
          'Next to the router:13|One room away:40|In the garden:270',
          'ms',
          'The time one photo of a megabyte occupies the air.',
        ),
      ),
    ],
    [
      page(
        'What helps at home',
        `Now you can see why the usual advice works. You aren't fighting for a stronger signal so much as for air that isn't used up by somebody else.`,
        tiles(
          'The router in the middle=Fewer devices at the edge, and fewer that can’t hear each other.|A cable for the TV=The biggest talker leaves the air for good.|Another channel=The neighbors’ devices are guests at your table, too.|A second router=Two small tables work better than one large one, if they use different channels.',
        ),
      ),
    ],
  ),
  1336: lesson(
    [
      page(
        'Five past nine',
        `The phone rings, and then it doesn't stop. The printer is gone. The Internet is slow. Somebody can't log in. You look after the network of a small office, and people want to know when it'll be back.

There's a cupboard with one switch and a lot of cables. Everything you've learned in this unit is in there. Let's go through it calmly.`,
        talk(
          'Office: The printer has vanished!|Reception: Is the Internet down? I have a call in ten minutes.|You: Is it only you, or your colleagues as well?|Reception: Everybody. And the lights on the box are going crazy.',
        ),
      ),
      page(
        'Each fault has a fingerprint',
        `You don't have to guess. The faults of this unit leave very different marks, and most of them can be read in the counters of the switch.`,
        parts(
          'grid',
          'Bad cable=One person is slow. The number of damaged frames climbs on one socket.|Loop=Nothing works for anybody. Millions of frames per second, nearly all of them to everybody.|Wrong network=One device can’t be reached, but its light is on and the counters look fine.|Strange box=Some people get odd addresses. Somebody brought a router from home.|Dead device=The light is off.',
        ),
      ),
    ],
    [
      page(
        'What the switch can tell you',
        `Even inexpensive office switches keep a count for each socket. These four numbers answer most questions: how much is going through, how much of it goes to everybody, how much was damaged, and which network it belongs to.

One look isn't enough, since the numbers only ever grow. Look twice, ten seconds apart. What matters is the difference.`,
        term(
          'switch',
          '$ show interface 4\nSocket 4 is up, 1000 Mbit/s, network 10\n  frames in        18,204,551\n  to everybody         31,870\n  damaged              48,212\n$ show interface 4 | include damaged\n  damaged              51,640',
          [4, 6],
        ),
      ),
      page(
        'Who is calling?',
        `Before you look at a single number, there's a clue that costs nothing: who complains, and who doesn't? It tells you how far up the tree you have to look.`,
        choose(
          'one person|one group|everybody',
          [
            'If {} calls, look at that person’s cable, socket and laptop. The rest of the network is fine.',
            'If {} calls, look for what they share: a floor, a switch, or a network color.',
            'If {} calls, look at the center: the switch itself, the router, or a loop.',
          ],
          (i) =>
            topo(
              `router Router:1.5:0${i === 2 ? '*' : ''}|switch Upstairs:0.6:1${i > 0 ? '*' : ''}|switch Downstairs:2.4:1${i === 2 ? '*' : ''}|laptop Ana:0:2*|laptop Ben:1.1:2${i ? '*' : ''}|laptop Cleo:2:2${i === 2 ? '*' : ''}|laptop Dan:3:2${i === 2 ? '*' : ''}`,
              'Router-Upstairs|Router-Downstairs|Upstairs-Ana|Upstairs-Ben|Downstairs-Cleo|Downstairs-Dan',
            ),
        ),
      ),
    ],
    [
      page(
        'One change at a time',
        `Under pressure, it's tempting to change five things at once. If it works afterward, you won't know why, and next week it's back. If it doesn't, you may have two problems.

So change one thing, look, and undo it if it didn't help. And when it's over, write down what it was. The next person at five past nine may be you.`,
        story(
          'Ask=Who’s affected, and since when?|Look=Read lights and counters before you touch anything.|Change=One thing. Then look again.|Undo=It didn’t help? Put it back.|Note=What was it, and how did you see it?',
        ),
      ),
    ],
  ),
}
