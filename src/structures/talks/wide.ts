import { n0, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, chain, row, shape, slots, tree, web } from '../draw.ts'
import { perSecond, room, round, time, trip } from './say.ts'

// Units 11 to 15: ranges, maps, groups, nearly right answers, and the cellar
const fingers = (lamps: number) => Math.max(1, Math.round(lamps * Math.LN2))
const alarms = (lamps: number) => (1 - Math.exp(-fingers(lamps) / lamps)) ** fingers(lamps)
export const wide: Case[] = [
  {
    title: 'From Tuesday to Friday, corrected',
    brief:
      '4,000 roofs in our town make electricity. Every 15 minutes, each meter tells us how much. People ask “How much was it from May 3 to August 12?” and expect an answer at once. That would be easy. But meters make mistakes, and the corrections come in days or weeks later, hundreds a second. Now all the sums are wrong. What do you do?',
    aim: 'Do you see that quick questions and quick corrections get in each other’s way? And do you know the middle ground?',
    asks: [
      [
        'How long do you keep the readings?',
        'Ten years. It’s the law.',
        'Four an hour, for ten years, are 350,400 readings for each roof.',
      ],
      [
        'Do people ask for any stretch of time?',
        'Any. By the hour, by the month, since they moved in …',
        'So I can’t work out the answers beforehand. There are billions of possible stretches.',
      ],
      [
        'How do you do it today?',
        'For each reading, we store the total since the first day. Then it’s just one total minus another.',
        'That’s clever, as long as nothing changes. But if a reading from May was wrong, every total since May is wrong, too.',
      ],
      [
        'Who else uses the numbers?',
        'The people who write the bills, and the grid. They want to know when it was the most.',
        '“The most” is different from a sum. You can’t take it back with a minus. I’ll need something else for that.',
      ],
    ],
    dials: [
      { name: 'Years', min: 1, max: 20, step: 1, start: 10 },
      { name: 'Questions per second', min: 10, max: 10000, step: 10, start: 3000 },
      { name: 'Corrections per second', min: 10, max: 5000, step: 10, start: 500 },
    ],
    math: ([years, questions, fixes]) => {
      const n = years * 35040,
        half = ((n / 2) * 8) / perSecond,
        steps = Math.ceil(Math.log2(n))
      return [
        ['Readings for one roof', n0(n)],
        ['Add them up each time, per second', time(questions * half)],
        ['Keep running totals, per second', time(questions * 2 * trip + fixes * half)],
        ['Keep totals in steps, per second', time((2 * questions + fixes) * steps * trip)],
      ]
    },
    say: ([years, questions, fixes]) => {
      const n = years * 35040,
        half = ((n / 2) * 8) / perSecond,
        steps = Math.ceil(Math.log2(n)),
        running = questions * 2 * trip + fixes * half,
        good = (2 * questions + fixes) * steps * trip
      return running < good
        ? 'With so few corrections, the running totals are the better choice. A question costs two looks, and now and then, somebody has to write a bit more. I wouldn’t build anything else.'
        : questions * half > 1
          ? `Adding up would take ${time(questions * half)} of work per second, so that’s out. Totals in steps need ${n0(steps)} steps for a question *and* for a correction. Nobody’s waiting for anybody.`
          : `All three would run on one computer. But look at the distance: the totals in steps need ${time(good)}, and the running ones ${time(running)}. With more roofs on the same computer, it matters.`
    },
    plan: wire(
      'Meters:0:0|Readings:1:0|Totals in steps:2:0|How much?:3:0|Corrections:1:1|Largest in each piece:2:1|When was it the most?:3:1',
      '0>1 every 15 minutes|1>2 into a few sums|2>3 two sums, one minus|4>1 new minus old|4>5 ask the halves again|5>6 a few pieces',
      [2],
    ),
    steps: [
      [
        'Keep the readings, and a few sums',
        'The readings stay as they came. Next to them, there’s a second array with totals of different lengths: some for 15 minutes, some for 30, for an hour, for two and so on. Each total up to any point is made of at most 19 of those.',
        4,
        3,
      ],
      [
        'A correction only changes the difference',
        'If a reading was 4 and should’ve been 7, the difference is 3. I add 3 to each of the sums that contain it, and that’s at most 19 as well. All the others stay as they are. That’s a Fenwick tree, and it’s about six lines of code.',
        5,
        4,
      ],
      [
        'For “the most”, I need real pieces',
        'The largest value can’t be taken back. If the largest one is corrected, I have to know who was second. So for that, there’s a real tree: each box knows the largest of its two halves. A correction asks the halves again on the way up, and a question is put together from a few pieces.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        [
          row('3 1 4 1 5 9 2 6', '', { name: 'readings', from: 1 }),
          row('3 4 4 9* 5 14* 2* 31', '', { name: 'totals in steps', from: 1 }),
        ],
        'Up to 7: the totals at 7, 6 and 4. That’s 2 + 14 + 9 = 25',
      ),
      shape(
        [
          row('3 1 4 1 8* 9 2 6', '', { name: 'readings', from: 1 }),
          row('3 4 4 9 8+ 17+ 2 34+', '', { name: 'totals in steps', from: 1 }),
        ],
        'Number 5 is now 8 and not 5. Three totals get 3 more',
      ),
      shape(
        tree('(9* (4 (3 3 1) (4 4 1)) (9* (9* 5 9*) (6 2 6)))'),
        'Each box knows the largest one below it',
      ),
    ],
    twists: [
      {
        name: 'A whole month',
        ask: 'Meter 812 was set wrong for all of June. Every reading should be three units higher.',
        weak: 'Then I make 2,880 corrections, one after the other.',
        strong:
          '2,880 times 19 steps are 55,000, so about 5 milliseconds. Once, that’s perfectly okay. If it happened all day, I’d turn it around and store the *changes* instead of the values: from June 1 on, 3 more, and from July 1 on, 3 less again. Then any stretch is just two corrections. For questions about sums, I’d need a second array of that kind. It’s a well-known trick.',
        at: [2, 4],
        look: shape(
          row('_ _ +3+ _ _ _ −3! _', '2:June_1 6:July_1', { from: false }),
          'Two notes instead of 2,880',
        ),
      },
      {
        name: 'Just by the day?',
        ask: 'My colleague says: one sum for each day, and that’s enough. Ten years are only 3,650 numbers.',
        weak: 'But then it’s not exact.',
        strong:
          'It can be: whole days from the sums, and the two days at the ends from the readings. That’s at most 3,650 plus 2 times 96 numbers, all in a row, so 3 or 4 microseconds. A correction changes one reading and one sum. I find that hard to beat, honestly, and anybody can understand it. I’d build it like that and keep the other one in mind for when we want all 4,000 roofs in one sum.',
        at: [1, 2],
        look: shape(
          row('r r r* r* DAY* DAY* DAY* r* r r', '2:from 7:to', { from: false }),
          'Large pieces in the middle, small ones at the ends',
        ),
      },
      {
        name: 'Who changed my bill?',
        ask: 'A customer complains: in May, it said 412, and now it says 398.',
        weak: 'The new number is the right one.',
        strong:
          'That’s right, but it doesn’t help the customer. So a correction never overwrites anything. It’s a line of its own: which reading, old, new, when, and why. The sums are only there for speed, and I can rebuild them from those lines at any time. Then I can also answer: what did we think in May? For a bill, that’s exactly the question that counts.',
        at: [4, 1],
        look: table(
          'When,Reading,Was,Is,Why/June 2,May 9; 2 pm,0.4 kWh,0.3 kWh,meter replaced/June 2,May 9; 3 pm,0.5 kWh,0.3 kWh!!,meter replaced',
        ),
      },
    ],
    more: [
      [
        'How would you find mistakes in the sums?',
        'Once a night, I add up the readings of a few roofs the slow way and compare. The readings are the truth. If the sums disagree, they’re thrown away and built again. That takes about a millisecond per roof.',
      ],
      [
        'Why do you need exactly 19 steps?',
        'Because 350,400 in binary has 19 digits. Each step takes care of one digit. That’s also why ten more years only cost one more step.',
      ],
      [
        'Does the order of the corrections matter?',
        'Not for the sums, since plus is plus. But if the same reading is corrected twice, the second one needs to know what the first one left behind. So both go through the same line, one after the other.',
      ],
    ],
    sheet: cheat(
      'Sums that can change',
      'Hardly any changes: Running totals|Hardly any questions: Just add up|Both: Totals in steps|A correction: New minus old|The most: A tree of halves|A whole stretch: Two notes at the ends|First try: One sum for each day|The truth: Always the readings',
    ),
    model: sim(
      'dsLadder',
      {},
      'Add up everything from day 1 to at least day *8* with just *one* look.',
      'day>=8 looks<=1 ask>=1',
    ),
  },
  {
    title: 'The elevator is broken again',
    brief:
      'Our city’s subway has 400 stations. If you use a wheelchair, have a stroller or a heavy suitcase, you need to know one thing: how do I get there *without stairs*? Our app shows the quickest way, and then people stand in front of a broken elevator. 20 of them are out of order every day. How would you build that?',
    aim: 'Do you think about what a dot and a line on the map really are, before you start with the search?',
    asks: [
      [
        'What’s inside a station?',
        'Entrances, a hall, sometimes two levels, and a platform for each direction. Elevators and stairs in between.',
        'Then a station isn’t a dot. It’s a small map of its own. I need a dot for each place where somebody can stand.',
      ],
      [
        'How quickly do you find out if an elevator breaks?',
        'After about five minutes. They report it themselves.',
        'So I can’t work out all the ways in advance and keep them. The map changes during the day.',
      ],
      [
        'What’s a good way, for your passengers?',
        'Not too many transfers. And please not one where there’s only one elevator, because if that’s broken …',
        'Then minutes aren’t everything. I’ll put a price on each line, and a risk can be part of it.',
      ],
      [
        'How many people ask?',
        'Maybe 50 a second at the peak.',
        'That’s not many. If one search takes a millisecond, one computer yawns. So it can be simple and always up to date.',
      ],
    ],
    dials: [
      { name: 'Stations', min: 10, max: 5000, step: 10, start: 400 },
      { name: 'Places in each station', min: 1, max: 20, step: 1, start: 6 },
      { name: 'Ways from each place', min: 2, max: 8, step: 1, start: 3 },
    ],
    math: ([stations, places, ways]) => {
      const n = stations * places
      return [
        ['Places in the map', n0(n)],
        ['A table, each with each', room(n * n * 4)],
        ['Only the ways there are', room(n * ways * 8)],
        ['One search, at most', time(n * ways * trip)],
      ]
    },
    say: ([stations, places, ways]) => {
      const n = stations * places,
        s = n * ways * trip
      return places === 1
        ? 'With just one place per station, you can’t even say that an elevator is broken. The map would be small and useless.'
        : s > 0.01
          ? `${time(s)} for one search is still okay for 50 people a second, but only just. I’d search from both ends at once, or work out the long stretches beforehand.`
          : `One search looks at ${n0(n * ways)} ways at most, and that’s ${time(s)}. So I don’t have to store any results, and a broken elevator counts from the next question on.`
    },
    plan: wire(
      'Passenger:0:0|Map of places:1:0|Search:2:0|The way, in words:3:0|Minutes and trouble:2:1|Elevator reports:1:1|Plan B:3:1',
      '0>1 from, to, no stairs|1>2 who’s next to it?|2>3 follow the arrows back|4>2 trains, walking, waiting|5>1 closed since 9:14|3>6 if this one fails',
      [1, 2],
    ),
    steps: [
      [
        'Places, not stations',
        'Each entrance, each level and each platform is a dot. A line is something that you can use: an elevator, a ramp, a train to the next platform. On each line, there’s a label with what it is. So “without stairs” just means: leave out all lines with that label.',
        2,
        1,
      ],
      [
        'Search by time, with a heap',
        'I start where the person is and always go on from the place that I can reach the soonest. A heap tells me which one that is. Each place remembers where I came from. When I get to the destination, I follow those notes backward, and there’s the way.',
        4,
        3,
      ],
      [
        'What a line costs',
        'Minutes, of course. But also the wait for the train, and five extra minutes for each transfer, because people would rather stay seated. None of the prices may be negative, or else the search would be wrong. That’s a rule I’d check when the map is loaded.',
        5,
        4,
      ],
      [
        'Broken is just a closed line',
        'If an elevator reports that it’s stuck, its line is closed, and every search from then on goes around it. For each way, I also work out a plan B: the same search, but without the elevator that’s the most at risk. Then the app can say beforehand what to do if.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        web(
          'street:0:50 hall:33:50 north*:70:10 south:70:90',
          'street-hall:elevator hall-north:ramp hall-south:stairs',
          '',
          170,
        ),
        'One station, four places. Without stairs, the south side can’t be reached',
      ),
      table(
        'Place,Minutes,Came from/hall,2 min,street/north platform,3 min,hall/Harbor north,9 min,north platform/Harbor hall,11 min!!,Harbor north',
      ),
      shape(
        bars('train:6 elevator:2 transfer:5* waiting:4'),
        'What goes into the price of a way, in minutes',
      ),
      shape(
        web(
          'home=:0:50 Mill:35:10 Park:35:90 zoo=:80:50',
          'home-Mill:12 Mill-zoo:closed! home-Park:15 Park-zoo:9',
          '',
          180,
        ),
        'The elevator at Mill is stuck, so it’s by way of Park',
      ),
    ],
    twists: [
      {
        name: 'As few transfers as possible',
        ask: 'Some people say: I don’t care about the time. Just let me change trains as rarely as possible.',
        weak: 'Then I’d make a transfer cost a thousand minutes.',
        strong:
          'That even works, in a way. But it’s cleaner to compare two numbers: first the transfers and then the minutes. Two transfers in 50 minutes are better than three in 20. The heap doesn’t mind, as long as it can say which of two is smaller. And I’d show both ways in the app. Most people then choose something in between.',
        at: [4, 2],
        look: table('Way,Transfers,Minutes/by Mill,three,21 min/by Park,one!!,34 min/by Zoo,one,52 min'),
      },
      {
        name: 'Stuck in the middle',
        ask: 'Somebody’s already on the train when the elevator at their destination breaks.',
        weak: 'They’ll see it when they get there.',
        strong:
          'That’s the moment the app is for. I remember which elevators are on each way that people are using right now. If one breaks, I look up who needs it, and search again for them, starting at the next station. So it’s a small table from elevator to trips. And the message has to come *before* the station where they’d have to change.',
        at: [5, 3],
        look: shape(
          slots('elevator 12=trip_7 trip_31!|elevator 13=|elevator 14=trip_31!', true),
          'Whoever needs number 12 gets a message',
        ),
      },
      {
        name: 'Which one first?',
        ask: 'We have three repair crews. Which elevators should they go to first?',
        weak: 'To the ones with the most passengers.',
        strong:
          'I’d ask what’s cut off without each of them. For every elevator, I take its line out and count how many places can no longer be reached without stairs. That’s a search for each of maybe 900 elevators, so about a second in all. If a station has two, nothing happens. If it’s the only one, a whole neighborhood can’t travel. Those come first, and they should get a second elevator one day.',
        at: [5, 1],
        look: shape(
          bars('elevator_12:6! elevator_13:0= elevator_14:2 elevator_15:0='),
          'Places that are cut off without it',
        ),
      },
    ],
    more: [
      [
        'Would it pay to search in the direction of the destination?',
        'Yes, if the map were larger. You add a guess of how far it still is, as the crow flies. With 2,400 places, the gain is a fraction of a millisecond. I’d leave it out and have less to explain.',
      ],
      [
        'What about timetables?',
        'Then the price of a train line depends on when I get there: if it’s just gone, I wait. The search stays the same, because arriving later never lets you leave earlier. At night, with one train an hour, it makes a big difference.',
      ],
      [
        'How do you know that the map’s right?',
        'From the people who use it. I’d add a button to each step: “that’s not true”. And somebody has to walk through each station once. The best search is worthless if there’s one step that nobody wrote down.',
      ],
    ],
    sheet: cheat(
      'The best way through a map',
      'A dot: A place where you can stand|A line: Something you can use|Filter: Leave out lines by their label|Search: The soonest first, with a heap|The way: Follow the notes backward|Prices: Never below zero|Broken: Close the line|Important: What’s cut off without it?',
    ),
    model: sim(
      'dsWaiting',
      {},
      'Find a way to the museum with as few lines as possible: *three*. Which waiting room finds it?',
      'there>=1 lines<=3',
    ),
  },
  {
    title: 'One guest, nineteen spellings',
    brief:
      'We’ve bought two hotel chains, and now we have 8 million guest records from three systems. Katherine Meyer-Lund is in there 19 times: as Kate, as K. Lund, with the old phone number, with a typo. We want one file per person. Our first program compared everybody with everybody. It’s still running. How would you do it?',
    aim: 'Do you get around comparing everything with everything? And do you think about what happens if two people are merged by mistake?',
    asks: [
      [
        'What do two records of the same person have in common?',
        'Often the e-mail address or the phone number. Sometimes the name and the birthday.',
        'So I only have to compare records that share at least one of those. That’s the way out of “everybody with everybody”.',
      ],
      [
        'Can it go around a corner?',
        'Yes. Record A has the same phone as B, and B has the same e-mail as C. A and C have nothing in common.',
        'And still, all three are one person. That’s exactly what groups are made for: I just join, and the rest follows.',
      ],
      [
        'What’s worse, missing one or merging two wrong ones?',
        'Merging two wrong ones, by far. Last month, somebody saw a stranger’s booking.',
        'Then I’ll be careful. When in doubt, two files stay two files, and a person takes a look.',
      ],
      [
        'Are there new guests all the time?',
        'About one every second, from all three chains.',
        'Good to know. Then it shouldn’t be something that runs once. A new record has to find its group right away.',
      ],
    ],
    dials: [
      { name: 'Records, in millions', min: 0.1, max: 100, step: 0.1, start: 8 },
      { name: 'Clues per record', min: 0.2, max: 4, step: 0.2, start: 0.6 },
      { name: 'Comparisons per second, in millions', min: 1, max: 50, step: 1, start: 10 },
    ],
    math: ([millions, clues, speed]) => {
      const n = millions * 1e6
      return [
        ['Everybody with everybody', round((n * n) / 2 / 1e12) + ' trillion'],
        ['That takes', time((n * n) / 2 / (speed * 1e6))],
        ['Joining groups, by clues', time(n * clues * 4 * trip)],
        ['Arrows for all records', room(n * 4)],
      ]
    },
    say: ([millions, clues, speed]) => {
      const n = millions * 1e6,
        all = (n * n) / 2 / (speed * 1e6)
      return all < 3600
        ? `With so few records, you could really compare them all: ${time(all)}. I’d still go by the clues, because then you can say *why* two belong together.`
        : `Comparing takes ${time(all)}, and joining takes ${time(n * clues * 4 * trip)}. The joining isn’t the hard part. Finding good clues is.`
    },
    plan: wire(
      'Three old systems:0:0|Drawers by e-mail, phone:1:0|Pairs:2:0|Groups:3:0|Does the name fit?:2:1|Why?:3:1|Somebody checks:1:1',
      '0>1 cleaned up|1>2 only within a drawer|2>3 join|4>2 a second look|3>5 each clue is kept|4>6 if it’s unclear',
      [3],
    ),
    steps: [
      [
        'Sort into drawers first',
        'I tidy up: small letters, phone numbers without spaces. Then each record goes into a drawer for its e-mail and another one for its phone number. Only records in the same drawer are ever compared. That brings me from 32 trillion pairs to a few million.',
        3,
        2,
      ],
      [
        'Join, and the corners take care of themselves',
        'Each record has an arrow, at first to itself. If two belong together, one’s top points to the other’s top. So A, B and C end up in one group without anybody having compared A with C. I keep the trees flat, and then each question takes only a handful of steps.',
        4,
        3,
      ],
      [
        'One clue isn’t enough',
        'Couples share an e-mail address, and families share a phone. So a pair needs a second look: does the name fit, or the birthday? If yes, join. If it’s clearly different, don’t. Everything in between goes onto a list for a person.',
        5,
        4,
      ],
      [
        'Write down why',
        'For every join, I store which two records, which clue, and when. The groups themselves can’t answer “why are these two together?”, and they can’t be taken apart either. With the list of clues, I can do both. I think it’s more important than the groups.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        slots('kate@example.com=17* 204* 9930|lund@example.org=204* 7718|555-0148=17* 31', true),
        'Three drawers. Records 17 and 204 are in two of them',
      ),
      shape(
        chain('17 204 9930 7718', '17:top', '204>17 9930>17 7718>17'),
        'Record 7718 has never been compared with 17',
      ),
      table(
        'Same clue,Second look,What happens/e-mail,Kate and Katherine,join/phone,Kate and Jonas,keep apart/phone,K. and Katherine,somebody checks!!',
      ),
      code(
        '17    204   same e-mail, name fits     Jan 2\n204   7718  same e-mail, birthday      Jan 2\n17    9930  same e-mail, checked: Ida  Jan 3',
        [2],
        'The list of reasons. The groups can be rebuilt from it',
      ),
    ],
    twists: [
      {
        name: 'A group of 4,000',
        ask: 'After the first night, there’s one guest with 4,000 records. They’ve slept everywhere at the same time.',
        weak: 'Then that’s probably our best customer.',
        strong:
          'That’s a travel agency. It booked for 4,000 people with its own e-mail address. One bad clue is enough to glue thousands together, because joining is contagious. So I’d look at the drawers first: if an address turns up with more than, let’s say, ten different names, it doesn’t count as a clue at all. And if a group grows beyond 50, the program stops and asks.',
        at: [1, 3],
        look: shape(
          bars('1:60 2_to_5:35 6_to_20:4 over_50:1!'),
          'Of 100 groups, how large are they? The last one is suspicious',
        ),
      },
      {
        name: 'Please take them apart',
        ask: 'Two sisters have been merged. Same phone, same birthday, they’re twins. Now they want to be two people again.',
        weak: 'I’d delete the arrow between them.',
        strong:
          'The arrows don’t show who was joined with whom. They’ve been bent to the top long ago. That’s why I have the list. I cross out the wrong clue, write down “never join these two”, and build just this one group again from its remaining clues. That’s 19 records and not 8 million. And from now on, every join asks that list of exceptions first.',
        at: [3, 5],
        look: shape(
          web('17:0:50 204*:38:10 31:62:90 7718*:100:50', '17-204 204-31! 31-7718', '', 170),
          'Without the red clue, there are two groups',
        ),
      },
      {
        name: 'In all three systems, now',
        ask: 'We want to run it all the time, and not just once. A new guest every second, and the front desk waits for it.',
        weak: 'We let it run again every night.',
        strong:
          'Joining is made for that: one more record, two or three clues, a handful of steps. I keep the drawers and the groups ready in memory. 8 million arrows are 32 MB, and that’s nothing. Every change also goes into the list of reasons on the disk, so after a restart, everything can be rebuilt in a minute. But the front desk gets a suggestion and not a fact: “Is that the same K. Lund as in Lisbon?”',
        at: [1, 2, 3],
        look: table(
          'New record,Clue,Suggestion/K. Lund,phone 555-0148,Katherine Meyer-Lund?/Jonas Lund,phone 555-0148,a new guest/K. Lund,none,a new guest',
        ),
      },
    ],
    more: [
      [
        'What if there’s only a typo, and no other clue?',
        'Then I need drawers that forgive a little: by how the last name sounds, plus the birthday, for example. That finds more pairs, and more wrong ones, too. So I’d only use it for suggestions that a person checks.',
      ],
      [
        'Which of the 19 spellings wins?',
        'None of them gets deleted. The file shows the latest one that was confirmed by the guest. The others stay, because the next booking may come in under the old name again.',
      ],
      [
        'Are you even allowed to merge that?',
        'I’d ask that before I write a single line. People gave their data to one hotel, and not to three. The lawyers have to say what can be used for what. And if somebody wants to be deleted, the group helps us to really find everything.',
      ],
    ],
    sheet: cheat(
      'Who belongs to whom?',
      'Never: Everybody with everybody|Drawers: Only compare within one|Join: One arrow from top to top|Around corners: Comes for free|Second look: Does the name fit?|Too common: Not a clue|Apart again: Only with the list of reasons|Unsure: Leave it, and ask',
    ),
    model: sim(
      'dsSame',
      {},
      'Put all eight things into *one* group, with as few clues as possible: *seven*.',
      'groups<=1 told<=7',
    ),
  },
  {
    title: 'The list that doesn’t fit on the phone',
    brief:
      'We’re building a browser for phones. It should warn people *before* they open a dangerous page, such as a fake bank. There are 5 million of those addresses. The list is too large for the phone, and we don’t want to ask our server for each page, because then we’d know everything people read. How can that work?',
    aim: 'Do you find a way to be nearly sure with very little memory? And do you take privacy seriously enough to build it in?',
    asks: [
      [
        'How large would the list be?',
        '5 million addresses with about 60 letters each.',
        '300 MB, and a part of it’s new every night. No, nobody wants to download that.',
      ],
      [
        'What’s worse: a warning too many or one too few?',
        'One too few. But if we warn for no reason, people turn it off.',
        'So “it isn’t on the list” has to be right, always. “It may be on the list” is allowed to be wrong sometimes, if I check again before I show a warning.',
      ],
      [
        'How many pages does somebody open in a day?',
        'About 150, and nearly all of them are harmless.',
        'Then the quick answer is nearly always “no”. I need something that can say no cheaply.',
      ],
      [
        'How often does the list change?',
        'Hundreds of new ones every hour. And most fake pages are gone after a few days.',
        'So things are added *and* removed. That’ll be important when I choose.',
      ],
    ],
    dials: [
      { name: 'Addresses, in millions', min: 0.5, max: 50, step: 0.5, start: 5 },
      { name: 'Lamps for each address', min: 4, max: 24, step: 1, start: 10 },
      { name: 'Pages per day', min: 10, max: 1000, step: 10, start: 150 },
    ],
    math: ([millions, lamps, pages]) => [
      ['The plain list', room(millions * 60e6)],
      ['The lamps', room((millions * 1e6 * lamps) / 8)],
      ['A harmless page rings', round(alarms(lamps) * 1e5) + ' of 100,000 times'],
      ['Questions to the server, per day', round(alarms(lamps) * pages)],
    ],
    say: ([millions, lamps, pages]) => {
      const mb = (millions * lamps) / 8,
        asks = alarms(lamps) * pages
      return mb > 40
        ? `${round(mb)} MB is too much for something that people never see. I’d use fewer lamps, or only take the addresses that are really around right now.`
        : asks > 5
          ? `The lamps are small, with ${round(mb)} MB. But the phone asks our server ${round(asks)} times a day for no reason. Each of those is a short wait, and it tells us a little. I’d spend more lamps.`
          : `${round(mb)} MB on the phone, and it only asks about ${round(asks)} ${round(asks) === '1' ? 'time' : 'times'} a day. All the other pages open without anybody else hearing about it.`
    },
    plan: wire(
      'Address:0:0|Lamps on the phone:1:0|The page opens:2:0|Our server:1:1|A warning:2:1|New lamps at night:0:1|Was it right?:3:1',
      '0>1 seven fingers|1>2 one’s dark: it’s fine|1>3 all are lit: maybe|3>4 it’s really on the list|5>1 only what’s different|4>6 a button to report it',
      [1],
    ),
    steps: [
      [
        'Fifty million lamps',
        'The phone gets a row of lamps, ten for each bad address. Each address points at seven of them, and those are lit. If somebody opens a page, I look at its seven lamps. If even one’s dark, it’s certainly not on the list. That’s 6 MB instead of 300.',
        3,
        2,
      ],
      [
        'Only ask if all of them are lit',
        'Then it’s probably bad, but maybe it’s just a coincidence. That happens with 8 harmless pages out of 1,000. So now I ask the server, and only if it says yes is there a warning. Nobody ever gets a false one, just a short wait about once a day.',
        5,
        4,
      ],
      [
        'New lamps every night',
        'A lamp can’t be switched off, since others may be pointing at it. So the server builds a new row each night, without the pages that are gone. The phone only downloads what’s different. Brand-new addresses come every half hour in a tiny extra list.',
        6,
        5,
      ],
      [
        'And if we’re wrong?',
        'Sometimes, a good page really is on the list, because somebody put it there by mistake. For its owner, that’s a disaster. So each warning has a button, and a second small list says “always okay”. It’s asked first. Then it doesn’t take until the next night.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        row('_ on* _ on _ on* on on* _ _ on _', '1:1 5:2 7:3', { from: false }),
        'Three fingers, and all are lit: maybe. So ask',
      ),
      table(
        '100 thousand harmless pages,How many/a lamp’s dark,99 thousand open at once/all are lit,about 800 ask first/shown a false warning,none!!',
      ),
      shape(
        bars('yesterday:5.0 gone:0.3! new:0.4+ today:5.1'),
        'Millions of addresses, rebuilt overnight',
      ),
      table(
        'Asked in this order,Answer/1. always okay?,open it/2. seven lamps,nearly always open it/3. the server,open it or warn',
      ),
    ],
    twists: [
      {
        name: 'Now you know it after all',
        ask: 'Whenever the phone asks, your server learns the address. Wasn’t that what we wanted to avoid?',
        weak: 'It’s only once a day, so it’s not that bad.',
        strong:
          'It’s rare, but it’s still too much. So the phone doesn’t send the address. It sends only the first four characters of its fingerprint. Thousands of pages begin with those. The server sends back all complete fingerprints of bad pages that start that way, fewer than a hundred, and the phone compares them itself. We learn nearly nothing. Real browsers do something similar.',
        at: [3, 0],
        look: code(
          'address:       my-bank-login.example\nfingerprint:   9f3a 71c0 55e2 …\nsent:          9f3a\ncomes back:    9f3a 02b1 …\n               9f3a 71c0 55e2 …',
          [2],
          'The phone finds the match by itself',
        ),
      },
      {
        name: 'Twice as many',
        ask: 'In one week, the list has grown from 5 to 10 million. What happens if we leave the lamps as they are?',
        weak: 'Nothing much. They fill up a bit more.',
        strong:
          'Then it’s only five lamps for each address, and three quarters of all lamps are lit. One harmless page out of seven rings, and not one out of 120. The phone would ask 20 times a day. It doesn’t break, it just gets worse and worse, and nobody gets an error message. So I’d measure how many are lit, and if it’s more than half, the next night’s row is twice as long.',
        at: [1, 5],
        look: shape(
          bars('5_million:1= 7_million:4 10_million:14!'),
          'Of 100 harmless pages, how many ring? Roughly',
        ),
      },
      {
        name: 'Take one out right now',
        ask: 'A hospital is on the list by mistake. It has to be off in five minutes, and not tonight.',
        weak: 'I’d switch off its seven lamps.',
        strong:
          'Please don’t! Other bad pages are pointing at the same lamps, and then we’d miss those. That would break the only promise we have. The hospital goes onto the “always okay” list, and that list is sent out at once. If that happened all day, I’d choose a cuckoo filter. It stores small fingerprints instead of lamps, so you can take one out again.',
        at: [1, 6],
        look: shape(slots('hospital=3 17* 40|fake_bank=9 17* 52', true), 'Both point at lamp 17'),
      },
    ],
    more: [
      [
        'Why seven fingers?',
        'With ten lamps for each address, seven is the best number. With fewer, it’s too easy for all of them to be lit by chance. With more, the row fills up too quickly. At the best number, about half of all lamps are lit.',
      ],
      [
        'Could you compress the lamps?',
        'Hardly. If half of them are lit at random, there’s no pattern left. That’s also a sign that none of the room is wasted.',
      ],
      [
        'What if the phone has no connection when it wants to ask?',
        'Then it can’t load the page either, so that solves itself. If just our server is down, I’d open the page with a yellow note. Blocking everything would teach people to turn us off.',
      ],
    ],
    sheet: cheat(
      'Nearly sure, in very little room',
      'No: Is always right|Maybe: Ask somebody who knows|Ten lamps each: About 1 in 120 rings|Seven fingers: Half the lamps are lit|Never: Switch one off|Instead: A new row, or a list of exceptions|Too full: Gets worse without a sound|Ask: With only the start of a fingerprint',
    ),
    model: sim(
      'dsAlarms',
      {},
      'Get below *0.2%* of false alarms, with at most *14* lamps for each name.',
      'alarms<=0.2 lamps<=14',
    ),
  },
  {
    title: 'Written all day, read once a year',
    brief:
      'We have 9,000 refrigerated trucks. Each of them measures its temperature every 20 seconds or so, all in all 40 million readings a day. We have to keep them for seven years. Hardly anybody ever looks at them, but if an inspector asks for truck 812 on May 3, we need it within a minute. Our database is getting slower every month. Why, and what would you do?',
    aim: 'Do you choose the structure by how things are written, and not just by how they’re read? And do you know how to get rid of old data?',
    asks: [
      [
        'What does a reading look like?',
        'Truck, time, temperature, place. About 50 bytes.',
        'That’s 2 GB a day, and 5 TB in seven years. It doesn’t fit into memory, so from now on, I count trips to the disk.',
      ],
      [
        'How’s it stored today?',
        'In one table, with an index by truck and time.',
        'Then each reading goes to a different place in the index, since the trucks take turns. As long as the index fits into memory, that’s fine. It doesn’t anymore, and that’s why it gets slower.',
      ],
      [
        'Do the readings come in order of time?',
        'Mostly. If a truck drives through the mountains, it delivers everything three hours later.',
        'So I can’t rely on the order, but late ones are the exception.',
      ],
      [
        'What happens after seven years?',
        'It has to be deleted. Last time, that took the whole weekend.',
        'Because each row was taken out on its own. If I store it by month, then deleting is just throwing away a file.',
      ],
    ],
    dials: [
      { name: 'Readings a day, in millions', min: 1, max: 500, step: 1, start: 40 },
      { name: 'Bytes for each', min: 20, max: 200, step: 10, start: 50 },
      { name: 'Years', min: 1, max: 15, step: 1, start: 7 },
    ],
    math: ([millions, bytes, years]) => {
      const each = (millions * 1e6) / 86400
      return [
        ['Readings per second', n0(each)],
        ['In all', room(millions * 1e6 * bytes * 365 * years)],
        ['One by one on a hard disk, per second', time(each * 0.01)],
        ['In sorted piles, written five times', time((each * bytes * 5) / 200e6)],
      ]
    },
    say: ([millions, bytes]) => {
      const each = (millions * 1e6) / 86400
      return each * 0.01 > 1
        ? `One by one, a hard disk would need ${time(each * 0.01)} for what comes in during one second. It can never catch up. In piles, the same readings take ${time((each * bytes * 5) / 200e6)}, even if each is written five times.`
        : 'With so few, even an old hard disk would keep up, one by one. I’d stay with the normal database and only split it by month, because of the deleting.'
    },
    plan: wire(
      'Trucks:0:0|Sorted in memory:1:0|Log:0:1|Piles on the disk:2:0|Inspector:3:0|A filter for each pile:3:1|One folder per month:2:1',
      '0>1 463 a second|0>2 first of all|1>3 when it’s 64 MB|4>3 truck 812, May 3|5>3 which ones at all?|3>6 merged at night',
      [1, 3],
    ),
    steps: [
      [
        'Collect, sort, put down',
        'A reading first goes to the end of a log, in case the power fails. Then it goes into a small sorted tree in memory. Once that has 64 MB, it’s written to the disk in one go, as a sorted pile. That happens 30 times a day, and the disk hardly notices.',
        4,
        3,
      ],
      [
        'The inspector looks into a few piles',
        'In each pile, everything’s sorted by truck and time. So all of truck 812 on May 3 is in one place, next to each other, and a small table of contents says where. That’s a trip or two for each pile. Even with 30 piles, we’re far below a minute.',
        5,
        4,
      ],
      [
        'Ask the lamps first',
        'For each pile, I keep the first and the last day, and a filter with the trucks in it. Most piles drop out right away, without a trip. After that, it doesn’t matter anymore whether there are 30 piles or 3,000.',
        6,
        5,
      ],
      [
        'One folder per month, and then away with it',
        'At night, the piles of a day are merged, always within the same month. So after seven years, I delete one folder, and that takes a second and not a weekend. Merging is also the moment to squeeze everything: temperatures hardly change, so 50 bytes become maybe 5.',
        7,
        6,
      ],
    ],
    looks: [
      shape(
        [
          row('812/9:01 17/9:01 440/9:02 17/9:03', '', { name: 'the log, as they come', from: false }),
          tree('(17/9:03 17/9:01 (440/9:02 _ 812/9:01))', '', { name: 'in memory, by truck and time' }),
        ],
        'The log is for safety, and the tree is for the order',
      ),
      shape(
        slots('pile 1=17 440 812* 812*|pile 2=9 512 513|pile 3=17 88 812*', true),
        'In each pile, truck 812 is all in one place',
      ),
      table(
        'Pile,Days,Truck 812 in it?/1,May 2 to 3,maybe: open it!!/2,May 3 to 4,no/3,June 1,wrong day',
      ),
      shape(bars('one_by_one:2880! a_folder:1='), 'Deleting one month, in minutes'),
    ],
    twists: [
      {
        name: 'Just get a better disk',
        ask: 'With a fast SSD, 463 writes a second are nothing. Why don’t we keep everything as it is?',
        weak: 'SSDs are too expensive.',
        strong:
          'You’re right, and I’d say that in the first five minutes: a normal database on an SSD can do 463 a second, even with an index that doesn’t fit into memory. I’d only split the table by month. That solves the weekend, and the index that’s being written to stays small. Piles are worth it from maybe 20 times as much on, or if 5 TB on an SSD cost more than we want to pay. Then I’d use a database that works like that already, and not build one.',
        at: [3],
        look: table(
          'What we have,463 a second,10 thousand a second/hard disk; one by one,too slow!!,too slow!!/SSD; one by one,okay,only just/piles; any disk,bored,okay',
        ),
      },
      {
        name: 'Three days late',
        ask: 'A truck comes back from the mountains and delivers three days at once.',
        weak: 'It’s too late for that, since the piles are finished.',
        strong:
          'It doesn’t matter to the piles at all. The readings go into memory like all the others and end up in today’s pile, with their old times. So today’s pile says “from April 30 on” and is looked at if somebody asks for that day. At the next merge, they move to where they belong. If a reading comes twice, both have the same truck and time, and one of them drops out.',
        at: [1, 3],
        look: shape(
          slots('May 1=17 440|May 2=9 512|May 3=90 812/Apr_30* 812/May_1*', true),
          'Late readings lie in the new pile, and the pile knows it',
        ),
      },
      {
        name: 'A reading was wrong',
        ask: 'A sensor was broken. The readings of truck 17 in April have to be marked as invalid.',
        weak: 'We look for them and overwrite them.',
        strong:
          'The piles never change, and that’s the whole point. So I write a new note: “truck 17, April 3 to 9, invalid, because …”. Whoever reads looks at the notes first. At the next merge, they could be worked in. But here, I’d even leave both as they are. An inspector will be happy to see what the sensor said *and* that somebody noticed.',
        at: [3, 6],
        look: shape(
          slots('April=17/−18° 17/+40°! 17/−18°|new pile=17/invalid*', true),
          'The new pile has the last word',
        ),
      },
    ],
    more: [
      [
        'What if the power fails?',
        'What was in memory is gone, but it’s in the log. After the restart, the log is read once from front to back. It’s only as long as the 64 MB that haven’t been written yet, so that takes a second.',
      ],
      [
        'And if somebody wants all trucks that were too warm last night?',
        'That’s a different question, and the piles are sorted in the wrong way for it. I’d write down the warm ones in a second, very small table as they come in. It’s a handful a day.',
      ],
      [
        'How do you know that you can still read it in seven years?',
        'By trying. Once a month, a program picks a random truck and a random day and plays inspector. If it takes longer than a minute or fails, somebody gets a message. Better us than the real one.',
      ],
    ],
    sheet: cheat(
      'Much is written, little is read',
      'Count: Trips to the disk|First: To the end of a log|In memory: Sorted, until it’s full|On the disk: Piles that never change|Reading: Dates and filters first|At night: Merge and squeeze|Deleting: Throw away a month|Before all that: Would an SSD do?',
    ),
    model: sim(
      'dsPiles',
      {},
      'Take in *60* notes and write each of them just *once*. What does that do to the number of piles?',
      'things>=60 work<=1',
    ),
  },
]
