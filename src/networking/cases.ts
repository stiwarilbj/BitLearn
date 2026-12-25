import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, mock, sim, term, wire } from '../read/model.ts'

const mbit = (n: number) =>
  n >= 1000
    ? (n / 1000).toFixed(1) + ' Gbit/s'
    : n < 0.95
      ? n0(n * 1000) + ' kbit/s'
      : (n < 10 ? n.toFixed(1) : n0(n)) + ' Mbit/s'
const span = (s: number) =>
  s < 1
    ? Math.max(1, Math.round(s * 1000)) + ' ms'
    : s < 100
      ? (s < 10 ? s.toFixed(1) : n0(s)) + ' seconds'
      : s < 7200
        ? n0(s / 60) + ' minutes'
        : s < 172800
          ? n0(s / 3600) + ' hours'
          : (s / 86400).toFixed(1) + ' days'
const minus = (n: number) => (n < 0 ? '−' : '') + n0(Math.abs(n))

// Nine design interviews, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'A camera on the far barn',
    brief:
      'A farmer wants to watch the cows at night, because calves like to be born at three in the morning. The barn is 1.2 kilometers from the house. It has power, and nothing else. What do you put up?',
    aim: 'Do you calculate if the signal arrives before you climb onto a roof?',
    asks: [
      [
        'Can you see the barn from the house?',
        'From the kitchen, no. From the roof, yes. There’s one tall walnut tree near the line.',
        'So it can go through the air, if the dishes are high enough. The tree decides about the height, and it’s still growing.',
      ],
      [
        'How good does the picture have to be?',
        'I want to see if a cow is lying down. That’s all.',
        'That’s 2 to 4 Mbit/s for one camera. Nobody needs a fast link here. They need one that works in February.',
      ],
      [
        'What do you do when you see something?',
        'I put on my boots and go over.',
        'Then a delay of two seconds doesn’t matter at all. But the picture has to come up at once on a phone, half asleep, with one tap.',
      ],
      [
        'Would the mobile network do?',
        'There’s one bar at the barn if I hold the phone out of the window.',
        'So it’s no more than an emergency exit. It has a monthly price as well.',
      ],
    ],
    dials: [
      { name: 'Distance in meters', min: 100, max: 5000, step: 100, start: 1200 },
      { name: 'Each dish focuses by, in dB', min: 2, max: 25, step: 1, start: 13 },
      { name: 'Trees in the way', min: 0, max: 4, step: 1, start: 1 },
    ],
    math: ([m, gain, trees]) => {
      const lost = 47.2 + 20 * Math.log10(m) + trees * 10,
        left = 17 + 2 * gain - lost,
        spare = left + 82
      return [
        ['Lost on the way', n0(lost) + ' dB'],
        ['What arrives', minus(left) + ' dBm'],
        ['What the picture needs', '−82 dBm'],
        [spare >= 0 ? 'To spare' : 'Missing', n0(Math.abs(spare)) + ' dB'],
      ]
    },
    say: ([m, gain, trees]) => {
      const spare = 17 + 2 * gain - 47.2 - 20 * Math.log10(m) - trees * 10 + 82
      return spare < 0
        ? `The signal is ${n0(Math.abs(spare))} dB too weak. ${trees ? 'I’d get above the trees first, because each one costs as much as three times the distance.' : 'Larger dishes on both sides are the cheapest way out.'}`
        : spare < 10
          ? `It works today, with ${n0(spare)} dB to spare. That’s too little for me. Wet leaves or a dish that’s a bit crooked will eat it up.`
          : `There are ${n0(spare)} dB to spare. That’s enough for wet leaves, a cheap cable and a bird’s nest, so I’d stop here and not buy anything bigger.`
    },
    plan: wire(
      'House router:0:0|Dish on the house:1:0|Dish on the barn:2:0|Camera:3:0|Phone at the bed:0:1|Recorder:1:1|Mobile modem:2:1',
      '0>1 Cable with power|1>2 Radio, 1.2 km|2>3 Cable with power|0>4 Wi-Fi|0>5 The last two weeks|6>2 One bar, for alarms',
      [1, 2],
    ),
    steps: [
      [
        'Two dishes that see each other',
        'One on the roof of the house, one under the gable of the barn, both above the walnut tree. They only talk to each other. A single cable brings data and power to each, so nobody has to install a socket on a roof.',
        4,
        3,
      ],
      [
        'A picture in one tap',
        'The phone at the bed opens the picture directly from the camera. A recorder keeps two weeks, so the farmer can also look back. Nothing of this leaves the farm, and it works when the Internet doesn’t.',
        6,
        5,
      ],
      [
        'A small emergency exit',
        'If the radio link is silent for five minutes, a cheap mobile modem sends one message: “I can’t see the barn anymore.” One bar isn’t enough for pictures, but for this sentence, it is.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'link to the barn',
        'sent        17 dBm\nboth dishes 26 dB\nair, 1.2 km 109 dB\narrives     -66 dBm\nneeded      -82 dBm\nto spare    16 dB',
      ),
      mock(
        'card',
        'h The barn, 3:12 am\nrow Berta | lying down\nrow The others | asleep\nok Live, 0.4 seconds behind',
      ),
      mock(
        'card',
        'alert I can’t see the barn anymore\nrow Last picture | 3:07 am\nrow Sent over | mobile network',
      ),
    ],
    twists: [
      {
        name: 'The walnut tree',
        ask: 'It works all winter. In May, the picture gets worse every week. What’s going on?',
        weak: 'The camera is probably broken. I’d replace it.',
        strong:
          'Leaves are full of water, and water swallows radio. In winter, the beam went through bare branches. I’d look at the signal of the last months: a slow slope is a tree, a sudden step is a crooked dish. Then the barn’s dish goes up by a meter and a half.',
        at: [1, 2],
        look: term(
          'signal, by month',
          'February   -66 dBm\nMarch      -66 dBm\nApril      -71 dBm\nMay        -79 dBm\n\nneeded     -82 dBm',
        ),
      },
      {
        name: 'Lightning',
        ask: 'A thunderstorm. Afterward, the house router is dead, although nothing hit the house.',
        weak: 'Bad luck. That’s what insurance is for.',
        strong:
          'The cable to the roof is a perfect antenna for a strike nearby. I should’ve grounded the dish and put a protector where the cable enters the house. Even better is a few meters of fiber between the roof and the router. Glass doesn’t conduct anything.',
        at: [0, 1],
        look: mock(
          'card',
          'h From the roof to the router\nrow Dish and pole | grounded\nrow Cable at the wall | protector\nrow *Last 5 meters | glass',
        ),
      },
      {
        name: 'Four more barns',
        ask: 'The neighbors like it. Now five barns want cameras, all toward the same roof.',
        weak: 'Then we put five dishes on the roof.',
        strong:
          'I’d use one antenna on the roof that covers a wide angle and gives each barn its own turn. Five cameras need 20 Mbit/s together, so the air has plenty of room. What changes is the focus: a wide antenna is weaker, so I’d calculate the farthest barn again.',
        at: [1],
        look: mock(
          'card',
          'quiet One roof, five barns\nrow Far barn, 1.9 km | 11 dB to spare\nrow *Mill, 2.6 km | 3 dB to spare\nquiet The mill needs a larger dish',
        ),
      },
    ],
    more: [
      [
        'Why not a cable, if it’s only 1.2 kilometers?',
        'Copper is out, since Ethernet ends after 100 meters. Fiber would be wonderful, and the cable itself is cheap. The trench isn’t. If the farmer digs one for water next year anyway, I’d put an empty pipe in it.',
      ],
      [
        'Is it legal to send that strongly?',
        'Every country has a limit for what leaves the antenna, focus included. So I can’t simply add larger dishes on both sides. I may have to turn down the power on the sending side and gain on the receiving side.',
      ],
      [
        'Who else can watch the cows?',
        'Nobody, if I do my job. The factory password goes first. The camera gets no way to the Internet at all. If the farmer wants to look from a vacation, that goes through a tunnel to the house.',
      ],
    ],
    sheet: cheat(
      'A link through the air',
      'Need: 4 Mbit/s, not a gigabit|Budget: Sent + focus − distance − trees|Reserve: At least 10 dB, or May will find you|View: Above the tree, and above next year’s tree|Roof: Ground it, and put glass before the router',
    ),
    model: sim(
      'valley',
      {},
      'Carry 100 Mbit/s through heavy rain of 50 mm an hour, for $2,600 or less.',
      'rate>=100 rain>=50 cost<=2600',
    ),
  },
  {
    title: 'The school with one big network',
    brief:
      'A school has 1,200 devices in a single network. Twice this month, everything stood still for an hour: classrooms, telephones, even the bell. Nobody knows why. You have the summer vacation to fix it.',
    aim: 'Do you see that the size of the network turns a small mishap into a disaster?',
    asks: [
      [
        'What did it look like when it stood still?',
        'All the little lights on the switches were blinking like mad, all at the same time.',
        'That’s a circle. A single cable that leads back to where it came from, and every shout runs around forever.',
      ],
      [
        'How did it end, both times?',
        'The janitor pulled plugs until it was quiet. We never found out which one it was.',
        'So it was one socket in one room. In a network without walls, one socket is enough for the whole building.',
      ],
      [
        'What hangs on this network?',
        'Student laptops, grades, telephones, the bell and the heating.',
        'These have nothing to do with each other. A student’s laptop should never be able to see the grades, not even by accident.',
      ],
      [
        'What are the switches like?',
        'Bought in ten different years. About a third are the cheap kind without any settings.',
        'The cheap ones can’t stop a circle and can’t separate anything. I need their number and their places before I promise something.',
      ],
    ],
    dials: [
      { name: 'Devices', min: 100, max: 3000, step: 100, start: 1200 },
      { name: 'Shouts per device and minute', min: 1, max: 30, step: 1, start: 10 },
      { name: 'Separate networks', min: 1, max: 12, step: 1, start: 1 },
    ],
    math: ([devices, shouts, nets]) => {
      const each = Math.ceil(devices / nets),
        rate = (each * shouts) / 60
      return [
        ['Devices that hear each shout', n0(each)],
        ['Shouts per second', n0(rate)],
        ['Wi-Fi time spent on shouts', per(Math.min(100, rate * 0.05))],
        ['Stand still because of one circle', n0(each)],
      ]
    },
    say: ([devices, shouts, nets]) => {
      const each = Math.ceil(devices / nets),
        air = Math.min(100, (each * shouts) / 60 / 20)
      return `Everybody hears everybody’s shouts, and on Wi-Fi, they’re sent slowly, so that the last corner gets them. That takes ${per(air)} of the air. ${
        nets === 1
          ? 'Worse, one wrong cable stops the whole school.'
          : `One wrong cable now stops ${n0(each)} devices and leaves the others alone.`
      } ${each > 400 ? 'I’d cut it into smaller pieces.' : 'More pieces than this would only be more work.'}`
    },
    plan: wire(
      'Room switches:0:0|Main switch:1:0|Students:0:1|Office and grades:1:1|Router:2:0|Internet:3:0|Bell and heating:2:1',
      '0>1 Two cables, one sleeps|2>0 Network 20|3>1 Network 10|1>4 All, with labels|4>5 Way out|6>4 Network 30',
      [1, 4],
    ),
    steps: [
      [
        'No more circles',
        'The switches agree on a tree, and spare cables sleep until they’re needed. Sockets in classrooms get an extra rule: if another switch answers there, the socket turns itself off. The cheap switches are the first ones to be replaced.',
        2,
        1,
      ],
      [
        'Walls inside the cable',
        'Students, office and technology each get a network of their own, over the same cables. Between them stands the router, and it has a short list of who may talk to whom. Students to grades: no.',
        5,
        4,
      ],
      [
        'Give the bell its peace',
        'Bell, heating and telephones move into a third network that can’t reach the Internet, except for one address for updates. Whatever the students try out, the bell will ring.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'switch, room 114',
        '$ show spanning-tree\nsocket 1   to main    forwarding\nsocket 2   to main    asleep\nsocket 9   classroom  OFF\n\n9 heard another switch',
      ),
      mock(
        'card',
        'h Who may talk to whom?\nrow Students to Internet | yes\nrow *Students to grades | no\nrow Office to grades | yes\nrow Students to printer 3 | yes',
      ),
      mock(
        'card',
        'quiet Monday, 7:45 am\nrow Bell | network 30\nrow Heating | network 30\nok No way in from outside',
      ),
    ],
    twists: [
      {
        name: 'Under the desk',
        ask: 'First day of school. A student plugs both ends of a cable into the wall. What happens?',
        weak: 'Nothing. We told everyone not to do that.',
        strong:
          'The socket hears its own switch, notices the circle and turns itself off within a second or two. One desk is offline, and the other 1,199 devices don’t notice. I get a message with the number of the socket, so nobody has to pull plugs.',
        at: [0],
        look: mock(
          'card',
          'alert Socket 9 in room 114 is off\nrow Reason | it heard itself\nrow Others affected | none',
        ),
      },
      {
        name: 'The projector',
        ask: 'Teachers can’t find the projectors anymore. It worked before the vacation.',
        weak: 'I’ll put the teachers back into the network with everything else.',
        strong:
          'Projectors are found with a shout, and shouts stop at the router now. That’s what I wanted. So for this one kind of question, the router passes it on and brings back the answer. The wall stays, and it gets a small window.',
        at: [2, 4],
        look: term(
          'what the router passes on',
          'question   any projectors here?\nfrom       teachers, network 11\nto         projectors, network 31\nanswer     room 114, 10.4.31.14',
        ),
      },
      {
        name: 'No money',
        ask: 'The school can pay for 8 new switches, not for 22. What do you do?',
        weak: 'Then the project has to wait for a year.',
        strong:
          'I’d put the 8 where most devices come together, not where the oldest ones are. A cheap switch in a classroom can stay if it hangs on a good one, because the good one’s socket watches it. It can’t separate anything, so everybody in that room is in one network. For a classroom, that’s fine.',
        at: [0, 1],
        look: mock(
          'card',
          'quiet Where the 8 go\nrow Each floor’s cupboard | 6\nrow Server room | 2\nrow *Classrooms | keep the old ones',
        ),
      },
    ],
    more: [
      [
        'Why three networks and not thirty?',
        'Because somebody has to look after them when I’m gone. I separate what would hurt each other, and nothing else. A list with three names gets read. One with thirty gets ignored.',
      ],
      [
        'How do you move 1,200 devices without chaos?',
        'One floor per day, beginning with the smallest. The new networks exist next to the old one, and I move socket by socket. If something’s missing in the evening, that floor goes back, and I have a whole night to think.',
      ],
      [
        'What if a teacher needs access to everything?',
        'Then I ask for what. Usually, it’s two things, and both get a line on the list. “Everything” is what we had before.',
      ],
    ],
    sheet: cheat(
      'One building, many groups',
      'Circle: All lights blink together|Tree: Spare cables sleep|Sockets: Turn off if a switch answers|Walls: Students, office, technology|Window: Pass on only the shouts that are needed',
    ),
    model: sim(
      'spanning',
      {},
      'With a tree, cut two cables and still reach everybody with one shout that ends by itself.',
      'guard=1 cut>=2 reached=5 quiet=1',
    ),
  },
  {
    title: 'Forty branches, one plan',
    brief:
      'A bakery chain has 40 branches. In every one of them, the network looks the same: 192.168.1.0, straight out of the box. Now the owner wants all tills, cameras and ovens to report to headquarters. Give them addresses.',
    aim: 'Will your plan still be right when they open number 41, or buy a competitor?',
    asks: [
      [
        'What’s in one branch?',
        'Four tills, two cameras, an oven that phones home, and Wi-Fi for customers.',
        'About 30 devices, but three groups that shouldn’t see each other. So a branch needs several small networks, not one.',
      ],
      [
        'Is it a problem that they’re all the same?',
        'Not so far. Each one is alone.',
        'As soon as they’re connected, it is. Headquarters would have 40 tills with the same address and no way to tell them apart.',
      ],
      [
        'How many branches will there be in five years?',
        'Sixty, if things go well. We’re also talking to another chain.',
        'So I leave room for many more, and I leave some large blocks completely untouched. The other chain will bring its own plan.',
      ],
      [
        'Who installs a new branch?',
        'An electrician, with a sheet of paper from us.',
        'Then the plan must fit on that sheet. If the branch’s number is visible in its addresses, even the electrician can spot a mistake.',
      ],
    ],
    dials: [
      { name: 'Branches', min: 5, max: 500, step: 5, start: 40 },
      { name: 'Devices per network', min: 5, max: 250, step: 5, start: 30 },
      { name: 'Networks per branch', min: 1, max: 8, step: 1, start: 3 },
    ],
    math: ([branches, devices, nets]) => {
      const one = Math.ceil(Math.log2(devices + 3)),
        branch = one + Math.ceil(Math.log2(nets)),
        whole = branch + Math.ceil(Math.log2(branches))
      return [
        ['One network', `/${32 - one}, with ${n0(2 ** one - 2)} addresses`],
        ['One branch', `/${32 - branch}`],
        ['All branches together', `/${32 - whole}`],
        [
          'Part of the large 10.0.0.0/8 block',
          whole < 15 ? 'less than 0.1%' : per((100 * 2 ** whole) / 2 ** 24),
        ],
      ]
    },
    say: ([branches, devices, nets]) => {
      const one = Math.ceil(Math.log2(devices + 3)),
        branch = one + Math.ceil(Math.log2(nets)),
        room = 2 ** Math.ceil(Math.log2(branches))
      return `Each branch gets one block of ${n0(2 ** branch)} addresses and cuts it up itself. ${
        branch < 8
          ? 'I’d round that up to a /24, because then the third number is simply the number of the branch.'
          : branch === 8
            ? 'That’s a /24, so the third number is simply the number of the branch.'
            : 'That’s more than a /24, so the numbers get harder to read. I’d try to get by with fewer.'
      } The plan has room for ${n0(room)} branches, and you have ${n0(branches)}.`
    },
    plan: wire(
      'Tills:0:0|Branch router:1:0|Headquarters:2:0|Orders and stock:3:0|Ovens and cameras:0:1|Guest Wi-Fi:1:1|Branch 41:2:1',
      '0>1 10.1.7.0/26|1>2 Tunnel|2>3 Tills only|4>1 10.1.7.64/26|5>1 10.1.7.128/26|6>2 10.1.41.0/24',
      [1],
    ),
    steps: [
      [
        'The number on the door',
        'Branch 7 gets 10.1.7.0/24, branch 40 gets 10.1.40.0/24. Whoever sees an address in a log knows at once which shop it is. For headquarters, all of them together are a single line: 10.1.0.0/16.',
        4,
        3,
      ],
      [
        'The same three drawers everywhere',
        'Inside, each branch looks alike: tills in the first quarter, ovens and cameras in the second, guests in the third. The fourth stays empty, on purpose. The rules are the same as well, so there’s only one list to check.',
        6,
        5,
      ],
      [
        'Room for the next ones',
        'Branch 41 opens, and nobody has to think: 10.1.41.0/24, same sheet, one number changed. The blocks from 10.8 on stay empty for the day when they buy somebody.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'card',
        'h Sheet for the electrician\nrow Branch | 7\nrow *Its block | 10.1.7.0/24\nrow Router | 10.1.7.1\nquiet The third number is the branch',
      ),
      mock(
        'card',
        'h Every branch\nrow Tills | .0 to .63\nrow Ovens, cameras | .64 to .127\nrow Guests | .128 to .191\nrow *Empty | .192 to .255',
      ),
      term(
        'headquarters, all routes',
        '10.1.0.0/16   all branches\n10.2.0.0/16   offices\n10.8.0.0/13   empty, keep it so\n0.0.0.0/0     Internet',
      ),
    ],
    twists: [
      {
        name: 'The other chain',
        ask: 'They’ve bought it. It has 15 shops, and it uses 10.1.0.0 as well.',
        weak: 'We renumber all of them over the weekend.',
        strong:
          'Nobody renumbers 15 shops in a weekend and sleeps well. First, a translator at the border: to us, their 10.1 looks like 10.9. So we can work together from day one. Then we move shop by shop into 10.9 for real, and at the end, the translator is switched off.',
        at: [2, 6],
        look: term(
          'the translator, for now',
          'they say     we see\n10.1.3.20    10.9.3.20\n10.1.4.20    10.9.4.20\n\nmoved so far: 6 of 15 shops',
        ),
      },
      {
        name: 'A card from the bank',
        ask: 'The bank wants proof that guests can’t reach the tills.',
        weak: 'They have different addresses, so they can’t.',
        strong:
          'Different addresses alone prove nothing, because a router connects them. What counts is the rule: from the third drawer to the first, never. I’d show the bank that one rule, it’s the same in all 40 shops, and then I’d sit down in a shop with a laptop and try it.',
        at: [0, 5],
        look: term(
          'from the guest Wi-Fi',
          '$ curl 10.1.7.10\n\nno answer after 5 seconds\n\nrule 3: guests to tills, no',
        ),
      },
      {
        name: 'The flagship store',
        ask: 'A store in the airport needs 120 devices in the till network. Your drawer has 62.',
        weak: 'Then we make all drawers bigger, everywhere.',
        strong:
          'One exception shouldn’t change 40 good shops. The airport gets a second block, 10.1.107.0/24, just for its tills. I write down why. If a third shop needs this, then it isn’t an exception anymore, and I’ll think about the sheet again.',
        at: [0, 1],
        look: mock(
          'card',
          'h Exceptions\nrow Branch 12, airport | 10.1.107.0/24\nquiet 120 tills and scanners. Added in May.',
        ),
      },
    ],
    more: [
      [
        'Why waste so many addresses?',
        'Private ones cost nothing, and we’re using less than one percent of them. What’s expensive is the time of people who have to look something up. A plan you can read without a table is worth a few thousand empty numbers.',
      ],
      [
        'What would you do in IPv6?',
        'The same idea, only simpler. Every branch gets a block with 256 networks, and each network is always the same size. The question “How many devices fit in?” disappears.',
      ],
      [
        'How do you change 40 running shops?',
        'One per morning, before it opens. The tills get their new addresses from the router, so it’s mostly a restart. The oven is the one I’m worried about, because somebody typed its address in by hand eight years ago.',
      ],
    ],
    sheet: cheat(
      'A plan that lasts',
      'Readable: The branch’s number is in the address|Same: Three drawers, always in the same order|One line: All branches fit into one block|Empty: Leave whole blocks for surprises|Paper: If it doesn’t fit on a sheet, it’s too clever',
    ),
    model: sim(
      'merger',
      {},
      'Give the second company places without any clash, so that one line covers all of it.',
      'clash=0 lines=1',
    ),
  },
  {
    title: 'A detour for the hospital',
    brief:
      'A hospital keeps its patient files in a data center on the other side of the river. Last month, an excavator cut the cable. For two hours, nobody could see which medicine a patient was allowed to have. That must never happen again.',
    aim: 'Do you look for what two lines have in common, and for a plan if both fail?',
    asks: [
      [
        'Was there a second line?',
        'Yes! From another provider, even. It went down in the same second.',
        'So both ran through the same trench. Two contracts, one excavator. I need maps, not brochures.',
      ],
      [
        'How long may it take to switch over?',
        'The monitors at the beds have their own network. The files can be gone for a few seconds.',
        'So I don’t need magic. A few seconds are easy. The two hours are what I have to get rid of.',
      ],
      [
        'What do people do if there’s nothing at all?',
        'They call each other, and they guess. That’s the part that keeps me awake.',
        'Then the last safety net isn’t a line. It’s a copy of the most important facts, right there on the ward.',
      ],
      [
        'Who’s there at night if something breaks?',
        'A nurse and a doctor. The IT team comes at seven.',
        'So everything has to switch over by itself. And nobody should need to find the right cable at 3 am.',
      ],
    ],
    dials: [
      { name: 'Each line works, in %', min: 98, max: 99.9, step: 0.1, start: 99.5 },
      { name: 'Hours a year that hit both', min: 0, max: 12, step: 1, start: 4 },
      { name: 'Seconds until the detour', min: 1, max: 600, step: 1, start: 180 },
    ],
    math: ([up, both, swap]) => {
      const off = 1 - up / 100,
        falls = Math.max(1, (off * 8766) / 4)
      return [
        ['Offline with one line', span(off * 8766 * 3600)],
        ['With two, by chance', span(off ** 2 * 8766 * 3600)],
        ['Because of what they share', both ? both + (both === 1 ? ' hour' : ' hours') : 'nothing'],
        ['While switching over', span(falls * swap)],
      ]
    },
    say: ([up, both, swap]) => {
      const off = 1 - up / 100,
        chance = off ** 2 * 8766 * 3600,
        turns = Math.max(1, (off * 8766) / 4) * swap,
        shared = both * 3600
      return `${span(chance + turns + shared)} offline per year in total. ${
        shared > chance + turns
          ? 'Most of it comes from the shared trench, so a better line changes nothing. The second one has to go another way.'
          : turns > chance
            ? 'Most of it is lost while switching over. That’s a setting, and it doesn’t cost anything.'
            : 'What’s left is bad luck: both lines have to fail in the same hours.'
      }`
    },
    plan: wire(
      'Wards:0:0|Router A:1:0|Router C:2:0|Data center:3:0|Router B:1:1|Router D:2:1|Copy on the ward:0:1',
      '0>1 Way 1|1>2 Fiber over the bridge|2>3 Files|0>4 Way 2|4>5 Radio across the river|5>3 Files|0>6 Every 5 minutes',
      [1, 2],
    ),
    steps: [
      [
        'Draw what’s really there',
        'I ask both providers for the exact route and put the maps on top of each other. The bridge is the spot where everything meets: fiber, power and water. One line may stay there. The other has to leave.',
        4,
        3,
      ],
      [
        'A second way that’s really different',
        'It begins at another corner of the building, on another router with its own power. And it doesn’t cross the bridge at all: two dishes send across the river. The routers ask each other several times a second if the other side is alive, and know the detour in advance.',
        6,
        6,
      ],
      [
        'If all else fails',
        'Every five minutes, each ward saves the essentials: names, allergies, medicine. It fits on one computer with a battery and a printer. It isn’t pretty. It only has to be there on the worst day of the year.',
        7,
        7,
      ],
    ],
    looks: [
      mock(
        'card',
        'h Where do they meet?\nrow Street in front | 4 m apart\nrow *Bridge | same pipe\nrow Data center | same wall\nalert Two lines, one excavator',
      ),
      term(
        'router A, tonight',
        '03:12:07.10  bridge: no answer\n03:12:07.25  bridge: no answer\n03:12:07.40  bridge is down\n03:12:07.41  now using the radio',
      ),
      mock(
        'card',
        'alert No connection. Copy from 3:10 am\nh Room 12, bed 2\nrow *Allergic to | penicillin\nrow Last medicine | 11 pm',
      ),
    ],
    twists: [
      {
        name: 'Half dead',
        ask: 'The line is up, all lights are green, but every fifth packet gets lost. Your detour does nothing.',
        weak: 'If the line is up, it can’t be the network.',
        strong:
          'That’s the nastiest kind. A dead line is honest. A sick one isn’t. So the routers don’t only ask “Are you there?”, they also count how many answers are missing. Over a few percent, the line counts as down, and it stays down until it has been healthy for ten minutes. Otherwise, it flips back and forth.',
        at: [1, 2],
        look: term(
          'bridge, last minute',
          'asked      400\nanswered   322\nlost       19%\n\nstate      treated as down\nback when  10 minutes clean',
        ),
      },
      {
        name: 'Heavy rain',
        ask: 'It pours for an hour, and the radio link gets slow. The fiber over the bridge is being repaired.',
        weak: 'Then we have to buy a stronger radio.',
        strong:
          'At first, I’d make sure that the right things get through. Files on patients come first, then telephones. X-ray images can wait, and so can the backup. In the rain, the link still carries more than the files need. I’d test that before it rains, by turning the speed down on purpose.',
        at: [4, 5],
        look: mock(
          'card',
          'quiet Radio in heavy rain\nbar 9 | Patient files\nbar 14 | Telephones\nbar 77 | X-rays, slowed down\nok The wards notice nothing',
        ),
      },
      {
        name: 'The test',
        ask: 'You want to pull the plug on a real line, in a hospital, on purpose?',
        weak: 'No, that’s much too dangerous. We trust the setup.',
        strong:
          'Yes, on a Tuesday at ten, with everyone informed and a hand on the plug. If it goes wrong, it’s back in five seconds, and I’ve learned something. If I don’t dare to do it, I don’t have a second line. I have a hope.',
        at: [1, 4],
        look: mock(
          'card',
          'h Tuesday, 10:00\nrow Plug out | 10:00:00\nrow Everything on radio | 10:00:01\nrow Plug back in | 10:05:00\nok One window had to reload',
        ),
      },
    ],
    more: [
      [
        'Would a third line be better still?',
        'By the numbers, barely. With two really different ones, chance takes away minutes a year. I’d put the money into the copy on the ward instead, because it also helps when the data center itself is down.',
      ],
      [
        'How old may the copy be?',
        'I’d ask the doctors, not the engineers. Five minutes sounds fine to me, but if medicine is given every two minutes in intensive care, it isn’t fine there.',
      ],
      [
        'What if the provider doesn’t want to show you the map?',
        'Then I write it into the contract: the two routes never come closer than 50 meters, except at our own walls. If they can’t sign that, I know enough.',
      ],
    ],
    sheet: cheat(
      'A detour that works',
      'Map: Where do the two lines meet?|Different: Another corner, router, socket and river crossing|Fast: Known in advance, asked several times a second|Sick: Too many losses count as down|Last net: A copy on the ward, on paper if need be',
    ),
    model: sim(
      'spare',
      {},
      'These lines only work 99% of the time. Get by with at most one hour offline per year, with two of them.',
      'hours<=1 count<=2 up<=99',
    ),
  },
  {
    title: 'The backup eats the phone calls',
    brief:
      'A law firm with 60 people calls you. Every day from five o’clock on, their phone calls sound like robots under water. Their provider suggests a contract that costs three times as much. What do you suggest?',
    aim: 'Do you look at the queue before you sell a bigger pipe?',
    asks: [
      [
        'What begins at five?',
        'Hm. The backup, I think. All files go to the cloud.',
        'There it is. The backup takes whatever it can get, and that’s exactly what it’s supposed to do.',
      ],
      [
        'Can the other side hear you, or can you hear them?',
        'We hear them perfectly. They don’t understand us.',
        'So it’s only the way out that’s jammed. Uploads are often much slower than downloads, and nobody looks at that number on the contract.',
      ],
      [
        'How long do websites take at that time?',
        'Forever. But once they load, they’re fast.',
        'That’s waiting, not a lack of speed. Every packet stands in line behind the backup, somewhere in a box with too much memory.',
      ],
      [
        'When does the backup have to be done?',
        'By the time we open. Eight in the morning.',
        'It has 15 hours and needs a few. So it can easily let everyone else go first.',
      ],
    ],
    dials: [
      { name: 'Upload in Mbit/s', min: 5, max: 200, step: 5, start: 40 },
      { name: 'Calls at the same time', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Backup in GB', min: 5, max: 300, step: 5, start: 80 },
    ],
    math: ([up, calls, gb]) => {
      const voice = calls * 0.1,
        rest = Math.max(0.5, up - voice)
      return [
        ['All calls together', mbit(voice)],
        ['Part of the upload', per(Math.min(100, (100 * voice) / up))],
        ['Wait behind a full 1 MB buffer', span(8 / up)],
        ['The backup takes', span((gb * 8000) / rest)],
      ]
    },
    say: ([up, calls, gb]) => {
      const voice = calls * 0.1,
        hours = (gb * 8000) / Math.max(0.5, up - voice) / 3600
      return `${calls === 1 ? 'The call needs' : `All ${calls} calls need`} ${mbit(voice)}, ${
        voice / up > 0.5
          ? 'and that’s most of the line. Here, a faster one really makes sense.'
          : 'and there’s plenty of room for that. They only have to stand at the front.'
      } ${
        hours <= 15
          ? `The backup is done after ${span(hours * 3600)}, long before eight in the morning.`
          : `The backup would take ${span(hours * 3600)}. That doesn’t fit into one night, so it should only send what has changed.`
      }`
    },
    plan: wire(
      'Telephones:0:0|Backup server:0:1|Office router:1:0|Provider:2:0|Phone company:3:0|Cloud storage:3:1|A small watchman:1:1',
      '0>2 Marked “urgent”|1>2 Marked “can wait”|2>3 38 of 40 Mbit/s|3>4 Calls|3>5 Backup|6>2 Measures the wait',
      [2],
    ),
    steps: [
      [
        'Get the queue into your own house',
        'The queue is in the provider’s box, where I can’t change anything. So the office router sends a bit slower than the line allows, 38 instead of 40. Now the queue forms *here*, and here, I decide who goes first.',
        4,
        3,
      ],
      [
        'Two lanes',
        'The telephones mark their packets as urgent, and the backup marks its own as patient. The urgent lane always goes first, but it may use no more than a third of the line. So nobody can jam everything by writing “urgent” on it.',
        6,
        5,
      ],
      [
        'Somebody keeps watch',
        'A small program measures every minute how long an urgent packet waits. If it’s more than 20 ms, I get a message before anybody sounds like a robot. The next backup that grows too big won’t be a mystery.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'router, before and after',
        '           before   after\nspeed      40.0     38.0\nwait       200 ms   4 ms\nlost       2.1%     0%',
      ),
      mock(
        'card',
        'quiet Tuesday, 5:20 pm\nbar 3 | 12 calls, always first\nbar 89 | Backup takes the rest\nbar 8 | Everybody else\nok Backup done at 9:48 pm',
      ),
      mock(
        'card',
        'quiet Wait in the urgent lane\nrow 9 am | 1 ms\nrow 5 pm | 3 ms\nrow *Limit | 20 ms\nok No alarm this month',
      ),
    ],
    twists: [
      {
        name: 'Everything’s urgent',
        ask: 'A week later, the video meetings are marked as urgent as well. And the boss’s laptop. Then the backup.',
        weak: 'Well, if they need it, they need it.',
        strong:
          'If everything is urgent, nothing is. That’s why the lane is limited, and why the router doesn’t believe every mark. It writes the marks itself: telephones by their network, meetings one lane below. Everybody else gets the normal lane, and that’s quick, too.',
        at: [0, 2],
        look: mock(
          'card',
          'h Who may go first?\nrow Telephones | lane 1\nrow Meetings | lane 2\nrow *The boss’s laptop | lane 3\nrow Backup | lane 4',
        ),
      },
      {
        name: 'It’s still bad',
        ask: 'One lawyer still sounds terrible. All the others are fine.',
        weak: 'Then the lane must be too small.',
        strong:
          'If only one person has it, it isn’t the line that all of them share. I’d ask how they’re connected. Probably over Wi-Fi, three walls away. A cable for five dollars will do more than my whole router.',
        at: [0],
        look: term(
          'two phones, right now',
          'desk 14   cable   wait  2 ms\n          jitter  1 ms\ndesk 31   Wi-Fi   wait  9 ms\n          jitter 48 ms',
        ),
      },
      {
        name: 'The home office',
        ask: 'Now 30 of them work from home, and the calls go through the VPN into the office and out again.',
        weak: 'Then we do need the larger contract.',
        strong:
          'Every call would cross the office line twice, for no reason. The phone company can be reached from anywhere, so the calls should go there directly. Only the files take the way through the tunnel. That’s one line in the settings, and the office line is emptier than before.',
        at: [2, 4],
        look: mock(
          'card',
          'h From the home office\nrow *Calls | straight to the phone company\nrow Files | through the tunnel\nrow Everything else | home line',
        ),
      },
    ],
    more: [
      [
        'Why do you slow the line down to make it faster?',
        'I give away 5% of the speed and get rid of 98% of the wait. The box with the big buffer never fills up, because I never send it more than it can pass on. Nobody notices the 5%.',
      ],
      [
        'Does “urgent” also count on the Internet?',
        'No. As soon as the packet leaves the house, most providers ignore the mark. It works anyway, because the jam is at the door, and the door is ours.',
      ],
      [
        'When would you recommend the bigger contract?',
        'If the calls alone filled a good part of the line, or if the backup didn’t fit into the night anymore. I’d show them both numbers and the date when that will probably happen.',
      ],
    ],
    sheet: cheat(
      'Calls next to a backup',
      'Ask: What begins at that time?|Direction: Usually only the way out is jammed|Own the queue: Send a bit slower than the line|Lanes: Urgent first, but with a limit|Marks: The router writes them, not the laptop',
    ),
    model: sim(
      'rushhour',
      {},
      'The backup has to start at 9 in the morning. Keep both meetings clear anyway, and finish by 8 the next day.',
      'start<=9 clear>=99 late=0',
    ),
  },
  {
    title: 'Why is the copy so slow?',
    brief:
      'A company has rented a line with 10 Gbit/s between Frankfurt and Singapore. Every night, 10 terabytes have to go over. The line is empty, and the copy crawls along at 200 Mbit/s. The provider says: “Our line is fine.”',
    aim: 'Do you find the narrowest place by measuring, one piece at a time?',
    asks: [
      [
        'How long does a packet take there and back?',
        '160 milliseconds.',
        'Then a lot has to be on the road at the same time. I’d calculate how much, and compare it with what the computers allow.',
      ],
      [
        'Is it slow with one file, or with many small ones?',
        'It’s about 50 huge files.',
        'Good. With a million small ones, I’d suspect the questions between the files. Here, it’s the transfer itself.',
      ],
      [
        'Which program copies them?',
        'The one we’ve always used. It opens one connection.',
        'One connection means one window. If that window is 4 MB, the result is 200 Mbit/s, on any line in the world.',
      ],
      [
        'Does it work well within Frankfurt?',
        'Yes, there it’s at almost 10 Gbit/s.',
        'So disks and network cards are fast enough. What’s different is only the distance, and that fits.',
      ],
    ],
    dials: [
      { name: 'Milliseconds there and back', min: 1, max: 300, step: 1, start: 160 },
      { name: 'Window in MB', min: 1, max: 256, step: 1, start: 4 },
      { name: 'Connections at once', min: 1, max: 32, step: 1, start: 1 },
    ],
    math: ([trip, window, many]) => {
      const speed = Math.min(9500, (window * many * 8 * 1000) / trip)
      return [
        ['Needed on the road for 10 Gbit/s', n0((10000 * trip) / 8000) + ' MB'],
        ['Allowed on the road', n0(window * many) + ' MB'],
        ['Speed', mbit(speed)],
        ['10 TB take', span((10e6 * 8) / speed)],
      ]
    },
    say: ([trip, window, many]) => {
      const speed = Math.min(9500, (window * many * 8 * 1000) / trip),
        hours = (10e6 * 8) / speed / 3600
      return `${
        speed >= 9500
          ? 'Now there’s enough on the road, and the line itself is the limit.'
          : `The sender may only have ${n0(window * many)} MB on the road and then waits for a receipt. Most of the time, the line is empty.`
      } ${hours <= 10 ? 'The copy fits into one night.' : `At this speed, the copy takes ${span(hours * 3600)}. That’s not a night.`}`
    },
    plan: wire(
      'Disks, Frankfurt:0:0|Sender:1:0|Receiver:2:0|Disks, Singapore:3:0|More connections:1:1|List of checksums:2:1',
      '0>1 Reads 14 Gbit/s|1>2 160 ms|2>3 Writes 12 Gbit/s|0>4 Other pieces|4>2 Each with a window|5>3 Is it all there?',
      [1, 2],
    ),
    steps: [
      [
        'Measure every piece alone',
        'Only reading, only writing, only the network. Three tests, ten minutes. The disks manage 14 and 12 Gbit/s. The network manages 200 Mbit/s with one connection and 3.1 Gbit/s with sixteen. So it isn’t the line, and it isn’t the disks.',
        4,
        3,
      ],
      [
        'Fill the pipe',
        'Both sides may now have 256 MB on the road per connection, and the program sends 16 pieces at once. If one connection loses a packet, only that one slows down. The other 15 keep going.',
        5,
        5,
      ],
      [
        'Check that it arrived',
        'Each piece gets a checksum before it leaves and is checked on the other side. If the night is interrupted, only the missing pieces are sent again. Without this, a break at 98% means starting over.',
        6,
        6,
      ],
    ],
    looks: [
      term(
        'one piece at a time',
        'read only         14.0 Gbit/s\nwrite only        12.1 Gbit/s\nnetwork, 1 way     0.2 Gbit/s\nnetwork, 16 ways   3.1 Gbit/s',
      ),
      mock(
        'card',
        'quiet Tonight, 11:20 pm\nbar 91 | 9.1 of 10 Gbit/s\nrow Pieces at once | 16\nrow Done at | 1:26 am',
      ),
      mock(
        'card',
        'h 10,240 pieces\nrow Arrived and checked | 10,238\nrow *Damaged | 2, sent again\nok Complete at 1:27 am',
      ),
    ],
    twists: [
      {
        name: 'A dirty connector',
        ask: 'It runs at 9 Gbit/s for a week. Then it drops to 700 Mbit/s, and nobody has changed a thing.',
        weak: 'Then we open even more connections.',
        strong:
          'That sounds like losses. Over 160 ms, one lost packet in ten thousand is enough to ruin the classic methods. I’d look at the counters on both ends and find the place where they grow. Quite often, it’s dust in a plug. Until it’s cleaned, a driver that measures the speed instead of counting losses keeps us going.',
        at: [1, 2],
        look: term(
          'counters, last hour',
          'Frankfurt, out    0 errors\nMarseille, in     0 errors\nMumbai, in     8142 errors\nSingapore, in     0 errors',
        ),
      },
      {
        name: 'We’re not alone',
        ask: 'Your copy is so fast now that the video meetings with Singapore stutter.',
        weak: 'They should schedule their meetings at another time.',
        strong:
          'That’s my fault, not theirs. The copy gets marked as patient and takes only what’s left. In Frankfurt, it’s night. In Singapore, it’s seven in the morning, and people are starting to work. I should’ve asked about that on the first day.',
        at: [1, 4],
        look: mock(
          'card',
          'h The day in both cities\nrow Copy starts | 11 pm in Frankfurt\nrow *That’s | 6 am in Singapore\nrow Meetings | from 8 am there',
        ),
      },
      {
        name: 'A hundred terabytes',
        ask: 'Next month, the whole archive has to move. That’s 2,000 terabytes, once.',
        weak: 'With 9 Gbit/s, it’ll work out somehow.',
        strong:
          'That would take about three weeks, day and night. I’d compare it with a crate of disks on a plane. Loading and unloading take a few days, and the flight takes one. For a one-time move, that’s often faster and leaves the line free. The checksums work the same way.',
        at: [0, 3],
        look: mock(
          'card',
          'h 2,000 TB to Singapore\nrow Over the line | 21 days\nrow *Disks on a plane | about 8 days\nquiet Loading takes longer than flying',
        ),
      },
    ],
    more: [
      [
        'Is the provider right, then?',
        'Yes. The line does what’s in the contract. It’s annoying, but true. I’d send them a thank-you note, because sooner or later there’ll be a day when I need them.',
      ],
      [
        'Why not simply make the window huge everywhere?',
        'Each connection could then ask for 256 MB of memory. For one copy, that’s nothing. On a web server with 50,000 guests, it’s the end. So I raise the limit only on these two machines.',
      ],
      [
        'What would you try first if you only had five minutes?',
        'The same program, sixteen times in parallel, with different files. If it gets sixteen times faster, I know what the limit is, and I haven’t changed a single setting.',
      ],
    ],
    sheet: cheat(
      'A slow copy over a long way',
      'On the road: Speed times round trip must fit|Pieces: Test disks, cards and line one by one|Window: One connection can’t have more than that|Several: One loss doesn’t slow down all of them|Checksums: A break costs one piece, not the night',
    ),
    model: sim(
      'longfat',
      {},
      'Get over 800 Mbit/s to Sydney, 150 ms away, by using at least 8 connections. The driver may stay as it is.',
      'speed>=800 many>=8 trip>=150',
    ),
  },
  {
    title: 'A server for 100 players',
    brief:
      'A small studio has a game in which 100 players run across an island and tag each other. With ten testers, it’s wonderful. With a hundred, people jump around, and everybody claims to have hit first. Design the network part.',
    aim: 'Do you decide who’s right, and what a player doesn’t need to know?',
    asks: [
      [
        'Who decides if it was a hit?',
        'At the moment? The phone of the one who tagged.',
        'Then every phone is a judge, and one with a changed program always wins. One server has to decide, for everybody.',
      ],
      [
        'What does each phone get to know?',
        'Everything. Where all the others are, 60 times a second.',
        'Expensive, and a gift to cheaters. If the phone knows who’s standing behind the wall, somebody will draw it on the screen.',
      ],
      [
        'What happens if a message gets lost?',
        'It’s sent again. We’re using TCP.',
        'Then all later messages wait for an old one that nobody needs anymore. A position from half a second ago is worthless.',
      ],
      [
        'Where do your players live?',
        'In Europe and South America. Some friends want to play across.',
        'Between Rome and Lima, light alone takes over 100 ms there and back. I can hide that, but I can’t make it go away.',
      ],
    ],
    dials: [
      { name: 'Players', min: 2, max: 200, step: 2, start: 100 },
      { name: 'Updates per second', min: 10, max: 120, step: 5, start: 60 },
      { name: 'Others that a player gets to see', min: 1, max: 100, step: 1, start: 99 },
    ],
    math: ([players, rate, near]) => {
      const seen = Math.min(near, players - 1),
        each = ((40 + seen * 30) * 8 * rate) / 1e6
      return [
        ['To each phone', mbit(each)],
        ['Out of the server', mbit(each * players)],
        ['Oldest news, from the rhythm alone', n0(1000 / rate) + ' ms'],
        ['Games on a 10 Gbit/s line', n0(Math.floor(10000 / (each * players)))],
      ]
    },
    say: ([players, rate, near]) => {
      const seen = Math.min(near, players - 1),
        each = ((40 + seen * 30) * 8 * rate) / 1e6
      return `Each phone gets ${mbit(each)}. ${
        each > 0.6 ? 'On a train, that won’t work.' : 'That even works on a train.'
      } ${
        seen > 40
          ? 'Nobody can look at so many others at once, so I’d send only those nearby.'
          : `With ${seen === 1 ? 'one neighbor' : seen + ' neighbors'} instead of everyone, there’s hardly anything left for cheaters to see.`
      } ${rate > 30 ? 'And 30 updates a second are plenty, since the phone draws what’s in between.' : ''}`.trim()
    },
    plan: wire(
      'Player in Rome:0:0|Entrance in Milan:1:0|Game server:2:0|Player in Lima:0:1|Who plays where?:1:1|Results:3:0|Second look:3:1',
      '0>1 UDP, 30 a second|1>2 Our own lines|3>4 I want to play|4>2 Picks a place in between|2>5 After the game|2>6 Strange moves',
      [2],
    ),
    steps: [
      [
        'One judge',
        'The phone only sends what the player *does*: run left, jump, reach out. The server calculates what comes of it and tells everybody 30 times a second. It goes over UDP, and the next message replaces the lost one.',
        3,
        2,
      ],
      [
        'A fair place in the middle',
        'Before the game, each phone measures its way to all locations. Players who are near each other are put together. If friends want to play between Rome and Lima, the server stands somewhere in between, so that both have the same disadvantage.',
        5,
        4,
      ],
      [
        'Turn back time, a little',
        'If someone reaches out, the server looks at where the others were on *that player’s* screen, 200 ms ago at most. Results go into a database only after the game. And moves that no human could make end up on a list for a second look.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'one message, 24 bytes',
        'player    57\nnumber    18204\npressed   left, reach\nlooks to  212 degrees\n\nno position: the server has it',
      ),
      mock(
        'card',
        'h Game for 3 friends\nrow Rome | 98 ms\nrow *Lima | 104 ms\nrow Lisbon | 71 ms\nquiet Server in Miami',
      ),
      term(
        'the judge, message 18204',
        'Ana reached out    12:00:04.310\non Ana’s screen    12:00:04.190\nBen stood there    yes\nresult             tagged',
      ),
    ],
    twists: [
      {
        name: 'Behind the wall',
        ask: 'Ben complains: “I was already behind the wall, and I still got tagged!” Is Ben right?',
        weak: 'No. The server has decided, so it’s correct.',
        strong:
          'On Ben’s screen, yes. On Ana’s screen, Ben was still standing in the open. Both are telling the truth, and I can only please one of them. I chose the one who reaches out, but only up to 200 ms. Beyond that, Ana has to live with the slow line, not Ben.',
        at: [2],
        look: mock(
          'card',
          'h The same moment\nrow Ana sees | Ben in the open\nrow Ben sees | the wall\nrow *The judge looks back | 120 ms',
        ),
      },
      {
        name: 'The tunnel',
        ask: 'A player rides through a tunnel. Three seconds of nothing. What do the others see?',
        weak: 'The player freezes until the connection is back.',
        strong:
          'For a quarter of a second, everybody’s phone guesses: whoever was running keeps running. Then the figure stops and becomes see-through, and nobody can tag it for two seconds. When the player is back, they get one full picture instead of 90 old ones.',
        at: [0, 1],
        look: term(
          'what the others see',
          '0.00 s  last message\n0.25 s  guessing: keeps running\n0.26 s  stops, turns see-through\n3.10 s  back, one full picture',
        ),
      },
      {
        name: 'Somebody’s angry',
        ask: 'A player who lost floods your game server. Everybody’s thrown out.',
        weak: 'We get a new address and hope for the best.',
        strong:
          'The players shouldn’t even know the server’s address. They only see the entrances, and those are large, spread around the world, and drop anything that isn’t from a running game. If one is flooded, the others carry on. That’s the second reason why I wanted entrances.',
        at: [1, 2],
        look: mock(
          'card',
          'alert Milan: 40 million packets a second\nrow From a running game | 3,100\nrow *Dropped at the door | all others\nok The game server hasn’t noticed',
        ),
      },
    ],
    more: [
      [
        'Why not let the phones talk to each other directly?',
        'For two people playing chess, that’s great. With a hundred, each phone would send to 99 others, they’d all know each other’s address, and there would be no judge. I’d get rid of one server and get three problems.',
      ],
      [
        'Would TCP be good enough?',
        'For the lobby, the chat and the shop, yes. For positions, no. A single lost packet would hold up everything behind it, and that’s when people jump around.',
      ],
      [
        'How do you test this without a hundred friends?',
        'With a hundred small programs that run in circles and get bad lines on purpose: 150 ms, 3% lost, now and then a pause. If they can finish a game, I invite the humans.',
      ],
    ],
    sheet: cheat(
      'Many players, one truth',
      'Judge: Only the server decides|Send: What I press, not where I am|Leave out: What a player can’t see|UDP: New news replaces lost news|Rewind: A little, with a limit|Middle: The same disadvantage for both',
    ),
    model: sim(
      'lag',
      {},
      'With a ping of at least 100 ms, make it a hit, and turn back time by 150 ms at most.',
      'hit>=1 ping>=100 unfair<=150',
    ),
  },
  {
    title: 'Three floors of servers',
    brief:
      'A film studio calculates its pictures on 400 computers, on three floors. At nine in the morning, all of them load the same scenes, and for 20 minutes, nothing moves. The studio wants to double by Christmas. Rebuild the network.',
    aim: 'Do you know who talks to whom, before you buy the largest switch?',
    asks: [
      [
        'What does the network look like today?',
        'Two giant switches in the basement. Everything goes down there and back up.',
        'Two giants are expensive, and when one of them breaks, half the speed is gone. Many small ones share the work better.',
      ],
      [
        'What does a computer load for one picture?',
        'About 20 gigabytes: forests, faces, light. Then it calculates for an hour.',
        'So it’s an hour of silence and then a storm. The average load is tiny, and that’s why nobody has understood the problem.',
      ],
      [
        'Do they all load the same thing?',
        'Often, yes. The same forest, 400 times.',
        'Then the fastest byte is the one that isn’t sent. A copy in every rack saves more than any cable.',
      ],
      [
        'What happens after Christmas?',
        'Honestly? We’ll need less again.',
        'So I wouldn’t buy everything for the peak. Rented computers for ten weeks may be cheaper, if the way there is wide enough.',
      ],
    ],
    dials: [
      { name: 'Computers', min: 40, max: 2000, step: 40, start: 400 },
      { name: 'GB per picture', min: 1, max: 100, step: 1, start: 20 },
      { name: 'Cables up from each rack', min: 1, max: 10, step: 1, start: 2 },
    ],
    math: ([n, gb, up]) => {
      const racks = Math.ceil(n / 40)
      return [
        ['Racks with 40 computers', n0(racks)],
        ['They want up to', (40 * 25) / 1000 + ' Tbit/s per rack'],
        ['Bits that want each free spot', (1000 / (up * 100)).toFixed(1)],
        ['Loading, if all start at once', span((gb * 8 * 40) / (up * 100))],
        ['Long cables', n0(racks * up)],
      ]
    },
    say: ([n, gb, up]) => {
      const ratio = 10 / up,
        time = (gb * 320) / (up * 100)
      return `For each free spot on the way up, ${ratio === 1 ? 'there’s exactly one bit' : `${ratio.toFixed(1)} bits are waiting`}. Loading takes ${span(time)}, if the storage can keep up with ${n0(Math.ceil(n / 40))} racks. ${
        ratio > 4
          ? 'That’s tight. A few more cables cost little.'
          : ratio <= 1
            ? 'Nobody waits, but for a storm of a few seconds per hour, I wouldn’t pay for that.'
            : 'For one short storm per hour, that’s a sensible price.'
      }`
    },
    plan: wire(
      'Computers:0:0|Rack switch:1:0|Upper switch 1:2:0|Storage:3:0|Upper switch 2:2:1|Rented computers:0:1|Gate to the cloud:1:1',
      '0>1 25 Gbit/s each|1>2 4 × 100|2>3 Scenes|1>4 4 × 100|4>3 Scenes|5>6 Ten weeks|6>4 A line of their own',
      [1],
    ),
    steps: [
      [
        'One copy per rack',
        'The first computer in a rack loads the forest from the storage. The other 39 get it from a copy in the rack, over the short way. That alone takes away most of the storm, and it needs no new cable.',
        4,
        3,
      ],
      [
        'Many small ones instead of two giants',
        'Every rack switch has a cable to *each* upper switch. The connections are dealt out over all of them. If one breaks, a part of the speed is missing, and everything keeps running. If the studio grows, we add a rack or an upper switch.',
        5,
        5,
      ],
      [
        'Rent the peak',
        'From October to Christmas, 400 computers in the cloud help out. They’re in the same private network over a line of their own, and they get a copy of the scenes as well. In January, we switch them off and stop paying.',
        7,
        7,
      ],
    ],
    looks: [
      mock(
        'card',
        'quiet 9:00 am, one forest of 20 GB\nrow Before | 400 trips to the storage\nrow *Now | 10 trips, one per rack\nok All computers busy at 9:01',
      ),
      term(
        'rack 7, all ways up',
        'upper 1   100 Gbit/s   24%\nupper 2   100 Gbit/s   26%\nupper 3   100 Gbit/s   25%\nupper 4   down\n\nshared by 3, nobody waits',
      ),
      mock(
        'card',
        'h Until Christmas\nrow Own computers | 400\nrow *Rented ones | 400\nrow Ends on | January 6\nquiet Then the bill ends as well',
      ),
    ],
    twists: [
      {
        name: 'All at once',
        ask: 'The copies are full, the switches are new, and at nine, a few computers still hang for seconds.',
        weak: 'Then some cables must be bad.',
        strong:
          'I’d look for dropped packets at the last switch before a waiting computer. It asks 40 others for a piece at the same moment, and they all answer at once. The buffer is full within a millisecond. If it asks for eight at a time, the pieces arrive one after the other, and it’s done sooner.',
        at: [1, 3],
        look: term(
          'rack 3, socket 17',
          'load, 5 minutes     4%\ndropped, 9:00:01    2,214\ndropped, 9:00:02    1,930\n\nasked at once       40',
        ),
      },
      {
        name: 'The loud neighbor',
        ask: 'Two film teams share the building. One mustn’t see the other’s scenes. Not even by accident.',
        weak: 'We’ll put them on different floors.',
        strong:
          'I’d rather not tie this to floors, because they’ll change. Each team gets a network of its own on top of the shared one, and every packet carries the team’s number. A computer can then move from one team to the other in a minute, without anybody touching a cable.',
        at: [0, 1],
        look: mock(
          'card',
          'h One building, two networks\nrow Team Fox | number 7001\nrow Team Owl | number 7002\nrow *Fox to Owl | no way there',
        ),
      },
      {
        name: 'The bill',
        ask: 'The cloud is cheaper than expected. Only the last line of the bill is huge: “data out”.',
        weak: 'We’ll have to accept that.',
        strong:
          'Going in is often free, and going out costs per gigabyte. The scenes go in once, so that’s fine. But every finished picture comes back with all its layers. If the layers are put together over there, only the final picture travels. I’d want to know that number before I sign, not after.',
        at: [5, 6],
        look: mock(
          'card',
          'h October\nrow Computers | $31,000\nrow Scenes in | $0\nrow *Layers out | $18,400\nquiet Final pictures only: $900',
        ),
      },
    ],
    more: [
      [
        'Why not take everything into the cloud?',
        'The 400 computers are paid for and busy day and night. That’s when owning is cheapest. I’d rent for what comes and goes, and own what’s always there.',
      ],
      [
        'How many bits per free spot would you accept?',
        'That depends on how often the storm comes. For an hour of silence and a few seconds of storm, three to one is fine. If they exchanged data all the time, as in training a large model, I’d want one to one.',
      ],
      [
        'What do you measure on the first Monday?',
        'The time from “start” to “all are calculating”. Not the speed of the cables. That’s what the studio pays for, and I’d show it in minutes, next to the old value.',
      ],
    ],
    sheet: cheat(
      'Many computers, one storm',
      'Pattern: Who loads what, and when?|Copy: One per rack, before any new cable|Spread: Many small switches, all in use|Broken: A part is missing, not everything|Ask in groups: Eight at a time, not forty|Rent: What comes and goes',
    ),
    model: sim(
      'fabric',
      {},
      'Connect 100 servers for at most $120,000. With one broken switch, at most 2 bits may want each free spot.',
      'servers>=100 ratio<=2 cost<=120',
    ),
  },
  {
    title: 'The change that locked us out',
    brief:
      'Sunday, 11 pm. A bank changes one setting on the routers of all 120 branches. At 11:04, all of them are gone, and so is your access to them. First, tell me what you do now. Then tell me how it won’t happen again.',
    aim: 'Do you repair first and explain later, and do you plan for your own mistakes?',
    asks: [
      [
        'What exactly was changed?',
        'A new filter on the way to headquarters. A script sent it to all of them within a minute.',
        'So I know what to undo. The time fits as well: change at 11:03, silence at 11:04. I won’t look for anything else first.',
      ],
      [
        'Is there a way to the routers that doesn’t need this network?',
        'Some have an old modem. I’d have to look up which ones.',
        'That list should be on paper, in my bag. Tonight, it decides if this takes an hour or until noon.',
      ],
      [
        'Who knows about it so far?',
        'Nobody. It’s Sunday. The cash machines are off, though.',
        'So somebody will notice soon. One sentence to the people on duty now saves me 30 phone calls.',
      ],
      [
        'Was it tried anywhere before?',
        'In the lab, yes. It worked there.',
        'The lab is probably missing something that the real branches have. That’s for tomorrow, but I write it down now.',
      ],
    ],
    dials: [
      { name: 'Branches changed at once', min: 1, max: 120, step: 1, start: 120 },
      { name: 'Minutes until somebody notices', min: 1, max: 60, step: 1, start: 10 },
      { name: 'Minutes until it’s undone', min: 1, max: 480, step: 1, start: 300 },
    ],
    math: ([many, see, undo]) => {
      const each = (see + undo) / 60
      return [
        ['Branches offline', n0(many)],
        ['Each one for', span((see + undo) * 60)],
        ['Hours without a branch, together', n0(many * each)],
        ['Cost, at $900 an hour', money(many * each * 900)],
      ]
    },
    say: ([many, see, undo]) =>
      `This mistake costs ${money(((many * (see + undo)) / 60) * 900)}. ${
        many > 10
          ? 'The biggest lever is the first slider: nobody forces me to change all of them at once.'
          : 'With so few branches at a time, even a bad mistake stays small.'
      } ${undo > 15 ? 'The second one is a router that takes the change back by itself after ten minutes.' : 'And because it’s undone so quickly, most people won’t even hear about it.'}`,
    plan: wire(
      'You:0:0|Side entrance:1:1|All branches:3:1|File with settings:1:0|Dry run:2:0|First branch:3:0',
      '0>1 A line of its own|1>2 Take it back|0>3 Read by two people|3>4 Compare|4>5 Undo in 10 min|5>2 A day later',
      [2],
    ),
    steps: [
      [
        'Tonight: get in, take it back',
        'One message to everyone on duty. Then over the modems, into the routers, and back to the old settings, beginning with the branches that open first tomorrow. For those without a modem, somebody has to drive. I start waking those people now, not at six.',
        3,
        2,
      ],
      [
        'From now on: read before you run',
        'The settings live in files. A change is a short list of lines, and a second person reads it. Then a program compares: what does this router look like today, and what would it look like afterward? A line such as “headquarters: unreachable” stops everything.',
        5,
        4,
      ],
      [
        'One, then ten, then the rest',
        'The first branch gets the change with a clock: if nobody confirms within ten minutes, it undoes itself. A day later, ten more, and then the rest. The whole thing takes a week instead of a minute, and that’s the point.',
        6,
        6,
      ],
    ],
    looks: [
      term(
        'Sunday night',
        '11:03  new filter, 120 routers\n11:04  120 routers silent\n11:09  message to all on duty\n11:21  in through modem 1\n11:24  branch 1 is back',
      ),
      term(
        'the change, before it runs',
        '- allow  headquarters  any\n+ allow  headquarters  443\n+ drop   any           any\n\nSTOP: headquarters could\nno longer log in on port 22',
      ),
      mock(
        'card',
        'h The same change, next try\nrow Monday | 1 branch\nrow Tuesday | 10 branches\nrow Thursday | 109 branches\nok Each one can undo itself',
      ),
    ],
    twists: [
      {
        name: 'Restart it',
        ask: 'Your boss is on the phone: “Can’t someone just restart all the routers?”',
        weak: 'Good idea, let’s try that.',
        strong:
          'I’d ask what they’d start with. If the bad settings have been saved, they come back up with exactly those, and we’ve lost 20 minutes. If they haven’t been saved, a restart really is the fastest way! So before I answer, I look up one thing: does our script save?',
        at: [2],
        look: term(
          'the script, last lines',
          'load  new-filter.txt\ncheck syntax          ok\nsave  for next start  yes\n\nso a restart won’t help',
        ),
      },
      {
        name: 'Seven branches',
        ask: 'At 1 am, 113 branches are back. Seven have no modem, and nobody nearby.',
        weak: 'Then they’ll just stay closed tomorrow.',
        strong:
          'First, I’d ask which of them open at eight, because maybe it’s only three. For those, someone from the branch can help on the phone: turn it off, hold the button, turn it on. I’d send a photo with an arrow. The other four get a visit during the day, and all seven get a modem this week.',
        at: [1, 2],
        look: mock(
          'card',
          'h Still offline: 7\nrow *Open at 8 | 3, by phone\nrow Open at 10 | 2, by car\nrow Closed on Monday | 2',
        ),
      },
      {
        name: 'Whose fault?',
        ask: 'On Monday, the board wants a name.',
        weak: 'It was the colleague who started the script.',
        strong:
          'I’d give them a better answer. One person could bring down 120 branches with one key, and nothing stood in the way. We had built that, all of us. Here are the three things that would’ve stopped it, and here’s the date by which each of them is done. The colleague is the one who explains to us how it felt.',
        at: [0, 3, 4],
        look: mock(
          'card',
          'h After Sunday\nrow Undo by itself | from today\nrow Never all at once | from today\nrow Modems for all | by March 1\nquiet No names, three dates',
        ),
      },
    ],
    more: [
      [
        'Why did it work in the lab?',
        'I’d compare the two. My guess is that the lab is managed over a cable of its own, so nobody noticed that the filter also shuts out the engineers. The lab needs a “headquarters” that’s as far away as the real one.',
      ],
      [
        'Isn’t a week too slow for an urgent security fix?',
        'For that, there’s a fast lane: same steps, shorter waits. One branch, ten minutes, ten branches, ten minutes, all. That’s half an hour. I’d never skip a step, but I can shorten the time between them.',
      ],
      [
        'How do you know that the side entrance works?',
        'Because a program goes in through each modem every night and says good morning. If one doesn’t answer, it’s on my list by eight. A door you never use is a wall with a handle.',
      ],
    ],
    sheet: cheat(
      'Locked out of 120 branches',
      'Now: Tell, get in, take it back|Later: Ask why|Side entrance: Its own line, tested every night|Compare: What would it look like afterward?|Clock: It undoes itself unless I confirm|Waves: One, ten, all',
    ),
    model: sim(
      'change',
      {},
      'Practice it: lock yourself out for at least 5 minutes, get back in without driving, and finish the job.',
      'down>=5 drives<=0 done>=1',
    ),
  },
]
export const cases = nice(all)
