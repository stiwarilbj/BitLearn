import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, letter, mock, sim, term, wire } from '../read/model.ts'

const mbit = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + ' Gbit/s' : n0(n) + ' Mbit/s')
const minutes = (m: number) =>
  m < 1
    ? 'less than a minute'
    : m < 120
      ? n0(m) + (m < 1.5 ? ' minute' : ' minutes')
      : n0(m / 60) + ' hours'

// Seven design interviews, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'The village behind the ridge',
    brief:
      'A village with 80 homes lies at the end of a valley. Its only internet comes over an old phone line. Next year, the school wants to teach online twice a week. What do you build?',
    aim: 'Do you begin with what people do in the evening, or with a technology?',
    asks: [
      [
        'Where does the nearest fast line end?',
        'In the town, nine miles down the valley.',
        'Digging nine miles is the expensive part. The same distance by radio costs a fraction, if both ends can see each other.',
      ],
      [
        'Can you see the town from the village?',
        'No. But there’s a hut on the ridge, and from there you see both.',
        'So the signal needs one stop on the way, and that stop needs power all year.',
      ],
      [
        'What do people do at eight in the evening?',
        'Most of them watch something. A few play games or call their family.',
        'That gives the number that counts: how much 80 homes need at the *same* moment. It’s far less than 80 times the speed on the contract.',
      ],
      [
        'What happens in winter?',
        'The power goes out about twice, once for a whole day.',
        'Then the school is closed anyway, but the doctor isn’t. The plan needs a battery and a second way out.',
      ],
    ],
    dials: [
      { name: 'Homes', min: 20, max: 300, step: 10, start: 80 },
      { name: 'Mbit/s per home at 8 pm', min: 1, max: 8, step: 0.5, start: 3 },
      { name: 'Miles to the town', min: 1, max: 30, step: 1, start: 9 },
    ],
    math: ([homes, need, miles]) => [
      ['Everybody together at 8 pm', mbit(homes * need)],
      ['Part of a 1 Gbit/s radio link', per((homes * need) / 10)],
      ['A cable, at $50,000 a mile', money(miles * 50000)],
      ['That’s for each home', money((miles * 50000) / homes)],
    ],
    say: ([homes, need, miles]) =>
      `At 8 pm, the village needs about ${mbit(homes * need)}. ${
        homes * need < 700
          ? 'One radio link carries that with room to spare.'
          : homes * need < 1000
            ? 'One radio link is nearly full with that. I’d plan a second one now.'
            : 'That’s too much for one radio link.'
      } A cable would cost ${money((miles * 50000) / homes)} per home, ${
        (miles * 50000) / homes < 2000
          ? 'and at that price, I’d dig.'
          : 'so I’d go through the air first and dig when there’s money.'
      }`,
    plan: wire(
      'Town:0:0|Hut on the ridge:1:0|Village mast:2:0|80 homes:3:0|Battery:1:1|Satellite:2:1',
      '0>1 Radio, 6 miles|1>2 Radio, 3 miles|2>3 A short cable each|4>1 Two days of power|5>2 If the ridge is dark',
      [1, 2],
    ),
    steps: [
      [
        'Over the ridge by radio',
        'Two dishes look at each other from the town to the hut, and two more from the hut to the village. The hop adds less than a millisecond. What matters is a free view, in summer as well, when the trees have leaves.',
        3,
        2,
      ],
      [
        'The last few hundred yards',
        'From the mast, each home gets a thin cable. Everybody shares the link, and the box at the mast shares it fairly. A single big download can’t push the school aside.',
        4,
        3,
      ],
      [
        'A plan for the dark',
        'A battery with a small solar panel keeps the hut alive for two days. If the ridge still goes silent, a satellite dish takes over. It’s too thin for everybody, so the doctor and the school come first.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'card',
        'quiet Radio link\nh Town to village\nrow Town to hut | 6 miles\nrow Hut to village | 3 miles\nok Both pairs see each other',
      ),
      mock('card', 'quiet Tuesday, 8 pm\nbar 24 | 240 of 1,000 Mbit/s\nquiet 80 homes share one link'),
      mock(
        'card',
        'alert No power at the hut\nbar 85 | 41 hours of battery left\nrow Next in line | satellite\nquiet Doctor and school first',
      ),
    ],
    twists: [
      {
        name: 'The hut',
        ask: 'The owner of the hut doesn’t want an antenna on the roof.',
        weak: 'Then we offer more money until it works.',
        strong:
          'I’d ask what bothers them first. If it’s the look, a pole behind the hut may be fine. In any case, I need a second spot with the same view before I sign anything, because one person’s no shouldn’t end the project.',
        at: [1],
        look: mock(
          'card',
          'quiet Spots that see both\nrow *Hut | 2 power poles away\nrow Water tank | solar only\nrow Ski lift | runs in winter',
        ),
      },
      {
        name: 'Sunday evening',
        ask: 'Three months later, people complain that everything stutters on Sundays.',
        weak: 'Then we need a second radio link.',
        strong:
          'Maybe, but first I look. If the link is at 40%, a bigger one changes nothing. Then it’s the Wi-Fi in these homes, or one long queue in the box at the mast. Both are cheap to fix. I’d only buy a link after I’ve seen a full one.',
        at: [2, 3],
        look: mock(
          'card',
          'quiet Sunday, 8 pm\nbar 41 | The link\nbar 97 | Wi-Fi at the Millers\nok The link isn’t the problem',
        ),
      },
      {
        name: 'The storm',
        ask: 'A storm turns one dish by two degrees. When do you find out?',
        weak: 'When the first person calls.',
        strong:
          'The strength of the signal is written down every minute. A turned dish shows up as a sudden step, long before the line breaks. That sends a message to me and to the person in the village who has the key to the hut.',
        at: [0, 1, 5],
        look: term(
          'the mast, 6:12 am',
          'signal  -52 dBm  fine\nsignal  -53 dBm  fine\nsignal  -71 dBm  weak, was -53\nmessage sent to 2 people',
        ),
      },
    ],
    more: [
      [
        'Why not a satellite dish for every home?',
        'For five homes, I’d do exactly that. It works on the first day. With 80 homes, each pays a monthly fee for good, and the shared link soon costs less. I’d put both sums on one page and let the village choose.',
      ],
      [
        'How do you know that it was worth it?',
        'I’d ask the teacher, not the meter. How many lessons had to stop because of the line? Before we build, I’d write that number down once.',
      ],
      [
        'What would you do with twice the money?',
        'Start digging from the town, a mile a year, and move the radio link along. Every mile of cable stays useful, whatever comes later.',
      ],
    ],
    sheet: cheat(
      'A line for a village',
      'Need: Everybody at 8 pm, not the sum of all contracts|Way: Air first, ground when there’s money|View: Both ends must see each other, in summer too|Fair: One download may not push out the school|Dark: A battery, and a second way for the doctor',
    ),
    model: sim(
      'share',
      {},
      'Serve 25 homes that are busy at least 20% of the time, with a queue in fewer than 1 of 100 moments.',
      'homes>=25 busy>=20 shared=1 trouble<1',
    ),
  },
  {
    title: 'Three hundred guests, no addresses',
    brief:
      'At our last conference, the Wi-Fi died after lunch. Phones showed full bars and no internet. Tomorrow, 300 people are coming. What happened, and what do you change tonight?',
    aim: 'Do you find the cause with a few questions, before you order new equipment?',
    asks: [
      [
        'Full bars, and still nothing?',
        'Yes. People who had been there since the morning were fine. Newcomers got nothing.',
        'So the radio works. Something is handed out at the door, and it ran out. That smells like addresses.',
      ],
      [
        'How many devices does a guest bring?',
        'A phone and a laptop. Some have a tablet or a watch, too.',
        'So 300 people are 600 to 900 devices. A common home setting has room for about 250.',
      ],
      [
        'How long is an address lent?',
        'A day. That’s how the box came out of the package.',
        'Whoever left after breakfast still holds an address until tomorrow. After lunch, the drawer is empty.',
      ],
      [
        'What else hangs on this network?',
        'The cash desk, the door locks and the printer.',
        'Two problems at once. They can lose their address as well, and 300 strangers sit in the same network with the door locks.',
      ],
    ],
    dials: [
      { name: 'Guests', min: 20, max: 1500, step: 20, start: 300 },
      { name: 'Devices each', min: 1, max: 4, step: 0.5, start: 2.5 },
      { name: 'Hours an address is lent', min: 1, max: 24, step: 1, start: 24 },
    ],
    math: ([guests, each, hours]) => {
      const need = guests * each * (1 + hours / 24),
        bits = Math.ceil(Math.log2(need * 1.2 + 2))
      return [
        ['Devices in the building', n0(guests * each)],
        ['Addresses taken by evening', n0(need)],
        ['A block with room for that', `/${32 - bits}, with ${n0(2 ** bits - 2)} addresses`],
        ['Renewals per minute', ((guests * each) / (hours * 30)).toFixed(1)],
      ]
    },
    say: ([guests, each, hours]) => {
      const need = guests * each * (1 + hours / 24)
      return `If about as many people come and go in a day as sit in the room, ${n0(need)} addresses are taken by evening. ${
        need <= 254
          ? 'Even the old setting has room for that.'
          : 'The old setting has 254, and that’s your outage after lunch.'
      } ${hours > 8 ? 'Lend them for two hours instead, and most of the trouble is gone tonight.' : 'With these short loans, the addresses of people who left come back quickly.'}`
    },
    plan: wire(
      'Guests:0:0|Access points:1:0|Router:2:0|Internet:3:0|Address desk:2:1|Hotel’s machines:3:1',
      '0>1 Guest Wi-Fi|1>2 A network of its own|2>3 One public address|4>2 2,046 of them, for 2 hours|5>3 Their own way out',
      [4],
    ),
    steps: [
      [
        'Make the drawer larger',
        'The guests get a network of their own with 2,046 addresses. They’re private ones, so they cost nothing. It’s a change of two lines in the router, and it works tonight.',
        4,
        3,
      ],
      [
        'Lend, don’t give away',
        'An address is now lent for two hours. Devices that are still there renew it by themselves after one. Those of people who left come back to the drawer.',
        5,
        4,
      ],
      [
        'Two networks under one roof',
        'Cash desk, locks and printer move to a second network, and nothing leads from the guests to it. Guests also can’t reach each other’s laptops. Only the way out is open.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'the router, tonight',
        'network   10.20.0.0/21\nrouter    10.20.0.1\nfree      2,045 addresses',
      ),
      mock(
        'card',
        'quiet Addresses, 2 pm\nbar 37 | 760 of 2,046 in use\nrow Came back since lunch | 212\nok Room for everybody',
      ),
      mock(
        'card',
        'h Who may talk to whom?\nrow Guests to internet | yes\nrow *Guests to door locks | no\nrow Guests to guests | no\nrow Cash desk to its bank | yes',
      ),
    ],
    twists: [
      {
        name: 'The keynote',
        ask: 'At ten, all 300 open the same live video, and everything crawls. Now what?',
        weak: 'We buy a faster line.',
        strong:
          'I look at where it’s stuck first. In one hall, it’s usually the air: all these devices share a few channels. More access points at low power help, and so does showing the video on the big screen. The line outside may be half empty.',
        at: [1],
        look: mock(
          'card',
          'quiet 10:04\nbar 96 | Air in the hall\nbar 38 | Line to the internet\nquiet One screen replaces 300 videos',
        ),
      },
      {
        name: 'A box from home',
        ask: 'A speaker plugs their own little router into the wall. Suddenly, some guests are offline.',
        weak: 'We put up a sign that forbids it.',
        strong:
          'That little box hands out addresses as well, and whoever hears it first believes it. The switches should only accept offers from our own desk and ignore all others. It’s one setting, and then nobody can do this by accident.',
        at: [4],
        look: mock(
          'card',
          'h Who hands out addresses?\nrow *Our router | allowed\nrow Wall socket 14 | ignored\nquiet Offers from anywhere else are dropped',
        ),
      },
      {
        name: 'A curious guest',
        ask: 'Somebody with a laptop is trying all doors in the network.',
        weak: 'We find out who it is and throw them out.',
        strong:
          'Maybe later. First, it shouldn’t matter. Guests can’t see each other or the hotel’s machines, so all these doors lead nowhere. I’d rather build a room where curiosity does no harm.',
        at: [1, 5],
        look: term(
          'what they see',
          '10.20.1.1   no answer\n10.20.1.2   no answer\n10.20.1.3   no answer\n10.30.0.5   no way there',
        ),
      },
    ],
    more: [
      [
        'You have five minutes. What do you change?',
        'The time an address is lent, from a day to an hour. It’s one number, and it alone would probably have saved the last conference. Tomorrow evening, I’d do the rest.',
      ],
      [
        'Wouldn’t IPv6 solve this?',
        'The shortage of addresses, yes. Every guest could have billions. I’d turn it on next to the old one. But some sites and devices still only know IPv4, so tonight, the drawer has to grow anyway.',
      ],
      [
        'How do you check it before the guests arrive?',
        'I’d take ten devices, let each ask for addresses again and again, and watch the drawer fill. Then I walk through the hall with a laptop. And I write down the numbers, so that at ten we can see what’s different.',
      ],
    ],
    sheet: cheat(
      'Wi-Fi for a crowd',
      'Count: Devices, not people|Drawer: A large private block costs nothing|Loan: Two hours, renewed by itself|Split: Guests here, door locks there|Look first: Air, addresses and line fail in different ways',
    ),
    model: sim(
      'lease',
      {},
      'This small café has 60 addresses. Serve 200 visitors in one day without turning anybody away.',
      'visitors>=200 away=0',
    ),
  },
  {
    title: 'The shop moves on Thursday',
    brief:
      'An online store with 40 orders an hour moves to a new provider. The owner says: “Not a minute offline, and not one lost order.” What does your week look like?',
    aim: 'Do you know that the old address lives on in places you can’t reach?',
    asks: [
      [
        'Where are the records of the name kept?',
        'With the old provider, together with the site.',
        'So two things move: the shop and its name. I’d never move both on the same day.',
      ],
      [
        'How long may the answers be kept?',
        'It says 86400. Is that a lot?',
        'That’s a day in seconds. Whoever asked on Thursday morning goes to the old shop until Friday. That number has to come down *before* the move.',
      ],
      [
        'Does mail use the same name?',
        'Of course. Orders come to orders@shop.example.',
        'It’s the classic thing to forget. The website looks fine, and three days later, somebody notices that no mail arrives.',
      ],
      [
        'Where are the orders stored?',
        'In a database on the same server.',
        'This is the real danger. For some hours, both shops will get orders. If each writes into its own database, some are lost.',
      ],
    ],
    dials: [
      { name: 'Minutes an answer is kept', min: 5, max: 1440, step: 5, start: 1440 },
      { name: 'Orders per hour', min: 5, max: 500, step: 5, start: 40 },
      { name: 'Hours until the old shop closes', min: 0, max: 48, step: 1, start: 0 },
    ],
    math: ([ttl, orders, close]) => [
      ['The last one arrives at the old shop after', minutes(ttl)],
      ['Orders that still go there', n0((orders * ttl) / 120)],
      ['Lost, if it closes then', n0((orders * Math.max(0, ttl - close * 60) ** 2) / (120 * ttl))],
    ],
    say: ([ttl, orders, close]) => {
      const lost = (orders * Math.max(0, ttl - close * 60) ** 2) / (120 * ttl)
      return `After the switch, about ${n0((orders * ttl) / 120)} orders still arrive at the old shop, fewer every minute. ${
        lost >= 0.5
          ? `If you close it ${close ? 'after ' + (close === 1 ? 'one hour' : n0(close) + ' hours') : 'right away'}, ${n0(lost)} of them are lost.`
          : 'It stays open long enough, so none of them is lost.'
      } ${ttl > 60 ? 'Bring the keeping time down a day before, and the tail gets short.' : 'With such a short keeping time, you could also turn back within minutes.'}`
    },
    plan: wire(
      'Customers:0:0|Name server:1:0|Old shop:2:0|One database:3:0|New shop:2:1|Mail:1:1',
      '0>1 Where’s the shop?|1>2 Until Thursday|2>3 Orders|1>4 From Thursday on|4>3 Orders|1>5 Stays as it is',
      [3, 4],
    ),
    steps: [
      [
        'Monday: count and shorten',
        'I copy every record of the name onto a list, mail included. Then the keeping time goes from a day down to five minutes. Until Tuesday, that has reached everybody, and nothing else has changed.',
        4,
        3,
      ],
      [
        'Wednesday: two shops, one database',
        'The new shop runs, but only I know its number. Both shops write into the *same* database, so it doesn’t matter where an order arrives. I place a few real orders with the new one.',
        5,
        5,
      ],
      [
        'Thursday: turn the sign around',
        'At ten in the morning, when everybody is awake, the name points to the new shop. The mail record stays untouched. The old shop keeps running until a day has passed without a single visitor.',
        6,
        6,
      ],
    ],
    looks: [
      term(
        'Tuesday morning',
        '$ dig shop.example\nshop.example.  300  IN  A  203.0.113.9\n\n300 seconds. It used to be 86400.',
      ),
      mock(
        'card',
        'h Test orders\nrow Old shop | order 5120\nrow *New shop | order 5121\nrow Old shop | order 5122\nok One list, no gaps',
      ),
      mock(
        'card',
        'quiet Thursday, 11 am\nbar 97 | Orders at the new shop\nbar 3 | Orders at the old one\nok Mail arrives',
      ),
    ],
    twists: [
      {
        name: 'It goes wrong',
        ask: 'At 10:20, payments fail in the new shop. What do you do?',
        weak: 'I look for the mistake as fast as I can.',
        strong:
          'First, I turn back. The old shop is still running, on the same database, and the name is only kept for five minutes. At 10:30, everything works again. Then I look for the mistake, without anybody waiting for me.',
        at: [1, 2, 4],
        look: term(
          'Thursday, 10:22',
          '10:00  name points to the new shop\n10:20  payments fail\n10:22  name points to the old shop\n10:28  last failed payment',
        ),
      },
      {
        name: 'A stubborn visitor',
        ask: 'On Sunday, one large customer still ends up at the old shop.',
        weak: 'That’s their fault. They ignore the rules.',
        strong:
          'It happens. Some programs ask once when they start and never again. So the old address doesn’t go dark. It passes everything on to the new shop. I call the customer, and we find the program together.',
        at: [2],
        look: term(
          'the old shop, Sunday',
          'visitors today     1\ncame from          198.51.100.40\npassed on to       the new shop',
        ),
      },
      {
        name: 'The contract ends',
        ask: 'The old provider will switch off the name server on Friday.',
        weak: 'Then we copy the records on Friday morning.',
        strong:
          'That’s too late. Which name server is responsible is itself an answer that others keep, often for one or two days. So this move comes first, a week earlier, with exactly the same records. If it’s done right, nobody notices anything.',
        at: [1, 5],
        look: mock(
          'card',
          'h Two moves\nrow *Week 1 | the name server\nrow Week 2 | the shop\nquiet Never both on the same day',
        ),
      },
    ],
    more: [
      [
        'Why not keep answers for five minutes always?',
        'You can, and many do. It costs more questions, and if the name server has a bad hour, everybody notices after five minutes instead of after a day. I’d go back to an hour once things are calm.',
      ],
      [
        'How do you visit the new shop before it has the name?',
        'I tell just my own computer that shop.example lives at the new number. It’s one line in a file. The browser then uses the real name, so the certificate and the cookies are tested as well.',
      ],
      [
        'And if both can’t share a database?',
        'Then I’d be honest about it: for ten minutes, early in the morning, the shop can be looked at but takes no orders. That’s better than two lists that somebody has to put together by hand.',
      ],
    ],
    sheet: cheat(
      'Moving without a gap',
      'Before: Shorten the keeping time a full day ahead|List: Every record, mail included|Data: Two shops, one database|Switch: In the morning, with a way back|After: The old one stays until nobody comes',
    ),
    model: sim(
      'moving',
      {},
      'Here, you only get 12 hours of notice. Lose nobody, and close the old shop within half a day.',
      'lost=0 lead<=12 keep<=12',
    ),
  },
  {
    title: 'Where’s my bus?',
    brief:
      '400 buses report their position every second. Still, people say that the bus on the map stands still, then jumps, and sometimes leaves before it has arrived. How would you build it?',
    aim: 'Do you notice that a late position is worth nothing, while a late payment is?',
    asks: [
      [
        'How do the positions travel?',
        'Over a connection that makes sure everything arrives in order.',
        'That’s where the jumps come from. One lost report holds up all the newer ones, although nobody needs the old one anymore.',
      ],
      [
        'What do people at the stop want to know?',
        'Whether they have to run.',
        'Then it doesn’t take a report every second. Five seconds are fine, if they’re *fresh*.',
      ],
      [
        'Are there places without a signal?',
        'The tunnel at the station takes 90 seconds, and there are a few streets by the river.',
        'So silence is normal, several times on each trip. The map has to know what to do with it.',
      ],
      [
        'Who else needs the positions?',
        'The city wants a complete record for its yearly report.',
        'Two wishes that don’t fit together: one wants it fresh, the other wants it complete. That’s two ways out of the bus.',
      ],
    ],
    dials: [
      { name: 'Buses', min: 50, max: 3000, step: 50, start: 400 },
      { name: 'Seconds between reports', min: 1, max: 30, step: 1, start: 1 },
      { name: 'People with the app open', min: 1000, max: 200000, step: 1000, start: 20000 },
    ],
    math: ([buses, every, people]) => [
      ['Reports arriving per second', n0(buses / every)],
      ['Sent out, if everybody gets every bus', n0((people * buses) / every) + ' a second'],
      ['Sent out, with the ten buses of one line', n0((people * 10) / every) + ' a second'],
      ['A bus moves on by', n0(29.3 * every) + ' feet at 20 mph'],
    ],
    say: ([buses, every, people]) =>
      `${n0(buses / every)} reports a second is nothing for a server. Sending them out is the hard part: ${n0((people * buses) / every)} a second if everybody gets everything, and ${n0((people * 10) / every)} if each phone only gets its own line. Between two reports, a bus moves about ${n0(29.3 * every)} feet. ${
        every <= 2
          ? 'Nobody can see that on a map, so you could ask less often.'
          : every <= 10
            ? 'The map can glide over that.'
            : 'By then, it may be around the corner, and somebody has missed it.'
      }`,
    plan: wire(
      'Bus:0:0|Receiver:1:0|Last position:2:0|Open line:3:0|Phone:3:1|Record:1:1',
      '0>1 Small, may get lost|1>2 Only if it’s newer|2>3 Just this line|3>4 Every 5 seconds|0>5 Later, all of it',
      [2],
    ),
    steps: [
      [
        'Newer beats complete',
        'Every report is one small packet with a number. Nobody asks for a lost one, because five seconds later, there’s a better one. The server keeps a single position per bus and ignores anything older.',
        3,
        2,
      ],
      [
        'Tell only those who ask',
        'A phone opens a line and says “bus 4”. The server sends the last position at once, and then each new one. The phone never talks back, so an open answer is enough.',
        5,
        4,
      ],
      [
        'A second way for the record',
        'The bus also writes everything into a small memory. In the garage at night, it sends the whole day, in order and complete. The yearly report can wait for that. The person at the stop can’t.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'the receiver',
        'bus 417  report 8121  kept\nbus 417  report 8123  kept\nbus 417  report 8122  older, ignored\nbus 417  report 8124  kept',
      ),
      mock('phone Bus 4', 'big 4 min\nbar 72 | Harbor to Station\nquiet Position from 3 seconds ago'),
      mock(
        'card',
        'quiet Garage, 1:30 am\nh Bus 417\nrow Reports today | 11,040\nrow *Missing | 0\nok Record complete',
      ),
    ],
    twists: [
      {
        name: 'The tunnel',
        ask: 'The bus is in the tunnel for 90 seconds. What does the map show?',
        weak: 'The last position. It’s the last thing we know.',
        strong:
          'Then it stands still, and people relax and miss it. I’d let the dot move on at the usual speed, but paler, with the words “about 2 minutes”. When a real report comes in, it slides to the right place. The map may guess, as long as it says so.',
        at: [2, 4],
        look: mock(
          'phone Bus 4',
          'big about 2 min\nbar 84 | In the tunnel\nquiet Estimated, last report 70 seconds ago',
        ),
      },
      {
        name: 'Everybody at once',
        ask: 'The server restarts. In the same second, 20,000 phones try to come back.',
        weak: 'We need a larger server for that moment.',
        strong:
          'The phones shouldn’t come back in the same second. Each waits for a random time, a little longer after every failed try. Meanwhile, they show the last position with its age. Within half a minute, everybody is back, and nothing had to be larger.',
        at: [3, 4],
        look: mock(
          'card',
          'h Phones coming back\nbar 20 | after 5 seconds\nbar 55 | after 15 seconds\nbar 98 | after 30 seconds',
        ),
      },
      {
        name: 'A clock that’s wrong',
        ask: 'Bus 88 has a broken clock. It’s an hour ahead, and since then its dot never moves.',
        weak: 'We repair the clock.',
        strong:
          'That too. But the rule “only if it’s newer” trusted a clock that isn’t ours. After one report from the future, everything else looked old. So I compare the *numbers* of the reports, and take the time from our own server.',
        at: [1, 2],
        look: term(
          'bus 88',
          'report 512  bus says 9:41  we say 8:41\nreport 513  bus says 8:42  we say 8:42\n\nnumbers in order, so keep 513',
        ),
      },
    ],
    more: [
      [
        'Is a connection with guarantees always wrong here?',
        'No. Many systems use one, and with a report every ten seconds and a good signal, nobody would notice. It gets bad when lines are poor and reports come quickly. Then the guarantee works against you.',
      ],
      [
        'How would you measure whether it’s better?',
        'The doors know the truth. When they open at a stop, I compare that moment with what the app said one minute earlier. I’d want nine out of ten to be within 30 seconds.',
      ],
      [
        'What if a bus disappears for an hour?',
        'Then I take it off the map after five minutes and show the timetable, with a note. A dot that’s an hour old isn’t information anymore.',
      ],
    ],
    sheet: cheat(
      'Things that move',
      'Fresh: Drop what’s late, keep what’s newest|Number: Each report has one, clocks lie|Few: Send each phone only what it shows|Honest: Say how old it is, and what’s a guess|Complete: The record takes a second way',
    ),
    model: sim(
      'late',
      { loss: 5 },
      'With 15% of the packets lost, never be more than 200 ms behind.',
      'loss>=15 worst<=200',
    ),
  },
  {
    title: 'Charged twice on Friday',
    brief:
      'Our movie theater sells tickets in an app. Every Friday, some people are charged twice, and a few pay and get no ticket at all. Support sorts it out by hand. Find the cause and fix it.',
    aim: 'Do you see that “no answer” doesn’t mean “it didn’t work”?',
    asks: [
      [
        'What do these people have in common?',
        'Nearly all were on their phones, on the way to us.',
        'On the bus, in the subway, in the elevator. Their line broke at the worst moment.',
      ],
      [
        'What does the app do when there’s no answer?',
        'It says “Something went wrong” and shows a button: “Try again”.',
        'And people press it. But maybe the order had arrived, and only the *answer* got lost. The app doesn’t know, and it doesn’t say so.',
      ],
      [
        'What comes first, the money or the seat?',
        'We charge the card, and then we book the seat.',
        'If the program stops between the two, somebody has paid for nothing. Turned around, the worst case is a seat that’s held for ten minutes.',
      ],
      [
        'Does the payment company offer protection against repeats?',
        'Something with a key, I think. We don’t use it.',
        'Good news. Then the chain can be closed all the way to the card.',
      ],
    ],
    dials: [
      { name: 'Orders on a Friday', min: 200, max: 20000, step: 200, start: 4000 },
      { name: 'Answers lost, in %', min: 0.1, max: 5, step: 0.1, start: 1 },
      { name: 'Press “Try again”, in %', min: 10, max: 100, step: 5, start: 70 },
    ],
    math: ([orders, lost, again]) => {
      const twice = (orders * lost * again) / 10000
      return [
        ['People without an answer', n0((orders * lost) / 100)],
        ['Charged twice', n0(twice)],
        ['Work for support, at 10 minutes each', minutes(twice * 10)],
        ['In a year of Fridays', n0(twice * 52) + ' angry people'],
      ]
    },
    say: ([orders, lost, again]) =>
      `If ${+lost.toFixed(1)}% of the answers get lost, ${n0((orders * lost) / 100)} people stare at an error on a Friday, although their order arrived. ${n0(again)}% of them press the button, so about ${n0((orders * lost * again) / 10000)} are charged twice. ${
        (orders * lost * again) / 10000 < 5
          ? 'It’s few enough to be dismissed as bad luck, and that’s why it went on for so long.'
          : 'It isn’t bad luck. It’s arithmetic, and it comes back every week.'
      }`,
    plan: wire(
      'Phone:0:0|Shop:1:0|Order book:2:0|Card company:3:0|Ticket:1:1|Checker:2:1',
      '0>1 Order, with a number|1>2 Seen it before?|2>3 Pay, same number|1>4 Only when it’s paid|5>2 What’s still open?|5>3 Did it work?',
      [2],
    ),
    steps: [
      [
        'A number before the first try',
        'When somebody opens the order page, the app makes up a random number. It goes along with each try. The shop writes it down first and does the work second. If the number is already there, it just repeats the old answer.',
        3,
        2,
      ],
      [
        'Seat, money, ticket',
        'The shop holds the seat for ten minutes, then asks for the money, then hands out the ticket. The same number goes to the card company, so that nobody pays twice there, either.',
        5,
        4,
      ],
      [
        'Somebody who asks afterward',
        'A small program looks through the order book every minute. For each order that’s still open, it asks the card company what became of it, and finishes the work or lets the seat go.',
        6,
        6,
      ],
    ],
    looks: [
      letter(
        'The second try',
        'POST /orders HTTP/1.1\nHost: movies.example\nIdempotency-Key: 7f3a\n\n{ "film": 12, "seat": "F7" }',
        'The same answer again',
        'HTTP/1.1 201 Created\nLocation: /orders/881\n\n{ "order": 881, "paid": true }',
      ),
      mock(
        'phone Your order',
        'h Seat F7, 8:15 pm\nrow Seat | held\nrow Payment | done\nrow *Ticket | ready\nmain Show the ticket',
      ),
      term(
        'the checker, 7:42 pm',
        'order 881  paid      ticket sent\norder 882  open      asking…  paid\norder 882  paid      ticket sent\norder 883  open      not paid, seat F9 is free',
      ),
    ],
    twists: [
      {
        name: 'Twice on purpose',
        ask: 'A customer really wants the same order twice. Two tickets, for two friends.',
        weak: 'We block equal orders for ten minutes.',
        strong:
          'Then they couldn’t buy it. Two orders are the same if they come from the same *wish*, not if they look alike. A repeat carries the same number. Whoever opens the order page again gets a new one.',
        at: [0, 2],
        look: mock(
          'card',
          'h Two friends, two orders\nrow 7f3a | seat F7\nrow 7f3a, again | already done\nrow *c81e | seat F8',
        ),
      },
      {
        name: 'The bank is silent',
        ask: 'The card company doesn’t answer for 40 seconds. What does the app say?',
        weak: '“Payment failed.” Then people can try again.',
        strong:
          'We don’t know that it failed, so we mustn’t say it. “We’re checking your payment. Please don’t pay again. We’ll send the ticket within five minutes.” The seat stays held, and the checker asks again with the same number.',
        at: [3, 5],
        look: mock(
          'phone Your order',
          'h We’re checking your payment\np Please don’t pay again.\ntip Your seat F7 is held until 7:55 pm\nquiet You can close the app',
        ),
      },
      {
        name: 'One number, two orders',
        ask: 'After an update, the app sends the same number for different orders.',
        weak: 'Then the second one gets the answer of the first. That’s how it works.',
        strong:
          'Somebody would get a ticket for the wrong movie. So the shop also remembers *what* was ordered under this number. If it doesn’t match, it refuses loudly, and we notice the mistake in the first hour instead of the first month.',
        at: [1, 2],
        look: letter(
          'The phone',
          'POST /orders HTTP/1.1\nIdempotency-Key: 7f3a\n\n{ "film": 30, "seat": "B2" }',
          'The shop',
          'HTTP/1.1 422 Unprocessable Content\n\nThis number belongs to another order',
        ),
      },
    ],
    more: [
      [
        'Couldn’t you just gray out the button after the first tap?',
        'I’d do that as well, against double taps. But it doesn’t help when the app is closed and opened again, or when the phone itself repeats the request. The protection has to sit where the money is.',
      ],
      [
        'How long do you keep the numbers?',
        'A few days. Longer than any phone would keep trying, and short enough that the list stays small. The orders themselves stay, of course.',
      ],
      [
        'What would you do on the first evening?',
        'Change one sentence. Instead of “Something went wrong”, it says “Your order may have arrived. Look here before you try again”, with a link to the list of orders. It takes an hour, and it prevents most of the damage.',
      ],
    ],
    sheet: cheat(
      'An order, exactly once',
      'Silence: No answer isn’t the same as no|Number: One per wish, made before the first try|Order: Hold the seat, take the money, send the ticket|Match: Same number, different content? Refuse|Afterward: Somebody asks about everything that’s still open',
    ),
    model: sim(
      'twice',
      { fault: 'none' },
      'The bank is slow, the phone may try three times, and the card is still charged only once.',
      'slow=1 tries>=3 charged=1',
    ),
  },
  {
    title: 'Computer 4 in the library',
    brief:
      'Our library has eight public computers. Last month, somebody borrowed fourteen movies on a stranger’s account. Make the login safe, but don’t scare off anybody who’s ten or eighty.',
    aim: 'Do you start with the likely danger, or with the spectacular one?',
    asks: [
      [
        'How did it happen?',
        'The person before had simply walked away. The account was still open.',
        'No attack at all. So the first protection has to work when people do nothing.',
      ],
      [
        'What do people log in with?',
        'The number on their card, and their birthday as four digits.',
        'There are only 366 birthdays. A small program tries them all in a minute, unless somebody slows it down.',
      ],
      [
        'Does everybody have a phone with them?',
        'No. Some of them come here because they have neither a phone nor a computer.',
        'Then a code on the phone can be an offer, but never the only way.',
      ],
      [
        'What can you do with an open account?',
        'Borrow, renew, see the address, change the email.',
        'Renewing a book is harmless. Changing the email hands over the whole account. On these computers, that part can simply be missing.',
      ],
    ],
    dials: [
      { name: 'Log out after minutes of silence', min: 1, max: 30, step: 1, start: 20 },
      { name: 'People per computer and day', min: 5, max: 60, step: 1, start: 25 },
      { name: 'Forget to log out, in %', min: 1, max: 40, step: 1, start: 15 },
    ],
    math: ([wait, people, forget]) => {
      const left = (8 * people * forget) / 100
      return [
        ['Accounts left open in a day', n0(left)],
        ['Found by the next person', n0(left * (1 - Math.exp(-wait / 4)))],
        ['In a month', n0(left * (1 - Math.exp(-wait / 4)) * 26)],
        ['Slow readers logged out by mistake', per(100 * Math.exp(-wait / 1.2))],
      ]
    },
    say: ([wait, people, forget]) => {
      const left = (8 * people * forget) / 100,
        found = left * (1 - Math.exp(-wait / 4))
      return `I assume that a free seat is taken after four minutes on average, and that people sometimes read for a minute or two without touching anything. Then ${n0(found)} of ${n0(left)} forgotten accounts are found every day. ${
        wait > 10
          ? 'The long wait hardly protects anybody.'
          : wait < 3
            ? 'But now you throw out people who are only reading.'
            : 'That’s better, and few people are bothered. Still, a wait alone doesn’t do it.'
      }`
    },
    plan: wire(
      'Person:0:0|Library card:1:0|Visit:2:0|Account:3:0|Clean desk:2:1|Brake:1:1',
      '0>1 Card and PIN|1>2 Opens for one visit|2>3 Books, nothing else|4>2 Ends it and wipes all|5>1 Slows down guessing',
      [2],
    ),
    steps: [
      [
        'A visit, not a membership',
        'A login here opens a *visit*. It ends when the browser closes, and it can renew and reserve books. Changing the email or the PIN isn’t possible on these eight computers at all.',
        4,
        3,
      ],
      [
        'A clean desk for the next one',
        'After three quiet minutes, the screen asks whether somebody is still there. Thirty seconds later, it logs out. Then everything is wiped: tabs, downloads, cookies. The next person gets a computer that has never met anybody.',
        5,
        4,
      ],
      [
        'A brake against guessing',
        'The birthday becomes a PIN of the person’s own choice. After five wrong tries, the card has to wait a minute, then two, then four. An honest person hardly notices. A program needs years.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'page library.example',
        'h Hello, card 20417\nrow *The Night Train | due Friday\nmain Renew all\nquiet Address and email? Please ask at the desk.',
      ),
      mock(
        'page library.example',
        'h Are you still there?\np We’ll log you out in 24 seconds, so nobody else can use your account.\npair Log out | I’m here',
      ),
      mock(
        'page library.example',
        'field Card | 20417\nfield PIN | ••••••\nalert That’s the fifth wrong PIN. Please wait a minute.\nquiet Forgotten it? The desk can help.',
      ),
    ],
    twists: [
      {
        name: 'A slow reader',
        ask: 'A visitor of 82 needs ten minutes for one page and gets thrown out each time.',
        weak: 'Then we set it to 30 minutes for everybody.',
        strong:
          'That would open the door for everybody else. The question “Are you still there?” already helps, if it’s large and patient. The desk can also switch on more time for one card. And whatever was typed is still there after the next login.',
        at: [2],
        look: mock(
          'page library.example',
          'big Still reading?\np Take your time. Press any key to stay.\nmain I’m here',
        ),
      },
      {
        name: 'A strange plug',
        ask: 'Somebody finds a small device between a keyboard and its computer.',
        weak: 'We take it away and check the others.',
        strong:
          'Yes, and we assume that it knows every PIN typed there. These cards get a new one. It also shows why these computers may do so little: a stolen PIN can renew a book, and that’s about it. Who has a phone could log in with it and type nothing at all.',
        at: [0, 1],
        look: mock(
          'card',
          'quiet Computer 4\nh What the device could learn\nrow PINs typed there | 212\nrow *Emails that can be changed | 0\nrow Cards that get a new PIN | 212',
        ),
      },
      {
        name: 'The city asks',
        ask: 'The city wants to know who visited which page on these computers.',
        weak: 'We could record it. It isn’t hard.',
        strong:
          'What people read is nobody’s business, and a library should know that best. We keep how many visits there were, and nothing about who read what. If we never write it down, nobody can steal it, and nobody can ask for it.',
        at: [3],
        look: mock(
          'card',
          'h What we keep\nrow Visits per day | yes\nrow Time per visit | yes\nrow *Who read what | never',
        ),
      },
    ],
    more: [
      [
        'Why not a passkey for everybody?',
        'I’d offer it, and for people with a phone it’s the best of all. But some of our visitors have none. The rule has to hold for them, too, and it can’t feel like a punishment.',
      ],
      [
        'What about the cookie behind the login?',
        'It lives until the browser closes, it only travels through a lock, and scripts can’t read it. And logging out crosses it off *our* list. Deleting it on the computer alone wouldn’t be enough.',
      ],
      [
        'How do you know that it works?',
        'I sit in the library for a day and count. How many leave without logging out, and what does the next person see? Then once more after the change. And I’d ask the people at the desk who came to complain.',
      ],
    ],
    sheet: cheat(
      'A login on a shared computer',
      'Likely first: The forgotten tab, not the hacker|Small: The account can do less here|Short: One visit, and then a clean desk|Brake: Guessing gets slower each time|For all: No phone must be fine, too',
    ),
    model: sim(
      'cookies',
      { cookie: { life: 'month' } },
      'Set the cookie for a shared computer: it works in the shop, is gone after a restart, and never leaks.',
      'next=1 restart=0 embed=0 open=0 script=0',
    ),
  },
  {
    title: 'Eight in the evening',
    brief:
      'Our newspaper’s front page takes six seconds on a phone. And whenever the evening news on TV mentions one of our stories, the whole site goes down. You have two weeks.',
    aim: 'Do you find the one line that keeps the page from being copied?',
    asks: [
      [
        'What happens at eight?',
        'Fifty times as many readers as at noon, all within a minute.',
        'No server is bought for one minute a day. These readers have to be served by somebody else.',
      ],
      [
        'Is the page the same for everybody?',
        'Yes. Well, at the top it says “Hello, Mia” if you’re logged in.',
        'That’s the line. Because of two words, each page is made freshly, for every single reader.',
      ],
      [
        'How old may the front page be?',
        'A minute is fine. If we correct a mistake, it has to be gone at once.',
        'A minute sounds like nothing. At eight o’clock, it’s the difference between 300,000 requests and one.',
      ],
      [
        'What do people see during the six seconds?',
        'White. Then the ads. Then the text.',
        'The order is upside down. The text is the smallest part and the only one they came for.',
      ],
    ],
    dials: [
      { name: 'Readers in the first minute', min: 10000, max: 2000000, step: 10000, start: 300000 },
      { name: 'Served from copies, in %', min: 0, max: 99, step: 1, start: 0 },
      { name: 'Weight of the page, in MB', min: 0.5, max: 6, step: 0.5, start: 3 },
    ],
    math: ([readers, hit, mb]) => {
      const left = (readers / 60) * (1 - hit / 100)
      return [
        ['For your own servers, per second', n0(left) + ' pages'],
        ['Servers, at 200 pages a second', n0(Math.max(1, Math.ceil(left / 200)))],
        ['Everything on the way together', mbit((readers * mb * 8) / 60)],
        ['On a phone with 8 Mbit/s', mb.toFixed(1) + ' seconds'],
      ]
    },
    say: ([readers, hit, mb]) => {
      const left = (readers / 60) * (1 - hit / 100)
      return `${n0(readers)} readers in a minute make ${n0(readers / 60)} pages a second. ${
        hit < 50
          ? `Your own servers have to make ${n0(left)} of them, and you’d need ${n0(Math.ceil(left / 200))} machines for one minute a day.`
          : `With ${n0(hit)}% from copies, ${n0(left)} are left for you, and ${Math.ceil(left / 200) <= 1 ? 'one machine is enough' : n0(Math.ceil(left / 200)) + ' machines are enough'}.`
      } ${mb > 2 ? 'The copies don’t make the page lighter, though. A phone still has to load all of it.' : 'And the page is light enough for a phone.'}`
    },
    plan: wire(
      'Phone:0:0|Corner:1:0|Front page:2:0|Greeting:0:1|Newsroom:3:0|Old copy:1:1',
      '0>1 The page|1>2 Once a minute|3>0 Hello, Mia|4>2 New story|5>1 If we’re silent',
      [1],
    ),
    steps: [
      [
        'One page for everybody',
        'The front page no longer knows who’s reading. So machines all over the country may keep a copy for a minute. At eight, our servers get a handful of requests per minute, no matter how many people come.',
        3,
        2,
      ],
      [
        'The text first, the name later',
        'Text, headline and one picture in the right size come first. “Hello, Mia” is a tiny request afterward. The ads get a fixed place and load last, so nothing jumps while somebody is reading.',
        4,
        3,
      ],
      [
        'When a story changes',
        'The newsroom saves a story and tells the corners to forget the old one. And if our own servers fall silent, the corners go on showing their last copy, with the time next to it.',
        6,
        5,
      ],
    ],
    looks: [
      letter(
        'A phone asks the corner',
        'GET / HTTP/1.1\nHost: paper.example',
        'The answer is a copy',
        'HTTP/1.1 200 OK\nCache-Control: s-maxage=60\nAge: 41\n\n<h1>Harbor bridge reopens</h1>',
      ),
      mock(
        'phone The Paper',
        'quiet Hello, Mia\nh Harbor bridge reopens\nlines 3\npic.low One picture that fits\nquiet Advertisement, loads last',
      ),
      mock(
        'phone The Paper',
        'tip As of 7:58 pm. We’re working on it.\nh Harbor bridge reopens\nlines 4',
      ),
    ],
    twists: [
      {
        name: 'The minute is over',
        ask: 'At 8:00:30, the copy runs out. In that second, 5,000 phones ask for it.',
        weak: 'Then those 5,000 go to our servers. It’s only a second.',
        strong:
          'It’s the very second that kills them. The corner should send *one* request and give everybody else the old copy until the new one is there. Nobody minds a page that’s a minute and one second old. Most networks have a switch for exactly this.',
        at: [1, 2],
        look: mock(
          'card',
          'h The rule for the corner\nrow For 60 seconds | it’s fresh\nrow *For 30 more | show the old one, fetch one new\nquiet s-maxage=60, stale-while-revalidate=30',
        ),
      },
      {
        name: 'A wrong name',
        ask: 'A story names the wrong person. It has to disappear immediately.',
        weak: 'After a minute, it’s gone by itself.',
        strong:
          'The newsroom’s save button already tells the corners to forget the page, and that takes seconds. What we can’t reach are the copies on people’s phones. That’s why the *browser* may never keep a story without asking, even though the corner may.',
        at: [1, 4],
        look: mock(
          'card',
          'quiet Correction, 8:07 pm\nrow Corners | forgot it after 4 seconds\nrow *Phones | ask again with each visit\nok The old version is gone',
        ),
      },
      {
        name: 'The ads',
        ask: 'The sales team says that the ads bring the money. They want them first again.',
        weak: 'Then it stays slow. They pay our wages.',
        strong:
          'I’d show both on the same slow phone. If people leave before anything appears, they don’t see the ad, either. Then we try it: half of the readers get the text first, and after two weeks, we compare how many ads were actually *seen*.',
        at: [0],
        look: mock(
          'card',
          'h Who’s still there after 3 seconds?\nbar 62 | Ads first\nbar 88 | Text first\nquiet An example. We’d measure our own.',
        ),
      },
    ],
    more: [
      [
        'What if the network with the copies goes down?',
        'It has happened to large ones. I’d have a second one ready and practice the switch once a quarter. Or I’d accept half an hour a year and say so openly. Which one is right depends on what that half hour costs.',
      ],
      [
        'What do you do in the first two days?',
        'Take “Hello, Mia” out of the page and allow copies for a minute. That solves eight o’clock. The rest of the two weeks goes into the six seconds.',
      ],
      [
        'How would you test it before eight?',
        'With a program that pretends to be 300,000 readers, at a quiet hour, and with a warning to the company that keeps the copies. And I’d open the page on an old phone, on the subway. Both tell me things that the other doesn’t.',
      ],
    ],
    sheet: cheat(
      'A front page at eight',
      'Same for all: Take the name out, then copies can work|One minute: 300,000 requests become one|One fetches: The others get the old copy meanwhile|Order: Text, picture, name, ads|Silence: An old copy with its time beats an error',
    ),
    model: sim(
      'waterfall',
      { line: 0 },
      'On a weak phone line, show the words within 4.5 seconds and the big picture within 6.',
      'line=0 words<=4500 picture<=6000',
    ),
  },
]
export const cases: Case[] = nice(all)
