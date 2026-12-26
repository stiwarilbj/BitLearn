import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, code, columns, mock, note, sim, term, wire } from '../read/model.ts'

const time = (s: number) =>
  s < 0.95
    ? n0(Math.max(1, s * 1000)) + ' ms'
    : s < 90
      ? (s < 10 ? s.toFixed(1).replace('.0', '') : n0(s)) + ' s'
      : s < 5400
        ? n0(s / 60) + ' min'
        : s < 172800
          ? n0(s / 3600) + ' h'
          : n0(s / 86400) + ' days'
const tera = (gb: number) =>
  gb < 1
    ? n0(Math.max(1, gb * 1000)) + ' MB'
    : gb < 1000
      ? n0(gb) + ' GB'
      : gb < 1e6
        ? (gb / 1000).toFixed(gb < 1e4 ? 1 : 0).replace('.0', '') + ' TB'
        : (gb / 1e6).toFixed(1).replace('.0', '') + ' PB'

// Ten interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
// The prices are the round numbers from the course.
const all: Case[] = [
  {
    title: 'The line on opening night',
    brief:
      'A theater sells its tickets online. Four times a year, on a Saturday at 9 am, the new program goes on sale, and everybody comes at once. On the other days, hardly anybody does. Everything runs on one computer next to the costumes. It falls over every time. What would you rent?',
    aim: 'Do you rent for the one morning, and not for the whole year?',
    asks: [
      [
        'How many people come at 9 am, and how many on a normal day?',
        'Eight thousand within the first few minutes. On a normal Tuesday, perhaps thirty at the same time.',
        'So the difference is a factor of over 200. No single size fits both. I’d keep something small for the year and add a lot for one morning.',
      ],
      [
        'Do you know the day in advance?',
        'Of course. It’s printed in the booklet, months before.',
        'Then nothing has to be guessed or grow by itself. A calendar can start the machines half an hour before, and send them home at noon.',
      ],
      [
        'What’s on that computer besides the shop?',
        'The list of seats, the posters as pictures, and a folder called “important” that nobody dares to open.',
        'The seats belong in a database of their own, the posters in object storage. Only then may a machine disappear without taking something along.',
      ],
      [
        'What happens today when it falls over?',
        'People call. Our two colleagues at the box office then sell by phone, and some seats twice.',
        'So there has to be one place that decides who gets a seat, for the website and for the box office. More machines alone would only sell twice faster.',
      ],
    ],
    dials: [
      { name: 'People at 9 am', min: 500, max: 50000, step: 500, start: 8000 },
      { name: 'People one machine can handle', min: 50, max: 2000, step: 50, start: 400 },
      { name: 'Sale mornings a year', min: 1, max: 60, step: 1, start: 4 },
    ],
    math: ([people, each, days]) => {
      const m = Math.ceil(people / each)
      return [
        ['Machines at 9 am', n0(m)],
        ['Rented for the mornings', money(m * 4 * 0.2 * days) + ' a year'],
        ['Rented all year', money(m * 8760 * 0.2)],
        ['Of the year, they’d be bored', per(Math.min(99.9, 100 * (1 - (days * 4) / 8760)))],
      ]
    },
    say: ([people, each, days]) => {
      const m = Math.ceil(people / each)
      return m <= 2
        ? 'Two machines are enough even at 9 am. Then I wouldn’t build anything clever. I’d leave both of them on.'
        : days > 40
          ? `${days} mornings a year is nearly every week. For the machines, renting by the hour still pays off. But now it has to happen by itself, without anybody thinking of it.`
          : `${n0(m)} machines for four hours cost ${money(m * 4 * 0.2)}. All year, it would be ${money(m * 8760 * 0.2)}. That’s why I’d rent them for the morning and give them back at noon.`
    },
    plan: wire(
      'Visitors:0:0|Front door:1:0|Shop machines:2:0|Seats:3:0|Calendar:2:1|Image:1:1|Posters:0:1',
      '0>1 9 am|1>2 Whoever’s free|2>3 Is it still free?|4>2 At 8:30, 20 more|5>4 Dressed already|0>6 Pictures',
      [3],
    ),
    steps: [
      [
        'Take apart what’s stuck together',
        'Two small machines run the shop all year, behind a front door that splits the visitors. The seats live in a database of their own, and it alone decides who gets which one. The box office asks the same database. Now a machine can break without anybody losing a ticket.',
        4,
        3,
      ],
      [
        'A morning in the calendar',
        'At 8:30 on sale day, a calendar starts 20 more machines from an image that has everything in it: updates, language, program. So they’re ready within half a minute. At noon, they’re deleted. Nobody has to remember to do it.',
        6,
        5,
      ],
      [
        'Posters come from somewhere else',
        'The pictures move to object storage and are fetched from there directly. Eight thousand people times ten posters no longer bother the shop. And if a machine is deleted, no poster disappears with it.',
        7,
        6,
      ],
    ],
    looks: [
      note('Who keeps what?', 'Shop machines: nothing|Database: every seat|Storage: every poster'),
      term(
        'saturday',
        '$ machines --count\n08:00    2\n08:30   22   from image march-3\n08:31   22   all ready\n12:00    2',
        [2],
      ),
      mock(
        'phone Theater',
        'h Spring program\npic The Seagull\nrow Saturday, 7:30 pm | 14 left\nmain Choose seats',
      ),
    ],
    twists: [
      {
        name: 'Quick, and then slow',
        ask: 'In the rehearsal, everything’s fast for ten minutes. Then each page takes five seconds, although nobody else has come.',
        weak: 'Then we’ll take twice as many.',
        strong:
          'That sounds like small machines with a savings account. They may sprint until their credits are used up, and then they walk. For four hours of full work, they’re the wrong kind. I’d take ordinary ones for the morning. It costs a few dollars more.',
        at: [2],
        look: columns('First 10 min:100|Afterward:20', '%', 'of a core, for each machine'),
      },
      {
        name: 'Sold out',
        ask: 'At 8:30, the provider says: “This size isn’t available at the moment.” You get six machines and not 20.',
        weak: 'That can’t happen. The cloud is endless.',
        strong:
          'It’s a house with shelves, and they can be empty. I’d allow three different sizes in two houses, and start at 7:30, so there’s time to react. If it stays tight, a simple waiting page lets people in bit by bit.',
        at: [2, 4],
        look: term(
          '7:31 am',
          'size M, house A     6 of 20\nsize M, house B     9 of 14\nsize L, house B     5 of  5\nready              20 of 20',
          [3],
        ),
      },
      {
        name: 'The photos from the premiere',
        ask: 'On Friday, a colleague uploads 200 photos of the premiere. On Saturday at noon, they’re gone.',
        weak: 'The colleague should have made a copy.',
        strong:
          'The upload ended up on the disk of one of the machines, and that was deleted. It’s my mistake and not theirs. Uploads go straight into the storage. A machine that can be deleted at any time must never be the only place for anything.',
        at: [2, 6],
        look: note('After noon', 'Machine 7: deleted|Its disk: deleted, too|Storage: 200 photos'),
      },
    ],
    more: [
      [
        'Why not simply buy a really big computer?',
        'It would have to be big enough for four mornings a year, and it’d be bored on the other 361 days. It could still break, too, probably at 9:02. Two small ones and a calendar are cheaper and survive more.',
      ],
      [
        'How do you know that 20 are enough?',
        'I don’t, until I’ve tried it. A week before, I’d have a program play 8,000 visitors, on a Tuesday evening. That costs an hour of 20 machines, about four dollars. After the first real sale, I’d correct the number.',
      ],
      [
        'We’re a theater. Does anybody here have to understand all this?',
        'That’s the best question of the day. There are services that do nothing but sell tickets. If one of them can do what you need, take it. I’d only build it myself if your rules for season tickets are really special.',
      ],
    ],
    sheet: cheat(
      'A crowd four times a year',
      'Known day: A calendar, not a guess|Small: All year, two of them|Many: For hours, from a finished image|Nothing important: On a machine that gets deleted|One place: Decides who gets a seat|Sold out: Several sizes, start early|First: Is there a service for it?',
    ),
    model: sim(
      'baked',
      {},
      'It’s opening night. A new machine should be ready within 30 seconds, with updates that are at most 3 days old. The password stays out of it.',
      'ready<=30 leaked=0 stale<=3',
    ),
  },
  {
    title: 'An X-ray, no matter what',
    brief:
      'Three small hospitals want to keep their X-rays in the cloud from now on. The disks in the basement are full. A surgeon standing at the table needs the picture within two seconds. And it has to be there even if something breaks. Where do you put it?',
    aim: 'Do you think in houses and cities, and about the way in between?',
    asks: [
      [
        'Which pictures does a surgeon need so urgently?',
        'Almost always the ones from the last few days. Rarely, one from years ago for comparison.',
        'Then the last two weeks belong in the hospital itself. The cloud holds everything, and the box on site holds what can’t wait.',
      ],
      [
        'What’s worse: waiting for ten minutes, or losing a picture?',
        'Losing one is out of the question. Ten minutes are bad during an operation, and otherwise bearable.',
        'So the copy has to be complete before the original is deleted. And for the ten minutes, I need a second way that doesn’t depend on the internet.',
      ],
      [
        'Are the pictures allowed to leave the country?',
        'No. Our lawyer is quite clear about that.',
        'Then I first look at which cities there are within the country. If there’s only one, the second copy has to go somewhere else, for example to a second provider.',
      ],
      [
        'How are the hospitals connected?',
        'One fiber line each. It’s fast. Last fall, an excavator cut one, for nine hours.',
        'Nine hours without X-rays would close the operating rooms. That settles the box in the hospital. A second line over the mobile network would be cheap and good to have.',
      ],
    ],
    dials: [
      { name: 'X-rays a day', min: 100, max: 20000, step: 100, start: 2400 },
      { name: 'Size of one', min: 5, max: 500, step: 5, start: 60, unit: ' MB' },
      { name: 'Way to the cloud', min: 50, max: 6000, step: 50, start: 600, unit: ' km' },
    ],
    math: ([many, mb, km]) => [
      ['One trip there and back', n0(Math.max(1, km / 100)) + ' ms'],
      ['Opening one, at 500 Mbit/s', time((mb * 8) / 500 + (km / 100) * 0.006)],
      ['New data', tera((many * mb) / 1000) + ' a day'],
      ['Two weeks in the hospital', tera((many * mb * 14) / 1000)],
    ],
    say: ([many, mb, km]) => {
      const s = (mb * 8) / 500 + (km / 100) * 0.006
      return s <= 2
        ? `About ${time(s)} for one picture, straight from the cloud. It would even work without a box in the hospital, as long as the line’s alive. So the box is for the excavator, and only a little for speed.`
        : `${time(s)} for one picture, and most of it isn’t the distance. It’s the size. ${mb > 200 ? 'A preview has to come first, and the rest afterward.' : 'What was taken today should be in the building.'} ${many > 10000 ? 'And with this many a day, I’d check whether the line can carry them at all.' : ''}`.trim()
    },
    plan: wire(
      'X-ray machine:0:0|Box in the hospital:1:0|Surgeon:1:1|City one, three houses:2:0|List of pictures:2:1|City two:3:0|Test:3:1',
      '0>1 New picture|2>1 Last two weeks|1>3 Encrypted|3>4 What is where|3>5 Minutes later|5>6 Once a month',
      [1],
    ),
    steps: [
      [
        'First into the building',
        'A small box in each hospital takes every new picture and keeps it for two weeks. The surgeon opens it from there, in under a second. That works even if the internet is gone.',
        3,
        2,
      ],
      [
        'Then to a city with three houses',
        'The box sends each picture on, encrypted. The storage there spreads it over three houses, so one of them may go dark without anybody noticing. Only when the city says “I have it” may the box delete its own copy, at the earliest after two weeks.',
        5,
        4,
      ],
      [
        'A second city, and somebody who checks',
        'A few minutes later, each picture is also in a second city within the country. And once a month, a program picks 50 at random, opens them there and compares them. A copy that nobody has ever opened is only a hope.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'page Room 2',
        'h Knee, left\npic Taken 40 minutes ago\nok From the box in the building, 0.4 s',
      ),
      note(
        'Picture 88120',
        'House A: there|House B: there|House C: there|In the hospital: until May 14',
      ),
      term(
        'monthly check',
        '$ compare --city two --pick 50\n49 the same\n 1 missing: 87002, on its way for 3 min\n\nslowest copy this month   6 min',
        [2],
      ),
    ],
    twists: [
      {
        name: 'An excavator at 3 am',
        ask: 'The line is cut. At 3:20 am, an accident comes in. The old pictures of that person are from 2019.',
        weak: 'Then you have to do without the old ones.',
        strong:
          'The new pictures work, because the box is in the building. For the old ones, the second line over the mobile network is enough: one picture of 60 MB takes ten to twenty seconds there. While it’s cut, new pictures wait in the box, and it’s big enough for a week.',
        at: [1, 3],
        look: mock(
          'page Room 2',
          'alert Main line down since 2:47 am\nrow Today’s pictures | at once\nrow Older ones | about 15 s\nbar 9 | Waiting to be sent',
        ),
      },
      {
        name: 'A house goes dark',
        ask: 'One of the three houses in city one fails. The list of pictures lived only there.',
        weak: 'The pictures are safe in the other two. So nothing has happened.',
        strong:
          'They’re safe, and nobody can find them. The list belongs in at least two houses as well, with an understudy that takes over by itself. I’d go through each part and ask: which house is it in, and what if that’s the one?',
        at: [4],
        look: note('Where is it?', 'Pictures: A, B and C|List: only A|Keys: A, B and C'),
      },
      {
        name: 'No second city',
        ask: 'It turns out that the provider has only one city in the country.',
        weak: 'Then we’ll take the one across the border. Nobody will notice.',
        strong:
          'The lawyer will. The three houses already cover fire and power cuts. Against a mistake in the whole city, I’d put the second copy with another provider in the country, or on disks in one of the other hospitals. It doesn’t have to be fast. It only has to be complete.',
        at: [5],
        look: note('Second copy', 'Fast: no|Complete: yes|In the country: yes|Same provider: no'),
      },
    ],
    more: [
      [
        'Why not leave everything in the hospital?',
        'You could. Then you’d buy disks every two years, and a fire would take both the pictures and the copy. The cloud is the safe place for all of it, and the hospital is the quick place for the last two weeks.',
      ],
      [
        'What would you test first?',
        'Pull the plug. On a quiet Sunday, I’d disconnect one hospital from the internet for two hours and have somebody open pictures. Afterward, everybody knows what works, and the box has shown that it catches up.',
      ],
      [
        'Is that legal, with patient data?',
        'That’s for your lawyer to decide, not me. What I can contribute: encrypted on the way and on the shelf, the keys with you, no copy outside the country, and a diary of who opened which picture.',
      ],
    ],
    sheet: cheat(
      'Has to be there',
      'Urgent: In the building, for two weeks|Complete: In a city with three houses|Second city: Against mistakes in the whole city|Delete: Only after “I have it”|Every part: Which house, and what if it’s that one?|Check: Open 50 copies each month|Size: Usually worse than distance',
    ),
    model: sim(
      'standby',
      {},
      'For a hospital, half an hour is too long. Be back within 20 minutes, lose at most a minute, and pay at most $1,100 a month.',
      'down<=20 lost<=1 month<=1100',
    ),
  },
  {
    title: 'Two hundred years of newspapers',
    brief:
      'A state archive has scanned old newspapers since 1998. There are 40 million pages now, on hard disks in moving boxes. Anybody should be able to search and read them on the web. Hardly any page is ever read, but nobody knows which one it’ll be. Where do you put all of that, and what will it cost?',
    aim: 'Do you give each file the shelf that fits how it’s used?',
    asks: [
      [
        'What does a scan look like?',
        'One file for each page, 8 megabytes, in the best quality. We never want to scan again.',
        'So there’s the master, which must never get lost, and something people read, which can be small. Those are two different files with two different shelves.',
      ],
      [
        'How do people search?',
        'By newspaper and date. And they’d love to search for words, for example the name of their village.',
        'The storage itself can only look for the beginning of a name. So the name has to start with paper and date, and for the words I need a separate list.',
      ],
      [
        'How often is a page read?',
        'One in a hundred, each month. After an article about a shipwreck, that one page was read 90,000 times.',
        'Then all the masters can lie in the cellar. The small versions stay at the front, and for the shipwreck there’s a cache in front of them.',
      ],
      [
        'Do new pages still come in?',
        'Five hundred a day, from three scanners. The connection in the attic is lousy.',
        'I’d upload in pieces that can be repeated one at a time. And I’d compare a fingerprint before anybody throws the original in the box.',
      ],
    ],
    dials: [
      { name: 'Pages, in millions', min: 1, max: 200, step: 1, start: 40 },
      { name: 'Size of a master', min: 1, max: 50, step: 1, start: 8, unit: ' MB' },
      { name: 'Size of the reading version', min: 50, max: 2000, step: 50, start: 200, unit: ' kB' },
    ],
    math: ([million, mb, kb]) => {
      const masters = million * 1000 * mb,
        small = million * kb
      return [
        ['Masters', tera(masters)],
        ['Reading versions', tera(small)],
        ['Everything at the front', money(((masters + small) / 1000) * 23) + ' a month'],
        ['Masters in the cellar', money(masters / 1000 + (small / 1000) * 23) + ' a month'],
      ]
    },
    say: ([million, mb, kb]) => {
      const masters = million * 1000 * mb,
        small = million * kb,
        front = ((masters + small) / 1000) * 23,
        apart = masters / 1000 + (small / 1000) * 23
      return small > masters / 4
        ? 'The reading version is almost as large as the master. Then it’s not worth much. I’d make it smaller before I talk about shelves.'
        : `${money(front)} a month if everything’s at the front, and ${money(apart)} if the masters go to the cellar. Nobody will notice the difference, because people only ever open the small version.`
    },
    plan: wire(
      'Scanner:0:0|New scans:1:0|Helper:2:0|Masters, cellar:1:1|Reading versions:3:0|List of words:2:1|Reader:3:1',
      '0>1 In pieces|1>2 There’s a new one|1>3 After a week|2>4 200 kB|2>5 Paper, date, words|6>4 Opens at once',
      [3, 4],
    ),
    steps: [
      [
        'Up from the attic',
        'The scanner sends each page in pieces and repeats only what got lost. Its name starts with the paper and the date. As soon as a page is complete, a helper gets a message and goes to work.',
        3,
        2,
      ],
      [
        'Two files, two shelves',
        'The helper makes a reading version of 200 kilobytes. It stays at the front and opens at once. After a week, a rule moves the master into the cellar, where a terabyte costs a dollar a month. Fetching it takes half a day, and that’s fine.',
        5,
        4,
      ],
      [
        'Find the village',
        'The helper also reads the letters on the page and writes the words into a list, together with paper, date and page. The reader searches the list and gets a link to the small version. The storage never has to be searched.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'new scans',
        '$ list alpen/1923-04-\nalpen/1923-04-11/p01\nalpen/1923-04-11/p02\nalpen/1923-04-12/p01',
      ),
      columns('By the door:23|Back room:12|Cellar:1', ' dollars', 'a terabyte, for a month'),
      mock(
        'page Newspapers',
        'field Search | Hallstatt flood\nrow Alpenbote, April 12, 1923 | page 3\nrow Alpenbote, June 2, 1954 | page 1\nquiet 212 pages, 0.3 s',
      ),
    ],
    twists: [
      {
        name: 'Everything has a new name',
        ask: 'A well-meant program renamed 90,000 files overnight and overwrote half of them with empty ones.',
        weak: 'There are copies in three houses. We’ll take one of those.',
        strong:
          'All three copies are empty now, because they’ve faithfully copied the mistake. What helps is keeping old versions. Then the full page is still underneath, and a list of last night’s changes brings it back. From now on, no program may overwrite masters, only add new ones.',
        at: [1, 3],
        look: term(
          'one page',
          'version 2   today 03:12      0 kB\nversion 1   2009-05-02   8,140 kB\n\n$ remove --version 2\nversion 1 is on top again',
          [1],
        ),
      },
      {
        name: 'The whole 1920s, please',
        ask: 'A university wants the masters of ten years for its research, 30 terabytes. By Monday.',
        weak: 'We’ll put up a link. They can download it.',
        strong:
          'First, the cellar needs half a day and about $750 to bring them up. Then sending out 30 terabytes costs around $2,700, at 9 cents a gigabyte. It’s better the other way around: the university’s program comes to the data and runs on a machine in the same city. Only the result travels.',
        at: [3],
        look: note('30 TB', 'From the cellar: $750|Out of the cloud: $2,700|Program comes here: $40'),
      },
      {
        name: 'This page has to go',
        ask: 'A court decides that one page from 1961 may no longer be shown.',
        weak: 'I’ll delete the file.',
        strong:
          'It’s in more places than one: small version, list of words, caches close to the readers, and old versions. So there has to be a program that knows all of them. The master may perhaps stay under lock. That’s for the court to say, and I’d ask before deleting it.',
        at: [4, 5],
        look: mock(
          'card',
          'h Page 88-1961\ncheck *Reading version\ncheck *List of words\ncheck *Caches\ncheck Master: ask the court',
        ),
      },
    ],
    more: [
      [
        'Why not a database for the pages?',
        'A database is good at changing a little bit in the middle and at searching. A scan never changes, and nobody looks for its bytes. It would only cost more there. The list of words, that’s something for a database.',
      ],
      [
        'What if the provider loses a file?',
        'They spread each file over several houses, with spare pieces, so that it practically never happens. Mistakes by people and programs are far more likely. Against those, there are old versions and a second account that nobody can delete from.',
      ],
      [
        'What would you do first, with only one week?',
        'Get the disks out of the moving boxes. Upload the masters, compare fingerprints, turn on old versions. No website, no search. After that, at least nothing can get lost anymore.',
      ],
    ],
    sheet: cheat(
      'A lot that’s hardly ever read',
      'Two files: A master and a reading version|Shelf: By how fast it’s needed|Name: What people search by comes first|Words: In a list, not in the storage|Mistakes: Old versions, no overwriting|Fetching: Costs time and money, ask before|Large research: Program goes to the data',
    ),
    model: sim(
      'spares',
      {},
      'The archive has to save. Turn off a house and keep the page, using at most one and a half times its space.',
      'alive=1 dark>=1 space<=1.5',
    ),
  },
  {
    title: 'Sixty bakeries, four in the morning',
    brief:
      'A chain with sixty bakeries. The branches order until 3 am, and at 4 am, the ovens get their list. The program runs in containers, and nobody quite knows how. Last Friday, somebody rolled out a new version at 2 am. At 4 am, there was no list. Make sure that it doesn’t happen again.',
    aim: 'Do you say what should be running, and let the system take care of it?',
    asks: [
      [
        'What exactly happened on Friday?',
        'The new version started, crashed, started, crashed. All of them at the same time. The old one was gone by then.',
        'So two things were missing: a check whether a new box works before an old one leaves, and a pause as soon as the first one doesn’t.',
      ],
      [
        'Why at 2 am?',
        'Because that’s when nobody’s working. We thought that was careful.',
        'It’s the time when nobody can help, two hours before it counts. If the change can’t hurt anybody, it can take place at 10 am, with coffee.',
      ],
      [
        'What does the program need while it’s running?',
        'Four hundred megabytes, normally. Before Easter, more. How much more, nobody knows.',
        'I’d measure that first. If the limit is too low, the box gets killed on exactly the busiest night.',
      ],
      [
        'What happens if the list is made twice?',
        'Then there are 12,000 rolls instead of 6,000. That happened in 2023.',
        'Then the list needs a number for each day. Whoever comes second with the same number finds out that it already exists, and does nothing.',
      ],
    ],
    dials: [
      { name: 'Boxes', min: 2, max: 80, step: 1, start: 24 },
      { name: 'Memory for each', min: 100, max: 4000, step: 50, start: 500, unit: ' MB' },
      { name: 'Memory of a machine', min: 4, max: 64, step: 4, start: 16, unit: ' GB' },
    ],
    math: ([boxes, mb, gb]) => {
      const fit = Math.floor((gb * 1000 - 1000) / mb),
        need = Math.ceil(boxes / Math.max(1, fit))
      return [
        ['Boxes on one machine', fit < 1 ? 'none' : n0(fit)],
        ['Machines needed', fit < 1 ? 'larger ones' : n0(need)],
        ['With one to spare', fit < 1 ? 'larger ones' : n0(need + 1)],
        ['Memory in use then', fit < 1 ? '0%' : per((100 * boxes * mb) / ((need + 1) * gb * 1000))],
      ]
    },
    say: ([boxes, mb, gb]) => {
      const fit = Math.floor((gb * 1000 - 1000) / mb),
        need = Math.ceil(boxes / Math.max(1, fit))
      return fit < 1
        ? 'Not a single box fits on this machine. Whatever I want then, nothing will start. I’d either look at the memory or take larger machines.'
        : need === 1
          ? `All ${boxes} fit on one machine. It would be cheap, and if it breaks, everything’s gone. So I’d take two, although one would be enough.`
          : `${need} machines are enough, and I’d take ${need + 1}. If one fails at 3:55, its ${Math.min(fit, boxes)} boxes find a place on the others without anybody getting up.`
    },
    plan: wire(
      'Branches:0:0|Fixed door:1:0|Order boxes:2:0|Orders:3:0|Six of version 42, please:2:1|Shelf of images:1:1|List for the ovens:3:1',
      '0>1 Until 3 am|1>2 Only who’s ready|2>3 Write it down|4>2 Keep it that way|5>4 Fetch version 42|3>6 4 am, once',
      [4],
    ),
    steps: [
      [
        'A door that only knows who’s ready',
        'The branches talk to a fixed address. Behind it, there are six boxes that come and go. Each of them has to answer the question “Can you take orders?”, and only then does it get any. The orders themselves are in a database, so no box is important.',
        4,
        3,
      ],
      [
        'Say what you want',
        'In a file, it says: six boxes of version 42, 400 megabytes reserved, 800 at most. Somebody keeps comparing that with reality. If a box or a machine fails, a new one starts. A new version replaces one box at a time and stops if the first isn’t ready.',
        6,
        5,
      ],
      [
        'The list, exactly once',
        'At 4 am, a job makes the list for the ovens, starts again after a failure, and writes it down under today’s date. If the date’s already there, it goes home. And if there’s no list at 4:05, somebody’s phone rings.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'boxes',
        'name       ready   restarts   age\norders-1   yes     0          3d\norders-2   yes     0          3d\norders-3   no      0          4s\norders-4   yes     1          3d',
        [3],
      ),
      code(
        'copies: 6\nimage: orders:42\nready: GET /ready\nmemory:\n  reserved: 400 MB\n  at most: 800 MB\nreplace: one at a time',
        [0, 6],
      ),
      mock(
        'card',
        'h Wednesday, 4:00 am\nrow Rolls | 6,120\nrow Rye bread | 840\nrow Croissants | 2,300\nok Made once, at 4:00:07',
      ),
    ],
    twists: [
      {
        name: 'Stuck at one of six',
        ask: 'You roll out version 43. It says “1 of 6”, and then nothing happens for ten minutes. Is that bad?',
        weak: 'I’ll delete the old boxes, so there’s space for the new ones.',
        strong:
          'It’s the best thing that could have happened. The new box isn’t ready, so the others stay, and the branches don’t notice anything. I’d read its diary, find the missing setting, and go back to 42 for now. Deleting the old ones would be last Friday again.',
        at: [2, 4],
        look: term(
          'roll out 43',
          'version 42   5 ready\nversion 43   0 ready, 1 starting\n\n$ diary orders-43\n! setting OVEN_LIST is missing\n\n$ back to 42',
          [1],
        ),
      },
      {
        name: 'The night before Easter',
        ask: 'Three times as many orders. One box after another disappears, with the reason “out of memory”.',
        weak: 'We’ll remove the limit. Then nobody gets killed.',
        strong:
          'Without a limit, a single box can eat the machine empty and take the others along. I’d raise it to what I measured last year, and take more boxes for that week. And I’d look at why one needs so much: maybe it loads all sixty branches at once instead of one at a time.',
        at: [2],
        look: columns('Normal:400|Easter:1100|Limit:800', ' MB', 'one box'),
      },
      {
        name: 'Two lists',
        ask: 'The machine with the job dies at 4:00:05. The job starts anew on another one. Did the first one get finished?',
        weak: 'Probably not, it only had five seconds.',
        strong:
          'I don’t want to have to guess. The job writes the list and today’s date in one go. If it starts again and finds the date, the first one was finished. If not, it does everything from the beginning. In both cases, there’s one list.',
        at: [3, 6],
        look: note(
          'April 4',
          'First try: gone at 4:00:05|Date is there: no|Second try: writes the list',
        ),
      },
    ],
    more: [
      [
        'Do sixty bakeries really need all of this?',
        'Honestly? It’s one program with six copies. A managed service that runs containers without me seeing any machines would be enough. The ideas are the same there: ready, wanted, one at a time. I’d only want the big machinery with many programs.',
      ],
      [
        'What’s the difference between “alive” and “ready”?',
        'If a box isn’t alive, a restart helps. If it isn’t ready, it only needs time, for example because the database is slow. If you mix them up, you restart healthy boxes, and then it gets worse.',
      ],
      [
        'What would you change tomorrow?',
        'One line: a new version may only replace an old box after it says that it’s ready. And one habit: roll out at 10 am. The rest can wait until next week.',
      ],
    ],
    sheet: cheat(
      'Boxes that look after themselves',
      'Wanted: In a file, not in somebody’s head|Ready: Only then does it get work|One at a time: And stop at the first bad one|Memory: Measure, then reserve and limit|One to spare: A machine may always break|Job: A number for each day, exactly one list|When: At 10 am, with coffee',
    ),
    model: sim(
      'reconcile',
      {},
      'It’s the week before Easter: eight boxes are needed. Pull the plug on a machine. Eight should be running again without you starting one by hand.',
      'want>=8 dark>=1 gap=0 hands=0',
    ),
  },
  {
    title: 'The dawn chorus',
    brief:
      'An app for bird lovers. People record what’s singing outside, and we tell them which bird it is. In May, at 5 am, thousands of recordings come in within minutes. In December, there’s one a day. We’re two people and don’t want to look after servers. How do you build it?',
    aim: 'Do you use helpers that come and go, and count on things coming twice?',
    asks: [
      [
        'How quickly do people want an answer?',
        'It’d be nice while the bird’s still singing. But if it takes a minute, nobody minds.',
        'A minute is a lot. Then nobody has to stand ready. The recordings can wait in a line, and the helpers take one after another.',
      ],
      [
        'How long does it take to recognize a bird?',
        'About twenty seconds for each recording. We bought the model, and it needs 2 gigabytes of memory.',
        'Twenty seconds with nothing to click is exactly right for a helper. I’d pack the model into its image, so that it doesn’t have to be fetched each time.',
      ],
      [
        'What if somebody loses the signal in the forest?',
        'Then the app tries again. Sometimes we get the same blackbird four times.',
        'Each recording gets a number on the phone. If it comes a second time, the result’s already there, and it’s neither counted nor paid for twice.',
      ],
      [
        'Who else is interested in the results?',
        'The bird station. If there’s something rare, they want to know at once. And a university, once a year.',
        'Then the recognizer shouldn’t know either of them. It says out loud what it’s heard, and whoever’s interested listens. More listeners can join later.',
      ],
    ],
    dials: [
      { name: 'Recordings at dawn', min: 100, max: 50000, step: 100, start: 5000 },
      { name: 'Work for each', min: 1, max: 300, step: 1, start: 20, unit: ' s' },
      { name: 'Helpers at once', min: 10, max: 3000, step: 10, start: 500 },
    ],
    math: ([many, secs, most]) => [
      ['The last one is done after', time(Math.max(secs, (many * secs) / most))],
      ['A single machine would need', time(many * secs)],
      ['Cost of the morning', money(many * secs * 2 * 0.0000167)],
      [
        'In December, one a day',
        secs < 10 ? 'less than a cent' : money(30 * secs * 2 * 0.0000167) + ' a month',
      ],
    ],
    say: ([many, secs, most]) => {
      const last = Math.max(secs, (many * secs) / most)
      return last <= 60
        ? `Everybody has their answer after ${time(last)}, and the whole morning costs ${money(many * secs * 2 * 0.0000167)}. In December, it costs almost nothing. Two people can sleep well with that.`
        : last <= 600
          ? `The last one waits for ${time(last)}. I’d ask for more helpers at once, or let the app say: “We’re listening. You’ll get a message.”`
          : `${time(last)} until the last answer. By then, the bird’s asleep. ${secs > 60 ? 'I’d cut the recordings into short pieces first.' : 'Either there are more helpers, or the phone recognizes the common birds by itself.'}`
    },
    plan: wire(
      'Phone:0:0|Recordings:1:0|Line:2:0|Helpers:3:0|Heard:3:1|Can’t be read:1:1|Bird station:2:1',
      '0>1 With a signed link|1>2 A letter for each|2>3 500 at once|3>4 Once for each number|2>5 After three tries|4>6 Only if it’s rare',
      [2],
    ),
    steps: [
      [
        'Drop it off and go',
        'The app gets a link that’s valid for ten minutes and puts the recording straight into the storage. That creates a letter in a line. Up to 500 helpers take letters, listen, and disappear when the line’s empty. In December, there’s no one there, and nothing costs anything.',
        4,
        3,
      ],
      [
        'Count on trouble',
        'The result is saved under the number of the recording, so coming twice doesn’t matter. If a letter fails three times, it goes to a box on the side. Otherwise, one recording full of wind would come back forever.',
        6,
        5,
      ],
      [
        'Say it out loud',
        'Each result is an event: “golden oriole, Vienna, 5:12”. The bird station has a rule that only lets rare ones through. If somebody wants the owls tomorrow, they get a rule of their own, and the helpers stay as they are.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'phone Birds',
        'h We’re listening …\nbar 60 | 12 seconds\np You can put your phone away.\nquiet You’ll get a message',
      ),
      term(
        'the line, 5:14 am',
        'waiting            1,840\nbeing worked on      500\noldest letter       41 s\non the side            3',
        [2],
      ),
      code('{ "bird": "golden oriole",\n  "rare": true,\n  "city": "Vienna",\n  "sure": 0.94 }', [1]),
    ],
    twists: [
      {
        name: 'Four hours of forest',
        ask: 'Somebody left the phone in the forest overnight. The recording is four hours long. The helper gets cut off in the middle, starts again, gets cut off again.',
        weak: 'We’ll set the time limit to a day.',
        strong:
          'There’s a limit that can’t be raised, and it’s good that it exists. A first helper cuts the four hours into pieces of one minute and writes a letter for each. 240 helpers are done in half a minute. A last one puts the pieces together once all of them are there.',
        at: [3],
        look: columns('In one piece:80|In 240 pieces:1', ' min', 'four hours of forest'),
      },
      {
        name: 'The database gives up',
        ask: 'On the first warm Sunday, 500 helpers want to save at the same time. The database takes 100 connections.',
        weak: 'We’ll take a bigger database.',
        strong:
          'That moves the limit, and next year we’ll hit it again. In between, I’d put something that shares a few connections among many helpers. Or I’d let only 100 work at once. Then the last person waits for a quarter of an hour, so I prefer sharing.',
        at: [3, 4],
        look: note(
          '5:14 am',
          'Helpers: 500 at once|Database: 100 connections|In between: ten share one',
        ),
      },
      {
        name: 'The first bird takes nine seconds longer',
        ask: 'Early in the morning, the first recording takes nine seconds longer than all the others.',
        weak: 'We’ll keep 50 helpers awake around the clock.',
        strong:
          'The first helper has to get dressed: start, and load two gigabytes of model. But nobody’s waiting for those nine seconds, they get a message anyway. So I’d leave it. If it were a page that somebody’s looking at, I’d keep one or two of them awake, and not 50.',
        at: [3],
        look: note('A helper’s first minute', 'Get dressed: 9 s|Listen: 20 s|Next one: 20 s'),
      },
    ],
    more: [
      [
        'When would you rent a machine after all?',
        'When there’s steady work all day long. Helpers are cheap because they’re not there most of the time. If 100 of them were listening around the clock, a few fixed machines would be cheaper.',
      ],
      [
        'How do you notice that something’s broken, without any servers?',
        'I’d look at the age of the oldest letter. If it grows beyond five minutes, somebody gets a message. And one if there’s anything in the box on the side. Those two numbers cover nearly everything.',
      ],
      [
        'What would you leave out at first?',
        'The events. As long as only the bird station listens, a simple message is enough. I’d build in the numbers for each recording right away, because adding those later is really hard.',
      ],
    ],
    sheet: cheat(
      'Quiet for months, then everything at once',
      'Waits: In a line, not in the program|Helpers: Come and go, with an upper limit|Twice: Same number, same result|Broken: On the side after three tries|Too long: Cut it into pieces|Behind them: Share connections|Watch: How old is the oldest letter?',
    ),
    model: sim(
      'helperflood',
      {},
      'It’s the best morning of the year: 5,000 at once. None may fail or run in vain, and the database only has 40 connections to spare.',
      'burst>=5000 failed=0 again=0 peak<=40',
    ),
  },
  {
    title: 'The key on the whiteboard',
    brief:
      'A sleep lab at a university. Forty people work with recordings of people sleeping, and every year, about 25 guests come and go. The cloud account has one key. It’s on the whiteboard in the kitchen, “so nobody has to look for it”. What do you do?',
    aim: 'Do you give each person and each program only what it needs, and only for as long?',
    asks: [
      [
        'Who can do what with this key?',
        'Everything. Read, delete, order new machines. It’s simply “the key”.',
        'Then one photo of the kitchen is enough to delete the recordings of ten years. I’d change this key today, before I plan anything else.',
      ],
      [
        'Do your people already have an account at the university?',
        'Yes, for mail and the library. When somebody leaves, the personnel office closes it.',
        'That’s half of the solution. If they sign in to the cloud with it, everybody who leaves is out on the same day, and I don’t need any new passwords.',
      ],
      [
        'What do guests need?',
        'They evaluate one study. Read the recordings, and write their own results. For three months, usually.',
        'So a role that can read one folder and write another one, with a date when it ends. Not a key that they take home on a laptop.',
      ],
      [
        'Which programs use the key?',
        'The night program that fetches new recordings. And something from Sam, who’s been gone for two years.',
        'I’d look in the diary to see what’s really knocking. The night program gets a role of its own. Sam’s program I’d first find, and then ask who misses it.',
      ],
    ],
    dials: [
      { name: 'People in the lab', min: 5, max: 500, step: 5, start: 40 },
      { name: 'Guests who leave each year', min: 1, max: 300, step: 1, start: 25 },
      { name: 'Of 100 keys, forgotten when somebody leaves', min: 0, max: 100, step: 5, start: 20 },
    ],
    math: ([people, guests, lost]) => [
      ['Hands that know the one key, after 3 years', n0(people + guests * 3)],
      ['Of those, no longer at the lab', n0(guests * 3)],
      ['With a key for each: open ones after 3 years', n0((guests * 3 * lost) / 100)],
      ['With university sign-in and an end date', '0'],
    ],
    say: ([, guests, lost]) => {
      const open = (guests * 3 * lost) / 100
      return lost === 0
        ? 'If nobody’s ever forgotten, separate keys would be enough. I don’t know any lab where that’s worked out.'
        : open < 1
          ? 'With so few guests, hardly any key is left behind. But one is enough. I’d still set an end date, because it doesn’t cost anything.'
          : `A key for each person sounds good, and after three years, ${n0(open)} still work although their owners are gone. It’s better if access ends by itself and somebody has to do something to extend it.`
    },
    plan: wire(
      'People:0:0|University sign-in:1:0|Role, one hour:2:0|Recordings:3:0|Night program:2:1|Guests:1:1|Diary, other account:3:1',
      '0>1 Who are you?|1>2 In the sleep group|2>3 Only study 7|4>3 Its own role|5>2 Until June 30|3>6 Who read what?',
      [2],
    ),
    steps: [
      [
        'No more keys for people',
        'Everybody signs in at the university as always, with a second factor. In return, they get a role for an hour. It opens what their group needs and nothing else. Whoever leaves the university is out, without anybody in the lab thinking of it.',
        4,
        3,
      ],
      [
        'Programs and guests',
        'The night program gets a badge from the cloud itself, which changes every hour. It may only add new recordings. Guests get a role for one study with an end date. Whoever stays longer asks for it, and that takes a minute.',
        6,
        5,
      ],
      [
        'A diary nobody can tear pages out of',
        'Each access is written down, in a second account that nobody from the lab can change. That way, you can answer the question “Who read recording 114?”. And once a quarter, a program takes away rights that nobody has used.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'page Sleep lab',
        'h Hello, Mina\nchip Signed in through the university\nrow Study 7 | read\nrow Results | read, write\nquiet Valid until 11:20',
      ),
      code(
        'allow read   studies/7\nallow write  results/lee\nuntil        June 30\n\ndeny  delete *',
        [2],
      ),
      term(
        'diary, study 7',
        '09:12  mina         read    rec-114\n09:40  guest-lee    read    rec-115\n02:00  night        write   rec-203\n02:11  sam-old      denied  rec-*',
        [3],
      ),
    ],
    twists: [
      {
        name: 'The photo from the kitchen',
        ask: 'Somebody posted a photo of the birthday cake. Behind it, you can read the key. It’s been online for three hours.',
        weak: 'We’ll delete the photo and wipe the whiteboard.',
        strong:
          'By then, others have it. First, I’d make a new key and give it to the night program, and then shut off the old one within minutes. After that, I’d go through three hours of diary: what did this key do that wasn’t us? Only then comes the photo. And if recordings were read, the data protection office has to know today.',
        at: [3, 6],
        look: note(
          'The next hour',
          'Minute 5: new key|Minute 10: old one off|Until 60: read the diary|Then: tell the office',
        ),
      },
      {
        name: 'The night program stops',
        ask: 'You’ve taken away rights that weren’t used for 30 days. On the first of the month, the program stops.',
        weak: 'We’ll give it all of its rights back, just to be safe.',
        strong:
          'It cleans up once a month, and that was day 31. I’d give back exactly that one right, and look at a whole year from now on. What’s rarely used isn’t the same as what’s never used. And I’d first only note down what I’d take away, and act two weeks later.',
        at: [4],
        look: term(
          'night program',
          'read    recordings   last night\nwrite   recordings   last night\ndelete  drafts       31 days ago\norder   machines     never',
          [2],
        ),
      },
      {
        name: 'Two in the morning',
        ask: 'Something’s broken at night. The only person on duty isn’t allowed to repair it.',
        weak: 'Then everybody on duty gets all rights, always.',
        strong:
          'There’s a glass case for that: a role with many rights that you can take in an emergency. It’s loud. Two others get a message at once, it ends after an hour, and the next day, somebody asks what happened. So nobody has to break the rules to help.',
        at: [2, 6],
        look: mock(
          'phone On duty',
          'alert You’re opening the emergency role\nfield Why? | Recordings can’t be saved\nmain Open for one hour\nquiet Ada and Ben will be told',
        ),
      },
    ],
    more: [
      [
        'Isn’t that a lot of work for forty people?',
        'Setting it up takes a few days. After that, it’s less than today: no new keys, no list of who’s left, no question in the kitchen. The most work goes into groups, so there should be five of them, and not forty.',
      ],
      [
        'How do you convince researchers who find this annoying?',
        'It has to be easier than the whiteboard. One click, the sign-in they already know, and no key to copy anywhere. If I make it more complicated than today, the key will be back on the wall in a month.',
      ],
      [
        'What’s the very first step?',
        'Change the key, today. Then turn on the diary. Those two take an hour, and everything else can be planned calmly afterward.',
      ],
    ],
    sheet: cheat(
      'Many people, much that’s private',
      'People: Sign in where they already are|Role: For a task, for an hour|Guests: With an end date|Programs: A badge of their own, no key|Diary: In another account|Tidy up: Look at a whole year|Emergency: Allowed, loud and short',
    ),
    model: sim(
      'accounts',
      {},
      'There’s only money for three accounts. Spread the six things so that a break-in at the shop leaves diaries and backups alone. The playground has to share.',
      'shop=0 calm=1 accounts<=3 hit=1',
    ),
  },
  {
    title: 'The bill after the launch',
    brief:
      'Four people have made a game about snails. It was supposed to be small. Since a famous streamer played it, 60,000 people a day have been playing, and the bill went from $900 to $20,000. The game costs three dollars, once. How do you keep it alive?',
    aim: 'Do you look for the largest line first, before you turn off anything?',
    asks: [
      [
        'What’s on the bill?',
        'A number at the bottom. And 40 lines above it that we don’t understand.',
        'I’d sort them by size and compare with last month. Usually, two or three lines make up nearly all of it. The other 37 don’t matter today.',
      ],
      [
        'What do players download?',
        'Every level with music and skins. About 90 megabytes a day, because the game always fetches everything anew.',
        'That’s probably the biggest line. What was on the phone yesterday doesn’t have to come again, and the rest can come from a front door with copies.',
      ],
      [
        'What do you write into the diaries?',
        'Everything! Each move of each snail. It was so useful for finding bugs.',
        'With 200 players, it was. Now you pay for each line, and nobody can read them. One in a hundred, and all the errors, tells you the same.',
      ],
      [
        'Will it stay like this?',
        'We wish we knew. It could be over in two months.',
        'Then don’t sign anything for three years. I’d first stop the waste, then watch for a month, and only promise what’s needed even on the worst day.',
      ],
    ],
    dials: [
      { name: 'Players a day', min: 1000, max: 2000000, step: 1000, start: 60000 },
      { name: 'Download for each', min: 1, max: 500, step: 1, start: 90, unit: ' MB' },
      { name: 'Diary for each', min: 10, max: 20000, step: 10, start: 4000, unit: ' kB' },
    ],
    math: ([players, mb, kb]) => {
      const out = ((players * mb * 30) / 1000) * 0.09,
        diary = ((players * kb * 30) / 1e6) * 0.5
      return [
        ['Downloads', money(out) + ' a month'],
        ['Diaries', money(diary) + ' a month'],
        ['For each player', money((out + diary) / players) + ' a month'],
        ['Months until the $3 are gone', n0(Math.min(999, (3 * players) / (out + diary)))],
      ]
    },
    say: ([players, mb, kb]) => {
      const out = ((players * mb * 30) / 1000) * 0.09,
        diary = ((players * kb * 30) / 1e6) * 0.5,
        months = (3 * players) / (out + diary)
      return months > 60
        ? `Each player costs ${money((out + diary) / players)} a month. The three dollars last for years. Now the bill can grow along with the players without anybody losing sleep.`
        : `${out > diary ? 'The downloads' : 'The diaries'} are the largest line, with ${money(Math.max(out, diary))}. Each player uses up their three dollars within ${n0(months)} months. ${out > diary ? 'So I’d start by not sending anything twice.' : 'So I’d start by writing less down.'}`
    },
    plan: wire(
      'Players:0:0|Front door, copies:1:0|Game servers:2:0|Levels, music:1:1|Diaries:2:1|Scores:3:0|Bell:3:1',
      '0>1 Only what’s new|1>2 Only moves|1>3 Once, then kept|2>4 1 in 100, and errors|2>5 At the end|4>6 Unusual day?',
      [1, 4],
    ),
    steps: [
      [
        'Don’t send anything twice',
        'Each level gets a name that contains its version, and the phone keeps it for a year. What’s new comes from a front door with copies near the players. Of 90 megabytes a day, eight are left. That’s an afternoon of work for the biggest line on the bill.',
        4,
        3,
      ],
      [
        'Write less down',
        'Errors are kept completely, everything else for one game in a hundred. After 14 days, the diaries delete themselves. The scores have their own little database, and they’re only saved at the end of a round, not at every move.',
        6,
        5,
      ],
      [
        'A bell that rings by itself',
        'Every day, a small program compares today with the average of the past weeks. If it’s more than twice as much, all four of you get a message, with the line that grew. A fixed limit would ring every day right now, and then nobody would look anymore.',
        7,
        6,
      ],
    ],
    looks: [
      columns('Downloads:14580|Diaries:3600|Servers:1400|Rest:500', ' dollars', 'last month'),
      term(
        'one game in a hundred',
        'before   7,200 GB a month\n         read by nobody\n\nafter       80 GB a month\n         all 212 errors kept',
        [3],
      ),
      mock(
        'phone Money',
        'alert Today: $310. Normal: $120.\nrow *Game servers | +$180\nrow Downloads | as usual\nmain Show me',
      ),
    ],
    twists: [
      {
        name: 'A loop on Saturday night',
        ask: 'Since the last update, the game asks for the scores again whenever they arrive. So, forever. 40 million requests an hour.',
        weak: 'We’ll buy more servers so it keeps working.',
        strong:
          'Then the bill grows even faster. First, I’d set a limit for each player at the front door, which works for all of them within a minute. Then the last version comes back, and the update for the phones follows. The bell would have rung after an hour or two. A limit from the start would have been even better.',
        at: [1, 2],
        look: term(
          'front door',
          '23:10   41 M requests/h\n23:14   limit: 30 a minute for each\n23:15    2 M requests/h',
          [1],
        ),
      },
      {
        name: '40% off, for three years',
        ask: 'The provider offers 40% off if you promise 30 machines for three years.',
        weak: 'Forty percent! Sign it right away.',
        strong:
          'If half of the players leave in the summer, you’ll pay for 30 and use 10. I’d look at how many are needed in the quietest hour of the quietest day, and promise only that, for one year. The rest stays flexible. A discount on something you don’t need is still an expense.',
        at: [2],
        look: columns('Night:8|Evening:26|Offer:30', '', 'machines'),
      },
      {
        name: 'Nobody ordered it',
        ask: 'There’s a machine with eight graphics cards on the bill, $4,100. None of you four knows it.',
        weak: 'Then turn it off, quickly!',
        strong:
          'First, I’d look in the diary: who ordered it, and when, with which key? If it was a stranger, the key’s in the wrong hands, and turning the machine off isn’t enough. If it was one of you, for a trailer in March, it’s just sad. Afterward, nothing gets ordered anymore without a name on it.',
        at: [6],
        look: note(
          'Machine 88',
          'Since: March 4|Ordered with: Kim’s key|For: no entry|Runs: day and night',
        ),
      },
    ],
    more: [
      [
        'Shouldn’t you have planned for this from the start?',
        'Not for 60,000 people. With 200 players, all of that would have been wasted time. But two things take ten minutes and I’d always do them: a bell for the bill, and a limit for each visitor.',
      ],
      [
        'What do you do if it’s over in two months?',
        'Nothing, and that’s the good part. The servers shrink along, the diaries delete themselves, and nothing’s been promised. What’s left are a few dollars for levels and scores. The game can live for years on that.',
      ],
      [
        'Would you move somewhere else, where traffic is free?',
        'I’d calculate it, but not today. If eight megabytes a day are left instead of 90, it’s about $1,300 and no longer $14,600. Then the move probably costs more than it saves.',
      ],
    ],
    sheet: cheat(
      'The bill explodes',
      'First: Sort by size, compare with last month|Twice: Don’t send what’s already there|Diaries: Errors all, the rest one in a hundred|Bell: Rings on unusual days|Limit: For each visitor, at the front door|Promise: Only what’s needed at the quietest time|Name: On everything that costs money',
    ),
    model: sim(
      'commit',
      {},
      'The studio is quite sure that the players will stay. Pay at most $5,350 in a normal year. If half of them leave after all, it may be $3,400.',
      'year<=5350 half<=3400',
    ),
  },
  {
    title: 'One vote, once a year',
    brief:
      'Once a year, a city asks its people: playground, trees or bike racks? The vote runs for two weeks. For that, somebody clicks together 60 things in the cloud each time, and afterward, everything’s deleted. Last year, it was somebody who’s since left. This year, it’s you.',
    aim: 'Do you write down what should exist, so that anybody can build and check it?',
    asks: [
      [
        'Is there anything from last year?',
        'A document with 31 screenshots. Two of them show buttons that no longer exist.',
        'I wouldn’t click along with that. I’d use it as a list of what we need, and write each part into a recipe that a program can carry out.',
      ],
      [
        'Who’s allowed to know what’s been changed?',
        'Everybody. The opposition always asks who had access.',
        'A recipe in a shared folder with a history answers that by itself: who changed which line, when, and who agreed. With clicks, all you’d have is “we think so”.',
      ],
      [
        'What’s the worst that could happen?',
        'That votes disappear. Or that it’s down on the last evening, when most people vote.',
        'Then there has to be a rehearsal with the very same recipe. And for the votes, there’s a lock against deleting that also applies to me.',
      ],
      [
        'How much time do we have?',
        'Six weeks. Then two weeks of voting.',
        'That’s enough. Two weeks for the recipe, one for a test vote with the whole town hall, and three as air. If I had only clicked, I’d be done sooner, and I couldn’t repeat it.',
      ],
    ],
    dials: [
      { name: 'Things to build', min: 5, max: 500, step: 5, start: 60 },
      { name: 'Clicking, for each', min: 2, max: 30, step: 1, start: 10, unit: ' min' },
      { name: 'Times it gets built', min: 1, max: 30, step: 1, start: 4 },
    ],
    math: ([things, minutes, times]) => [
      ['Clicking each time', n0((things * minutes * times) / 60) + ' h'],
      ['Writing the recipe once', n0((things * 30) / 60 + times * 0.5) + ' h'],
      ['Wrong clicks, if it’s one in 50', n0((things * times) / 50)],
      ['A new one after a disaster', `${n0((things * minutes) / 60)} h or 30 min`],
    ],
    say: ([things, minutes, times]) => {
      const hand = (things * minutes * times) / 60,
        recipe = (things * 30) / 60 + times * 0.5
      return hand < recipe * 0.7
        ? `By time alone, clicking wins: ${n0(hand)} hours instead of ${n0(recipe)}. I’d still write it down. Nobody can check clicks, and nobody can repeat them on the last evening.`
        : hand < recipe * 1.3
          ? 'It takes about the same time. Then it’s an easy choice, because the recipe can be read, checked and repeated next year.'
          : `The recipe saves ${n0(hand - recipe)} hours. And the ${n0((things * times) / 50)} wrong clicks don’t happen, or at least they happen the same way everywhere, and you find them in the rehearsal.`
    },
    plan: wire(
      'Recipe:0:0|Plan to read:1:0|Second person:1:1|Builder:2:0|Notebook with a lock:2:1|Rehearsal:3:1|The real vote:3:0',
      '0>1 What would change?|2>1 Looks right|1>3 Only after a yes|3>4 One at a time|3>5 First|3>6 Then the same',
      [1],
    ),
    steps: [
      [
        'Write down what should exist',
        'Sixty things in a few readable files: network, machines, database, rights. A program compares them with what’s there and says what it would do. It doesn’t do anything yet. A second person reads this plan, and that’s the most important step of all.',
        3,
        2,
      ],
      [
        'Only one builds at a time',
        'After the yes, a builder carries out the plan. It keeps a notebook of what belongs to what, with a lock, so two people can’t build at the same time. Nobody has rights to change things by hand anymore, not even me.',
        5,
        4,
      ],
      [
        'Rehearse the same play',
        'First, the recipe builds a small rehearsal, where 200 people from the town hall vote for their favorite cake. Then it builds the real thing. The only differences are in one short file: how many machines, which name. After the two weeks, it cleans up, and the result stays.',
        7,
        6,
      ],
    ],
    looks: [
      term(
        'plan',
        '$ plan\n+ network       vote\n+ database      votes     locked\n+ machines      vote      4\n\n3 to add, 0 to change, 0 to delete',
        [2],
      ),
      mock(
        'page Change 14',
        'h Four machines instead of two\nrow Written by | Theo\nrow Read by | Noor\nok Plan: 2 to add, 0 to delete\nmain Carry it out',
      ),
      code(
        '# rehearsal\nmachines: 1\nname: cake.city.example\n\n# real vote\nmachines: 4\nname: vote.city.example',
        [1, 5],
      ),
    ],
    twists: [
      {
        name: 'A quick fix, by hand',
        ask: 'On day three, somebody opened a door in the firewall by hand, because a school couldn’t get in. It isn’t in the recipe.',
        weak: 'It works, so leave it. We’ll add it sometime.',
        strong:
          'The next run would close the door again, probably at the worst moment. So today: either it goes into the recipe, with a reason and a second pair of eyes, or it gets closed. And I’d compare both every night, so I hear about it from a program and not from the school.',
        at: [0, 6],
        look: term(
          'nightly comparison',
          '$ compare\n~ firewall "vote"\n    recipe   443\n    real     443, 8080\n\n1 difference',
          [3],
        ),
      },
      {
        name: 'Must be replaced',
        ask: 'You only want to give the database a nicer name. The plan says: “votes: must be replaced”.',
        weak: 'It’ll know what it’s doing. Carry it out.',
        strong:
          'Stop. To replace means: delete, then create. All the votes would be gone. That’s exactly why somebody reads the plan. The name stays, ugly as it is. And for the database, I’d set a protection that makes the builder refuse, whoever asks.',
        at: [1, 6],
        look: term(
          'plan',
          '-/+ database "votes"\n      name: votes -> citizen-votes\n      # must be replaced\n\n1 to add, 1 to delete',
          [2, 4],
        ),
      },
      {
        name: 'The account is locked',
        ask: 'Four days before the end, the provider locks the account by mistake. They say it could take until Monday.',
        weak: 'Then we’ll have to wait and apologize.',
        strong:
          'The recipe can build the same thing in a second account within an hour. What it can’t do is bring back the votes. So there’s a copy of them every few minutes in an account of its own. Then only the address has to be changed. I’d have tried that during the rehearsal.',
        at: [3, 6],
        look: note(
          'Second account',
          'Network, machines: 30 min|Votes from the copy: 20 min|Address: 5 min',
        ),
      },
    ],
    more: [
      [
        'And who checks the recipe itself?',
        'Two people read every change, and a program checks simple rules: no open doors, no database without a copy, nothing in a foreign country. For a vote, I’d also publish it. Then anybody can look for mistakes.',
      ],
      [
        'What about passwords in the recipe?',
        'There aren’t any. The recipe only says which vault to look in. The notebook can contain secrets, though, so it’s encrypted, and only the builder may read it.',
      ],
      [
        'Isn’t that too much for 60 things?',
        'For something that’s built once and never again, perhaps. But this comes back every year, with new people. And if somebody asks in public who changed what, I want to have an answer.',
      ],
    ],
    sheet: cheat(
      'Build it again every year',
      'Recipe: What should exist, not what to click|Plan: Somebody else reads it first|Replace: Means deleting, so stop|Notebook: One at a time, encrypted|Rehearsal: Same recipe, other numbers|By hand: Never, and compare every night|Votes: A copy in another account',
    ),
    model: sim(
      'fromnothing',
      {},
      'The city only has six days to prepare for the worst. Be back within 24 hours after everything’s gone.',
      'hours<=24 days<=6',
    ),
  },
  {
    title: 'Where’s the nearest bike?',
    brief:
      'A city rents out 8,000 bikes. Each of them reports every ten seconds where it is. The app should show which ones are close by. In the evening, the city wants to know which stations are empty. At the moment, everything goes into one database, and at 8 am it stands still. What do you do?',
    aim: 'Do you look at the questions first, and then choose a place for each?',
    asks: [
      [
        'Which questions are asked, and how often?',
        '“What’s near me?”, thousands of times a minute. “Where’s bike 4711?”, sometimes. And statistics, once a day.',
        'Those are three different questions, and one place can’t be good at all of them. The first two need drawers with a good label. The last one needs columns.',
      ],
      [
        'What happens if a message gets lost?',
        'Nothing. The next one comes in ten seconds.',
        'Then I can save a lot of effort. Positions may be a bit late or missing. For renting and paying, that’s not true, so those stay in an ordinary database.',
      ],
      [
        'Where do people rent at 8 am?',
        'At the main station. Half of all of them, really.',
        'I have to be careful there. If the label is only “part of the city”, everybody runs to the same drawer. The squares have to be small, or split up.',
      ],
      [
        'How long do you need to know where a bike was?',
        'For complaints, three months. After that, we’re not even allowed to.',
        'Then the rows can delete themselves after 90 days. That’s cheaper and spares us trouble. For the statistics, it’s enough to know how many there were, not who.',
      ],
    ],
    dials: [
      { name: 'Bikes', min: 100, max: 200000, step: 100, start: 8000 },
      { name: 'A message every', min: 1, max: 120, step: 1, start: 10, unit: ' s' },
      { name: 'Keep it for', min: 1, max: 730, step: 1, start: 90, unit: ' days' },
    ],
    math: ([bikes, every, days]) => {
      const each = bikes / every,
        gb = (each * 86400 * days * 100) / 1e9
      return [
        ['Messages a second', n0(each)],
        ['Drawer groups for that, at 1,000 each', n0(Math.ceil(each / 1000))],
        [
          'Rows kept',
          (each * 86400 * days) / 1e9 < 1
            ? n0((each * 86400 * days) / 1e6) + ' million'
            : ((each * 86400 * days) / 1e9).toFixed(1) + ' billion',
        ],
        ['Read everything once, for a report', money((gb / 1000) * 5)],
      ]
    },
    say: ([bikes, every, days]) => {
      const each = bikes / every,
        rows = (each * 86400 * days) / 1e9
      return each <= 1000
        ? `${n0(each)} messages a second. A single group of drawers can take that, if they’re spread evenly. The ${rows < 1 ? n0(rows * 1000) + ' million' : rows.toFixed(1) + ' billion'} rows are the bigger problem, and they don’t belong in the database for renting.`
        : `${n0(each)} messages a second need at least ${n0(Math.ceil(each / 1000))} groups of drawers. ${every < 5 ? 'I’d also ask whether a bike that’s locked really has to report every few seconds.' : 'With a label that’s different for each bike, it grows by itself.'}`
    },
    plan: wire(
      'Bikes:0:0|Line:1:0|Drawers:2:0|App:3:0|Columns, by day:1:1|City hall:0:1|Rentals:3:1',
      '0>1 Every 10 seconds|1>2 One card for each bike|3>2 What’s in my square?|1>4 In bundles|5>4 How many in May?|3>6 Unlock, pay',
      [2],
    ),
    steps: [
      [
        'Drawers for “now”',
        'Each message overwrites the card of its bike: number, square on the map, time. A second set of the same cards is sorted by square, about 200 meters wide. The app asks for its own square and the eight around it. That takes milliseconds, no matter how many bikes there are.',
        4,
        3,
      ],
      [
        'Columns for “back then”',
        'From the line, everything also goes onto a shelf in bundles, as columns and in one folder for each day. City hall asks there. If somebody wants to know about May, 31 folders are opened, and nobody with a phone notices.',
        6,
        5,
      ],
      [
        'An ordinary database for the money',
        'Who has rented which bike and what it costs stays in a managed database, with an understudy in a second house. That’s only a few rentals a second. Now that the positions are gone, it has so little to do that it could be smaller.',
        7,
        6,
      ],
    ],
    looks: [
      code('{ "bike": 4711,\n  "square": "u2edk7",\n  "free": true,\n  "seen": "08:02:10" }', [1]),
      term(
        'columns',
        '$ ask --estimate "empty stations in May"\nfolders read      31 of 90\ncolumns read       2 of 9\ncosts             $0.02',
        [3],
      ),
      mock(
        'phone Bikes',
        'h 4 bikes nearby\nrow *4711 | 80 m\nrow 2093 | 140 m\nrow 5120 | 210 m\nmain Unlock 4711',
      ),
    ],
    twists: [
      {
        name: 'The final whistle',
        ask: 'Forty thousand people come out of the stadium. All of them ask for the same square. The app says: “Try again later.”',
        weak: 'We’ll rent bigger drawers.',
        strong:
          'The other squares are idle, so more in total doesn’t help. It’s one drawer. Everybody there sees the same bikes, so I’d keep the answer for this square for two seconds and give it to all of them. From thousands of questions, there’s one every two seconds.',
        at: [2, 3],
        look: columns('Stadium:4200|Station:300|Park:8', '', 'questions a second for each square'),
      },
      {
        name: 'The first warm Saturday',
        ask: 'Ten times as many rentals as usual. At eleven, no new machines start: “limit reached”.',
        weak: 'We couldn’t have known that it would be that warm.',
        strong:
          'The weather, no. The limit, yes. It’s on a list that you can read. Before spring, I’d go through it once with the number ten and ask for what’s missing, because that takes days. Today, only this helps: turn off the statistics to make room, and call support.',
        at: [3, 6],
        look: note(
          'Limits, times ten',
          'Machines: 40 of 20|Helpers: 700 of 1,000|Emails: 30,000 of 50,000',
        ),
      },
      {
        name: 'The bill for a pie chart',
        ask: 'City hall has put a pie chart on a screen in the hallway. It asks for the last three months, every minute. $2,600 this month.',
        weak: 'We’ll take the screen away from them.',
        strong:
          'I’d calculate the chart once a night and put the result down as a small file. The screen shows that one, and it costs nothing. And there’s an upper limit for each day, not only for each question. A cheap question can get expensive if it’s asked 43,000 times.',
        at: [4, 5],
        look: columns('Every minute:2600|Once a night:2', ' dollars', 'a month, for the same picture'),
      },
    ],
    more: [
      [
        'Why not leave everything in one database and make it bigger?',
        'That’s what I’d do for the next two weeks, honestly. It buys time. But positions grow with the bikes, and each one pushes the rentals aside. In the long run, that’s money for a problem that gets easy once you separate it.',
      ],
      [
        'What if the drawers and the rental database disagree?',
        'The rental database is right. If the card says “free” and it’s been rented for a second, unlocking fails with a friendly sentence. The app then shows the next one. Nobody pays twice, and that’s what matters.',
      ],
      [
        'How would you switch over without stopping?',
        'First, write to both places and read from the old one. Then compare for a week. Then the app reads from the new one, and the old one stays for two more weeks. Only then does it get deleted.',
      ],
    ],
    sheet: cheat(
      'Many small messages',
      'First: Write down the questions|Now: Drawers, with a label for each bike|Nearby: The same cards, sorted by square|Back then: Columns, a folder for each day|Money: An ordinary database with an understudy|Same question: Remember the answer briefly|Limits: Times ten, before spring',
    ),
    model: sim(
      'tablekeys',
      {},
      'Positions are written all the time and rarely looked for. Find a label so that no drawer gets more than 30% of today’s work. Then look at what it costs to find Eva’s.',
      'hottest<=30',
    ),
  },
  {
    title: 'The program from 1994',
    brief:
      'A mail-order company for seeds has its programs in a cellar, about 40 of them. One is from 1994, and it prints the labels. The person who wrote it is retiring in 14 months. Every spring, water comes in. The boss wants “everything in the cloud by summer”. How do you go about it?',
    aim: 'Do you move in small steps, with a way back, and leave some of it behind?',
    asks: [
      [
        'Which of the 40 programs are really used?',
        'Nobody knows. There’s one that sends a file somewhere every night.',
        'Then I’d listen first. A month of looking at who talks to whom. In most cellars, a good part of it can simply be turned off, and that’s the cheapest move there is.',
      ],
      [
        'What’s so special about the program from 1994?',
        'It talks to the label printer through a gray cable. And it knows that beans have to be packed dry.',
        'The cable can’t come along to the cloud. So this part may stay in the cellar for now. What I need is the knowledge about the beans, as long as somebody can still explain it.',
      ],
      [
        'What if it doesn’t work after a change?',
        'Then nothing gets shipped. In March, that’s 3,000 packages a day.',
        'So nothing happens in March. And each step needs a way back that takes minutes. Everything at once by summer would be the opposite of that.',
      ],
      [
        'Why does the boss want to move?',
        'Because of the water. And because of the retirement.',
        'Good, those are two real dates. “Everything in the cloud” isn’t the goal. Nothing important in a wet cellar, and nothing that only one person understands: that’s the goal.',
      ],
    ],
    dials: [
      { name: 'Programs', min: 3, max: 300, step: 1, start: 40 },
      { name: 'Days for each', min: 1, max: 60, step: 1, start: 8 },
      { name: 'People who move them', min: 1, max: 20, step: 1, start: 2 },
    ],
    math: ([many, days, people]) => {
      const m = (x: number) =>
        ((x * days) / people / 20)
          .toFixed(1)
          .replace(/\.0$/, '')
          .replace(/$/, ' months')
          .replace(/^1 months/, '1 month')
      return [
        ['Move everything', m(many)],
        ['A third gets turned off', m(many - Math.round(many / 3))],
        [
          'A fifth becomes a service',
          m(
            many -
              Math.round(many / 3) -
              Math.round(many / 5) +
              (Math.round(many / 5) * Math.min(2, days)) / days,
          ),
        ],
        ['Paying for both sides', money(((many * days) / people / 20) * 1500)],
      ]
    },
    say: ([many, days, people]) => {
      const all = (many * days) / people / 20,
        left = ((many - Math.round(many / 3)) * days) / people / 20
      return all <= 3
        ? `${all.toFixed(1)} months for everything. That can be done by summer, even without a clever plan. I’d still start with the least important one.`
        : left > 14
          ? `Even without the third that’s turned off, it’s ${n0(left)} months. By then, the person who knows everything is long gone. I’d start with the program from 1994, or find more people.`
          : `${n0(all)} months for everything, and ${n0(left)} if a third is turned off. The first month, the one just for listening, saves the most.`
    },
    plan: wire(
      'Customers:0:0|Front door:1:0|Old shop, cellar:1:1|New shop, cloud:2:0|New orders:3:0|Copied along:2:1|Label printer:0:1',
      '0>1 Same address|1>2 Everything else|1>3 First the catalog|3>4 Saves|2>5 Each change|5>4 A second later|2>6 Gray cable',
      [1],
    ),
    steps: [
      [
        'A door in front of the old one',
        'The first thing that moves is only the address. It now leads to a front door in the cloud, and that passes everything on to the cellar. Nobody notices. But from now on, I can decide for each page who answers it.',
        3,
        2,
      ],
      [
        'One page after another',
        'The catalog goes first. It only reads, so it can’t break anything. The front door sends 1 of 100 visitors to the new one, then 10, then all. If something’s wrong, it’s one line to go back. After that come the shopping cart, and the orders last.',
        5,
        4,
      ],
      [
        'Both sides know the same',
        'As long as the cellar’s running, each change is copied over a second later. That way, the new orders are complete, and the old program can keep printing labels. It stays until a new printer understands the new language. Only then does the light go out.',
        7,
        7,
      ],
    ],
    looks: [
      term(
        'who talks to whom?',
        'shop       warehouse   41,000 a day\nshop       labels       1,900 a day\nnightly    ftp.old      1 a day\nplans-98   nobody',
        [3],
      ),
      code('# front door\n/catalog   new   100%\n/cart      new    10%\n/*         cellar', [2]),
      mock(
        'card',
        'h The cellar\nrow Turned off | 14\nrow Now a service | 8\nrow Moved | 15\nrow *Still down there | 3\nbar 92 | Dry',
      ),
    ],
    twists: [
      {
        name: 'Back pain in February',
        ask: 'The person who knows the program from 1994 falls ill and won’t be back before retirement.',
        weak: 'Then we’ll write it anew quickly, from what we can see.',
        strong:
          'First, I’d secure what’s there: a copy of the machine that runs in the cloud, tested with an old printer. Then I’d collect real examples, 1,000 orders with their labels. A new program is right when it makes the same labels from the same orders. The beans are in there, too, even if nobody remembers why.',
        at: [2, 6],
        look: term(
          'new against old',
          '1,000 orders\n  988 labels the same\n   12 different: all beans\n\nrule found: beans get "keep dry"',
          [2],
        ),
      },
      {
        name: 'The bill is higher than before',
        ask: 'After four months, the boss sees the bill: $2,900. The cellar cost $1,200.',
        weak: 'That’s normal in the cloud.',
        strong:
          'It’s normal during the move, because you’re paying for both sides. And the machines are as big as they were in the cellar, where they were bored for free. I’d show two dates: when the cellar’s turned off, and when we shrink. Then it’s about $1,000. I should have said that before, not after.',
        at: [2, 3],
        look: columns('Cellar:1200|Now:2900|In fall:1000', ' dollars', 'a month'),
      },
      {
        name: 'Monday, 9 am: back!',
        ask: 'The orders have been in the cloud since Saturday. On Monday, every tenth one fails. The old side doesn’t know the orders from the weekend.',
        weak: 'Then we can’t go back anymore. We have to get through it.',
        strong:
          'That’s exactly why the copying has to work in both directions for a while: old to new before the change, new to old afterward. Then going back is one line at the front door, even on Monday. Without it, I wouldn’t have started on Saturday.',
        at: [1, 5],
        look: note(
          'Before the switch',
          'Old to new: copies|New to old: copies, too|Way back: 1 line, tested',
        ),
      },
    ],
    more: [
      [
        'Why not close for a weekend and move everything?',
        'With three programs, I’d do it. With 40, something nobody thought of turns up on Sunday evening, and then there’s neither old nor new. Many small steps are boring, and that’s exactly what I like about them.',
      ],
      [
        'What stays in the cellar in the end?',
        'If possible, nothing except the printer and a small box next to it. The box fetches labels from the cloud and can keep printing for a day if the internet’s gone. It can also stand on the first floor, where it’s dry.',
      ],
      [
        'How do you tell the boss that it won’t be done by summer?',
        'With the two real dates. By summer, everything that would hurt if it got wet is copied and safe. By the retirement, somebody else understands the labels. The rest follows in order, and I’d show a small list every month that gets shorter.',
      ],
    ],
    sheet: cheat(
      'Out of the cellar',
      'First: Listen for a month|Turn off: Often a third|Front door: Decides page by page|Reading first: It can’t break anything|Both ways: Copy, so there’s a way back|Knowledge: 1,000 real examples|High season: Nothing gets moved',
    ),
    model: sim(
      'truck',
      {},
      'The seed company has 400 TB of field photos. Get them out before the water comes: within 16 days, closed for an hour at most, for up to $2,700.',
      'tb>=400 days<=16 pause<=1 fits=1 cost<=2700',
    ),
  },
]
export const cases = nice(all)
