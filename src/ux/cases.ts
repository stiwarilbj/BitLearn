import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, mock, sim, wire } from '../read/model.ts'

const time = (minutes: number) =>
  minutes < 1.5
    ? n0(minutes * 60) + ' seconds'
    : minutes < 100
      ? n0(minutes) + ' minutes'
      : (minutes / 60).toFixed(1) + ' hours'

// Five design interviews, one for each unit. Every step adds a part to the flow and a new sketch.
const all: Case[] = [
  {
    title: 'One red number among eighty',
    brief:
      'In our intensive care unit, a nurse watches eight patients on one screen. Last month, a red number was overlooked for eleven minutes. What would you change about the screen?',
    aim: 'Do you ask what the screen is for before you change how it looks?',
    asks: [
      [
        'What do nurses do with the screen?',
        'They look up from their work for a second or two, forty times an hour.',
        'It’s made for a glance and not for reading. It has to answer one question from ten feet away: is somebody in trouble?',
      ],
      [
        'How could they overlook it?',
        'Fourteen other numbers were red at that moment. None of them mattered.',
        'Red has been used up. The repair begins with taking color *away*, not with a brighter red.',
      ],
      [
        'How far away are they?',
        'Two feet at the desk, and up to fifteen in the hallway.',
        'What has to be read in the hallway needs letters about seven times as large as those for the desk.',
      ],
      [
        'Who decides what counts as an alarm?',
        'The doctors set the limits for each patient.',
        'Design doesn’t change limits. Say that you’d get a doctor and two nurses to the table before anything changes.',
      ],
    ],
    dials: [
      { name: 'Patients on the screen', min: 4, max: 20, step: 1, start: 8 },
      { name: 'Alarms per patient a day', min: 20, max: 300, step: 10, start: 150 },
      { name: 'Alarms that mean nothing', min: 50, max: 98, step: 1, start: 90, unit: '%' },
    ],
    math: ([beds, alarms, empty]) => {
      const hour = (beds * alarms) / 24
      return [
        ['Alarms in one hour', n0(hour)],
        ['One alarm every', n0(3600 / hour) + ' seconds'],
        ['Alarms an hour that matter', (hour * (1 - empty / 100)).toFixed(1)],
      ]
    },
    say: ([beds, alarms, empty]) =>
      `Something goes off every ${n0(3600 / ((beds * alarms) / 24))} seconds, and ${n0(empty)} of 100 times, it means nothing. People stop looking, and that’s not carelessness. The design has to earn their attention back.`,
    plan: wire(
      'Monitors:0:0|Three levels:1:0|Overview:2:0|One patient:2:1|Log:1:1',
      '0>1 Numbers from the bed|1>2 Calm, watch, act now|2<>3 A tap for more|3>4 Who came, and when',
      [1, 2],
    ),
    steps: [
      [
        'Three levels, one red',
        'Each number becomes calm, watch or act now. Only the last one is red, and it also gets a symbol and a word.',
        2,
        1,
      ],
      [
        'An overview for a glance',
        'Every bed has its fixed place. Calm ones are gray and small. If somebody’s in trouble, their tile grows and everything else stays quiet.',
        3,
        2,
      ],
      [
        'One patient',
        'A tap shows the last hour as a line. Is it falling, or was it a loose cable? That’s what the nurse has to decide next.',
        4,
        3,
      ],
      [
        'What happened?',
        'Each alarm keeps a time and a name. After a week, you can see which limits only make noise, and the doctors can change them.',
        5,
        4,
      ],
    ],
    looks: [
      mock('card', 'row.dim Calm | 72\nrow :eye: Watch | 104\nalert Act now: 38'),
      mock(
        'page Ward 3',
        'alert Bed 4, act now\nbig.red 38\nquiet Heart rate, since 9:12\nrule\ncells Bed 1 | Bed 2 | Bed 3\ncells Bed 5 | Bed 6 | *:eye: Bed 7',
      ),
      mock(
        'page Bed 4',
        'row *Heart rate | !38\npic The last 60 minutes\nrow 8:30 | 71\nrow 9:00 | 58\nrow 9:12 | !38\nmain I’m on my way',
      ),
      mock(
        'page Last night',
        'row *Bed 4, act now | 9:12\nquiet Rosa came after 40 seconds\nrule\nrow *Bed 2, loose cable | 9:31\nrow *Bed 2, loose cable | 9:44\ntip Bed 2: 19 alarms, none of them real',
      ),
    ],
    twists: [
      {
        name: 'Red and green',
        ask: 'One of our nurses can’t tell red from green.',
        weak: 'We’ll offer a second set of colors in the settings.',
        strong:
          'It has to work for them on every screen, without any setting. The triangle, the words “Act now” and the size say the same thing as the color. The test: print the screen in black and white.',
        at: [1, 2],
        look: mock(
          'page Ward 3',
          'h :warn: Bed 4, act now\nbig 38\nquiet The same screen on a black and white printer\ncells.dim Bed 1 | Bed 2 | Bed 3',
        ),
      },
      {
        name: 'Twenty beds',
        ask: 'Next year, the unit will have twenty beds. Same screen.',
        weak: 'We make the tiles smaller.',
        strong:
          'Nobody can read twenty tiles from the hallway. All beds become small squares in the order of the rooms, and only those who need somebody get a tile. If there are more than three at once, the whole team has to know.',
        at: [2],
        look: mock(
          'page Ward 3',
          'alert Bed 4, act now\nbig.red 38\nrule\ncells 1 | 2 | 3 | *4 | 5\ncells 6 | 7 | 8 | 9 | 10\ncells 11 | 12 | 13 | 14 | 15\ncells 16 | 17 | 18 | 19 | 20',
        ),
      },
      {
        name: 'A beep for everything',
        ask: 'The head of the clinic would like each alarm to beep.',
        weak: 'Then we’ll pick a pleasant sound.',
        strong:
          'With 50 alarms an hour, it beeps every 72 seconds, and by noon somebody has turned the speaker down. Sound belongs to one level, and it goes to the phone of the person in charge of that bed.',
        at: [0, 1],
        look: mock(
          'phone 9:12',
          'alert Bed 4, act now\nbig.red 38\nmain I’m on my way\nbutton Pass it on',
        ),
      },
    ],
    more: [
      [
        'How would you know that it’s better?',
        'By the seconds until somebody reacts. I’d measure them in the training room, with a fake patient and the noise of a real shift, long before the screen gets near a ward.',
      ],
      [
        'Why not simply make everything bigger?',
        'If everything’s big, nothing is. The difference between the calm beds and the one in trouble does the work, not the size itself.',
      ],
      [
        'What would you do if you had one day?',
        'Take red away from everything that doesn’t need a person within a minute. That’s one afternoon of work, and it would’ve helped last month.',
      ],
    ],
    sheet: cheat(
      'The ward screen on one card',
      'Question: Is somebody in trouble?|Distance: One glance from ten feet away|Red: One level only, with a symbol and a word|Calm: Gray, small, always in the same place|Proof: Seconds until somebody reacts',
    ),
    model: sim(
      'palette',
      { colors: 'traffic', eyes: 'noGreen' },
      'Find colors for four levels that nobody mixes up, whichever eyes you try.',
      'worst=0',
    ),
  },
  {
    title: '64 drinks and a line',
    brief:
      'An office with 200 people has a new coffee machine. Its touchscreen offers 64 drinks. At nine in the morning, the line reaches the elevator. Design the screen again.',
    aim: 'Do you design for the hundredth cup, or only for the first one?',
    asks: [
      [
        'What do people really drink?',
        'Eight of ten cups are one of four drinks.',
        'Those four get large buttons on the first screen. The other 60 wait behind “More drinks”.',
      ],
      [
        'How long does one cup take?',
        'The machine needs 25 seconds. People need about 20 to find their drink.',
        'You can’t make the machine any faster. But nearly half of the wait is the screen, and that part is yours.',
      ],
      [
        'Do the same people come back?',
        'Every day, and most of them twice.',
        'They don’t read, they reach. The buttons must stay where they are, or you’ll break a habit every morning.',
      ],
      [
        'What goes wrong?',
        'People forget the cup. Or they press twice and get two coffees.',
        'Two slips, two repairs: the machine checks for a cup, and the button changes at the very first press.',
      ],
    ],
    dials: [
      { name: 'People between 9 and 9:30', min: 10, max: 120, step: 5, start: 60 },
      { name: 'Seconds to choose', min: 2, max: 40, step: 1, start: 20 },
      { name: 'Seconds to brew', min: 10, max: 60, step: 5, start: 25 },
    ],
    math: ([people, choose, brew]) => {
      const cups = Math.floor(1800 / (choose + brew))
      return [
        ['Cups in half an hour', n0(cups)],
        ['Still in line at 9:30', n0(Math.max(0, people - cups)) + ' people'],
        ['Part of the wait that’s the screen', per((100 * choose) / (choose + brew))],
      ]
    },
    say: ([people, choose, brew]) => {
      const now = Math.floor(1800 / (choose + brew)),
        then = Math.floor(1800 / (3 + brew))
      return choose > 3
        ? `The machine manages ${n0(now)} cups in half an hour, and ${n0(people)} people want one. If choosing took 3 seconds, it’d be ${n0(then)}, without a second machine.`
        : `Choosing is quick now. From here on, only a faster machine helps, or a second one next to it.`
    },
    plan: wire(
      'Waiting:0:0|Favorites:1:0|Brewing:2:0|Ready:3:0|More drinks:1:1',
      '0>1 Somebody steps up|1>2 One press|2>3 25 seconds|1<>4 The other 60',
      [1],
    ),
    steps: [
      [
        'Four large buttons',
        'The four drinks that eight of ten people want, with a picture and a word. They never change places.',
        2,
        1,
      ],
      [
        'An answer to the press',
        'The button turns into a bar at once, and it says how long it’ll take. Now nobody presses twice. Is the cup missing? Then it says so, and waits.',
        3,
        2,
      ],
      [
        'A clear end',
        'A sound, a sentence, and after three seconds the first screen is back for the next person.',
        4,
        3,
      ],
      [
        'All the others',
        '“More drinks” is one press away. There, the drinks are in groups people know: coffee, with milk, tea, cold.',
        5,
        4,
      ],
    ],
    looks: [
      mock('page Good morning', 'tiles Espresso | Coffee\ntiles Flat white | Latte\nbutton More drinks'),
      mock('page Coffee', 'h Your coffee’s on its way\nbar 40 | About 15 seconds\ngap\nbutton Stop'),
      mock('page Coffee', 'gap\nok Your coffee’s ready\nquiet.center Careful, it’s hot'),
      mock(
        'page More drinks',
        'tabs Coffee | *With milk | Tea | Cold\ntiles Cappuccino | Mocha | Macchiato\ntiles Cocoa | Chai latte | Warm milk\nbutton :back: Back',
      ),
    ],
    twists: [
      {
        name: 'Milk',
        ask: 'Somebody can’t have milk, and asks which of the 64 drinks are safe.',
        weak: 'There’s a list with all the ingredients on our website.',
        strong:
          'The answer has to be there *before* the press. Each drink with milk says so on its button, and “Without milk” is a filter that stays on until that person’s done.',
        at: [1, 4],
        look: mock(
          'page Good morning',
          'chips *Without milk :close:\ntiles Espresso | Coffee\ntiles.dim Flat white: milk | Latte: milk\nbutton More without milk',
        ),
      },
      {
        name: 'Too high up',
        ask: 'A colleague uses a wheelchair. The upper half of the screen is out of their reach.',
        weak: 'Somebody in the line will surely help.',
        strong:
          'Everybody wants to get their own coffee. The buttons go into the lower half for everyone, and the upper half shows what’s only there to be read. It costs nothing if you do it now.',
        at: [1],
        look: mock(
          'page Good morning',
          'pic The upper half only shows something\nh.center What would you like?\ngap\ntiles Espresso | Coffee | Flat white | Latte\nbutton More drinks',
        ),
      },
      {
        name: 'Company news',
        ask: 'The boss would like to show five seconds of company news before every coffee.',
        weak: 'We could add a button to skip it.',
        strong:
          'There are 25 seconds when people stand there and wait: while it’s brewing. Put the news there. Before the choice, five seconds each add up to five more minutes for a line of 60.',
        at: [2],
        look: mock(
          'page Coffee',
          'bar 40 | About 15 seconds\nbox\nh Summer party\np Friday at 4, on the roof\nend',
        ),
      },
    ],
    more: [
      [
        'Would you build an app for it?',
        'Not for this. Taking out a phone, opening an app and finding the machine takes longer than one large button. The app would be for the company and not for the person who’s thirsty.',
      ],
      [
        'Why not sort all drinks from A to Z?',
        'It only helps if you know the exact name. Is it “Latte”, “Caffè latte” or “Coffee with milk”? Groups and pictures work for people who don’t.',
      ],
      [
        'How would you test it?',
        'A sheet of paper on the old machine, on a Tuesday at nine. I’d ask people to press it before they get their real coffee, and count the seconds.',
      ],
    ],
    sheet: cheat(
      'The coffee machine on one card',
      'First screen: Four drinks, never moving|Behind it: Sixty others, in groups with plain names|Press: An answer at once, with the time left|End: A sentence, then ready for the next person|Proof: Cups in half an hour',
    ),
    model: sim(
      'menu',
      { n: 40, order: 'mixed' },
      'Get below one and a half seconds. This time, you may throw entries out.',
      'tenths<15',
    ),
  },
  {
    title: 'Your flight is canceled',
    brief:
      'It’s 9:40 in the evening, there’s a storm, and we’ve just canceled a flight with 180 people. Everybody reaches for their phone. Design what they see.',
    aim: 'Do you design the bad day, or only the good one?',
    asks: [
      [
        'What do people want to know first?',
        'Whether they’ll get home. And then who pays for the hotel.',
        'Don’t begin with the apology or the reason. Begin with the new flight, and after that comes the bed.',
      ],
      [
        'Do we already know the next flight?',
        'The system finds a seat for each person within a minute.',
        'So don’t make them search. Offer one seat that’s already held for them, and an easy way to change it.',
      ],
      [
        'What happens if they do nothing?',
        'Then that seat stays theirs until the morning.',
        'That’s a default that’s good for *them*. Say it out loud, because it takes away the panic.',
      ],
      [
        'How’s the network at the gate?',
        'Terrible. 180 people are pulling at it at the same time.',
        'What matters has to fit into one short message. And whatever has been loaded once must stay on the phone.',
      ],
    ],
    dials: [
      { name: 'People on the flight', min: 40, max: 400, step: 10, start: 180 },
      { name: 'Manage it on their phone', min: 0, max: 100, step: 5, start: 40, unit: '%' },
      { name: 'Open desks', min: 1, max: 10, step: 1, start: 3 },
    ],
    math: ([people, phone, desks]) => {
      const line = Math.round(people * (1 - phone / 100))
      return [
        ['People in line', n0(line)],
        ['The last one waits, at 6 minutes each', time((line * 6) / desks)],
        ['Saved by ten more of 100 on the phone', time((people * 0.1 * 6) / desks)],
      ]
    },
    say: ([people, phone, desks]) => {
      const line = Math.round(people * (1 - phone / 100))
      return line
        ? `${n0(line)} people stand in line, and the last one gets to the desk after ${time((line * 6) / desks)}. Whoever can solve it on the phone also helps those who can’t.`
        : 'Nobody’s in line. That won’t happen in real life: some people need a person, and they should get one quickly.'
    },
    plan: wire(
      'Message:0:0|New flight:1:0|Hotel:2:0|Boarding pass:3:0|Other flights:1:1|A person:2:1',
      '0>1 One tap|1>2 Keep it|2>3 All set|1<>4 Doesn’t suit me|4>5 Nothing fits',
      [1],
    ),
    steps: [
      [
        'The message',
        'The first line has the bad news, and the second one has the solution. It’s complete even if nobody opens the app.',
        1,
        0,
      ],
      [
        'One seat, already held',
        'A single suggestion with a time and a seat. “Keep this flight” is the large button. If they fall asleep on a bench, it’s still theirs.',
        2,
        1,
      ],
      [
        'The bed and the pass',
        'Hotel, bus and a voucher for dinner, each with one button. Everything stays on the phone, with or without a network.',
        4,
        3,
      ],
      [
        'For everybody else',
        'Some need another flight. And if nothing fits, there’s a person, with the whole story already on their screen.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'phone 9:41',
        'box\nh Flight 418 to Denver is canceled\np You have a seat tomorrow at 7:15.\nquiet Tap for hotel and other flights\nend',
      ),
      mock(
        'phone Your trip',
        'quiet Instead of flight 418\nbig 7:15\np Tomorrow, seat 14C\nok This seat is held for you\nmain Keep this flight\nlink Other flights',
      ),
      mock(
        'phone Tonight',
        'row *Airport Inn | Paid by us\nlink :bus: Bus from exit B, 10:05\nrule\nrow *Boarding pass | 7:15\npic.low 14C\nquiet Saved on this phone',
      ),
      mock(
        'phone Other flights',
        'row 9:30, one stop | Seat 22A\nrow 12:10 | Seat 8F\nrow Get my money back | :more:\nrule\nbutton Talk to a person\nquiet.center About 6 minutes. We’ll call you.',
      ),
    ],
    twists: [
      {
        name: 'Three seats, three planes',
        ask: 'A parent with two children has been put on three different flights.',
        weak: 'They can change that in the app.',
        strong:
          'That’s a rule for the system and not a question of layout: groups are never split without asking. If there aren’t three seats together, the app admits it, shows the best two solutions, and families go first when they call.',
        at: [1, 4],
        look: mock(
          'phone Your trip',
          'tip No flight tomorrow morning has 3 seats together.\nrow *12:10 | 3 seats, row 21\nrow *7:15 | 2 and 1 seats\nmain Take 12:10 together\nbutton Talk to a person',
        ),
      },
      {
        name: 'Empty batteries',
        ask: 'By now, every third phone is dead.',
        weak: 'There are outlets at the gate.',
        strong:
          'The phone is only one of several places. The board at the gate shows how it goes on, the desk prints the same page on paper, and a text message also reaches the partner at home.',
        at: [0, 3],
        look: mock(
          'page Gate B12',
          'h Flight 418 to Denver is canceled\np Everybody has a seat for tomorrow already.\nrow *Phone works | Open the app\nrow *Phone is dead | Desk on the left, 2 minutes\nrow *Hotel | Bus at exit B',
        ),
      },
      {
        name: 'And again',
        ask: 'It’s 6 in the morning. The new flight is canceled as well.',
        weak: 'We send the same message with a new time.',
        strong:
          'The second time hurts more, and the text has to know that. It says that it’s the second time, offers a person right away, and explains in one sentence why the next plane will really fly.',
        at: [0, 5],
        look: mock(
          'phone 6:02',
          'box\nh We’ve let you down twice\np The 7:15 can’t fly either. The next plane is already here in Boston: 10:40, seat 3A.\nend\nmain Call me now\nbutton Keep 10:40',
        ),
      },
    ],
    more: [
      [
        'Where does the apology go?',
        'After the solution, in one honest sentence. “We’re sorry for any inconvenience” sounds like a machine. “We’re sorry. You wanted to be home tonight.” sounds like somebody has understood.',
      ],
      [
        'What would you measure?',
        'How many people have a flight and a bed after ten minutes. Opened messages don’t tell you anything, since of course everybody opens that one.',
      ],
      [
        'What would you leave out?',
        'Everything the airline would like to say at that moment: points, surveys, upgrades. Someone who’s sleeping at an airport doesn’t want an offer.',
      ],
    ],
    sheet: cheat(
      'The bad day on one card',
      'First line: What happened|Second line: What we’ve already done about it|Default: A seat that stays theirs without a tap|Always there: A person, and paper|Proof: Flight and bed within ten minutes',
    ),
    model: sim(
      'moods',
      {},
      'There’s only time for three drawings. Get it down to 15 stuck people of 100.',
      'stuck<=15 done<=3',
    ),
  },
  {
    title: 'Pills at eight',
    brief:
      'We’re building an app that reminds people to take their pills. Most of them are over 70, many take five different ones, and a third don’t read English well. Design the screen that comes up at eight in the morning.',
    aim: 'Do you see a person, or only a list of guidelines?',
    asks: [
      [
        'What’s in their hands at that moment?',
        'A glass of water and the pill box. Their glasses are usually somewhere else.',
        'One free hand and blurry eyes. So large letters, one large button, and a picture of each pill.',
      ],
      [
        'What’s the worst mistake?',
        'Taking the heart pill twice.',
        '“Taken” has to be impossible to miss, and easy to look up an hour later. A slip needs a way back, too.',
      ],
      [
        'Who else will use it?',
        'Daughters, sons, sometimes a nurse. They’d like to know if everything’s fine.',
        'That’s a second view, and it only exists if the person agrees. It’s their body and their data.',
      ],
      [
        'Which languages?',
        'Nine, among them Arabic and Vietnamese.',
        'Words get longer, and the direction may turn. Symbols help, as long as there’s a word next to them.',
      ],
    ],
    dials: [
      { name: 'Pills a day', min: 1, max: 12, step: 1, start: 5 },
      { name: 'Times a day', min: 1, max: 4, step: 1, start: 3 },
      { name: 'Forgotten today', min: 0, max: 50, step: 5, start: 20, unit: '%' },
    ],
    math: ([pills, times, lost]) => [
      ['Reminders in a year', n0(365 * times)],
      ['Forgotten in a year', n0((365 * times * lost) / 100)],
      ['Taps in a year, one for each pill', n0(365 * Math.max(pills, times))],
      ['Taps in a year, one for each time', n0(365 * times)],
    ],
    say: ([pills, times]) =>
      pills > times
        ? `This screen comes up ${n0(365 * times)} times a year. If each pill needs its own tap, that’s ${n0(365 * (pills - times))} more taps for shaky fingers. One button for “all of them” is the better default.`
        : `This screen comes up ${n0(365 * times)} times a year. Whatever’s annoying about it is annoying ${n0(365 * times)} times.`,
    plan: wire(
      'Reminder:0:0|The pills:1:0|Taken:2:0|Family:3:0|Missed:1:1',
      '0>1 Eight o’clock|1>2 One large button|2>3 Only if they agree|1<>4 Nobody pressed it',
      [1],
    ),
    steps: [
      [
        'The pills',
        'A photo of each pill, the number, and one button at the bottom for all of them. Black on white, and nothing else on the screen.',
        2,
        1,
      ],
      [
        'Taken',
        'The whole screen turns into an answer, with the time. Whoever isn’t sure at nine looks at the phone and sees it at once.',
        3,
        2,
      ],
      [
        'If nobody presses',
        'No red and no scolding. The app says what’s still open, and what the doctor wants them to do if it’s late.',
        5,
        4,
      ],
    ],
    looks: [
      mock(
        'phone 8:00',
        'h Good morning, Rosa\ntiles 1 white | 2 yellow\nquiet With water, before breakfast\nbutton :play: Read it to me\nmain.big All taken',
      ),
      mock(
        'phone 8:04',
        'gap\nok Taken at 8:04\nh.center Next ones at 1 pm\ngap\nlink That was a mistake',
      ),
      mock(
        'phone 10:30',
        'h The morning pills are still open\ntiles 1 white | 2 yellow\ntip Until noon, you can still take them. That’s what Dr. Osei wrote.\nmain.big All taken\nbutton Not today',
      ),
    ],
    twists: [
      {
        name: 'Hard to read',
        ask: 'One in ten of our users can hardly read at all.',
        weak: 'They can ask their family.',
        strong:
          'A photo of every pill, the number as dots, and a button that reads everything aloud. The large button carries a check mark and a word. All of that also helps people who are looking for their glasses.',
        at: [1, 2],
        look: mock(
          'phone 8:00',
          'tiles ● white | ●● yellow\nbutton :play: Read it to me\ngap\nmain.big :check: Taken',
        ),
      },
      {
        name: 'Arabic by Monday',
        ask: 'It has to work in Arabic from Monday on.',
        weak: 'We’ll have the texts translated.',
        strong:
          'The layout has to turn, too: the arrow for “back”, the order of the days, the side the text begins on. The photos of the pills stay as they are. If all boxes grow with their words, that’s a day of work and not a month.',
        at: [1, 4],
        look: mock(
          'phone 8:00',
          'h.right صباح الخير يا روزا\ntiles ٢ | ١\nquiet.right مع الماء، قبل الفطور\nmain.big تم التناول',
        ),
      },
      {
        name: 'Shaky hands',
        ask: 'Some people have a tremor and hit the wrong button.',
        weak: 'We ask “Are you sure?” after every press.',
        strong:
          'A question that comes three times a day won’t be read after a week. Better: one button per screen, a lot of room around it, and ten minutes in which it can be taken back.',
        at: [1, 2],
        look: mock(
          'phone 8:04',
          'gap\nok Taken at 8:04\ngap.big\nbutton.big Take it back\nquiet.center Until 8:14',
        ),
      },
    ],
    more: [
      [
        'Would you turn the screen red if a pill was missed?',
        'No. People who feel scolded switch the app off, and then it’s no use to anyone. A calm sentence with the next step works better, and it tells them if it’s too late.',
      ],
      [
        'How would you test it with people over 80?',
        'At their kitchen table at eight in the morning, with their own phone and their own font size. In a lab, everybody’s wearing their glasses.',
      ],
      [
        'Which guidelines do you follow?',
        'WCAG level AA is the floor: a contrast of 4.5 to 1, targets of at least 24 pixels, text that can be doubled in size. Here, I’d go beyond it, to 7 to 1 and 60 pixels, because I know who’s going to use it.',
      ],
    ],
    sheet: cheat(
      'Pills at eight on one card',
      'Person: One hand, no glasses, half asleep|Screen: Photo, number, one button|Answer: “Taken at 8:04”, visible all morning|Late: Calm, with the doctor’s advice|Proof: Fewer missed pills, and none taken twice',
    ),
    model: sim(
      'tint',
      { text: [210, 60, 62], back: [0, 0, 100], edit: 'text' },
      'Darken the blue for tired eyes, up to a contrast of 7 to 1, but don’t go all the way to black.',
      'ratio>=7 text>=15',
    ),
  },
  {
    title: 'Clicks are up, readers are leaving',
    brief:
      'A news site has tested a new home page. Clicks are up 12 percent, and the team would like to launch it on Monday. They’ve asked for your opinion.',
    aim: 'Do you ask what a number means before you believe it?',
    asks: [
      [
        'What does the site live on?',
        'Subscriptions. Five of 1,000 visitors sign up, and they stay for about two years.',
        'Then clicks are a side issue. What counts is people who sign up and are still there three months later.',
      ],
      [
        'What’s different on the new page?',
        'The headlines are more exciting, and long articles now come in four parts.',
        'Four parts mean four clicks for the same article. That alone could explain the 12 percent.',
      ],
      [
        'How long did the test run?',
        'Four days. We stopped when it looked good.',
        'Two warning signs at once: there wasn’t a weekend in it, and it ended at its best moment.',
      ],
      [
        'Has anybody watched a reader use it?',
        'No. We’ve got the numbers, don’t we?',
        'Numbers say *that* something changed. Five readers and one afternoon would tell you *why*.',
      ],
    ],
    dials: [
      { name: 'Visitors a day', min: 2000, max: 200000, step: 2000, start: 20000 },
      { name: 'Sign up, of 1,000', min: 1, max: 30, step: 1, start: 5 },
      { name: 'Change you want to notice', min: 5, max: 50, step: 5, start: 10, unit: '%' },
    ],
    math: ([visitors, rate, change]) => {
      const p = rate / 1000,
        need = (16 * p * (1 - p)) / ((p * change) / 100) ** 2
      return [
        ['Visitors for each version', n0(need)],
        ['Days for the test', n0(Math.max(1, Math.ceil((2 * need) / visitors)))],
        ['New subscribers a month', n0((visitors * 30 * rate) / 1000)],
        ['Worth a month, at $8 each', money(((visitors * 30 * rate) / 1000) * 8)],
      ]
    },
    say: ([visitors, rate, change]) => {
      const p = rate / 1000,
        days = Math.ceil((32 * p * (1 - p)) / ((p * change) / 100) ** 2 / visitors)
      return days > 4
        ? `To notice a change of ${n0(change)}% in sign-ups, we’d need about ${n0(days)} days. After four, we know nothing about what matters. We only know that people click more often.`
        : `With these numbers, four days would be enough visitors. I’d still run it for two full weeks, because people read differently on Sundays.`
    },
    plan: wire(
      'Question:0:0|Five readers:1:0|Two versions:2:0|Fair test:3:0|Decision:3:1|Three months:2:1',
      '0>1 Why do people leave?|1>2 One idea each|2>3 Half and half|3>4 On the day we agreed on|4>5 Are they still here?',
      [3],
    ),
    steps: [
      [
        'The right question',
        '“Which page gets more clicks?” is easy to answer, and nobody can live on it. Better: “Which page makes people sign up and stay?”',
        1,
        0,
      ],
      [
        'Watch first',
        'Five readers, one task each: “Find out what happened in your town today.” Now you know what version B should change.',
        3,
        2,
      ],
      [
        'A fair test',
        'Same day, same visitors, half and half. The number that decides and the last day are on a card before it begins.',
        4,
        3,
      ],
      [
        'And afterward',
        'On that day, you decide. After three months, you look again, because some pages win new readers and lose the old ones.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'card',
        'h New page, first look\nrow Clicks | *+12%\nrow New subscribers | ?\nrow Read to the end | ?\nrow Still here after 3 months | ?',
      ),
      mock(
        'phone The Daily',
        'pic.low You won’t believe this\nh One street has everybody talking\nquiet Part 1 of 4 #1\nlines 2\nmain.small Next part #2',
      ),
      mock(
        'card',
        'h Before the test\nrow We count | Sign-ups\nrow We also watch | Read to the end\nrow We stop on | May 21\nrow If nothing happens | We keep the old one',
      ),
      mock(
        'card',
        'h After three months\nrow New readers signed up | +4%\nrow New readers still here | !−9%\nrow Old readers still here | !−3%\ntip Loud headlines bring people in. They don’t keep them.',
      ),
    ],
    twists: [
      {
        name: 'It has to be Monday',
        ask: 'The launch has been announced. It’ll go out on Monday, whatever you say.',
        weak: 'Then we launch it and keep our fingers crossed.',
        strong:
          'Then on Monday, for half of the visitors. The team gets its launch, and we keep a group to compare it with. If sign-ups drop, one switch brings the old page back.',
        at: [3, 4],
        look: mock(
          'card',
          'h New home page\nswitch *Live since Monday\nbar 50 | 50% of the visitors\nrule\nrow Sign-ups, new | 5.1 of 1,000\nrow Sign-ups, old | 5.0 of 1,000\ndanger Back to the old page',
        ),
      },
      {
        name: '300 angry emails',
        ask: '300 people have written that the new page is terrible.',
        weak: 'People always hate change. They’ll get over it.',
        strong:
          'Some will, and some are telling you where it hurts. Read fifty of them and sort them. “I liked the old one” passes in two weeks. “I can’t find the weather anymore” doesn’t, and it’s repaired in an hour.',
        at: [1, 5],
        look: mock(
          'card',
          'h 50 emails, sorted\nbar 44 | “Where’s the weather?”, 22\nbar 30 | “Why four parts?”, 15\nbar 26 | “I liked the old one”, 13',
        ),
      },
      {
        name: 'Hide the exit',
        ask: 'Somebody suggests hiding the cancel link. That would rescue the numbers.',
        weak: 'That’s for the marketing people to decide.',
        strong:
          'The number would go up, and so would the calls and the anger. In many places, it’s against the law as well. What I’d offer: a break for a month, in plain sight, right next to “Cancel”.',
        at: [4, 5],
        look: mock(
          'phone Your subscription',
          'row *The Daily | $8 a month\ngap\nbutton Pause for a month\nbutton Cancel\nquiet.center Both take one tap.',
        ),
      },
    ],
    more: [
      [
        'Both versions do equally well. What now?',
        'That’s a result, too. Take the one that’s easier to look after, and spend the time on a bolder idea. Most tests end like this, and nobody writes about them.',
      ],
      [
        'When don’t you need a test?',
        'If something’s plainly broken, repair it. And if a site has so few visitors that the test would take a year, watch five people instead, decide, and keep an eye on it.',
      ],
      [
        'What do you tell the team on Monday?',
        'That their page did what it was built for, and that we counted the wrong thing. Then I’d show the card for the next test, with their names on it as well.',
      ],
    ],
    sheet: cheat(
      'The news site on one card',
      'Number: Sign-ups that last, not clicks|Why: Watch five readers|Test: Last day fixed before it begins|Launch: Half of the visitors, with a way back|Proof: Still here after three months',
    ),
    model: sim(
      'versions',
      { lift: 10, visitors: 500, peek: false },
      'B really is 10% better. Send enough visitors for at least 80 of 100 tests to notice it.',
      'wins>=80 lift=10',
    ),
  },
]
export const cases: Case[] = nice(all)
