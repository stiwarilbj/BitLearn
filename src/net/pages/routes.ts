import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  versus,
  cheat,
  note,
  strip,
  ruler,
  columns,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lines,
  atlas,
  bits,
  letter,
  lanes,
  links,
  table,
  term,
  wire,
  runs,
  formula,
  branch,
  belt,
  waffle,
  steps,
  code,
  nest,
} from '../../read/model.ts'

const house = 'Laptop:0:0|Phone:0:1|Console:0:2|Router:1:1|Shop:2:1'

export default {
  1273: lesson(
    [
      page(
        'Four numbers with dots',
        `Somewhere in your settings there's a line like 192.168.1.23. It's the [[IP address]] of your device, and every packet that's meant for you carries it on the outside.

The dots are there for people. For a machine, the address is a row of 32 switches, each of them on or off. We cut the row into four parts of eight and write each part as a number from 0 to 255, because nobody can read a row of 32 ones and zeros aloud on the phone.`,
        bits('192.168.1.23', 32, 'one address|'),
      ),
      page(
        'Eight switches, one number',
        `Each switch in a part is worth twice as much as the one to its right. Add up those that are on, and you have the number. Step through a few.`,
        dial(
          'One part of an address',
          '0|1|10|*168|192|255',
          (n) => {
            const on = [128, 64, 32, 16, 8, 4, 2, 1].filter((w) => n & w)
            return on.length
              ? `{} is ${on.join(' + ')}. That’s ${on.length === 1 ? 'a single switch' : on.length + ' switches'} turned on.`
              : `{} means that all eight switches are off.`
          },
          (n) =>
            strip(
              [...n.toString(2).padStart(8, '0')].join('|'),
              [...n.toString(2).padStart(8, '0')].flatMap((b, i) => (b === '1' ? [i] : [])),
              '128|64|32|16|8|4|2|1',
            ),
        ),
      ),
    ],
    [
      page(
        'Why it stops at 255',
        `Eight switches can be set in 256 different ways, from all off to all on. That's why you never see a 300 in an address. If a film shows a hacker typing 275.3.6.28, somebody in the props department was being careful, just like the phone numbers with 555.

Four parts together make a little over four billion addresses. In 1981, that looked like more than the world would ever need.`,
        formula('256:first part|×|256:second|×|256:third|×|256:fourth|=|4.3 billion'),
      ),
      page(
        'Some numbers have a job',
        `A few ranges are set aside for special purposes. You'll keep running into them, so it pays to recognize them by their first digits.`,
        parts(
          'grid',
          '`127.0.0.1`=The computer itself. A program that calls it never leaves the machine. Its nickname is localhost.|`192.168…`=Private, for homes. Millions of routers use the same ones, and that’s fine, because they stay indoors.|`10…`=Private as well, with far more room. Offices and cloud companies like it.|`169.254…`=A cry for help. The device asked for an address and got no answer, so it made one up.|`203.0.113…`=Reserved for books and courses. That’s why you’ll see it here so often.',
        ),
      ),
    ],
    [
      page(
        'Find your own',
        `Your device has at least two addresses. One is private and was handed out by your router. The other one is public. It belongs to the router and is what the rest of the world gets to see.

You can look up the first in the network settings. For the second, you have to ask somebody outside, because your own device doesn't know it. Why that is, you'll see three lessons from here.`,
        term(
          '~',
          `
$ ip -brief address
lo      UP    127.0.0.1/8
wlan0   UP    192.168.1.23/24

$ curl https://what-is-my-ip.example
203.0.113.5
`,
          [2, 5],
        ),
      ),
    ],
  ),
  1274: lesson(
    [
      page(
        'The first part names the street',
        `A mail carrier doesn't look at the house number until the street is right. Routers work the same way. The front part of an address names the network, and the rest names one machine in it.

Where the cut is made isn't fixed. It's written behind a slash: \`/24\` means that the first 24 switches belong to the network. This is called a [[prefix]]. All 256 addresses that begin with 192.168.1 live on this one street.`,
        bits('192.168.1.23', 24, 'the street|the house'),
      ),
      page(
        'Move the cut',
        `With every bit you add to the street, the number of houses is cut in half. With every bit you take away, it doubles.`,
        dial(
          'Bits for the street',
          [22, 30, 24],
          (n) => {
            const size = 2 ** (32 - n)
            return `A /{} has ${size.toLocaleString('en-US')} addresses, and ${(size - 2).toLocaleString('en-US')} machines can use them. ${n < 24 ? 'That’s enough for a school.' : n === 24 ? 'It’s the usual size for a home.' : n < 28 ? 'That suits one floor of an office.' : 'That’s for a handful of machines.'}`
          },
          (n) => bits('10.20.30.40', n, 'the street|the house'),
        ),
      ),
    ],
    [
      page(
        'Neighbor or far away?',
        `Before a device sends anything, it asks one question: does this address begin like mine? If it does, the other one is a neighbor on the same street, and the packet goes there directly.

If it doesn't, the device needs no further knowledge at all. It hands the packet to the router, whose address it learned when it joined. In the settings, this one is called the [[default gateway]].`,
        branch('Same street as me?{yes~Send it to the neighbor;no~Hand it to the router}'),
      ),
      page(
        'Why cut a street at all?',
        `One big street for everybody would be simpler. Yet offices and clouds cut theirs into [[subnets|subnet]], because a cut can also be a wall. Whatever wants to cross it has to pass a router, and a router can say no.`,
        flip(
          'One street=The guest’s infected laptop can knock at every till and every camera. They’re all neighbors.',
          'Three streets=The guest sees other guests. To reach a till, the packet has to pass the router, and the router has a rule against it.',
          wire('Guest:0:0|Till:2:0|Camera:2:1|Switch:1:1', '0>3 Knock|3>1 Through|3>2 Through', [0]),
          wire('Guest:0:0|Router:1:0|Till:2:0|Camera:2:1', '0>1 Knock|1>2x Blocked|1>3x Blocked', [1]),
        ),
      ),
    ],
    [
      page(
        'Sizes worth remembering',
        `You don't have to calculate these in your head. Three or four anchors are enough, and the rest follows by doubling or halving.

Two addresses in each block are lost: the first one names the block itself, and the last one means “everybody here”. In a large block, nobody cares. In a /30, it's half of all there are.`,
        cheat(
          'Block sizes',
          '/32: One single machine|/30: 4 addresses, 2 to use|/24: 256, a home or a small office|/16: 65,536, a large company|/8: 16.7 million, all of 10.x.x.x|/0: Everything there is',
        ),
      ),
    ],
  ),
  1275: lesson(
    [
      page(
        'Nobody types it in',
        `You walk into a café, enter the Wi-Fi password, and a second later you're online. In that second, your phone asked a question it had to shout, because it didn't know anybody yet: “Is there someone who can give me an address?”

The router answered with an offer, the phone accepted, and the router confirmed. The system behind it is called [[DHCP]]. Along with the address, the phone learns where the router is and which name server to ask.`,
        lanes(
          'Phone|Router',
          '0>1 Anybody here?|1>0 Take 192.168.1.42|0>1 Yes, please|1>0 Yours for an hour',
        ),
      ),
      page(
        'It’s a loan',
        `The last answer contains the important part: *for an hour*. The address is lent, not given. This is called a [[lease]], and it has a timetable of its own.`,
        walk(
          'Start=The phone gets 192.168.1.42 for 60 minutes.|Half time=After 30 minutes, it quietly asks to keep it. The router says yes, and the hour starts again.|You leave=The phone is gone, and nobody tells the router. The address stays reserved.|The end=An hour after the last renewal, the loan runs out. Now somebody else can have the address.',
          (i) =>
            runs(
              'Phone:here here here - - -|Address .42:lent lent lent held held free',
              [[0], [1], [3], [5]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How long is right?',
        `At home, a day or a week is fine. The same ten devices come back every evening, and there are 250 addresses for them.

A train station is another matter. Thousands of phones pass through and stay for ten minutes. If each one blocks an address for a day, the supply is gone before lunch, and the network looks broken although the signal is perfect. The people who run it have to choose a loan that fits the visit.`,
        compare(
          ':home: At home=Few guests, long stays. Lend for a day, and there’s hardly any traffic for renewals.',
          'At the station=Many guests, short stays. Lend for ten to thirty minutes, so that addresses come back.',
          columns('Devices:10|Addresses:250'),
          columns('Phones a day:9000|Addresses:1000'),
        ),
      ),
      page(
        'Signs that something’s wrong',
        `When something is wrong with the address, all you notice is that the internet doesn't work. A closer look tells you more. Pick what you see.`,
        choose(
          'an address with 169.254|“address already in use”|everything fine, but no internet|a new address every day',
          [
            'If you see {}, nobody answered the call. The router is off, or it has run out of addresses.',
            'If you see {}, somebody typed in a fixed address by hand, and the router lent the same one to you.',
            'If you see {}, the loan worked. The trouble is behind the router, so don’t waste time on your phone.',
            'If you see {}, nothing is broken. For a printer, though, ask the router to reserve one.',
          ],
          (i) =>
            wire(
              'Phone:0:0|Router:1:0|Internet:2:0',
              [
                '0>1x No answer|1<>2 Fine',
                '0<>1 Taken|1<>2 Fine',
                '0<>1 Fine|1>2x Broken',
                '0<>1 Fine|1<>2 Fine',
              ][i],
              [[0], [0], [2], []][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Things that shouldn’t move',
        `A phone doesn't mind a new address. A printer does, because five laptops remember where it was yesterday. For machines like this, the router keeps a list: this device always gets this number.

That's better than typing the address into the printer itself. The knowledge stays in one place, and when you replace the router one day, you'll know where to look.`,
        note(
          'Reserved on this router',
          'Printer: 192.168.1.10|Music box: 192.168.1.11|Backup disk: 192.168.1.12|Everybody else: .100 to .250',
        ),
      ),
    ],
  ),
  1276: lesson(
    [
      page(
        'One number on the door',
        `There are twelve devices in your home, and your provider gave you a single public address. Seen from outside, all of them are the same machine.

Your router makes that work with a small trick. When a packet leaves, it crosses out the private sender, writes its own address there and makes a note. When the answer comes back, it looks at the note and turns the label around. The trick is called [[NAT]], for network address translation.`,
        wire(house, '0>3 From .20|1>3 From .21|2>3 From .22|3<>4 From 203.0.113.5', [3]),
      ),
      page(
        'What does the note say?',
        `The router can't tell the answers apart by address, since they all come to the same one. It uses the [[port]] instead, a number that every connection carries along.`,
        walk(
          'Out=The laptop sends from 192.168.1.20, port 50000.|Swap=The router writes 203.0.113.5, port 50000 on it, and notes: door 50000 is the laptop.|A second one=The phone also happens to use port 50000. That door is taken, so the router picks 50001 and notes it.|Back=An answer arrives at door 50001. A look at the notebook, and it’s on its way to the phone.',
          (i) =>
            links(
              'Laptop 50000|Phone 50000',
              'Door 50000|Door 50001',
              ['0>0', '0>0', '0>0|1>1', '1>1'][i],
              'At home|Outside',
              [[], [0], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A door that opens from the inside',
        `NAT has a side effect that many people take for the main thing. If a stranger sends a packet to your router, there's no note for it, and it's thrown away. Nobody can start a conversation with your fridge.

That helps, but don't mistake it for a lock. Whatever a device inside asks for comes straight back in. A bad app calls home by itself, and the router dutifully keeps the door open for the reply.`,
        versus(
          'From the inside: a note is made; the answer finds its way; good and bad apps alike',
          'From the outside: no note; the packet is dropped; unless you add a rule',
        ),
      ),
      page(
        'When you want a visitor',
        `A friend wants to join the game that runs on your console. Their packet comes from outside, so there's no note. There are three ways around it.`,
        parts(
          'row',
          'A fixed rule=You tell the router: door 25565 always goes to the console. That’s port forwarding. It stays open until you remove it.|A meeting point=Both of you call a server outside. Since both calls start from the inside, both routers make a note. Most video calls work like this.|No NAT at all=With IPv6, every device can have a public address. Then the firewall alone decides who gets in.',
        ),
      ),
    ],
    [
      page(
        'Notes don’t last forever',
        `The notebook has limited space, so the router crosses out lines that haven't been used for a while. For some kinds of traffic, that's after as little as 30 seconds.

Apps that wait for messages know this. Every so often, they send a tiny packet without any content, just to keep the line in the notebook alive. If a chat app falls silent until you open it, an eager router may have forgotten it.`,
        lanes(
          'Chat app|Router|Server',
          '0>1 Still here|1>2 Still here|1 Line kept|2>1 New message|1>0 New message',
        ),
      ),
    ],
  ),
  1277: lesson(
    [
      page(
        'Four billion wasn’t enough',
        `There are more phones on Earth than IPv4 addresses. In 2011, the last large blocks were handed out in a small ceremony. Since then, addresses have been traded like land, for 20 to 50 dollars apiece.

NAT stretched the supply. Some providers even put hundreds of customers behind one public address. If a website ever tells you that “too many requests” came from you, it may have been your neighbors.`,
        lines('Addresses:4.3 4.3 4.3 4.3 4.3|Devices:0.4 2 9 15 21', 'from 2000 to 2025', 'billions'),
      ),
      page(
        'A longer number',
        `The answer was a new kind of address with 128 switches in place of 32. It's written in groups of four signs from 0 to f. How much more is that?`,
        choose(
          'every phone|every square meter of Earth|every grain of sand',
          [
            'With IPv6, {} could have more addresses than there are IPv4 addresses in total, and nobody would run short.',
            'With IPv6, {} could have hundreds of thousands of billions of billions of them.',
            'With IPv6, {} on every beach could have its own, and we’d have used up almost nothing.',
          ],
          (i) =>
            ruler(
              ['32:IPv4|128:IPv6', '32:IPv4|49:square meters|128:IPv6', '32:IPv4|63:sand|128:IPv6'][i],
              'bits',
            ),
        ),
      ),
    ],
    [
      page(
        'How to read one',
        `An IPv6 address looks frightening and follows two simple rules. Zeros at the front of a group can be left out. And one single time, a row of empty groups can be replaced by two colons.

So \`2001:0db8:0000:0000:0000:0000:0000:0001\` becomes \`2001:db8::1\`. The first half names the network, the second half the machine. Even a small home gets more addresses than the entire old internet had.`,
        code(
          '2001:0db8:0000:0000:0000:0000:0000:0001\n2001: db8:   0:   0:   0:   0:   0:   1\n2001: db8::                           1\n2001:db8::1',
          [3],
          'The same address, written shorter each time',
        ),
      ),
      page(
        'Two internets side by side',
        `The two kinds can't talk to each other directly. So for years, most devices and websites have had both, and the change happens without a date on which it's done.`,
        flip(
          'A device with both=It prefers IPv6 and keeps IPv4 as a spare. You never notice which one was used.',
          'A device with IPv6 only=For old websites, a translator at the provider steps in. Many phone networks work this way today.',
          wire('Phone:0:0|New site:2:0|Old site:2:1', '0>1 IPv6|0>2 IPv4', [0]),
          wire('Phone:0:0|Translator:1:1|New site:2:0|Old site:2:1', '0>2 IPv6|0>1 IPv6|1>3 IPv4', [1]),
        ),
      ),
    ],
    [
      page(
        'Halfway there',
        `IPv6 was finished in the 1990s. In the spring of 2026, half of Google's visitors used it for the first time, on a single Saturday. A change that nobody has to make takes a long time.

It's also a lesson in design. The new address had no way to talk to the old one, so nobody gained much by going first. Phone networks moved early because they had to: they had more customers than addresses.`,
        columns('2012:1|2016:12|2020:32|2024:45|2026:50', '%', 'Google’s visitors who come over IPv6'),
      ),
    ],
  ),
  1278: lesson(
    [
      page(
        'No router knows the way',
        `You might picture a router with a map of the world inside, planning the best trip. In fact, it knows only one thing about each destination: the next step.

It reads the address, looks at its [[routing table]], and passes the packet to a neighbor. The neighbor does the same. After ten or fifteen such steps, the packet has arrived, and not one of the machines along the way ever saw the whole trip.`,
        story(
          'Home router=“Not one of mine. Off to the provider.”|Provider=“That starts with 198.51. Toward Frankfurt.”|Carrier=“198.51.100 is behind that cable over there.”|Data center=“Row 4, rack 12. Here you are.”',
        ),
      ),
      page(
        'Several rows can fit',
        `A table has rows for large areas and for small ones, and they may overlap. A packet for 10.4.7.9 fits all four of these. Which one counts?`,
        walk(
          'Everything=0.0.0.0/0 fits any address in the world. It’s the row for whatever isn’t listed anywhere else.|A company=10.0.0.0/8 fits as well. Eight bits agree.|A building=10.4.0.0/16 fits better, with sixteen bits.|A room=10.4.7.0/24 agrees on twenty-four bits. The longest match wins, so the packet goes to the lab.',
          (i) =>
            nest('0.0.0.0/0:Internet|10.0.0.0/8:Main office|10.4.0.0/16:Warehouse|10.4.7.0/24:Lab', i),
        ),
      ),
    ],
    [
      page(
        'Why the smallest area wins',
        `The rule is called [[longest prefix match]], and it's how people give directions too. “All mail for Italy goes on this plane, except for Venice, which goes by train.” You wouldn't list every Italian town, only the exception.

Thanks to this, tables stay short. Your home router gets by with two rows: neighbors here, everything else that way. The largest routers hold about a million rows, and they still decide in less than a millionth of a second.`,
        table(
          'Router, Rows, Because/At home, 2, All strangers live behind the same door/In an office, 50, A few buildings and floors/At a carrier, 1 million, Every network in the world has a row',
        ),
      ),
      page(
        'A packet that never arrives',
        `Tables are written by people and programs, and sometimes two of them point at each other. Router A says “ask B”, and B says “ask A”. Without a limit, such packets would circle forever. So each one carries a counter.`,
        dial(
          'Steps the packet may take',
          [1, 8, 4],
          (n) =>
            n < 5
              ? `With {} ${n === 1 ? 'step' : 'steps'} left, it dies on the way. The router that sees a zero sends back a note: “It ended here, with me.”`
              : `With {} steps, it arrives. Real packets start with 64 or 128, which is more than enough for the whole planet.`,
          (n) =>
            strip(
              'You|Router|Provider|Carrier|Exchange|Shop',
              [Math.min(5, n)],
              ['', 1, 2, 3, 4, 5].map((k) => (k === '' ? '' : `${Math.max(0, n - +k)}`)).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Turning a limit into a map',
        `Somebody clever noticed that these little death notes can be used on purpose. Send a packet that may take one step, and the first router reports. Send one that may take two, and the second one does. Go on until you've arrived.

The program that does this is called \`traceroute\`. It draws a map of the way by letting packets die one step later each time.`,
        term(
          '~',
          `
$ traceroute shop.example
 1  router.home     2 ms
 2  gw.fiber.example    9 ms
 3  fra1.carrier.example  21 ms
 4  shop.example   23 ms
`,
        ),
      ),
    ],
  ),
  1279: lesson(
    [
      page(
        'Who tells the routers?',
        `Seventy thousand networks, and each has to know the way to all the others. No office collects this. Networks simply tell their neighbors: “You can reach 203.0.112.0/22 through me.” The neighbors pass it on, adding their own name, until everybody has heard it.

The language they use is called [[BGP]]. At its core, it's gossip with signatures nobody checks. Each network believes its neighbors, picks the shortest story, and repeats it.`,
        steps('Video: “I’m here”|North: “Video, through me”|Coast: “Video, through North and me”'),
      ),
      page(
        'Which rumor do you believe?',
        `A network often hears about the same place from several neighbors. It then compares them, and the first difference decides.`,
        choose(
          'A smaller block|A shorter way|A cheaper neighbor',
          [
            '{} beats everything else. If somebody announces a /24 inside your /22, the /24 wins, however far away it is.',
            '{} wins if the blocks are equal. Two networks in between are better than four.',
            '{} often comes first in real life. Networks prefer the way that costs them nothing, even if it’s longer.',
          ],
          (i) =>
            [
              nest('203.0.112.0/22:the real one|203.0.113.0/24:wins', 1),
              runs('Way A:North Coast Video -|Way B:Metro Campus South Video', [0]),
              columns('Carrier:3|Exchange:0', '$ per unit'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The day a country took down YouTube',
        `On February 24, 2008, a provider in Pakistan was told to block YouTube. It announced YouTube's block as its own, so that traffic inside the country would run into a dead end. By mistake, the rumor also went out to its carrier, and the carrier passed it on.

It was a /24, and YouTube's own block was a /22. Within minutes, most of the world sent its video requests to Pakistan. After about an hour and a half, YouTube won its visitors back with even smaller blocks.`,
        story(
          '18:47=The false rumor leaves the country.|20:07=YouTube announces the same small block.|20:18=It adds two blocks of half the size. Those win.|21:01=The carrier cuts off the source.',
        ),
      ),
      page(
        'Signatures at last',
        `Such accidents still happen, and a few of them aren't accidents. What helps is a register in which the owners of address blocks sign who may announce them. Large carriers now check it and drop rumors that don't match.`,
        flip(
          'Without a check=The carrier believes its customer and tells the world.',
          'With a check=The register says that this block belongs to somebody else. The rumor ends here.',
          wire('Impostor:0:0|Carrier:1:0|World:2:0', '0>1 It’s mine|1>2 It’s theirs', [0]),
          wire(
            'Impostor:0:0|Carrier:1:0|World:2:0|Register:1:1',
            '0>1 It’s mine|1<>3 Really?|1>2x Not passed on',
            [3],
          ),
        ),
      ),
    ],
    [
      page(
        'Built on trust',
        `It sounds careless, and in 1989 it wasn't. Two engineers sketched the first version on paper napkins at lunch, for a few networks run by people who knew one another. Trust was simply true back then.

Many parts of the internet share this story. They were made for a small circle and then carried the world. The locks came later, one by one, and never everywhere at once.`,
        versus(
          'What it was made for: a few dozen networks; people who know each other; mistakes, not attacks',
          'What it carries today: 70,000 networks; banks, hospitals, power plants; both mistakes and attacks',
        ),
      ),
    ],
  ),
  1280: lesson(
    [
      page(
        'Lagos, Thursday, 7:12',
        `Mail loads slowly, calls fail, and card payments take a minute. Nothing is broken in the city itself. A few kilometers offshore, a ship has dragged its anchor across the sea floor, and one cable is gone.

You run the network for a chain of clinics there. With everything you've learned in this unit, you can find out what happened and what to do, without leaving your desk.`,
        atlas('Lagos>Lisbon:cut!|Lagos>Cape Town|Cape Town>Nairobi|Djibouti>Marseille|Nairobi>Djibouti'),
      ),
      page(
        'Compare two routes',
        `The first thing to do is to look at the way your packets take now. Yesterday's list is still in your notes.`,
        flip(
          'Yesterday=Straight up the coast. Four steps, and 80 milliseconds.',
          'Today=The jump from 38 to 142 is the detour. The packets now go around all of Africa.',
          term(
            'yesterday',
            '$ traceroute files.example\n 1 router.clinic   1 ms\n 2 lagos.carrier   4 ms\n 3 lisbon.carrier  62 ms\n 4 files.example   80 ms',
          ),
          term(
            'today',
            '$ traceroute files.example\n 1 router.clinic   1 ms\n 2 lagos.carrier   4 ms\n 3 capetown.carrier  38 ms\n 4 nairobi.carrier  142 ms\n 5 files.example   214 ms',
            [4],
          ),
        ),
      ),
    ],
    [
      page(
        'What the network does by itself',
        `Nobody had to press a button. The routers on both ends saw the light go out, took back their rumor, and told their neighbors. A few seconds later, all tables pointed another way.

What they can't do is create room. If the detour was half full before, it's now overflowing, and everybody on it suffers. This is what people in Nairobi notice, who have never heard of the cable off Lagos.`,
        runs(
          'Lisbon cable:7 7 7 - - -|Around Africa:4 4 4 11 11 11|Room for:10 10 10 10 10 10',
          [3, 4, 5],
        ),
      ),
      page(
        'What you can do',
        `You can't repair a cable, but you do have choices. Go through them, and think about who pays for each.`,
        parts(
          'grid',
          'Send less=Pause backups and updates until the ship has been there. It costs nothing and helps at once.|Sort the queue=Let payments and patient files go first. Videos can wait.|Keep copies nearby=What’s already in Lagos doesn’t need a cable. That’s the topic of the last unit.|A second provider=Only useful if it has another cable. Ask which one, and get it in writing.',
        ),
      ),
    ],
    [
      page(
        'Spare means different',
        `Two contracts with two companies feel safe. If both rent space in the same cable, one anchor takes out both. It's happened to banks and even to entire countries.

So the question to ask is never “do we have a backup?” It's “what do both of them share?” The same cable, the same building, the same power line, the same person who knows the password.`,
        compare(
          'Two providers, one cable=It looks like a spare until the anchor falls.',
          'Two providers, two coasts=Slower on the second way, and still there.',
          wire(
            'Clinic:0:1|Provider A:1:0|Provider B:1:2|Cable:2:1',
            '0>1 Rent|0>2 Rent|1>3 Uses|2>3 Uses',
            [3],
          ),
          wire(
            'Clinic:0:1|Provider A:1:0|Provider B:1:2|West cable:2:0|East cable:2:2',
            '0>1 Rent|0>2 Rent|1>3 Uses|2>4 Uses',
            [3, 4],
          ),
        ),
      ),
    ],
  ),
}
