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
  code,
  lanes,
  strip,
  lengths,
  formula,
  note,
} from '../../read/model.ts'

export default {
  1377: lesson(
    [
      page(
        'The giant at the top',
        `For a long time, a server room looked like a family tree. Each rack had a small switch. All of them were plugged into two huge ones at the top, each as expensive as a house. And since loops are dangerous, one of the two just stood there and waited for the other to fail.

That worked as long as most data wanted to go *out*, to the visitors. Today, a single click on a shop sets off a hundred messages between servers in the same building. The top turned into a bottleneck, and a bigger giant didn't exist.`,
        topo(
          'switch Giant:1:0*|switch Spare:2:0|switch Rack 1:0:1|switch Rack 2:1:1|switch Rack 3:2:1|switch Rack 4:3:1',
          'Rack 1-Giant|Rack 2-Giant|Rack 3-Giant|Rack 4-Giant|Rack 1-Spare~|Rack 2-Spare~|Rack 3-Spare~|Rack 4-Spare~',
        ),
      ),
      page(
        'Tree or net?',
        `Here's the same room, wired in two ways. In both, a server in rack 1 wants to reach one in rack 3.`,
        choose(
          'Like a tree|Like a net',
          [
            '{}: everything squeezes through one box. If it fails, there’s a pause until the spare takes over. If it’s full, it’s full.',
            '{}: each lower switch is connected to each upper one. There are three ways now, and all three are in use at the same time.',
          ],
          (i) =>
            [
              topo(
                'switch Giant:1:0*|switch Rack 1:0:1*|switch Rack 2:1:1|switch Rack 3:2:1*',
                'Rack 1>Giant*|Giant>Rack 3*|Rack 2-Giant',
              ),
              topo(
                'switch X:0:0*|switch Y:1:0*|switch Z:2:0*|switch Rack 1:0:1*|switch Rack 2:1:1|switch Rack 3:2:1*',
                'Rack 1>X*|Rack 1>Y*|Rack 1>Z*|X>Rack 3*|Y>Rack 3*|Z>Rack 3*|Rack 2-X|Rack 2-Y|Rack 2-Z',
              ),
            ][i],
        ),
      ),
    ],
    [
      page(
        'An idea from the telephone exchange',
        `In 1953, Charles Clos worked at Bell Labs on a money problem. How do you build a huge telephone exchange without a huge, expensive switch? The answer: from many small ones, in several layers, so that there's always another way through.

Fifty years later, data centers remembered. Lower switches are called leaves, upper ones spines, and the whole thing is a [[leaf-spine network]]. Any two racks are the same distance apart. Need more room for traffic? Add a spine. Need more servers? Add a leaf. In ten years, Google grew the network of its buildings a hundredfold this way, with ordinary parts.`,
        lengths(
          'Google, 2015:1|Later, with the same idea:13',
          ' petabits',
          'Per second, inside one building. A petabit is a million gigabits.',
        ),
      ),
      page(
        'How many spines are enough?',
        `A leaf with 24 servers at 25 gigabits would need 600 gigabits upward if everybody talked at once. Each spine adds 100. The ratio between the two is called [[oversubscription]].`,
        dial(
          'Spines',
          '1|2|3|4|6',
          (n) =>
            `With {} ${n === 1 ? 'spine' : 'spines'}, the ratio is ${6 / n} to 1, and if everybody talks at once, each server gets ${((100 * n) / 24).toFixed(0)} gigabits. ${n < 2 ? 'And if this one breaks, everything stops.' : n < 4 ? 'For websites, that’s perfectly normal.' : n < 6 ? 'Good, and one of them may break.' : 'Full speed for all. People who train AI models pay for that.'}`,
          (n) => columns(`Wanted:600|Fits:${n * 100}`, '', 'Gbit/s from one rack'),
        ),
      ),
    ],
    [
      page(
        'Nothing is free',
        `Many ways don't help a single conversation. All its packets take the same way, so that they stay in order, and you saw in unit 4 what happens when two big ones choose the same. So one copy between two servers is never faster than one cable.

And then there are the cables themselves. Forty leaves and eight spines make 320 of them, and each one can be plugged in wrong. Nobody sets up such a network by hand. The switches find their neighbors and talk BGP to each other, the same language as the big providers. Only the plan is made by people.`,
        cheat(
          'A leaf-spine network',
          'Distance: Any two racks are three switches apart|Not enough room between racks: Add a spine|Not enough places for servers: Add a leaf|One spine breaks: Everything runs on, a bit slower|One big copy: Still only as fast as one cable',
        ),
      ),
    ],
  ),
  1378: lesson(
    [
      page(
        'Moving without a new address',
        `In a cloud, computers are only programs that pretend to be computers. They're called [[virtual machines]], and you can move one from one host to another while it's running. It takes a second, and nobody notices.

There's just one snag. In unit 3, you learned that an address says *where* something is. Machine 10.0.0.2 moves to another rack, where all addresses begin with something else. If it takes a new one, all connections break. If it keeps the old one, no router can find it anymore.`,
        compare(
          'What the routers want=An address that says where a machine is',
          'What the machine wants=An address that stays the same, wherever it runs',
        ),
      ),
      page(
        'A letter inside a letter',
        `The way out is a second envelope. The outer one says where, and the inner one says who. Open the packet, layer by layer.`,
        parts(
          'nest',
          'Outer address=From host 172.16.0.1 to host 172.16.0.3. That’s all the real network ever reads.|UDP, port 4789=For the switches, it’s an ordinary packet. They don’t need to know about any of this.|Network number=7001 is the bakery. It keeps the customers apart, even if they use the same addresses.|Inner address=From 10.0.0.1 to 10.0.0.2. The machine thinks it’s on a local network with its friends.',
        ),
      ),
    ],
    [
      page(
        'Sixteen million private networks',
        `Two customers of a cloud don't know each other, and both like the address 10.0.0.1. Everybody does. VLANs would keep them apart, but there are only about four thousand of those, and a large cloud has millions of customers.

So a new wrapping got more digits: 24 bits for the network number instead of 12. It's called [[VXLAN]], and what lies on top of the real network is an [[overlay]]. Containers use the same trick. If you've ever started something in Kubernetes, there was probably a network like this running underneath.`,
        lengths(
          'Numbers for a VLAN:4096|Numbers for a VXLAN:16777216',
          '',
          'How many separate networks are possible',
        ),
      ),
      page(
        'Follow one packet',
        `The bakery's shop wants something from its order system, which has just moved from host B to host C. Here's how the packet finds it.`,
        walk(
          'Write=The machine sends to 10.0.0.2, as always. It has no idea that anything has moved.|Look up=Host A looks in its list: network 7001, address 10.0.0.2. It lives on host C now.|Wrap=The packet gets its second envelope, addressed to host C. The real network carries it there.|Unwrap=Host C takes off the envelope, reads the number 7001, and hands the letter to the right machine.',
          (i) =>
            topo(
              `server Host A:0:0${i < 3 ? '*' : ''}|server Host B:1:0|server Host C:2:0${i === 3 ? '*' : ''}|switch Real network:1:1${i === 2 ? '*' : ''}`,
              i < 2
                ? 'Host A-Real network|Host B-Real network|Real network-Host C'
                : 'Host A>Real network*|Host B-Real network|Real network>Host C*',
            ),
        ),
      ),
    ],
    [
      page(
        'The envelope takes up room',
        `The second envelope is 50 bytes thick. A full packet of 1,500 bytes becomes 1,550, and an ordinary network won't take that. Small things work, big ones get stuck: you know this pattern from the lesson on packet sizes. Either you let the machines send 1,450 at most, or you allow larger packets in the real network. Most data centers do the second.

The other weak spot is the list. If a machine moves and the hosts don't hear about it, packets go to a house where nobody lives anymore. So large clouds have a program of their own that does nothing but keep this list correct.`,
        formula('1500:the packet|+|50:the envelope|=|1550:too big for most links'),
      ),
    ],
  ),
  1379: lesson(
    [
      page(
        'What the hotel can see',
        `You're sitting in a hotel, and you need a file from the server in your office. Its address is 10.20.0.5, and that one doesn't exist out on the Internet. You could open the server to the whole world. Please don't.

A [[VPN]] builds a tunnel. Your packet for 10.20.0.5 is locked with a key and put into a second packet, which goes to the office's front door. There, it's unlocked and sent on. It's the same trick with two envelopes as before, except that this time, the inner one is sealed.`,
        compare(
          'What the hotel sees=Packets from you to 203.0.113.7, full of noise. How many, how large, and when',
          'What’s inside=You ask the server 10.20.0.5 for the price list, and it answers',
        ),
      ),
      page(
        'Everything, or only the office?',
        `Which packets belong in the tunnel is up to you. Both answers are common, and each one annoys somebody. Compare the way of a video call.`,
        choose(
          'Only the office|Everything',
          [
            '{} goes through the tunnel. Your video call stays fast. But the company can’t protect you from what you do outside of it.',
            '{} goes through the tunnel. In a strange Wi-Fi, that’s comforting. But each video first travels to the office and then back out.',
          ],
          (i) =>
            topo(
              'laptop You:0:0*|router Office door:1:0*|server Server:2:0|net Internet:1:1',
              [
                'You>Office door*|Office door>Server*|You>Internet',
                'You>Office door*|Office door>Server*|Office door>Internet*',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'One list, two jobs',
        `Since March 2020, a very small VPN has been part of Linux: WireGuard. All it needs is a key for the other side, an address, and a list called AllowedIPs. The list is the interesting part, because it works in both directions.

For packets going out, it's a signpost: what's in the list goes into the tunnel. For packets coming in, it's a bouncer. If the office suddenly sent something from an address that isn't in the list, it would be thrown away. So the list says what the other side is trusted with.`,
        code(
          `[Peer]
PublicKey = hT3x...9Qk=
Endpoint = 203.0.113.7:51820
AllowedIPs = 10.20.0.0/16,
             10.30.0.0/16`,
          [3, 4],
          'The whole setup for one office',
        ),
      ),
      page(
        'Through the tunnel, step by step',
        `Your laptop asks the server for the price list. The packet starts out readable, and that's how it arrives. Watch what happens in between.`,
        walk(
          'Look at the list=10.20.0.5 is part of 10.20.0.0/16. So it belongs in the tunnel.|Lock it=The whole packet, address included, is encrypted with a key that only the office has.|Carry it=A second packet brings it to 203.0.113.7. For all routers on the way, it’s UDP like any other.|Unlock it=The office’s door opens it and checks: may this laptop use this sender’s address? Then it passes the packet on.',
          (i) =>
            lanes(
              'Laptop|Door|Server',
              ['0 10.20.0.5: tunnel', '0 lock it', '0>1 noise', '1>2 price list?']
                .slice(0, i + 1)
                .join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'When both houses have the same number',
        `Some problems with VPNs aren't about keys at all. Suppose your home uses 192.168.1.0/24, and the office does too. You want the office's printer at 192.168.1.17, but your laptop is certain that this one is right here in the house. It never even asks the tunnel.

No setting really helps, because the address simply isn't unique. That's why good offices pick unusual ranges, such as 10.83.0.0/16, before the first cable is laid. Nobody thanks you for it, and everybody would curse you without it.`,
        cheat(
          'When the tunnel acts up',
          'Nothing at all: Is UDP blocked, or the clock wrong?|It connects, but no server answers: Is the range in the list?|Small things work, big ones hang: Packets too large, try 1420|The home printer is gone: Its range is in the list, too|Everything goes in circles: The door itself is in the tunnel',
        ),
      ),
    ],
  ),
  1380: lesson(
    [
      page(
        'Same parts, no screws',
        `You open an account with a cloud provider and click on “Create network”. Three seconds later, you own a router, a few subnets and a firewall in a building you'll never see. No one plugged in a cable. It's an overlay like two lessons ago, with a nice page in front of it.

The names are new, and they sound as if there were much to learn. There isn't. Nearly everything is an old friend from the units before.`,
        table(
          'In your cellar,In the cloud/The building’s network,VPC/One floor,Subnet/Signpost in the router,Route table/Cable to the provider,Internet gateway/Shared address with a notebook,NAT gateway/Firewall at each machine,Security group',
        ),
      ),
      page(
        'What do the gates do?',
        `A network in the cloud is closed at first. Nobody gets in, and nobody gets out. Then you add gates, and each one opens it in a different way.`,
        parts(
          'grid',
          'Internet gateway=In both directions. For machines that have a public address and are meant to be visited.|NAT gateway=Only from the inside out. Machines can fetch updates, and nobody can call them.|VPN gateway=A tunnel to your office. The cloud becomes one more floor of your building.|Peering=A direct door to another network in the same cloud. It only works if the address ranges don’t overlap.',
        ),
      ),
    ],
    [
      page(
        'What makes a subnet public?',
        `There's no switch called “public”. That surprises many people, and some of them find out the hard way. A subnet is public if its route table has one certain line: everything I don't know goes to the Internet gateway. That's all.

So you can't tell from the name. A subnet called “private-db” with that line is wide open, as soon as a machine in it has a public address. When you check a network, don't read the names. Read the tables.`,
        topo(
          'net Internet:0:0|router Gateway:1:0*|server Web:2:0*|database Data:2:1',
          'Internet-Gateway|Gateway-Web:0.0.0.0/0|Web-Data',
        ),
      ),
      page(
        'Two tables, one line apart',
        `Turn over and compare. The first line is the same everywhere: machines in the same network always find each other.`,
        flip(
          'Public=The second line leads to the Internet gateway. Visitors can come in, if the firewall lets them.',
          'Private=The second line leads to the NAT gateway. Your machines can call out, but no call comes in.',
          table('If it’s for …,then go to …/10.0.x.x,the network itself/anything else,Internet gateway'),
          table('If it’s for …,then go to …/10.0.x.x,the network itself/anything else,NAT gateway'),
        ),
      ),
    ],
    [
      page(
        'Things that are hard to change later',
        `You can delete a rule in the cloud with one click. An address range, you can't. If you take 10.0.0.0/16 for everything, because that's what the example said, you can never connect two of your networks. Both are the same. So give each its own range from the start, even if there's just one.

And read the price list for things that don't look like things. The NAT gateway charges for every gigabyte. So does traffic between two buildings of the same provider. A chatty program in the wrong place has surprised many a team at the end of the month.`,
        cheat(
          'Before you click',
          'Range: A different one for each network|Buildings: At least two, with a subnet each|Public: Only what visitors have to reach|Database: No way out at all, if possible|Costs: NAT and traffic between buildings add up',
        ),
      ),
    ],
  ),
  1381: lesson(
    [
      page(
        'The first match decides',
        `A firewall is a list of rules and a packet that walks down it. At each rule, there's one question: does this fit you? If so, the rule decides, and the walk is over. All other rules might as well not exist.

So it's not only what the rules say that counts, but where they stand. “Drop everything” at the end of the list is good advice. The same line at the top is an outage. Many a person has made that mistake over the network, on the very machine they were connected to.`,
        table(
          'No.,Who,Where,What happens/1,anyone,web server 443,let in/2,office,anywhere 22,let in/3,anyone,anywhere,drop',
        ),
      ),
      page(
        'A packet walks down the list',
        `The office wants to repair a server and connects to port 22. Follow the packet through the table from the last page.`,
        walk(
          'Rule 1=“Anyone, to port 443.” The packet wants port 22. Doesn’t fit, next one.|Rule 2=“Office, to port 22.” Both fit. Let in, and the walk ends here.|Rule 3=“Anyone, anywhere: drop.” It would fit, too. But nobody asks it anymore.',
          (i) => strip('1|2|3', [Math.min(i, 1)], ['no||', 'no|yes!|', 'no|yes!|not asked'][i]),
        ),
      ),
    ],
    [
      page(
        'Rules that nobody wakes up',
        `Lists grow for years. Someone adds a rule for a project, the project ends, the rule stays. After ten years, there are 900 of them, and nobody dares to touch any.

Some never even had a chance. If rule 12 drops everything from a certain network, rule 340 can allow as much as it likes. It's in the shadow of the first one. Every firewall counts how often a rule was used. Rules with a zero are the best place to start cleaning up: they're either not needed, or they stand in the wrong place, and both are worth knowing.`,
        code(
          ` 12  drop   10.9.0.0/16  any      48210
 87  allow  anyone       443   9120443
340  allow  10.9.4.7     5432        0
341  allow  office       22        318
999  drop   anyone       any     77031`,
          [2],
          'The last column says how often a rule was used',
        ),
      ),
      page(
        'Drop it, or say no?',
        `If a packet isn't welcome, there are two ways to treat it. The other side notices the difference, and so does anyone who's looking for a fault.`,
        choose(
          'Drop|Reject',
          [
            '{}: no answer at all. A stranger learns nothing, not even that there’s a machine. But your own colleague waits a minute and has no idea why.',
            '{}: a short “not allowed” comes back. Everybody knows at once what’s going on. Inside your own network, that’s usually kinder.',
          ],
          (i) =>
            lanes(
              'Guest|Firewall',
              ['0>1 hello?|0>1 hello?|0>1 hello?|0 gives up', '0>1 hello?|1>0 not allowed'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Does the wall have a memory?',
        `You let your web server ask a stranger's server for something. The answer comes from outside, to some port like 51,000. No rule mentions that port. Is it dropped?

It depends. A [[stateful firewall]] remembers every conversation that was allowed, and lets the answers through by itself. A simple one looks at each packet as if it were the first of its life. Then you need a rule for the way back as well. Clouds have both kinds. Security groups remember, and network ACLs don't. Mixing them up is one of the most popular ways to lose an afternoon.`,
        compare(
          'With a memory=Security groups, most home routers, nftables with “established”',
          'Without one=Network ACLs, many big routers. Fast, but you have to think of both directions',
        ),
      ),
    ],
  ),
  1382: lesson(
    [
      page(
        'Five hundred small minds',
        `In unit 4, each router thought for itself. It listened to its neighbors, calculated, and wrote its own table. That's wonderfully robust. But try to get 500 of them to do something unusual, such as “send the backup over the cheap line tonight”. You'd have to persuade each one.

In 2008, a group at Stanford suggested splitting the box. It keeps what it's good at: compare a packet with a table and act on it, in billionths of a second. The thinking moves into one ordinary program that sees the whole network and writes all the tables. This is called [[software-defined networking]].`,
        topo(
          'server Controller:1:0*|switch A:0:1|switch B:1:1|switch C:2:1',
          'Controller>A~|Controller>B~|Controller>C~|A-B|B-C',
        ),
      ),
      page(
        'One table, many professions',
        `If you look closely, all the boxes you've met do the same thing: if a packet looks like this, then do that. Only the columns differ.`,
        parts(
          'grid',
          'Switch=If the MAC address is this, send it out of that socket.|Router=If the address begins like this, send it there, and take 1 off its time to live.|Firewall=If address and port look like this, throw it away.|NAT=If it comes from inside, write in another address, then send it on.|Load balancer=If it’s for this address, write in the address of server 3.',
        ),
      ),
    ],
    [
      page(
        'What you can do if you see everything',
        `Lines between data centers cost a fortune, and for safety, they usually run at 30 to 40% on average. The rest is kept free, since no router knows what the others are planning.

Google built its own network with one mind for all lines, called B4. It knows which copies are urgent and which can wait until midnight. So it fills the gaps with those that can wait. In 2013, the company reported that many lines ran close to 100%, and all of them at 70% on average. That's nearly double from the same glass.`,
        columns('Usual:35|B4, average:70|B4, busiest lines:98', '%', 'How full the long lines are'),
      ),
      page(
        'What if the switch doesn’t know?',
        `A packet arrives, and no line in the table fits. The box can't think, so it has to ask. Go through it once.`,
        walk(
          'Unknown=The first packet of a new conversation comes in. Nothing in the table fits.|Ask=The switch sends it to the controller. “What should I do with this?”|Learn=The controller decides and writes a line into the table, perhaps into the tables of all switches on the way.|Go=From now on, the switch knows. The second packet passes in a billionth of a second. The first one needed several milliseconds.',
          (i) =>
            lanes(
              'Laptop|Switch|Controller',
              ['0>1 packet 1', '1>2 what’s this?', '2>1 send it to B', '0>1 packet 2']
                .slice(0, i + 1)
                .join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'And if the mind is gone?',
        `One program for everything sounds like one thing that can break. So what happens when the controller fails? Nothing, at first. The tables are still in the switches, and packets are still being sent. The network just can't learn anything new. It's a car with its steering locked, on a straight road.

That's the reason for running three controllers that agree with each other. And it's why the best rules are written before they're needed. A switch that never has to ask can't be left without an answer.`,
        cheat(
          'Thinking and doing',
          'The hands: Compare, act, count, in every box|The mind: One program, sees everything, writes tables|Mind gone: The hands go on with what they know|Write ahead: No questions, no waiting|Table space: Small and expensive, so keep lines general',
        ),
      ),
    ],
  ),
  1383: lesson(
    [
      page(
        'One question, forty answers',
        `Someone types two words into a search box. Behind it, a server asks forty others at the same time: “What have you got?” All forty are fast. All forty answer within the same fifty millionths of a second. That's exactly what everybody wanted.

And it's the problem. Forty packets want to get into the same cable at the same moment. The switch has a small buffer in front of it, the buffer runs over, and pieces of the answers fall on the floor. This is called [[incast]]: many to one, all at once.`,
        topo(
          'server 1:0:0|server 2:0:1|server …:0:2|server 40:0:3|switch Switch:1:1.5*|laptop Asks:2:1.5*',
          '1>Switch|2>Switch|…>Switch|40>Switch|Switch-Asks:too narrow',
        ),
      ),
      page(
        'When does it run over?',
        `Each server sends 32 kilobytes, about 22 packets. The switch has 256 kilobytes of room for this cable. Turn up the number of servers.`,
        dial(
          'Servers',
          '4|8|16|40|60',
          (n) =>
            `{} servers send ${(n * 32).toLocaleString('en-US')} KB in the same instant. ${n * 32 <= 256 ? 'It fits, and everybody’s done in a fraction of a millisecond.' : `At most, 256 KB can wait. About ${Math.round(100 - (100 * 288) / (n * 32))}% are thrown away.`}`,
          (n) => columns(`Arrives:${n * 32}|Room:256`, ' KB'),
        ),
      ),
    ],
    [
      page(
        'A tiny loss with a long tail',
        `So a few packets are lost. TCP repeats them, doesn't it? Yes, but remember the timer from unit 6. It waits at least 200 milliseconds, because it was made for connections across continents. In this building, a round trip takes a tenth of a millisecond.

It's as if you dropped your pen, and you waited five hours before picking it up. In 2009, researchers in Pittsburgh showed that the useful speed can drop by 90% this way. The line is empty, all servers are ready, and everybody is staring at a clock.`,
        lengths('One round trip:0.1|The timer waits:200', ' ms', 'Inside a data center'),
      ),
      page(
        'Three ways to ask the same forty',
        `The question is the same, and so are the servers and the switch. Only the moment of the answer changes.`,
        race(
          'All at once:200.3|In groups of eight:1.5|With random pauses:1.8',
          'ms',
          'The time until the last of 40 answers is complete.',
        ),
      ),
    ],
    [
      page(
        'Slower is faster',
        `It's a strange cure: you make everybody a little slower, and the whole thing gets a hundred times faster. You've seen this before, with the phones in unit 7 and the early marks in unit 5. Whenever many act in step, a bit of disorder helps.

The other cures go to the root. A shorter timer picks up the pen right away. Marks instead of losses warn the senders before the buffer is full. And a bigger buffer? It moves the cliff, and it costs money and delay. With sixty servers, you're standing in front of it again.`,
        cheat(
          'Too many answers at once',
          'Ask in groups: The next eight when the first are done|Add random pauses: A millisecond is plenty|Shorten the timer: 5 ms instead of 200|Mark early: Senders slow down before anything is lost|Ask for less: Does it need 32 KB from each?',
        ),
      ),
    ],
  ),
  1384: lesson(
    [
      page(
        'The order',
        `A shop for hiking boots runs on two computers in a cellar. Last winter, a water pipe burst, and it was offline for three days. The owners want to move to the cloud, and they have three wishes.

It mustn't happen again. Nobody should be able to look at the customers' data. And please, no surprises on the bill. There's no word about subnets or route tables, and there never is. Turning wishes into a drawing is your part of the job.`,
        note(
          'Three wishes',
          'One building fails: The shop stays open|Customer data: Out of reach for strangers|The bill: Below $1,000 per month|On a busy evening: It takes three web servers',
        ),
      ),
      page(
        'Build it up',
        `Begin with the simplest thing that works, and answer one wish after the other. The new part is always the yellow one.`,
        walk(
          'One server=The shop runs. But if this one fails, it’s the cellar all over again.|A front door=Visitors only see one address. Behind it, there can be as many servers as you like, and none of them is public.|Two buildings=Each one has enough servers for a busy evening. If one is gone, the other doesn’t even get nervous.|A twin=The database writes everything twice, once per building. Now the data survives as well.',
          (i) =>
            topo(
              [
                'phone Guests:0:0|server A1:2:0*|database Data:3:0',
                'phone Guests:0:0|balancer Door:1:0*|server A1:2:0|server A2:2:1|database Data:3:0',
                'phone Guests:0:0|balancer Door:1:0|server A1:2:0|server B1:2:1*|database Data:3:0',
                'phone Guests:0:0|balancer Door:1:0|server A1:2:0|server B1:2:1|database Data:3:0|database Twin:3:1*',
              ][i],
              [
                'Guests>A1|A1-Data',
                'Guests>Door|Door>A1|Door>A2|A1-Data|A2-Data',
                'Guests>Door|Door>A1|Door>B1|A1-Data|B1-Data',
                'Guests>Door|Door>A1|Door>B1|A1-Data|B1-Data|Data-Twin~',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What can break together?',
        `Cloud providers call their buildings availability zones. Each one has its own power, its own cooling and its own cables, and they're a few kilometers apart. That's far enough for a fire, and near enough for the databases to keep in step, about a millisecond away.

Now for the arithmetic that many people get wrong. If you need three servers, two in each building won't do. When one building is gone, two are left, and the shop breaks down just when everybody's looking. The number you need has to fit into what's *left*.`,
        formula('3:needed|×|2:buildings|=|6:servers'),
      ),
      page(
        'Who may talk to whom?',
        `Three layers, and each one only opens its door to the one above. Tap through them from the outside in.`,
        parts(
          'stack',
          'Front door=Public. Anyone may come, but only to port 443. This is the only thing strangers ever find.|Web servers=Private. They only answer the front door. Updates are fetched through the NAT gateway.|Database=Private, without any way out. It only answers the web servers, on port 5432, and nobody else.|The team=Comes in through the VPN. Port 22 isn’t open to the world, not even “only for today”.',
        ),
      ),
    ],
    [
      page(
        'Moving day',
        `The plan is good. Now you have to get there without closing the shop, and that's a craft of its own. First, connect the cellar and the cloud with a tunnel. Copy the database and keep the copy fresh. Then send one guest in a hundred to the new place, and look closely.

If all goes well, make it ten, then fifty, then everybody. And the most important part of the plan is the page you hope you'll never need: how to get back in five minutes. Leave the old servers running for two more weeks. They cost a little, and they let you sleep.`,
        talk(
          'Owner: And what if it goes wrong?|You: Then we turn one switch, and we’re back in the cellar.|Owner: I never thought I’d be glad to hear that.',
        ),
      ),
    ],
  ),
}
