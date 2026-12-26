import { money, n0, nice, per, type Case } from '../interview/model.ts'
import {
  branch,
  cheat,
  code,
  columns,
  letter,
  mock,
  note,
  runs,
  sim,
  table,
  term,
  wire,
} from '../read/model.ts'

const time = (s: number) =>
  s < 1
    ? n0(s * 1000) + ' ms'
    : s < 10
      ? s.toFixed(1).replace('.0', '') + ' s'
      : s < 90
        ? n0(s) + ' s'
        : s < 5400
          ? n0(s / 60) + ' min'
          : s < 172800
            ? n0(s / 3600) + ' h'
            : n0(s / 86400) + ' days'
const many = (n: number, one: string, more = one + 's') => (n === 1 ? `one ${one}` : `${n0(n)} ${more}`)

// Seven interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Twelve hundred schools, four releases',
    brief:
      'We make software for schools: grades, timetables, payments for lunch. It’s one large program, it’s 14 years old, and 1,200 schools use it. Nine teams work on it, and we release four times a year. Our new boss wants microservices by Christmas. What would you do?',
    aim: 'Do you ask what hurts, before you start cutting? And can you move without closing the school?',
    asks: [
      [
        'What’s bad about four releases a year?',
        'A wrong grade stays wrong until summer. And each release is a weekend in the office for everybody.',
        'So the goal isn’t services. It’s this: a small correction should get to the schools within a day. I’d write that down first.',
      ],
      [
        'Who’s waiting for whom?',
        'Everybody waits for the timetable. It’s got a calculation that takes a night, and all tests have to run again if it changes.',
        'One part holds up the other eight. That’s a hint where the first cut could go.',
      ],
      [
        'Which data do several teams change?',
        'The table with the students. Practically everybody writes to it.',
        'That’s the hard spot. I’d stay away from it at first, and begin with something that has a clear border.',
      ],
      [
        'What may never happen?',
        'Grades must never be lost. And in the last week before report cards, everything has to work.',
        'So we need a way back for each step, and a calendar with weeks in which nothing is moved.',
      ],
    ],
    dials: [
      { name: 'Teams', min: 1, max: 30, step: 1, start: 9 },
      { name: 'Changes per team and month', min: 1, max: 40, step: 1, start: 12 },
      { name: 'Releases a year', min: 1, max: 250, step: 1, start: 4 },
      { name: 'Changes that break something, in %', min: 1, max: 20, step: 1, start: 4 },
    ],
    math: ([teams, changes, releases, bad]) => {
      const packed = (teams * changes * 12) / releases,
        well = 100 * (1 - bad / 100) ** Math.max(1, packed)
      return [
        ['Changes in one release', n0(Math.max(1, packed))],
        ['Broken ones among them', packed * bad < 100 ? 'usually none' : n0((packed * bad) / 100)],
        ['Chance that nothing breaks', well < 0.1 ? 'practically none' : per(well)],
        ['A change waits on average', time((365 / releases / 2) * 86400)],
      ]
    },
    say: ([teams, changes, releases, bad]) => {
      const packed = Math.max(1, (teams * changes * 12) / releases)
      return packed > 100
        ? `${n0(packed)} changes in a single release. With ${bad}% that break something, a quiet weekend is impossible. That’s not because of the program’s shape. It’s because of the size of the package.`
        : packed > 15
          ? `${n0(packed)} changes at a time. Better, but if something breaks, you still have to look through all of them.`
          : 'Small packages. If something breaks now, you know what it was. For this, you don’t need services. You need good tests and a release that nobody has to stay in the office for.'
    },
    plan: wire(
      'Schools:0:0|Front door:1:0|Old program:2:0|Timetable:2:1|News:3:0|Lunch payments:3:1',
      '0>1 all requests|1>2 nearly everything|1>3 /timetable|2>4 “student changed”|4>3 who’s new|4>5 who’s new',
      [1],
    ),
    steps: [
      [
        'Release first, cut later',
        'For the first three months, I wouldn’t cut anything. Tests run by themselves, a release goes to 1% of the schools first, and there’s a way back with one click. The nine teams get rooms of their own inside the program, and a check that nobody reaches through the wall. That alone gets us from four releases to one each week.',
        3,
        2,
      ],
      [
        'The first cut: the timetable',
        'It has a clear border, it needs a whole night of computing, and everybody’s waiting for it. A front door sends `/timetable` to the new service, for ten schools at first, and then for more. If something’s wrong, the door turns back to the old program. That takes seconds and no release.',
        4,
        3,
      ],
      [
        'Only then the data',
        'The table with the students stays where it is, and one team gets to own it. All others stop writing to it directly. Whoever needs to know about a new student hears about it as news. After that, lunch payments can move out, too. The rest stays together, maybe forever. That’s fine.',
        6,
        6,
      ],
    ],
    looks: [
      columns('Today:324|Weekly:25|Daily:5', '', 'changes in one release'),
      runs('Old:100 99 90 50 0|New:0 1 10 50 100', [1, 2]),
      table(
        'Who may change it?,Before,After/Students,nine teams,one team/Grades,four teams,one team/Timetable,three teams,one team',
      ),
    ],
    twists: [
      {
        name: 'By Christmas',
        ask: 'The boss has promised the investors: 30 services by Christmas. You have four months.',
        weak: 'Then we’ll cut along the folders of the old program. That goes fast.',
        strong:
          'With 30 services and nine teams, each team has three, and a change to a student touches ten of them. I’d offer another promise that the schools will feel: corrections within a day. We could show that by Christmas, along with the first service. What did the investors want to hear, really? Probably that we’ve become faster.',
        at: [2, 3],
        look: note(
          'By Christmas',
          'Corrections: within a day|Releases: every week|Services: one, live|Report cards: on time',
        ),
      },
      {
        name: 'The way back',
        ask: 'The new timetable has been live for 200 schools since Monday. Now three schools have lessons twice. What do you do?',
        weak: 'We look for the mistake as fast as we can.',
        strong:
          'First, these three schools go back to the old one, by a rule at the front door. That’s possible because the new service has told the old program about each change all along. Then there’s time to look. I’d keep that way back until the last school has been through a whole term.',
        at: [1, 3],
        look: term(
          'front door',
          '$ route timetable --schools 118,407,611 --to old\n3 schools moved back\n197 schools stay on the new one',
          [1],
        ),
      },
      {
        name: 'Two owners',
        ask: 'Both the grades team and the reports team say that the final grade belongs to them.',
        weak: 'Then both of them save it, and we compare at night.',
        strong:
          'I’d ask who’s allowed to say what it is. A teacher enters it with the grades team, so it’s theirs. The report prints it, along with the date on which it was fetched. Both use the word “grade”, but one means “right now” and the other means “as printed in July”. Those are two things, and they may have two names.',
        at: [2, 4],
        look: table(
          'Word,In grades,On the report/Grade,can still change,printed on July 3/Owner,the teacher,the school',
        ),
      },
    ],
    more: [
      [
        'When would you stop cutting?',
        'When nobody’s waiting for anybody anymore. If a correction reaches the schools within a day and the teams don’t get in each other’s way, the next service only brings more care. I’d rather have four good ones than thirty.',
      ],
      [
        'How would you notice that a cut was wrong?',
        'If two services are nearly always released together, they’re one. I’d look at that once a month: which changes touched more than one service? Above a fifth, I’d put them back together.',
      ],
      [
        'What if the teams don’t want this?',
        'Then I’d want to know why. Often they know something, for example that the students table will break everything. The first cut should be made by a team that’s looking forward to it. The others will come and look.',
      ],
    ],
    sheet: cheat(
      'An old program',
      'First: What hurts, in one sentence|Before cutting: Tests, small releases, a way back|First cut: A clear border, not much data|Door: Moves schools one by one|Data: One owner, news for the others|Stop: When nobody’s waiting anymore',
    ),
    model: sim(
      'vine',
      {},
      'Move all six paths, and let nobody notice more than you have to: ten people at most.',
      'moved=6 hurt<=10',
    ),
  },
  {
    title: 'The board in the control room',
    brief:
      'We run ambulances for a region with two million people. In the control room, there’s a board on the wall: open calls, vehicles, hospitals with free beds, traffic. It gets its data from seven services. Last week, the traffic service was slow, and the whole board was gray for eleven minutes. That must never happen again.',
    aim: 'Do you know what to do if somebody else is slow? And do you ask what’s vital and what’s nice to have?',
    asks: [
      [
        'What do people do with this board?',
        'They decide which vehicle goes where. They need the open calls and the vehicles. The rest helps.',
        'So two of the seven are vital, and five aren’t. The gray board treated all of them the same.',
      ],
      [
        'How old may the data be?',
        'A vehicle’s position: ten seconds. Free beds: a few minutes. Traffic: five minutes are fine.',
        'Then the board can show the last known value, along with its age. An old traffic map is much better than a gray wall.',
      ],
      [
        'How does the board get its data now?',
        'Every two seconds, it asks all seven, one after the other, and then draws everything.',
        'That explains it. The slowest one decides when anything’s drawn. And one after the other also adds up.',
      ],
      [
        'What if the network of the control room fails?',
        'Then they use radio and paper. They practice that twice a year.',
        'Good. So the board should say loud and clear when it can’t be trusted, and not simply freeze.',
      ],
    ],
    dials: [
      { name: 'Services behind the board', min: 1, max: 20, step: 1, start: 7 },
      { name: 'Milliseconds each', min: 20, max: 1000, step: 20, start: 180 },
      { name: 'Hours a year that each one is ill', min: 0, max: 900, step: 10, start: 40 },
      { name: 'Time limit in ms', min: 100, max: 5000, step: 100, start: 5000 },
    ],
    math: ([services, ms, ill, limit]) => [
      ['One after the other', time((services * ms) / 1000)],
      ['All at the same time', time(ms / 1000)],
      [
        'All of them are well',
        per(Math.round(1000 * (1 - ill / 8760) ** services) / 10) + ' of the time',
      ],
      ['One hangs: the board waits', time(limit / 1000)],
    ],
    say: ([services, , ill, limit]) => {
      const bad = Math.round((1 - (1 - ill / 8760) ** services) * 8760)
      return bad < 1
        ? 'Services that are never ill don’t exist. I’d still plan for it.'
        : `Added up, at least one of ${services === 1 ? 'them' : `the ${services}`} is ill for about ${n0(bad)} hours a year. ${limit > 1000 ? `And with a limit of ${time(limit / 1000)}, everybody waits that long each time.` : 'With a short limit, that costs one gray corner, and not the whole wall.'}`
    },
    plan: wire(
      'Board:0:0|Collector:1:0|Calls:2:0|Vehicles:2:1|Traffic, beds, …:1:1|Last values:0:1',
      '1>0 whole picture|1>2 at once|1>3 at once|4>1 300 ms at most|1>5 remember',
      [1],
    ),
    steps: [
      [
        'One collector for one board',
        'The board no longer talks to seven services. It has a collector of its own, made for exactly this screen. It asks all of them at the same time and sends the board one picture with everything in it. So seven answers of 180 ms no longer take 1.3 seconds, but 180 ms.',
        4,
        3,
      ],
      [
        'Everybody gets a deadline',
        'Each service gets 300 ms. Whoever isn’t done by then is left out this time, and the call is really ended, so it doesn’t go on working for nobody. For what’s missing, the collector uses the last value it has. The next round comes in two seconds anyway.',
        5,
        4,
      ],
      [
        'Show the age, not a gray wall',
        'Each part of the board shows how old it is. Traffic from four minutes ago is a bit paler, with the time next to it. The vital two are different: if positions are older than ten seconds, that corner turns red and says “use the radio”. Nobody may trust an old position.',
        6,
        5,
      ],
    ],
    looks: [
      code(
        'const [calls, vehicles, beds, traffic] =\n  await Promise.all([\n    ask("calls"), ask("vehicles"),\n    ask("beds"), ask("traffic"),\n  ])',
        [1],
      ),
      code(
        'async function part(name) {\n  try {\n    return await ask(name, { ms: 300 })\n  } catch {\n    return last[name]  // with its age\n  }\n}',
        [2, 4],
      ),
      mock(
        'page Control room',
        'h Open calls: 6\np Vehicles: 21, live\np Beds: 14, two minutes ago\np Traffic: four minutes ago',
      ),
    ],
    twists: [
      {
        name: 'It’s well, but it isn’t',
        ask: 'The vehicles service answers its health check with “I’m fine”. But all positions are from 20 minutes ago.',
        weak: 'Then the check is wrong, and we’ll make it stricter.',
        strong:
          'The service is fine. It’s just not getting anything new. A health check can’t know that. So each value carries the time at which it was measured, not the time at which it was fetched. The board looks at that, and turns red after ten seconds, no matter what anybody says about their health.',
        at: [1, 3],
        look: letter(
          'Vehicles answers',
          'HTTP/1.1 200 OK\n\n{ "vehicle": 12,\n  "measured": "14:02:10",\n  "sent": "14:22:31" }',
        ),
      },
      {
        name: 'Try again, and again',
        ask: 'The traffic service was slow, so our people built in three retries. Now it’s completely dead.',
        weak: 'Then we’ll wait a bit between the retries.',
        strong:
          'The board asks again in two seconds anyway. So it doesn’t need a single retry. For services that ask only once, one retry is fine, and only in one place. If the collector, the library and the mesh each try three times, that’s 27 requests instead of one.',
        at: [1, 4],
        look: columns('No retry:1|One place:3|Three places:27', '', 'requests for one question'),
      },
      {
        name: 'A second board',
        ask: 'The hospitals want a board, too, on their phones. Can they use your collector?',
        weak: 'Yes, we’ll add everything they need.',
        strong:
          'They need other things: only their own beds, only vehicles on the way to them, and a small amount of data. I’d give them a collector of their own. Both ask the same services. Otherwise, a request from a hospital will one day slow down the wall in the control room.',
        at: [0, 1],
        look: mock(
          'phone',
          'h On the way: 2\np Vehicle 12, 6 minutes\np Vehicle 4, 11 minutes\nb We’re full',
        ),
      },
    ],
    more: [
      [
        'Would you use gRPC here?',
        'Between the collector and the services, it’d be nice: a clear contract, and deadlines are passed on by themselves. But it wouldn’t have prevented the gray wall. So first the deadlines, and later perhaps the format.',
      ],
      [
        'Why not let the services send news instead of asking them?',
        'For positions, I’d like that: each vehicle reports, and the collector keeps the latest value. For free beds, asking every minute is enough. I’d only change it if asking becomes a problem.',
      ],
      [
        'How do you test this?',
        'By making things worse on purpose. Every Tuesday at ten, traffic gets slow for five minutes, in the real system. If the control room calls, we’ve got work to do. If nobody notices, it’s fine.',
      ],
    ],
    sheet: cheat(
      'One screen, seven services',
      'First: What’s vital, what’s nice?|At once: Not one after the other|Deadline: Short, and really ended|Missing: The last value, with its age|Vital and old: Say it loudly|Retries: In one place, or none|Two screens: Two collectors',
    ),
    model: sim(
      'travelclock',
      {},
      'Stock needs a second and a half or more today. Nobody may work in vain, and the customer still gets an answer.',
      'wasted=0 happy=1 slow>=1500',
    ),
  },
  {
    title: 'Two million parcels a day',
    brief:
      'We deliver two million parcels a day. Each one is scanned about 15 times on its way. Eleven teams want to know about these scans: tracking, billing, routes, customs. Right now, the scanners call all eleven, and if one of them is down, the belt stops. How would you build it?',
    aim: 'Do you see when somebody only wants to know something, and doesn’t have to answer? And do you think about order and doubles?',
    asks: [
      [
        'What happens if a scan arrives twice?',
        'With billing, the customer has paid twice before. Tracking just shows the same line again.',
        'So doubles are possible, and each reader has to be able to deal with them. I’ll give each scan a number of its own.',
      ],
      [
        'Does the order matter?',
        'For one parcel, yes. “Delivered” before “loaded” makes no sense. Between two parcels, nobody cares.',
        'That’s good news. Order for each parcel is easy to have. Order for everything would be expensive.',
      ],
      [
        'How soon do the eleven need to know?',
        'Tracking within a few seconds. Billing at night. Statistics whenever.',
        'So they read at their own speed. That speaks for a log in which everybody has a bookmark of their own.',
      ],
      [
        'What do the scanners do if the network’s down?',
        'They’re handheld devices in a hall with thick walls. It happens all the time.',
        'Then a scan has to be stored on the device first, and sent later. So late scans are normal, and each needs the time of the scan itself.',
      ],
    ],
    dials: [
      { name: 'Parcels a day, in thousands', min: 10, max: 20000, step: 10, start: 2000 },
      { name: 'Scans per parcel', min: 1, max: 40, step: 1, start: 15 },
      { name: 'Bytes per scan', min: 100, max: 5000, step: 100, start: 400 },
      { name: 'Days to keep', min: 1, max: 90, step: 1, start: 14 },
    ],
    math: ([parcels, scans, bytes, days]) => {
      const day = parcels * 1000 * scans,
        gb = (day * bytes * days * 3) / 1e9
      return [
        ['Scans a day', day >= 1e6 ? (day / 1e6).toFixed(day < 1e7 ? 1 : 0) + ' million' : n0(day)],
        ['On average', day < 86400 ? 'less than 1 a second' : n0(day / 86400) + ' a second'],
        ['At eight in the evening, five times that', n0(Math.max(1, (day * 5) / 86400)) + ' a second'],
        [
          'Kept in three copies',
          gb < 1 ? n0(gb * 1000) + ' MB' : gb < 1000 ? n0(gb) + ' GB' : (gb / 1000).toFixed(1) + ' TB',
        ],
      ]
    },
    say: ([parcels, scans, , days]) => {
      const peak = (parcels * 1000 * scans * 5) / 86400
      return peak < 200
        ? 'That’s a small number. One table in a database that all of them read from would do. I’d say so, and ask if it’s going to grow.'
        : peak < 20000
          ? `About ${n0(peak)} a second at the peak. For a log, that’s an easy day. The interesting part isn’t the amount, but order, doubles, and eleven teams that shouldn’t need each other. ${days < 4 ? 'I’d keep them longer than that, so that nobody loses anything over a long weekend.' : ''}`.trim()
          : `${n0(peak)} a second at the peak. Now the number of lanes matters. I’d plan for twice as many as we need today, because changing it later mixes up the order.`
    },
    plan: wire(
      'Scanner:0:0|Hall computer:1:0|Log of scans:2:0|Tracking:3:0|Billing:3:1|Letters with trouble:2:1',
      '0>1 stored first|1>2 parcel as the key|2>3 seconds later|2>4 at night|4>5 can’t read this',
      [2],
    ),
    steps: [
      [
        'Write it down, don’t call around',
        'A scan is news: it has happened, and nobody has to say yes to it. The scanner gives it to a small computer in the hall, which stores it and sends it on. In the center, there’s a log. The belt only depends on the computer in its own hall. Whoever wants to know about the scans reads the log.',
        3,
        2,
      ],
      [
        'One lane for each parcel',
        'The number of the parcel is the key. So all scans of one parcel are in the same lane, in order. Each team reads with its own bookmark, tracking within seconds and billing at night. If billing is down for a day, it just goes on from its bookmark. Nobody else notices.',
        5,
        4,
      ],
      [
        'Doubles, late ones, broken ones',
        'Each scan has a number made in the scanner. Billing keeps a notebook of numbers and charges each only once, in the same transaction. Late scans carry their own time. And if one can’t be read at all, it goes to a side table after three tries, so that the lane isn’t blocked. Someone gets a message about it.',
        6,
        5,
      ],
    ],
    looks: [
      letter(
        'One scan',
        'id: hall7-000418\ntype: parcel.loaded\nparcel: 77120\ntime: 20:14:09\nplace: Linz, belt 3',
      ),
      runs('Lane 1:77 77 12 77 12|Lane 2:31 58 31 31 58|Lane 3:40 40 96 40 -', [0]),
      code(
        "BEGIN;\nINSERT INTO seen (scan) VALUES ('hall7-000418');\n-- already there? Then stop here.\nUPDATE bills SET cents = cents + 490\n  WHERE parcel = 77120;\nCOMMIT;",
        [1],
      ),
    ],
    twists: [
      {
        name: 'The hot lane',
        ask: 'One customer sends 200,000 parcels in a night. Since then, one lane is two hours behind.',
        weak: 'We’ll add more lanes.',
        strong:
          'If the parcel number were the key, these would be spread over all lanes. So I’d check if somebody has used the customer as the key. Then more lanes wouldn’t help, because one customer always ends up in the same lane. The key has to be as small as the thing whose order matters: the parcel.',
        at: [2],
        look: columns(
          'Lane 1:204|Lane 2:9|Lane 3:11|Lane 4:8',
          '',
          'thousands of scans that are waiting',
        ),
      },
      {
        name: 'A new team',
        ask: 'A twelfth team wants to predict delays. It needs the scans of the last six months, and we keep them for 14 days.',
        weak: 'Then we have to keep everything for six months from now on.',
        strong:
          'The log is for going on, not for looking up. I’d write all scans to cheap storage as well, from today. The new team reads the old ones there, and then switches over to the log. For the past six months, tracking may still have what they need.',
        at: [2, 3],
        look: columns('Log, 14 days:500|Cheap storage, a year:4400', ' GB'),
      },
      {
        name: 'Seven million old ones',
        ask: 'Billing had a mistake for three days. All scans from these days have to be billed again.',
        weak: 'We’ll turn back the bookmark and let it run.',
        strong:
          'That works for the sums, if billing first throws away its results of these three days. But careful: the same program also sends the invoices. If it runs again, all customers get their mail twice. So the replay runs with mails switched off, into a new table. Then I’d compare, and switch over.',
        at: [2, 4],
        look: table(
          'While replaying,On or off?/Calculate sums,on/Write to a new table,on/Send invoices,off/Charge cards,off',
        ),
      },
    ],
    more: [
      [
        'Why not just a normal queue?',
        'With a queue, a letter is gone once it’s been read. With eleven readers, we’d need eleven queues, and nobody could go back. For one reader and work that only needs to be done, a queue would be simpler, and I’d use it.',
      ],
      [
        'What would you put in a scan?',
        'What happened, to which parcel, where, when, and a number. Not the address of the recipient, because eleven teams don’t need to have that lying around. Whoever needs it can ask the parcel service.',
      ],
      [
        'What would you watch?',
        'For each reader, how old the letter at its bookmark is. Five minutes at tracking is an alarm, five hours at billing is normal. And the number of letters with trouble. It should be zero, and somebody should be bothered if it isn’t.',
      ],
    ],
    sheet: cheat(
      'News for eleven teams',
      'It’s news: Nobody has to say yes|Written down: At the scanner, first|Key: The thing whose order matters|Bookmark: Each reader has one|Doubles: A number and a notebook|Broken ones: Set aside, and ring|Again: Sums yes, mails no',
    ),
    model: sim(
      'keylanes',
      {},
      'No parcel’s news may be read in the wrong order, and no letter may wait for more than 4 seconds.',
      'mixed=0 wait<=4',
    ),
  },
  {
    title: 'One patient, fourteen places',
    brief:
      'We run software for 300 doctors’ practices. A patient’s data is in 14 of our services: appointments, lab, letters, billing, and so on. Last month, somebody changed their name, and got a lab result under the old one. And now the first patient wants to be deleted. Where do we start?',
    aim: 'Do you know who owns a fact? And do you see that “delete everything” is only half of the truth here?',
    asks: [
      [
        'Who’s allowed to change a name?',
        'The front desk, in the appointments program. But the lab and billing also have a field for it.',
        'So three places can change the same fact, and nobody wins. That’s the cause of the wrong name.',
      ],
      [
        'Why do the 14 have copies at all?',
        'The lab has to work even when the rest is down. The others copied it because it was quick.',
        'The lab has a good reason, and will keep its copy. For the others, I’d ask one by one.',
      ],
      [
        'What does the law say about deleting?',
        'Treatment records have to be kept for ten years. Invoices for seven, or longer. We also have to answer the patient within a month.',
        'So we can’t simply delete everything. Some things must go, others must stay, but locked away. That needs a list, made together with a lawyer.',
      ],
      [
        'Where else could the name be?',
        'In backups. In the logs, probably. And a statistics company gets a file each month.',
        'Those are the places that are always forgotten. I’ll add them to the list.',
      ],
    ],
    dials: [
      { name: 'Places with the name', min: 1, max: 40, step: 1, start: 14 },
      { name: 'Name changes a month', min: 1, max: 500, step: 1, start: 60 },
      { name: 'Copies that miss a change, in %', min: 0, max: 20, step: 1, start: 2 },
      { name: 'Deletions a month', min: 0, max: 300, step: 5, start: 5 },
    ],
    math: ([places, changes, miss, gone]) => {
      const wrong = 1 - (1 - miss / 100) ** (places - 1)
      return [
        ['Places to change', n0(places * changes) + ' a month'],
        ['Somewhere, it’s still the old name', per(Math.round(wrong * 1000) / 10)],
        [
          'Patients with two names, each month',
          wrong * changes < 1 ? 'hardly any' : n0(wrong * changes),
        ],
        ['By hand, 10 minutes each', gone ? time(places * gone * 600) + ' a month' : 'nothing to do'],
      ]
    },
    say: ([places, changes, miss]) => {
      const n = (1 - (1 - miss / 100) ** (places - 1)) * changes
      return places === 1
        ? 'One place, one truth. If only the lab could work without a copy.'
        : n < 1
          ? 'Hardly any mistakes. But that depends on every single copy hearing about every single change.'
          : `Even with only ${miss}% that go wrong, ${n0(n) === '1' ? 'about one patient' : `about ${n0(n)} patients`} a month ${n0(n) === '1' ? 'has' : 'have'} two names somewhere. In a lab, that’s dangerous.`
    },
    plan: wire(
      'Front desk:0:0|Patients:1:0|News:2:0|Lab:3:0|Keys:1:1|Billing:2:1|Backups, logs:3:1',
      '0>1 the only one who writes|1>2 “name changed”|2>3 a copy, for itself|4>1 two keys each|1>5 asks when needed|1>6 only locked',
      [1],
    ),
    steps: [
      [
        'One owner for each fact',
        'The name belongs to a new service, Patients, and the front desk is the only place where it’s changed. The fields in the lab and in billing become read-only. A patient gets a number that never changes. From now on, results are matched by this number, and never by name.',
        2,
        1,
      ],
      [
        'Copies only with a reason',
        'The lab keeps its copy, since it has to work alone. It hears about each change as news, and once a night, somebody compares the two lists. Billing doesn’t need a copy: it asks when it prints an invoice. So 14 places become four or five.',
        6,
        5,
      ],
      [
        'Forgetting with a key',
        'Each patient has two keys: one for what may go, one for what has to stay. Everything is locked with one of them, even in the backups. When somebody asks to be forgotten, we throw the first key away. Only two people may still use the second one. After ten years, that one goes, too, and with it everything it opened.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'Fact,Owner,Others may/Name,Patients,read it/Blood values,Lab,read them/Invoice,Billing,read it',
      ),
      letter(
        'News for all who listen',
        'type: patient.renamed\npatient: 40817\nversion: 6\ntime: 09:14:02',
      ),
      table(
        'What,Now,After 10 years/Reminder mails,gone,gone/Treatment,locked,gone/Invoice,locked,gone/In backups,the same,the same',
      ),
    ],
    twists: [
      {
        name: 'The lab was offline',
        ask: 'The lab had no network for a day. During that time, twelve patients changed their names.',
        weak: 'Then somebody has to send them again.',
        strong:
          'The news is still in the log. The lab goes on from its bookmark and catches up. What matters is the version: if news number 5 comes after number 6, it’s ignored. And because I don’t trust any of this blindly, the comparison at night shows whether both lists are the same.',
        at: [2, 3],
        look: runs('News:5 6 7 8 9|Lab:5 - - - 9', [1, 2, 3]),
      },
      {
        name: 'A page with everything',
        ask: 'Doctors want to see everything about a patient on one page. That’s nine questions to nine services now.',
        weak: 'We’ll give the page direct access to all databases.',
        strong:
          'Then all nine databases would be frozen, because the page breaks with each change. I’d build a page of its own that listens to the news and keeps what it needs, ready to read. It may be thrown away and built again anytime. And it’s one more place for the list of deletions.',
        at: [2, 5],
        look: mock(
          'page Patient 40817',
          'h Next visit: Tuesday, 9:30\np Lab: 2 new results\np Letters: 4\np As of 09:14:05',
        ),
      },
      {
        name: 'The statistics company',
        ask: 'The company with the monthly file says: “We’ve deleted the patient.” How do you know?',
        weak: 'They’ve confirmed it, so that’s settled.',
        strong:
          'I can’t know. But I can make sure that it isn’t needed. They don’t need names, only numbers of cases per region and month. If groups with fewer than, say, ten people are left out, nobody can be recognized. What you never send, you’ll never have to call back.',
        at: [1, 6],
        look: table('Region,Visits/Graz,1204/Linz,988/Lech,fewer than 10'),
      },
    ],
    more: [
      [
        'Is locking away the same as deleting?',
        'Not quite. As long as the key exists, the data is there. Once it’s destroyed, nobody can read it, and many see that as deleted. Whether it’s enough in our case is for the lawyer to say. I’d rather ask before than after.',
      ],
      [
        'What if two patients have the same name and birthday?',
        'Then it’s good that we match by number. A program may suggest “these two look alike”, but a person decides whether to merge them. And there has to be a way to split them again.',
      ],
      [
        'What would you do in the first week?',
        'Make the lab match by number instead of name. That’s the mistake that can hurt somebody. All the rest is important, and can wait for a week.',
      ],
    ],
    sheet: cheat(
      'One person, many copies',
      'Each fact: Has one owner|Match: By number, never by name|A copy: Only with a reason|News: With a version, compared at night|Delete: What may go, goes everywhere|The law: What must stay is locked|Forgotten places: Backups, logs, files for others',
    ),
    model: sim(
      'forgetme',
      {},
      'After 30 days at the latest, the address may only be left where the law wants it.',
      'left=0 law=0 day<=30',
    ),
  },
  {
    title: 'Results at eight',
    brief:
      'Once a year, at eight o’clock sharp, 300,000 students want to see their exam results. For the rest of the year, hardly anybody comes. Last year, the page was down until eleven, although we’d doubled the number of servers. This year, the minister will be watching. What do you suggest?',
    aim: 'Do you see that this isn’t about average load? And do you know why it stayed down even when fewer people came?',
    asks: [
      [
        'Do the results change after eight?',
        'No. They’re fixed the evening before.',
        'Then the page can be finished long before anybody asks. That changes everything. We don’t have to calculate anything at eight.',
      ],
      [
        'What did it look like last year?',
        'At eight, everything went red. At nine, we had more servers, and it was still red. At eleven, it suddenly worked.',
        'That’s a jam that feeds itself. The students kept pressing reload, and each time, the login started again from the beginning.',
      ],
      [
        'What’s the slowest part?',
        'The login, we think. It asks a central service of the government that does 400 a second.',
        'Then twice as many servers couldn’t help. They all stood in line in front of the same door.',
      ],
      [
        'Does it have to be eight for all of them?',
        'The minister insists on it. It’s supposed to be fair.',
        'Fair can also mean that everybody gets a place in the line and sees how long it will take. I’d like to discuss that.',
      ],
    ],
    dials: [
      { name: 'Students, in thousands', min: 10, max: 2000, step: 10, start: 300 },
      { name: 'Minutes in which they come', min: 1, max: 120, step: 1, start: 5 },
      { name: 'Logins a second', min: 50, max: 5000, step: 50, start: 400 },
      { name: 'Reloads while waiting', min: 0, max: 20, step: 1, start: 6 },
    ],
    math: ([thousand, minutes, logins, again]) => {
      const n = thousand * 1000,
        come = n / (minutes * 60)
      return [
        ['They come', n0(come) + ' a second'],
        ['With all the reloads', n0(come * (1 + again)) + ' a second'],
        ['Through the login', time(Math.max(n / logins, minutes * 60))],
        [
          'The last one waits',
          n / logins <= minutes * 60 ? 'not at all' : time(n / logins - minutes * 60),
        ],
      ]
    },
    say: ([thousand, minutes, logins, again]) => {
      const n = thousand * 1000,
        come = n / (minutes * 60)
      return come <= logins
        ? 'The login can keep up. Then it’s only about being awake at eight, and having some reserve.'
        : `${n0(come)} a second want to come in, and the door lets ${n0(logins)} through. More servers behind it won’t change a thing. ${again > 2 ? 'And whoever reloads goes through the door again. That’s what kept it jammed until eleven.' : 'So we need a line, or a second door.'}`
    },
    plan: wire(
      'Students:0:0|Waiting page:1:0|Login:2:0|Finished pages:3:0|Shop window:1:1|Night before:3:1',
      '0>1 a place in line|1>2 400 a second|2>3 one file each|0>4 static, for all|5>3 made at 9 pm',
      [1],
    ),
    steps: [
      [
        'Do the work the night before',
        'At nine in the evening, a job makes a finished page for each student, 300,000 small files, and puts them into storage. At eight, nobody asks a database. Whoever’s logged in gets a file. Storage can hand out many thousands of those a second without anyone having to do anything.',
        4,
        3,
      ],
      [
        'A line with a number',
        'The login does 400 a second, and we can’t change that by eight. So there’s a line in front of it. Everybody gets a place and sees it: “148,400 ahead of you, about 6 minutes.” The page is static and updates itself. Whoever reloads keeps their place. So reloading is no longer a reason for the jam.',
        5,
        4,
      ],
      [
        'Start early, and rehearse',
        'Copies are called at seven, not at eight, because nothing can grow within a second. A week before, we send 300,000 made-up students, all at once. And there’s a switch at the door: if something gets stuck, only 100 a second are let in until it’s moving again.',
        6,
        5,
      ],
    ],
    looks: [
      term(
        'at 9 pm',
        '$ make-results --year 2027\n300,000 pages written\n0 failed\nready 10 hours early',
        [1],
      ),
      mock(
        'phone',
        'h You’re number 148,401\np about 6 minutes\np You can close this page. Your place is safe.',
      ),
      runs('Copies:2 40 40 40 6|Time:6:00 7:00 8:00 9:00 noon', [1]),
    ],
    twists: [
      {
        name: 'Fairness',
        ask: 'Somebody has written a script that takes a thousand places in the line.',
        weak: 'We’ll block the address.',
        strong:
          'One place for each student number, no matter how often somebody asks. The places aren’t given out in the order of clicks, either. Everybody who’s there before eight gets one by lot. So it’s no use to be a millisecond faster, and the script has gained nothing.',
        at: [1],
        look: note(
          'Places in line',
          'One per: student number|Before eight: by lot|After eight: at the end|Reload: same place',
        ),
      },
      {
        name: 'It’s stuck again',
        ask: 'It’s 8:04. The login has stopped answering. All the numbers are red. What do you do first?',
        weak: 'Start more copies, and restart the login.',
        strong:
          'I’d close the door halfway: 100 a second instead of 400. Then the login can finish what it has. When it’s answering normally, I’d open up again, 200, 300, 400. More copies would only press harder on the same door. And on the waiting page, there’s an honest sentence about it.',
        at: [1, 2],
        look: runs('Let in:400 100 100 200 400|Login:red! red! ok ok ok', [1], true),
      },
      {
        name: 'The minister’s speech',
        ask: 'At 7:55, the minister says on the radio that the results are already online.',
        weak: 'Nobody could have known that.',
        strong:
          'That’s exactly why I wouldn’t plan for eight sharp. The copies have been awake since seven, and the pages have been finished since last night. Only a switch is missing. I’d make sure that two people are allowed to turn it, and that both of them have practiced it.',
        at: [3, 4],
        look: columns('Expected at eight:1000|Five minutes early:1400', ' a second'),
      },
    ],
    more: [
      [
        'Why didn’t twice as many servers help?',
        'Because the servers weren’t what was missing. All of them waited for the login. More servers meant more requests at the same narrow spot. Before you add anything, find out what everybody’s waiting for.',
      ],
      [
        'Couldn’t you leave out the login?',
        'With a secret link by mail, for example. Then we’d have another narrow spot, since 300,000 mails also need time. But as a second way in, I like it. If one is stuck, the other still works.',
      ],
      [
        'What happens on the other 364 days?',
        'Hardly anything runs. Two small copies and some storage. That’s the nice part about doing this in the cloud: forty copies for four hours cost less than a pizza evening for the team.',
      ],
    ],
    sheet: cheat(
      'Everybody at eight o’clock',
      'First: Can it be finished the night before?|The narrow spot: Find it before adding servers|The line: Visible, with a safe place|Reloading: Must not cost anything|Copies: Awake an hour before|Stuck: Close the door halfway|Rehearsal: With everybody at once',
    ),
    model: sim(
      'staysjam',
      {},
      'It’s jammed, and the cause is long gone. Get it moving again from the door, and send at most 15,000 away.',
      'load>=280 tries>=3 well=1 turned<=15',
    ),
  },
  {
    title: 'Two banks become one',
    brief:
      'Two banks have merged. Together, that’s 60 teams, two ways of doing everything, and 23 clusters. A new service needs 31 days until it’s live, because four departments have to approve it. You’re supposed to lead the new platform team. You have seven people. What happens in the first year?',
    aim: 'Do you treat the teams as customers? And can you be fast in a bank, where rules really are rules?',
    asks: [
      [
        'What takes 31 days?',
        'Nobody has written it down. People say “the approvals”.',
        'I’d follow one service through all 31 days. My guess: an hour of checking, and thirty days of lying around on somebody’s desk.',
      ],
      [
        'What do the four departments check?',
        'Security, network, data protection, costs. They have lists. Some have 60 points on them.',
        'Some of those points can be checked by a program in a second. Then the four can take their time for what’s really new.',
      ],
      [
        'Why 23 clusters?',
        'Some for countries, some for tests, and some because two teams didn’t get along.',
        'Countries are a good reason, since the law may want that. The last one isn’t. I’d ask that question for each of the 23.',
      ],
      [
        'Do the teams have to use the new platform?',
        'The board would like that. What do you think?',
        'I’d prefer not. If it’s good, they’ll come. If we have to force them, we won’t find out that it isn’t.',
      ],
    ],
    dials: [
      { name: 'Teams', min: 2, max: 300, step: 2, start: 60 },
      { name: 'New services a year, per team', min: 1, max: 20, step: 1, start: 3 },
      { name: 'Days until one is live', min: 1, max: 90, step: 1, start: 31 },
      { name: 'Clusters', min: 1, max: 60, step: 1, start: 23 },
    ],
    math: ([teams, fresh, days, clusters]) => [
      ['New services a year', n0(teams * fresh)],
      ['Waiting for approval at any time', n0(Math.max(1, (teams * fresh * days) / 365))],
      ['Days of waiting, all together', n0(teams * fresh * days)],
      ['Care for the clusters by hand', n0(clusters * 9) + ' h a month'],
    ],
    say: ([teams, fresh, days, clusters]) =>
      days <= 2
        ? `${days === 1 ? 'A day' : 'Two days'} from the idea to being live. Now the teams will bring you ideas you’ve never heard before.`
        : clusters * 9 > 300
          ? `${n0(clusters)} clusters by hand are ${n0(clusters * 9)} hours a month. That’s ${n0((clusters * 9) / 130)} of your seven people, and they do nothing else. Before anything else, the clusters have to come from one recipe.`
          : `At any moment, ${many(Math.max(1, Math.round((teams * fresh * days) / 365)), 'service is', 'services are')} waiting for somebody’s signature. That’s what I’d show the board, on a single page.`,
    plan: wire(
      'Teams:0:0|Form:1:0|Guardrails:2:0|Clusters:3:0|People who approve:2:1|Recipe:3:1',
      '0>1 six answers|1>2 finished files|2>3 in, after a second|2>4 only what’s new|5>3 all from one recipe',
      [1, 2],
    ),
    steps: [
      [
        'Follow one, then pave the way',
        'In the first month, we don’t build anything. We go along with three services, day by day, and write down who’s waiting for whom. Then comes a form for the most common case, a normal web service without customer data. Six answers, and everything’s ready. Two teams try it out with us.',
        2,
        1,
      ],
      [
        'Turn lists into guardrails',
        'I sit down with the four departments. Which of your 60 points could a program check? Usually, it’s about 50. They write the rules themselves, we help. At first, the rules only watch. Whatever passes them needs no signature anymore. The people only look at the ten points that need a head.',
        5,
        4,
      ],
      [
        'One recipe for all houses',
        'The clusters are built from one recipe, and updates go out in waves: tests first, then a small country, then the rest. Of the 23, those with a legal reason stay, and so do the ones for tests. For the others, the teams get a room in a shared one. I’d expect nine or ten in the end.',
        6,
        5,
      ],
    ],
    looks: [
      columns('Checking:0.3|Building:2|Lying on a desk:28.7', ' days', 'the 31 days of one service'),
      term(
        'sent by team Cards',
        '$ kubectl apply -f loans.yaml\nError from server (Forbidden): bank-basics\n  loans has no owner. Add a label: team=…\n  see go/owner for an example',
        [2],
      ),
      table(
        'Cluster,Why?,What happens/Austria,the law,stays/Germany,the law,stays/Tests,always,stays/Cards 2,a quarrel,moves in with others',
      ),
    ],
    twists: [
      {
        name: 'The auditor',
        ask: 'The banking authority asks: “Who approved this service?” Your answer is: “A program.”',
        weak: 'We’ll go back to signatures for the important ones.',
        strong:
          'The rule was approved by a person, with name and date, and it’s in a file that anybody can read. The program has applied it to each service, and there’s a line about it every time. I can show the auditor all 180 services of this year and what was checked. With signatures, nobody ever could.',
        at: [2, 4],
        look: term(
          'for the auditor',
          'service   loans 1.4\nrule      bank-basics 12\nwritten   by Data Protection, May 4\nresult    50 of 50, 09:14:02\nchange    approved by a second person',
          [1, 2],
        ),
      },
      {
        name: 'The team that doesn’t want to',
        ask: 'The trading team says: “Your road is too slow for us. We’ll build our own.”',
        weak: 'Everybody has to use the platform. Otherwise it makes no sense.',
        strong:
          'They could be right. Trading counts microseconds, and our road is made for web pages. So they may leave it, but the guardrails apply to them, too. And they look after their own things, at night as well. I’d ask them once a quarter what we could learn from them.',
        at: [0, 1],
        look: branch(
          'Does our road fit?{yes~Use it, we take care of it;no~Build your own{and~Same guardrails;and~You’re on call}}',
        ),
      },
      {
        name: 'All of them at once',
        ask: 'An update of the recipe had a mistake. Nineteen clusters were down at the same time.',
        weak: 'We’ll test updates more thoroughly.',
        strong:
          'That too, but the real mistake was “all at once”. From one recipe, a mistake gets everywhere fast. So updates go out in waves, with a pause and a check in between. The first wave is a cluster in which only we would notice. Then the worst case is one, and not nineteen.',
        at: [3, 5],
        look: runs('Tests:new - - -|Austria:- new - -|Germany:- - new -|Shared:- - - new'),
      },
    ],
    more: [
      [
        'How would you spend the seven people?',
        'Three on the road, two on guardrails together with the departments, two on the clusters. And each of them spends one day a month next to a team, watching. I’d defend that day against everything.',
      ],
      [
        'What would you show the board after a year?',
        'One number: days until a new service is live. From 31 down to two, let’s say. And another one next to it, so that nobody has to worry: how many of the changes caused trouble. It mustn’t have gone up.',
      ],
      [
        'What would you not build?',
        'A portal, in the first year. And nothing that can be bought and isn’t special about us, such as a tool for logs. Seven people for 60 teams means that each thing we build has to be looked after by somebody for years.',
      ],
    ],
    sheet: cheat(
      'A platform in a bank',
      'First: Follow one service through all 31 days|The road: One form, for the most common case|Lists: Become rules that a program checks|People: Look at what’s new|Exceptions: Name, reason, end date|Clusters: One recipe, updates in waves|Success: Days until it’s live, and trouble not up',
    ),
    model: sim(
      'guardrails',
      {},
      'Stop everything risky without stopping anything harmless. Let your rules watch first.',
      'risky=0 wrong=0 stop=1 seen=1',
    ),
  },
  {
    title: 'Ninety services, twelve people',
    brief:
      'We’re a podcast app with 400,000 listeners. We have twelve developers and 90 services. The bill has doubled within a year, the start page takes four seconds, and since our architect left, nobody really knows why. We’ve got money for eight months. Please be honest.',
    aim: 'Do you dare to say that less would be more? And do you do the math before you say it?',
    asks: [
      [
        'What does the bill consist of?',
        '$38,000 a month. We only see the total. Someone said something about logs.',
        'So the first job is to put a name on each dollar. Without that, we’d only be guessing.',
      ],
      [
        'What happens when the start page is opened?',
        'It calls a service, which calls others. We’ve never drawn it.',
        'One trace would show it. I’d expect stairs: many short calls, one after the other.',
      ],
      [
        'How many services does a normal change touch?',
        'Usually four or five. Then we have to release them in the right order.',
        'Those four or five aren’t separate services. They’re one program that’s been spread over the network.',
      ],
      [
        'Which parts really are different?',
        'Converting the audio files. That needs a lot of computing power, and only when somebody uploads something.',
        'That one stays by itself. For the rest, I don’t see a reason yet.',
      ],
    ],
    dials: [
      { name: 'Services', min: 1, max: 300, step: 1, start: 90 },
      { name: 'Developers', min: 1, max: 100, step: 1, start: 12 },
      { name: 'Bill in thousands of dollars', min: 1, max: 200, step: 1, start: 38 },
      { name: 'Listeners in thousands', min: 10, max: 5000, step: 10, start: 400 },
    ],
    math: ([services, people, bill, listeners]) => [
      ['Services for each developer', (services / people).toFixed(1).replace('.0', '')],
      [
        'Care, an hour a week for each',
        per(Math.min(100, Math.round((100 * services) / (people * 35)))) + ' of all working time',
      ],
      ['One listener costs', ((bill * 100) / listeners).toFixed(1).replace('.0', '') + ' cents a month'],
      ['In eight months', money(bill * 8000)],
    ],
    say: ([services, people, bill, listeners]) => {
      const each = services / people
      return each > 3
        ? `${each.toFixed(1)} services for each person. ${services >= people * 35 ? 'All they can do is keep them alive.' : `Just keeping them up to date takes ${per(Math.round((100 * services) / (people * 35)))} of everybody’s time.`} And each listener costs ${((bill * 100) / listeners).toFixed(1).replace('.0', '')} cents a month. I’d ask what one of them brings in.`
        : services <= 5
          ? 'That’s a size a small team can keep in their heads. Whoever’s new understands it in a week.'
          : 'One to three services per person is a lot, but it can be done, if they’re really separate.'
    },
    plan: wire(
      'Listeners:0:0|One program:1:0|Rented database:2:0|Audio storage:0:1|Queue:2:1|Converter:1:1',
      '0>1 start page|1>2 one question|0>3 the episodes|1>4 new upload|4>5 when there’s work|5>3 finished files',
      [1],
    ),
    steps: [
      [
        'One week of looking',
        'Before anything is moved, three things are measured. Traces of the start page, one percent of them and all the slow ones. A label with an owner on everything that costs money. And a table that shows which services were always changed together. After this week, we no longer talk about feelings.',
        4,
        3,
      ],
      [
        'Bring together what belongs together',
        'What’s always changed together moves into one program, group by group, starting with the start page. If the start page makes 23 calls over the network today, they become 23 calls inside one program, or a single question to the database. Every week, another group. Nothing is rewritten. The code moves, and the network in between disappears.',
        5,
        4,
      ],
      [
        'Let the one thing that’s different be different',
        'The converter stays separate. It gets its work from a queue, runs only when somebody uploads something, and costs nothing for the rest of the time. The database is run by somebody else. In the end, there are two programs and a queue, and twelve people who know how it works.',
        6,
        6,
      ],
    ],
    looks: [
      columns('Empty rooms:17|At work:9|Unread logs:8|No owner:4', 'k', 'where $38,000 a month go'),
      runs('Before:a b c d e|After:all - - - -', [0]),
      columns('Today:38|After a month:21|After five:9', 'k', 'the bill in thousands of dollars'),
    ],
    twists: [
      {
        name: 'The pride of the team',
        ask: 'Two of your best people built these services. They say: “One program? That’s a step back into 2005.”',
        weak: 'That’s been decided, and they’ll get used to it.',
        strong:
          'I’d show them the table: 64% of all changes touched four services or more. They’ve seen that every week, better than I have. And I’d ask them to draw the rooms inside the new program, with walls that a check keeps an eye on. That’s the hard part, and they’re the best ones for it. If one of the rooms ever has to move out, the door’s already there.',
        at: [1],
        look: columns(
          'One service:14|Two or three:22|Four or more:64',
          '%',
          'how many services one change touched',
        ),
      },
      {
        name: 'A famous guest',
        ask: 'Next Friday, an episode with a very famous guest comes out. Ten times the listeners. And you’re in the middle of moving.',
        weak: 'We’ll stop everything and buy more servers.',
        strong:
          'The episodes come from storage and through a delivery network, so they don’t bother us. The start page is the same for nearly everybody, so it’s kept for a minute and handed out as it is. We don’t move anything from Wednesday on. And on Tuesday, we rehearse with ten times the load.',
        at: [0, 1, 3],
        look: table(
          'Day,What happens/Monday,the last move/Tuesday,a rehearsal/Wednesday,no more changes/Friday,the famous guest',
        ),
      },
      {
        name: 'And if we grow?',
        ask: 'An investor asks: “What if you have four million listeners in two years? Won’t you have to rebuild everything?”',
        weak: 'No, one program can do anything.',
        strong:
          'Ten times as many listeners need more copies of the same program. That’s one number in a file. It gets tight in another place: when we have four teams that wait for each other. At that point, we’ll cut out one room. We’d know when, because we’re measuring how long a finished change has to wait.',
        at: [1, 2],
        look: note(
          'We’d think again',
          'Listeners: copies, no cut|Teams: at four or more|Waiting: over two days|First room out: search',
        ),
      },
    ],
    more: [
      [
        'What would you do on the very first day?',
        'Turn off what has no owner. Not delete it, turn it off, and write down when. If nobody calls within two weeks, it’s gone. That’s $4,000 a month, and takes an afternoon.',
      ],
      [
        'Was the architect wrong?',
        'I wouldn’t say so. Perhaps there were supposed to be 80 developers by now. The plan fit a company that never came. So I’d ask about our situation today, and not who’s to blame.',
      ],
      [
        'How do you explain this to the investors?',
        'With two numbers: the bill goes from $38,000 to about $9,000, and a change that used to take five releases takes one. The money lasts a month or two longer, and in that time, the team can finally build something for the listeners.',
      ],
    ],
    sheet: cheat(
      'Too many services',
      'First: Measure for a week|Each dollar: Gets an owner|Always changed together: Belongs together|Different: Stays separate, with a queue|No owner: Turn it off, wait, delete|Later: Say at which number you’d cut again|Tone: Nobody was stupid',
    ),
    model: sim(
      'needany',
      {},
      'You’re the start-up with eight people. Leave at least 96% of the week for real work.',
      'start>=96',
    ),
  },
]

export const cases = nice(all)
