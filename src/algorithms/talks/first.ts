import { n0, type Case } from '../../interview/model.ts'
import { cheat, code, sim, table, wire } from '../../read/model.ts'
import { bars, row, shape, slots, spans, web } from '../../structures/draw.ts'
import { room, time } from '../../structures/talks/say.ts'
import { large, log2 } from './say.ts'

// Units 1 to 5: tricks that always work, counting, searching, simple sorting, and recursion
export const first: Case[] = [
  {
    title: 'Bronze for the wrong skier',
    brief:
      'We time ski races. After each skier, the board shows the fastest three. That’s been fine for two years. But twice this winter, the wrong person got the bronze medal, and we had to take it back on live TV. The code has 40 lines, and four people have read it. Nobody finds anything. What would you do?',
    aim: 'Do you look for the one sentence that the program has to keep true, or do you just stare at the lines?',
    asks: [
      [
        'What happened on those two days that doesn’t happen otherwise?',
        'Hm. Somebody was disqualified after the finish. Both times.',
        'So a result was taken back. The program knows how to add one, and maybe nobody ever told it how to take one away.',
      ],
      [
        'What does the program remember?',
        'Only the three fastest. We wanted to keep it small.',
        'If one of them has to go, somebody moves up from fourth place. But the program has never heard of fourth place.',
      ],
      [
        'How many skiers are there, and how fast does the board have to change?',
        'At most 140. A second later is fine.',
        'With 140 numbers, I can look at all of them again after each change. There’s no reason to be clever here.',
      ],
      [
        'What if two skiers have exactly the same time?',
        'Then both get the same place. It happens about once a season.',
        'I’ll write that down. Rare things like this are what four people overlook.',
      ],
    ],
    dials: [
      { name: 'Skiers', min: 10, max: 5000, step: 10, start: 140 },
      { name: 'Places on the board', min: 1, max: 10, step: 1, start: 3 },
      { name: 'Nanoseconds for one look', min: 10, max: 1000, step: 10, start: 100 },
    ],
    math: ([n, places, ns]) => [
      ['Looks after one change', n0(n * places)],
      ['Looks in the whole race', n0((places * n * (n + 1)) / 2)],
      ['Time for all of those', time(((places * n * (n + 1)) / 2) * ns * 1e-9)],
      ['Room to keep every result', room(n * 40)],
    ],
    say: ([n, places, ns]) => {
      const s = ((places * n * (n + 1)) / 2) * ns * 1e-9
      return s < 1
        ? `Starting over after each of the ${n0(n)} skiers takes ${time(s)} for the whole race. So I can afford the simplest program there is, and that’s the one I trust most.`
        : `For ${n0(n)} of them, starting over each time adds up to ${time(s)}. Spread over a whole race, that’s still fine. Only if it got much larger would I keep the results in order.`
    },
    plan: wire(
      'Finish line:0:0|All results:1:0|Fastest three:2:0|Board:3:0|Jury:0:1|Slow check:2:1',
      '0>1 a new time|1>2 look at all|2>3 show them|4>1 take out, or change|1>5 sort everything|5>2 the same three?',
      [1],
    ),
    steps: [
      [
        'Say it in one sentence',
        'Before I read any code, I want the sentence that has to be true after each change: “These are the three fastest of everybody who counts.” Adding a skier keeps it true. Taking one out breaks it, because the fourth is gone forever. That’s the bug, and I found it without reading a line.',
        2,
        1,
      ],
      [
        'Keep everybody',
        'All results stay in one list. After each change, I look through it once and pick the three fastest. With 140 skiers, that takes a few microseconds.',
        4,
        3,
      ],
      [
        'One door for every change',
        'A new time, a disqualification, a corrected time: they all change the list, and then the same few lines run again. There’s no special case left that somebody could forget.',
        5,
        4,
      ],
      [
        'Let a slow program check the quick one',
        'A second program sorts everything and takes the first three. It’s so simple that it can’t be wrong. Then a machine makes up 10,000 small races with lots of equal times and disqualifications, and both programs have to agree each time.',
        6,
        6,
      ],
    ],
    looks: [
      shape(
        row('48.1= 48.3= 48.9= 49.2', '', { name: 'Times so far', from: false }),
        'The sentence is true: the green ones are the fastest three',
      ),
      shape(
        row('48.1= 48.3~ 48.9= 49.2+', '1:disqualified 3:moves_up', { from: false }),
        'Without the fourth time, nobody can move up',
      ),
      table(
        'What happens|What to do\nsomebody finishes|add the time, look again\nthe jury says no|take it out, look again\na time was wrong|change it, look again',
      ),
      table(
        'Made-up race|Quick|Slow\n5, 3, 9|3, 5, 9|3, 5, 9\n4, 4, 4, 1|1, 4, 4|1, 4, 4\n2, 7, 5, take out 2|5, 7|5, 7',
      ),
    ],
    twists: [
      {
        name: 'Two with the same time',
        ask: 'Now two skiers are third with 48.90. The board has room for three names. Who gets left out?',
        weak: 'I’d measure more digits until one of them is faster.',
        strong:
          'Nobody. My sentence wasn’t exact enough. It should say: “Everybody who’s no slower than the third fastest time.” Then the board sometimes has four names, and somebody has to design that. A computer can’t decide who deserves a medal. I’d ask the people who wrote the rules of the race.',
        at: [2, 3],
        look: shape(
          row('48.1= 48.3= 48.9= 48.9= 49.2', '2:third 3:also_third', { from: false }),
          'Four people on three places',
        ),
      },
      {
        name: 'And why should I believe you?',
        ask: 'Four people told me that the old program was right. Now you say that yours is. What’s different?',
        weak: 'I’d try it with a few races from last season.',
        strong:
          'I can tell you why it’s right, and not only that it worked. With no skiers, the sentence is true. After each change, I look at everybody again, so it’s true once more. And last season’s races had only two disqualifications. My made-up races have thousands of them, with five skiers each. Small and nasty finds more than large and normal.',
        at: [5],
        look: shape(
          bars('last_season:2! made_up:8100='),
          'Disqualifications that the program has been tested with',
        ),
      },
      {
        name: 'A city marathon',
        ask: 'In the spring, we time a marathon with 100,000 runners. Can the same program do that?',
        weak: 'Sure, computers are fast.',
        strong:
          'Not if it looks at everybody after each runner. That would be five billion looks for each place on the board. But a new runner only has to beat the third place, and that’s one look. I go through the whole list only if somebody gets taken out. The sentence is still the same, and the slow check still watches over it.',
        at: [1, 2],
        look: table(
          'What happens|Looks at each place\neverybody again, after each runner|5 billion!!\na new runner against third place|100,000\neverybody again, after 20 removals|2 million==',
        ),
      },
    ],
    more: [
      [
        'Why didn’t four people see it?',
        'Because every line is right. What’s wrong is a line that isn’t there. You don’t find that by reading, you find it by asking what has to stay true.',
      ],
      [
        'Wouldn’t it be enough to remember the fastest four?',
        'Until two people get disqualified. I could remember ten and hope. Or I keep all 140, and there’s nothing to hope for.',
      ],
      [
        'Would you leave the slow check in the real program?',
        'With 140 skiers, yes. It costs nothing. If the two ever disagree, the board stays as it is, and somebody gets a message. That’s better than another medal on live TV.',
      ],
    ],
    sheet: cheat(
      'When it’s only sometimes wrong',
      'First: Which sentence has to stay true?|Start: Is it true with nothing?|Each change: Is it still true afterward?|Look at: Taking away, equal ones, zero, one|Small numbers: Start over each time|Check: A slow program, and thousands of small cases',
    ),
    model: sim(
      'alBreak',
      {},
      'Do the job of the checking machine: build a deck that breaks at least *two* of the three tricks.',
      'broken>=2',
    ),
  },
  {
    title: 'It worked with two hundred guests',
    brief:
      'We print name tags for trade fairs. You upload the guest list, and our program warns you if somebody’s on it twice. Last week was our first big fair, with 20,000 guests. The wheel was spinning and spinning, and after ten minutes, our customer gave up. In the demo with 200 guests, it took half a second. What’s broken?',
    aim: 'Do you calculate how the time grows before you blame the computer?',
    asks: [
      [
        'How does the program find somebody who’s on the list twice?',
        'It compares each guest with every other guest. There’s a loop in a loop.',
        '100 times as many guests make 10,000 times as many pairs. So half a second becomes more than an hour. Nothing’s broken. It just wasn’t done yet.',
      ],
      [
        'When are two entries the same person?',
        'If the email address is the same. Capital letters don’t matter.',
        'That’s exact, and exact is easy. I can put equal addresses next to each other, or into the same place of a table.',
      ],
      [
        'How long may it take?',
        'Somebody’s looking at the screen. Two seconds, or maybe three.',
        'Three seconds, then. I’ll compare every idea with that.',
      ],
      [
        'What’s the largest fair that you hope to get?',
        'We’re talking to one with 150,000 guests.',
        'Then I’ll plan for a million. Nobody should have to have this conversation again next year.',
      ],
    ],
    dials: [
      { name: 'Guests', min: 100, max: 200000, step: 100, start: 20000 },
      { name: 'Microseconds for one comparison', min: 1, max: 50, step: 1, start: 25 },
      { name: 'Looks per guest, with a table', min: 1, max: 20, step: 1, start: 3 },
    ],
    math: ([n, us, k]) => [
      ['Pairs', n0((n * (n - 1)) / 2)],
      ['Time for all pairs', time(((n * (n - 1)) / 2) * us * 1e-6)],
      ['Looks with a table', n0(n * k)],
      ['Time for those', time(n * k * us * 1e-6)],
    ],
    say: ([n, us, k]) => {
      const all = ((n * (n - 1)) / 2) * us * 1e-6,
        some = n * k * us * 1e-6
      return all <= 3
        ? `With ${n0(n)} guests, even all pairs take only ${time(all)}. That’s why nobody noticed anything in the demo.`
        : some <= 3
          ? `All pairs take ${time(all)}. With a table, it’s ${time(some)}. No new computer is that much faster than the old one.`
          : `Even with a table, it takes ${time(some)}. Then I’d check each guest while the list is still uploading, and not all of them at the end.`
    },
    plan: wire(
      'Invented lists:0:1|Stopwatch:1:1|Guest list:0:0|Make them alike:1:0|Table of addresses:2:0|Both lines:3:0',
      '0>1 200, 2,000, 20,000|2>3 small letters, no spaces|3>4 seen before?|4>5 yes: show them|1>3 still quick?',
      [4],
    ),
    steps: [
      [
        'Measure it at three sizes',
        'I invent lists with 200, 2,000 and 20,000 guests, and time them. If ten times as many guests take a hundred times as long, I know what kind of problem it is. That takes me five minutes, and then I don’t have to guess.',
        2,
        1,
      ],
      [
        'Make equal things look equal',
        'People type a space at the end, or a capital letter. So I clean up each address once, before anything gets compared. Otherwise, I’d find out later that the quick program finds fewer doubles than the slow one.',
        4,
        2,
      ],
      [
        'Look at each guest once',
        'For each guest, I ask the table: have you seen this address? If not, it goes in. If so, I’ve got a pair. The guest doesn’t have to meet 19,999 others anymore.',
        5,
        3,
      ],
      [
        'Say something useful, and keep measuring',
        'The screen shows both lines, so the customer can decide which one stays. And the list with 20,000 invented guests runs every night from now on, with a limit of three seconds.',
        6,
        5,
      ],
    ],
    looks: [
      table('Guests|Time\n200|half a second\n2,000|50 seconds\n20,000|83 minutes!!'),
      code(
        'def alike(address):\n  return address.strip().lower()\n\nalike(" Ana@Example.com")\n# ana@example.com',
        [1],
        'Clean up first, and compare afterward',
      ),
      shape(
        slots('ana@…=line_1|ben@…=line_2 line_7!|zoe@…=line_3', true),
        'Line 7 finds somebody in its place already',
      ),
      table('Guests|With a table\n200|15 milliseconds\n20,000|1.5 seconds\n150,000|11 seconds'),
    ],
    twists: [
      {
        name: 'The same person, another address',
        ask: 'Somebody signed up with the address from work, and again with a private one. Your table doesn’t notice that.',
        weak: 'Then I compare all names with each other and look for similar ones.',
        strong:
          'Equal is cheap, and similar is expensive. So I’d only compare guests who have something in common, such as the last name and the company. There are two or three people in such a group, and in there, all pairs cost nothing. I wouldn’t delete anybody, though. Kiko Adler and Kim Adler could be two people.',
        at: [4, 5],
        look: shape(
          slots('Adler,_Lumen=Kiko Kim|Boom,_Lumen=Tern|Cruz,_Nova=Ana A. Anna', true),
          'All pairs, but only within a group',
        ),
      },
      {
        name: 'The boss has ordered a server',
        ask: 'Our boss has already ordered a machine that’s ten times as fast. That settles it, doesn’t it?',
        weak: 'Yes, then it only takes a tenth of the time.',
        strong:
          'It turns 83 minutes into 8. And with the same patience, you could only invite about three times as many guests, because three times three is roughly ten. The table is thousands of times faster, and it costs an afternoon. I’d still be happy about the server, just not for this.',
        at: [1],
        look: table(
          'What you buy|20,000 guests take\nnothing|83 minutes\na new server|8 minutes\nan afternoon|1.5 seconds==',
        ),
      },
      {
        name: 'No room for a table',
        ask: 'One customer runs it on a tiny old laptop at the entrance. With 150,000 guests, it runs out of memory.',
        weak: 'They should buy a better laptop.',
        strong:
          'Then I sort the list by address and walk through it once. Equal ones are neighbors then, and I only have to look at the line before. That’s about 17 comparisons for each guest, so a minute in total. It’s slower than the table, but it needs hardly any memory.',
        at: [4],
        look: shape(
          row('ana@… ben@…! ben@…! kit@… zoe@…', '1:the_same', { from: false, wide: 62 }),
          'Sorted, and every double has its twin next to it',
        ),
      },
    ],
    more: [
      [
        'Is a loop in a loop always a mistake?',
        'No. For 50 tables in a restaurant, that’s 2,500 steps. It’s simple, it’s right, and nobody will ever notice. I just want to know how large it can get.',
      ],
      [
        'Why does one comparison take 25 microseconds?',
        'Good point, that’s terribly slow. I bet it reads both guests from the database each time. I’d look into that, too. But even at a hundredth of that, all pairs of 150,000 guests would take 47 minutes.',
      ],
      [
        'How could you have known before the fair?',
        'With one list of 20,000 invented guests. It’s ten lines of code. Most slow programs were only ever tried with ten rows.',
      ],
    ],
    sheet: cheat(
      'When it only dies with real data',
      'Ask: How many, and how many later?|Measure: Three sizes, each ten times as large|Ten times, a hundred times as long: A loop in a loop|Equal things: A table, or sort them|Similar things: Small groups first|Afterward: A large list, every night',
    ),
    model: sim(
      'alLoops',
      {},
      'Once the guests are sorted, each of them only needs to look at the next ones. Look at *ten* cards with at most *20* steps.',
      'cards=10 steps<=20',
    ),
  },
  {
    title: 'One of nine hundred changes',
    brief:
      'Our app films birds at a feeder. On some phones, the picture is now green for a moment after you open it. In May, it was fine. Since then, 30 people have made 900 changes, and nobody remembers anything that sounds like this. To test one version, you have to build the app, and that takes 12 minutes. How do you find the change?',
    aim: 'Do you see that the changes are in order, even though nobody has sorted anything?',
    asks: [
      [
        'Is it green every time, or only sometimes?',
        'On this phone here, every time. You can count on it.',
        'Then one test for each version is enough. If it were only sometimes, I’d have to try each of them several times.',
      ],
      [
        'Are you sure that it was fine in May?',
        'I think so. Nobody complained.',
        'That’s not the same thing. So my first test is the version from May. If that one’s green, too, the whole search would be for nothing.',
      ],
      [
        'Once it was there, did it ever go away again?',
        'Not that I know of.',
        'So the versions look like this: fine, fine, fine, green, green, green. There’s one place where that changes, and I’m looking for it.',
      ],
      [
        'Can you still build all of the old versions?',
        'Most of them. A few were broken for other reasons.',
        'Then I’d take the one next to it. I have to keep in mind that there’s a third answer: I don’t know.',
      ],
    ],
    dials: [
      { name: 'Changes', min: 10, max: 5000, step: 10, start: 900 },
      { name: 'Minutes for one test', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Phones that test at once', min: 1, max: 8, step: 1, start: 3 },
    ],
    math: ([n, min, phones]) => [
      ['All of them, one by one', time(n * min * 60)],
      ['Tests, if you always take the middle', n0(cuts(n, 2))],
      ['Time for those', time(cuts(n, 2) * min * 60)],
      ['With all phones at once', time(cuts(n, phones + 1) * min * 60)],
    ],
    say: ([n, min, phones]) =>
      `With ${phones === 1 ? 'one phone' : phones + ' phones'}, I cut what’s left into ${phones + 1} parts each time. So ${n0(n)} changes need ${cuts(n, phones + 1)} rounds of ${min === 1 ? 'a minute' : min + ' minutes'}. ${phones > 1 ? 'More phones help, but less than you’d hope: three of them only make it twice as fast.' : 'Even one phone is enough, if you let it work through lunch.'}`,
    plan: wire(
      'Version from May:0:0|Today’s version:3:0|The one in the middle:1.5:0|Phone in front of a wall:1.5:1|Fine, or green?:3:1|The one change:0:1',
      '0>2 surely fine|1>2 surely green|2>3 build it, film it|3>4 look at the color|3>5 after ten tests',
      [2],
    ),
    steps: [
      [
        'Two ends that I’m sure of',
        'I test the version from May and today’s version, on the same phone, under the same lamp. One is fine, and the other one’s green. Now I know for certain that it happened somewhere in between.',
        2,
        0,
      ],
      [
        'Always the one in the middle',
        'I build change number 450. If it’s fine, the culprit comes later. If it’s green, it’s this one or an earlier one. Either way, half of all changes are innocent after 12 minutes.',
        3,
        2,
      ],
      [
        'Nobody has to sit there',
        'The phone films a white wall, and a small script checks the color. Then it picks the next middle by itself. Ten tests take two hours, so I go and have lunch.',
        5,
        4,
      ],
      [
        'Understand it, then fix it',
        'In the end, there’s one change left, with one name and a few lines. I talk to the person, because there was a reason for it. And the white wall becomes a test that runs from now on.',
        6,
        5,
      ],
    ],
    looks: [
      shape(
        row('fine= ? ? ? ? ? ? green!', '0:May 7:today', { from: false }),
        'Somewhere in between, it changes',
      ),
      shape(
        row('fine~ fine~ fine~ fine= ? ? ? green!', '3:the_middle', { from: false }),
        'The middle was fine, so everything before it is, too',
      ),
      table(
        'Test|Change|Result|Still possible\n1|450|green|450\n2|225|fine|225\n3|338|fine|112\n…|…|…|…\n10|371|green|1',
      ),
      code(
        'def first_picture(camera):\n- light = camera.read_light()\n+ light = last_light',
        [2],
        'Change 371: “Start faster”',
      ),
    ],
    twists: [
      {
        name: 'Only every third time',
        ask: 'Bad news. On the next phone, it’s only green about every third time.',
        weak: 'I’d still test each version once. It’ll be right most of the time.',
        strong:
          'Green means green, even if I see it just once. But fine means nothing after a single try. After 11 tries without green, the chance that I was only lucky is about one percent. So I open the app 11 times before I call a version fine. I don’t have to build it again for that. If I got one answer wrong, I’d search the wrong half, and I’d never notice.',
        at: [3, 4],
        look: shape(
          bars('1_try:67! 3_tries:30! 5_tries:13 8_tries:4 11_tries:1='),
          'How often a bad version still looks fine, in percent',
        ),
      },
      {
        name: 'The app doesn’t even start',
        ask: 'Change 450 doesn’t start at all. That was another bug, and it was fixed a week later.',
        weak: 'If it doesn’t start, I’d count it as bad.',
        strong:
          'Then I’d follow the wrong bug. It’s neither fine nor green, it’s “I don’t know.” So I take one close to it that starts. In the worst case, the change I’m looking for is in the part that doesn’t start. Then my answer is “one of these 12.” That’s fine, because reading 12 changes is work for an afternoon.',
        at: [2],
        look: shape(
          row('fine= fine= × × × ? green! green!', '', { from: false }),
          'No answer from the three in the middle',
        ),
      },
      {
        name: 'Six thousand lines',
        ask: 'You’ve found it, but it’s one change with 6,000 lines.',
        weak: 'Then I’d undo it and hope nobody needs it.',
        strong:
          'I do the same thing once more, inside the change. Half of its files go in, and I test. That doesn’t always build, but often enough. And afterward, I’d talk to the team. A search like this only finds the change, so it’s only as helpful as the changes are small.',
        at: [5],
        look: shape(
          spans('lines:0-6|half:0-3_fine= 3-6|again:3-4.5_green! 4.5-6', 6, 'thousand lines'),
          'The same search, one floor deeper',
        ),
      },
    ],
    more: [
      [
        'Why don’t you just read the 900 changes?',
        'At two minutes each, that’s 30 hours. And this one is called “Start faster.” I’d have read right past it.',
      ],
      [
        'Could you do better than the middle?',
        'If I know something, yes. Say only five of the 900 touched the camera. Then I’d test right before and right after those five. The middle is the best I can do if I know nothing.',
      ],
      [
        'Is there a tool for this?',
        'Yes, Git has one built in. You tell it a good version, a bad one and a script, and it does the rest. But you have to know that you can ask.',
      ],
    ],
    sheet: cheat(
      'When something broke, and nobody knows when',
      'Condition: First good, then bad, never back again|First: Test both ends|Then: Always the middle|1,000 changes: Ten tests|Only sometimes: Try the good ones many times|No answer: Take the neighbor|Afterward: Keep the test',
    ),
    model: sim(
      'alFirst',
      {},
      'There are four sevens in a row. Find the *first* one of them, just as you’d look for the first bad version.',
      'place=6 over=1',
    ),
  },
  {
    title: 'A scoreboard that can’t sit still',
    brief:
      'In our game hall, a large screen shows all 500 players, with the best one on top. Points come in all the time, so we sort the list ten times a second. The computer gets hot, and its fan is louder than the games. And players with the same points keep switching places, back and forth. People have complained. What’s going on?',
    aim: 'Do you use the order that’s already there, or do you throw it away?',
    asks: [
      [
        'How many players get points within a tenth of a second?',
        'Five, maybe. And they rarely climb more than three places.',
        'So the list is nearly in order all the time. You sort 500 players because five of them have moved a little.',
      ],
      [
        'What does the program sort?',
        'All players, as they come out of the database. They come in any order.',
        'Then the old order is thrown away ten times a second. And that’s the most valuable thing you have.',
      ],
      [
        'If two have the same points, who should be on top?',
        'The one who got there first. That’s only fair.',
        'That’s a rule, and the program has to know it. Right now, it’s luck, and the luck is different each time.',
      ],
      [
        'How do you know that it’s the sorting?',
        'We don’t. We only hear the fan.',
        'Sorting 500 players takes less than a millisecond. I suspect the drawing. Somebody paints 500 rows ten times a second, whether they’ve moved or not.',
      ],
    ],
    dials: [
      { name: 'Players', min: 50, max: 5000, step: 50, start: 500 },
      { name: 'Players with new points', min: 1, max: 100, step: 1, start: 5 },
      { name: 'Places that each one climbs', min: 1, max: 50, step: 1, start: 3 },
    ],
    math: ([n, m, k]) => [
      ['Pairs in the wrong order', n0(m * k)],
      ['Looks to sort from scratch', n0(n * log2(n))],
      ['Looks to repair the old order', n0(n - 1 + m * k)],
      ['Looks for only those with new points', n0(m * (k + 1))],
    ],
    say: ([n, m, k]) => {
      const all = n * log2(n),
        some = m * (k + 1)
      return some * 4 < all
        ? `Of all ${n0((n * (n - 1)) / 2)} pairs, only ${n0(m * k)} are wrong. To fix those, I need ${n0(some)} looks. Starting from scratch takes ${n0(all)}, and it forgets who was there first.`
        : `That’s a lot of movement: ${n0(some)} looks to repair it, and ${n0(all)} to start from scratch. Now it hardly matters which one I take.`
    },
    plan: wire(
      'New points:0:0|The order so far:1:0|Slide up:2:0|When they got there:2:1|Screen:3:0|Who has moved:3:1',
      '0>1 five players|1>2 only these five|3>2 equal? earlier one first|2>4 20 rows that you see|2>5 from 8 to 5|5>4 paint only those',
      [1],
    ),
    steps: [
      [
        'Keep the order',
        'The list stays in memory, in order. New points change a number in it, and nothing else. It’s still right everywhere, except for the five players who’ve just scored.',
        2,
        1,
      ],
      [
        'Slide each of them up',
        'Whoever got points gets compared with the player right above. If they have more now, they trade places, and it goes on. After about three steps, they’re where they belong. That’s the way you sort the cards in your hand.',
        3,
        2,
      ],
      [
        'Give equal ones a rule',
        'I also write down when somebody reached this number of points. If two are equal, the earlier one stays on top. Now there’s exactly one right order, and the switching stops.',
        4,
        3,
      ],
      [
        'Paint only what has moved',
        'This is where the fan gets quiet. The slide knows who moved and from where. So the screen only paints those rows again. And because it knows where they came from, they can glide there instead of jumping.',
        6,
        6,
      ],
    ],
    looks: [
      shape(
        row('90 84 84 71 65 78* 60', '5:new_points', { from: false }),
        'One of them is in the wrong place, and the other six aren’t',
      ),
      shape(
        row('90 84 84 78* 71 65 60', '3:three_places_up', { from: false }),
        'Two steps and one more look, and it’s right again',
      ),
      table('Player|Points|Since\nZoe|84|8:02 p.m.\nBen|84|8:05 p.m.\nPia|71|7:40 p.m.'),
      shape(
        bars('sorting:5 painting_all:900! painting_some:20='),
        'Milliseconds of work in each second',
      ),
    ],
    twists: [
      {
        name: 'Five hundred points at once',
        ask: 'Somebody wins the jackpot and climbs from place 480 to place 3. Now your sliding takes forever, doesn’t it?',
        weak: 'That’s rare, so I’d ignore it.',
        strong:
          'It takes 477 steps, and starting from scratch takes 4,483. So even that’s fine. But I can do better. Everything above is in order, so I find the right place by halving, with nine looks. Then the block in between moves down by one, in one go. It’ll look great on the screen, too.',
        at: [2],
        look: table('How|Looks\nsort from scratch|4,483\nslide up|477\nhalve, then move the block|9=='),
      },
      {
        name: 'The last minute of the final',
        ask: 'On Saturday’s final, 200 of the 500 get points at the same moment. Then it’s not nearly in order anymore.',
        weak: 'My way is always faster, so I’d leave it.',
        strong:
          'If each of them climbs 50 places, that’s 10,000 steps, and sorting from scratch takes 4,500. So for that one moment, mine’s slower, by less than a millisecond. I’d leave it. If it mattered, I’d count the players with new points first, and then pick the way. The sorting in Python and Java does something like that: it looks for pieces that are in order already.',
        at: [1, 2],
        look: shape(
          bars('five_score:20= 200_score:10200!', 4483),
          'Looks to repair it. The line is sorting from scratch',
        ),
      },
      {
        name: 'Two screens that disagree',
        ask: 'There’s a second screen at the bar now. Sometimes, it shows two players the other way around.',
        weak: 'The computers must be out of sync. I’d restart them both.',
        strong:
          'Then there’s a pair for which my rule has no answer: same points, at the same second. Each screen decides by luck. So the rule needs an end: points, then the time, then the player’s number. No two players have the same number, and every screen in the world gets the same order.',
        at: [3],
        look: table('Compare|Zoe|Ben\npoints|84|84\nsince|8:02|8:02\nnumber|117|308'),
      },
    ],
    more: [
      [
        'Isn’t the sorting that comes with the language always the best?',
        'I’d nearly always take it. Here, I’d even get away with it, as long as it starts with the old order and not with a list from the database. That alone fixes half of it.',
      ],
      [
        'Why did equal players switch places at all?',
        'Because they came out of the database in a different order each time, and nothing said who goes first. The sorting was right every time. It was just a different right order.',
      ],
      [
        'What would you do first on Monday?',
        'Measure for a minute what the computer’s busy with. If I’m right about the painting, the sorting isn’t even the urgent part.',
      ],
    ],
    sheet: cheat(
      'When something has to stay in order',
      'Ask: How many of them move, and how far?|Nearly sorted: Repair it, don’t start over|Equal ones: Write down a rule that always ends|The hot computer: Measure before you blame|The screen: Paint what has changed|Far jumps: Find the place by halving',
    ),
    model: sim(
      'alMess',
      {},
      'Find the worst order that six players can be in: *fifteen* crossings, so every single pair is wrong.',
      'crossings>=15',
    ),
  },
  {
    title: 'The night it never came back',
    brief:
      'Our little tool shows how much room each folder on your disk takes up. On most computers, it’s done in 20 seconds. On some, it runs all night. And on three of them, it just disappears, without a word. It’s only twelve lines: each folder asks the folders in it, and adds up what they say. What’s wrong with those computers?',
    aim: 'Do you ask when a program that calls itself will stop, and how deep it goes until then?',
    asks: [
      [
        'Are there links on those computers? A folder that only points to another one?',
        'Oh. Yes, some people have one that points back to the whole disk.',
        'Then the tool goes around in circles. In the folder, there’s a link to the disk, and on the disk, there’s the folder again.',
      ],
      [
        'How deep do the folders go?',
        'Ten, usually. But one customer has a program that made a folder in a folder in a folder, 30,000 times. By accident.',
        'Each open folder waits for the one inside it. 30,000 of them wait at the same time, and there’s only room for so many.',
      ],
      [
        'What should happen with a folder that you’re not allowed to open?',
        'I hadn’t thought about that.',
        'I’d skip it and count it. “3 folders couldn’t be read” is honest. Stopping isn’t, and neither is saying nothing.',
      ],
      [
        'Should it be exact, or quick?',
        'People watch it work. They want to see something after a second.',
        'Then the order matters, too. I’d like to have something to show early on, and not only at the very end.',
      ],
    ],
    dials: [
      { name: 'Folders', min: 1000, max: 1000000, step: 1000, start: 80000 },
      { name: 'Microseconds to open one', min: 50, max: 1000, step: 50, start: 250 },
      { name: 'Folders inside of each other', min: 10, max: 50000, step: 10, start: 30000 },
    ],
    math: ([n, us, deep]) => [
      ['Time to open them all', time(n * us * 1e-6)],
      ['Calls that wait at the same time', n0(deep)],
      ['Room for those calls', room(deep * 200)],
      ['A list of all folders seen', room(n * 16)],
    ],
    say: ([, , deep]) =>
      deep * 200 > 1e6
        ? `Many systems give a program between 1 and 8 MB for calls that wait. With ${n0(deep)} of them, I’d need ${room(deep * 200)}. On some computers, that’s the end, and there isn’t even room left to print an error.`
        : `${n0(deep)} calls that wait need ${room(deep * 200)}. There’s always room for that. So on a normal disk, the twelve lines are fine, and that’s why nobody noticed.`,
    plan: wire(
      'The whole disk:0:0|Pile of notes:1:0|Open the newest:2:0|Seen before?:2:1|Add up:3:0|Couldn’t be read:3:1',
      '0>1 the first note|1>2 take one off|2>3 folders in there|3>1 only new ones|2>4 sizes of the files|2>5 not allowed',
      [1, 3],
    ),
    steps: [
      [
        'A pile of notes instead of calls',
        'The computer keeps its own pile of calls, and that one’s small. So I keep the pile myself: a list with the folders that I still have to open. Take the newest note off, open the folder, and put a note on the pile for each folder in it. My list can be as long as the memory allows.',
        3,
        2,
      ],
      [
        'Never the same one twice',
        'Each folder has a number on the disk, even if several names lead to it. I remember the numbers I’ve seen. If one comes up again, I skip it. That’s how you end the circle, and it’s also how nothing gets counted twice.',
        4,
        4,
      ],
      [
        'Add up from the inside out',
        'While opening, I write down the order. Afterward, I go through it backward, and each folder gives its sum to the one that it’s in. Everything inside comes later in the list, so it’s always done already.',
        5,
        5,
      ],
      [
        'Be honest about the rest',
        'Folders that I can’t open go onto their own list. At the end, the tool says how many there were. A number that’s too small without a word is worse than no number.',
        6,
        6,
      ],
    ],
    looks: [
      shape(
        row('disk~ home~ photos music work*', '4:next', { name: 'notes', from: false }),
        'Two are open already, and three are waiting',
      ),
      shape(
        web('disk:0:0 home:1:0 link:2:1!', 'disk>home home>link link>disk:back!', '', 150),
        'The way that never ends',
      ),
      table(
        'Folder|Its files|With everything in it\nphotos|40 GB|40 GB\nmusic|12 GB|12 GB\nhome|1 GB|53 GB\ndisk|5 GB|58 GB',
      ),
      table('Done|80,000 folders, 58 GB\nskipped|2 links in a circle\nnot allowed|3 folders'),
    ],
    twists: [
      {
        name: 'I’d like to see something now',
        ask: 'People look at an empty window for 20 seconds. Can’t it show the large folders earlier?',
        weak: 'I’d show a bar that moves.',
        strong:
          'Take the oldest note instead of the newest one. Then it opens all folders near the top first, and goes deeper from there. After a second, all the large names are on the screen, and their numbers grow. It’s one small change in the code, and it turns “deep first” into “wide first.” The sum’s the same in the end.',
        at: [1, 2],
        look: table(
          'Take|After one second you see\nthe newest note|all of one folder, and nothing else\nthe oldest note|every folder at the top==',
        ),
      },
      {
        name: 'It changes while you count',
        ask: 'Somebody deletes a folder while your tool is running. It’s on your pile, and it’s gone.',
        weak: 'Then it crashes, and they start it again.',
        strong:
          'Then opening it fails, just like a folder that I may not read, and I already know what to do with those. The sum is a few files off. A disk never stands still, so the number was never going to be exact. I’d write down when it was counted.',
        at: [5],
        look: shape(
          row('disk~ home~ photos old! work*', '3:gone_by_now', { name: 'notes', from: false }),
          'A note about a folder that doesn’t exist anymore',
        ),
      },
      {
        name: 'Just raise the limit',
        ask: 'A colleague says you could simply give the program more room for calls. It’s one line.',
        weak: 'Great, then I’ll set it to the maximum.',
        strong:
          'For my own computer, I’d do that. But it’s a guess: 30,000 today, and 100,000 next year. And it doesn’t help with the circle. That one fills any amount of room, just a bit later. My pile costs five more lines, and then the question’s gone.',
        at: [1],
        look: shape(
          bars('ten_deep:0.002 limit:1 30_thousand:6! a_circle:20!', 1),
          'MB for calls that wait. A circle fills whatever you give it',
        ),
      },
    ],
    more: [
      [
        'So you’d never let a function call itself?',
        'I do it all the time. Folders are a beautiful case for it. But here, strangers decide how deep it goes, and then I want to have the pile in my own hands.',
      ],
      [
        'How do you test something like this?',
        'With a script that builds three nasty disks: one with 50,000 folders inside of each other, one with a circle, and one with a locked folder. All three have to end with an answer.',
      ],
      [
        'Why did it vanish without an error?',
        'When there’s no room left for calls, many systems stop the program on the spot. To print an error, it would have to call something. And that’s exactly what it can’t do anymore.',
      ],
    ],
    sheet: cheat(
      'Before something calls itself',
      'Ask: When does it stop?|Ask: Does it always get closer to that?|Ask: How deep, in the worst case?|Circles: Remember what you’ve seen|Too deep: Your own pile of notes|Newest note: Deep first|Oldest note: Wide first',
    ),
    model: sim(
      'alNotes',
      {},
      'Open every box with nothing but a pile of notes. Take the *oldest* or the *newest*, and watch how long the pile gets.',
      'over=1',
    ),
  },
]
// How often you have to cut until only one is left
function cuts(n: number, parts: number) {
  let k = 0
  for (; n > 1; k++) n = Math.ceil(n / parts)
  return k
}
