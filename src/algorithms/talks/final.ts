import { n0, type Case } from '../../interview/model.ts'
import { cheat, sim, table, wire } from '../../read/model.ts'
import { bars, cells, row, shape, spans, web } from '../../structures/draw.ts'
import { room, time } from '../../structures/talks/say.ts'
import { huge, log2 } from './say.ts'

// Units 11 to 14: the quickest way, the best one now, try and take it back, and write it down once
export const final: Case[] = [
  {
    title: 'The bridge is up',
    brief:
      'Our city has a harbor and four drawbridges. When a ship comes, a bridge is up for about ten minutes. Twice last month, an ambulance stood in front of one, while there was another way that takes only three minutes longer. Our drivers use the same app as everybody else. We do know when the ships come. What would you build?',
    aim: 'Do you know why the usual way of finding the quickest route works, and can you tell whether it still does here?',
    asks: [
      [
        'How long before do you know that a ship is coming?',
        'The harbor tells us an hour ahead. It’s usually right to within three minutes.',
        'So for each bridge, I know from when until when it’s closed. And I know how wrong that can be.',
      ],
      [
        'May an ambulance wait in front of a bridge, if that’s the quickest?',
        'Sure, if it only takes another minute.',
        'Good. Because then it’s never bad to arrive somewhere early. In the worst case, you wait. That one sentence makes the whole thing easy.',
      ],
      [
        'What counts, the shortest way or the earliest arrival?',
        'The arrival. Nobody cares about the miles.',
        'Then every place gets a time of day instead of a distance: the earliest moment I can be there.',
      ],
      [
        'Do you always know which hospital it’ll be?',
        'No. Sometimes, we take the one that’s closest.',
        'That doesn’t cost anything extra. I go outward from the ambulance and stop at the first hospital I reach.',
      ],
    ],
    dials: [
      { name: 'Crossings in the city', min: 1000, max: 200000, step: 1000, start: 40000 },
      { name: 'Streets per crossing', min: 2, max: 6, step: 1, start: 3 },
      { name: 'Nanoseconds for one step', min: 20, max: 500, step: 10, start: 100 },
    ],
    math: ([n, m, ns]) => {
      const steps = (n + n * m) * Math.ceil(log2(n))
      return [
        ['Steps for one way, at most', n0(steps)],
        ['Time for that', time(steps * ns * 1e-9)],
        ['New ways per minute', n0(60 / (steps * ns * 1e-9))],
        ['A table of all ways', room(n * n * 4)],
      ]
    },
    say: ([n, m, ns]) => {
      const s = (n + n * m) * Math.ceil(log2(n)) * ns * 1e-9
      return `One way takes ${time(s)}, even if the search looks at the whole city. ${s < 1 ? 'So I can find a new one every 30 seconds for each ambulance.' : 'That’s slow for somebody in a hurry, so I’d search toward the hospital and not in all directions.'} A table with all ways would need ${room(n * n * 4)}, and it’d be wrong as soon as a ship moves.`
    },
    plan: wire(
      'Ambulance:0:0|Search by arrival:1:0|Streets in minutes:1:1|When bridges are up:2:1|The way:2:0|Look again:3:0',
      '0>1 here, and now|2>1 what’s next to what|3>1 up from, until|1>4 first to be there|4>5 every 30 seconds',
      [1],
    ),
    steps: [
      [
        'The nearest in time',
        'I start at the ambulance, at this minute. Of all crossings I could go to next, I take the one that I reach first. Its time is final, because every other way would already be later by now. Then I look at its streets and go on, until I’m at the hospital.',
        3,
        2,
      ],
      [
        'A bridge is a street with opening times',
        'For a bridge, I ask a second question: when would I be there? If it’s down, I drive across. If it’s up, I add the minutes until it’s down again. So waiting is simply part of the time, and the search decides by itself if the other way is better.',
        4,
        3,
      ],
      [
        'Show the way, and the reason',
        'The driver sees the route and one sentence: “North Bridge is up until 2:14, so we go around it. Three minutes longer.” Without the sentence, a driver who knows the city will ignore the app.',
        5,
        4,
      ],
      [
        'Look again every 30 seconds',
        'Ships come early, and streets get blocked. So the search starts again every 30 seconds, from wherever the ambulance is right now. What has been driven doesn’t count anymore, only what’s still ahead.',
        6,
        5,
      ],
    ],
    looks: [
      shape(
        web(
          'ambulance:0:0* B:1.5:0 C:0:1 bridge:1.5:1 hospital:3:0=',
          'ambulance-B:6 ambulance-C:2 C-bridge:3 bridge-hospital:2 B-hospital:4',
          '',
          170,
        ),
        'Minutes for each street. Over the bridge, it’s 7, and around it, it’s 10',
      ),
      shape(
        spans(
          'North Bridge:0-4_down= 4-14_up! 14-20_down=|the way around:0-20_always_open=',
          20,
          'minutes from now',
        ),
        'Be there within four minutes, or it gets expensive',
      ),
      table(
        'Way|There at|Because\nover the bridge|2:16|up until 2:14\naround it|2:10|==nothing in the way',
      ),
      table(
        'At|The app says\n2:00|over the bridge, 7 minutes\n2:01|the ship’s early!!\n2:01|turn around, 11 minutes',
      ),
    ],
    twists: [
      {
        name: 'The ship is early',
        ask: 'The ambulance is already in the street to the bridge. Now the harbor says that the ship’s early.',
        weak: 'It has to wait. It’s nearly there.',
        strong:
          'The next search starts from here, one minute later, and it doesn’t care why we’re here. If turning around gets us there at 2:12 and waiting at 2:16, it says to turn around. People find that hard, because they’ve already come this far. That’s exactly why a program should say it.',
        at: [5, 3],
        look: table('From here|There at\nwait for the bridge|2:16\nturn around now|2:12=='),
      },
      {
        name: 'Three minutes wrong',
        ask: 'Sometimes, the bridge goes up three minutes before the time that we were given.',
        weak: 'I’d trust the harbor. They know best.',
        strong:
          'Then arriving one minute before it goes up is a bet, and I don’t want to bet with an ambulance. I add three minutes on each side: for the search, the bridge is closed a bit longer than it really is. Sometimes that costs two minutes for nothing. But the bad surprise of ten minutes gets rare. How much safety it should be isn’t my decision. I’d show both numbers to the people who drive.',
        at: [3],
        look: shape(
          spans('the harbor says:4-14_up!|the search uses:1-17_maybe_up!', 20, 'minutes from now'),
          'Three minutes more on each side',
        ),
      },
      {
        name: 'A faster search',
        ask: 'Next year, this will run for a whole country, with 20 million crossings.',
        weak: 'Then we need a much larger computer.',
        strong:
          'Most of those are in the wrong direction. I’d add a guess to each time: the straight line to the hospital, at the highest speed there is. As long as the guess is never too long, the answer stays right, and the search runs toward the hospital and not in circles. For a whole country, I’d also calculate the highways in advance. But the bridges and the last miles always stay fresh.',
        at: [1],
        look: shape(
          bars('by_time:95! time_and_distance:26= distance_only:24'),
          'Places entered on the map from unit 11. The last one finds a longer way',
        ),
      },
    ],
    more: [
      [
        'When would that search give wrong answers?',
        'If leaving later could get you there earlier. Or if a street gave you time back. Neither happens on a road. But with trains, for example, I’d think about it again.',
      ],
      [
        'Why doesn’t the normal app know about the bridges?',
        'It sees them when cars are already standing there. That’s often too late. You have something that it doesn’t: tomorrow’s ships.',
      ],
      [
        'How would you know if it helps?',
        'I’d play last month’s drives again, with the real ships. For each drive: when did it get there, and when would it have? Before that, I wouldn’t put it into an ambulance.',
      ],
    ],
    sheet: cheat(
      'When the time decides',
      'Every place gets: The earliest arrival|Next: Always the one you reach first|Waiting: Is part of the time|Works if: Early is never worse than late|Not sure: Make the closed time a bit longer|On the way: Start again from here|Large map: Add a guess that’s never too long',
    ),
    model: sim(
      'alNose',
      {},
      'Somebody’s in a real hurry to *find* a way. Enter at most *24* places, and look at what it costs.',
      'entered<=24 over=1',
    ),
  },
  {
    title: 'One telescope and forty wishes',
    brief:
      'We have a large telescope on a mountain. For tonight, 40 astronomers have sent us a wish. Each needs the telescope for a certain time, because their star is only visible then. Until now, whoever asked first has gone first. Last night, only five of them got a turn, and the others are angry. How should we choose?',
    aim: 'Can you find a simple rule, and can you also say why it’s right?',
    asks: [
      [
        'Can a wish be moved a little?',
        'No. The star doesn’t wait.',
        'So each wish has a fixed start and a fixed end. Either it fits, or it doesn’t.',
      ],
      [
        'What’s a good night: many happy people, or important science?',
        'For now, as many people as possible. Important is a word that starts fights here.',
        'Then every wish counts the same. If that changes, I have to start over, so I’d like to come back to it later.',
      ],
      [
        'How long does it take to turn the telescope?',
        'Five minutes.',
        'I’ll add five minutes to the end of each wish. After that, I can forget about the turning.',
      ],
      [
        'What if two of them want the same star at the same time?',
        'Oh, that happens. They could share the pictures.',
        'Then I put those together before anything else. That’s the cheapest way to make two people happy.',
      ],
    ],
    dials: [
      { name: 'Wishes', min: 5, max: 200, step: 5, start: 40 },
      { name: 'Minutes for a wish', min: 10, max: 180, step: 10, start: 60 },
      { name: 'Hours of darkness', min: 6, max: 14, step: 1, start: 9 },
    ],
    math: ([n, min, dark]) => [
      ['Ways to choose some of them', huge(n * Math.log10(2))],
      ['Hours that they all want', n0((n * min) / 60)],
      ['Turns that fit, at most', n0(Math.min(n, Math.floor((dark * 60) / (min + 5))))],
      ['Steps to sort and choose', n0(n * Math.ceil(log2(n)) + n)],
    ],
    say: ([n, min, dark]) => {
      const fit = Math.min(n, Math.floor((dark * 60) / (min + 5)))
      return fit >= n
        ? 'If they’re this short, all of them could fit, unless several want the same hour. Then it’s only about those.'
        : `There are ${n0((n * min) / 60)} hours of wishes for ${dark} hours of darkness. More than ${fit} turns can’t fit, whatever anybody does. Trying all ways is hopeless, but sorting ${n} wishes takes ${n0(n * Math.ceil(log2(n)) + n)} steps.`
    },
    plan: wire(
      'Wishes:0:0|Plus five minutes:1:0|In order of their end:2:0|Take what still fits:3:0|Tonight’s plan:3:1|Who has waited longest?:2:1',
      '0>1 same star? put together|1>2 sort once|2>3 one after the other|3>4 from now on|5>4 if two would fit',
      [2],
    ),
    steps: [
      [
        'Clean up the wishes',
        'Two wishes for the same star become one. Each gets five minutes more at the end. It’s dull work, but it makes the rest simple: now I only have to look at starts and ends.',
        2,
        1,
      ],
      [
        'The one that’s done first',
        'I sort them by when they end. Then I go through the list and take each one that starts after the last one I took is done. That’s all. It isn’t the shortest one, and it isn’t the one that starts first. The earliest end leaves the most time for everybody else.',
        4,
        3,
      ],
      [
        'Why nobody can do better',
        'Take any perfect plan, and swap its first wish for the one that ends first. It can’t get in the way of anything, since it’s over sooner. So the plan’s still perfect. Do the same with the second one, and so on. In the end, it’s my plan, and it has just as many wishes.',
        5,
        4,
      ],
      [
        'Make it fair over time',
        'If two wishes end at the same minute, the rule doesn’t care, so I can. The one that has waited for more nights goes first. That costs nobody a turn, and it calms people down.',
        6,
        5,
      ],
    ],
    looks: [
      shape(
        spans('Ana:0-2|Ben:0-2|Zoe:1-4|Kit:3-5', 9, 'hours after dark'),
        'Ana and Ben want the same star. So they can share',
      ),
      shape(
        spans(
          '1:0-2_take=|2:1-3_no~|3:2-4_take=|4:0-5_no~|5:4-7_take=|6:6-8_no~|7:7-9_take=',
          9,
          'hours after dark',
        ),
        'In order of their end. Four of seven get a turn',
      ),
      shape(
        spans('a perfect plan:1-3! 3-5 6-9|swapped:0-2= 3-5 6-9', 9, 'hours after dark'),
        'The green one ends earlier, so it can’t get in anybody’s way',
      ),
      table('Ends at 11 p.m.|Nights without a turn\nZoe|4==\nKit|1'),
    ],
    twists: [
      {
        name: 'Now it’s about importance after all',
        ask: 'The director has given out points from 1 to 10. A black hole gets 10, an old moon gets 2. Now we want as many points as possible.',
        weak: 'Then I take the ones with the most points first.',
        strong:
          'A 10 that takes the whole night could push out five wishes with 8 points each. So that rule fails, and my old one doesn’t look at points at all. I still sort by the end. But now, I ask twice for each wish. Without it: the best up to here. With it: its points, plus the best plan that’s done before it starts. I write down the larger number, and go on. That’s 40 lines on a sheet of paper.',
        at: [3],
        look: table(
          'Wish|Without it|With it|Best so far\n1, 5 points|0|5|5\n2, 9 points|5|9|9\n3, 6 points|9|5 + 6|11==',
        ),
      },
      {
        name: 'Clouds at two in the morning',
        ask: 'At two, clouds come in for an hour. The plan’s ruined.',
        weak: 'Then the night’s over.',
        strong:
          'The same program runs again, with the wishes that start after three. It takes less than a second. Whoever has lost their turn is allowed to go first at the next tie. I wouldn’t try to save the old plan, because it was the best one for another night.',
        at: [4, 2],
        look: shape(
          spans('the plan:0-2= 2-4= 5-7!|clouds:5-6!|a new one:6-8= 8-9=', 9, 'hours after dark'),
          'From now on, the same rule again',
        ),
      },
      {
        name: 'A second telescope',
        ask: 'Good news: next year, there’ll be a second one, exactly the same.',
        weak: 'Then I run the plan twice, half of the wishes each.',
        strong:
          'I keep one list, and for each telescope I remember when it’s free. A wish goes to the one that’s free in time. If both are, I take the one that has been free for the shortest time, and keep the other one for somebody who starts earlier. If neither is, the wish has to go. Cutting the wishes into two halves first would be luck.',
        at: [3],
        look: shape(
          spans('telescope 1:0-3 |telescope 2:0-4.5 |new wish:5-7*', 9, 'hours after dark'),
          'It goes to telescope 2, which has just become free',
        ),
      },
    ],
    more: [
      [
        'Isn’t your rule unfair to those who need the whole night?',
        'Yes, it likes short wishes. That’s no mistake in the program, it’s what you asked for. I’d reserve one night a month for the long ones. But that’s for people to decide.',
      ],
      [
        'How do you convince the angry ones?',
        'I show them last night again. Five got a turn. With the new rule, it would have been eight, and here they are by name.',
      ],
      [
        'How can I tell if a simple rule like this is right?',
        'Try to break it with four or five small wishes. Most rules fall over within minutes. If one doesn’t, look for the swap: can I turn any perfect plan into mine without losing something?',
      ],
    ],
    sheet: cheat(
      'When many want the same thing',
      'Ask: What exactly is a good result?|All count the same: The earliest end first|Proof: Swap, and nothing gets worse|Points: The simple rule’s over, write a list|Changes: Run it again from now on|Equal ones: Use them to be fair|Before you trust a rule: Try to break it',
    ),
    model: sim(
      'alActs',
      {},
      'One rule sounds sensible, but it loses an act: taking the *shortest* one first. Find out how many acts it gets.',
      'acts=3 over=1',
    ),
  },
  {
    title: 'Two weeks with paper on the floor',
    brief:
      'I run a music school with 6 teachers, 3 rooms and 40 students. Each student can only come at certain times. The drums need the large room, and nobody wants to teach ten hours in a row. Every August, I sit on the floor with colored paper for two weeks until it all fits. Can’t a computer do that?',
    aim: 'Do you see that it’s about giving up early, and not about trying fast?',
    asks: [
      [
        'Which rules can’t be broken, and what would just be nice?',
        'Nobody can be in two places at once, and a room only holds one lesson. Short breaks for the teachers would be nice.',
        'Two kinds of rules, then. First, I need a plan that breaks none of the hard ones. Then I make it nicer.',
      ],
      [
        'How many times could each student come?',
        'About twelve on average. Some have only two.',
        'I’ll start with those who have two. If they don’t get their place first, somebody else will take it.',
      ],
      [
        'What do you do on the floor when it doesn’t work?',
        'I take the last few papers away and try something else.',
        'That’s just what the program will do. It’s only faster, and it doesn’t lose its place.',
      ],
      [
        'Has there ever been a year when it couldn’t work at all?',
        'I don’t know. In the end, I always call somebody and ask them to come on another day.',
        'Then the program has to be able to say that, too: it’s impossible, and this is the person to call.',
      ],
    ],
    dials: [
      { name: 'Lessons', min: 5, max: 80, step: 1, start: 40 },
      { name: 'Times that would work for each', min: 2, max: 20, step: 1, start: 12 },
      { name: 'Million tries per second', min: 1, max: 100, step: 1, start: 10 },
    ],
    math: ([n, k, m]) => [
      ['All possible plans', huge(n * Math.log10(k))],
      ['Years to try them all', years(n * Math.log10(k) - Math.log10(m * 1e6))],
      ['Pairs to check in one plan', n0((n * (n - 1)) / 2)],
      ['Gone, if the first two don’t work', huge((n - 2) * Math.log10(k))],
    ],
    say: ([n, k]) =>
      `If the first two lessons are in the same room at the same time, every plan that begins like this is wrong. I can throw them all out with one look. How many is that? ${capital(huge((n - 2) * Math.log10(k)))}. ${n > 15 ? 'So it’s not about speed. It’s about noticing early.' : 'With so few lessons, it’d be quick either way.'}`,
    plan: wire(
      'Who can come when:0:0|The hardest one first:1:0|Put it in:2:0|Is anybody left with nothing?:2:1|Take it back:1:1|A plan that works:3:0',
      '0>1 each with its times|1>2 first time that’s free|2>3 cross out what’s taken|3>4 yes, somebody is|4>1 try the next time|2>5 all 40 are in',
      [3],
    ),
    steps: [
      [
        'Begin where it’s tight',
        'Of all lessons that aren’t in the plan yet, I take the one with the fewest times left. If somebody has only two options, I want to know now whether one of them works, and not after 38 other lessons.',
        3,
        2,
      ],
      [
        'Look one step ahead',
        'Each lesson that I put in takes times away from others: the same room, the same teacher. I cross those out right away. If there’s anybody left with no time at all, this can’t work anymore. I don’t have to put in the other 30 lessons to find out.',
        4,
        3,
      ],
      [
        'Take it back',
        'Then the last lesson comes out again, and everything I crossed out because of it comes back. I try its next time. If there’s none left, the one before it has to go, too. It’s the paper on the floor, only without a tired back.',
        5,
        5,
      ],
      [
        'The first plan that works',
        'When all 40 are in, I have a plan that breaks no rule. That usually takes less than a second. Now I show it to you, and you’ll tell me the three rules that you forgot to mention.',
        6,
        6,
      ],
    ],
    looks: [
      table('Lesson|Times left|Turn\nLeo, drums|2|first==\nRosa, piano|4|second\nBen, flute|11|later'),
      shape(
        cells('Leo= _ Rosa=/~ Ben* _/_ ~ Ana=', 'Mon Tue Wed', '3_p.m. 4_p.m. 5_p.m.'),
        'The large room. Each lesson takes places away from others',
      ),
      shape(
        web(
          'start:0:0.5 Leo_3:1:0! Leo_5:1:1= Ben_4:2:1= Ana_4:3:0.5! Ana_5:3:1.5=',
          'start>Leo_3 start>Leo_5 Leo_5>Ben_4 Ben_4>Ana_4 Ben_4>Ana_5',
          '',
          190,
        ),
        'Red ones didn’t work, so nothing behind them was tried',
      ),
      table(
        'You say|So the rule is\n“Of course, no drums during exams”|large room only after 5 p.m.\n“Rosa and Leo are siblings”|same day, if possible',
      ),
    ],
    twists: [
      {
        name: 'There is no plan',
        ask: 'The program runs for a second and says that it’s impossible. What am I supposed to do with that?',
        weak: 'Then somebody has to come at a time they don’t want.',
        strong:
          'But who? Nobody can do anything with just “impossible.” I let the program leave out one wish after the other and try again. “It works if Leo could also come on Wednesday” is a sentence that you can make a phone call with. Usually, there are three or four people who’d solve it. You know who’s the easiest to ask.',
        at: [3, 0],
        look: table('If this one could move|Is there a plan?\nLeo|yes==\nRosa|no\nBen|no\nAna|yes=='),
      },
      {
        name: 'It works, but it’s ugly',
        ask: 'Okay, it breaks no rule. But one teacher has a lesson at two and the next one at seven.',
        weak: 'You didn’t say that in the beginning.',
        strong:
          'Now I give points: one for each empty hour between two lessons. Then I take the plan that I have and swap two lessons. If that breaks no rule and the points go down, I keep it. If not, I swap them back. After a few thousand swaps, it gets hard to find a better one. I can’t promise that it’s the best plan there is. But it’ll be better than the one from the floor.',
        at: [5],
        look: shape(
          bars('first_plan:31! 100_swaps:19 1,000_swaps:9 10,000_swaps:6='),
          'Empty hours between lessons, for all six teachers',
        ),
      },
      {
        name: 'In October, a teacher gets ill',
        ask: 'One teacher is out for two months. I don’t want to call all 40 families again.',
        weak: 'I just run it again. It only takes a second.',
        strong:
          'Then I’d get a great plan, and 35 people have a new time. So now the best plan is the one that changes the least. I keep everybody where they are, and only the lessons of that teacher are open. If that doesn’t work, one more may move, then two. The program’s the same, I just start it with a plan that’s nearly full.',
        at: [2, 4],
        look: table('Start from|People with a new time\nan empty plan|35!!\nthe plan you have|8=='),
      },
    ],
    more: [
      [
        'How long can this take?',
        'Usually, no time at all. In an unlucky case, longer than we live. So I’d stop it after ten seconds and start again in a different order. That sounds silly, and it works surprisingly well.',
      ],
      [
        'Would you write all of that yourself?',
        'The first version, yes, to understand the rules. Afterward, I’d use a program that’s made for puzzles like this. You give it the rules, and it does the trying. My time’s better spent on the rules.',
      ],
      [
        'What would you show me first?',
        'A wrong plan, tomorrow. You’ll look at it and say “of course that doesn’t work, because…” and that’s the sentence I need. Nobody can list all their rules when you ask for them.',
      ],
    ],
    sheet: cheat(
      'When everything has to fit together',
      'Rules: Hard ones, and nice ones|First: Where there are the fewest options|Then: Cross out what’s taken|Early: Is somebody left with nothing?|Take back: The last one, with everything it changed|No plan: Say who to ask|Nicer: Swap two, and keep what’s better',
    ),
    model: sim(
      'alTight',
      {},
      'Fill in the places that have only *one* option left, without a single guess, until at most *ten* are empty.',
      'empty<=10 guesses=0',
    ),
  },
  {
    title: 'The holes between the words',
    brief:
      'We make an app for reading books. Our lines are straight on both sides, like in a real book. But sometimes, there are huge holes between the words, and people say that it looks cheap. Our program puts as many words as it can into a line and then starts the next one. That sounds sensible to me. So what do printed books do differently?',
    aim: 'Do you notice that the best line now can ruin the next one?',
    asks: [
      [
        'What’s worse: one huge hole, or three that are a bit too wide?',
        'The huge one. You see it from across the room.',
        'Then I don’t add up the empty space, I add up its square. A hole of six counts 36, and three of two count only 12.',
      ],
      [
        'May words be cut at the end of a line?',
        'Maybe later. Let’s say no for now.',
        'Then a line can only end between two words. I’ll keep in mind that there might be more places later.',
      ],
      [
        'What about the last line of a paragraph?',
        'It can be as short as it wants.',
        'So the last line is free. That’s a special case, and I’ll make sure that I don’t forget it.',
      ],
      [
        'How quick does it have to be?',
        'If you make the letters larger, the page should be there right away.',
        'A page has about 300 words. Then I have a few milliseconds.',
      ],
    ],
    dials: [
      { name: 'Words in a paragraph', min: 20, max: 1000, step: 10, start: 100 },
      { name: 'Words that fit into a line', min: 4, max: 20, step: 1, start: 10 },
      { name: 'Microseconds per look', min: 1, max: 20, step: 1, start: 2 },
    ],
    math: ([n, k, us]) => [
      ['Ways to break it into lines', huge((n - 1) * Math.log10(2))],
      ['Looks, with a list', n0(n * k)],
      ['Time for a paragraph', time(n * k * us * 1e-6)],
      ['A whole book, 1,000 paragraphs', time(n * k * us * 1e-3)],
    ],
    say: ([n, k, us]) =>
      `For each of the ${n0(n)} words, I ask: if the line ends here, where did it begin? There are only ${k} answers, because more words don’t fit. That’s ${n0(n * k)} looks for a paragraph, and ${time(n * k * us * 1e-6)}. I only calculate the pages that somebody’s looking at.`,
    plan: wire(
      'Words and their widths:0:0|How bad is a line?:1:0|List of the best:2:0|Where it began:3:0|The screen:3:1|Keep the result:2:1',
      '0>1 from this word to that one|1>2 plus the best before it|2>3 a note for each word|3>4 read from the end|2>5 until the size changes|5>4 open page 12 again',
      [2],
    ),
    steps: [
      [
        'Give each line a number',
        'First, I need to know what ugly means. For a line from this word to that one: how much space is left over, squared. If the words don’t fit, it’s not allowed. And the last line always counts zero. Now I can compare two pages without arguing.',
        2,
        1,
      ],
      [
        'What’s the best way to end here?',
        'For each word, I write down one number: how good can the text be if a line ends right after it? For that, I try all beginnings of this last line. Its own number, plus the best one that’s already on the list for everything before it. I take the smallest.',
        3,
        2,
      ],
      [
        'Remember where it began',
        'The number alone doesn’t help the screen. So next to each one, I write down where the last line began. In the end, I go back from the last word, from line to line, and there’s the page.',
        5,
        4,
      ],
      [
        'Only once for each size',
        'The result only changes if the letters get larger or the phone is turned. So I keep the breaks, and not the finished picture. When somebody turns back a page, nothing has to be calculated.',
        6,
        6,
      ],
    ],
    looks: [
      table(
        'Line, 16 letters wide|Left over|Counts\nThe fox lives in|0|0\nan enormous|5|25!!\ntheater at night|0|0',
      ),
      table(
        'Line, 16 letters wide|Left over|Counts\nThe fox lives|3|9\nin an enormous|2|4\ntheater at night|0|0==\ntogether|…|13 instead of 25',
      ),
      shape(
        row('The fox lives* in an enormous* theater at night=', '2:9 5:13 8:13', {
          from: false,
          wide: 62,
        }),
        'The best number for each place where a line ends',
      ),
      table('Keep|Size\nthe finished page|3 MB\nwhere each line begins|60 bytes=='),
    ],
    twists: [
      {
        name: 'Now with cut words',
        ask: 'Okay, let’s allow cut words. But not too many of them. That’s ugly, too.',
        weak: 'Then I cut whenever a word doesn’t fit.',
        strong:
          'The list stays as it is, I just get more places where a line can end: inside of words as well, where a dictionary allows it. Each cut gets extra points, say 20, and two in a row get more. Then it only happens if it prevents a bigger hole. I like that about this method: a new wish is usually just a new number.',
        at: [1, 2],
        look: table(
          'The line ends|Counts extra\nafter a word|0\ninside a word|20\ninside a word, twice in a row|60',
        ),
      },
      {
        name: 'Somebody’s typing',
        ask: 'People can write notes, too, and those should look just as nice. Do you do all of it again after each letter?',
        weak: 'Yes, computers are fast enough.',
        strong:
          'Everything before the change stays as it is, because those numbers only depend on what comes before them. I start at the word that has changed and go on from there. For a note, that’s nearly nothing. But I’d worry about something else: if the lines above jump while you’re typing, that’s terrible. So while somebody’s typing, I’d use the simple way, and make it nice when they stop.',
        at: [2],
        look: shape(
          row('0= 9= 9= 13= 16* ? ? ?', '4:changed_here', { name: 'the list', from: false }),
          'The green ones are still true',
        ),
      },
      {
        name: 'A picture in the corner',
        ask: 'On some pages, there’s a picture on the right. The first eight lines are shorter there.',
        weak: 'Then I do the first eight lines by hand.',
        strong:
          'Then a line is only good or bad if I know which number it has. So my question gets longer: “How good is the text up to this word, if it has this many lines?” The list turns into a table, with a row for each number of lines. It’s more work, but a page has 30 lines at most. Whenever the list doesn’t know enough, I ask what’s missing in the question.',
        at: [1, 2],
        look: shape(
          cells('9 · ·/· 13* ·/· · 22', 'word_3 word_6 word_9', 'line_1 line_2 line_3'),
          'The best number for each word and each line',
        ),
      },
    ],
    more: [
      [
        'Why does filling up each line go wrong?',
        'Because it never looks ahead. “in” still fits into the first line, so it goes there. Then the second line is missing exactly this word. The first line was perfect, and the page wasn’t.',
      ],
      [
        'Did you come up with that?',
        'No. Donald Knuth and Michael Plass described it in 1981, for a program that sets books. I only remember the idea: look at whole paragraphs, and not at lines.',
      ],
      [
        'When would you just fill up the lines?',
        'In a chat, or wherever the right side isn’t straight. There are no holes then, just a ragged edge. Most websites do it that way, and nobody minds.',
      ],
    ],
    sheet: cheat(
      'When the best step now isn’t enough',
      'The sign: The best now ruins what comes later|Bad: Give it a number first|Ask: What was the last step?|List: The best for each beginning of the text|Way back: A small note next to each number|A new wish: Often just a new number|Something’s missing: Make the question longer',
    ),
    model: sim(
      'alStreets',
      {},
      'Do what the old program does: always take the *cheaper* of the two next squares. See where you end up: at least *$40*.',
      'done=1 paid>=40',
    ),
  },
]
// From the number of digits of the seconds to years
const years = (log10: number) => (log10 < 7.5 ? 'less than one' : huge(log10 - 7.5))
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
