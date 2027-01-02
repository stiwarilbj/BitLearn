import { money, n0, type Case } from '../../interview/model.ts'
import { cheat, sim, table, wire } from '../../read/model.ts'
import { bars, bits, row, shape, spans, web } from '../../structures/draw.ts'
import { room, time } from '../../structures/talks/say.ts'
import { large, log2 } from './say.ts'

// Units 6 to 10: halves, one card that decides, sorting without comparing, after sorting, and exploring
export const middle: Case[] = [
  {
    title: 'Do we like the same music?',
    brief:
      'In our app, you put songs in order, from your favorite to the one you can’t stand. We’d like to tell people how much they agree with their friends. Our first try gives you a point for each song that’s on the same place in both lists. Nearly everybody gets zero. Even twins do. What number would you show, and how do you get it quickly?',
    aim: 'Can you turn a vague wish into a number first, and only then into a program?',
    asks: [
      [
        'Two lists are the same, but one has a new song on top. Do those two people agree?',
        'Yes, nearly completely!',
        'Your version says zero, because every song has moved down by one place. So places are the wrong thing to look at. I’d look at pairs: of two songs, which one do you like better?',
      ],
      [
        'Does everybody put the same songs in order?',
        'No. Two friends have about 2,000 songs in common.',
        'Then I only use those, and the others say nothing about the two of them.',
      ],
      [
        'How many friends does somebody have?',
        'About 300. The list should be there after a second.',
        'So I have three milliseconds for each friend. That’s my limit.',
      ],
      [
        'Are the favorites more important than the rest?',
        'Good question. People mostly talk about their top ten.',
        'For a start, every pair counts the same. I’ll build it so that a weight can be added later.',
      ],
    ],
    dials: [
      { name: 'Songs that both have', min: 10, max: 5000, step: 10, start: 2000 },
      { name: 'Friends', min: 1, max: 1000, step: 1, start: 300 },
      { name: 'Nanoseconds per comparison', min: 1, max: 50, step: 1, start: 10 },
    ],
    math: ([n, friends, ns]) => [
      ['Pairs of songs', n0((n * (n - 1)) / 2)],
      ['All pairs, for all friends', time(((n * (n - 1)) / 2) * friends * ns * 1e-9)],
      ['Comparisons while merging', n0(n * Math.ceil(log2(n)))],
      ['Those, for all friends', time(n * Math.ceil(log2(n)) * friends * ns * 1e-9)],
    ],
    say: ([n, friends, ns]) => {
      const all = ((n * (n - 1)) / 2) * friends * ns * 1e-9,
        some = n * Math.ceil(log2(n)) * friends * ns * 1e-9
      return all <= 1
        ? `Even looking at every pair takes only ${time(all)}. For numbers like these, I’d write two loops and go home.`
        : `Looking at every pair takes ${time(all)}. Sorting by halves takes ${time(some)}, and it counts the wrong pairs on the way. ${some <= 1 ? 'That fits into a second.' : 'That’s still too long, so I’d do it overnight and keep the result.'}`
    },
    plan: wire(
      'My order:0:0|A friend’s order:0:1|Songs that both have:1:0.5|Merge and count:2:0.5|Percent:3:0.5|Kept:3:1.5',
      '0>2 place 1, 2, 3 …|1>2 drop the others|2>3 my places, in the other order|3>4 wrong pairs|4>5 until a list changes',
      [3],
    ),
    steps: [
      [
        'Make two lists into one',
        'I number my songs 1, 2, 3 and so on. Then I go through my friend’s list and write down my number for each song. If we agreed on everything, this new list would be in order. Each pair that’s the wrong way around is something we disagree about.',
        3,
        2,
      ],
      [
        'Sort it, and count on the way',
        'I sort this list by halves. When I merge two sorted halves and take a card from the right one, it jumps over everything that’s left in the left half. That many pairs were wrong, and I add them all with one addition.',
        4,
        3,
      ],
      [
        'A number that people understand',
        'Nobody wants to hear “570,000 wrong pairs.” So I divide by the number of all pairs and turn it around: 100 percent means the same order, and 0 means exactly upside down. Two people who have nothing to do with each other get about 50.',
        5,
        4,
      ],
      [
        'Don’t do it twice',
        'Lists rarely change. So I keep the result for two friends until one of them moves a song. Then most visits don’t calculate anything.',
        6,
        5,
      ],
    ],
    looks: [
      shape(
        [
          row('1 2 3 4 5', '', { name: 'mine', from: false }),
          row('2 1 3 5* 4*', '', { name: 'the same songs, in my friend’s order', from: false }),
        ],
        'Two pairs are the wrong way around: 2 and 1, and 5 and 4',
      ),
      shape(
        [
          row('2~ 5! 7!', '', { name: 'left', from: false }),
          row('1~ 3* 4', '', { name: 'right', from: false }),
        ],
        'The 3 is next. It jumps over 5 and 7, so that’s 2 more pairs',
      ),
      shape(bars('Ben:71 Ines:7! Pia:86='), 'Percent of the pairs that they agree about with Ana'),
      table(
        'Who|Agree|Good until\nAna and Ben|71%|one of them moves a song\nAna and Pia|86%|one of them moves a song',
      ),
    ],
    twists: [
      {
        name: 'Strangers with the same taste',
        ask: 'People love it. Now we want to suggest strangers who like the same music. We have ten million users.',
        weak: 'Then I compare everybody with everybody, every night.',
        strong:
          'One comparison takes 0.2 milliseconds. One person against ten million takes 37 minutes, and everybody against everybody takes 700 years. So I need a rough filter first: only people who share at least five of their top 20 songs. That leaves a few hundred, and those I compare exactly. I might miss somebody, and nobody will ever know.',
        at: [2, 3],
        look: table(
          'Compare|Takes\none person, 300 friends|66 milliseconds\none person, everybody|37 minutes\neverybody, everybody|700 years!!',
        ),
      },
      {
        name: 'Two songs on the same place',
        ask: 'Some people say: I like these two exactly the same. We’d like to allow that.',
        weak: 'Then I take the one that comes first in the alphabet.',
        strong:
          'That would invent an opinion. If somebody has no opinion about a pair, I can’t disagree with it. So these pairs count for nobody, and I leave them out at the bottom as well, where I divide. While merging, equal numbers don’t count as wrong. I only have to be careful that it’s “larger” and not “larger or equal” there.',
        at: [3, 4],
        look: shape(
          row('1 2* 2* 3 4', '1:no 2:opinion', { from: false }),
          'Nine pairs count instead of ten',
        ),
      },
      {
        name: 'A hundred percent, with four songs',
        ask: 'Somebody has only four songs in common with me, and 100 percent. Now that person is at the top of my list. That’s silly.',
        weak: 'But it’s correct.',
        strong:
          'It’s correct, and it means nothing. With four songs, there are only 24 possible orders, so one in 24 strangers gets 100 percent by luck. I’d say “too few songs” for less than 20 in common. A number should only be shown if I’d be willing to bet on it.',
        at: [4],
        look: table(
          'Songs in common|All the same by luck\n4|1 in 24!!\n6|1 in 720\n10|1 in 3.6 million==',
        ),
      },
    ],
    more: [
      [
        'Why pairs, and not how far each song has moved?',
        'I could do that, too. But “in 86 of 100 pairs, you’d pick the same song” is a sentence that you can say to somebody at a party.',
      ],
      [
        'Is there a name for that number?',
        'Yes, it’s known as the Kendall tau distance. I’d look for a library that has it, and read how it deals with equal places. But I’m glad that I could explain it without the name.',
      ],
      [
        'How would you test it?',
        'With the two loops. They’re slow and obviously right. I make up a thousand short lists, and both ways have to give the same number each time.',
      ],
    ],
    sheet: cheat(
      'When two orders should be compared',
      'Places: Break as soon as one thing is new|Pairs: Which one of these two first?|Count: While merging, for free|Show: The part of all pairs, in percent|Few songs: Say that you don’t know|Millions of people: A rough filter first',
    ),
    model: sim(
      'alTaste',
      {},
      'Find the friend who likes nearly everything the other way around: at least *20* of 28 pairs.',
      'pairs>=20 over=1',
    ),
  },
  {
    title: 'The unlucky one percent',
    brief:
      'We sell ferry tickets. On average, a page takes 80 milliseconds, and our boss is happy. But the phone keeps ringing, and people tell us that it takes forever. I’d like to have one number on the wall: how long do the slowest one percent have to wait? There are three million page views in an hour, on 40 servers. And it should be new every minute.',
    aim: 'Do you know that you don’t have to sort everything to find one place in the order?',
    asks: [
      [
        'Is it about the single slowest view, or about the line where the slowest percent begins?',
        'The line. One single view could be somebody in a tunnel.',
        'Good. Then I need one place in the order: number 2,970,000 of three million. What comes before and after it can stay a mess.',
      ],
      [
        'Does it have to be exact?',
        'If it says 800 and it’s really 820, nobody would do anything else.',
        'So a few percent off is fine. That makes it a lot cheaper.',
      ],
      [
        'Where are the times now?',
        'Each server writes its own into a file.',
        'Then no server knows the answer alone. I have to put something together, and I’d rather not send three million numbers around.',
      ],
      [
        'And what do you do when the number’s high?',
        'Well, then we look for the reason.',
        'In that case, a number isn’t enough. I’d also keep a few of the slow views, with everything I know about them.',
      ],
    ],
    dials: [
      { name: 'Thousand page views in an hour', min: 10, max: 20000, step: 10, start: 3000 },
      { name: 'Nanoseconds for one look', min: 1, max: 50, step: 1, start: 10 },
      { name: 'Boxes to count in', min: 50, max: 1000, step: 10, start: 230 },
    ],
    math: ([k, ns, boxes]) => [
      ['Views above the line', n0(k * 10)],
      ['Sorting them all', time(k * 1000 * log2(k * 1000) * ns * 1e-9)],
      ['Only looking for that one place', time(k * 1000 * 3.4 * ns * 1e-9)],
      ['Counters on each server', room(boxes * 8)],
    ],
    say: ([k, ns, boxes]) =>
      `Sorting ${large(k * 1000)} times takes ${time(k * 1000 * log2(k * 1000) * ns * 1e-9)}. If I only care about one place, I can stop much earlier. And with ${n0(boxes)} boxes, a server sends ${room(boxes * 8)} a minute, no matter how many people come.`,
    plan: wire(
      'Page views:0:0.5|One place, exactly:1.5:0|The wall:3:0.5|Count in boxes:1:1|All servers added up:2:1|The slowest, in detail:0:1.5',
      '0>1 one server, one hour|1>2 number 2,970,000|0>3 one more in this box|3>4 every minute|4>2 where’s the line?|0>5 ten of them',
      [3, 4],
    ),
    steps: [
      [
        'The right number first',
        'I take one hour from one server and look for the line. I pick a time by chance and put the smaller ones left and the larger ones right. Then I only continue on the side with my place. That’s about three looks for each view, and nothing gets sorted. Now I know whether the phone is right.',
        3,
        2,
      ],
      [
        'Count, don’t collect',
        'For every minute, I don’t keep the times at all. I keep 230 boxes, each five percent wider than the one before, from one millisecond to a minute. Each view adds one to its box. To find the line, I add up the boxes from the top until I have one percent.',
        4,
        3,
      ],
      [
        'Add up the servers',
        'The boxes are the same on all 40 servers. So I can add them up, box by box, and get the boxes of the whole company. That’s the reason for the boxes. Lines can’t be added up, and counts can.',
        5,
        5,
      ],
      [
        'A few real ones',
        'Each server also keeps its ten slowest views of the minute: which page, which port, which step took so long. The number on the wall tells us that there’s a problem. These tell us which one.',
        6,
        6,
      ],
    ],
    looks: [
      shape(
        bars('1:61 2:64 3:70 4:71 5:75 6:80 7:88 8:95 9:410! 10:900!', 191),
        'Ten waiting times. The line is their average, and nobody waited like that',
      ),
      shape(
        bars('under_60:212 60–80:940* 80–100:630 100–400:120 400–1,000:61! over_1,000:37!'),
        'Every view only leaves a mark in its box',
      ),
      table(
        'Box|Server 1|Server 2|Together\n60 to 80 ms|940|300|1,240\n80 to 100 ms|630|210|840\nover a second|37|2|39',
      ),
      table(
        'Slow view|Took|Because of\nIsland timetable|4.1 s|the map\nIsland timetable|3.8 s|the map\nPayment|3.1 s|the bank',
      ),
    ],
    twists: [
      {
        name: 'Just take the average',
        ask: 'Each server already knows its own line. Can’t we simply take the average of those 40 numbers?',
        weak: 'Yes, an average of the averages should be close enough.',
        strong:
          'No. Say that one server is broken and has only 500 views, all of them slow, and the others have 100,000 quick ones each. The average of the lines treats them all the same, and it says something that’s true for nobody. Counts can be added up. Lines can’t. That’s why I collect boxes.',
        at: [4],
        look: table(
          'Server|Views|Its line\n1|100,000|120 ms\n2|500|9,000 ms\naverage of both|…|4,560 ms!!\nreally|100,500|150 ms==',
        ),
      },
      {
        name: 'It’s over, but the wall is still red',
        ask: 'At nine, everything was slow for five minutes. Now it’s a quarter to ten, all is well, and the wall’s still red. People think it’s broken.',
        weak: 'They just have to wait until ten.',
        strong:
          'The number covers the whole last hour, and the bad minutes are still in it. So I keep the boxes for each minute separately: 60 small sets. Every minute, I add the newest one and take the oldest one off. Then I can show two numbers from the same boxes, one for five minutes and one for the hour.',
        at: [3, 2],
        look: shape(
          row('8:59~ 9:00! 9:01! 9:02! … 9:44*', '0:goes_out 5:comes_in', { from: false, wide: 52 }),
          'A window of 60 minutes slides over the day',
        ),
      },
      {
        name: 'One in ten thousand',
        ask: 'Our largest customer wants a promise for 99.99 percent of their views.',
        weak: 'That’s the same number with more nines, no problem.',
        strong:
          'In an hour with three million views, that’s the slowest 300. Spread over 40 servers and 60 minutes, most minutes have none or one of them on each server. So I could still count it for an hour or a day, but never for a minute. And I’d ask what it would cost to keep that promise. With a ferry on a lonely island, the phone network alone will break it.',
        at: [3, 2],
        look: table('Line|Slower ones in an hour\n99%|30,000\n99.9%|3,000\n99.99%|300'),
      },
    ],
    more: [
      [
        'Why isn’t the average enough?',
        'Because nobody is average. Nine views with 75 and one with 900 make 158 on average. Nine people are happy, one hangs up, and the average knows neither of them.',
      ],
      [
        'How far off are your boxes?',
        'Five percent at most, since each is five percent wider than the last. And 230 of them are enough from one millisecond to a minute. That’s the nice thing about multiplying.',
      ],
      [
        'So you’d never look for the exact place?',
        'I would, once a night, for one server. It’s how I notice if my boxes have a mistake in them. The quick way and the exact way have to agree, apart from those five percent.',
      ],
    ],
    sheet: cheat(
      'When you need one place in the order',
      'Ask: Which place, and how exactly?|Exact: Pick one, split, go on with one side|Every minute: Count in boxes|Boxes: Each a bit wider than the one before|Many servers: Add up counts, never lines|Next to the number: A few real examples',
    ),
    model: sim(
      'alPick',
      {},
      'Find the card for place 8 with at most *21* looks, and leave all the others in a mess.',
      'found=1 looks<=21',
    ),
  },
  {
    title: 'Two billion numbers before sunrise',
    brief:
      'Every night, 30 phone companies send us the numbers of everybody who doesn’t want to get calls with ads. That’s two billion lines in total, and many numbers show up again and again. By six in the morning, we need a single file with each number once, in order. We have one computer with 4 GB of memory. Is that possible?',
    aim: 'Do you look at what you’re sorting before you start to compare?',
    asks: [
      [
        'What exactly does a number look like?',
        'Ten digits, and nothing else counts.',
        'Then there are only ten billion possible ones. If each of them gets one bit, that’s 1.25 GB, and it fits into memory. I might not have to compare anything.',
      ],
      [
        'When do the files arrive?',
        'Between midnight and one.',
        'So I have five hours. I’ll plan for one, because someday, something will go wrong and I’ll have to do it twice.',
      ],
      [
        'How fast is the disk?',
        'About 200 MB per second.',
        'All files together have 22 GB. Reading them takes two minutes. So the disk isn’t the problem, as long as I read from front to back.',
      ],
      [
        'What happens if the file is wrong?',
        'Somebody gets a call who didn’t want one. Then we pay a fine.',
        'A missing number is expensive, and one too many is harmless. I’ll remember that whenever I’m in doubt.',
      ],
    ],
    dials: [
      { name: 'Billion lines', min: 1, max: 40, step: 1, start: 2 },
      { name: 'GB of memory', min: 1, max: 64, step: 1, start: 4 },
      { name: 'MB per second from the disk', min: 50, max: 2000, step: 50, start: 200 },
    ],
    math: ([n, gb, mb]) => [
      ['All files together', room(n * 11e9)],
      ['Reading them once', time((n * 11e9) / (mb * 1e6))],
      ['Piles, if I sort what fits', n0(Math.ceil((n * 8) / gb))],
      ['Writing piles and merging them', time((n * 11e9 * 4) / (mb * 1e6))],
    ],
    say: ([n, gb, mb]) =>
      gb >= 2
        ? `One bit for each possible number takes 1.25 GB, and there are ${gb} GB. So I read everything once, in ${time((n * 11e9) / (mb * 1e6))}, and switch on bits. The sorted piles would work as well, but they’d have to go over the disk four times.`
        : `With ${gb} GB, the bits for all numbers don’t fit. Then I do it in two rounds, first the numbers from 0 to 4, and then those from 5 to 9. That’s ${time((2 * n * 11e9) / (mb * 1e6))} of reading.`,
    plan: wire(
      '30 files:0:0|Check the line:1:0|Ten billion bits:2:0|One clean file:3:0|Strange lines:1:1|Look at it before six:3:1',
      '0>1 one after the other|1>2 switch on its bit|2>3 walk along, write down|1>4 not ten digits|3>5 is that plausible?',
      [2],
    ),
    steps: [
      [
        'Read each line once',
        'The files are read from front to back, one after the other. I take out spaces and dashes, and then it has to be ten digits. That’s all I ever do with a line, and I never need it again.',
        2,
        1,
      ],
      [
        'A bit for each number there could be',
        'The number itself is the address. For 2025550143, I switch on bit number 2,025,550,143. If it comes up again, it’s on already, and nothing happens. So the doubles disappear without anybody looking for them.',
        3,
        2,
      ],
      [
        'Walk along and write',
        'Now I go from the first bit to the last one. Wherever one’s on, I write down its number, with all ten digits. The file is in order, and I haven’t compared two numbers even once.',
        4,
        3,
      ],
      [
        'Don’t trust anybody at six',
        'Strange lines go into their own file, and I count them. Before the file goes out, I compare it with yesterday’s. If a company sent nothing, or the file is suddenly half as long, somebody gets a call before the others do.',
        6,
        5,
      ],
    ],
    looks: [
      table(
        'As it arrives|As I use it\n202 555-0143|2025550143\n(202) 555 0171|2025550171\n555-01|strange',
      ),
      shape(
        bits('00101100', '2 4 5', '2:0002 5:0005'),
        'Bits 2, 4 and 5 are on. The same number twice changes nothing',
      ),
      shape(
        row('0002 0004 0005', '', { name: 'the clean file', from: false }),
        'In order, and each of them once',
      ),
      table(
        'Check|Yesterday|Today\nlines|2.0 billion|1.9 billion\nnumbers|412 million|413 million\nstrange|212|198\nfiles|30|29!!',
      ),
    ],
    twists: [
      {
        name: 'Fifteen digits',
        ask: 'Next year, we’ll do this for the whole world. Then numbers have up to 15 digits.',
        weak: 'Then I need more memory for the bits.',
        strong:
          'One bit for each possible number would now be 125,000 GB, and nearly all of them would be off. So that trick only works for small numbers. Now I sort as much as fits into memory, write it to the disk, and do that four times. Then I merge the four piles, with one finger in each of them. That’s how you sort what doesn’t fit, and it’s easily done within the hour.',
        at: [2],
        look: shape(
          spans(
            'pile 1:0-2|pile 2:2-4|pile 3:4-6|pile 4:6-8|one file:8-14_merge*',
            14,
            'the order of the work',
          ),
          'Sort what fits, then merge everything at once',
        ),
      },
      {
        name: 'The power’s gone at three',
        ask: 'The power goes out in the middle of it. What now?',
        weak: 'Then it starts all over again.',
        strong:
          'After each file, I save the bits to the disk, together with a list of the files that are done. That’s a few seconds each time. If it stops in the middle of file 17, I load the bits and read file 17 again from the start. That’s harmless: switching on a bit that’s already on changes nothing. So doing it twice isn’t a mistake here.',
        at: [2, 0],
        look: shape(
          row('15= 16= 17! 18 19', '1:saved 2:once_more', { name: 'files', from: false }),
          'It never has to go back more than one file',
        ),
      },
      {
        name: 'And how often was it sent?',
        ask: 'We’d also like to know how many of the 30 companies sent each number.',
        weak: 'Then I need a normal table, and that doesn’t fit.',
        strong:
          'To count to 30, I need five bits for each number instead of one. That’s 6.25 GB, and I only have 4. So I do it in two rounds: first only numbers that begin with 0 to 4, and then the others. Each round needs half of it. Reading everything twice costs two more minutes, and I have hours.',
        at: [2],
        look: table(
          'For each number|Memory|Rounds\non or off|1.25 GB|1\ncount to 30|6.25 GB|2, with 3.1 GB each',
        ),
      },
    ],
    more: [
      [
        'Everybody says that sorting takes n times log n. Did you just beat that?',
        'That’s only true if you compare. I haven’t compared anything. I knew what the numbers look like, and that they’re not too long. With names, it wouldn’t have worked.',
      ],
      [
        'Why not simply put them into a table that remembers what it’s seen?',
        'With half a billion different numbers, such a table would need about 10 GB. Most of it’s only there to find things. With the bits, the number itself tells me where to look.',
      ],
      [
        'What about numbers that begin with a zero?',
        'They’re why I don’t calculate with them for long. 0005550143 is bit 5,550,143, and when I write it down, I fill it up to ten digits again. I’d have a test just for that.',
      ],
    ],
    sheet: cheat(
      'When it’s a lot to sort',
      'Ask: What do they look like? How many are possible?|Few possible ones: Count, or one bit each|Doesn’t fit: Sort pieces, then merge them all|The disk: Read from front to back, and rarely|Doubles: Vanish if the value is the address|A crash: Make it safe to do twice',
    ),
    model: sim(
      'alTable',
      {},
      'Your table’s small, and each trip to the shelf takes time. Get down to *three* trips, with room for at most *five* cards.',
      'trips<=3 room<=5',
    ),
  },
  {
    title: 'Eighty buses, and how many plugs?',
    brief:
      'Our city is getting 80 electric buses. In the evening, they come back to the yard, get charged, and leave again in the morning. The company that sells the chargers says: one for each bus, just to be safe. Each costs $50,000. So that’s four million dollars. You have the timetable here. How many do we really need?',
    aim: 'Do you notice that it’s about the busiest moment, and not about the number of buses?',
    asks: [
      [
        'How long is a bus at the charger?',
        'About three hours. It depends on the line.',
        '80 times three is 240 hours of charging. A plug has about nine hours each night. So fewer than 27 can’t work, whatever anybody plans.',
      ],
      [
        'When do they come back, and when do they leave?',
        'The first one’s back at seven, and the last one at one in the morning. They leave from four o’clock on.',
        'So they don’t all come at once. While the last ones arrive, the first ones are done already.',
      ],
      [
        'Could somebody move the buses at night?',
        'There’s a night shift of two. So yes, but not all the time.',
        'Then a bus may wait for its turn. That makes it a different question, with a better answer.',
      ],
      [
        'Is there enough electricity?',
        'That’s a good question. I’ll have to ask.',
        'Please do. It may be that the plugs aren’t what we run out of.',
      ],
    ],
    dials: [
      { name: 'Buses', min: 10, max: 300, step: 10, start: 80 },
      { name: 'Hours at the charger', min: 1, max: 8, step: 1, start: 3 },
      { name: 'Hours in the night', min: 8, max: 12, step: 1, start: 9 },
    ],
    math: ([n, h, night]) => [
      ['Hours of charging', n0(n * h)],
      ['If each one plugs in right away', n0(Math.min(n, Math.ceil((n * h) / 6)))],
      ['If they may wait for their turn', n0(Math.ceil((n * h) / night))],
      ['Saved, compared to one each', money((n - Math.ceil((n * h) / night)) * 50000)],
    ],
    say: ([n, h, night]) => {
      const now = Math.min(n, Math.ceil((n * h) / 6)),
        later = Math.ceil((n * h) / night)
      return later >= n
        ? 'If a bus needs the whole night, each of them needs its own plug. Then the company is right.'
        : `The buses come back over six hours. If each plugs in right away, at most ${now} are at a charger at the same time. If they may wait, ${later} are enough, but only if no plug is ever empty. I’d look for something in between.`
    },
    plan: wire(
      'Timetable:0:0|All moments in order:1:0|A counter:2:0|How many chargers:3:0|Which bus, which plug:2:1|List for the night shift:3:1',
      '0>1 two for each bus|1>2 plus one, minus one|2>3 the highest it gets|1>4 the one that’s free|4>5 at 11:10, bus 23 to plug 4|5>3 is it still enough?',
      [2],
    ),
    steps: [
      [
        'Two moments for each bus',
        'A bus comes, and a bus is done. I don’t care about anything in between, because nothing changes there. That’s 160 moments, and I put them in order.',
        2,
        1,
      ],
      [
        'Count once through the night',
        'I walk through the moments. If one comes, plus one. If one’s done, minus one. The highest number on the way is how many chargers we need if nobody ever waits. If two things happen at the same minute, the one that leaves goes first, or I’d count a charger too many.',
        4,
        3,
      ],
      [
        'Give each bus a plug',
        'In the same order, each bus gets a plug that’s free, and a new one only if there’s none. That never needs more than the number I’ve counted. So the count isn’t just a limit, it’s also a plan.',
        5,
        4,
      ],
      [
        'Now let them wait',
        'Fewer chargers are possible if somebody moves a bus now and then. The bus that leaves first gets charged first. I try it with 39, 38, 37 and so on, until one leaves with an empty battery. Then I add three, because real nights aren’t like timetables.',
        6,
        6,
      ],
    ],
    looks: [
      shape(
        spans('bus 12:0-3|bus 31:1-4|bus 8:2-5|bus 77:4-7', 8, 'hours after seven'),
        'Each bus has a moment when it comes, and one when it’s done',
      ),
      shape(
        row('+1 +1 +1* −1 −1 +1 −1 −1', '2:three_now', { from: false }),
        'The counter goes 1, 2, 3, 2, 1, 2, 1, 0. So we need three',
      ),
      shape(
        spans('plug 1:0-3_12 4-7_77|plug 2:1-4_31|plug 3:2-5_8', 8, 'hours after seven'),
        'Bus 77 takes the plug that bus 12 had',
      ),
      table(
        'Time|What to do\n10:00 p.m.|bus 12 off plug 1, bus 54 on\n11:10 p.m.|bus 40 off plug 4, bus 23 on\n11:40 p.m.|bus 66 off plug 2, bus 19 on',
      ),
    ],
    twists: [
      {
        name: 'The power company calls',
        ask: 'I’ve asked. We get at most 2,000 kilowatts. Each charger takes 150.',
        weak: 'Then I’d buy fewer chargers.',
        strong:
          'That changes everything. 80 buses need 36,000 kilowatt-hours. In nine hours, 2,000 kilowatts give us 18,000. So that’s enough for half of the buses, and no plan in the world can fix it. I’d tell you today, before anybody orders anything. We need a larger cable, or the buses have to charge during the day, too.',
        at: [3],
        look: shape(bars('needed:36 possible:18!'), 'Thousand kilowatt-hours in one night'),
      },
      {
        name: 'A charger breaks at midnight',
        ask: 'It’s midnight, and charger 7 is dead. The night shift calls you.',
        weak: 'They’ll have to figure it out themselves.',
        strong:
          'Then the plan’s made again, from now on, with one plug less. What’s charging stays where it is. All the others line up by when they leave, and the earliest one goes first. It takes less than a second, and the night shift gets a new list. That’s why I want a program, and not one good plan on paper.',
        at: [4, 5],
        look: shape(
          row('4:10* 4:25 5:00 5:40 6:30', '0:first', {
            name: 'waiting, by when they leave',
            from: false,
            wide: 52,
          }),
          'Whoever has to leave first gets the next free plug',
        ),
      },
      {
        name: 'Not every bus needs three hours',
        ask: 'In January, a bus needs up to five hours. In May, some need only one.',
        weak: 'Then I calculate with the average.',
        strong:
          'The yard has to work on the worst night, and not on the average one. So I’d take the coldest night of last winter and count for that one. In May, half of the plugs will stand around, and that’s okay. Or you keep a few old buses for January. I can calculate both, and you decide what’s cheaper.',
        at: [2, 3],
        look: shape(bars('May:14 October:27 January:45!'), 'Chargers, if they may wait for their turn'),
      },
    ],
    more: [
      [
        'How can you be sure that fewer wouldn’t be enough?',
        'Because at the busiest moment, that many buses are at a charger at the same time. I can tell you the minute. Nobody can plug two buses into one.',
      ],
      [
        'And if a bus comes back late?',
        'That’s what the three extra ones are for. I’d also play last year’s real arrivals, and not just the timetable. Then we’d see how often it would’ve been tight.',
      ],
      [
        'Where else would this work?',
        'For meeting rooms, beds in a hospital, or people at a checkout. Whenever things come and go, I only need the moments when something changes.',
      ],
    ],
    sheet: cheat(
      'When things come and go',
      'Ask: How many at once, at the worst moment?|List: Each start and each end, in order|Count: Plus one, minus one|Same minute: First the one that leaves|At least: All hours, divided by the night|May wait: The earliest deadline first|Before you buy: What else could run out?',
    ),
    model: sim(
      'alRooms',
      {},
      'See what a careless order costs. Place the twelve bookings so that you need at least *four* rooms.',
      'rooms>=4 over=1',
    ),
  },
  {
    title: 'The pipe in Mill Street',
    brief:
      'We take care of a city’s water. When a pipe bursts, somebody has to close the right valves within minutes, and we have to tell people who’ll have no water. Today, one colleague looks at a large paper map and knows it after half an hour. That colleague retires in May. Could a program know it, too?',
    aim: 'Do you see a map as places and connections, and walk through it step by step?',
    asks: [
      [
        'Do you have the map as data?',
        'Yes, 60,000 pieces of pipe. For each one, we know what’s at its two ends.',
        'Then I have everything I need: places, and what’s connected to what. How it looks on paper doesn’t matter.',
      ],
      [
        'Which way does the water flow?',
        'Any way, really. It goes where it’s needed.',
        'So each pipe can be used in both directions. If I can get from A to B, I can also get back.',
      ],
      [
        'How many places does the water come from?',
        'Two waterworks and five towers.',
        'Then a house is only dry if it can’t be reached from any of these seven.',
      ],
      [
        'Are all the valves okay?',
        'Haha. No. A few haven’t been turned in 40 years.',
        'So my answer can’t be final. Somebody at the valve has to be able to say “this one’s stuck,” and get a new answer.',
      ],
    ],
    dials: [
      { name: 'Pieces of pipe', min: 1000, max: 500000, step: 1000, start: 60000 },
      { name: 'Pieces between two valves', min: 2, max: 20, step: 1, start: 6 },
      { name: 'Microseconds per look', min: 1, max: 20, step: 1, start: 5 },
    ],
    math: ([n, gap, us]) => [
      ['Valves, about', n0(n / gap)],
      ['Looks for both searches', n0(n * 4)],
      ['Time for both', time(n * 4 * us * 1e-6)],
      ['Trying out each valve once', time((n / gap) * n * 2 * us * 1e-6)],
    ],
    say: ([n, gap, us]) =>
      `Two walks through the whole map take ${time(n * 4 * us * 1e-6)}. Your colleague needs half an hour. And at night, I could try what happens if each of the ${n0(n / gap)} valves is closed. That takes ${time((n / gap) * n * 2 * us * 1e-6)}.`,
    plan: wire(
      'Map as data:0:0|Walk from the leak:1:0|Valves to close:2:0|Walk from the waterworks:1:1|Who’s dry:2:1|Messages:3:1',
      '0>1 start at the burst pipe|1>2 stop at each valve|0>3 start at all seven|2>3 these are closed now|3>4 never reached|4>5 by address',
      [1, 3],
    ),
    steps: [
      [
        'A map that a program can read',
        'For each place, I write down which pipes end there. That’s the whole map. I don’t need the streets for now, only who’s next to whom.',
        1,
        0,
      ],
      [
        'Walk from the leak, and stop at valves',
        'I start at the burst pipe and go on in every direction, from place to place. Wherever there’s a valve, I stop and write it down. When there’s nowhere left to go, my list has exactly those valves that cut off the leak, and not a single one more.',
        3,
        2,
      ],
      [
        'Walk from the waterworks',
        'Now I pretend those valves are closed, and I start again at all seven sources at once. Everything I reach still has water. The others are dry, even if they’re ten streets away from the leak. That’s what people forget when they look at a map.',
        5,
        5,
      ],
      [
        'Tell them',
        'Each pipe knows the houses on it. So the dry pipes turn into addresses, and the addresses into messages. The hospital and the school come first, and that’s a list that somebody has to keep up to date.',
        6,
        6,
      ],
    ],
    looks: [
      table('Place|Connected to\nA|B, C\nB|A, D\nC|A, D, valve 7\nD|B, C'),
      shape(
        web(
          'valve_7:0:1* A:1:1 leak:2:1! B:2:0 valve_9:3:0* C:3:1 valve_2:4:1*',
          'valve_7-A A-leak leak-B B-valve_9 leak-C C-valve_2',
          '',
          160,
        ),
        'The walk ends at valves 7, 9 and 2. Those three have to be closed',
      ),
      shape(
        web(
          'source:0:0= D:1:0= valve_7:2:0! leak:3:0! E:3:1- F:2:1-',
          'source-D D-valve_7 valve_7-leak leak-E E-F',
          '',
          160,
        ),
        'E and F are fine themselves, but the water can’t get there anymore',
      ),
      table(
        'Who|Until when|How\nthe hospital|first|a call\nMill Street 1 to 48|9 p.m.|a text message\nthe school|9 p.m.|a call',
      ),
    ],
    twists: [
      {
        name: 'Valve 9 is stuck',
        ask: 'The crew is out there in the dark. Valve 9 doesn’t move.',
        weak: 'Then they need a bigger wrench.',
        strong:
          'They tap “stuck” on their phone. From then on, valve 9 isn’t a valve for me, just a piece of pipe. The same walk goes right through it and stops at the next ones behind it. A second later, they have a new list, and maybe 30 more houses get a message. And valve 9 is on the list for repairs.',
        at: [1, 2],
        look: shape(
          web(
            'leak:0:0! B:1:0 stuck:2:0~ G:3:0 valve_5:4:0*',
            'leak-B B-stuck stuck-G G-valve_5',
            '',
            90,
          ),
          'The walk goes through it and ends at valve 5',
        ),
      },
      {
        name: 'Which pipe should never break?',
        ask: 'We have money to lay a few new pipes. Where are they worth the most?',
        weak: 'Where the oldest pipes are.',
        strong:
          'Where a whole part of the city depends on a single pipe. At night, I take out each piece of pipe once, and count how many houses are dry. That’s ten hours of computer time, once a year. The longest list wins. There’s also a clever way that finds all such pipes in one walk, but for once a year, I wouldn’t bother.',
        at: [3, 4],
        look: shape(
          bars('pipe_812:5200! pipe_77:2900! pipe_4010:640 pipe_9:0='),
          'Houses without water, if this one breaks',
        ),
      },
      {
        name: 'There is a way, and still no water',
        ask: 'Your program said the houses on the hill were fine. They weren’t. People there had no water for a day.',
        weak: 'The map must have been wrong.',
        strong:
          'No, my program was. It only asks if there’s a way for the water. It doesn’t ask if enough comes through, or if it makes it up the hill. That’s a different kind of calculation, with pressure and heights, and there are programs for it. For now, I’d mark those houses in yellow: “only connected through one thin pipe.” And I should’ve told you in the beginning what my answer doesn’t cover.',
        at: [3, 5],
        look: table(
          'The program asks|Does it know?\nIs there a way?|yes\nDoes enough come through?|no!!\nDoes it get up the hill?|no!!',
        ),
      },
    ],
    more: [
      [
        'How do you find out whether it’s right?',
        'I’d take the last 50 bursts, and compare my valves with the ones that were really closed. Wherever they’re different, I ask your colleague. One of us will learn something.',
      ],
      [
        'Your colleague knows things that aren’t on any map. What about those?',
        'That’s the most important part until May. “Valve 812 turns the other way,” or “this pipe was never connected.” I’d walk around with them for two weeks, and every sentence like that goes into the map.',
      ],
      [
        'Does it matter if you go wide or deep?',
        'Not for the answer, since I want everything I can reach. For the crew, I’d go wide. Then the closest valves come first on the list, and they can start walking.',
      ],
    ],
    sheet: cheat(
      'When it’s about what’s connected',
      'Map: Places, and who’s next to whom|Walk: Start, go on, never twice|Stop signs: Where the walk may not go|Several starts: Put them all in at once|Who’s cut off: Everybody you didn’t reach|Be honest: A way isn’t the same as enough water',
    ),
    model: sim(
      'alCrumbs',
      {},
      'Let each place remember the way back with an *arrow*. Then find one that’s at least *12* doors away.',
      'arrows=1 doors>=12',
    ),
  },
]
