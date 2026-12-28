import { n0, nice, per, type Case, type Dial } from '../interview/model.ts'
import {
  bands,
  cheat,
  code,
  columns,
  logs,
  racks,
  ring,
  shifts,
  sim,
  table,
  topo,
  wire,
} from '../read/model.ts'

const dial = (name: string, min: number, max: number, step: number, start: number): Dial => ({
  name,
  min,
  max,
  step,
  start,
})
const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
// Bytes as people say them, from gigabytes
const size = (gb: number) =>
  gb < 1
    ? n0(gb * 1000) + ' MB'
    : gb < 1000
      ? round(gb) + ' GB'
      : gb < 1e6
        ? round(gb / 1000) + ' TB'
        : round(gb / 1e6) + ' PB'
const time = (s: number) =>
  s < 1
    ? n0(s * 1000) + ' ms'
    : s < 90
      ? round(s) + ' s'
      : s < 5400
        ? round(s / 60) + ' min'
        : s < 172800
          ? round(s / 3600) + ' h'
          : round(s / 86400) + ' days'

// Fourteen interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'A million suitcases a day',
    brief:
      'We’re 26 airlines that share flights. Together, we carry a million suitcases a day, and about 6,000 of them don’t arrive with their owner. People call and ask where their bag is, and we have no idea. Design something for us.',
    aim: 'Do you begin with questions and numbers, or with boxes and arrows?',
    asks: [
      [
        'Who needs to know where a bag is, and how soon?',
        'The passenger, the lost luggage desk, and the crew that’s loading the plane. For the crew, it has to be within a second. For the others, a minute is fine.',
        'So only one question is urgent: does this bag belong on this plane? Everything else has a minute.',
      ],
      [
        'How often is a bag scanned on its way?',
        'At check-in, at security, when it’s loaded, when it’s unloaded, and at the belt. So about five times.',
        'Five million scans a day is 58 a second. Even ten times that would fit on one machine. Size isn’t the hard part here.',
      ],
      [
        'What happens at an airport that has no connection?',
        'That happens somewhere about once a week. The planes leave anyway.',
        'Then loading has to work without us. The airport needs its own copy of the flight lists.',
      ],
      [
        'May every airline see everything?',
        'No! They compete with each other. Each one may only see the bags that travel with it, even if only for one leg.',
        'That’s a rule for every single read. I’ll put it in one place and not in 26 apps.',
      ],
    ],
    dials: [
      dial('Suitcases per day, in millions', 0.1, 5, 0.1, 1),
      dial('Scans for each one', 2, 12, 1, 5),
      dial('Bytes per scan', 100, 1000, 100, 300),
      dial('Days to keep it', 10, 400, 10, 100),
    ],
    math: ([bags, scans, bytes, days]) => {
      const perDay = bags * 1e6 * scans
      return [
        ['Scans per second, on average', n0(perDay / 86400)],
        ['In the rush, about 5 times that', n0((perDay / 86400) * 5)],
        ['On disk, with three copies', size((perDay * bytes * days * 3) / 1e9)],
        ['Bags without an owner, per day', n0(bags * 6000)],
      ]
    },
    say: ([bags, scans, bytes, days]) => {
      const rush = ((bags * 1e6 * scans) / 86400) * 5,
        gb = (bags * 1e6 * scans * bytes * days * 3) / 1e9
      return rush > 2000
        ? `${n0(rush)} scans a second in the rush. I’d divide the log into a few lanes, by bag number. It’s still nothing that would scare anybody.`
        : gb > 2000
          ? `The scans are easy, but ${size(gb)} add up. I’d move everything that’s older than a month to cheap storage, because only claims still need it.`
          : `${n0(rush)} scans a second and ${size(gb)}. One good machine could do that, and two more are there in case it fails. So I’ll spend our time on airports without a line and on who may see what.`
    },
    plan: wire(
      'Scanner:0:0|Airport box:1:0|Flight lists:1:1|Log:2:0|Where is it?:3:0|Passenger:3:1|Lost luggage:2:1',
      '0>1 each scan|2>1 every hour|1>3 as soon as it can|3>4 in order|4>5 a minute later|3>6 what went wrong',
      [1, 3],
    ),
    steps: [
      [
        'The question at the plane',
        'I’d begin with the only thing that can’t wait. In every airport, there’s a small box with the lists of today’s flights. The scanner asks that box: “Does bag 4711 go to Oslo?” The answer’s there in a few milliseconds, with or without a connection to the world.',
        3,
        2,
      ],
      [
        'Then tell the world',
        'The box writes each scan into an outbox and sends it to a shared log. If there’s no line, it waits and sends everything later. Every scan has its own number, so if one comes twice, that’s no problem.',
        4,
        3,
      ],
      [
        'One view for the people',
        'A program reads the log and keeps one line for each bag: where it was last seen, and when. That’s what the passenger’s app reads. If we ever want another view, we build it from the same log, and nobody has to touch the scanners.',
        6,
        5,
      ],
      [
        'Find it before they call',
        'A second reader looks for bags that should’ve been scanned and weren’t. “It landed an hour ago and never got to the belt.” That’s the 6,000. The desk sees them before the passenger’s even standing there. For me, that’s the real product.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'Question,How soon,Without a line?/On this plane?,1 second,must work!!/Where’s my bag?,1 minute,may wait/Who pays?,100 days,may wait',
      ),
      logs('Airport box:81 82 83+ 84+ 85+:3 sent up to here', 'The box keeps what it couldn’t send yet'),
      code(
        'bag 4711\nseen  Rome, loaded\nat    14:02\nnext  Oslo, belt 3',
        [1],
        'One line for each bag, made from the log',
      ),
      shifts(
        'On time:0-20 landed;20-45 belt|Bag 4711:0-20 landed;20-80? no scan!',
        '',
        '60 the desk sees it',
        'Minutes after landing',
      ),
    ],
    twists: [
      {
        name: 'Two bags, one tag',
        ask: 'The printer in Lisbon broke, and for a whole morning, it printed the same number on two bags each time.',
        weak: 'That shouldn’t happen, because numbers are unique.',
        strong:
          'Shouldn’t, but did. I’d notice it, because one bag can’t be scanned in Oslo and in Rome within ten minutes. The second reader looks for exactly such impossible trips. Those bags go to a person with both owners’ names on the screen. And in the future, the number comes from the airport box and not from the printer.',
        at: [0, 6],
        look: table('Bag,Seen in,At/4711,Rome,14:02/4711,Oslo,14:09!!'),
      },
      {
        name: 'Eight hours without a line',
        ask: 'A digger cuts the cable to an airport. Eight hours. What happens there, and what happens when it comes back?',
        weak: 'We need a second cable.',
        strong:
          'A second cable, sure, but the plan has to hold without it. Loading goes on with the lists from this morning. New flights are the weak spot, so the box says how old its list is, and for anything unknown, a person decides. After eight hours, about 60,000 scans come at once. At 1,000 a second, that takes a minute. The app says “last seen 09:14” all that time and doesn’t claim anything it doesn’t know.',
        at: [1, 2, 3],
        look: columns('Scans that wait:60000|Sent per second:1000|Seconds until done:60', ''),
      },
      {
        name: 'All the airlines, please',
        ask: 'A big airline says, “We’ll only join if we can see for certain who’s looked at our passengers’ bags.”',
        weak: 'We can promise them that nobody does.',
        strong:
          'A promise isn’t enough for me either. All reads go through one door, and that door knows which airline is asking and which bags belong to it. It writes down every look, in a log that nobody can change afterward. Each airline gets to read its own part of it. That costs us a few bytes, and it’s the reason all 26 can use one system.',
        at: [4],
        look: code(
          '14:03 Nord Air 4711 ok\n14:03 Sol Air  4711 refused\n14:05 Nord Air 9120 ok',
          [1],
          'Every look leaves a line',
        ),
      },
    ],
    more: [
      [
        'What would you leave out at first?',
        'The passenger’s app. I’d start with the list of missing bags for the desk, at two airports. It’s the smallest thing that saves somebody a bad evening.',
      ],
      [
        'How would you know that it works?',
        'Two numbers: how many bags don’t arrive with their owner, and how long it takes until somebody can say where they are. If the second one drops from two days to two hours, it was worth it.',
      ],
      [
        'What are you least sure about?',
        'How good the scans are. If one in ten is missed at the belt, my list is full of bags that are already home. I’d measure that for a week before I build anything.',
      ],
    ],
    sheet: cheat(
      'A million suitcases',
      'First question: What can’t wait?|Size: 58 scans a second. Not the hard part|At the gate: Works without a line|In the middle: One log, every scan has a number|The real product: Bags that should’ve been seen|One door: Who may see what, and who’s looked',
    ),
    model: sim(
      'reasons',
      {},
      'The airlines ask, “And if our situation were different?” Change *one* thing about it so that *another* plan is the right one.',
      'changed<=1 changed>=1 other>=1',
    ),
  },
  {
    title: 'Nine hundred toll gates',
    brief:
      'We run 900 gates on the highways of a whole country. Cars drive through, a camera reads the plate, and the owner gets a bill. Last month, our computer center was down for two hours. All 900 gates stayed shut. There were traffic jams of 20 miles, and somebody in one of them had a baby. Never again, please.',
    aim: 'Do you see which part of a system has to go on without the other one?',
    asks: [
      [
        'What does a gate have to ask the computer center?',
        'Whether the car has a contract, and what it costs. Then it opens.',
        'So a car waits for a computer 200 miles away. That’s the actual mistake, and the two hours only showed it.',
      ],
      [
        'How often do contracts and prices change?',
        'A few thousand contracts a day out of 8 million. Prices change twice a year.',
        'Then a list from this morning is good enough. All of it fits into the gate.',
      ],
      [
        'What’s worse: a car that gets through without paying, or a closed gate?',
        'A closed gate. By far. If in doubt, let them drive.',
        'That’s a clear answer. In every case of doubt, the gate opens, and we sort out the rest later.',
      ],
      [
        'What do you need for the bill?',
        'A photo, the time, and the gate. The police want to be able to check it, for 60 days.',
        'So the gate has to keep its trips until somebody’s confirmed that they’ve arrived.',
      ],
    ],
    dials: [
      dial('Gates', 100, 2000, 100, 900),
      dial('Cars per gate and hour, in the rush', 200, 2400, 100, 1200),
      dial('Photo in KB', 50, 500, 50, 200),
      dial('Hours that a gate has to manage alone', 1, 72, 1, 24),
    ],
    math: ([gates, cars, kb, hours]) => [
      ['Cars per second, everywhere', n0((gates * cars) / 3600)],
      ['Photos per second', size((gates * cars * kb) / 3600 / 1e6)],
      ['8 million contracts in each gate', size((8e6 * 40) / 1e9)],
      ['A gate alone has to keep', size((cars * hours * kb) / 1e6)],
    ],
    say: ([gates, cars, kb, hours]) => {
      const keep = (cars * hours * kb) / 1e6
      return keep > 64
        ? `${size(keep)} per gate. I’d give it a small disk, and send the oldest photos first once the line’s back. The list of contracts is still tiny next to that.`
        : (gates * cars) / 3600 > 500
          ? `All together, that’s ${n0((gates * cars) / 3600)} cars a second. For the computer center, that’s a lot of questions. For one gate, it’s a car every few seconds. That’s one more reason to answer at the gate.`
          : `The list of all contracts is 320 MB, and it fits in every gate. So does everything a gate has to remember for ${n0(hours)} hours: ${size(keep)}. No car has to wait for anybody.`
    },
    plan: wire(
      'Car:0:0|Gate:1:0|List in the gate:1:1|Contracts:3:1|Lists of the day:2:1|Trips:2:0|Bills:3:0',
      '0>1 plate|2>1 may drive|3>4 once an hour|4>2 what’s changed|1>5 photo and time, later|5>6 at night',
      [1, 2],
    ),
    steps: [
      [
        'The gate decides by itself',
        'Each gate has the list of all contracts on its own disk, 320 MB. It reads the plate, looks it up, and opens. That takes about 100 milliseconds, and no cable is involved. If the plate isn’t in the list, or if it can’t be read, the gate opens as well and takes a second photo.',
        3,
        2,
      ],
      [
        'The center only sends lists',
        'The center’s job is to know who has a contract. Once an hour, it writes a list of what’s changed, and the gates pick it up. They keep the last good one. If nothing comes, they go on with the old one, and in the worst case, a new customer gets a letter that says sorry.',
        5,
        4,
      ],
      [
        'Trips come later',
        'The gate writes each trip into its own small log. It sends them when there’s a line, and only deletes what the center has confirmed. Every trip has a number made of the gate and a counter, so it can be sent twice without being billed twice.',
        6,
        5,
      ],
      [
        'Bills are slow, and that’s fine',
        'At night, a job makes the bills out of the trips. If that program’s broken for a day, nobody notices. I’d draw the line right here: left of it, something’s driving at 80 miles an hour, and right of it, it’s paper.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'plate  KA-7 412\nlist   07:00, 38 min old\nfound  yes\ngate   open',
        [3],
        'Everything happens inside the gate',
      ),
      table(
        'If the center is gone,Gate/for a minute,open/for two hours,open/for a week,open. New customers get a wrong letter',
      ),
      logs('Gate 12:t1 t2 t3 t4+ t5+:3 confirmed', 'The gate only forgets what’s been confirmed'),
      table('Part,May be gone for/Gate,never!!/Lists of the day,a few days/Bills,a day or two'),
    ],
    twists: [
      {
        name: 'A broken list',
        ask: 'One Tuesday, a program sends out a list in which 7.9 million contracts are missing. Your gates believe it.',
        weak: 'Then we have to test the program better.',
        strong:
          'We do, but the gate shouldn’t believe everything either. A list that’s suddenly 99 percent smaller is refused, and the gate keeps the old one and calls for help. New lists also go to ten gates first, and to the others an hour later. And even if it does happen, the gates open for unknown cars. So we’d have wrong letters and no traffic jam.',
        at: [2, 4],
        look: columns('Yesterday:8000|Today:100', '', 'Contracts in the list, in thousands'),
      },
      {
        name: 'Everyone’s back at once',
        ask: 'After a day without a line, 900 gates start sending their photos at the same moment.',
        weak: 'We need a faster server for the photos.',
        strong:
          'They don’t all have to be quick, they only have to arrive. Each gate waits a random time first, sends the trips without the photos, and then the photos slowly. The center may say, “Not now, come back in ten minutes.” New trips go before old ones. Nobody’s waiting for a bill.',
        at: [1, 5],
        look: shifts(
          'Gate 1:0-2 trips;5-14 photos|Gate 2:1-3 trips;8-18 photos|Gate 3:2-4 trips;11-20 photos',
          '',
          '',
          'Trips first, photos later, and not all at the same time',
        ),
      },
      {
        name: 'Stolen plates',
        ask: 'Somebody has copied a plate and drives around for free with it. The real owner gets the bills.',
        weak: 'The gate should check that with the center after all.',
        strong:
          'No, the gate stays as dumb as it is. But the trips are all in one place, and the same car can’t be in the north and in the south within ten minutes. A job looks for that every night. The owner doesn’t get those bills, and the police get the photos. That’s ten hours late, and still early enough.',
        at: [5, 6],
        look: table('Plate,Gate,At/KA-7 412,Gate 12,08:14/KA-7 412,Gate 655,08:21!!'),
      },
    ],
    more: [
      [
        'What do you call that dividing line?',
        'On one side is the control plane, which decides and distributes. On the other side is the data plane, which does the work. The second one has to go on if the first one is gone.',
      ],
      [
        'How do you update the program in the gates?',
        'In waves: one gate next to our office, then ten, then a hundred. Each gate keeps the old version and goes back to it if it doesn’t open for a minute.',
      ],
      [
        'How would you test that?',
        'I’d pull the plug of the center, on a Sunday at 5 am, with everybody knowing about it. And then again every month.',
      ],
    ],
    sheet: cheat(
      '900 gates',
      'The mistake: A car waited for a computer center|In each gate: All contracts, 320 MB|The center: Sends lists, and never decides|In doubt: Open|Trips: Kept until they’re confirmed|Strange lists: Refused, keep the last good one',
    ),
    model: sim(
      'brainaway',
      { away: 30 },
      'The center is down for *3 hours*, and still, *99 of 100* requests get an answer. No list may be used for longer than *4 hours*.',
      'away>=180 served>=99 stale<=240',
    ),
  },
  {
    title: 'Sixty million half-full carts',
    brief:
      'We’re an online store. People put things into their cart, go to sleep, and buy them three days later on another device. There are 60 million carts right now. Sometimes, a cart is suddenly empty, and those people don’t come back. Can you build us a place for carts?',
    aim: 'Can you choose a store by how it’s used? And do you know what happens when two copies disagree?',
    asks: [
      [
        'How do you read and write a cart?',
        'Always the whole cart of one person. Nobody ever asks, “Who’s got umbrellas in their cart?” Well, marketing does, but not live.',
        'One key, one value. That’s the simplest store there is, and I can spread it over as many servers as I like.',
      ],
      [
        'What’s worse: an old item coming back, or an item that’s gone?',
        'Something that’s gone. If an old thing comes back, people just remove it again.',
        'Then I’ll never refuse a write, and if two copies disagree, I’ll put them together.',
      ],
      [
        'How much happens on your busiest day?',
        'In November, about 40,000 changes a second, and three times as many reads.',
        'That’s too much for one machine and easy for thirty.',
      ],
      [
        'How long do you keep a cart?',
        'Ninety days. Then nobody comes back anyway.',
        'So each cart gets a date on which it deletes itself. Nobody has to clean up.',
      ],
    ],
    dials: [
      dial('Carts, in millions', 1, 300, 1, 60),
      dial('KB per cart', 1, 50, 1, 4),
      dial('Changes per second', 1000, 200000, 1000, 40000),
      dial('Changes that one server can take', 1000, 20000, 1000, 8000),
    ],
    math: ([carts, kb, writes, able]) => {
      const byWork = Math.ceil((writes * 3) / able),
        bySize = Math.ceil((carts * 1e6 * kb * 3) / 1e6 / 1000)
      return [
        ['All carts, with three copies', size((carts * 1e6 * kb * 3) / 1e6)],
        ['Changes with three copies', n0(writes * 3) + '/s'],
        ['Servers, if a third are allowed to rest', n0(Math.max(3, byWork, bySize) * 1.5)],
        ['The work decides, or the space?', byWork >= bySize ? 'the work' : 'the space'],
      ]
    },
    say: ([carts, kb, writes, able]) => {
      const byWork = Math.ceil((writes * 3) / able),
        bySize = Math.ceil((carts * 1e6 * kb * 3) / 1e6 / 1000),
        n = Math.max(3, byWork, bySize) * 1.5
      return byWork < bySize
        ? `Now the space decides: ${size((carts * 1e6 * kb * 3) / 1e6)}. I’d ask why a cart is ${kb} KB. The number of the item and how many of them is enough. The rest can be looked up.`
        : n > 60
          ? `${n0(n)} servers. That works, but I’d first check if the app really has to save each click. If it waits for a second and sends them together, it’s a third of that.`
          : `${n0(n)} servers. The carts themselves would fit on one, so it’s about the number of changes. And with ${n0(n)} machines, one of them is always broken. The plan has to survive that without anybody noticing.`
    },
    plan: wire(
      'App:0:0|Door:1:0|Ring of servers:2:0|Copy 1:3:0|Copy 2:3:1|Copy 3:2:1|Marketing:0:1|Nightly copy:1:1',
      '0>1 whole cart|1>2 whose cart?|2>3 writes|2>4 writes|2>5 writes|3>4 what do you have?|5>7 at night|7>6 who has umbrellas?',
      [2],
    ),
    steps: [
      [
        'One key, one value',
        'The key is the number of the person, and the value is the whole cart. The door in front calculates from the key which servers are responsible. There’s no list to look up, and nobody in the middle who could fail.',
        3,
        2,
      ],
      [
        'Three copies, two answers',
        'Each cart is on three servers that stand in different buildings. A write is done as soon as two of them have it. A read asks two. So they always meet in at least one copy, and one server may be gone at any time.',
        6,
        5,
      ],
      [
        'If two copies disagree',
        'Say the phone and the laptop change the cart at the same moment, in two different buildings. Then there are two versions, and neither knows about the other. I keep both, and the next read puts them together: everything that’s in either one stays in. Deleted things leave a small note, so they don’t come back.',
        6,
        6,
      ],
      [
        'Marketing gets its own copy',
        'The question about the umbrellas would go through all 60 million carts. It never touches the live store. Once a night, everything’s copied into a table for such questions, and there, they can ask whatever they like.',
        8,
        8,
      ],
    ],
    looks: [
      ring(
        'A@5|B@25|C@45|D@65|E@85',
        'Mira@36',
        'Mira’s cart belongs to C, and D and E have the copies',
      ),
      table('Write waits for,Read asks,Fresh?,One may fail?/1,1,no!!,yes/2,2,yes,yes/3,1,yes,no!!'),
      code(
        'phone   tent, lamp\nlaptop  tent, map\n\ncart    tent, lamp, map',
        [3],
        'Two versions, put together',
      ),
      table('Question,Where/my cart,live store/who has umbrellas?,nightly copy'),
    ],
    twists: [
      {
        name: 'The item that won’t leave',
        ask: 'A customer deletes a pair of red shoes three times, and they’re back every time. The customer’s starting to believe in ghosts.',
        weak: 'Then the last change should always win.',
        strong:
          'If the last change always wins, a tent that was added on the phone in the same second disappears. What’s missing here is the note that something’s been deleted. One copy was offline, still has the shoes, and when we put them together, they win. So “deleted” has to be written down just like “added”, and it has to stay until all three copies have it. Ten days is a good value for that.',
        at: [3, 4, 5],
        look: table('Copy,Red shoes/1,deleted at 10:04/2,deleted at 10:04/3,still in!!'),
      },
      {
        name: 'Two servers at once',
        ask: 'A server dies, and while you’re replacing it, a second one goes. Some carts now only have one copy that’s alive.',
        weak: 'That’s extremely unlikely.',
        strong:
          'With 23 servers, it happens every few years, so I want to know what we do. For writes, another server takes over for the missing one, with a note: “This belongs to C.” When C’s back, it gets it all. Reads only find one copy, so we show it, even if it might be a few seconds old. An empty page would be worse. For a cart, that’s right. For a bank account, I’d decide the other way.',
        at: [2, 3, 4],
        look: racks(
          'House 1=S1:cart,S2:-|House 2!=S3:cart,S4:-|House 3!=S5:cart,S6:note*',
          'S6 takes the write for a server that’s gone',
        ),
      },
      {
        name: 'The famous cart',
        ask: 'A star shows their own cart on television, with a link. Four million people open the same one.',
        weak: 'Three copies are enough for that.',
        strong:
          'Not for four million on one key. But this cart is only read, and it may be a minute old. So this page doesn’t come from the store at all. It’s a finished page near the visitors, and only one request a minute goes to the store. The other 60 million carts don’t notice anything. And “put it in my cart” writes to four million *different* keys, and the ring was built for that.',
        at: [1, 2],
        look: columns('Without:4000000|With:1', '', 'Reads of that cart per minute, at the store'),
      },
    ],
    more: [
      [
        'Why not a normal database?',
        'For carts, I don’t need most of what it can do: no joins, no sums. If you already have one and it’s only a tenth of this size, take it, and save yourself 23 servers.',
      ],
      [
        'And when somebody pays?',
        'Then it leaves this world. The order goes into a system that never has two versions. The cart may be a bit wrong, and the order may not.',
      ],
      [
        'How do you add a server?',
        'It takes a place in the ring and only gets the carts of its neighbors, about one in 24. All the others stay where they are.',
      ],
    ],
    sheet: cheat(
      '60 million carts',
      'Used as: One key, one whole value|Never: Refuse a write|Copies: Three, and two have to answer|Two versions: Put them together|Deleted: Leaves a note, too|Other questions: A copy, once a night',
    ),
    model: sim(
      'threeanswers',
      {},
      'One of the copies *has a bad day*. Carts are still *fresh*, one copy may be gone, and 99 of 100 reads take at most *130 ms*.',
      'slow>=1 fresh>=1 alone>=2 p99<=130 w99<=130',
    ),
  },
  {
    title: 'Forty scripts between twelve systems',
    brief:
      'We’re a utility for water and power. We have twelve systems: customers, meters, bills, repairs, and so on. Between them, there are about forty small scripts that copy data back and forth, most of them at night. If a customer moves, it takes five days until everyone knows. And last week, we sent a bill to somebody who’s been dead for two years. Where do we start?',
    aim: 'Can you turn a web of copies into something with one direction? And would you do it one step at a time?',
    asks: [
      [
        'Which system knows it first when somebody moves?',
        'The customer system. Well. Or the call center notes it with the repairs. Sometimes it’s the meter people.',
        'That’s the first problem, before any technology. For each fact, there has to be one place where it’s true.',
      ],
      [
        'How do the scripts work?',
        'Most of them copy the whole table. Some look at a date. Two of them, nobody dares to touch.',
        'Whole tables every night. Then nobody sees what’s changed, only that it’s different now.',
      ],
      [
        'What happens if a script fails?',
        'We notice it when a customer calls.',
        'I want a number I can look at: how far behind is each system?',
      ],
      [
        'How much data is that?',
        'Four million customers, and nine million meters that report once an hour.',
        'The customers are tiny. The meters are 2,500 a second. That’s fine for a log with a few lanes.',
      ],
    ],
    dials: [
      dial('Systems', 3, 40, 1, 12),
      dial('Meters, in millions', 0.5, 30, 0.5, 9),
      dial('Bytes per message', 100, 1000, 100, 200),
      dial('Days to keep the log', 1, 60, 1, 14),
    ],
    math: ([n, meters, bytes, days]) => {
      const perS = (meters * 1e6) / 3600
      return [
        ['Possible scripts, each to each', n0(n * (n - 1))],
        ['With a log in the middle', n0(n * 2)],
        ['Messages per second', n0(perS)],
        ['Log on disk, three copies', size((perS * 86400 * bytes * days * 3) / 1e9)],
      ]
    },
    say: ([n, meters, bytes, days]) => {
      const gb = (((meters * 1e6) / 3600) * 86400 * bytes * days * 3) / 1e9
      return gb > 10000
        ? `${size(gb)} for the log. I’d keep the meters for just a few days and move the older ones to cheap storage. The customer changes stay forever, because they’re tiny.`
        : n < 6
          ? `With ${n} systems, a few scripts are still fine. I’d only add the number that shows how far behind they are, and wait with the log.`
          : `${n0(n * (n - 1))} possible ways are down to ${n0(n * 2)}: each system writes to the log and reads from it. That’s the whole idea. And ${size(gb)} fit on three ordinary machines.`
    },
    plan: wire(
      'Customers:0:0|Log:1:0|Bills:2:0|Repairs:2:1|Meters:0:1|How far behind?:1:1|New ideas:3:0',
      '0>1 each change|1>2 in order|1>3 in order|4>1 every hour|1>5 all the time|2>6 later',
      [1],
    ),
    steps: [
      [
        'One fact, one owner',
        'First, a boring meeting. For each kind of data, we write down which system owns it. Addresses belong to the customer system, and nobody else may change them. The call center gets a button that writes there. Without that, any technology only spreads the mess faster.',
        1,
        0,
      ],
      [
        'One log, one change, two readers',
        'The customer system writes every change into a log: “Customer 88 has moved, version 5.” Bills and repairs read along, each at its own pace. I’d start with this one subject, because everybody suffers from it. Five days become a few seconds.',
        4,
        3,
      ],
      [
        'The meters come, too',
        'Meters write into their own lanes, divided by meter number. So the values of one meter stay in order, and we can add readers as we grow. If the bills program is down for a day, it just goes on where it stopped.',
        5,
        4,
      ],
      [
        'A number on the wall',
        'For each reader, we show how far it’s behind. Normally that’s a second. If it goes to an hour, somebody gets a message, and no customer has to call. The forty scripts go one at a time, and each only after its replacement has given the same results for two weeks.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'What,Who owns it/Address,Customers/Meter value,Meters/Open repair,Repairs/Who’s dead?,nobody yet!!',
      ),
      logs('Log:81 82 83# 84 85:2 Repairs,5 Bills', 'Two readers, each with its own bookmark'),
      logs(
        'Lane 1:m1 m4 m1 m4|Lane 2:m2 m5 m2|Lane 3:m3 m3 m6',
        'A meter always writes to the same lane',
      ),
      columns('Bills:1|Repairs:2|Letters:3600', '', 'Seconds behind the log'),
    ],
    twists: [
      {
        name: 'The bill for the dead',
        ask: 'The city sends us a list of deaths once a month, as an Excel file, by email. That’s where it went wrong.',
        weak: 'The city should build an interface.',
        strong:
          'It should, and it won’t. So we build a small program that reads the file and turns each line into a change in the log, as if it had come from a real system. The customer system decides what follows from it. And if a line doesn’t fit any customer, it goes to a person. It’ll be up to a month late, and I’d write that on the wall, too. But no bill goes out anymore once we know.',
        at: [0, 1, 2],
        look: table(
          'Line in the file,Customer,What now/A. Berg 1931,number 88,change in the log/B. Lund 1940,two match!!,a person looks',
        ),
      },
      {
        name: 'We forgot a field',
        ask: 'After three months, the letters team wants to join. But they need everything since the beginning, not only what’s new.',
        weak: 'Then we’ll send them a copy of the table.',
        strong:
          'That’s the old way, and then the copy and the log don’t fit together. For the customers, the log keeps the newest entry of each customer forever. A new reader starts at the front, reads four million lines, and arrives at “now” after about half an hour. It uses the same program that it uses afterward. That’s the beautiful part.',
        at: [1, 6],
        look: logs(
          'Before:88 90 88 91 88 90|Kept:91 88 90',
          'Only the newest line of each customer stays',
        ),
      },
      {
        name: 'It’s in there twice',
        ask: 'The bills system crashed. After that, 1,100 customers got their bill twice.',
        weak: 'The log should make sure that each message comes only once.',
        strong:
          'It can’t know what happened in the bills program right before the crash. The program has to remember its place *together with* the bill, in the same transaction. Either both are there, or neither. If an old message comes again, it sees the number and skips it. And to the 1,100, we send an apology, one per person.',
        at: [2],
        look: code(
          'begin\n  insert bill 4711\n  bookmark = 85\ncommit',
          [2],
          'The bill and the bookmark, all or nothing',
        ),
      },
    ],
    more: [
      [
        'What if two systems both want to change the address?',
        'Then one of them has to ask the other. It sends a request to the owner, and the owner writes the change. It sounds like bureaucracy, and it’s the reason why there’s only one truth.',
      ],
      [
        'How do you get the forty scripts out?',
        'One at a time. The new way runs along in silence for two weeks, and a program compares the results. If they’re the same, the script is switched off, and a week later, it’s deleted.',
      ],
      [
        'When would you not use a log?',
        'If somebody needs an answer right now: “Is this address valid?” Then I just ask. A log is for telling others what’s happened.',
      ],
    ],
    sheet: cheat(
      'From forty scripts to one log',
      'Before technology: One owner for each fact|Start with: One subject that hurts|Each reader: Has its own pace and bookmark|New reader: Starts at the front|Twice?: Bookmark and result in one step|On the wall: How far behind is everyone?',
    ),
    model: sim(
      'manylanes',
      {},
      'All meters report at once. Read *2,800* messages a second, each meter *in order*, and *no* helper may stand around.',
      'speed>=2800 order>=1 idle<=0',
    ),
  },
  {
    title: 'Who prints the paychecks?',
    brief:
      'On the last day of each month, a program at our company sends 31,000 salaries to the bank. It runs on one machine. In June, that machine was broken, and nobody got any money. So we now have three machines. In July, everybody got their salary twice. Now what?',
    aim: 'Do you know why “only one of us does it” is so hard? And do you protect the money or only the program?',
    asks: [
      [
        'How did it happen twice, exactly?',
        'Machine A began, and then it froze for a minute. B thought A was dead and took over. Then A woke up and went on.',
        'The classic one. A never noticed that it had been away. No lock helps against that on its own.',
      ],
      [
        'How does the bank take the salaries?',
        'As a file. Or one at a time, through an interface. There’s a field for a reference number, and we leave it empty.',
        'That field is the most important sentence of this whole talk.',
      ],
      [
        'How long does a run take?',
        'About 40 minutes. It has to be done by 6 pm.',
        'So there’s time to start again. It doesn’t have to be quick. It has to be right.',
      ],
      [
        'What’s worse, too late or twice?',
        'Twice. We’re still asking people to pay it back. Late would be a bad day, but one day.',
        'If in doubt, stop and call somebody.',
      ],
    ],
    dials: [
      dial('Salaries', 1000, 200000, 1000, 31000),
      dial('Salaries per second', 1, 50, 1, 13),
      dial('Seconds until a lock runs out', 5, 120, 5, 30),
      dial('Longest nap of a machine, in seconds', 0, 180, 5, 60),
    ],
    math: ([n, rate, lease, nap]) => [
      ['One run takes', time(n / rate)],
      ['Two machines at work for', time(Math.max(0, nap - lease))],
      ['Salaries sent twice, unprotected', n0(Math.max(0, Math.min(n, (nap - lease) * rate)))],
      ['Nobody’s working after a crash, for', time(lease)],
    ],
    say: ([n, rate, lease, nap]) => {
      const twice = Math.max(0, Math.min(n, (nap - lease) * rate))
      return n / rate > 21600
        ? `That’s ${time(n / rate)}. It’s not going to be finished by six. I’d split the list into parts and let all three machines work, each on its own part.`
        : twice > 0
          ? `If a machine sleeps for ${nap} seconds and the lock runs out after ${lease}, both work for a while, and ${n0(twice)} people get their money twice. So the lock isn’t enough. Something has to stand in front of the money.`
          : `Here, the lock lasts longer than the nap, so all is well. But who guarantees that it’ll never sleep for ${lease + 30} seconds? I wouldn’t bet 31,000 salaries on it.`
    },
    plan: wire(
      'Machine A:0:0|Lock:1:0|Machine B:2:0|Diary:0:1|Door to the bank:1:1|Bank:2:1|A person:3:0',
      '0>1 may I?|2>1 may I?|0>3 what’s been sent|0>4 with my number|4>5 each reference once|4>6 if in doubt',
      [1, 4],
    ),
    steps: [
      [
        'A lock that runs out',
        'Whoever wants to work gets a lock from a small group of three servers that vote. It’s good for 30 seconds and has to be renewed all the time. If A dies, B gets it 30 seconds later. That solves June. It doesn’t solve July.',
        3,
        2,
      ],
      [
        'A diary, line by line',
        'Before each salary, the program writes down, “I’m going to send number 4711.” Afterward, “Sent.” Whoever takes over reads the diary and goes on right there. Only the last line is unclear: was it sent or not? For that one, we ask the bank.',
        4,
        3,
      ],
      [
        'A number that only goes up',
        'Each time the lock changes hands, its number goes up by one. All orders go through one small door, and that remembers the highest number it’s ever seen. If A wakes up and comes with number 7 while B already has number 8, the door says no. A can sleep for as long as it wants.',
        5,
        4,
      ],
      [
        'And the bank helps, too',
        'Every salary gets a reference that’s always the same: “2026-07, person 4711.” The bank only accepts each reference once. So even if everything else goes wrong, nobody’s paid twice. And if the numbers don’t add up in the end, the run stops, and a person looks at it.',
        7,
        6,
      ],
    ],
    looks: [
      shifts(
        'Machine A:0-3 works;3-9? asleep;9-11! goes on|Machine B:6-12 works',
        '',
        '6 lock runs out',
        'July, as a picture',
      ),
      code(
        '4709  will send   sent\n4710  will send   sent\n4711  will send   ?',
        [2],
        'The diary, when B takes over',
      ),
      table('Comes from,Lock number,The door says/A,7,yes/B,8,yes/A,7,no!!'),
      table(
        'Reference,The bank says/2026-07 / 4711,paid/2026-07 / 4711,already paid!!'.replaceAll(
          ' / ',
          ' · ',
        ),
      ),
    ],
    twists: [
      {
        name: 'The bank says nothing',
        ask: 'You send a salary, and the bank doesn’t answer. No yes, no no, nothing for two minutes.',
        weak: 'Then it’s not been paid, so we send it again.',
        strong:
          'I don’t know if it’s been paid, and that’s the point. I send it again with the *same* reference. If the first one arrived, the bank says, “I already have that.” If not, it’s paid now. In both cases, it’s right. Without a reference, I’d have to ask for the list of today’s payments and compare them. And if the bank can’t do either, I stop.',
        at: [4, 5],
        look: shifts(
          'We:0-1 send;4-5 send again|Bank:1-2 paid;5-6 had it already',
          '',
          '',
          'The same reference, so it only counts once',
        ),
      },
      {
        name: 'All three want to help',
        ask: 'We’ve bought another company. Now there are 200,000 salaries, and one machine takes until midnight.',
        weak: 'Then all three machines just work at the same time.',
        strong:
          'With the same rules, yes. I split the people into 30 parts, by number. Each part has its own lock, its own diary, and its own lock number. A machine takes a part, finishes it, and takes the next. If one dies, only its part waits for 30 seconds. The door and the references stay the same. That was the reason to build them first.',
        at: [0, 1, 2, 3],
        look: logs('A:p1 p4 p7|B:p2 p5 p8|C:p3 p6', 'Each part has its own lock and diary'),
      },
      {
        name: 'The lock servers are down',
        ask: 'It’s the last day of the month, 2 pm. The three servers with the lock can’t reach each other. No one gets a lock.',
        weak: 'Then we switch off the lock for today.',
        strong:
          'That’s what everybody would want to do at 2 pm, and it’s how July happened. No lock means that nobody works, on purpose. We have four hours, and a run takes 40 minutes. So I repair it calmly. If it’s 5 pm and it’s still broken, a person starts one machine by hand after having pulled the plug on the other two. With a checklist, and two people looking at it.',
        at: [1, 6],
        look: shifts(
          'Lock:0-3! down|By hand:3-4 at 5 pm|The bank:4-5 waits',
          '',
          '',
          'Hours after 2 pm. There’s time',
        ),
      },
    ],
    more: [
      [
        'Why not just use one very good machine?',
        'That isn’t a bad idea at all. A run takes 40 minutes, and you have a day. One machine, a diary, and someone who can start a second one by hand would’ve been fine, too. The references are needed in either case.',
      ],
      [
        'How do you test July again?',
        'I freeze machine A in the middle of a run, with a test bank. Then I count: every person exactly once. This test runs with every new version.',
      ],
      [
        'What do you check at the end?',
        'The number of salaries and their sum, once from our list and once from the bank’s. Only if both are equal do we say “done”.',
      ],
    ],
    sheet: cheat(
      '31,000 salaries, once',
      'June: Nobody took over, so there’s a lock that runs out|July: The old one woke up, so locks have numbers|The door: Refuses old numbers|The reference: The bank only pays each one once|The diary: Go on where it stopped|If in doubt: Stop, and call somebody',
    ),
    model: sim(
      'sleepyguard',
      {},
      'Play July again: a machine sleeps for *too long*. This time, its order has to be *refused*, and nothing goes wrong.',
      'refused>=1 wrong<=0 nap>=5',
    ),
  },
  {
    title: 'The first steps of nine million children',
    brief:
      'Families store their videos with us. The first steps, the grandfather’s birthday. We have nine million families and 60 petabytes, and it’s growing by a fifth every year. Until now, we’ve paid a cloud, and it’s eating us up. We’d like to build our own storage. But if we lose a single video, we’re finished.',
    aim: 'Can you explain how not to lose something, with numbers? And do you know what it costs?',
    asks: [
      [
        'How large are the files, and how many are there?',
        'About 200 MB on average. So 300 million videos.',
        'Few and large. The list of files is small enough for the memory of one machine, and the videos themselves are the problem.',
      ],
      [
        'How often is a video watched?',
        'In the first month, a lot. After a year, practically never. But if somebody does want it, it’s the most important one in the world.',
        'New ones have to be quick. The old ones may take a few seconds, and they’re 90 percent of it.',
      ],
      [
        'What are you allowed to lose?',
        'Nothing. OK, you’ll say that’s not possible. One video in a hundred years.',
        'Good, that’s a number. With 300 million videos, that’s a bit more than ten nines for each of them per year.',
      ],
      [
        'What does the cloud cost now, and what would you like to spend?',
        'About $900,000 a month. Half of that would be great.',
        'Three copies of everything would be 180 PB. I’ll have to be more clever for the old videos.',
      ],
    ],
    dials: [
      dial('Videos, in PB', 1, 300, 1, 60),
      dial('Pieces of the original', 2, 20, 1, 10),
      dial('Extra pieces', 1, 8, 1, 4),
      dial('Price per TB of disk and month, in dollars', 1, 10, 0.5, 3),
    ],
    math: ([pb, k, m, price]) => {
      const room = pb * (1 + m / k),
        disks = Math.ceil((room * 1000) / 20)
      return [
        ['On disk', round(room) + ' PB'],
        ['With three copies, it’d be', round(pb * 3) + ' PB'],
        ['Disks of 20 TB', n0(disks)],
        ['Broken disks per week, at 1.5% a year', round((disks * 0.015) / 52)],
        ['Per month', '$' + n0(room * 1000 * price)],
      ]
    },
    say: ([pb, k, m, price]) => {
      const room = pb * (1 + m / k)
      return m < 3
        ? `Only ${m} ${m > 1 ? 'pieces' : 'piece'} may be missing. While a broken disk is being repaired, a second one can go, and that’s where it gets dangerous. I wouldn’t go below 3.`
        : k + m > 18
          ? `Each video is on ${k + m} disks. That saves space, but every repair now has to read from ${k} of them. And I need as many places that can’t fail together.`
          : `${m} of ${k + m} pieces may be gone, for only ${round(1 + m / k)} times the space. That’s $${n0(room * 1000 * price)} a month for the disks. Power and people come on top, and I’d say so right away.`
    },
    plan: wire(
      'App:0:0|Door:1:0|List of files:1:1|New, three copies:2:0|Mover:2:1|Old, 14 pieces:3:1|Checker:3:0',
      '0>1 upload|1>2 what’s where|1>3 in chunks|3>4 after 30 days|4>5 10 + 4 pieces|6>5 reads everything, monthly',
      [3, 5],
    ),
    steps: [
      [
        'Chunks and a list',
        'A video is cut into chunks of 64 MB. The list says which chunks belong to it and where they are. The app gets the addresses and then talks to the storage servers directly, so the videos never pass through the list. With 300 million videos, that list is a few hundred gigabytes, on five machines that vote.',
        3,
        2,
      ],
      [
        'New videos: three copies',
        'For the first 30 days, there are three copies in three different racks. That’s expensive, but it’s simple, and three disks can serve the grandparents at the same time. It only affects a small part of all videos.',
        4,
        3,
      ],
      [
        'Old videos: 10 pieces and 4 extra',
        'After that, a mover cuts each chunk into 10 pieces and calculates 4 more. Any 10 of the 14 are enough to get it back. That’s 1.4 times the space in place of 3 times, and it survives four broken disks and not only two. In return, a read has to collect ten pieces. For an old video, that’s fine.',
        6,
        5,
      ],
      [
        'Read what nobody watches',
        'The most dangerous loss is the one that nobody notices. So a checker reads every piece once a month and compares its checksum. If something’s wrong, it’s built again from the others. A broken disk is repaired by hundreds of others at the same time, within an hour or two and not within days.',
        7,
        6,
      ],
    ],
    looks: [
      table('Video,Chunk,Where/88,1,racks 2 4 7/88,2,racks 1 4 9/88,3,racks 3 5 8'),
      racks(
        'Rack 1=S1:v1,S2:-|Rack 2=S3:v1,S4:-|Rack 3=S5:-,S6:v1',
        'New ones: a copy in each of three racks',
      ),
      columns('Three copies:180|10 + 4 pieces:84', '', 'PB of disks for 60 PB of videos'),
      shifts(
        'One disk:0-28 repairs alone|500 disks:0-1* together',
        '',
        '',
        'Hours until 20 TB are safe again',
      ),
    ],
    twists: [
      {
        name: 'The whole hall floods',
        ask: 'It’s not a disk and not a rack. The cellar is under water, with everything that was in it.',
        weak: 'That’s what insurance is for.',
        strong:
          'No insurance brings back first steps. The 14 pieces are spread over halls, not only over racks. With three halls of 5, 5, and 4 pieces, one hall is still too much, because then 5 are gone, and only 4 may be. So either I take 6 extra pieces, or I need a fourth hall. With 9 + 6 on three halls, one may flood, for 1.7 times the space. I’d take that and pay $48,000 more a month.',
        at: [5],
        look: racks('Hall 1=S1:5!|Hall 2=S2:5|Hall 3=S3:5', '9 + 6 pieces: any two halls are enough'),
      },
      {
        name: 'Deleted by our own program',
        ask: 'A new version of your mover has a bug and deletes 40,000 videos. All 14 pieces of each of them.',
        weak: 'We’d take them from the backup.',
        strong:
          'Extra pieces don’t help against our own mistakes, because they’re deleted as well. So deleting is slow, on purpose: first, a video is only marked. It’s really gone after 30 days, and another program does that, one with a limit. If it’s supposed to delete more than a thousand a day, it stops and asks. With that, we’d have had the 40,000 back in an hour.',
        at: [2, 4],
        look: shifts(
          'Video:0-3 there;3-33? marked;33-40 gone',
          '',
          '3 deleted',
          'Days. For 30 of them, there’s a way back',
        ),
      },
      {
        name: 'And the moving truck?',
        ask: 'How do 60 petabytes get from the cloud to us? They charge for every gigabyte that leaves.',
        weak: 'We just copy it over the internet.',
        strong:
          'At 100 Gbit/s, 60 PB take about 56 days, day and night. At 5 cents a gigabyte, that’d be 3 million dollars, so first I’d negotiate. Some clouds waive it if you leave entirely. And I wouldn’t move everything: new videos come to us from day one. The old ones move over a year. As long as a video isn’t confirmed on our side with its checksum, it stays in the cloud.',
        at: [3, 5],
        look: columns('New from today:12|Moved in year 1:60', '', 'PB on our side after a year'),
      },
    ],
    more: [
      [
        'Is it really cheaper to do it yourself?',
        'For the disks, clearly. But add halls, power, a team that’s on call at night, and a year of building. For 60 PB, it can pay off. For 2 PB, I’d tell you to stay where you are.',
      ],
      [
        'Why 14 pieces and not 3 copies?',
        'Three copies survive two broken disks and need 3 times the space. 10 + 4 survives four and needs 1.4 times. The price is that a repair has to read ten times as much.',
      ],
      [
        'How do you prove that you don’t lose anything?',
        'I don’t only calculate it. Each month, I pick 10,000 old videos by chance, get them back, and compare them. And once a quarter, we switch off a rack.',
      ],
    ],
    sheet: cheat(
      '60 petabytes of memories',
      'The list: Small, and on five machines that vote|New: Three copies, quick|Old: 10 + 4 pieces, 1.4 times the space|Repair: Hundreds of disks at once|Check: Read everything once a month|Our own mistakes: Delete slowly, with a limit',
    ),
    model: sim(
      'sixofnine',
      {},
      'Store a video in at most *1.5 times* its size, break *three* disks, and get it back completely.',
      'space<=1.5 broken>=3 ok>=1',
    ),
  },
  {
    title: 'The playlist on Monday morning',
    brief:
      'Every Monday at six, each of our 80 million listeners gets a playlist that’s made just for them. For that, a program goes through everything that’s been played all week. It’s been taking a bit longer each week. Last Monday, it was finished at 11:20. The people on their way to work got last week’s songs. What do we do?',
    aim: 'Do you look for what makes a big job slow before you buy more machines?',
    asks: [
      [
        'How much does the program read?',
        'About 40 billion plays a week, at 100 bytes each. And it has 200 machines.',
        'Four terabytes. That’s 20 GB for each machine. Reading that takes two minutes, not hours. So something else is slow.',
      ],
      [
        'What does it look like shortly before the end?',
        '“Everything’s done except for three tasks.” It says that for two hours.',
        'Then 197 machines are standing around and waiting for three. More machines won’t change that.',
      ],
      [
        'Which three are they? Always the same ones?',
        'We looked: one is the playlist of our radio stations, and one is a song that everybody’s playing right now.',
        'Heavy keys. All the plays of one song land on one machine, and this song has 900 million.',
      ],
      [
        'What happens if a playlist isn’t ready?',
        'Then people see the old one. That’s not nice, but it’s not an error either.',
        'Good. So we can publish in parts, and those who get up first get theirs first.',
      ],
    ],
    dials: [
      dial('Plays per week, in billions', 5, 200, 5, 40),
      dial('Machines', 20, 1000, 20, 200),
      dial('Plays of the biggest song, in millions', 1, 2000, 1, 900),
      dial('Plays that one machine can sort per second, in thousands', 50, 1000, 50, 200),
    ],
    math: ([plays, machines, big, rate]) => {
      const fair = (plays * 1e9) / machines / (rate * 1000),
        heavy = (big * 1e6) / (rate * 1000)
      return [
        ['To read', size((plays * 1e9 * 100) / 1e9)],
        ['If the work were spread evenly', time(fair)],
        ['The machine with the biggest song', time(fair + heavy)],
        ['Of that, all the others wait', per((100 * heavy) / (fair + heavy))],
      ]
    },
    say: ([plays, machines, big, rate]) => {
      const fair = (plays * 1e9) / machines / (rate * 1000),
        heavy = (big * 1e6) / (rate * 1000)
      return heavy > fair
        ? `Spread evenly, it’d take ${time(fair)}. The one song adds ${time(heavy)}, no matter how many machines you buy. So I’d split the song and leave the machines alone.`
        : fair > 14400
          ? `The work is spread quite well. It’s simply a lot: ${time(fair)}. Here, more machines really help, or adding things up earlier.`
          : `The biggest song hardly matters now. If it’s still slow, I’d look for one slow machine or for work that’s done twice.`
    },
    plan: wire(
      'Plays:0:0|Add up at home:1:0|Sort by song:2:0|Heavy songs, split:2:1|Songs that fit:3:0|Watcher:0:1|80 M playlists:3:1|By time zone:1:1',
      '0>1 where the data is|1>2 only sums|1>3 only the heavy ones|2>4 who also likes|3>4 put together|5>1 starts slow tasks twice|4>6 for each person|7>1 who’s first',
      [3],
    ),
    steps: [
      [
        'Add up before you send',
        'Most of the time goes into sending plays from machine to machine. So each machine adds up its own part first: “Song 12: 4,100 times.” Then only this one line travels and not 4,100. For counting, that takes away more than 90 percent of the traffic.',
        3,
        2,
      ],
      [
        'Split the heavy ones',
        'A small job looks at one percent of the plays and finds the 50 heaviest songs. Those get split into 40 parts each, onto 40 machines, and the results are put together in one more step. So no machine has more than twice its fair share.',
        5,
        5,
      ],
      [
        'Don’t wait for the slowest one',
        'With 200 machines, one’s always slow: a worn disk, a noisy neighbor. If a task is almost the last one and takes much longer than the others, it’s started a second time somewhere else. Whoever finishes first counts. That costs about 2 percent more work.',
        6,
        6,
      ],
      [
        'Publish as the sun rises',
        'It’s six o’clock 24 times. I’d begin with New Zealand and finish with Hawaii. Then I have a deadline of a few million people each hour and not one of 80 million. And if something goes wrong, I see it on the first ones and not on all of them.',
        8,
        8,
      ],
    ],
    looks: [
      table('On its way,Lines/every play,40 billion/added up first,1.2 billion'),
      columns('Before:75|After:4', '', 'Minutes that the biggest song takes on one machine'),
      shifts(
        'Task 198:0-4 done|Task 199:0-14? slow|Task 199 again:6-10* done',
        '',
        '',
        'The second try is finished first',
      ),
      bands(
        'Auckland:0-2 *|Rome:9-12|New York:15-17|Honolulu:22-24',
        24,
        '0 0 h|12 12 h|24 24 h',
        'When each region’s Monday begins',
      ),
    ],
    twists: [
      {
        name: 'The machines are gone',
        ask: 'To save money, you’re running on machines that the cloud can take back at any time. At 3 am, half of them disappear.',
        weak: 'Then we have to start over.',
        strong:
          'Only the tasks that were running on them. Each task writes its result to shared storage when it’s finished, and it only takes two or three minutes. So we lose a few minutes of work on 100 machines, and the rest takes twice as long. That’s why I’d begin early enough. For the last hour before a deadline, I’d switch to ordinary machines. They’re expensive, but it’s only an hour.',
        at: [1, 2],
        look: columns('Lost work:3|Longer by:45', ' min'),
      },
      {
        name: 'Your own numbers are wrong',
        ask: 'A band sings about it: a robot has played their song 40 million times, to get into the playlists.',
        weak: 'We could block that robot.',
        strong:
          'That one, yes, and next week there are ten others. I’d change what counts: not every play, but how many *different* people have listened to more than 30 seconds. A robot with a thousand accounts then counts as a thousand and not as 40 million. And I’d keep the raw plays, so that we can calculate last week again with the new rule.',
        at: [0, 1],
        look: table('Count,The robot’s song/plays,40 million!!/different people,1000'),
      },
      {
        name: 'Why wait until Monday?',
        ask: 'The boss asks, “Why does it even have to be one huge job? Can’t it be up to date all the time?”',
        weak: 'Yes, we could do everything as a stream.',
        strong:
          'For the sums, I’d do that: each evening, the day is added to the week, and then there are only seven small lines to add on Sunday night. That takes the biggest part out of the night. But the list itself stays a Monday thing. It’s a ritual, and people wait for it. I wouldn’t give that up just because we can calculate faster.',
        at: [1, 6],
        look: logs(
          'Days:Mo Tu We Th Fr Sa Su+:6 already added up',
          'Only Sunday is left on Sunday night',
        ),
      },
    ],
    more: [
      [
        'What would you measure first?',
        'How long each task took, sorted. If the longest one takes ten times as long as the middle one, it’s about spreading. If all of them are slow, it’s about the amount.',
      ],
      [
        'What if a song becomes heavy overnight?',
        'That’s why the 50 heaviest are looked for again before each run, in a sample. It takes a minute, and nobody has to keep a list by hand.',
      ],
      [
        'How do you know that the new playlists are good?',
        'Before anything’s published, a check compares them with last week’s: are there 80 million, are they 30 songs long, is there nobody with 30 times the same song? If something’s off, the old one stays.',
      ],
    ],
    sheet: cheat(
      'The slow Monday',
      'Look at: The last three tasks, not the 197 others|Before sending: Add up at home|Heavy songs: Find them in a sample, and split them|Slow machine: Start the task a second time|Deadline: 24 small ones in place of one|Every evening: Add up the day',
    ),
    model: sim(
      'heavykey',
      {},
      'One song is far too heavy. Split the work so that *no machine* has more than *1.5 times* its share, with at most *20* extra sums.',
      'worst<=1.5 steps<=20 steps>=1',
    ),
  },
  {
    title: 'Four hundred dollars in Lagos',
    brief:
      'We’re a bank with 12 million cards. If a card’s been stolen, the thief uses it about eight times within an hour, and we notice it the next morning. We want to know it at the second payment. We’ve got 200 milliseconds before the shop loses patience. How do we do that?',
    aim: 'Can you answer a question while the data’s still arriving? And do you know what to do about late and missing data?',
    asks: [
      [
        'How many payments are there?',
        '3,000 a second on Black Friday. Usually, it’s 800.',
        'That’s not much. The hard part is the 200 milliseconds and that nothing may be counted wrong.',
      ],
      [
        'How would a person recognize a stolen card?',
        'Two cities that are too far apart. Many small amounts in a row. Or something somebody’s never bought before, at 4 am.',
        'So I need a small memory for each card: the last place, the last hour, and what’s normal.',
      ],
      [
        'What happens if we’re wrong?',
        'Somebody’s standing at the checkout, and their card’s refused. They call us, and they’re angry. For each real thief, we can afford about five of those.',
        'So it isn’t only yes and no. In between, we can ask on the phone, “Was that you?”',
      ],
      [
        'And if our system’s down?',
        'Then the payment has to go through. We can’t switch off all the cards.',
        'That’s clear. After 150 milliseconds without an answer, it’s a yes, up to a certain amount.',
      ],
    ],
    dials: [
      dial('Payments per second', 100, 20000, 100, 3000),
      dial('Cards, in millions', 1, 100, 1, 12),
      dial('Memory for each card, in KB', 1, 20, 1, 2),
      dial('False alarms for 1,000 payments', 0.1, 10, 0.1, 1),
    ],
    math: ([pays, cards, kb, wrong]) => [
      ['Memory for all cards', size(cards * kb)],
      ['Machines with 64 GB, with a copy', n0(Math.max(2, Math.ceil((cards * kb * 2) / 48)))],
      ['Payments per card and day', round((pays * 0.27 * 86400) / (cards * 1e6))],
      ['Annoyed customers per hour', n0((pays * 0.27 * 3600 * wrong) / 1000)],
    ],
    say: ([pays, cards, kb, wrong]) => {
      const angry = (pays * 0.27 * 3600 * wrong) / 1000
      return angry > 5000
        ? `${n0(angry)} people an hour whose card’s refused for no reason. That’d cost us more than all the thieves together. I’d refuse less and ask more on the phone.`
        : cards * kb > 200
          ? `${size(cards * kb)} of memory. It works, but I’d ask whether each card needs that much. The last place, eight sums, and a few averages fit into 1 KB.`
          : `All the cards fit into ${size(cards * kb)}. So the memory can sit right next to the program, and nobody has to ask a database in the middle of a payment. That’s how I get below 200 milliseconds.`
    },
    plan: wire(
      'Shop:0:0|Door:1:0|Memory per card:2:0|Log:2:1|Rules:3:0|Phone:1:1|New rules:3:1',
      '0>1 may I?|1>2 this card|1>3 every payment|4>2 score|1>5 was that you?|3>6 what’s true by now?|6>4 once a week',
      [1, 3],
    ),
    steps: [
      [
        'Yes, unless something’s wrong',
        'The shop asks the door. The door has 150 milliseconds to find a reason for a no. If it doesn’t get one in time, it’s a yes for amounts up to $100. Above that, it asks for the PIN. That’s how we stay alive, even if everything behind it is broken.',
        2,
        1,
      ],
      [
        'A small memory for each card',
        'The payments are divided by card number, so everything about one card happens on the same machine, in order. It remembers the last place and sums for the last hour and the last day. A new payment is compared with that, in about five milliseconds. Every payment also goes into a log, and from there, the memory can be built again.',
        4,
        3,
      ],
      [
        'A score, and three answers',
        'The rules turn it into a number from 0 to 100. Under 60 is a yes. Over 90 is a no. In between, the phone asks, “Was that you, $400 in Lagos?” Most people answer within ten seconds, and it’s better than being turned away.',
        6,
        5,
      ],
      [
        'Learn from what was true',
        'After a few weeks, we know which payments were really stolen. A job goes through the log and tries out new rules on the old payments. If they find more thieves with fewer false alarms, they go live. First they only watch silently, and then they decide.',
        7,
        7,
      ],
    ],
    looks: [
      shifts(
        'Rules:0-5 5 ms|Limit:0-150 then it’s a yes|The shop:0-200! gives up',
        '',
        '',
        'Milliseconds',
      ),
      code(
        'card      …4711\nlast      Oslo, 14:02\nthis hour 1 payment, $12\nusual     $5 to $90',
        [1],
        'What the machine remembers',
      ),
      table('Score,Answer/0 to 60,yes/60 to 90,was that you?!!/90 to 100,no'),
      columns('Rules today:61|New rules:74', '%', 'Thieves found, on the same old payments'),
    ],
    twists: [
      {
        name: 'The plane with Wi-Fi',
        ask: 'On planes, people pay for coffee without a connection. Those payments arrive six hours later, all at once. Your rules think that everybody’s in two cities at the same time.',
        weak: 'We could ignore payments from planes.',
        strong:
          'I’d look at the wrong clock there. What counts is when the payment *happened* and not when it arrived. Each one carries that time. So the coffee gets sorted into the memory at 09:10, and nobody’s in two places. If something arrives too late for an answer, it still changes the sums. And for payments that are older than an hour, there’s no alarm on the phone anymore. That’d only scare people.',
        at: [2, 3],
        look: table('Payment,Happened,Arrived/Coffee,09:10,15:20!!/Taxi,15:18,15:18'),
      },
      {
        name: 'A machine dies on Black Friday',
        ask: 'The machine with the memory of a million cards is gone. What happens to these people?',
        weak: 'There’s a second machine, so nothing.',
        strong:
          'Let’s look at it closely. The door gets no answer for these cards, so for a few seconds, it’s a yes for small amounts. The second machine has a photo of the memory from a minute ago. It reads the last minute from the log, 50,000 payments, and is up to date after about five seconds. During that time, a thief could get through. I’d accept that. What I wouldn’t accept is a million people without lunch.',
        at: [1, 2, 3],
        look: shifts(
          'Machine 1:0-3 works;3-4! gone|Machine 2:4-5? reads the log;5-10 works',
          '',
          '',
          'About five seconds of “yes, up to $100”',
        ),
      },
      {
        name: 'The thief learns',
        ask: 'After two weeks, the thieves have understood it: only amounts of $19, and never two countries.',
        weak: 'Then we’ll add a rule for $19.',
        strong:
          'For this week, yes. A new rule has to go live within an hour, and without a new version of the program. But they’ll go to $18. So I’d look at what’s hard to change: thirty cards that were all used at the same gas station last month. That can’t be seen on one card. The job on the log can find it, and then we watch all thirty before anything happens.',
        at: [4, 6],
        look: table(
          'Card,A month ago,Today/…4711,gas station 12,$19 online/…0893,gas station 12,$19 online/…5520,gas station 12,quiet so far!!',
        ),
      },
    ],
    more: [
      [
        'Why don’t you just ask the database?',
        'At 3,000 a second, with ten questions each, it would work on a normal day. But it’s the one thing that’s missing when you need it most. The memory next to the program doesn’t depend on anybody.',
      ],
      [
        'How do you count the last hour?',
        'In twelve little buckets of five minutes. Each payment goes into one of them, and the oldest one’s thrown away. It isn’t exact to the second, and that doesn’t matter here.',
      ],
      [
        'How would you explain a no to a customer?',
        'With the reason that weighed the most: “Two payments in 20 minutes, 3,000 miles apart.” Every decision is written down with its rules. The law in many countries wants that, too.',
      ],
    ],
    sheet: cheat(
      'Stolen cards',
      'No answer in 150 ms: Yes, up to $100|Next to the program: 2 KB of memory per card|Divided by: Card number, so it’s in order|Time: When it happened, not when it arrived|In between: Ask on the phone|New rules: Try them on old payments first',
    ),
    model: sim(
      'closedoor',
      {},
      'Payments arrive late, too. Publish a first number within *15 seconds* that already has *85 percent* of them, and lose *none* in the end.',
      'wait<=15 first>=85 lost<=0',
    ),
  },
  {
    title: 'There can only be one “luna”',
    brief:
      'We have an app for people who paint. So far, it’s only in Europe, with 6 million people. Next year, we want to go to Brazil, India, and Japan. Everybody has a name, like “luna”, and it may only exist once in the world. In Tokyo, the app should feel as quick as in Berlin. And our lawyers say that the data of Europeans has to stay in Europe.',
    aim: 'Do you find out which data really has to be the same everywhere, and leave the rest at home?',
    asks: [
      [
        'What does the app do most of the time?',
        'Showing pictures and drawing. People look at 200 pictures a day, upload one, and write ten comments.',
        'Almost only reading. Pictures can be near everybody. That’s not the hard part.',
      ],
      [
        'How often does somebody choose a name?',
        'Once, when they join. That’s maybe 100,000 a day, and a few change it later.',
        'One a second! The strictest thing is also the rarest. That can be slow.',
      ],
      [
        'What exactly has to stay in Europe?',
        'Email, birthday, address, messages. The name and the pictures are public anyway.',
        'So a person has a public half that can be everywhere, and a private half with a home.',
      ],
      [
        'What if a region is down?',
        'Then the others mustn’t notice. And whoever’s at home there should at least be able to look at pictures.',
        'Then nobody may have to ask another continent for an ordinary click.',
      ],
    ],
    dials: [
      dial('Regions', 2, 8, 1, 4),
      dial('New people per day, in thousands', 1, 2000, 1, 100),
      dial('Farthest round trip, in ms', 50, 350, 10, 250),
      dial('Reads for each write', 1, 500, 1, 200),
    ],
    math: ([n, joins, ms, reads]) => {
      const middle = Math.round(ms * (n > 2 ? 0.6 : 1))
      return [
        ['Names chosen per second', round((joins * 1000) / 86400)],
        ['Asking a majority of the regions', time(middle / 1000)],
        ['If every click did that, per 100 clicks', time((100 * middle) / 1000)],
        ['If only writes do', time(((100 / (reads + 1)) * middle) / 1000)],
      ]
    },
    say: ([n, joins, ms, reads]) =>
      n < 3
        ? 'With two regions, there’s no majority if one is down. For the names, I’d put a small third one somewhere, one that only votes.'
        : reads < 10
          ? 'With so many writes, it matters where each one happens. So people get a home region, and their own things are written there, next door. Only names go around the world.'
          : `One name takes about ${n0(ms * 0.6)} ms because it has to ask around the world, and with ${round((joins * 1000) / 86400)} a second, that’s fine. Everything else is read next door. So I’ll separate the one strict thing from all the others.`,
    plan: wire(
      'App in Tokyo:0:0|Door in Tokyo:1:0|Names, worldwide:2:0|Private, at home:1:1|Pictures, near you:0:1|Europe:3:0|Public cards:2:1',
      '0>1 everything|1>2 is luna free?|1>3 messages, email|0>4 pictures|2>5 a majority votes|6>1 name and photo|5>6 a second later',
      [1, 4],
    ),
    steps: [
      [
        'One small table for the whole world',
        'It only has two columns: the name and the region where this person lives. It’s kept in all four regions, and a new name needs a majority. That takes about 150 milliseconds, once in a lifetime. “luna” can’t be given out twice, not even if two people press the button at the same moment.',
        3,
        2,
      ],
      [
        'Everybody has a home',
        'Email, messages, and birthday live in the home region, on three machines in different buildings. Somebody from Berlin stays at home in Europe, even on vacation in Tokyo. Then messages take 250 milliseconds. We’ll say honestly that this is the price for the law.',
        4,
        3,
      ],
      [
        'Pictures are close to everybody',
        'Pictures never change. A new version simply gets a new address. So they can lie on servers near the visitors for a year. That’s 95 percent of what people see, and it feels just as quick in Tokyo as in Berlin.',
        6,
        5,
      ],
      [
        'The public half travels',
        'Under each picture, there’s a name and a small photo. This public card is copied to all regions, about a second late. If “luna” gets a new photo, Tokyo shows the old one for another moment. Nobody’s hurt by that.',
        7,
        7,
      ],
    ],
    looks: [
      table('Name,Lives in/luna,Europe/kenji,Japan/ravi,India'),
      bands(
        'Europe:0-26 email messages|Japan:0-26 email messages|India:0-26 email messages',
        26,
        '0 A|26 Z',
        'The private half never leaves its region',
      ),
      columns('Near you:20|From Europe:250', '', 'Milliseconds for a picture in Tokyo'),
      table(
        'What,Where,How old?/Name,everywhere,never old/Photo,everywhere,1 second/Email,only at home,never old',
      ),
    ],
    twists: [
      {
        name: 'Luna moves',
        ask: 'Luna moves from Berlin to São Paulo, for good, and says that the app has been terribly slow since then.',
        weak: 'Then we copy the data over there.',
        strong:
          'Yes, but in the right order. The home region goes read-only for this one person, for a second or two. The rest is copied, and then the table with the names is changed: “luna lives in Brazil.” From then on, all doors send Luna’s things there. The old copy’s deleted after a week. Before that, I’d ask Luna and the lawyers, since the data is leaving Europe. It’s a button in the settings and not something that happens by itself.',
        at: [2, 3],
        look: shifts(
          'Europe:0-4 home;4-5? only reading;5-12? deleted later|Brazil:3-5? copying;5-12* home',
          '',
          '',
          'One person moves',
        ),
      },
      {
        name: 'The cable to Japan',
        ask: 'Japan loses its connection to the other regions for two hours. What still works there?',
        weak: 'With several cables, that can’t happen.',
        strong:
          'Looking at pictures, drawing, and messages between people in Japan all go on. Public cards from elsewhere get a bit old. What doesn’t work: choosing a new name, because Japan can’t reach a majority. I’d let people paint anyway, and give them a name for now like “kenji-4711”. Once the line’s back, they can pick a proper one. The other three regions still have a majority and don’t notice anything.',
        at: [1, 2],
        look: table(
          'In Japan,Still works?/Pictures and drawing,yes/Messages in Japan,yes/A new name,no!!/Messages to Europe,later',
        ),
      },
      {
        name: 'Names for sale',
        ask: 'On the first day in Brazil, somebody registers 90,000 beautiful names in one hour, to sell them.',
        weak: 'We could ask for a phone number.',
        strong:
          'That helps, and it costs us honest people. I’d start with something softer: a name only becomes yours when you’ve uploaded your first picture. Until then, it’s reserved for a day. That’s a time next to the name in the table, and it runs out by itself. And one device gets at most three tries an hour. Then 90,000 names are 90,000 pictures, and that’s hard work.',
        at: [2],
        look: table('Name,State/luna,taken/sol,reserved until tomorrow!!/mar,free'),
      },
    ],
    more: [
      [
        'Why not one database for everything, worldwide?',
        'There are some, and they’re good. But then every comment has to ask around the world, and the emails of Europeans would lie in Tokyo. I’d only use one like that for the names.',
      ],
      [
        'How does a door know where somebody lives?',
        'From the table with the names, which is in each region anyway. It’s read there, next door. Only a change has to go around the world.',
      ],
      [
        'What if somebody in Tokyo writes to somebody in Berlin?',
        'The message is stored in the home of the receiver. The sender sees it at once with a small clock, and a check mark appears when it’s arrived.',
      ],
    ],
    sheet: cheat(
      'One “luna” in the world',
      'Strict and rare: Names. Ask a majority, 150 ms|Private: Has one home, and stays there|Pictures: Never change, so they’re everywhere|Public half: Copied, a second late|Cut off: Go on without new names|Moving: Copy, switch, delete later',
    ),
    model: sim(
      'fivetables',
      {},
      'Every kind of data has its own needs. Find a home for all *five* tables.',
      'fits>=5',
    ),
  },
  {
    title: 'Eighty million fans and one goal',
    brief:
      'In our app, people follow others and see their posts, newest first. On Sunday evening, a soccer star with 80 million fans posted a photo from the final. For the next 25 minutes, nobody saw anything new, not even photos of their own cat. What happened, and how do we build it so that it can’t happen again?',
    aim: 'Do you know the two ways to build a feed, and when to use which one?',
    asks: [
      [
        'How does a photo get into the feeds today?',
        'When somebody posts, we write it into the lists of all their fans.',
        '80 million lists for one photo. Behind it, everybody else was waiting in the same line.',
      ],
      [
        'How many fans does somebody usually have?',
        'Half of all people have fewer than 100. About 2,000 have more than a million.',
        'So it’s about 2,000 people out of 300 million. I can treat them differently.',
      ],
      [
        'How often do people read, and how often do they post?',
        'They open the app 15 times a day, and post twice a week.',
        'About 50 reads for each post. So reading has to be cheap, and preparing lists is a good idea for almost everyone.',
      ],
      [
        'How late may a post be?',
        'A few seconds. Your own post has to be there right away, or people post it again.',
        'Good to know. I’ll put your own posts in myself, without waiting for any list.',
      ],
    ],
    dials: [
      dial('People, in millions', 1, 2000, 1, 300),
      dial('Posts per person and week', 0.5, 20, 0.5, 2),
      dial('Fans of an ordinary person', 10, 1000, 10, 100),
      dial('Fans of the biggest star, in millions', 1, 300, 1, 80),
    ],
    math: ([people, posts, fans, star]) => {
      const perS = (people * 1e6 * posts) / 604800
      return [
        ['Posts per second', n0(perS)],
        ['Entries per second into lists', n0(perS * fans)],
        ['One post of the star, in entries', n0(star * 1e6)],
        ['At 1 million entries a second, that takes', time(star)],
      ]
    },
    say: ([people, posts, fans, star]) => {
      const perS = ((people * 1e6 * posts) / 604800) * fans
      return perS > 3e6
        ? `Even without any stars, that’s ${n0(perS / 1e6)} million entries a second. I’d only prepare lists for people who’ve been there in the last few days. That’s usually less than half.`
        : star < 5
          ? `With ${star} million fans, one post takes ${time(star)}. You can live with that, if it has its own line and nobody has to stand behind it.`
          : `The normal posts are ${n0(perS)} entries a second. One post of the star is ${n0(star)} million on top of that. So everybody gets prepared lists, except for the fans of the big ones. Their posts are added when somebody opens the app.`
    },
    plan: wire(
      'Someone posts:0:0|Posts:1:0|Helpers:2:0|Lists of the fans:3:0|Posts of the stars:1:1|Put together:2:1|You:3:1|Slow line:0:1',
      '0>1 stored once|1>2 fewer than 100,000 fans|2>3 into each list|1>4 all others|4>5 the newest ones|3>5 your list|5>6 one page|1>7 10,000 fans and more',
      [3, 4],
    ),
    steps: [
      [
        'Write it once, tell many',
        'A post is stored exactly once. The lists of the fans only contain its number, that’s 8 bytes and not a photo. Helpers put it into the lists in the background. For somebody with 100 fans, that takes a few milliseconds. When you open the app, the list is ready.',
        4,
        3,
      ],
      [
        'The stars are different',
        'Whoever has more than 100,000 fans isn’t put into any lists. Their posts stay in one place, and it’s kept in memory on many machines. That turns 80 million writes into a single one.',
        5,
        4,
      ],
      [
        'Put it together when you look',
        'When you open the app, it takes your prepared list, adds the newest posts of the, say, five stars you follow, and sorts them by time. That’s six small reads at the same time, about 20 milliseconds. Your own posts of the last minute go in as well, so you always see them right away.',
        7,
        7,
      ],
      [
        'Separate lines',
        'And because I don’t know what’ll happen next: there’s a second line, only for posts that go to more than 10,000 fans. Even if somebody with 99,000 fans posts ten times in a row, photos of cats go through on the other line.',
        8,
        8,
      ],
    ],
    looks: [
      logs('Your list:a9 b8 c7 d6+:0 newest', 'Only the numbers, not the photos'),
      columns('Into all lists:80000000|Kept once:1', '', 'Writes for one post of the star'),
      code(
        'your list      9:14  9:02  8:40\nstar 1         9:15\nyour own post  9:16\n\nyou see        9:16  9:15  9:14 …',
        [4],
        'Six small reads, sorted once',
      ),
      shifts(
        'Small posts:0-1 a;1-2 b;2-3 c;3-4 d|Large posts:0-10 99,000 fans',
        '',
        '',
        'Nobody waits behind the big one',
      ),
    ],
    twists: [
      {
        name: 'It’s deleted, or is it?',
        ask: 'The star deletes the photo after three minutes. The lawyer calls: it has to be gone everywhere, now.',
        weak: 'Then we have to delete it from all the lists.',
        strong:
          'No, and that’s the good thing about storing only numbers. The post is marked as deleted in one place. When a page is put together, each number is looked up, and deleted ones are left out. The lists get cleaned up at some point, or never. What’s really hard are the copies of the photo on the servers near the visitors. For those, there’s a call that throws it out everywhere, and it takes a few seconds.',
        at: [1, 5],
        look: code(
          'list        88  87  86\npost 87     deleted\n\nyou see     88  86',
          [1],
          'The number’s still there, and the post isn’t',
        ),
      },
      {
        name: 'Suddenly famous',
        ask: 'On Monday, somebody with 90 fans saves a dog from a river. On Tuesday, it’s 4 million fans.',
        weak: 'Then the program has to look at the number of fans before every post.',
        strong:
          'It does, and that alone would work: the next post isn’t written into any lists anymore. But for a while, some fans would have the older posts in their list and get them from the stars’ place, too. That’s the same number twice, and when the page is put together, I throw out what’s there twice. So it doesn’t matter exactly when somebody crosses the line. I also make the line a bit wide: over 100,000 is a star, and only under 50,000 is a normal person again.',
        at: [2, 4, 5],
        look: table('Fans,Way/90,into the lists/4 million,kept once!!/back to 80 000,still kept once'),
      },
      {
        name: 'Nobody’s been here for a year',
        ask: 'We looked: 180 million people haven’t opened the app for a month. You write their lists anyway.',
        weak: 'Storage is cheap.',
        strong:
          'Storage is, but the entries aren’t. More than half of all writes go to somebody who’ll never look. So I’d stop preparing lists for anyone who hasn’t been here for 14 days. If one of them does come back, I put the page together from the people they follow, once, and it takes half a second. From then on, there’s a list again. That halves the work of the helpers.',
        at: [2, 3],
        look: columns('For people who are here:40|For people who aren’t:60', '%', 'Entries into lists'),
      },
    ],
    more: [
      [
        'Why is it 100,000 and not a million?',
        'It’s a guess, and I’d put it into a setting. Lower means more reads when a page opens, and higher means longer waves of writes. After a week with real numbers, I’d know better.',
      ],
      [
        'What if it shouldn’t be sorted by time?',
        'Then the last step gets bigger: 500 candidates come in, and a model picks 20. Everything before that stays the same. That’s why it’s a step of its own.',
      ],
      [
        'What do you do if the prepared list is lost?',
        'I calculate it again. It isn’t the truth, only a preparation. The truth is who follows whom, and which posts there are.',
      ],
    ],
    sheet: cheat(
      'Eighty million fans',
      'Ordinary people: Write into the lists of their fans|Stars: Store once, and add when somebody looks|In the lists: Only numbers|Your own post: Always there right away|Large ones: Have their own line|Not here for 14 days: No list',
    ),
    model: sim(
      'noworlater',
      {},
      'Find the line between ordinary people and stars: at most *3 million* notes a day, a page within *20 ms*, and nobody more than *1 second* late.',
      'writes<=3 ms<=20 peak<=1',
    ),
  },
  {
    title: 'A house in sixty-one steps',
    brief:
      'If you buy a house from us, that’s 61 steps: the bank, the notary, the surveyor, the land register, the city, and a lot of signatures. It takes about four months. Right now, it’s a program with a big table, and nobody understands what’s going on in it. Every day, a few houses get stuck, and we often only notice when a buyer’s crying on the phone.',
    aim: 'Can you build something that takes four months and doesn’t forget where it is?',
    asks: [
      [
        'Who does the steps?',
        'About half are done by programs. The others by people: ours, and some at the bank or the city. Those answer by letter.',
        'So most of the time, it just waits. That has to cost nothing.',
      ],
      [
        'What happens if something goes wrong in the middle?',
        'The bank says no after three months. Then the notary has to be canceled, the reservation, and so on. We do that by hand, and we forget things.',
        'Every step needs its own way back, and it has to be written down when the step’s done.',
      ],
      [
        'How many houses are there at the same time?',
        'About 9,000. And 30,000 steps a week.',
        'That’s nothing for a computer. The difficulty isn’t the amount, but the time.',
      ],
      [
        'How often do the rules change?',
        'The city changes something about every two months. And then we have houses that began under the old rules.',
        'So several versions of the recipe have to run side by side. That’s going to be the trickiest part.',
      ],
    ],
    dials: [
      dial('Houses at the same time', 100, 50000, 100, 9000),
      dial('Steps for each', 5, 120, 1, 61),
      dial('Of 10,000 steps, this many get stuck', 1, 100, 1, 17),
      dial('Weeks for one house', 2, 52, 1, 17),
    ],
    math: ([houses, steps, stuck, weeks]) => {
      const perWeek = (houses * steps) / weeks
      return [
        ['Steps per week', n0(perWeek)],
        ['Of these, stuck', n0((perWeek * stuck) / 10000)],
        ['Houses that run through without trouble', per(100 * (1 - stuck / 10000) ** steps)],
        ['Diary of all houses', size((houses * steps * 2) / 1e6)],
      ]
    },
    say: ([houses, steps, stuck, weeks]) => {
      const ok = 100 * (1 - stuck / 10000) ** steps,
        perWeek = (((houses * steps) / weeks) * stuck) / 10000
      return ok < 75
        ? `Each step is quite reliable, but with ${steps} of them, only ${per(ok)} get through without trouble. So I won’t try to make every step perfect. I’ll make sure that a stuck one is noticed on the same day.`
        : `About ${n0(perWeek)} steps get stuck each week. That’s a list that one person can work through before lunch, *if* there is such a list. That’s the first thing I’d build, even before anything runs automatically.`
    },
    plan: wire(
      'Recipe:0:0|Conductor:1:0|Diary:1:1|Bank and city:2:0|Alarm clock:0:1|People’s list:2:1|Way back:3:0',
      '0>1 what’s next|1>2 each step|1>3 orders, with a number|4>1 it’s been 10 days|1>5 please check|3>6 if they say no',
      [1, 3],
    ),
    steps: [
      [
        'A diary for every house',
        'For each house, there’s a diary that only gets longer: “Surveyor ordered. Surveyor’s report is here.” A conductor reads the diary, looks at the recipe, and knows what comes next. If its machine dies, another one reads the same diary and goes on. A house that’s waiting is only a few lines on a disk.',
        3,
        2,
      ],
      [
        'Orders with a number',
        'Every order to the outside carries the number of the house and of the step. If the conductor crashes right after sending, it sends again, and the notary’s program sees: I already have 88-14. Letters get that number, too. Then even an answer on paper finds its way home.',
        4,
        3,
      ],
      [
        'Waiting is a step, too',
        'With each question, an alarm is set: “If the city hasn’t answered in ten days, ask again. After twenty, put it on the people’s list.” The alarms are rows in a table, sorted by time. So nothing gets stuck in silence, and that’s the phone call from the brief.',
        6,
        5,
      ],
      [
        'And back again',
        'Whenever a step is finished, the diary also notes how to undo it. If the bank says no, the conductor reads the diary backward: cancel the notary, give back the reservation, tell the buyer. Some things can’t be undone, like a fee that’s been paid. So those steps come as late as possible.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        '12.03  surveyor ordered   88-13\n19.03  report is here     88-13\n19.03  bank asked         88-14\n       waiting …',
        [3],
        'The diary of house 88',
      ),
      table('Order,Notary says/88-14,I’ll do it/88-14 again,I already have it!!'),
      shifts('City:0-20? no answer|We:0-1 ask;10-11 ask again;20-22* a person calls', '', '', 'Days'),
      table(
        'Done,The way back/House reserved,give it back/Notary booked,cancel/Fee paid,can’t be undone!!',
      ),
    ],
    twists: [
      {
        name: 'A new law in the middle',
        ask: 'From the first of May, every house needs an energy certificate before the notary. 9,000 houses are already on their way.',
        weak: 'Then we change the recipe.',
        strong:
          'If I just change it, the conductor reads an old diary, compares it with the new recipe, and finds a step that never happened. So each diary says which version it was started with. New houses take version 8, the old ones stay with 7. For houses that haven’t been to the notary yet, there’s a small extra step in version 7: “Is it May? Then get the certificate.” And after four months, nobody’s using 7 anymore.',
        at: [0, 2],
        look: table(
          'House,Recipe,Now/88,version 7,waits for the bank/91,version 7,+ certificate!!/94,version 8,just started',
        ),
      },
      {
        name: 'Two answers',
        ask: 'The city says yes. Two days later, a letter comes that says no. For the same house.',
        weak: 'The last answer counts.',
        strong:
          'I wouldn’t let a program decide that. The diary takes both, with the date. If the step’s already been closed with a yes, a no isn’t simply thrown away: it stops the house and puts it on the people’s list, with both letters. Somebody calls the city. That happens maybe twice a month, and it costs ten minutes. A wrong decision costs a house.',
        at: [2, 3, 5],
        look: code(
          '02.04  city says yes      88-31\n02.04  notary ordered     88-32\n04.04  city says no       88-31',
          [2],
          'Both stay in the diary',
        ),
      },
      {
        name: 'Four thousand on Monday',
        ask: 'A developer sells 4,000 apartments at once. On Monday, they’re all in your system.',
        weak: 'The conductor can handle that easily.',
        strong:
          'The conductor, yes. The surveyor has three people, and the notary has two. So the apartments get a line of their own, and at most 30 orders a day leave from it. The other houses keep overtaking them. And on the first day, the developer gets an honest date: with 30 a day, it’s about six months. It’s better that they hear it on Monday than in July.',
        at: [1, 3],
        look: columns('Orders on Monday:4000|What a notary can do:30', '', 'Per day'),
      },
    ],
    more: [
      [
        'Would you build the conductor yourself?',
        'Probably not. There are ready-made ones, and they do exactly this: a diary, a recipe as a program, alarms. I’d try one with a single kind of house. But I want to understand what’s in the diary, because we’ll have to read it at some point.',
      ],
      [
        'What would the buyer see?',
        'The same diary, only friendlier: “We’re waiting for the city. That usually takes 12 days, and today’s day 9.” That alone would stop half of the calls.',
      ],
      [
        'How do you test something that takes four months?',
        'With a clock that I can move. In the test, four months go by in a second, and every step gets a “no” once. Then I check if anything’s left behind.',
      ],
    ],
    sheet: cheat(
      '61 steps',
      'Each house: A diary that only gets longer|After a crash: Read it, and go on|Every order: Has a number|Waiting: Always with an alarm|A no in the middle: Read the diary backward|New rules: Old houses keep their recipe',
    ),
    model: sim(
      'stepfour',
      {},
      'Let every step say no once, all *4 failures*. Each time, *nothing* may be left behind.',
      'tried>=4 worst<=0',
    ),
  },
  {
    title: 'Tickets in the tunnel',
    brief:
      'We’re a railroad. 1,400 conductors check and sell tickets on a phone. There are 60 tunnels, and in the mountains, there’s often no signal for half an hour. Today, the phone says “Please wait,” and the conductor waves everybody through. We lose $11 million a year that way. Could it work without a signal?',
    aim: 'Can you decide what’s possible without a connection, and what you’d have to accept for it?',
    asks: [
      [
        'What does a conductor have to do without a signal?',
        'Check whether a ticket’s real and hasn’t been used yet. And sell one, for cash or by card.',
        'Three things, and they’re very different. “Is it real?” is easy. “Has it been used?” isn’t.',
      ],
      [
        'How do people cheat?',
        'They send the same ticket to three friends as a screenshot. All of them are on different trains.',
        'Without a signal, no phone can know that. But we can know it an hour later, and that’s often enough.',
      ],
      [
        'How long is a phone without a signal?',
        'Usually ten minutes. An hour at most. Except for one line in the mountains, that’s half a day.',
        'So I’ll plan for a whole shift. Whoever manages that manages ten minutes, too.',
      ],
      [
        'What’s worse: letting in a cheater, or throwing out a real passenger?',
        'The second one. It ends up in the newspaper.',
        'Then the phone never says no because it doesn’t know something. It says yes and makes a note.',
      ],
    ],
    dials: [
      dial('Tickets per day', 10000, 2000000, 10000, 400000),
      dial('Tickets that are checked offline, in percent', 1, 80, 1, 20),
      dial('Of 10,000 tickets, this many are copies', 1, 200, 1, 15),
      dial('Average price in dollars', 5, 200, 5, 30),
    ],
    math: ([n, off, copies, price]) => {
      const all = (n * copies) / 10000,
        missed = (all * off) / 100
      return [
        ['Copies per day', n0(all)],
        ['Noticed too late', n0(missed)],
        ['Lost per year', '$' + n0(missed * price * 365)],
        ['List of today’s tickets, per phone', size((n * 40) / 1e9)],
      ]
    },
    say: ([n, off, copies, price]) => {
      const lost = ((n * copies) / 10000) * (off / 100) * price * 365
      return lost > 11e6
        ? `That’d be $${n0(lost / 1e6)} million, more than today. In that case, I’d make sure that the phone gets a signal at each station, even if it’s only for ten seconds. That’s enough for a list.`
        : (n * 40) / 1e9 > 0.05
          ? `${size((n * 40) / 1e9)} for the list of all tickets. I’d only give each phone those of its own trains, and that’s a hundredth of it.`
          : `We’d still lose about $${n0(lost / 1000)},000 a year through copies that are noticed too late. That’s compared to 11 million. I’d take that at once, and I’d say this number out loud before we start.`
    },
    plan: wire(
      'Ticket:0:0|Phone:1:0|Key and list:1:1|Notes:2:0|Server:3:0|Copies found:3:1|Block of numbers:2:1',
      '0>1 a signature|2>1 is it real?|1>3 seen, sold|3>4 at the next station|4>5 same one twice|6>1 for new tickets',
      [1, 3],
    ),
    steps: [
      [
        'Real or not: a signature',
        'Each ticket has a code with the trip, the date, and our signature. The phone knows our public key and can check it by itself, in a few milliseconds. Nobody can make up a ticket without our secret one. That already works in the deepest tunnel.',
        3,
        2,
      ],
      [
        'Seen, and written down',
        'The phone notes each ticket it’s seen, with the time and the train. If the same one comes by again on this phone, it notices at once. At the next station, it sends its notes and gets those of its colleagues on the same line. That’s a few kilobytes, and ten seconds are enough.',
        5,
        4,
      ],
      [
        'Selling without a signal',
        'In the morning, each phone gets a block of 200 ticket numbers. So it can sell tickets all day without two of them ever being the same. For cash, that’s it. For cards, the phone keeps the payment and sends it later. Up to $60, we take the risk that the bank says no.',
        6,
        5,
      ],
      [
        'Found later is still found',
        'When all the notes have come in, the server sees: ticket 4711 was in two trains at the same time. The first time, the account gets a friendly message. The second time, this account can only buy tickets that have to be shown together with an ID. So copying isn’t worth it anymore, although no conductor ever had to argue.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'trip    Bern to Milan\ndate    2 May\nnumber  4711\nsigned  by the railroad',
        [3],
        'The code on the ticket',
      ),
      logs('Phone 12:t1 t2 t3 t4+ t5+:3 sent in Brig', 'Seen in the tunnel, sent at the station'),
      table('Phone,Numbers for today/12,5000 to 5199/13,5200 to 5399/14,5400 to 5599'),
      table('Ticket,Train,At/4711,to Milan,09:12/4711,to Basel,09:20!!'),
    ],
    twists: [
      {
        name: 'A phone is stolen',
        ask: 'Somebody steals a conductor’s phone and sells tickets with it, all day long and at a good price.',
        weak: 'The phone has a PIN.',
        strong:
          'Let’s assume they know the PIN. Then the phone can sell at most its block, 200 tickets, and only until midnight, because then its permission runs out. As soon as somebody reports it, the server refuses everything from this phone, and the other phones get its numbers at the next station. So the damage is limited to a day and 200 tickets. That limit is why the blocks are so small.',
        at: [1, 6],
        look: shifts(
          'Phone 12:0-8 works;8-14! stolen;14-24? runs out by itself',
          '',
          '14 reported',
          'Hours',
        ),
      },
      {
        name: 'A phone with the wrong time',
        ask: 'One phone is set to yesterday. It says that every ticket is invalid. The whole train is shouting.',
        weak: 'Conductors have to check the time in the morning.',
        strong:
          'Nobody has time for that. The phone gets the time from us each time it has a signal, and it remembers the difference. If its own clock suddenly jumps, it notices that, too, because the time since it was switched on doesn’t fit. And if it isn’t sure, it doesn’t say “invalid” but “I don’t know the date, please look.” The date’s printed on the ticket in large letters.',
        at: [1, 2],
        look: table(
          'Clock,Says/the phone,1 May!!/our server at the last station,2 May/so,the phone is a day off',
        ),
      },
      {
        name: 'The app is from March',
        ask: 'Since April, there’s a new kind of ticket for groups. Some phones haven’t gotten the update, and they don’t know it.',
        weak: 'We have to force the update.',
        strong:
          'In a tunnel, you can’t force anything. The ticket itself has to help: next to the new part, it has the old one, which every phone understands: trip, date, signature. An old phone reads “valid for this trip” and doesn’t know that it’s for five people. That’s what it shows: “Something here is new to me. Please ask.” New kinds of tickets only start when 95 of 100 phones have the new version.',
        at: [0, 1],
        look: code(
          'trip    Bern to Milan\ndate    2 May\ngroup   5 people\nsigned  by the railroad',
          [2],
          'Old phones skip the line they don’t know',
        ),
      },
    ],
    more: [
      [
        'What can’t you do without a signal?',
        'Know something that’s just happened somewhere else. No trick helps with that. So I only ask how much it costs if we find out later.',
      ],
      [
        'How large should a block of numbers be?',
        'As large as a very busy day, about 200. If it runs out, the phone gets a new one at the next station. If it isn’t used up, the numbers are gone. We have enough of them.',
      ],
      [
        'What would you measure in the first month?',
        'How often the phone said “I don’t know”, how old its lists were at that moment, and how many copies there really are. The 15 in 10,000 are a guess.',
      ],
    ],
    sheet: cheat(
      'Without a signal',
      'Is it real?: A signature, checked on the phone|Seen before?: Note it, and compare at the station|Selling: A block of numbers per phone|Unsure: Say so, and never say no|Cheaters: Found an hour later|Stolen phone: One day, 200 tickets',
    ),
    model: sim(
      'numberblocks',
      {},
      'A phone is offline for *11 days*. It goes on working all the time, *no number* is given twice, and they have at most *12 digits*.',
      'days>=11 stops<=0 twice<=0 digits<=12',
    ),
  },
  {
    title: 'Nine billion messages have to move',
    brief:
      'Our chat has nine billion messages in one very old database. It’s full. Really full: in eleven weeks, there’s no space left, and you can’t buy a bigger machine. We’ve already got the new one, spread over 24 servers. Last year, a team tried to move. After nine hours, they gave up. During that time, nobody could write to anybody.',
    aim: 'Can you replace the heart of a system while it’s beating? And do you always have a way back?',
    asks: [
      [
        'Why did it fail last year?',
        'They switched off the chat, copied for nine hours, and then the numbers didn’t match. Nobody knew why, so they went back.',
        'Two mistakes: everything at once, and the comparison came at the end.',
      ],
      [
        'What kinds of questions does the chat ask?',
        'Almost only “the last 50 messages of this chat”. And a search, but that has its own system.',
        'Good. Then the chat’s number divides the data, and every question goes to a single server.',
      ],
      [
        'Do messages change?',
        'Sometimes. People edit or delete them, usually within the first few minutes.',
        'That’s the trap when copying: something changes while I’m copying it.',
      ],
      [
        'What are we allowed to break?',
        'Nothing. If one message is missing, it’s in the newspaper. An hour of slightly slower chat would be fine.',
        'Then we compare from the first day on, and not at the end.',
      ],
    ],
    dials: [
      dial('Messages, in billions', 0.5, 50, 0.5, 9),
      dial('Copied per second, in thousands', 5, 200, 5, 20),
      dial('New messages per second', 500, 50000, 500, 4000),
      dial('Weeks until it’s full', 2, 30, 1, 11),
    ],
    math: ([n, rate, fresh, weeks]) => {
      const days = (n * 1e9) / (rate * 1000) / 86400
      return [
        ['Copying all the old ones', time(days * 86400)],
        ['New messages in that time', round((days * 86400 * fresh) / 1e6) + ' million'],
        ['Weeks that are left after that', round(Math.max(0, weeks - days / 7))],
        ['If 1 in a million is different', n0(n * 1000)],
      ]
    },
    say: ([n, rate, fresh, weeks]) => {
      const days = (n * 1e9) / (rate * 1000) / 86400
      return days / 7 > weeks - 3
        ? `Copying alone takes ${time(days * 86400)}. That’s too tight. I’d move the newest year first, because that’s what people read, and leave the old messages where they are for now. That also frees up space.`
        : fresh > rate * 1000
          ? 'More new messages come in than I can copy. So first the new ones have to be written to both places. Then the old ones stop growing, and the copying does have an end.'
          : `${time(days * 86400)} for copying, and ${round(weeks - days / 7)} weeks are left. I’d use them for comparing. Even one wrong message in a million would be ${n0(n * 1000)} in total, so I want to know about every single one.`
    },
    plan: wire(
      'Chat:0:0|Switch:1:0|Old database:2:0|New, 24 servers:2:1|Copier:3:0|Comparer:3:1|Percent dial:1:1',
      '0>1 read and write|1>2 as always|1>3 also here|2>4 in small bites|4>3 only if nothing newer’s there|3>5 is it the same?|6>1 who reads from where',
      [2, 5],
    ),
    steps: [
      [
        'A switch in the middle',
        'First, all reads and writes go through one small piece of program, the switch. It doesn’t change anything yet. But afterward, I can decide in one place who talks to which database, and nobody has to touch the rest of the chat.',
        3,
        2,
      ],
      [
        'Write to both',
        'From day one, each new message goes into the old database and also into the new one. The old one’s still the truth. If the new one doesn’t answer, that’s written down, and the chat goes on. Now there’s only one thing left to catch up on: the past.',
        4,
        3,
      ],
      [
        'Copy in small bites',
        'A copier goes through the nine billion old messages, a thousand at a time, day and night. At 20,000 a second, that takes about five days. Every message has a version. If the new place already has a newer one, the old one isn’t written over it. That’s how an edited message doesn’t get lost. If the chat gets slow, the copier takes a break.',
        5,
        5,
      ],
      [
        'Compare, then turn the dial',
        'A comparer takes messages from both sides and looks for differences. Once there’s been nothing for a week, the dial goes up: 1 percent of the chats read from the new one, then 10, then all of them. We keep writing to both for another month. So on each of those days, I can go back in a minute.',
        7,
        7,
      ],
    ],
    looks: [
      code(
        'def read(chat):\n    if on_new(chat):\n        return new.last_50(chat)\n    return old.last_50(chat)',
        [1],
        'The switch is this small',
      ),
      table('Where,New messages,Old messages/Old database,yes,yes/New database,yes,not yet!!'),
      shifts(
        'Write to both:0-60 all the time|Copy:2-7 five days|Compare:3-35 four weeks|Turn the dial:14-30 1 to 100%',
        '',
        '',
        'Days',
      ),
      columns('Day 8:9100|Day 10:310|Day 14:0', '', 'Messages that are different'),
    ],
    twists: [
      {
        name: '9,100 differences',
        ask: 'On the first day of comparing, 9,100 messages are different. The boss wants to know whether we should stop.',
        weak: 'With nine billion, 9,100 is almost nothing.',
        strong:
          'I don’t look at how many there are but at which ones. I’d take twenty of them and read both sides. Usually, it’s one single reason. Here, I’d bet on emoji: the old database cuts off some of them. Then the new one is right and the old one is wrong. Or it’s messages that were deleted while being copied. For each reason, there’s a repair, and then I compare again. We only stop if there’s a difference that nobody can explain.',
        at: [5],
        look: table(
          'Old,New,Why?/Hi ?,Hi 👋,emoji cut off/still there,deleted,deleted during copying!!',
        ),
      },
      {
        name: 'One chat is too large',
        ask: 'There’s a chat with 40 million messages. A game has its fans in it. It’s all on one of the 24 servers, and that one’s groaning.',
        weak: 'Then we need a stronger server for this one.',
        strong:
          'For now, that would help, but the next one’s coming. The key gets a second part: the chat *and* the month. So this chat is spread over several servers, one for each month. “The last 50” is almost always in the current month, so it’s still one question. Only if somebody scrolls far up does it go to the next. I’d want to know that before copying, by the way. That’s why I’d count the largest chats in week one.',
        at: [3],
        look: bands(
          'Server 4:0-31 chat 88 May|Server 11:31-61 chat 88 June|Server 19:61-92 chat 88 July',
          92,
          '0 May|92 July',
          'One chat, a piece for each month',
        ),
      },
      {
        name: 'Back, and quickly',
        ask: 'It’s day 25, and half of all chats read from the new one. At 6 pm, it gets terribly slow.',
        weak: 'We look for the mistake as quickly as we can.',
        strong:
          'First the dial goes back to zero. That takes a minute, and then everybody reads from the old one again. Nothing’s missing there, because we’ve been writing to both. *Then* we look for the reason, calmly and with tea. For me, that’s what the whole month of double work is for. The last step, switching off the old one, only comes when we haven’t needed the dial for four weeks.',
        at: [1, 6],
        look: shifts(
          'Reading from new:0-25 1 to 50%;25-26! slow|Reading from old:26-30* everybody',
          '',
          '',
          'Days. The way back takes a minute',
        ),
      },
    ],
    more: [
      [
        'Why not switch off the chat for one night?',
        'Because a night isn’t enough. Copying takes five days. And because then you find out all the mistakes at once, at 5 am, with a deadline.',
      ],
      [
        'What if writing to the second database fails?',
        'The chat goes on, and the message is put on a list. The copier takes care of it later. While the old one’s the truth, the new one mustn’t slow anybody down.',
      ],
      [
        'When’s it really finished?',
        'When the old database is switched off and the switch is deleted. Many teams forget the second part, and then somebody trips over it in three years.',
      ],
    ],
    sheet: cheat(
      'Moving nine billion messages',
      'First: A switch that all reads and writes go through|Then: Write to both, the old one is the truth|Copy: In bites, and never over something newer|Compare: From day one, and explain each kind of difference|The dial: 1, 10, 50, 100 percent|The way back: One minute, until the very end',
    ),
    model: sim(
      'movinghouse',
      {},
      'Bring the messages over: all *5 steps* done, no row *missing*, none *different*, and nobody ever reads anything *old*.',
      'done>=1 missing<=0 odd<=0 stale<=0',
    ),
  },
  {
    title: 'Somebody else’s plan',
    brief:
      'This time, you don’t have to design anything. This is our plan for a new blood bank system. 140 hospitals order blood with it. The team’s proud of it, and it goes live in five weeks. You’ve got 45 minutes. Tell us what’s going to break.',
    aim: 'Can you read a plan like someone who wants to break it, and then say it in a way that helps?',
    asks: [
      [
        'What’s the one thing that must never happen?',
        'That a hospital orders blood for an emergency, and nobody gets the order. Or that it gets the wrong blood group.',
        'Two sentences. I’ll hold every box in this plan up against them.',
      ],
      [
        'What happened when you switched off a part of it?',
        'We haven’t switched anything off. Why would we do that?',
        'Then nobody knows if the second database takes over. That’s going to be my first request.',
      ],
      [
        'How much happens on a normal day, and how much on the worst one?',
        '900 orders a day. When there was the bus accident last year, it was 400 in one hour.',
        'Tiny numbers. So nothing here has to be fast. It has to be *there*. The plan has five caches in it. Why?',
      ],
      [
        'What do hospitals do if it’s down?',
        'They call. We have a phone number. Though since we’ve had the new system, there’s nobody there at night.',
        'That’s the biggest hole so far, and it isn’t even in the drawing.',
      ],
    ],
    dials: [
      dial('Parts that an order has to go through', 1, 20, 1, 11),
      dial('Each one is there, in percent', 99, 99.99, 0.01, 99.9),
      dial('Orders per day', 100, 5000, 100, 900),
      dial('Minutes until somebody answers the phone', 1, 60, 1, 20),
    ],
    math: ([parts, up, orders, phone]) => {
      const all = (up / 100) ** parts,
        down = (1 - all) * 8760
      return [
        ['The way of an order is there', (100 * all).toFixed(2) + '%'],
        ['Hours per year without it', n0(down)],
        ['Orders in that time', n0((orders / 24) * down)],
        ['Waiting on the phone, all together', n0(((orders / 24) * down * phone) / 60) + ' h'],
      ]
    },
    say: ([parts, up, orders]) => {
      const down = (1 - (up / 100) ** parts) * 8760
      return down > 60
        ? `${parts} parts in a row, and each one’s there ${up} percent of the time. Together, that’s ${n0(down)} hours a year without orders, and about ${n0((orders / 24) * down)} orders affected. Before I improve a single part, I’d take out half of them.`
        : `Now it’s ${n0(down)} hours a year. That’s good, and it’s still not zero. So the question stays: what does a hospital do in those hours? A plan without an answer to that isn’t finished.`
    },
    plan: wire(
      'Hospital:0:0|Order desk:1:0|Order book:2:0|Stock:3:0|Second house:2:1|Phone and paper:0:1|Test alarm:3:1',
      '0>1 blood group, amount|1>2 written down first|2>3 then looked up|2>4 every order, at once|0>5 if there’s no answer|6>4 every month',
      [1, 4],
    ),
    steps: [
      [
        'First, what’s good',
        'I’d begin with what I like, and I mean it: the blood group is checked in two places, and that’s exactly right. Then I’d draw only the way of a single emergency order, without everything else. In your plan, it goes through eleven parts. I’d like to get to three.',
        2,
        1,
      ],
      [
        'Take out before you add',
        'With 900 orders a day, you don’t need five caches. Each of them can show old stock, and that’s dangerous here. An order is written into the order book first, before anything else is asked. If the stock program’s down, the order’s still there, and a person sees it.',
        4,
        3,
      ],
      [
        'A second house, and really used',
        'Your plan has a second database, and nobody’s ever switched to it. I’d run it in another building, write each order to both, and say “accepted” only then. That costs a few milliseconds, and nobody will notice. Whether it works, we don’t have to believe. We try it.',
        5,
        4,
      ],
      [
        'And if nothing works',
        'Now the hole from before: a phone number that somebody answers, at night, too, and a sheet of paper that’s the same as the screen. And once a month, on an announced day, we switch off the first house for an hour. The first time will be terrible. That’s why it should happen in those five weeks and not after.',
        7,
        6,
      ],
    ],
    looks: [
      columns('Your plan:11|What’s needed:3', '', 'Parts that an emergency order goes through'),
      table(
        'Part,What happens without it?/Cache 1 to 5,nothing!!/Stock,a person looks/Order book,no orders',
      ),
      shifts(
        'House 1:0-4 orders;4-6! gone|House 2:0-4 copies;4-10* takes over',
        '',
        '',
        'Hours. Has anybody tried it?',
      ),
      table(
        'If,Then/no answer in 10 seconds,call/nobody answers,the second number/no phone,the taxi with the paper',
      ),
    ],
    twists: [
      {
        name: 'But we’ve got Kubernetes',
        ask: 'The team’s annoyed: “If something crashes, it’s started again automatically. You just don’t know our tools.”',
        weak: 'That’s true, then I withdraw it.',
        strong:
          'That helps if a *program* crashes, and I’m glad you have it. But last year’s outages in other places were different: a wrong setting that was sent everywhere at once. A certificate that ran out. A full disk. Then all the copies start again and are just as broken as before. May I suggest something? We each write down three things we’re afraid of, and try all six next week. If I’m wrong, I’ll bring cake.',
        at: [1, 2],
        look: table(
          'What breaks,Does a restart help?/Program crashes,yes/Wrong setting everywhere,no!!/Certificate ran out,no!!/Disk is full,no!!',
        ),
      },
      {
        name: 'A cold start',
        ask: 'We did your test. The second house took over, and then it collapsed after 40 seconds. Now everyone thinks that the test was the problem.',
        weak: 'Then we give the second house more machines.',
        strong:
          'Congratulations, you’ve found it before the hospitals did. Let’s look: 140 hospitals ask at once, the memory’s still empty over there, each question goes to the database, and everyone who doesn’t get an answer asks again. With 900 orders a day, a crowd like that comes only from our own programs. So they wait longer after each try, with a bit of chance. And the second house lets in only as many as it can handle. Then we do the test again.',
        at: [4, 6],
        look: shifts(
          'Asks again at once:0-10! 1,400 a second|Waits longer each time:0-2 140;2-10* 9',
          '',
          '',
          'Seconds after the switch',
        ),
      },
      {
        name: 'We’re going live anyway',
        ask: 'The boss says, “Five weeks. The date’s fixed. Which three things do we do, and what do we leave?”',
        weak: 'Then I can’t recommend it.',
        strong:
          'That’s a fair question. First, someone at the phone at night, and that starts tomorrow. Second, the order’s written into both houses before we say “accepted”. Third, one test with the plug pulled, in week four. The caches, I’d just switch off, that’s an hour of work. Everything else can wait. And I’d start with five hospitals that still have the old system next to it, not with 140.',
        at: [2, 4, 5],
        look: table(
          'Week,What/1,a person at the phone/2 and 3,write to both houses/4,pull the plug!!/5,five hospitals',
        ),
      },
    ],
    more: [
      [
        'How do you tell a team that their plan has holes?',
        'I ask questions. “What happens here if this box is gone?” Usually, they find it themselves, and then it’s their idea. And I say which holes are important. A list with forty points helps nobody.',
      ],
      [
        'Is 99.9 percent for each part realistic?',
        'For a single server, more or less: that’s almost nine hours a year. I’d ask for real numbers from the last few months, if they exist.',
      ],
      [
        'What wouldn’t you have found?',
        'Whatever isn’t in the drawing. That’s why I asked about the phone. I’d also like to spend an hour in a hospital and watch somebody order blood.',
      ],
    ],
    sheet: cheat(
      'Reading somebody else’s plan',
      'Begin with: What must never happen?|Follow: One order, through all the parts|Count: Eleven parts in a row are 96 hours a year|Take out: What nobody would miss|Ask: Has anybody ever switched it off?|Outside the drawing: The phone, the paper, the night',
    ),
    model: sim(
      'emptycellar',
      {},
      'After the switch, the second house starts empty. With *3,000 questions* a second, it has to be back on its feet within *30 seconds*, without anybody turning people away by hand.',
      'visitors>=3000 back<=30 away<=0',
    ),
  },
]
export const cases = nice(all)
