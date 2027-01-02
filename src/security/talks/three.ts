import { n0, type Case } from '../../interview/model.ts'
import { cheat, sim, table, wire } from '../../read/model.ts'
import { bars, cells, lines, row, shape, slots, spans } from '../../structures/draw.ts'

// Units 7 to 9: somebody was here, what they know about you, useful without knowing
export const three: Case[] = [
  {
    title: 'Three hundred alarms before breakfast',
    brief:
      'I run security for an online shop with 2,000 employees. Our alarm system cost a fortune and rings 300 times a night. Three people look at it. They’re tired, and two of them are looking for a new job. Three weeks ago, there was a real one in there. It was seen, clicked away, and found again 11 days later by accident. What would you change?',
    aim: 'Do you start with the alarms or with the people who read them, and can you calculate with rare events?',
    asks: [
      [
        'How many of the 300 are real?',
        'In a good month, about six. Per month, not per night.',
        'So 6 out of 9,000. Somebody who clicks everything away is right 99.9% of the time. I’d have missed it, too.',
      ],
      [
        'Which rule rings most often?',
        'I don’t know. Should I?',
        'That’s my first evening’s work: count. Usually, five rules make most of the noise. I’d like to look at those and leave the others alone.',
      ],
      [
        'What does somebody do when it rings?',
        'Open five programs, copy the name, look everything up. Ten minutes.',
        '300 times ten minutes is 50 hours. Per night, for three people. So it’s simply not possible, and that’s good to know. Nobody has failed here.',
      ],
      [
        'What was the real one?',
        'A login from abroad, and then somebody gave themselves more rights.',
        'Two things. Each of them happens all the time, and both within ten minutes almost never. I’d build the first new alarm from that.',
      ],
    ],
    dials: [
      {
        name: 'Logins and other events per night',
        min: 10000,
        max: 5000000,
        step: 10000,
        start: 300000,
      },
      { name: 'False alarms per 10,000 events', min: 1, max: 100, step: 1, start: 10 },
      { name: 'Real ones per month', min: 1, max: 60, step: 1, start: 6 },
      { name: 'Minutes for each alarm', min: 1, max: 30, step: 1, start: 10 },
    ],
    math: ([events, rate, real, min]) => {
      const alarms = (events * rate) / 10000,
        hours = (alarms * min) / 60
      return [
        ['Alarms per night', n0(alarms)],
        ['Real ones among 1,000', ((1000 * real) / (30 * alarms + real)).toFixed(1)],
        ['Hours of work per night', hours < 10 ? hours.toFixed(1) : n0(hours)],
        ['People for that', n0(Math.ceil(hours / 6))],
      ]
    },
    say: ([events, rate, , min]) => {
      const alarms = (events * rate) / 10000,
        people = Math.ceil((alarms * min) / 60 / 6)
      return `The system is right about ${(100 - rate / 100).toFixed(2)}% of all events, and that’s still ${n0(alarms)} ${Math.round(alarms) === 1 ? 'alarm' : 'alarms'} a night. To read them all, you’d need ${n0(people)} ${people === 1 ? 'person' : 'people'}. ${people > 3 ? 'You have three. So I won’t teach them to read faster. There have to be fewer.' : 'That works with three. Then the question is only if they’re worth reading.'}`
    },
    plan: wire(
      'All events:0:0|Rules:1:0|Put together:2:0|A person:3:0|Ask by itself:2:1|Book for later:1:1|False door:0:1|Every Monday:3:1',
      '0>1 300,000|1>2 same person, 10 min|1>5 the rest|2>3 ten a night|2>4 small doubts|3>7 was it real?',
      [2],
    ),
    steps: [
      [
        'Count, and switch off the loudest',
        'I sort last month’s 9,000 alarms by rule. The printer that signs in every minute is one of them. Whatever hasn’t been right a single time in three months no longer rings. It’s still written down, in the book for later.',
        3,
        2,
      ],
      [
        'Put signs together before it rings',
        'One sign gives points, and doesn’t ring. Abroad, 2 points. New rights, 3. A lot of data at night, 3. It only rings at 5 or more for the same person. That turns 300 into about ten.',
        6,
        3,
      ],
      [
        'Let the small ones answer themselves',
        'At 3 or 4 points, no person gets up. The system asks for the second factor again. And in two places, I put a false door: an account called “backup-admin” that nobody uses. If that one signs in, it’s always real.',
        7,
        5,
      ],
      [
        'And every Monday, look back',
        'Half an hour, all three together: which alarm was real, and which rule was wrong? Each rule has somebody who looks after it. If nobody wants to, it goes. Otherwise, it’ll be 300 again in a year.',
        8,
        6,
      ],
    ],
    looks: [
      shape(
        bars('printer:140! scanner:70! travel:45 old_VPN:30 rest:15'),
        'Alarms per night, by rule. The first two are machines',
      ),
      shape(slots('abroad=2|new_rights=3|together=5_rings!', true), 'Nobody gets up for two points'),
      table(
        'Points|What happens\n1 to 2|it’s written down\n3 to 4|second factor, please\n5 or more|a person, now',
      ),
      table('Rule|Rang|Real|So\nfalse door|1|1|keep\nabroad and rights|8|3|keep\nprinter|4,200|0|away'),
    ],
    twists: [
      {
        name: 'And if you switch off the wrong one?',
        ask: 'You switched off a rule. What if it would’ve been the one that counts?',
        weak: 'That’s a risk that we have to take.',
        strong:
          'It’s a real risk, and I can make it smaller. I take the last seven real cases, and the one that you missed, and play them through the new rules *before* I switch anything off. All of them have to ring. And each month, a colleague pretends to be a thief without telling the night shift. Then we know it, and don’t have to believe it.',
        at: [1, 7],
        look: shape(
          row('1= 2= 3= 4= 5! 6= 7= 8=', '4:not_yet', { from: false, name: 'Old cases, new rules' }),
          'First all of them ring. Then the printer goes',
        ),
      },
      {
        name: 'Let the computer learn it',
        ask: 'A company offers a program that learns what’s normal by itself. 99.5% accuracy.',
        weak: 'That’s more than we have now, so yes.',
        strong:
          'Half a percent of 300,000 events is 1,500 alarms, five times as many as today. I’d ask them for two other numbers: how many alarms per night, and how many of them are real? And it needs an answer to “Why?” A person who’s woken up at three needs to see a reason, and not 0.87. As *one* of several signs, with 1 or 2 points, I’d gladly try it.',
        at: [1],
        look: shape(bars('today:300 99.5%:1500! together:10='), 'Alarms per night'),
      },
      {
        name: 'The one from three weeks ago',
        ask: 'Good. But what about that one? Eleven days! Who was asleep?',
        weak: 'Then the person who clicked it away has to explain it.',
        strong:
          'It was number 212 that night, and it looked exactly like the 211 before it. I’d have clicked it away, too. What I want to know is something else: what could this person do in those eleven days, and is there a door that they built? That account had new rights, so I start there, and read the book backward and forward. And nobody should learn from this that it’s better to say nothing.',
        at: [3, 5],
        look: shape(
          spans(
            'in the system:0-11_eleven_days!|what we look at:0-14_every_step_of_this_account*',
            14,
            'days',
          ),
          'First find out what happened. Then ask why nobody saw it',
        ),
      },
    ],
    more: [
      [
        'Would you hire more people?',
        'Not for the 300. Later, maybe one more, so that nobody has to work at night alone. Right now, a new colleague would be tired in three months, too.',
      ],
      [
        'How would you know after a quarter that it’s better?',
        'Three numbers: alarms per night, how many were real, and hours until somebody looks. And one question to the three people: do you still want to leave?',
      ],
      [
        'What do you do with data about your own employees?',
        'As little as possible. The rules look at accounts, and not at how long somebody has lunch. Nobody sees names without a reason, and after 90 days, it’s deleted. I’d talk about that with the works council first.',
      ],
    ],
    sheet: cheat(
      'When it rings all the time',
      'Count: How many are real?|Rare things: 99% right can still be mostly wrong|Loudest first: Five rules make most of the noise|Together: Two signs, and not one|Small doubts: Ask the person, automatically|False doors: Ring seldom, and always mean it|Missed one: Look at the pile, and not for a culprit',
    ),
    model: sim(
      'cyRate',
      {},
      'With *ten* thieves at most, let at least 80% of the alarms be real.',
      'right>=80 thieves<=10',
    ),
  },
  {
    title: 'A gift for the city: two million bike rides',
    brief:
      'Our city rents out bikes. 6,000 rides a day, from 300 stations. For a competition, we’d like to publish all rides of the last year: when, from where, to where, which bike. No names, of course. People will build great things with it! The mayor wants to announce it on Friday. Is that all right?',
    aim: 'Do you see people in a list without names, and can you still save the competition?',
    asks: [
      [
        'Is there something in there that links two rides of the same person?',
        'Just a customer number. But it’s only a number.',
        'It’s a name that we’ve chosen ourselves. With it, all rides of a person are on one string: home, work, the gym, and the Thursday evenings.',
      ],
      [
        'How exact is the time?',
        'To the second.',
        'Then nearly every ride exists only once. Somebody who sees you take a bike in front of the theater at 10:14 finds your line, and sees where you got off.',
      ],
      [
        'What should people do with the data?',
        'Show where stations are missing. Where there are too many bikes at night.',
        'For that, they don’t need single rides. They need *how many* from where to where, by the hour. I can work with that.',
      ],
      [
        'Could you take it back if something happens?',
        'We could delete it from the page.',
        'From ours, yes. But not from the thousand computers that have it by then. So we’ve got exactly one try.',
      ],
    ],
    dials: [
      { name: 'Rides per day', min: 500, max: 100000, step: 500, start: 6000 },
      { name: 'Stations', min: 20, max: 1000, step: 10, start: 300 },
      { name: 'Round the time to, in minutes', min: 1, max: 360, step: 1, start: 1 },
      { name: 'Stations per district', min: 1, max: 40, step: 1, start: 1 },
    ],
    math: ([rides, stations, min, group]) => {
      const places = Math.max(1, Math.round(stations / group)),
        boxes = ((18 * 60) / min) * places * places,
        mean = rides / boxes,
        start = rides / (((18 * 60) / min) * places)
      return [
        ['Possible rides per day', n0(boxes)],
        ['Rides that look the same', mean < 0.01 ? 'less than 0.01' : mean.toFixed(2)],
        [
          'If you saw the start',
          (start < 0.1 ? start.toFixed(2) : start < 10 ? start.toFixed(1) : n0(start)) + ' rides fit',
        ],
        ['Alone in their box', (100 * Math.exp(-mean)).toFixed(mean > 5 ? 2 : 0) + '%'],
      ]
    },
    say: ([rides, stations, min, group]) => {
      const places = Math.max(1, Math.round(stations / group)),
        mean = rides / (((18 * 60) / min) * places * places),
        alone = 100 * Math.exp(-mean)
      return `With this rounding, ${alone > 99 ? 'nearly all rides' : alone > 1 ? 'about ' + n0(alone) + '% of the rides' : 'hardly any rides'} are the only one of their kind. ${alone > 20 ? 'Each of these is a person whom somebody could find. I wouldn’t publish that.' : alone > 1 ? 'That’s much better. The few that stand alone get left out.' : 'Now single people disappear in the crowd, and you can still see which district needs more bikes.'}`
    },
    plan: wire(
      'All rides:0:0|Count:1:0|A little noise:2:0|Public table:3:0|Small boxes out:2:1|A room for researchers:0:1|We try to find us:3:1',
      '0>1 district, hour|1>2 how many|4>2 fewer than 10|2>3 on Friday|0>5 they come to us|6>3 first',
      [1, 6],
    ),
    steps: [
      [
        'Publish numbers, and not people',
        'From single rides, I make a table: from district, to district, hour, weekday, how many. The customer number and the bike number aren’t in it at all. For the question about missing stations, that’s everything you need.',
        2,
        1,
      ],
      [
        'Take care of the small ones',
        'Where there are fewer than ten rides in a box, it says “fewer than 10.” All the others are off by one or two, on purpose. So nobody can take away one sum from another and find a person in the gap.',
        5,
        4,
      ],
      [
        'Single rides only in the house',
        'If a university really needs single rides, they come to a room of ours. The data stays there, they take their charts home, and somebody looks at them first. And before Friday, two colleagues try to find *themselves* in the table. If they can, it doesn’t go out.',
        7,
        6,
      ],
    ],
    looks: [
      table(
        'From|To|Tuesdays at|Rides\nLake|Harbor|8 a.m.|1,284\nLake|Hospital|8 a.m.|97\nHill|Harbor|8 a.m.|fewer than 10',
      ),
      shape(
        slots('exact=97|published=96_or_98_or_99=|only_3_rides=fewer_than_10*', true),
        'For a map, it makes no difference',
      ),
      table(
        'We look for|Found?\nmy way to work|no, 1,284 are the same\nmy bike’s number|no\nmy night shift on the hill|nearly, look again!',
      ),
    ],
    twists: [
      {
        name: 'Just scramble the number',
        ask: 'Our developer says: “We replace the customer number with a fingerprint. Then nobody can calculate it back.”',
        weak: 'Good idea. A fingerprint only works in one direction.',
        strong:
          'The problem isn’t that somebody gets the number back. It’s that all rides of a person still have the *same* label. Two rides that I know of are enough, and then I have all of them. And by the way, with six-digit numbers, I try all million and have the original in a second. That’s happened with taxis in New York. The label has to go, or it changes each day.',
        at: [0],
        look: table(
          'Label|What you can see\n48211|a whole year of one person\na91f… (always the same)|a whole year of one person\na new one every day|one day\nnone|one ride',
        ),
      },
      {
        name: 'The mayor wants the real data',
        ask: '“Other cities publish everything. Tables are boring, and Friday’s on Friday.”',
        weak: 'If others do it, it can’t be that bad.',
        strong:
          'I’d show the mayor one line. The mayor’s bike was at the town hall on Tuesday at 18:04, wasn’t it? Here’s the only ride that fits, and this is where it ended. I think that’ll take one minute. And then I offer something that’s ready by Friday: the table, a map that moves through the day, and a prize for the best idea. Nobody will miss the single rides.',
        at: [3],
        look: shape(
          lines('18:04  town hall → {Rose Street}!\n19:31  Rose Street → {Lake}!'),
          'Seen once in front of the town hall, and the rest is in the list',
        ),
      },
      {
        name: 'One box, one person',
        ask: 'From the hill to the hospital, every Wednesday at 6, there’s exactly one ride. It says “fewer than 10” there. Is that enough?',
        weak: 'Yes, nobody can see that it’s one.',
        strong:
          'Not if I also publish the sum for the whole hill. Then I take away all the others from it, and one’s left. So either the sums are calculated from the blurred numbers, or the small boxes are missing there, too. It’s exactly this kind of thing that our two colleagues should look for. It never happens in a single table, always between two of them.',
        at: [2, 4],
        look: shape(
          cells('412 97 1?! 510', 'Lake Harbor Hospital sum', 'Hill'),
          '510 minus 412 minus 97. The box had no chance',
        ),
      },
    ],
    more: [
      [
        'Is a place where a bike stands personal data?',
        'If it can be traced back to a person, yes. In Europe, the law sees it like that, too, no matter if there’s a name next to it. So I’d talk to the data protection officer before Friday.',
      ],
      [
        'How much does your table hurt the competition?',
        'People can’t follow single rides through the city. Everything about stations, rush hours and missing bikes still works. I’d ask two teams beforehand what they’re planning.',
      ],
      [
        'What about the rides that you keep for yourself?',
        'For the bill, you need a few weeks. After that, I’d only keep the counts. What isn’t there can’t be published by mistake in three years.',
      ],
    ],
    sheet: cheat(
      'Before a list goes out',
      'Ask: What do they want to find out?|A number in place of a name: Is a name|Seen once: How many lines fit?|Publish: Counts, and not people|Small boxes: Leave them out, also in the sums|Scrambled: The label stays the same|Before that: Somebody looks for themselves|Afterward: There’s no way back',
    ),
    model: sim('cyNames', {}, 'Blur the list until each group has at least *six* people.', 'small>=6'),
  },
  {
    title: 'A calendar that nobody else may read',
    brief:
      'We’re building an app in which people keep track of their period, their moods, and whether they’re trying to have a child. Hardly anything is more private. We’ve read what has happened to other apps: data was sold, and in some countries, courts ask for it. Our promise is supposed to be: “We can’t read it.” Not “We don’t.” And our designers still want to know which buttons people use. How would you build that?',
    aim: 'Can you turn a promise into a design, and do you say honestly what it costs?',
    asks: [
      [
        'Does it need an account at all?',
        'We always thought so. For changing phones.',
        'So it’s about a copy, and not about an account. I’d start without one. Whoever never signs up can’t be in any list.',
      ],
      [
        'Does anybody else need to see the entries?',
        'Some people want to share them with a partner. Or print them for the doctor.',
        'Printing stays on the phone. Sharing goes from phone to phone. Neither of them needs *us* to be able to read it.',
      ],
      [
        'What should happen if somebody forgets their code?',
        'Then we help them, of course.',
        'We can’t do both. If we can open it for them, then we can open it. I’ll suggest something, but it’s a decision for you.',
      ],
      [
        'What do your designers really want to know?',
        'If people find the button for notes.',
        'So a share: how many out of a hundred. Not who, and not when. That can be done without following anybody.',
      ],
    ],
    dials: [
      { name: 'People who use it', min: 1000, max: 2000000, step: 1000, start: 120000 },
      { name: 'How many of 100 take part?', min: 1, max: 100, step: 1, start: 20 },
      { name: 'Honest answers out of 100', min: 5, max: 95, step: 5, start: 50 },
      { name: 'Kilobytes of entries per year', min: 10, max: 2000, step: 10, start: 200 },
    ],
    math: ([all, part, truth, kb]) => {
      const n = (all * part) / 100,
        p = truth / 100,
        off = (100 * 1.96 * Math.sqrt(0.25 / n)) / p,
        yes = p + (1 - p) / 2
      return [
        ['Answers', n0(n)],
        ['Off by at most, usually', off > 50 ? 'useless' : off.toFixed(off < 0.1 ? 2 : 1) + ' points'],
        ['After a “yes,” the odds are', (yes / (1 - yes)).toFixed(1) + ' to 1'],
        [
          'Closed boxes on our server',
          all * kb < 1e9 ? n0((all * kb) / 1e6) + ' GB' : ((all * kb) / 1e9).toFixed(1) + ' TB',
        ],
      ]
    },
    say: ([all, part, truth]) => {
      const n = (all * part) / 100,
        off = (100 * 1.96 * Math.sqrt(0.25 / n)) / (truth / 100)
      return `If ${n0(n)} people answer with a coin, the result is ${off > 50 ? 'useless' : `usually off by ${off < 0.1 ? 'less than 0.1' : 'up to ' + off.toFixed(1)} points`}. ${off < 3 ? 'For a button, that’s more than enough, and nobody has told us anything for sure.' : 'That’s rough. I’d wait until more people take part, and not turn the coin toward the truth.'}`
    },
    plan: wire(
      'Entries on the phone:0:0|Locked there:1:0|Our server:2:0|New phone:3:0|Recovery words:3:1|Partner’s phone:0:1|A coin:1:1|Count:2:1',
      '0>1 key stays here|1>2 closed box|2>3 closed box|4>3 24 of them, on paper|0>5 from phone to phone|0>6 which button?|6>7 blurred answers',
      [1],
    ),
    steps: [
      [
        'Everything works without us',
        'The entries are on the phone, and the app calculates there. It works on a mountain without a network, and it works if our company no longer exists. No account, no email address. That’s already most of the promise.',
        2,
        1,
      ],
      [
        'A copy that we can’t open',
        'Whoever wants one gets it. The phone locks everything with a key that never leaves it, and sends us a closed box. For a new phone, you need a code of 24 words that’s on a piece of paper. We see: box 88, 200 KB, changed on Tuesday.',
        5,
        4,
      ],
      [
        'Sharing, and the button',
        'The partner’s phone gets its own key, from phone to phone, and it only opens what’s been shared. And for the designers, each phone tosses a coin before it answers. We get a good share, and no single answer proves anything.',
        8,
        7,
      ],
    ],
    looks: [
      table(
        'Without us|Works?\nenter something|yes\nlook at last year|yes\nprint it for the doctor|yes\nour company is gone|yes',
      ),
      shape(
        slots('box=88|size=200_KB|changed=Tuesday*|content=🔒=', true),
        'That’s all a court can get from us',
      ),
      shape(
        bars('the_truth:31= with_coins:40.5 worked_out:31.0=', undefined, 60),
        'How many out of 100 have found the button',
      ),
    ],
    twists: [
      {
        name: 'Somebody has lost everything',
        ask: 'A user writes: “My phone fell into the lake, and I’ve never written down the code. Three years are gone. Please help me.”',
        weak: 'We keep a copy of the key for such cases.',
        strong:
          'Then our promise is gone, for everybody. This is the price, and it hurts. So I’d make it rarer. On the third day, the app asks you to write down the code, and then asks for three of the words. And you can split it: three friends get a piece each, and two of them are enough. None of them alone can open anything, and neither can we. To this person, I’d write honestly that we can’t, and why.',
        at: [4],
        look: shape(row('Ana= Ben= Margit~', '', { from: false }), 'Two of three friends bring it back'),
      },
      {
        name: 'A letter from a court',
        ask: 'A court wants to know if a certain person was pregnant in March.',
        weak: 'Then we have to hand over the data.',
        strong:
          'We hand over what we have, because that’s the law. And that’s a closed box without a name. We don’t know whose it is, and we can’t open it. But I’d look for what we *do* have without noticing: the addresses in the server’s log, the payment for the plus version, the crash reports. All of these know more than we think. So they get deleted after days, or they never get written down.',
        at: [2],
        look: table(
          'What’s still there?|For how long?\nclosed boxes|as long as you want\naddresses in the log|one day\npayments|at the app store, not here\ncrash reports|only if you press “send”',
        ),
      },
      {
        name: 'Somebody close to you',
        ask: 'For many people, the danger isn’t a court. It’s the person on the same sofa, who knows the code of the phone.',
        weak: 'We can’t protect anybody from that.',
        strong:
          'Not completely, but I don’t want to forget them. A code of its own for the app. An icon and a name that say nothing. Notifications that say “Reminder,” and nothing else. And sharing that can be ended at any time, without the other person getting a message about it. I’d ask people who work in a women’s shelter to look at it. They know things that we don’t.',
        at: [0, 5],
        look: shape(
          lines('{Your period is two days late}!\n\n{Reminder}='),
          'The same message, on a phone that’s lying on the table',
        ),
      },
    ],
    more: [
      [
        'Who can check if your promise is true?',
        'Everybody, if we publish the code and let somebody from outside look at it each year. “We can’t read it” is a claim. I’d like people not to have to believe it.',
      ],
      [
        'What does it cost the company?',
        'We can’t do any advertising that fits the person, and support is harder. And we have to earn money with the app, and not with the people. If that’s not possible, then I’d rather know it now.',
      ],
      [
        'What can you still see, in spite of everything?',
        'That a box changes, how large it is, and when. Somebody who watches for long enough sees a rhythm. So I’d make all boxes the same size, and send one each day, even if nothing has changed.',
      ],
    ],
    sheet: cheat(
      '“We can’t” in place of “We don’t”',
      'Ask: Does it need us at all?|Phone first: It calculates there|A copy: Locked before it leaves|Forgotten code: We can’t help, so prepare for it|Statistics: With a coin|What we still know: Logs, payments, crash reports|The sofa: Not every thief is far away',
    ),
    model: sim(
      'cyPieces',
      {},
      'Give the code to friends: *one* piece may be stolen and *one* friend may be away.',
      'codes>=100 opens>=1 stolen>=1 ill>=1',
    ),
  },
]
