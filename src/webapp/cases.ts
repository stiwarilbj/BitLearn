import { money, n0, nice, per, type Case } from '../interview/model.ts'
import { cheat, code, letter, mock, sim, wire } from '../read/model.ts'

const seconds = (s: number) =>
  s < 1
    ? Math.max(1, Math.round(s * 1000)) + ' ms'
    : (s < 10 ? s.toFixed(1).replace('.0', '') : n0(s)) + ' s'
const size = (bytes: number) =>
  bytes < 1e6
    ? n0(Math.max(1, bytes / 1e3)) + ' kB'
    : bytes < 1e9
      ? (bytes / 1e6).toFixed(1).replace('.0', '') + ' MB'
      : (bytes / 1e9).toFixed(1).replace('.0', '') + ' GB'

// Six interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'Two seats next to each other',
    brief:
      'An old cinema has one hall with 240 seats. People should choose their seats on the website. Most of them do it on a phone, standing in line for popcorn. The page exists already, and nobody can hit the right seat on it. Build it anew.',
    aim: 'Do you think about fingers and small screens before you draw 240 boxes?',
    asks: [
      [
        'What do most people want when they choose a seat?',
        'Two next to each other, not too far to the front. Few people know their row by heart.',
        'So the plan of the hall isn’t the first question. “How many of you?” comes first, and then I can suggest a good pair.',
      ],
      [
        'How wide is the hall?',
        'Twelve rows with 20 seats each, and an aisle in the middle.',
        'Twenty seats and an aisle on a phone that’s 360 pixels wide: 17 for each. A finger needs about 44. That’s why nobody hits the right one.',
      ],
      [
        'Who can’t use a drawing of the hall?',
        'We had a visitor last week who’s blind. They had to call us.',
        'Then every seat needs a name, such as “row F, seat 7, free”, and there’s a plain list as a second way in. It uses the same data.',
      ],
      [
        'What happens if two people choose the same seat?',
        'Both get a ticket. We sort it out with chocolate.',
        'I’d hold a seat for a few minutes on the server. The page shows what’s free, and only the server decides who gets it.',
      ],
    ],
    dials: [
      { name: 'Rows', min: 4, max: 30, step: 1, start: 12 },
      { name: 'Seats in a row', min: 6, max: 40, step: 2, start: 20 },
      { name: 'Width of the screen', min: 320, max: 1200, step: 10, start: 360, unit: ' px' },
    ],
    math: ([rows, seats, wide]) => [
      ['Seats on the page', n0(rows * seats)],
      ['Width of one seat', n0(wide / (seats + 1)) + ' px'],
      ['Seats a finger can hit, side by side', n0(Math.min(seats, Math.floor(wide / 44)))],
      ['Screens to slide past, at 44 px', (Math.ceil(((seats + 1) * 44) / wide) || 1) + ''],
    ],
    say: ([, seats, wide]) => {
      const one = wide / (seats + 1)
      return one >= 44
        ? `${n0(one)} pixels for a seat. That’s enough for a finger, so the whole hall fits on the screen at once.`
        : one >= 24
          ? `${n0(one)} pixels for a seat. A mouse can hit that, and a finger only with luck. I’d show the hall in halves and let people zoom in.`
          : `${n0(one)} pixels for a seat. Nobody can hit that. I’d show the hall as a picture to look at, and choose from a part of it with ${Math.min(seats, Math.floor(wide / 44))} seats side by side.`
    },
    plan: wire(
      'How many of you?:0:0|Suggested pair:1:0|Part of the hall:2:0|List of seats:1:1|Seats held:3:0|Other visitors:2:1|Ticket:3:1',
      '0>1 Two, please|1>2 Somewhere else|2>3 Same data|2>4 Hold F7 and F8|4>5 Taken|4>6 Paid',
      [1],
    ),
    steps: [
      [
        'A good suggestion first',
        'The page asks how many people are coming and suggests the best seats that are together. For most of them, that’s all: one tap, and done. The plan of the hall is still there for those who want to choose.',
        2,
        1,
      ],
      [
        'The hall in pieces',
        'On a phone, I show a part of the hall with seats of 44 pixels, and a small picture of where that part is. It’s a grid with as many columns as fit, so the same page works on the wall in the foyer. Next to it, the list says the same in words.',
        4,
        3,
      ],
      [
        'Held for five minutes',
        'A tap on a seat asks the server to hold it. If somebody was faster, the seat turns gray and the page suggests the next pair. The page never decides by itself that a seat is free.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'phone Cinema',
        'h How many of you?\nchips 1 | *2 | 3 | 4\np Row F, seats 7 and 8\nmain Take these\nquiet Show me the hall',
      ),
      mock(
        'phone Cinema',
        'tabs Left | *Middle | Right\ncells 5 | 6 | *7 | *8 | 9 | 10\nquiet Row F of 12\ntip Or choose from a list',
      ),
      mock(
        'phone Cinema',
        'h Row F, seats 7 and 8\nbar 80 | Held for 4:00\nrow Two tickets | $24\nmain Pay',
      ),
    ],
    twists: [
      {
        name: 'Letters twice as big',
        ask: 'A visitor has set the letters on their phone to 200%. The page is a mess.',
        weak: 'We can turn off zooming. Then the layout always stays intact.',
        strong:
          'Then that person can’t read it at all. I’d measure in units that grow along with the letters and let the grid count its columns anew. Three seats side by side, and not six. It gets longer, and nothing overlaps.',
        at: [2],
        look: mock('phone Cinema', 'h Row F\ncells 6 | *7 | *8\nbig 2 seats\nmain Take these'),
      },
      {
        name: 'Red and green',
        ask: 'Taken seats are red, free ones are green. Somebody booked a taken one three times.',
        weak: 'Let’s use a stronger red.',
        strong:
          'Red and green look alike to many people, one in twelve men for example. A taken seat gets a cross and can’t be pressed, a free one is an empty box, and yours has a check mark. The colors stay as an extra.',
        at: [2, 3],
        look: mock('card', 'quiet Row F\ncells × | 6 | *7 | *8 | × | ×\nquiet × taken, filled: yours'),
      },
      {
        name: 'The hall gets a balcony',
        ask: 'From March, there’s a balcony with 60 seats in curved rows.',
        weak: 'Then I draw the balcony by hand, with fixed positions.',
        strong:
          'The rows come from the data: a name, the seats, and which ones are missing. The page draws what’s in there. A curve is only decoration, so I’d add it for wide screens and leave it out on the phone.',
        at: [2, 3],
        look: code(
          '{ "row": "B2",\n  "place": "balcony",\n  "seats": [1, 2, 3, 4, 5, 6],\n  "missing": [4] }',
          [1],
        ),
      },
    ],
    more: [
      [
        'Why not simply draw the hall as one big picture?',
        'It would look right at once. But a picture has no buttons for a keyboard or a screen reader, and it doesn’t reflow. With real buttons in a grid, I get all of that from the browser.',
      ],
      [
        'How do you test it without 240 visitors?',
        'With my thumb, on the smallest phone I can find, while walking. Then with the keyboard only, and once with the letters at 200%. For the double booking, two browsers press the same seat at the same moment.',
      ],
      [
        'What would you leave out in the first version?',
        'Zooming with two fingers, and the view from each seat. The suggestion, the list and holding a seat are what gets people out of the popcorn line.',
      ],
    ],
    sheet: cheat(
      'Many small things on a small screen',
      'Finger: 44 pixels, with some space between them|First: Suggest something good|Grid: As many columns as fit|Twice: A drawing and a list, from the same data|Never: Only a color to tell things apart',
    ),
    model: sim(
      'fitgrid',
      {},
      'The posters in the foyer: three columns on the phone, and no poster wider than 125 pixels on the big screen on the wall.',
      'phone=3 wall<=125',
    ),
  },
  {
    title: 'A street party in 14 fields',
    brief:
      'Whoever wants to close a street for a party needs a permit from the city. The form is online now. It has 14 fields and four attachments, and four out of ten people give up. The others call and ask whether it has arrived. What would you change?',
    aim: 'Do you treat a form as a conversation, and count on things going wrong?',
    asks: [
      [
        'Where do people give up?',
        'Many at the map of the street. And some at the end, when the page says that the session has expired.',
        'Those are two different repairs. The second one hurts more: they had finished, and everything they’d typed is gone. I’d start there.',
      ],
      [
        'Does the city need all 14 fields?',
        'We’ve always had them. Two of them are for the fire department.',
        'Each field that goes away can’t stop anybody. I’d ask who reads each of them, and what happens if it’s empty.',
      ],
      [
        'Where do people fill it in?',
        'Half of them on a phone. Some at the computer in the town hall, where everybody sits down in turn.',
        'A draft on the device would be read by the next person there. So the draft has to go to the server, and the shared computer must forget everything.',
      ],
      [
        'What happens after pressing Send?',
        'A page says “Error 500” or “OK”. That’s it.',
        'That’s why they call. People need a number, a mail, and a page that says where their permit is right now.',
      ],
    ],
    dials: [
      { name: 'Fields', min: 3, max: 60, step: 1, start: 14 },
      { name: 'Of 1,000 people, give up at each field', min: 5, max: 100, step: 5, start: 35 },
      { name: 'Applications a year', min: 200, max: 20000, step: 200, start: 3000 },
    ],
    math: ([fields, give, year]) => {
      const done = (1 - give / 1000) ** fields
      return [
        ['Reach the end', per(100 * done)],
        ['Give up', n0(year * (1 - done)) + ' a year'],
        ['Time for typing', n0(Math.max(1, (fields * 40) / 60)) + ' min'],
        ['With half the fields', per(100 * Math.sqrt(done))],
      ]
    },
    say: ([fields, give]) => {
      const done = (1 - give / 1000) ** fields
      return done > 0.85
        ? `${per(100 * done)} make it to the end. The form isn’t the problem anymore. Now I’d look at what happens after pressing Send.`
        : done > 0.5
          ? `At each field, only ${n0(give)} in 1,000 people give up, and still just ${per(100 * done)} reach the end. ${fields} small losses add up. With half the fields, it would be ${per(100 * Math.sqrt(done))}.`
          : `Fewer than half reach the end. No nicer button will save this form. It has to get shorter, or be split into parts that can be done on different days.`
    },
    plan: wire(
      'Applicant:0:0|Form, step by step:1:0|Check on the server:2:0|Applications:3:0|Draft:1:1|Mail with a number:2:1|Status page:3:1',
      '0>1 One question at a time|1>2 Send|2>3 Number 4711|1>4 After each pause|3>5 Right away|3>6 Where is it?',
      [1, 4],
    ),
    steps: [
      [
        'Fewer questions, and one at a time',
        'I ask only what somebody reads, one topic for each page. Every field has a real label and says what it expects before anybody makes a mistake. After a mistake, the page jumps there and keeps everything else.',
        3,
        2,
      ],
      [
        'Nothing gets lost',
        'After each pause in typing, the draft goes to the server, under a link that comes by mail. So somebody can start on the phone and finish at the town hall. If the sign-in runs out, a small window asks for the password, above the form.',
        5,
        4,
      ],
      [
        'An answer you can keep',
        'The server checks everything once more and gives the application a number. Pressing twice leads to the same number. A mail confirms it, and a page shows who has it on their desk.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'phone City',
        'trail Street | *Date | People\nh When is the party?\nfield Date | June 6\nfield From | 3 pm\nmain Next',
      ),
      mock(
        'phone City',
        'h How many people?\nfield Guests | 60\nok Saved a moment ago\nquiet Go on later',
      ),
      mock(
        'phone City',
        'h It has arrived\nbig 4711\nrow Now at | Fire department\nrow Answer by | May 20\nquiet A mail is on its way',
      ),
    ],
    twists: [
      {
        name: 'The next person sees it',
        ask: 'At the computer in the town hall, somebody finds the half-finished application of their neighbor.',
        weak: 'We put up a sign: “Please sign out.”',
        strong:
          'The page can’t rely on that. On this computer, nothing stays on the device, and the session ends after ten quiet minutes. The draft is safe on the server, so ending it early hurts nobody.',
        at: [1, 4],
        look: mock(
          'page City',
          'h Are you still there?\np In one minute, you’ll be signed out. Your draft is saved.\nmain I’m still here',
        ),
      },
      {
        name: 'The map doesn’t load',
        ask: 'The map for marking the street comes from another company, and it’s down.',
        weak: 'Then the form is down, too. People can come back tomorrow.',
        strong:
          'The map is a comfort, not the question. The question is which street, from which number to which number. Those are three fields, and they always work. The map appears above them if it’s there.',
        at: [1],
        look: mock(
          'phone City',
          'h Which part of the street?\nfield Street | Mill Lane\nfield From number | 2\nfield To number | 18\nquiet The map isn’t available right now',
        ),
      },
      {
        name: 'Pressed three times',
        ask: 'Somebody pressed Send three times on a slow bus. Now there are three applications.',
        weak: 'We make the button gray after the first press.',
        strong:
          'I’d do that as well. But if the answer gets lost, the browser may send it again by itself. So the form gets a number when it’s opened, and the server accepts each number once. The second time, it answers with the first receipt.',
        at: [2, 3],
        look: letter(
          'The second press',
          'POST /permits HTTP/1.1\nIdempotency-Key: form-81c2\n\n→ 200 OK\n{ "number": 4711 }',
        ),
      },
    ],
    more: [
      [
        'Isn’t one long page faster than eight short ones?',
        'For somebody who fills it in every day, yes. Most people do this once in their life. Short pages can skip what doesn’t apply, and a mistake is close to where you’re looking.',
      ],
      [
        'How will you know that it got better?',
        'I count who opens each page and who finishes it, before and after. And I count the calls. The most honest test is sitting next to three people while they fill it in, and keeping quiet.',
      ],
      [
        'What about people without a computer?',
        'The same form exists on paper, and somebody at the counter types it in. It uses the same pages. That also shows us which questions nobody understands.',
      ],
    ],
    sheet: cheat(
      'Forms that people finish',
      'Ask: Only what somebody reads|One topic: On each page|Mistakes: Jump there, and keep the rest|Draft: On the server, after each pause|Send: One number, one application|After that: A receipt and a place to look',
    ),
    model: sim(
      'midletter',
      {},
      'The old server at the town hall can’t tell that somebody is typing. Lose nothing, keep the next person out, and ask for the password only once.',
      'lost=0 stranger=0 prompts=1',
    ),
  },
  {
    title: 'Paint, and change your mind',
    brief:
      'A children’s hospital wants a drawing board in the browser. The kids paint on tablets, make mistakes, and want to go back. In the evening, the pictures should be on a wall in the hallway. Undo has to work every time. How do you build it?',
    aim: 'Do you know what your data looks like before you write the first button?',
    asks: [
      [
        'What’s in a picture: pixels or strokes?',
        'We haven’t thought about it. What’s the difference?',
        'With pixels, a line is gone in the crowd. With strokes, I know each line, its color and its points. Then undo means one stroke less. I’d take strokes.',
      ],
      [
        'How far back should they be able to go?',
        'Until the page is white again. They like doing that.',
        'So every step stays. I can’t copy the whole picture each time, or the tablet runs out of memory. Old and new versions have to share what didn’t change.',
      ],
      [
        'Do two children paint on the same picture?',
        'Not at first. Maybe next year.',
        'Good, then I won’t build it now. But each stroke gets an owner and a number of its own, because that’s hard to add later.',
      ],
      [
        'What if a tablet’s battery dies?',
        'That happens every day. Then there are tears.',
        'So a stroke is saved as soon as the finger is lifted, on the device first and then on the server. At most, one line is lost.',
      ],
    ],
    dials: [
      { name: 'Strokes in a picture', min: 50, max: 5000, step: 50, start: 600 },
      { name: 'Points in a stroke', min: 10, max: 400, step: 10, start: 80 },
      { name: 'Steps you can go back', min: 10, max: 1000, step: 10, start: 200 },
    ],
    math: ([strokes, points, steps]) => {
      const back = Math.min(steps, strokes),
        one = points * 8
      return [
        ['One picture', size(strokes * one)],
        ['A full copy for each step', size(strokes * one * back)],
        ['Only what’s new in each step', size(strokes * one + back * strokes * 8)],
        ['Drawing it all again, on an old tablet', seconds((strokes * points) / 4e6)],
      ]
    },
    say: ([strokes, points, steps]) => {
      const draw = (strokes * points) / 4e6,
        copies = strokes * points * 8 * Math.min(steps, strokes)
      return draw > 0.016
        ? `Drawing everything again takes ${seconds(draw)}, longer than the 16 ms between two pictures on the screen. While somebody paints, I’d only draw the new stroke, on a sheet of its own on top.`
        : copies > 5e7
          ? `Full copies would need ${size(copies)}, and most of that is the same stroke over and over. With shared strokes, the history hardly weighs anything.`
          : `Everything is small here. Even full copies fit, so I’d take the simplest way and keep it easy to change.`
    },
    plan: wire(
      'Finger:0:0|New stroke:1:0|List of strokes:2:0|History:3:0|Drawing sheet:1:1|On the device:2:1|Hallway wall:3:1',
      '0>1 Moves|1>2 Lifted|2>3 Remembers|2>4 Draws|2>5 At once|5>6 When there’s Wi-Fi',
      [2],
    ),
    steps: [
      [
        'A list of strokes',
        'The picture is a list. Each stroke has a color, a width and its points. The drawing is worked out from the list, never the other way around. While the finger is moving, the stroke isn’t in the list yet.',
        3,
        2,
      ],
      [
        'Old lists stay as they are',
        'Nothing is changed in an old list. A new stroke makes a new list that points to all the old strokes. The history is a row of such lists, and undo goes one to the left. Painting after an undo cuts off what was on the right.',
        5,
        4,
      ],
      [
        'Saved with every stroke',
        'When the finger is lifted, the stroke goes into the browser’s own database, and later to the server. If the battery dies, the page finds everything again. In the evening, the wall fetches the finished pictures.',
        7,
        6,
      ],
    ],
    looks: [
      code('{ "color": "orange",\n  "width": 6,\n  "points": [[12, 40], [14, 43], [19, 47]] }', [2]),
      mock('page Drawing board', 'pic A fish, 41 strokes\npair Undo | Redo\nquiet Step 41 of 44'),
      mock('page Drawing board', 'pic A fish\nok Saved on this tablet\nquiet On the wall at 6 pm'),
    ],
    twists: [
      {
        name: 'Undo brings back too little',
        ask: 'A child wiped the whole page by accident. Undo brings back one single stroke.',
        weak: 'Then they have to press it 300 times. It does work, after all.',
        strong:
          'One step should be what a person thinks of as one step. “Wipe” is a single action, even if 300 strokes disappear. So the history keeps lists, and not single strokes. One tap, and the fish is back.',
        at: [3],
        look: mock(
          'page Drawing board',
          'big Everything wiped\nmain Undo\nquiet Brings back 300 strokes',
        ),
      },
      {
        name: 'It’s getting slower',
        ask: 'After an hour of painting, the line lags behind the finger.',
        weak: 'The tablets are too old. The hospital should buy new ones.',
        strong:
          'With every move of the finger, we draw 3,000 strokes again, and only one is new. I’d keep the finished ones on a sheet below, as a picture, and draw the new stroke on a clear sheet on top. That’s one line for each picture, no matter how old the drawing is.',
        at: [1, 4],
        look: code(
          'below.draw(finished)   // once, after each stroke\nabove.draw(current)    // with every move',
          [1],
        ),
      },
      {
        name: 'Two on one picture',
        ask: 'Next year has come: two children want to paint together, on two tablets.',
        weak: 'Whoever saves last wins.',
        strong:
          'Then half a fish disappears. Strokes don’t get in each other’s way, so the server just collects them, each with its own number. The tricky part is undo: it has to take back my last stroke, and not yours. That’s why each one has an owner.',
        at: [2, 5],
        look: mock(
          'page Drawing board',
          'pic A fish and a boat\nrow Ada | 41 strokes\nrow Kim | 28 strokes\nquiet Undo takes back your own',
        ),
      },
    ],
    more: [
      [
        'Why don’t you save a picture of the canvas after each step?',
        'It’s easy to do, and each picture weighs a few hundred kilobytes. After 200 steps, that’s a lot of memory for an old tablet. And on the big wall it would look blurry, while strokes stay sharp at any size.',
      ],
      [
        'What about a child who can’t hold a pen?',
        'Large buttons, a grid to color in with the arrow keys, and undo within reach at all times. A grid is a list of squares, so the same history works for it.',
      ],
      [
        'How do you test undo?',
        'A program paints and undoes a thousand times at random. Afterward, it undoes everything, and the page has to be white. It finds the odd cases that I wouldn’t think of.',
      ],
    ],
    sheet: cheat(
      'Going back, every time',
      'Data: Strokes, not pixels|Old versions: Never change them|Sharing: New lists point to old strokes|A step: What a person calls a step|Drawing: Only what’s new|Saving: As soon as the finger is up',
    ),
    model: sim(
      'timetravel',
      {},
      'Paint at least eight squares and take back four. There’s room for only 85 squares in memory.',
      'painted>=8 undone>=4 memory<=85',
    ),
  },
  {
    title: 'The library that searches along',
    brief:
      'A city library has two million books and a search page. People type a title, press Enter, and wait. The library wants results while they’re typing. The computers in the reading room are eleven years old, and the search server is, too. How do you do it?',
    aim: 'Do you count on answers that come late, in the wrong order, or not at all?',
    asks: [
      [
        'What do people type?',
        'Often only half a title, with a typo. Or the name of the author.',
        'So the search has to forgive a lot, and it needs a few letters before it makes sense. With one letter, I’d ask nothing at all.',
      ],
      [
        'How long does one search take now?',
        'Between 80 milliseconds and a second. It depends on the word.',
        'Then the answers will overtake each other. The page has to know which answer belongs to what’s in the field right now.',
      ],
      [
        'How many searches does the server manage?',
        'About 40 a second. After that, it gets slow for everybody.',
        'That’s the real limit. Searching with every letter would multiply the load by ten. A short pause in typing brings it back down.',
      ],
      [
        'What if the network in the reading room is down?',
        'It drops out now and then, for a minute.',
        'Then the last results stay on the screen, and a quiet line says that they’re not fresh. An empty page would look as if the library had no books.',
      ],
    ],
    dials: [
      { name: 'Letters in a search', min: 3, max: 40, step: 1, start: 12 },
      { name: 'Searches a minute, in all rooms', min: 10, max: 2000, step: 10, start: 240 },
      { name: 'Pause before asking', min: 0, max: 800, step: 50, start: 250, unit: ' ms' },
    ],
    math: ([letters, searches, pause]) => {
      // People need about 180 ms from letter to letter, and now and then longer
      const asks = 1 + (letters - 1) * Math.exp(-pause / 110)
      return [
        ['Requests with every letter', n0((letters * searches) / 60) + ' a second'],
        [
          'Requests with this pause',
          ((asks * searches) / 60).toFixed(1).replace('.0', '') + ' a second',
        ],
        ['Of these, for nothing', per(100 * (1 - 1 / asks))],
        ['Results after the last letter', n0(pause + 200) + ' ms'],
      ]
    },
    say: ([letters, searches, pause]) => {
      const rate = ((1 + (letters - 1) * Math.exp(-pause / 110)) * searches) / 60
      return rate > 40
        ? `${n0(rate)} requests a second, and the server manages 40. ${pause < 200 ? 'A longer pause is the cheapest way out.' : 'The pause alone won’t do it. I’d keep the answers to common words in a cache.'}`
        : pause > 400
          ? `The server is relaxed, but people wait for ${n0(pause + 200)} ms after the last letter. That feels like the old page. I’d try a shorter pause.`
          : `${rate.toFixed(1).replace('.0', '')} requests a second is fine for the old server, and the results are there ${n0(pause + 200)} ms after the last letter. That feels like searching along.`
    },
    plan: wire(
      'Search field:0:0|A short pause:1:0|Search server:2:0|Books:3:0|Results:0:1|Is it still the question?:1:1|Common words:2:1',
      '0>1 Letters|1>2 “momo”|2>3 Looks up|2>5 Answer|5>4 Yes|2>6 Asked before?',
      [1, 5],
    ),
    steps: [
      [
        'Wait for a pause',
        'The page asks when nobody has typed for 250 milliseconds, and only from three letters on. Enter still works, and it asks at once. Without the program, it’s an ordinary form that loads a page of results.',
        4,
        3,
      ],
      [
        'Only the right answer may in',
        'A new question cancels the old one. If an old answer comes in anyway, the page compares it with what’s in the field and throws it away. The results never belong to a word that isn’t there anymore.',
        6,
        5,
      ],
      [
        'Common words from memory',
        'A few hundred words make up a large part of all searches. Their answers stay in a cache for an hour, because new books come once a day. So the old server only gets the rare questions.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'page Library',
        'field Title or author | mom\nitem Momo\nitem Moments of being\nquiet 214 books',
      ),
      code(
        'const mine = ++latest\nconst books = await search(text)\nif (mine === latest) show(books)',
        [2],
      ),
      mock(
        'page Library',
        'field Title or author | momo\nitem Momo\nrow Shelf | K 12\nok 3 of 5 copies are here',
      ),
    ],
    twists: [
      {
        name: 'The wrong book',
        ask: 'Somebody types “whale”, and sees results for “wha”. Every now and then.',
        weak: 'Probably the browser is slow. Reloading helps.',
        strong:
          'The answer for “wha” took longer and came in last. It’s hard to see on my own computer, so I’d build a test where the first answer is always the slowest. Then I compare each answer with the field before I show it.',
        at: [5],
        look: mock(
          'page Library',
          'field Title or author | whale\nalert These are the results for “wha”',
        ),
      },
      {
        name: 'It reads everything aloud',
        ask: 'A visitor with a screen reader says that the page won’t stop talking.',
        weak: 'Then we turn off the messages for screen readers.',
        strong:
          'Then they’d hear nothing at all. After the pause, one short sentence is enough: “214 books”. The arrow keys lead into the list, and only then is a title read aloud. Esc leads back into the field.',
        at: [0, 4],
        look: mock('card', 'quiet The screen reader says\nbig 214 books\nquiet once, after the pause'),
      },
      {
        name: 'The server is on its knees',
        ask: 'It’s exam week. The search takes four seconds, and everybody types their word again.',
        weak: 'We need a second search server.',
        strong:
          'Perhaps. Today, the page can help: it makes the pause longer when answers get slow, doesn’t ask the same thing twice, and gives up after three seconds with a button for trying again. Otherwise, each new try makes the line longer.',
        at: [1, 2],
        look: mock(
          'page Library',
          'field Title or author | anatomy\nspin Slower than usual today\nquiet We’re still looking. You don’t have to type again',
        ),
      },
    ],
    more: [
      [
        'Why don’t you send the list of all titles to the browser?',
        'Two million titles are about 80 MB. For the 5,000 most popular ones, it’s a good idea: that’s 200 kB, and the first suggestions are there without any network.',
      ],
      [
        'Should the search word be in the address?',
        'Yes. Then you can send somebody the results, and Back works. While somebody’s typing, I replace the entry in the history, so that Back doesn’t go through every letter.',
      ],
      [
        'How do you notice that people don’t find anything?',
        'I count the searches without a result, and those after which nobody opens a book. Once a week, somebody from the library reads the top twenty. Often, a synonym is all that’s missing.',
      ],
    ],
    sheet: cheat(
      'Searching along',
      'Pause: 200 to 300 ms after the last letter|Compare: Does the answer belong to the field?|Cancel: Old questions|Keep: The last results while new ones are coming|Say: One short sentence, once|Address: The word is in it',
    ),
    model: sim(
      'pause',
      {},
      'The old server allows two searches for each word. Results should start no later than 200 ms after the last letter.',
      'requests<=2 delay<=200',
    ),
  },
  {
    title: 'Three dollars and a kind word',
    brief:
      'An animal shelter collects donations in December. People give a few dollars and write a kind word, and those words run across a big screen at the market square. Last year, somebody wrote something that wasn’t kind at all, and 200 donations were missing in the books. Build it so that this doesn’t happen again.',
    aim: 'Do you ask who’s speaking before you believe what comes in?',
    asks: [
      [
        'How did 200 donations get lost?',
        'People paid, and our page didn’t know. They closed the tab too early, we think.',
        'So the page believed the browser. The bank knows better. I’d wait for its message, and compare both books every night.',
      ],
      [
        'What went wrong on the big screen?',
        'Somebody wrote a program instead of a kind word. The screen showed a different page for an hour.',
        'Then the text was put into the page as part of the page. Shown as plain text, it would have been a strange line and nothing more.',
      ],
      [
        'Does anybody read the words before they’re shown?',
        'No. There are 600 an hour in the evening.',
        'One volunteer can manage that if most are waved through. I’d show new words after a minute, and give the volunteer a button that takes one away at once.',
      ],
      [
        'Do people have to sign in?',
        'We hope not. My neighbor wouldn’t do that for three dollars.',
        'Good. Then there’s no session that somebody could misuse for donating. I only need care where the volunteers sign in.',
      ],
    ],
    dials: [
      { name: 'Donations an hour', min: 10, max: 5000, step: 10, start: 600 },
      { name: 'Of 100 browsers, never come back', min: 0, max: 20, step: 1, start: 4 },
      { name: 'Dollars each', min: 1, max: 100, step: 1, start: 7 },
    ],
    math: ([hour, gone, dollars]) => {
      const evening = hour * 4
      return [
        ['Donations in one evening', n0(evening)],
        ['Money in one evening', money(evening * dollars)],
        ['Missing if we ask the browser', gone ? money((evening * dollars * gone) / 100) : 'nothing'],
        ['Words to read, per minute', (hour / 60).toFixed(1).replace('.0', '')],
      ]
    },
    say: ([hour, gone, dollars]) =>
      gone === 0
        ? 'If every browser came back, the question would never have come up. It takes one tunnel or one dead battery, and the books are wrong.'
        : hour > 1800
          ? `${n0(hour / 60)} words a minute are too many for one volunteer. I’d hold back only those with a link or a bad word, and let the others through.`
          : `${n0((hour * 4 * gone) / 100)} donations in one evening, ${money((hour * 4 * gone * dollars) / 100)}, would be paid and missing in our books. The message from the bank doesn’t care about closed tabs.`,
    plan: wire(
      'Browser:0:0|Donation page:1:0|Bank:2:0|Donations:3:0|Words:1:1|Volunteer:2:1|Big screen:3:1',
      '0>1 $7 and a word|1>2 Please pay|2>3 Paid, with a seal|1>4 As plain text|4>5 A minute to look|5>6 Shown as text',
      [3, 5],
    ),
    steps: [
      [
        'The bank has the last word',
        'The page sends people to the bank, with a donation number. A donation counts when the bank’s message comes in, with a valid seal, and each number counts once. The thank-you page only shows how things stand.',
        4,
        3,
      ],
      [
        'A word stays a word',
        'I store what people wrote, letter by letter. Where it’s shown, it goes in as text and never as part of the page. If somebody writes a program, people on the square read a program, and nothing runs.',
        5,
        4,
      ],
      [
        'A minute to look',
        'New words wait for a minute, and a volunteer can take one away with a single tap. The big screen runs its own small page, with a policy that forbids unknown programs. If it breaks, it shows a photo of a dog.',
        7,
        6,
      ],
    ],
    looks: [
      letter(
        'From the bank',
        'POST /paid HTTP/1.1\nSignature: 9a41c7…\n\n{ "donation": 5120, "paid": 7 }',
      ),
      mock('page Market square', 'big Thank you, Theo!\np “<h1>For the old dogs</h1>”\nquiet $7'),
      mock(
        'phone Shelter',
        'h New words\nitem “For the old dogs”\npair Take away | Show now\nbar 60 | Shown in 24 seconds',
      ),
    ],
    twists: [
      {
        name: 'Thank you for nothing',
        ask: 'Somebody has 400 thank-you pages for $1,000 each. Not a cent has arrived.',
        weak: 'We hide the address of the thank-you page better.',
        strong:
          'It doesn’t matter if everybody knows it. The page may say thank you as often as it likes, because it doesn’t book anything. In our books, a donation appears only with the bank’s message. I’d show “We’re waiting for the bank” until then.',
        at: [1, 3],
        look: mock(
          'phone Shelter',
          'h Thank you!\nspin We’re waiting for the bank\nquiet You can close this page',
        ),
      },
      {
        name: 'A button on another site',
        ask: 'A page with free wallpapers makes signed-in volunteers delete words without noticing.',
        weak: 'We tell the volunteers not to visit such pages.',
        strong:
          'The browser sends their cookie along, whoever asks. So it gets `SameSite=Lax`, deleting is always a `POST`, and each form carries a secret number. The other page can’t know it.',
        at: [5],
        look: letter(
          'The cookie of a volunteer',
          'Set-Cookie: session=c41e…;\n  SameSite=Lax; HttpOnly; Secure',
        ),
      },
      {
        name: 'A counter from outside',
        ask: 'A sponsor wants a counter on the page. “Just one line of script,” they say.',
        weak: 'It’s a sponsor, and it’s only one line.',
        strong:
          'With that line, their program can read everything people type on our page. I’d offer them a frame of its own, locked, with only their counter in it. Or they get a number from us once an hour, and we draw it ourselves.',
        at: [1],
        look: code(
          '<iframe src="https://sponsor.example/counter"\n  sandbox="allow-scripts"\n  title="Counter of our sponsor"></iframe>',
          [1],
        ),
      },
    ],
    more: [
      [
        'What if the message from the bank never comes?',
        'Every night, I fetch the list of all payments from the bank and compare it with our books. What’s missing is added, and somebody gets a note. That also finds mistakes I haven’t thought of.',
      ],
      [
        'Would you filter bad words automatically?',
        'As a first look, yes. Filters let clever insults through and stop harmless names. So it only decides who has to wait for the volunteer, and not what’s shown.',
      ],
      [
        'What do you store about the people who donate?',
        'The number, the amount, the word and a first name if they want one. The card stays with the bank. What I don’t have can’t be stolen, and I don’t have to explain it.',
      ],
    ],
    sheet: cheat(
      'Who’s speaking?',
      'Browser: A wish, not a fact|Bank: With a seal, and each number once|Words: Stored plain, shown as text|Volunteers: `SameSite`, `POST`, a secret number|Guests: In a locked frame|Every night: Compare the books',
    ),
    model: sim(
      'kitten',
      {},
      'The volunteers’ page should be stricter than most. No order from outside, even if it means that a link in a mail asks for the sign-in again.',
      'orders=0 works=1',
    ),
  },
  {
    title: 'What’s for lunch?',
    brief:
      'At ten past seven, parents of 40 schools check what’s for lunch. They do it on the bus, on phones that their older children didn’t want anymore. The page takes nine seconds. It’s a list of five dishes. Where do you start?',
    aim: 'Do you measure first, and then leave things out?',
    asks: [
      [
        'What’s in those nine seconds?',
        'I don’t know. The company that built it said it uses modern technology.',
        'Then I look first: how much is downloaded, what comes first, and what does the phone do with it? My guess is that a big program comes first and the dishes come last.',
      ],
      [
        'How often does the menu change?',
        'Once a week, on Sunday evening. Sometimes a dish changes in the morning.',
        'Then nobody has to cook this page to order. It can be ready on Sunday, and once more whenever a dish changes.',
      ],
      [
        'What else is on the page?',
        'A photo of each dish, a chat, a map of the kitchens, and a game about vegetables.',
        'None of that answers the question on the bus. The photos can come afterward, and the rest only after a tap.',
      ],
      [
        'What if there’s no signal at all?',
        'On line 14, there’s a long tunnel.',
        'This week’s menu fits into two kilobytes. The phone can keep it, and the page opens in the tunnel, too.',
      ],
    ],
    dials: [
      { name: 'Size of the page', min: 20, max: 4000, step: 20, start: 900, unit: ' kB' },
      { name: 'Signal on the bus, kB a second', min: 20, max: 2000, step: 20, start: 160 },
      { name: 'Parents between 7:05 and 7:15', min: 100, max: 60000, step: 100, start: 12000 },
    ],
    math: ([kb, signal, parents]) => [
      ['Downloading', seconds(kb / signal)],
      ['Reading and starting it, on an old phone', seconds(kb / 300)],
      ['Requests a second', parents < 600 ? 'fewer than one' : n0(parents / 600)],
      ['Data in ten minutes', size(kb * 1000 * parents)],
    ],
    say: ([kb, signal, parents]) => {
      const all = kb / signal + kb / 300
      return all > 5
        ? `${seconds(all)} until somebody can read “noodles”. ${kb > 300 ? 'The server isn’t to blame. It’s the luggage.' : 'With a signal like this, every kilobyte counts, so the text has to come first.'}`
        : all > 1.5
          ? `${seconds(all)}. Better, and still long for five lines of text. I’d send the dishes with the page, so that they’re there before the rest.`
          : `${seconds(all)}. That’s about as long as a look out of the window. ${parents > 30000 ? 'Now I’d make sure that all these parents get their page from a cache close by.' : 'Now it should stay that way, with a limit that’s checked at each change.'}`
    },
    plan: wire(
      'Kitchen:0:0|Ready-made pages:1:0|Cache nearby:2:0|Phone:3:0|Photos, small:2:1|Kept for the tunnel:3:1|Game and chat:1:1',
      '0>1 On Sunday|1>2 40 pages|2>3 Text first|4>3 Afterward|3>5 This week|3>6 Only after a tap',
      [2],
    ),
    steps: [
      [
        'Cooked on Sunday',
        'A program makes one finished page for each school, with the dishes in the text. They’re copied to servers near the parents. At ten past seven, nothing has to be calculated anywhere, and the page can be read before any program has arrived.',
        4,
        3,
      ],
      [
        'Photos afterward, with their space kept free',
        'The photos come in the size of the phone, 20 kB each, and only when somebody scrolls near them. Their space is there from the start, so nothing jumps. For Monday’s dish, I’d fetch the photo right away.',
        6,
        5,
      ],
      [
        'The game has to wait',
        'The chat, the map and the game each go into a file of their own, loaded after a tap. That’s 700 of the 900 kB. A check at each change makes sure that the first page stays under 60 kB.',
        7,
        6,
      ],
    ],
    looks: [
      mock(
        'phone Lunch',
        'h Hill School\nrow *Today | Noodles\nrow Tuesday | Pumpkin soup\nrow Wednesday | Rice and beans\nquiet Complete after 0.6 s',
      ),
      mock(
        'phone Lunch',
        'h Hill School\nrow *Today | Noodles\npic Noodles\nrow Tuesday | Pumpkin soup\nbone',
      ),
      mock(
        'phone Lunch',
        'h Hill School\nrow *Today | Noodles\nquiet For the kids\nchips Vegetable game | Ask the kitchen\nok Also works in the tunnel',
      ),
    ],
    twists: [
      {
        name: 'Noodles with nuts',
        ask: 'At 6:50, the kitchen swaps a dish. The new one has nuts in it. Some parents still see the old page.',
        weak: 'The cache will be empty in an hour. Then it’s right.',
        strong:
          'With nuts, an hour is too long. The new page replaces the old one in the cache right away. The phone shows its copy at once and asks for news in the background. And if the dish has changed, it says so clearly, on top of the list.',
        at: [2, 5],
        look: mock(
          'phone Lunch',
          'alert Changed today: the noodles have nuts in them\nrow *Today | Noodles\nquiet As of 6:52',
        ),
      },
      {
        name: 'The button that jumps',
        ask: 'Somebody wanted to press “Lunch”, and canceled it for the whole week.',
        weak: 'We ask “Are you sure?” before canceling.',
        strong:
          'I’d look at what moved first. A notice pushed in at the top while they were pressing. It should lie at the bottom and push nothing. And canceling a week isn’t something for a button right next to “Lunch”. It needs a way back, too.',
        at: [3],
        look: mock(
          'phone Lunch',
          'h This week\nmain Lunch\ngap\nquiet Cancel the week …\ntoast Canceled | Undo',
        ),
      },
      {
        name: 'The tab from September',
        ask: 'Some parents never close the page. They see a menu from three weeks ago.',
        weak: 'Then they should reload. Everybody knows that.',
        strong:
          'The page knows which week it shows. When somebody comes back to the tab, it compares that with today and fetches the new one. If that fails, it says “Menu of September 12”, so that nobody packs the wrong lunch.',
        at: [3, 5],
        look: mock(
          'phone Lunch',
          'tip This is the menu of September 12\nmain Show this week\nquiet No signal right now',
        ),
      },
    ],
    more: [
      [
        'Nine seconds, but it’s quick on my computer. How do you explain that?',
        'I’d show it on one of those phones, with the network slowed down to the speed of the bus. And I’d collect real numbers from real parents: not the average, but what three out of four of them reach.',
      ],
      [
        'Would you throw away the modern technology?',
        'No, only the order of things. The dishes come as text. For the game, the big program is a good choice. Nobody minds waiting for a game they’ve asked for.',
      ],
      [
        'What would you do if you only had one day?',
        'Put the five dishes into the page as text, and load everything else after that. It isn’t elegant, and from tomorrow on, people can read their menu after one second.',
      ],
    ],
    sheet: cheat(
      'Five lines of text on an old phone',
      'Question: What did people come for?|Text: In the page, not in the program|Ready-made: If it’s the same for everybody|Photos: Small, later, with space kept free|Extras: After a tap|Tunnel: Keep a copy, and say how old it is|Limit: Checked at each change',
    ),
    model: sim(
      'cooked',
      {},
      'The school’s server is tiny. All four pages should be right and quick, with no more than 5,000 dishes a day.',
      'wrong=0 late=0 work<=5000',
    ),
  },
]
export const cases = nice(all)
