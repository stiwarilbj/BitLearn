import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  note,
  compare,
  story,
  topo,
  columns,
  header,
  bits,
  formula,
  strip,
  table,
  nest,
  term,
  ladder,
  runs,
} from '../../read/model.ts'
import { dots, num, base, room } from '../../sims/blocks.ts'

export default {
  1337: lesson(
    [
      page(
        'Where does the street end?',
        `An IP address is a street and a house number in one. The front part names the network, and the back part names the device in it. For delivery, only the front matters at first, just as a letter has to reach the right town before anybody looks for the house.

But where's the border between the two? You can't see it in the address. It's written behind it: 10.1.66.5/19 means that the first 19 bits are the street.`,
        bits('10.1.66.5', 19),
      ),
      page(
        'Move the border',
        `The further right the border, the fewer devices fit. Each bit you give away to the street halves the number of houses.`,
        dial(
          'Bits for the network',
          '8|16|*24|28|30',
          (n) =>
            `With {} bits for the network, ${(room(n) - 2).toLocaleString('en-US')} devices fit into it, from ${dots(base(num('10.1.66.5'), n) + 1)} on.`,
          (n) => bits('10.1.66.5', n),
        ),
      ),
    ],
    [
      page(
        'A stencil made of ones',
        `Older menus ask for a “subnet mask” such as 255.255.255.0. It says the same thing in another way. Write it in bits, and you get 24 ones followed by eight zeros. Lay it over an address like a stencil, and wherever there's a one, the bit shows through. The picture does this with the third number of 10.1.66.5 and a border after 19 bits.

What you can see through the stencil is the network. Computers do this with a single operation called AND, billions of times a second.`,
        runs('Address:0 1 0 0 0 0 1 0|Mask:1 1 1 0 0 0 0 0|Network:0 1 0 0 0 0 0 0', [0, 1, 2], true),
      ),
      page(
        'Do these two live together?',
        `Before your computer sends anything, it has to know whether the other one is in the same network. Follow its reasoning with a border after 19 bits.`,
        walk(
          'Take both=10.1.66.5 and 10.1.95.7. They look quite different.|Look at bits=The third numbers are 66 and 95. In bits, they are 01000010 and 01011111.|Cut=19 bits are two full numbers and three bits more. So only 010 counts here, and it’s the same in both.|Decide=The same street. The two can talk directly.',
          (i) =>
            [
              formula('10.1.66.5:Ana|and|10.1.95.7:Ben'),
              runs('66:0 1 0 0 0 0 1 0|95:0 1 0 1 1 1 1 1', [], true),
              runs('66:0 1 0 0 0 0 1 0|95:0 1 0 1 1 1 1 1', [0, 1, 2], true),
              formula('10.1.64.0:Ana’s network|=|10.1.64.0:Ben’s network'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Two addresses nobody gets',
        `In every network, the first address stands for the network itself, and the last one means “everybody in here”. Devices get the ones in between. That's why a /24 has 256 addresses and room for only 254 devices.

You'll meet a handful of sizes over and over. They're worth knowing by heart, or at least worth a sticky note.`,
        cheat(
          'Sizes you’ll meet',
          '/16: 65,534 devices, a whole company|/19: 8,190 devices, a campus|/24: 254 devices, a home or a floor|/28: 14 devices, a few servers|/30: 2 devices, the cable between two routers|/32: Exactly one address',
        ),
      ),
    ],
  ),
  1338: lesson(
    [
      page(
        'Small, large, gigantic',
        `In the early years, there were only three sizes. A company got room for 254 devices, for 65,534, or for 16 million. If you had 300 computers, the small one was too small. So you got the next one and left 65,000 addresses empty.

At that rate, everything would have been gone by the middle of the nineties. In 1993, the three fixed sizes were dropped, and the border was allowed to stand anywhere.`,
        table('Class,Border after,Devices/A,8 bits,16777214/B,16 bits,65534/C,24 bits,254'),
      ),
      page(
        'Halve it, and halve it again',
        `Since then, you can cut a block like a sheet of paper: in the middle, and then in the middle once more. Each cut adds one bit to the street.`,
        dial(
          'Cuts',
          '0|1|2|3',
          (n) =>
            `After {} ${n === 1 ? 'cut' : 'cuts'}, a /24 has become ${2 ** n === 1 ? 'one block' : `${2 ** n} blocks`} of ${256 / 2 ** n} addresses, each a /${24 + n}.`,
          (n) =>
            strip(
              Array.from({ length: 2 ** n }, (_, i) => '.' + (256 / 2 ** n) * i).join('|'),
              [],
              Array.from({ length: 2 ** n }, () => '/' + (24 + n)).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'A block can’t start just anywhere',
        `Since blocks come from halving, they have fixed places. A block of 64 can start at 0, 64, 128 or 192, but not at 32. In bits, it's clear why: behind the border, everything has to be zero at the start.

This is the rule that people trip over. There may be 64 addresses free in a row, and they still can't be used as one block, since they lie across a border.`,
        strip('0|32|64|96|128|160|192|224', [0, 2, 4, 6], 'here||here||here||here|'),
      ),
      page(
        'How much room should you leave?',
        `Counting devices is only half the job. A plan should still be right in five years, so ask what's going to grow. Tap the four teams of a restaurant.`,
        parts(
          'grid',
          'Guests=100 on a busy evening. A /25 has room for 126. With a bigger terrace, it’ll be tight.|Office=50 devices and rarely more. A /26 has 62 places.|Kitchen=25 today, and new ovens will want to be online, too. A /27 has 30.|Tills=10, and maybe two more one day. A /28 has 14.',
        ),
      ),
    ],
    [
      page(
        'Big stones first',
        `If you fill a jar with sand first, the big stones won't fit anymore. Blocks behave the same way. Lay out the largest one first, then the next, and nothing is left over between them. Start with the small ones, and you'll get gaps that no large block fits into.`,
        note(
          '10.0.0.0/24',
          'Guests, 100:.0 to .127|Office, 50:.128 to .191|Kitchen, 25:.192 to .223|Tills, 10:.224 to .239|Still free:.240 to .255',
        ),
      ),
    ],
  ),
  1339: lesson(
    [
      page(
        'Each laptop makes a decision',
        `You click, and before the first bit leaves, your laptop asks itself a single question: is the other one in my own network? If so, it sends directly. If not, it hands the packet to the router and trusts that this one knows what to do.

The laptop doesn't know any routes. It knows its own street, and it knows the way out.`,
        topo(
          'laptop Ana/10.0.0.5:0:0*|switch Switch:1:0|router Router/10.0.0.1:2:0|printer Printer/10.0.0.7:1:1|server Server/10.0.1.20:3:0',
          'Ana-Switch*|Switch-Printer|Switch-Router*|Router-Server*',
        ),
      ),
      page(
        'What the two ways look like',
        `Compare them step by step. Both begin with a question to everybody in the room. What differs is who's being asked for.`,
        flip(
          'Next door=“Who has 10.0.0.7?” The printer answers with its card address. The frame goes there directly, and the router never hears of it.',
          'Far away=“Who has 10.0.0.1?” That’s the router. The frame goes to the router’s card, but inside, the packet still says 10.0.1.20.',
          ladder(
            'Ana|Router|Printer',
            '0>2:10:26:Who has 10.0.0.7?|2>0:36:52:I do|0>2:62:80:The document!',
          ),
          ladder(
            'Ana|Router|Server',
            '0>1:10:22:Who has 10.0.0.1?|1>0:30:42:I do|0>1:50:62:For 10.0.1.20!|1>2:66:78:For 10.0.1.20!',
          ),
        ),
      ),
    ],
    [
      page(
        'A new envelope at every door',
        `Look at what's written where. The IP packet carries the final destination and keeps it all the way. The frame around it carries only the next station. At each router, the old frame goes into the bin, and a new one is made for the next stretch.

So the two addresses don't compete. One says where a packet is going, and the other says who gets it next.`,
        nest('Frame:to the router’s card|IP packet:to 10.0.1.20|Your data:the same all the way', 0),
      ),
      page(
        'Three wrong numbers, three symptoms',
        `Most devices get these settings automatically. When somebody types them in by hand, exactly three things can go wrong, and each looks different.`,
        choose('the mask is too wide|the router is missing|the router is in another network', [
          'If {}, distant devices look close. The laptop calls for them in its own network, and nobody answers.',
          'If {}, everything nearby works and nothing far away does. “The printer’s fine, but there’s no Internet.”',
          'If {}, the result is the same, although a number is filled in. A door only helps if it’s in your own room.',
        ]),
      ),
    ],
    [
      page(
        'Ask the machine itself',
        `You don't have to work it out in your head. Every computer can tell you what it would do. On Linux, that's the command \`ip route\`. The first line is the way out, and the second one says which network is considered close.

If somebody reports that “some things work”, look here before you look anywhere else.`,
        term(
          'ana@laptop',
          '$ ip route\ndefault via 10.0.0.1 dev eth0\n10.0.0.0/24 dev eth0 src 10.0.0.5\n$ ip route get 10.0.1.20\n10.0.1.20 via 10.0.0.1 dev eth0\n$ ip route get 10.0.0.7\n10.0.0.7 dev eth0',
          [1, 4],
        ),
      ),
    ],
  ),
  1340: lesson(
    [
      page(
        'About a million lines',
        `Your laptop needs two lines to find its way: my street, and everything else. A router in the middle of the Internet has no “everything else”. It has to know a way to every network there is, and by now, that's about a million lines.

For each packet, it searches through them. It does so several hundred million times a second, in special memory that costs a lot and eats a lot of power. So fewer lines aren't just tidy. They're money.`,
        columns(
          '1994:20|2004:140|2014:500|2024:950',
          ' k',
          'lines in a router of the core, in thousands',
        ),
      ),
      page(
        'Neighbors can share a line',
        `A company has eight branches with one network each. If the numbers lie next to each other, nobody outside needs to know all eight. One larger block describes them all.`,
        dial(
          'Bits for the network',
          '24|23|22|*21',
          (n) =>
            `A line with {} bits covers ${2 ** (24 - n) === 1 ? 'one branch' : `${2 ** (24 - n)} branches`}. For eight branches, you need ${8 / 2 ** (24 - n) === 1 ? 'a single line' : `${8 / 2 ** (24 - n)} lines`}.`,
          (n) =>
            strip(
              '0|1|2|3|4|5|6|7',
              Array.from({ length: 2 ** (24 - n) }, (_, i) => i),
              '',
            ),
        ),
      ),
    ],
    [
      page(
        'The more exact line wins',
        `One day, branch 5 moves to the other side of the country. Does the beautiful short line have to go? No. You add a second one that's meant for branch 5 alone.

Now two lines fit the same packet. Routers have a simple rule for that. The line with more bits wins, because it says more precisely what it means. This [[longest match]] lets you state a rule and an exception, without changing the rule.`,
        note(
          'A packet for 10.4.5.9',
          'Everything:fits, 0 bits|10.4.0.0/21:fits, 21 bits|10.4.5.0/24:fits, 24 bits, wins|10.4.6.0/24:doesn’t fit',
        ),
      ),
      page(
        'It only works with a plan',
        `Whether networks can be summarized is decided on the day somebody hands out the numbers. Afterward, it's hard to fix.`,
        flip(
          'Planned=North gets 0 to 7, and south gets 8 to 15. One line each is enough, today and in ten years.',
          'Grown=Whoever came first got the next free number. Both regions are scattered, and each network needs a line of its own.',
          runs('0 to 7:N N N N N N N N|8 to 15:S S S S S S S S', [], true),
          runs('0 to 7:N S S N S N N S|8 to 15:N S N N S S N S', [], true),
        ),
      ),
    ],
    [
      page(
        'The morning the list got too long',
        `Many routers in use in 2014 had room for 512,000 lines. People knew that the limit would be reached one day. On August 12, a large provider announced some 15,000 extra lines by mistake, and for a few minutes, the world's list went over the edge.

Some routers forgot routes, others restarted. Shops, banks and game servers were hard to reach that morning. All of it because of a table that was a little too long.`,
        story(
          'Growing=For years, the list gets longer by about a hundred lines a day.|Slip=One provider splits its blocks by mistake: 15,000 new lines at once.|Over=The list passes 512,000. Older routers have no room left.|Repair=After minutes, the lines are gone. Owners change the settings of their old routers.',
        ),
      ),
    ],
  ),
  1341: lesson(
    [
      page(
        'The tunnel is narrower than the road',
        `Trucks on a highway are built to a certain height, and every bridge respects it. On the Internet, that height is 1,500 bytes. The largest size a link accepts is called its [[MTU]].

A tunnel, such as a VPN, puts your packet into a second envelope. That one needs space, too. If 80 bytes go to the outer envelope, only 1,420 are left for you. A full packet no longer fits through.`,
        header('Outer envelope:80!|Your packet:1420'),
      ),
      page(
        'How the sender finds out',
        `Nobody knows the narrowest point in advance, and it may be different for every destination. So the sender starts with full size and learns from the answer.`,
        walk(
          'Try=The laptop sends a packet of 1,500 bytes. On it is a note: please don’t cut.|Refuse=The router in front of the tunnel can’t send it on. It throws it away.|Tell=And it sends a message back: at most 1,420, please.|Adapt=The laptop remembers that for this destination and sends smaller packets.',
          (i) =>
            ladder(
              'Laptop|Tunnel|Office',
              [
                '0>1:10:30:1,500 bytes',
                '0>1x:10:30:1,500 bytes',
                '0>1x:10:30:1,500 bytes|1>0:44:62:At most 1,420!',
                '0>1x:10:30:1,500 bytes|1>0:44:62:At most 1,420!|0>1:74:88:1,420|1>2:90:104:1,420',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Small things work, large ones hang',
        `Now imagine a firewall whose owner thought: error messages are suspicious, let's block them all. The message about the limit is one of them. The laptop never hears about it and keeps sending full packets, which all vanish.

It's a nasty fault, since at first glance everything's fine. A ping works. The connection opens. You can even log in. Then you open a page with pictures, and it hangs forever.`,
        compare(
          'Works: Ping, login, short messages=These packets are small. They fit through every tunnel.',
          'Hangs: Photos, downloads, long lists=These packets are full. They disappear without a word.',
        ),
      ),
      page(
        'Who does the cutting?',
        `There are two opinions about what should happen to a packet that's too big. For a long time, both were allowed, and that's why you'll still read about the first one.`,
        flip(
          'The router cuts it=That was the plan in the old days. But one lost piece ruins the whole packet, putting it together costs memory, and routers have better things to do.',
          'The sender does=IPv6 allows nothing else, and IPv4 does it in practice. The sender cuts its data into the right size from the start, so nothing has to be repaired on the way.',
          strip('1–740|741–1480', [], 'piece 1|piece 2'),
          strip('1,420|1,420|1,420', [], 'packet 1|packet 2|packet 3'),
        ),
      ),
    ],
    [
      page(
        'Find the limit with ping',
        `You can look for the narrow place yourself. Forbid the cutting and send pings of different sizes. 28 bytes for the headers come on top of the number you type, so 1,392 stands for a packet of 1,420.

And if you run a firewall: let this one message through. It isn't an attack. It's the only way to say “your truck is too tall”.`,
        term(
          'ana@laptop',
          '$ ping -M do -s 1472 office\n(no answer)\n$ ping -M do -s 1393 office\n(no answer)\n$ ping -M do -s 1392 office\n1400 bytes from office: time=21 ms',
          [5],
        ),
      ),
    ],
  ),
  1342: lesson(
    [
      page(
        'Why packets are mortal',
        `Routers make mistakes. If one believes that the way leads to the second, and the second believes that it leads back, a packet travels in circles. Without a limit, it would do so forever, and more would come in every second.

That's why each packet carries a number, usually 64. Every router takes one off. At zero, the packet is thrown away, and whoever did it sends a short note to the sender. The number is called [[TTL]], “time to live”.`,
        topo(
          'laptop Ana/64 lives:0:0*|router One:1:0|router Two:2:0|server Server:3:0',
          'Ana>One*|One>Two*|Two-Server~',
        ),
      ),
      page(
        'What if you give it only one?',
        `Someone had a clever idea. You can send out a packet that's *supposed* to die. The note tells you who was holding it at the time.`,
        dial(
          'Lives',
          '1|2|3|4',
          (n) =>
            n === 4
              ? 'With {} lives, the packet reaches the server. Now you know the whole way.'
              : `With {} ${n === 1 ? 'life' : 'lives'}, it dies at router ${n}. The note comes back and carries that router’s address.`,
          (n) =>
            topo(
              `laptop You:0:0|router R1:1:0${n === 1 ? '*' : ''}|router R2:2:0${n === 2 ? '*' : ''}|router R3:3:0${n === 3 ? '*' : ''}|server Server:4:0${n === 4 ? '*' : ''}`,
              ['You-R1', 'R1-R2', 'R2-R3', 'R3-Server'].map((w, i) => w + (i < n ? '*' : '~')).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'The most popular abuse of an error message',
        `In 1987, Van Jacobson built a small program on this trick. It sends packets with one life, then with two, then with three, and writes down who reports back. It's called \`traceroute\`, or \`tracert\` on Windows, and people who look after networks still use it every day.

The stars are stations that don't send notes. That's allowed. It only matters whether something answers behind them.`,
        term(
          'ana@laptop',
          '$ traceroute example.com\n 1  10.0.0.1            2 ms\n 2  provider.example    9 ms\n 3  exchange.example   85 ms\n 4  * * *\n 5  cable.example      88 ms\n 6  abroad.example     91 ms\n 7  example.com        93 ms',
          [3, 4],
        ),
      ),
      page(
        'Four traps when reading it',
        `The list looks like a map with travel times. It's more like seven postcards from different people, written on different days.`,
        parts(
          'grid',
          'A star=The station doesn’t answer, or only rarely. If later ones do, it isn’t broken.|One slow line=Writing notes is a router’s least important job. If the ones behind it are fast, forget it.|A jump that stays=This one is real. From here on, every station is slower. It’s often an ocean.|Changing names=There are several roads of the same length, and each packet may take another one.',
        ),
      ),
    ],
    [
      page(
        'The way back is a different road',
        `Every time in the list includes the way back, and nobody promises that it's the same one. The note from station 5 may come home across another country. So a slow line can be caused by a road that you don't see at all.

To be sure, you need a second list from the other side. If you ever report a problem to a provider, send both. It'll save you three emails.`,
        topo(
          'laptop You:0:1*|router Paris:1:0|router Milan:1:2|server Server:2:1*',
          'You>Paris:there*|Paris>Server*|Server>Milan:and back|Milan>You',
        ),
      ),
    ],
  ),
  1343: lesson(
    [
      page(
        'A number for everything',
        `There are about four billion IPv4 addresses, and there are more phones than that. The next version uses 128 bits instead of 32. That isn't four times as many. It's four billion times four billion times four billion times as many.

An IPv6 address is written in eight groups. The first four say which network it is, and the last four say which device. The border always lies in the middle, so nobody has to count bits anymore.`,
        strip('2001|db8|5|a|3e22|fbff|fe10|4e05', [0, 1, 2, 3], '||the network||||the device|'),
      ),
      page(
        'Shorter, please',
        `Nobody likes to type 32 characters, let alone read them out over the phone. Two rules make most addresses bearable, and they only ever leave out zeros.`,
        walk(
          'In full=`2001:0db8:0000:0000:0000:0000:0000:0007`|Drop leading zeros=`2001:db8:0:0:0:0:0:7` In each group, zeros at the front can go.|Skip a row of zeros=`2001:db8::7` One double colon stands for as many zero groups as are missing.|Only once=If you did it twice, nobody would know how many belong where.',
        ),
      ),
    ],
    [
      page(
        'Nobody has to hand them out',
        `With IPv4, a device asks for an address and gets one from a list. With IPv6, it can do without. The router says every few minutes which network this is. The device takes that as the first half and makes up the second half by itself.

Might two devices pick the same one? With 18 billion billion possibilities per network, hardly. To be safe, each one asks around first whether the address is taken.`,
        ladder(
          'Your phone|Router',
          '1>0:6:24:This is 2001:db8:5:a!|0>1:40:58:Does anybody have ...4e05?|0>1:78:96:Hello, I’m ...4e05!',
        ),
      ),
      page(
        'The second half can give you away',
        `Where does the second half come from? In the beginning, devices built it from their network card's number, which never changes. That was practical for the devices, and very practical for everybody who wanted to recognize them.`,
        choose('from the card|at random for each place|at random every day', [
          'If it’s made {}, it’s the same at home, in the café and at work. A website can follow you across all three.',
          'If it’s made {}, your home address stays the same, and the café sees a stranger. That’s good for a printer.',
          'If it’s made {}, even the same website can’t connect today with yesterday. Phones and laptops do this for surfing.',
        ]),
      ),
    ],
    [
      page(
        'What this much room changes',
        `One estimate says that there are 7.5 billion billion grains of sand on all beaches. A single IPv6 network, like the one in your living room, has more than twice as many addresses.

So you can stop saving. Every network gets the same size, every device gets a public address, and nobody has to translate between inside and outside. The first half shows how careful people are, though: it still wants a plan, because routers want short lists.`,
        note(
          'How many are there?',
          'IPv4 addresses:4 billion|Grains of sand:7.5 billion billion|One IPv6 network:18 billion billion',
        ),
      ),
    ],
  ),
  1344: lesson(
    [
      page(
        'A handshake with side effects',
        `Two companies become one. The contracts are signed, there's cake, and on Monday, everybody is supposed to use the same systems. You connect the two networks and send a test packet from Oslo to Rome.

It arrives in Oslo. Both companies had used the same private addresses, starting at 10.0.0.0, since these belong to everybody. As long as the two didn't know each other, it was no problem at all.`,
        topo(
          'office Oslo/10.0.0.0:0:0*|office Bergen/10.1.0.0:0:1|router Router/?:1.5:0.5|office Rome/10.0.0.0:3:0*|office Lyon/10.1.0.0:3:1',
          'Oslo-Router|Bergen-Router|Rome-Router|Lyon-Router',
        ),
      ),
      page(
        'Four ways out',
        `Everybody in the meeting has a favorite. All four are used in real life, and each one has a bill attached.`,
        parts(
          'grid',
          'Renumber=One side gets new addresses. That’s work now and quiet afterward.|Translate=A box in between turns one address into another. It’s quick, and you’ll be explaining it for years.|IPv6=The new addresses are unique everywhere. But the old machine in the warehouse can’t do it.|Only what’s needed=Connect three systems instead of everything. Often that’s all that people really wanted.',
        ),
      ),
    ],
    [
      page(
        'First look for the pattern',
        `Before you move anything, draw the whole range. It has 16 large blocks, and on this map, you can see at once what's taken twice and where there's space.

Then don't just look for *any* free place. Look for free places that lie next to each other and start at the right number. If the second company gets 8 to 11, the routers can describe it in a single line.`,
        table(
          '10.0 to 10.3,10.4 to 10.7,10.8 to 10.11,10.12 to 10.15/both,free,free,free/both,north,free,free/both,south,free,free/free,free,free,free',
        ),
      ),
      page(
        'Moving an office in one weekend',
        `Changing the addresses of a whole office sounds like chaos. Done in the right order, it's a boring evening, and that's the best kind.`,
        walk(
          'Shorten=A week before, addresses are only lent for an hour instead of a week. Devices will ask often.|Prepare=The routers learn the new block. Nobody uses it yet.|Both at once=Servers get a second address and answer to old and new.|Switch=From Saturday on, only new addresses are handed out. After an hour, everybody has one.|Look=Who still uses the old block? There’s always a door lock or a scale.|Clean up=Only when the old block has been silent for two weeks does it go.',
        ),
      ),
    ],
    [
      page(
        'A plan for people you don’t know yet',
        `The person who gave Rome the address 10.0.0.0 didn't do anything wrong. It was simply the first one. Every plan lives longer than expected, and somebody else will have to continue it.

So leave gaps on purpose, write down why, and don't start at the very beginning of the range. Somewhere, there's a company that did, and you may be sharing a cake with them in five years.`,
        cheat(
          'A plan that lasts',
          'Blocks by region: So that one line describes each|Gaps: Room to double, right next to every office|Not 10.0.0.0: Everybody starts there. Pick a random place|One list: Who has what, since when, and why|Look first: Draw the map before you move anything',
        ),
      ),
    ],
  ),
}
