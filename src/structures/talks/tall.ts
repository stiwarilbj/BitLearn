import { n0, per, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, chain, row, shape, slots, tree } from '../draw.ts'
import { room, round, time, trip } from './say.ts'

// Units 6 to 10: tables at work, trees, balanced trees, heaps, and words
const floors = (n: number) => Math.ceil(Math.log2(n + 1))
export const tall: Case[] = [
  {
    title: 'Two thousand maps in a backpack',
    brief:
      'We make a hiking app. The map’s cut into small square pictures, and the phone stores about 2,000 of them for a trip. If you move the map with your finger, new squares have to be there at once. We keep them all in memory. Lately, phones have been closing our app because it’s too greedy. How would you do it?',
    aim: 'Can you build a memory with a limit, and decide who has to leave? And do you think about the case in which your rule fails?',
    asks: [
      [
        'How large is such a square?',
        'As a file, 20 KB. But on the screen, each dot needs four bytes, so it’s 256 KB.',
        'That’s the trap. 2,000 of them are 40 MB on the disk, and over 500 MB in memory. So only some of them can stay unpacked.',
      ],
      [
        'How long does it take to get one from storage?',
        'About 5 milliseconds, with unpacking.',
        'That’s okay for a few, but not for a whole screen in the middle of a movement. So what’s on the screen has to be in memory, and a bit around it.',
      ],
      [
        'How do people move?',
        'Mostly back and forth in the same area. Now and then, they zoom out to see the whole trip, and then back in.',
        'Back and forth is perfect for “whoever was used last stays”. Zooming out is the dangerous part. I’ll remember that.',
      ],
      [
        'How much memory may we use?',
        'If we stay below 100 MB, the phones leave us alone.',
        'Then I’d plan with 64 and count in megabytes, and not in squares.',
      ],
    ],
    dials: [
      { name: 'Squares on the screen', min: 6, max: 60, step: 2, start: 12 },
      { name: 'KB for one square in memory', min: 64, max: 1024, step: 64, start: 256 },
      { name: 'MB that we allow ourselves', min: 16, max: 256, step: 8, start: 64 },
    ],
    math: ([screen, kb, mb]) => {
      const fit = Math.floor((mb * 1000) / kb)
      return [
        ['Squares that fit', n0(fit)],
        ['That’s this many screens', round(fit / screen)],
        ['A new screen from storage', time(screen * 0.005)],
        ['Table and chain, for all of them', room(fit * 100)],
      ]
    },
    say: ([screen, kb, mb]) => {
      const fit = Math.floor((mb * 1000) / kb)
      return fit < screen * 2
        ? 'That’s less than two screens. Each movement would throw out what’s needed next. I’d make the squares smaller or ask for more memory.'
        : fit < screen * 9
          ? `${round(fit / screen)} screens are enough for slow movements. But the eight screens around the current one don’t all fit, so a quick swipe will have to wait.`
          : `That’s ${round(fit / screen)} screens, enough for this one and everything around it. And the bookkeeping costs next to nothing: about 100 bytes for each square.`
    },
    plan: wire(
      'Map on the screen:0:0|Table, by square:1:0|Phone’s storage:1:1|Chain by last use:2:0|The front leaves:3:0|Seen only once:2:1|On its way:0:1',
      '0>1 square 8512/5430|1>2 it’s not here|1>3 used, so to the end|3>4 over 64 MB|2>5 new ones wait here|5>3 asked for again|6>2 each one only once',
      [1, 3],
    ),
    steps: [
      [
        'A table, and storage behind it',
        'The map never asks the storage itself. It asks a table, with the position as the key. If the square’s there, it’s drawn at once. If not, it’s loaded. Until then, the map shows the coarser square below it, a bit blurred, instead of a white hole.',
        3,
        2,
      ],
      [
        'A chain that knows who leaves',
        'Each square in the table also hangs on a chain. If it’s used, it moves to the end. If we’re over 64 MB, the one at the front goes, out of the chain *and* out of the table. All of that is a handful of steps, whether there are 250 squares or 250,000.',
        5,
        4,
      ],
      [
        'A waiting room for newcomers',
        'Somebody zooms out once, and 200 squares come in that nobody will ever need again. With only one chain, they’d throw out everything good. So new ones first go into a small waiting room. Only if they’re asked for a second time do they get a real place.',
        6,
        6,
      ],
      [
        'Ask for each one only once',
        'During a swipe, the same square is asked for three times before it’s there. I keep a small table of what’s on its way. Whoever asks for the same one just waits along with the others. And if it’s left the screen in the meantime, the loading stops.',
        7,
        7,
      ],
    ],
    looks: [
      shape(
        slots('8512,_5430=here=|8512,_5431=here=|8513,_5430=load!|8513,_5431=here=', true),
        'Three are drawn at once, and one’s blurred for a moment',
      ),
      shape(
        chain('lake <> ridge <> hut <> summit+', 'lake:leaves_first summit:just_used'),
        'Used just now: to the end. Too much: away with the front',
      ),
      shape(
        [
          row('p41 p42 p43 p44', '', { name: 'waiting room, 10 MB', from: false }),
          row('hut= lake= ridge= summit=', '', { name: 'real places, 54 MB', from: false }),
        ],
        'Zooming out only stirs up the waiting room',
      ),
      table(
        'Square,On its way?,What happens/8513 5430,no,load it/8513 5430,yes!!,wait along/8520 5430,left the screen,stop',
      ),
    ],
    twists: [
      {
        name: 'It still grows',
        ask: 'We’ve built it like that, but after an hour, the phone closes the app again. The chain never has more than 250 squares.',
        weak: 'Then 64 MB is still too much.',
        strong:
          'I’d look at the table. I bet somebody only takes the square off the chain and forgets the table. Then it still holds the picture, and nobody can ever throw it away. Two structures for the same thing have to change together, always. So I’d write one single function that removes a square, and a test that compares both sizes after a thousand random steps.',
        at: [1, 3, 4],
        look: shape(bars('in_the_chain:250 in_the_table:1800!'), 'After one hour. They should be equal'),
      },
      {
        name: 'Two kinds of squares',
        ask: 'Now there are satellite pictures. Those need four times as much room.',
        weak: 'Then only 60 of them fit, so I’d set the limit to 60.',
        strong:
          'That’s why I count megabytes and not squares. Each square says how large it is, and the sum decides. If a large one comes in, several small ones may have to leave, so it’s a loop and not just one step. And maybe I’d ask what it costs to get one back. If a square takes long to load, it deserves to stay a bit longer.',
        at: [3, 4],
        look: shape(
          row('s s s s SAT* s s', '', { from: false }),
          'One large one counts as much as four small ones',
        ),
      },
      {
        name: 'The bridge is gone',
        ask: 'A storm has taken a bridge away, and there’s a new map. But people still see the old one, since it’s in your memory.',
        weak: 'I’d empty everything once an hour.',
        strong:
          'Then everybody would wait once an hour, for nothing. I’d put the edition of the map into the key: square 8512/5430, edition 7. When edition 8 arrives, nobody asks for 7 anymore, and the old ones drop out at the front by themselves. That’s one of the nicest tricks with such a memory. You don’t delete anything, you just stop asking.',
        at: [1],
        look: shape(
          slots('8512, 5430, v7=bridge-|8512, 5430, v8=no_bridge+', true),
          'Two keys, so there’s no mix-up',
        ),
      },
    ],
    more: [
      [
        'Why not simply throw out a random one?',
        'That’s better than it sounds, and it needs no chain. For 250 squares, I’d still take the chain, because people do come back to the same area. With millions of small things, I’d look at a few random ones and throw out the oldest of those.',
      ],
      [
        'How would you know if it’s any good?',
        'I’d count how often a square was there. If nine out of ten are, people don’t notice a thing. And I’d record a few real hikes and replay them with different limits.',
      ],
      [
        'Does your language have something like that already?',
        'Often, yes: a dictionary that keeps an order and can move an entry to the end. I’d use that. But I’d want to know what’s inside, because of cases like the one with the table that keeps growing.',
      ],
    ],
    sheet: cheat(
      'A memory with a limit',
      'Find it: With a table|Who leaves: The front of the chain|Used: Goes to the end|Limit: In bytes, not in pieces|Newcomers: Into the waiting room|Twice at once: Load it once|Remove: From both, in one function|New edition: A new key',
    ),
    model: sim(
      'dsLru',
      {},
      'Find the worst order: *ten* questions, of which at least *eight* are a trip to the cellar.',
      'asked<=10 trips>=8',
    ),
  },
  {
    title: 'The next two free hours',
    brief:
      'We rent out 300 rehearsal rooms to bands. Last week, two of them stood at the same door, one with a tuba. And when somebody calls and says “two hours, as soon as possible, any room”, our program thinks for quite a while, since it goes through all the bookings. Please take care of both.',
    aim: 'Do you notice that an order saves you nearly all the comparing? And can you give a tree an extra note that answers a new kind of question?',
    asks: [
      [
        'What exactly is a clash?',
        'If two bookings for one room overlap, even by a minute. From 4 to 6 and from 6 to 8 is fine.',
        'So the end doesn’t belong to it anymore. That’s a small thing, and it’s where most of these programs go wrong.',
      ],
      [
        'How many bookings are there per room?',
        'About 200 for the next weeks.',
        'For one room, a plain list would do. It’s 300 rooms at once that make it slow, and many calls at the same time.',
      ],
      [
        'How did the two bands get the same room?',
        'They booked online, in the same second. Both pages said that it’s free.',
        'Then it’s not the search that was wrong. Between looking and writing, somebody else was faster. I’ll get to that.',
      ],
      [
        'Does “any room” really mean any?',
        'Mostly. Some need a drum set, and that’s in 80 of them.',
        'So I need the next free time for groups of rooms, and not just for one.',
      ],
    ],
    dials: [
      { name: 'Rooms', min: 10, max: 2000, step: 10, start: 300 },
      { name: 'Bookings per room', min: 10, max: 1000, step: 10, start: 200 },
      { name: '“Any room” questions per second', min: 1, max: 200, step: 1, start: 20 },
    ],
    math: ([rooms, bookings, questions]) => [
      ['Bookings in all', n0(rooms * bookings)],
      ['Is this one free? With a tree', floors(bookings) + ' steps'],
      ['Any room, one after the other', time(rooms * bookings * trip)],
      ['All these questions, per second', time(rooms * bookings * trip * questions)],
    ],
    say: ([rooms, bookings, questions]) => {
      const load = rooms * bookings * trip * questions
      return load > 1
        ? `The computer would need ${time(load)} of work in each second, just for “any room”. So the questions pile up. Here, a better structure isn’t a luxury.`
        : load > 0.05
          ? `That’s ${per(load * 100)} of a core for one kind of question, and it gets worse with each new room. It would hold up today, but it isn’t a good feeling.`
          : 'Honestly, this would run with plain lists, too. I’d take care of the double booking first, because that’s what the tuba was angry about.'
    },
    plan: wire(
      'Band:0:0|A tree for each room:1:0|The two neighbors:2:0|Booked:3:0|Longest gap below:2:1|A tree of rooms:1:1|Held for ten minutes:3:1',
      '0>1 room 12, 4 to 6|1>2 go down once|2>3 nobody’s in the way|1>4 a note in each box|5>1 two hours, where?|3>6 until it’s paid',
      [1],
    ),
    steps: [
      [
        'A tree, sorted by the beginning',
        'Each room has a search tree with its bookings, and the key is when they begin. The tree has to keep itself in balance, because bookings often come in order. To find the place for Saturday at 4, I need eight steps with 200 bookings.',
        2,
        1,
      ],
      [
        'Only two can be in the way',
        'If bookings don’t overlap, only the neighbors matter. The one before has to be over by 4, and the one after can’t begin before 6. I meet both of them on the same way down. All the others are too early or too late, and I never even look at them.',
        4,
        3,
      ],
      [
        'Each box knows the longest gap below it',
        'For “as soon as possible”, I write a note on each box: how long is the longest free time in this branch? Then I go left if there’s enough room there, and right if not. In one room, that’s eight steps again. If a booking changes, only the notes above it change.',
        5,
        4,
      ],
      [
        'And one tree above all the rooms',
        'The same trick works again. A tree of rooms knows, for each day, where the longest gap is. So “two hours, any room” goes straight to a room that has them. If I find one, I hold it for ten minutes, and only the payment makes it final.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        tree('(Sat_2pm (Fri_6pm Thu_5pm Sat_9am) (Sun_4pm _ Mon_7pm))'),
        'Left is earlier, right is later',
      ),
      shape(
        row('12_to_2= 2_to_4= 4_to_6* 6_to_8= 8_to_10', '1:before 2:new 3:after', {
          from: false,
          wide: 64,
        }),
        'The one before ends at 4. The one after begins at 6',
      ),
      shape(
        tree('(Sat/3_h* (Fri/1_h Thu/1_h Sat/½_h) (Sun/3_h* _ Mon/3_h*))'),
        'Two hours? On the left, nobody has them. So go right',
      ),
      table(
        'Rooms,Longest gap today/1 to 75,½ hour/76 to 150,3 hours!!/151 to 225,1 hour/226 to 300,none',
      ),
    ],
    twists: [
      {
        name: 'In the same second',
        ask: 'That’s all well and good, but the tuba is still standing there. Both of them looked at the same time, and both saw a free room.',
        weak: 'That’s so rare that we could just apologize.',
        strong:
          'Looking and writing have to be *one* step. Only one person at a time may change a room’s tree, so each room gets its own lock. The second band gets it a few milliseconds later, looks again, and sees that it’s gone. What the page said a minute ago is only a hint. And if the bookings are in a database, I’d let the database enforce the rule. PostgreSQL, for example, can forbid overlapping times.',
        at: [1, 3],
        look: table(
          'Time,Band A,Band B/0 ms,gets the lock,waits/2 ms,looks and books,waits/4 ms,done,looks again/5 ms,,it’s taken!!',
        ),
      },
      {
        name: 'Every Tuesday, forever',
        ask: 'Some bands want every Tuesday from 7 to 9, without an end.',
        weak: 'I’d write in the next hundred Tuesdays.',
        strong:
          'A hundred would be okay, but “forever” doesn’t fit into a tree. So I’d store the rule, and next to it the exceptions, such as “not at Christmas”. For the next six months, I’d write real bookings from it, so the check stays simple. Each night, one more week is added. And for a new rule, I compare only what’s inside those six months.',
        at: [1],
        look: code(
          'rule:       Tuesday 7 to 9 pm, room 12\nexcept:     Dec 24, Dec 31\nwritten to: June 30',
          [0],
          'One rule instead of endless bookings',
        ),
      },
      {
        name: 'Three bands, one hall',
        ask: 'The big hall can take three bands at once. Your two neighbors aren’t enough anymore.',
        weak: 'Then I’d build three trees and try them one by one.',
        strong:
          'Right, now bookings may overlap, just not four at a time. Three trees wouldn’t work well, because a band could fit into the hall without fitting into any one of the trees. I’d count instead. Each beginning is a plus one, each end a minus one, and the running sum says how many are inside. The question is then: what’s the largest sum between 4 and 6? A tree with notes can answer that, too.',
        at: [1, 2],
        look: shape(
          bars('2_pm:1 3_pm:2 4_pm:3! 5_pm:3! 6_pm:1', 3),
          'How many bands are in the hall. The line is the limit',
        ),
      },
    ],
    more: [
      [
        'Would a list per day be simpler?',
        'Yes, and it’s a good solution. A room has maybe six bookings a day, so you can just look at all of them. The tree pays off for the other question: when’s the next gap, no matter on which day?',
      ],
      [
        'Cleaning takes 15 minutes. What changes?',
        'Only what I store. I’d save the end with the 15 minutes included and show people the time without them. Then the check stays exactly as it is.',
      ],
      [
        'And when the clocks change?',
        'I’d store everything in one time that never jumps, and only convert it for the screen. Otherwise, there’s a night in October on which 2:30 comes twice, and two bands are both right.',
      ],
    ],
    sheet: cheat(
      'Times that mustn’t overlap',
      'Sort by: When it begins|Check: Only the two neighbors|The end: Doesn’t belong to it|Next gap: A note in each box|Any room: A tree above the trees|Same second: Look and write in one step|Rules: Store the rule, write half a year|Several at once: Count plus and minus',
    ),
    model: sim(
      'dsRange',
      {},
      'Find at least *nine* numbers, and look at only *one* that doesn’t belong to them.',
      'hits>=9 extra<=1',
    ),
  },
  {
    title: 'You’re in place 18,204',
    brief:
      'Our city has a marathon with 60,000 runners. Each of them wears a chip, and there’s a mat on the road every three miles. Their families want to see in the app: “You’re in place 18,204.” Last year, the app counted everybody who was ahead, for each question. It went down at mile six. What do you suggest?',
    aim: 'Do you know what else a search tree can answer if each box knows how many are below it?',
    asks: [
      [
        'What does “place” mean if somebody’s at mile six and somebody else is at mile nine?',
        'Whoever has passed more mats is ahead. At the same mat, it’s the time that counts.',
        'So the key has two parts: first the mats, then the time. Then all 60,000 stand in one single order.',
      ],
      [
        'How often does that change?',
        'With each mat that somebody runs over. At the peak, that’s 300 a second.',
        'Each time, one person moves to another place, and with that, thousands of others get a new place. I can’t write down everybody’s place.',
      ],
      [
        'And how many questions are there?',
        'Last year, 2,000 a second. Grandma presses the button ten times.',
        'More questions than changes, but both are many. So both have to be quick.',
      ],
      [
        'Are there other lists?',
        'By age group and by club. And everybody wants to know who’s right in front of them.',
        'If I have an order and can find a place in it, the neighbors come for free.',
      ],
    ],
    dials: [
      { name: 'Runners', min: 1000, max: 1000000, step: 1000, start: 60000 },
      { name: 'Questions per second', min: 100, max: 20000, step: 100, start: 2000 },
      { name: 'Mats per second', min: 10, max: 5000, step: 10, start: 300 },
    ],
    math: ([runners, questions, mats]) => {
      const way = floors(runners)
      return [
        ['Counting, for one question', time((runners / 2) * trip)],
        ['For all of them, per second', time((runners / 2) * trip * questions)],
        ['One way down the tree', way + ' steps'],
        ['All questions and changes, per second', time((questions + 2 * mats) * way * trip)],
      ]
    },
    say: ([runners, questions, mats]) => {
      const count = (runners / 2) * trip * questions,
        good = (questions + 2 * mats) * floors(runners) * trip
      return good > 1
        ? 'Now even the tree needs more than one core. I’d split the questions up: several copies to read from, and one that takes in the changes.'
        : count > 1
          ? `Counting means ${time(count)} of work in each second, and that’s why it went down. With the tree, it’s ${time(good)}. For that, one core is plenty.`
          : `Counting would be okay with so few. It’s ${time(count)} per second, compared with ${time(good)} for the tree. I’d still take the tree, because next year, there’ll be more.`
    },
    plan: wire(
      'Mats on the road:0:0|Old key out, new one in:1:0|Tree with counts:2:0|Place 18,204:3:0|Everybody’s last key:1:1|Who’s around me?:3:1|Age groups:2:1',
      '0>1 300 a second|1>2 by mats, then time|2>3 count on the way|4>1 where were they?|2>5 from place to person|2>6 smaller trees',
      [2],
    ),
    steps: [
      [
        'One order for everybody',
        'All runners are in one search tree, and the key is: mats passed, time, start number. The start number’s in there because two people can have the same time. If somebody runs over a mat, the old key comes out and the new one goes in. That’s twice 16 steps.',
        4,
        3,
      ],
      [
        'How do I know the old key?',
        'To take it out, I need it. So next to the tree, there’s a small hash table: start number to last key. It’s also handy if a chip reports twice. Then I see that nothing has changed.',
        5,
        4,
      ],
      [
        'Each box counts what’s below it',
        'This is the heart of it. Each box knows how many are in its branch. On the way down to a runner, I add up everybody I leave behind on the faster side. At the bottom, I have the place, after 16 steps. And nobody had to write down 60,000 places.',
        6,
        5,
      ],
      [
        'Backward, it answers the rest',
        'With the same counts, I can go from a place to a person: who’s in place 18,203? That’s the one right in front. For age groups, I keep a smaller tree for each of them. That’s a few more trees, but each change only touches two.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'Key,Runner/4 mats; 1:42:07; 812,Kim/4 mats; 1:42:07; 977,Lou!!/4 mats; 1:42:09; 15,Ana/3 mats; 1:20:55; 403,Ben',
      ),
      shape(
        slots('812=4_mats|977=4_mats|403=3_mats*', true),
        'Number 403 runs over a mat. Now we know what to take out',
      ),
      shape(
        tree('(Kim/7* (Ana/3= Ben/1 Cem/1) (Lou/3* Max/1* Zoe/1))'),
        'Max: 3 on the left and Kim are ahead, so it’s place 5',
      ),
      table('Place,Runner/18203,Sam/18204,you!!/18205,Ida'),
    ],
    twists: [
      {
        name: 'They come in order',
        ask: 'At the finish, people come in exactly in order of their time. Isn’t that the worst case for a search tree?',
        weak: 'Not really, since they’re random people.',
        strong:
          'For a plain one, it is. Each newcomer would hang at the far right, and my tree would be a chain with 60,000 links. So it has to be one that keeps its balance. Red-black, a treap or a skip list would all do, and each of them can carry the counts. If boxes turn, the counts of just those two have to be added up again. I’d also take one that exists already: Redis has a sorted set that answers exactly this question.',
        at: [2],
        look: shape(tree('(1 _ (2 _ (3 _ (4 _ 5!))))'), 'Without balance, it’s just a chain'),
      },
      {
        name: 'A plain sorted array?',
        ask: 'Somebody on the team says: one sorted array and a binary search. The place is just the index!',
        weak: 'Inserting would take far too long.',
        strong:
          'Let’s calculate. On average, 30,000 entries with 16 bytes have to move, so half a megabyte. That takes about 50 microseconds, 300 times a second. Together with the questions, it’s less than 2% of a core! For this marathon, your colleague’s idea works fine, and it’s much simpler. I’d only need the tree with a million players in a game. I like it when a number ends a discussion.',
        at: [2, 1],
        look: shape(bars('counting:6000! sorted_array:18= tree:4='), 'Milliseconds of work per second'),
      },
      {
        name: 'The whole club, please',
        ask: 'A running club with 400 members wants to see all of its places on one page, live.',
        weak: 'Then I’d ask 400 times.',
        strong:
          '400 times 16 steps are 6,400, so less than a millisecond. That’s okay. But if 500 people have that page open, I’d calculate it once a second and hand the same result to all of them. Nobody can tell if a place is one second old. At the finish, by the way, people get their place from the official list and not from here.',
        at: [3, 5],
        look: table(
          'Who asks,Work per second/500 pages by themselves,3.2 million steps/one result for all,6400 steps!!',
        ),
      },
    ],
    more: [
      [
        'What if a chip fails?',
        'Then this runner stays at the last mat and slides back a little with each person who passes. I’d show “last seen at mile six”, so nobody gets a fright. The place is only as good as the last mat.',
      ],
      [
        'And if the computer crashes in the middle of the race?',
        'I’d write each mat to a simple log first. 60,000 runners times nine mats are about half a million lines. After a restart, they’re read again in a second or two, and the tree is back.',
      ],
      [
        'How would you test the counts?',
        'With a second program that’s dumb: it really counts everybody who’s ahead. Then I run a thousand random mats and compare after each one. If they ever disagree, the clever one is wrong.',
      ],
    ],
    sheet: cheat(
      'What place am I in?',
      'The key: Mats, time, number|Order: A tree that keeps its balance|Counts: How many are below each box|Place: Add up who’s on the faster side|Backward: From a place to a person|Old key: In a table next to it|Before all that: Calculate the sorted array',
    ),
    model: sim(
      'dsRank',
      {},
      'Find out who’s in place *4*, with only *two* questions.',
      'place>=4 place<=4 found>=1 asked<=2',
    ),
  },
  {
    title: 'Five hundred diaries become one',
    brief:
      '500 ships measure the ocean: waves, wind, temperature. Each of them writes a diary, in order of time, with two million lines. We want *one* large diary of the whole ocean, also in order. That’s 100 GB, and our computer has 16 GB of memory. Our program has been sorting since Thursday. What now?',
    aim: 'Do you use the order that’s already there? And do you find the one structure that always knows who’s next?',
    asks: [
      [
        'Is each diary really in order?',
        'Yes, each one by itself. They’re written from top to bottom.',
        'Then nobody has to sort. The next line of the big diary can only be one of 500: the first line that’s left in each of them.',
      ],
      [
        'What does your program do right now?',
        'It puts everything into one file and sorts that.',
        'It throws the order away first and then looks for it again. With 100 GB, that even happens on the disk.',
      ],
      [
        'Are all the clocks right?',
        'Good question. Most of them are. Ship 88 is 12 minutes ahead.',
        'That changes the time in each line, but not the order within a ship. So I can correct it as I read.',
      ],
      [
        'What’s the big diary for?',
        'Researchers read it from front to back. And sometimes, they want only the hundred highest waves.',
        'Those are two different questions. For the second one, I don’t even need the big diary.',
      ],
    ],
    dials: [
      { name: 'Ships', min: 2, max: 4000, step: 1, start: 500 },
      { name: 'Lines each, in thousands', min: 100, max: 10000, step: 100, start: 2000 },
      { name: 'Bytes per line', min: 20, max: 400, step: 20, start: 100 },
    ],
    math: ([ships, thousand, bytes]) => {
      const lines = ships * thousand * 1000
      return [
        ['Lines in all', n0(lines)],
        ['Ask all the ships for each line', time(lines * (ships - 1) * 1e-9)],
        ['Ask a heap for each line', time(lines * 2 * Math.ceil(Math.log2(ships)) * 1e-9)],
        ['Read it all from the disk once', time((lines * bytes) / 500e6)],
      ]
    },
    say: ([ships, thousand, bytes]) => {
      const lines = ships * thousand * 1000,
        all = lines * (ships - 1) * 1e-9,
        disk = (lines * bytes) / 500e6
      return all < disk / 4
        ? `With ${n0(ships)} ships, you could even ask all of them each time. The disk takes longer anyway. But the heap isn’t any more work to write.`
        : all < disk * 1.5
          ? 'Asking everybody takes about as long as reading. With the heap, the disk is the only thing we’re waiting for. It can’t get any better than that.'
          : `Asking everybody would take ${time(all)}. With the heap, comparing hardly matters anymore, and all we wait for is the disk.`
    },
    plan: wire(
      'Diaries:0:0|First line of each:1:0|Heap of 500:2:0|The big diary:3:0|Next line, same ship:1:1|1 MB of each:0:1|Clock table:2:1',
      '0>1 one each|1>2 by time|2>3 the earliest|2>4 whose was it?|4>1 takes its place|0>5 read ahead|5>4 from memory|6>2 minus 12 minutes',
      [2],
    ),
    steps: [
      [
        'Only 500 can be next',
        'I open all 500 diaries and take the first line of each. They go into a heap, and the earliest one’s on top. That one goes into the big diary. At no time do I have more than 500 lines in my hand, no matter how long the diaries are.',
        4,
        3,
      ],
      [
        'Whoever gave one gives the next',
        'Along with each line, the heap remembers which ship it’s from. Once it’s written, the next line from the same ship takes its place at the top and sinks to where it belongs. That’s at most nine floors. A billion times nine is a lot, but it’s seconds and not days.',
        5,
        5,
      ],
      [
        'Read in large bites',
        'If I read one line at a time from 500 files, the disk would jump around like mad. So I read a whole megabyte of each. That’s half a gigabyte of memory, and then it’s quick. The big diary is written in large pieces as well.',
        6,
        7,
      ],
      [
        'Put the clocks right as you go',
        'A small table says how wrong each ship’s clock is. I correct the time *before* the line goes into the heap. Otherwise, ship 88’s lines would be in the wrong place for good. If two lines have the same time, the lower ship number goes first, so the result’s the same every time.',
        7,
        8,
      ],
    ],
    looks: [
      shape(
        tree('(9:01/Aurora* (9:04/Bell 9:07/Cod 9:05/Dora) (9:02/Elsa 9:30/Fram 9:03/Gull))'),
        'The earliest one’s on top. The rest is only roughly in order',
      ),
      shape(
        tree('(9:02/Elsa* (9:04/Bell 9:07/Cod 9:05/Dora) (9:03/Gull 9:30/Fram 9:06/Aurora+))'),
        'Aurora’s next line, 9:06, has sunk to the bottom',
      ),
      shape(
        bars('line_by_line:3000! 1_MB_each:200='),
        'Seconds for reading from a fast disk, very roughly',
      ),
      table('Ship,Clock says,Really/87,9:14,9:14/88,9:14,9:02!!/89,9:15,9:15'),
    ],
    twists: [
      {
        name: 'Only the highest waves',
        ask: 'A researcher needs only the hundred highest waves, and by lunch.',
        weak: 'Then I’d sort all lines by wave height and take the first hundred.',
        strong:
          'I need a heap again, but the other way around, and only with a hundred places. On top is the *smallest* of the best. For each of the billion lines, I ask just one thing: are you higher than that one? Nearly all of them say no, and that’s one look. If yes, it takes its place. And since the order of time doesn’t matter here, four computers can each do a quarter, and then I put four times a hundred together.',
        at: [2],
        look: shape(
          tree('(48_ft* (51_ft 60_ft 55_ft) (49_ft 52_ft 70_ft))'),
          'Whoever isn’t higher than 48 feet doesn’t get in',
        ),
      },
      {
        name: 'It never ends',
        ask: 'From next year on, the ships send their lines by satellite, all the time. The big diary should grow along with them.',
        weak: 'Then we start the program again every night.',
        strong:
          'The heap stays. But now there’s a new problem: if one ship’s silent, I can’t know if something earlier is still coming. So either everybody waits for it, or I draw a line. I’d say: whatever’s older than ten minutes is written. Whatever comes even later goes into a small extra diary and is merged in at night. How long we wait is something the researchers have to decide, not me.',
        at: [1, 3],
        look: shape(
          slots('Aurora=9:41 9:42|Bell=9:41|Cod=silent!|Dora=9:40 9:43', true),
          'Is something from 9:40 still coming from the Cod?',
        ),
      },
      {
        name: 'Too many files',
        ask: 'We have diaries from 20,000 ships now, and the system doesn’t let us open more than 1,024 files.',
        weak: 'I’d raise the limit to 20,000.',
        strong:
          'Maybe that’s possible, but 20,000 megabytes of reading ahead wouldn’t fit into memory either. So I’d do it in two rounds. First, always 200 diaries become one, and that gives me 100 larger ones. Then those 100 become one. Each line’s read and written twice instead of once. That’s the price, and it’s still hours and not days.',
        at: [0, 5],
        look: table('Round,Diaries before,Afterward/1,20 thousand,100 files/2,100,just one!!'),
      },
    ],
    more: [
      [
        'What if one of the diaries is out of order after all?',
        'I’d check while reading: if a line’s earlier than the one before it, I stop and name the ship and the line. A wrong diary that looks right would be much worse than a program that stops.',
      ],
      [
        'Could several processors help?',
        'Yes, if I cut by time. One takes January, one February, and so on. Each of them finds the beginning of its month in every diary with a binary search. In the end, the months just have to be put one after the other.',
      ],
      [
        'Why not a search tree instead of a heap?',
        'It would work and take about as many steps. But I only ever need the smallest one. A heap does just that, without any arrows, in a plain array. 500 entries fit into the cache easily.',
      ],
    ],
    sheet: cheat(
      'Many sorted lists, one result',
      'First: Use the order that’s there|Next can be: Only the first of each|The heap: Knows the smallest|Remember: Whose was it?|Replace: The next one from the same list|Read: In large bites|The best hundred: A heap with the worst on top|Too many: Two rounds',
    ),
    model: sim(
      'dsBest',
      {},
      'Find the *fifteen* best of *2,000* things. How close to *one* look for each can it get?',
      'k>=15 seen>=2000 each<=1.2',
    ),
  },
  {
    title: 'A dictionary on the wrist',
    brief:
      'Our watch has a dictionary for travelers, with 200,000 words. You type with one finger on a tiny screen, so after two or three letters, the right word should show up. But we only have 5 MB for it, and there’s no internet on the mountain. Our first try needed 75 MB. What would you do?',
    aim: 'Do you know what a letter tree really costs? And do you think about what should be on top, and not just about what fits?',
    asks: [
      [
        'How was the first try built?',
        'A tree with a box for each letter. Each box has 26 drawers for the next letter.',
        'And nearly all of those drawers are empty. I think that’s where the 75 MB are.',
      ],
      [
        'How many suggestions fit on the screen?',
        'Three. More would be too small for a finger.',
        'Then I don’t have to find *all* words with “hel”. I need the best three, and I can work those out at home.',
      ],
      [
        'What makes a word the best one?',
        'How often travelers look it up. “Help” comes before “helium”.',
        'So each word has a number. That’s a few extra bytes, and it decides whether the watch feels clever.',
      ],
      [
        'Does the dictionary change?',
        'Twice a year, with an update. And people can star their own words.',
        'If it never changes on the watch, I can pack it tightly beforehand. The starred words get a small place of their own.',
      ],
    ],
    dials: [
      { name: 'Words', min: 10000, max: 1000000, step: 10000, start: 200000 },
      { name: 'Letters per word', min: 4, max: 16, step: 1, start: 9 },
      { name: 'Of 100 letters, shared with others', min: 20, max: 80, step: 5, start: 60 },
    ],
    math: ([words, letters, shared]) => {
      const boxes = words * letters * (1 - shared / 100)
      return [
        ['As a plain list', room(words * (letters + 1))],
        ['Boxes in the letter tree', n0(boxes)],
        ['With 26 drawers in each', room(boxes * 26 * 4)],
        ['Only the arrows that exist', room(boxes * 6)],
      ]
    },
    say: ([words, letters, shared]) => {
      const mb = (words * letters * (1 - shared / 100) * 6) / 1e6
      return mb > 5
        ? `Even with only the arrows that exist, it’s ${round(mb)} MB. That’s too much for the watch, so the long hallways have to be squeezed as well.`
        : mb > 3
          ? `${round(mb)} MB would just about fit. But I still need room for the best three in each box, so I’d go on squeezing.`
          : `With ${round(mb)} MB, there’s room to spare. I’d use it for more words, or for a second language.`
    },
    plan: wire(
      'Finger:0:0|Letter tree:1:0|Best three below:2:0|Watch:3:0|Hallways squeezed:1:1|Starred words:2:1|One typo away:0:1',
      '0>1 h, e, l …|1>2 a note in the box|2>3 before the next tap|4>1 a third of the boxes|5>2 always come first|6>1 if nothing fits',
      [1, 2],
    ),
    steps: [
      [
        'Only the arrows that exist',
        'The tree stays, but the 26 drawers go. Each box has a small list of the letters that really come next. Most have only one or two. That brings us from 75 MB to about 4, and it’s still just one step for each letter.',
        2,
        1,
      ],
      [
        'The best three are there already',
        'If I had to search through everything below “h” for the best words, it would take too long with the first letters, where it matters most. So each box gets a note with its best three. I work that out when the dictionary’s made. The watch only reads it.',
        4,
        3,
      ],
      [
        'Squeeze the hallways',
        'After “helic”, there’s only one way on: “opter”. Boxes in a row without a fork become a single box with several letters. In a dictionary, that saves about two thirds of all boxes, and that pays for the notes.',
        5,
        4,
      ],
      [
        'Starred words and clumsy fingers',
        'The starred words are in a tiny list of their own, and they always come first. And if nothing fits, I allow *one* mistake: in each box, the watch may also take a neighboring key once. That’s a few dozen boxes more, and nobody has to type again.',
        7,
        6,
      ],
    ],
    looks: [
      shape(tree('(h (e* (l p= m) (a t= r)) (o t=))'), 'A green letter ends a word: help, heat, hot'),
      table(
        'Typed,The note says/h,hello; help; hotel/ho,hotel; hospital; hot/hel,hello; help; helmet!!/heli,helicopter; helium',
      ),
      shape(tree('(hel (i copter= um=) met= p=)'), 'Several letters in one box'),
      table('Typed,Boxes visited,Suggested/help,4,help/hrlp,31,help!!/hzzz,18,nothing'),
    ],
    twists: [
      {
        name: 'A sorted list would do',
        ask: 'Why a tree at all? The list is sorted. All words with “hel” stand next to each other, and a binary search finds them.',
        weak: 'A tree is faster.',
        strong:
          'For finding them, you’re right: 18 looks, no arrows, and 2 MB. I’d even build that if we only wanted to show the words in order. What’s missing are the best three. Below “h”, there are 8,000 words in a row, and somebody has to go through all of them. So I could keep the list and add notes for the first two or three letters. That’s a serious alternative, and I’d measure both on the watch.',
        at: [1, 2],
        look: table(
          'Question,Sorted list,Letter tree/room,2 MB,3 to 4 MB/all with hel,18 looks,3 steps/the best three,go through all!!,read the note',
        ),
      },
      {
        name: 'Café, naïve, Zürich',
        ask: 'Travelers don’t have an é on their tiny keyboard.',
        weak: 'We leave out the words with accents.',
        strong:
          'I’d store two things: the way through the tree with plain letters only, and the real spelling at the end. So “cafe” leads to “café”. Some letters need a rule, such as “ue” and “u” for “ü”, and then both ways lead to the same word. In other scripts, a letter can take up several bytes, so I’d count letters and never bytes.',
        at: [1],
        look: shape(
          slots('cafe=café|naive=naïve|zurich=Zürich|zuerich=Zürich', true),
          'Typed on the left, shown on the right',
        ),
      },
      {
        name: 'The third language',
        ask: 'Spanish and French are next, with the same 5 MB for all three.',
        weak: 'Then each language gets only 60,000 words.',
        strong:
          'First, I’d squeeze the ends, too. Thousands of words end in “-tion” or “-ment”, and a tree stores each of them again. If branches that are equal are only stored once, it isn’t a tree anymore, but it gets much smaller. The best-three notes don’t like that, since they’re different for each word. So I’d only keep them for the first three letters. If that’s still not enough, I’d ask which languages somebody really takes on the trip.',
        at: [4, 2],
        look: shape(chain('na > tion sta > tion', '', 'sta>tion'), 'Both words use the same ending'),
      },
    ],
    more: [
      [
        'How quick does it have to be?',
        'Before the next tap, so about a tenth of a second. We need a few steps through memory, which is far less. On a watch, I’d rather look at the battery. Few steps are good for that, too.',
      ],
      [
        'How does the tree get onto the watch?',
        'As one single piece without real addresses. Instead of arrows, there are distances: “the next box is 1,204 bytes from here”. Then the watch can use it directly from storage and doesn’t have to build anything.',
      ],
      [
        'What would you measure?',
        'How many taps people need until they’ve found their word. Whether it takes 3 MB or 4 is our problem. Whether it takes three taps or six is theirs.',
      ],
    ],
    sheet: cheat(
      'Words while you type',
      'One step: For each letter|Drawers: Only the ones in use|Hallways: Several letters in one box|The best three: A note in each box|Own words: Separate, and first|A typo: One wrong turn is allowed|Plain list: 18 looks, but no favorites|Measure: Taps, not megabytes',
    ),
    model: sim(
      'dsForks',
      {},
      'Store *all 2,000* words in less than *150* KB. What does that cost for each letter?',
      'words>=2000 kb<=150',
    ),
  },
]
