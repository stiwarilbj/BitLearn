import { n0, nice, type Case } from '../interview/model.ts'
import { cheat, mock, sim, wire } from '../read/model.ts'

const time = (seconds: number) =>
  seconds < 100
    ? n0(seconds) + ' seconds'
    : seconds < 5700
      ? n0(seconds / 60) + ' minutes'
      : (seconds / 3600).toFixed(1) + ' hours'

// Seven design interviews, one for each unit. Every step adds a part to the flow and a new sketch.
const all: Case[] = [
  {
    title: 'The doors are closing',
    brief:
      'Our city is buying 60 new subway trains. Twice a week, somebody gets caught in a closing door. How should the train tell people that it’s about to leave?',
    aim: 'Do you reach people who can’t see it, can’t hear it or simply aren’t looking?',
    asks: [
      [
        'Who gets caught?',
        'People with headphones, people with a suitcase, and people who run because they heard the beep.',
        'So the signal is part of the trouble. It tells some people to stop, and it tells others to hurry.',
      ],
      [
        'How loud is it on a platform?',
        'About as loud as a vacuum cleaner. When a second train comes in, it’s much louder.',
        'A beep alone gets lost. The message has to come through two senses at least, and better three.',
      ],
      [
        'What do the trains do today?',
        'Three beeps. The doors begin to move with the first one.',
        'Nobody can react to that. Even somebody who’s waiting for a signal needs a quarter of a second, and here people also have to step back.',
      ],
      [
        'May a stop take longer?',
        'A little. There’s a train every three minutes.',
        'Every second counts at every station. Show what a longer warning costs before you ask for one.',
      ],
    ],
    dials: [
      { name: 'Seconds of warning', min: 1, max: 8, step: 1, start: 3 },
      { name: 'Stops on the line', min: 10, max: 40, step: 1, start: 24 },
      { name: 'Trains a day', min: 100, max: 600, step: 20, start: 300 },
    ],
    math: ([warn, stops, trains]) => [
      ['Still gets in at a normal walk', 'from ' + n0(warn * 4.5) + ' feet away'],
      ['Added to one trip', time(warn * stops)],
      ['Added to all trains in a day', time(warn * stops * trains)],
    ],
    say: ([warn, stops]) =>
      `Whoever is closer than ${n0(warn * 4.5)} feet gets in without running, and everybody else has time to stop. The price is ${time(warn * stops)} more for a whole trip. ${
        warn < 2
          ? 'That’s too short for anyone with a suitcase.'
          : warn > 5
            ? 'But people learn quickly that there’s plenty of time, and then they run again.'
            : 'That’s fair for a door that nobody has to fear.'
      }`,
    plan: wire(
      'Doors open:0:0|Time left:1:0|Warning:2:0|Door closes:3:0|Sensor:3:1|Opens again:2:1',
      '0>1 People get on|1>2 3 seconds left|2>3 Then it moves|3>4 Is there something?|4>5 At once',
      [1, 2],
    ),
    steps: [
      [
        'Time that you can see',
        'A strip of light on the edge of the door gets shorter while people get on. Now nobody has to guess whether it’s worth running.',
        2,
        1,
      ],
      [
        'One warning, three senses',
        'For the last three seconds, the strip turns red, two falling notes sound, and the handle buzzes. You can miss one of them and still know. Only after that does the door move.',
        4,
        3,
      ],
      [
        'A door that gives way',
        'A sensor along the edge stops the door before it touches anyone, and only this one opens again. The signal prevents most of the trouble, and the sensor is there for the rest.',
        6,
        5,
      ],
    ],
    looks: [
      mock('card', 'quiet Light on the door\nbar 70 | 14 seconds left\nh Line 4 to Harbor'),
      mock(
        'card',
        'alert Stop, please\nbar 12 | 3 seconds left\nquiet Two falling notes, and a buzz in the handle',
      ),
      mock(
        'card',
        'h :warn: Something’s in the door\np This door opens again\nquiet All the others stay closed',
      ),
    ],
    twists: [
      {
        name: 'Headphones',
        ask: 'Half of our passengers wear headphones and look at their phones.',
        weak: 'Then we make the beep louder.',
        strong:
          'Louder only hits the people who are already listening. Where do people look who look at their phone? Past it, at the floor. So the light continues on the platform, right in front of the door.',
        at: [1, 2],
        look: mock(
          'card',
          'pic.low The platform, seen past a phone\nbar 12 | Light in the floor, 3 seconds\nquiet Red in front of this door only',
        ),
      },
      {
        name: 'Blind passengers',
        ask: 'A blind passenger tells us that they can’t find the open door in time.',
        weak: 'Somebody on the platform will help them.',
        strong:
          'Then the open door needs a sound of its own: a quiet tick that says “here I am”, from the first moment. The warning mustn’t be a faster tick, because that’s too similar. Two falling notes can’t be mixed up with it.',
        at: [0, 2],
        look: mock(
          'card',
          'h What you hear\nrow The door is open | tick, tick, tick\nrow *It’s closing | high, low\nrow Which train? | A voice outside',
        ),
      },
      {
        name: 'The neighbors',
        ask: 'People who live next to the station complain about the sound at night.',
        weak: 'We switch it off after ten.',
        strong:
          'The sound follows the platform: always a little louder than the noise around it, and at night that’s quiet. A small speaker in each door needs far less than one for the whole train. Switching it off would hurt the people who depend on it.',
        at: [2],
        look: mock(
          'card',
          'h Loudness\nrow Platform at 5 pm | 75 dB\nrow *Signal | 82 dB\nrule\nrow Platform at night | 45 dB\nrow *Signal | 52 dB',
        ),
      },
    ],
    more: [
      [
        'How would you test it?',
        'With a wooden door in a hall and real suitcases, long before anybody builds a train. I’d measure how far from the door people stop. And I’d invite people who are blind or deaf from the first day, not at the end.',
      ],
      [
        'Why not a voice that says it?',
        'A sentence takes two seconds, speaks one language and drowns in the noise. After three trips, everybody knows a sound. A voice is good for things that change, like a delay.',
      ],
      [
        'What if you could only change the sound?',
        'Then I’d change *when* it comes. The same two notes at every door in the city, three seconds before anything moves. The time does more than the tune.',
      ],
    ],
    sheet: cheat(
      'Closing doors on one card',
      'Time: Visible from the start, not only at the end|Senses: Light, sound and touch say the same|Order: Warn first, then move|Safety net: A sensor that doesn’t rely on the signal|Proof: How far from the door do people stop?',
    ),
    model: sim(
      'tones',
      {},
      'Make three signals that are at most 30% alike, and play one of them.',
      'alike<=30 played>=1',
    ),
  },
  {
    title: 'An order at 15 miles an hour',
    brief:
      'Our couriers deliver food by bike. The app shows a new order to everyone nearby for 20 seconds, and the fastest thumb gets it. Accidents have gone up. What do you change?',
    aim: 'Do you see that the rules of the app take eyes off the road, and not only its buttons?',
    asks: [
      [
        'When do the orders arrive?',
        'At any time. Mostly while people are riding.',
        'The app doesn’t know the traffic, but it does know the speed. That alone tells it when to be quiet.',
      ],
      [
        'What do couriers need to decide?',
        'How far it is, and what it pays.',
        'Two numbers. Somebody can say them in three seconds, and nobody has to read them.',
      ],
      [
        'Why does the fastest one get it?',
        'It was easy to build, and the restaurants like it.',
        'There’s your cause. A race of 20 seconds forces everyone to look right now. Ask whether that rule may change.',
      ],
      [
        'What do the accidents look like?',
        'Mostly curbs, open car doors and other bikes.',
        'All of these are easy to see, for somebody who looks. It isn’t skill that’s missing, it’s eyes.',
      ],
    ],
    dials: [
      { name: 'Speed', min: 5, max: 25, step: 1, start: 15, unit: ' mph' },
      { name: 'Seconds of looking', min: 1, max: 10, step: 1, start: 5 },
      { name: 'Orders shown in an hour', min: 2, max: 20, step: 1, start: 8 },
    ],
    math: ([speed, sec, offers]) => {
      const feet = speed * 1.46667 * sec
      return [
        ['Ridden blind for one order', n0(feet) + ' feet'],
        ['Eyes off the road in an hour', time(sec * offers)],
        ['Ridden blind on a six-hour day', ((feet * offers * 6) / 5280).toFixed(1) + ' miles'],
      ]
    },
    say: ([speed, sec, offers]) => {
      const feet = speed * 1.46667 * sec
      return `At ${speed} miles an hour, ${sec === 1 ? 'one second' : sec + ' seconds'} of looking means ${n0(feet)} feet that nobody has seen. On a day of six hours, it adds up to ${((feet * offers * 6) / 5280).toFixed(1)} miles. ${
        sec > 2
          ? 'The couriers aren’t careless. The app asks for it.'
          : 'That’s a glance. A voice would need none at all.'
      }`
    },
    plan: wire(
      'One offer:0:0|Riding?:1:0|Voice:2:0|Screen:1:1|Answer:2:1',
      '0>1 For one person|1>2 Yes|1>3 No|2>4 Say yes, or press|3>4 A tap',
      [1],
    ),
    steps: [
      [
        'One order, one person',
        'Each order goes to the person it suits best, and it waits for them. Without a race, there’s no reason to look at once.',
        1,
        0,
      ],
      [
        'Is the bike moving?',
        'While it moves, the screen shows only the way. A voice says two numbers, the distance and the money, and then it’s quiet again.',
        3,
        2,
      ],
      [
        'Everything else at the red light',
        'As soon as the bike stands still, all the details are there: the restaurant, the street, the notes. That’s also the time for longer questions.',
        4,
        3,
      ],
      [
        'An answer without looking',
        'The word “yes” or one large button on the handlebar. Saying nothing isn’t a no. The order waits until the next stop.',
        5,
        5,
      ],
    ],
    looks: [
      mock('phone Orders', 'h An order for you\nbig $9\np 1.2 miles in all\nquiet It waits for you'),
      mock(
        'phone Riding',
        'gap\nbig :next: 0.4 mi\nh.center Left on Oak Street\ngap\nquiet.center :mic: “1.2 miles, nine dollars. Yes?”',
      ),
      mock(
        'phone Standing still',
        'row *Thai Corner | 0.3 mi\nrow *14 Elm Street | 0.9 mi\nrow Pays | $9\nquiet Two bags, one of them hot\nmain Take it\nbutton Not this one',
      ),
      mock(
        'phone Riding',
        'gap\nbig :next: 0.2 mi\nh.center Right on Pine Street\ngap\nok Yours. The way has changed.',
      ),
    ],
    twists: [
      {
        name: 'Impatient restaurants',
        ask: 'The restaurants want an answer within ten seconds.',
        weak: 'Then we show it for ten seconds, with a countdown.',
        strong:
          'A countdown is exactly what pulls the eyes down. A restaurant doesn’t need one certain courier, it needs a *promise*. The system can say “pickup in about 12 minutes” at once, and find the person during the next minute.',
        at: [0, 1],
        look: mock(
          'page Thai Corner',
          'h Order 61\nok Pickup in about 12 minutes\nquiet We’re finding a courier. You can start cooking.',
        ),
      },
      {
        name: 'Paid by the order',
        ask: 'Couriers earn money per order. They’re afraid that your version costs them some.',
        weak: 'Safety comes first. They’ll understand.',
        strong:
          'They’re right to ask. If orders are handed out one by one, everybody should get as many as before, and I’d show them the numbers after two weeks. A design that costs people money gets worked around, however safe it is.',
        at: [0, 4],
        look: mock(
          'phone This week',
          'row Orders | 84\nrow Last week | 82\nrow *Earned | $731\nrule\nrow Orders read while riding | 0',
        ),
      },
      {
        name: 'A note from the customer',
        ask: 'Customers would like to write things like “The bell is broken, please call”.',
        weak: 'We show it as a message on the screen.',
        strong:
          'That only matters at the door. So it waits until the bike stops there, and then it’s the first thing on the screen. *When* something appears is half of its design.',
        at: [3],
        look: mock(
          'phone 14 Elm Street',
          'tip The bell is broken. Please call.\nmain Call Jo\nbutton I’ve handed it over',
        ),
      },
    ],
    more: [
      [
        'Doesn’t a voice distract, too?',
        'A little. But a short sentence uses the ears, and riding mostly needs the eyes, so they share quite well. A phone call is different, because it takes the mind. That’s why the voice says two numbers and nothing more.',
      ],
      [
        'How would you know that it’s safer?',
        'Accidents are rare, luckily, so I wouldn’t wait for them. I’d count the seconds with a hand on the screen above five miles an hour. We’d have that number after a week.',
      ],
      [
        'What if the race has to stay?',
        'Then only people who are standing still may take part. Whoever’s riding gets the next order held for them. It’s worse than no race, but nobody has to look down at full speed.',
      ],
    ],
    sheet: cheat(
      'Orders for couriers on one card',
      'Eyes: On the road while the bike moves|Voice: Two numbers in three seconds|Rule: One order for one person, no race|Answer: A button that a thumb can find|Proof: Seconds with a hand on the screen',
    ),
    model: sim(
      'channels',
      { traffic: 1 },
      'Get a message through in a busy city, with at most 6 missed signals.',
      'message=1 missed<=6 traffic>=3',
    ),
  },
  {
    title: 'The box on the wall',
    brief:
      'There’s a defibrillator in our sports hall, for people whose heart has stopped beating properly. The staff had one hour of training three years ago. Last week, it took six minutes until somebody used it. Redesign the box.',
    aim: 'Do you design for people who are scared and have forgotten nearly everything?',
    asks: [
      [
        'What took so long?',
        'Two minutes to find the box, and three to understand the manual.',
        'It isn’t a question of more training. Nobody should need a manual at that moment.',
      ],
      [
        'What can people do wrong with it?',
        'Very little. It checks the heart itself, and only gives a shock if that helps.',
        'Then say so, in large letters. Many people don’t dare to touch the box, because they’re afraid of hurting somebody.',
      ],
      [
        'Who’ll be there?',
        'Anyone. Players, parents, twelve-year-olds.',
        'So pictures and a voice, and no word that you only know from the training.',
      ],
      [
        'Are they alone?',
        'Hardly ever. Four or five people stand around and don’t know what to do.',
        'That’s help going to waste. One can call, one can press, and one can wait at the door. The box can hand out these jobs.',
      ],
    ],
    dials: [
      { name: 'Minutes to find the box', min: 0, max: 5, step: 0.5, start: 2 },
      { name: 'Minutes to understand it', min: 0, max: 5, step: 0.5, start: 3 },
      { name: 'Chances lost each minute', min: 7, max: 10, step: 1, start: 10, unit: '%' },
    ],
    math: ([find, read, lost]) => {
      const all = find + read + 1
      return [
        ['First shock, with a minute for the pads', 'after ' + +all.toFixed(1) + ' minutes'],
        ['Chances left, if nobody presses', n0(Math.max(0, 100 - lost * all)) + ' of 100'],
        ['Won with every half minute', (lost / 2).toFixed(1).replace('.0', '') + ' of 100'],
      ]
    },
    say: ([find, read, lost]) => {
      const all = find + read + 1
      return `After ${+all.toFixed(1)} ${all === 1 ? 'minute' : 'minutes'}, ${n0(Math.max(0, 100 - lost * all))} of 100 chances are left. ${
        find + read >= 1.5
          ? `Searching took ${+find.toFixed(1)} of these minutes and reading ${+read.toFixed(1)}. Both are pure design.`
          : 'Now it’s only the hands that need time. From here on, pressing on the chest helps the most.'
      }`
    },
    plan: wire(
      'Sign:0:0|Box:1:0|Voice:2:0|Pads:3:0|Shock:3:1|Helpers:1:1',
      '0>1 From every corner|1>2 Open it, it speaks|2>3 One step at a time|3>4 The box decides|1>5 A card for each',
      [1, 2],
    ),
    steps: [
      [
        'Found in seconds',
        'A green sign above everybody’s heads, which you can also read from the side. No key and no code. On the front, it says what people need to hear: anyone can do this.',
        2,
        1,
      ],
      [
        'It speaks at once',
        'Open the lid, and it’s on. A calm voice says the first step and nothing else. It says it again until somebody has done it.',
        3,
        2,
      ],
      [
        'The picture sits on the thing',
        'Each pad has a drawing of the place where it belongs. Then the box checks the heart. Nobody can give a shock by mistake.',
        5,
        4,
      ],
      [
        'Jobs for everyone',
        'Three cards hang inside the lid. Whoever stands there takes one, and doesn’t have to know what’s needed.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'card',
        'big.green :heart: AED\nh.center Anyone can use this\nquiet.center Just open it. No key needed.',
      ),
      mock(
        'card',
        'quiet Step 1 of 3\nh Open their shirt\npic.low A picture of the step\nquiet It says so, too, again and again',
      ),
      mock(
        'card',
        'quiet Step 2 of 3\nh Stick both pads on the skin\ntiles One as drawn here | One as drawn here\nquiet Now nobody touches them',
      ),
      mock(
        'card',
        'h Take a card\nrow *1 Call 911 | :more:\nrow *2 Press hard and fast | :more:\nrow *3 Wait at the front door | :more:',
      ),
    ],
    twists: [
      {
        name: 'Another language',
        ask: 'Half of our players speak Spanish.',
        weak: 'We add a menu for the language.',
        strong:
          'A menu is one more step for trembling hands. The pictures have to be enough on their own. For the voice, there’s one large button that works at any time, and it says “Español” and not “Language”.',
        at: [2, 3],
        look: mock(
          'card',
          'quiet Step 2 of 3\nh Stick both pads on the skin\npic.low A picture of the step\nbutton.big Español',
        ),
      },
      {
        name: 'Stolen once',
        ask: 'Somebody stole the last one. The manager wants a lock with a code.',
        weak: 'Fine, if all the staff know the code.',
        strong:
          'At that moment, nobody will remember it. A loud alarm does two jobs at once: it scares off thieves, and it brings help when it’s real. Things that get stolen can be bought again.',
        at: [0, 1],
        look: mock(
          'phone Front desk',
          'alert The box is open\np Sports hall, next to the stairs\nmain Call 911\nbutton See the camera',
        ),
      },
      {
        name: 'One hour a year',
        ask: 'We have money for one hour of training a year. What would you do with it?',
        weak: 'Repeat the course every January.',
        strong:
          'Four times 15 minutes, three months apart. That stays much longer than one hour in January. And I’d only train what the box can’t do for you: pressing hard, and daring to begin.',
        at: [2, 5],
        look: mock(
          'page Training',
          'cells *Jan | Feb | Mar | *Apr\ncells May | Jun | *Jul | Aug\ncells Sep | *Oct | Nov | Dec\nquiet 15 minutes each, with a doll',
        ),
      },
    ],
    more: [
      [
        'How would you test it?',
        'With a doll, a box and people who’ve never seen one. No introduction, only “somebody has collapsed”. I’d measure the time until the first shock, and write down every moment when somebody stops and looks around.',
      ],
      [
        'Why not a screen with a film?',
        'A film has its own speed, and it wants to be watched. The voice waits for you, and your eyes stay on the person who needs you.',
      ],
      [
        'What would you do first?',
        'Hang up the sign. It costs very little and may save a whole minute, and I don’t know any other change that does that.',
      ],
    ],
    sheet: cheat(
      'The box on one card',
      'Find: A sign that you see from the side, too|Dare: “Anyone can use this”|Do: One step at a time, spoken and drawn|Help: A card for everyone who stands around|Proof: Minutes until the first shock',
    ),
    model: sim(
      'recall',
      {},
      'Write down what you remember, and then pick at least 3 of the words from the list.',
      'ends=1 picked>=3',
    ),
  },
  {
    title: 'A voice with one button',
    brief:
      'Alex can’t speak and can move one finger. A light walks over rows of letters, and a press picks one. That makes two words a minute. Turn it into something that works for a conversation.',
    aim: 'Do you calculate before you draw, and do you ask the one person who matters?',
    asks: [
      [
        'How well does the finger work?',
        'One press is easy. Two quick ones are hard, and in the evening everything gets slower.',
        'So nothing may need a double press, and the speed of the light has to follow the day.',
      ],
      [
        'What does Alex want to say?',
        'About 30 sentences come up every day. The rest can be anything.',
        'That makes two ways: whole sentences for the everyday, and letters for everything else.',
      ],
      [
        'What’s the worst part?',
        'Jokes. When one’s ready, everybody’s talking about something else.',
        'It’s about the time until a reply, and not just about words per minute. People do wait if they can see that something’s coming.',
      ],
      [
        'What does the family say?',
        'They like to finish the sentences.',
        'Ask Alex about that, and not them. Some people love it, and others can’t stand it.',
      ],
    ],
    dials: [
      { name: 'Steps for one letter', min: 2, max: 10, step: 0.5, start: 6 },
      { name: 'Seconds for each step', min: 0.4, max: 2, step: 0.1, start: 1 },
      { name: 'Letters you don’t have to write', min: 0, max: 70, step: 5, start: 0, unit: '%' },
    ],
    math: ([steps, sec, saved]) => {
      const letter = steps * sec * (1 - saved / 100)
      return [
        ['Seconds for one letter', (steps * sec).toFixed(1)],
        ['Words in a minute', (60 / (letter * 5)).toFixed(1)],
        ['“Could you open the window, please?”', time(letter * 34)],
      ]
    },
    say: ([steps, sec, saved]) => {
      const letter = steps * sec * (1 - saved / 100),
        words = 60 / (letter * 5)
      return `One request for some fresh air takes ${time(letter * 34)}. People speak about 150 words in a minute, and this makes ${words.toFixed(1)}. ${
        words < 5
          ? 'Fewer steps help more than faster ones, because a faster light also means more mistakes.'
          : 'That’s still slow, but it’s fast enough for a joke that arrives in time.'
      }`
    },
    plan: wire(
      'One press:0:0|Light:1:0|Letters:2:0|Suggestions:3:0|Sentences:1:1|Voice:2:1',
      '0>1 Stop here|1>2 Row, then letter|2<>3 Finish the word|1>4 The top row|4>5 Said at once|2>5 Speak',
      [2, 4],
    ),
    steps: [
      [
        'Frequent letters come first',
        'E, T and A sit where the light arrives first. It walks over the rows, and only then along one of them. Nobody has to wait for 26 steps.',
        3,
        2,
      ],
      [
        'Words that finish themselves',
        'After each letter, three likely words appear in the top row. They come from what Alex has said before, and not from a newspaper.',
        4,
        3,
      ],
      [
        'Sentences for every day',
        '“Wait, I’m writing.” “Yes.” “No.” “Very funny.” The sentences that can’t wait take two presses.',
        5,
        4,
      ],
      [
        'A voice, and a sign of life',
        'The device speaks the whole sentence at once. While it grows, a small light on the back tells the others that something’s coming, and they wait.',
        6,
        6,
      ],
    ],
    looks: [
      mock(
        'page Write',
        'cells *␣ | *E | *A | *I | *R\ncells D | T | O | H | L\ncells Y | B | N | S | U\nquiet First the row, then the letter',
      ),
      mock(
        'page Write',
        'field TH\nchips *the | that | thanks\ncells ␣ | E | A | I | R\ncells D | T | O | H | L',
      ),
      mock(
        'page Quick',
        'button Wait, I’m writing\nbutton Yes\nbutton No\nmain Very funny\nquiet Two presses for each',
      ),
      mock('card', 'h :pen: Alex is writing\nbar 60\nquiet On the back, for everyone at the table'),
    ],
    twists: [
      {
        name: 'A camera for the eyes',
        ask: 'We could buy a camera that sees where Alex is looking.',
        weak: 'Great. Then we don’t need the button anymore.',
        strong:
          'On a good day, it’s several times as fast. In the sun, in bed or with tired eyes, it fails. So we keep both: the eyes point and the finger confirms. If the camera gives up, the light starts walking again, without anyone’s help.',
        at: [0, 1],
        look: mock(
          'page Write',
          'cells ␣ | E | *:eye: A | I | R\ncells D | T | O | H | L\nok Looking at A. Press to take it.',
        ),
      },
      {
        name: 'One step too late',
        ask: 'Many times a day, the press comes one step too late.',
        weak: 'Then we slow the light down.',
        strong:
          'First, a mistake has to be cheap: right after a pick, “Undo” lights up for one step. And if presses keep coming late, the light slows down a little by itself, and speeds up again on a better day.',
        at: [1, 2],
        look: mock(
          'page Write',
          'field THR\nmain :undo: Undo R\nchips the | that | thanks\nquiet The light’s a bit slower tonight',
        ),
      },
      {
        name: 'Somebody wants to read along',
        ask: 'The company behind the suggestions would like to collect all sentences, to improve them.',
        weak: 'If it’s anonymous, why not?',
        strong:
          'Everything that Alex ever says goes through this device: to the doctor, to the bank, to people they love. So it learns on the device, and nothing leaves it. If the company wants more, they have to ask Alex, and a no changes nothing.',
        at: [3],
        look: mock(
          'page Privacy',
          'h Your sentences stay here\nswitch *Learn from what I write\nswitch Share with the company\nquiet Everything works the same without sharing',
        ),
      },
    ],
    more: [
      [
        'Where do your two words a minute come from?',
        'Six steps for a letter, a second for each, and five letters for a word. That makes 30 seconds. It’s a rough count, but it already tells me where to begin.',
      ],
      [
        'Why doesn’t a computer write the whole reply?',
        'It could offer one. But if Alex only picks what a machine has written, whose words are they? I’d offer beginnings, and let Alex decide every day how much help is welcome.',
      ],
      [
        'How do you test something with a single person?',
        'Over several weeks. The old and the new version take turns, and a coin decides about each day. I’d count the replies that came while the others were still on the subject.',
      ],
    ],
    sheet: cheat(
      'One button on one card',
      'Count: Steps for a letter, times seconds for a step|Letters: Frequent ones where the light begins|Shortcuts: Words, and whole sentences on top|Mistakes: One press to undo|Proof: Replies that arrive in time',
    ),
    model: sim(
      'scanner',
      {},
      'Write TEA in no more than 6 steps. Sort the letters first, and let it help you.',
      'tea=1 steps<=6',
    ),
  },
  {
    title: 'The wrong Maria',
    brief:
      'In our hospital, doctors order drugs on the computer. About three times a day, an order lands in the record of the wrong patient. Nearly all of them get noticed. What do you do about it?',
    aim: 'Do you look for the trap in the system, or for a careless person?',
    asks: [
      [
        'How does it happen?',
        'Two patients with a similar name. Or two records are open at the same time.',
        'It’s a slip: the right plan in the wrong window. Training doesn’t help, since everybody knows how it’s done.',
      ],
      [
        'How do you notice it?',
        'The doctor cancels the order after a few minutes and writes the same one for somebody else.',
        'That’s valuable. You can count these pairs in the log, and see whether a change works before anybody gets hurt.',
      ],
      [
        'What does the screen do today?',
        'It asks “Is this the right patient?”, with OK and Cancel.',
        'After the tenth time, nobody reads that. It has become a habit, and habits don’t check anything.',
      ],
      [
        'How busy are the doctors?',
        '200 orders an hour in the whole building, between phone calls and patients.',
        'Every second you add is multiplied by that. A check has to be worth its time, or people find a way around it.',
      ],
    ],
    dials: [
      { name: 'Orders in a day', min: 1000, max: 10000, step: 500, start: 5000 },
      { name: 'Wrong patient, of 100,000', min: 10, max: 100, step: 5, start: 60 },
      { name: 'Seconds for a check', min: 1, max: 15, step: 1, start: 6 },
    ],
    math: ([orders, rate, sec]) => {
      const wrong = (orders * rate) / 100000
      return [
        ['Orders for the wrong patient', wrong.toFixed(1) + ' a day'],
        ['Checking every order takes', time(orders * sec) + ' a day'],
        ['Time to stop one, if it stops 4 of 10', time((orders * sec) / (wrong * 0.4))],
      ]
    },
    say: ([orders, rate, sec]) => {
      const wrong = (orders * rate) / 100000
      return `That’s ${n0(wrong * 365)} wrong orders in a year. A check of ${sec === 1 ? 'one second' : sec + ' seconds'} costs the whole hospital ${time(orders * sec)} a day. ${
        orders * sec > 14400
          ? 'It’s worth it for the drugs that can kill, and probably not for vitamins.'
          : 'For that price, you can ask about every order.'
      }`
    },
    plan: wire(
      'Patient list:0:0|One record:1:0|Order:2:0|Does it fit?:3:0|Pharmacy:3:1|Log:2:1',
      '0>1 Face, age, room|1>2 One at a time|2>3 Compare|3>4 Yes, or with a reason|4>5 Each change',
      [0, 3],
    ),
    steps: [
      [
        'Names that look different',
        'Are there two Marias on the ward? Then the list marks both of them, and shows a photo, the age and the room next to the name.',
        1,
        0,
      ],
      [
        'One record at a time',
        'A second record puts the first one to sleep. The face stays at the top of the page while you write, because that’s where the eyes pass by.',
        3,
        2,
      ],
      [
        'A question only if something’s odd',
        'Insulin for somebody without diabetes? Then the screen asks, and it says why. All the other orders go through without any question.',
        4,
        3,
      ],
      [
        'A second pair of eyes',
        'The pharmacy sees the order, the face and the reason. The log keeps each change, and so we’ll know whether it’s getting better.',
        6,
        5,
      ],
    ],
    looks: [
      mock(
        'page Ward 3',
        'tip Two patients have the same name\nrow *:user: Maria Lopez, 34 | Room 12\nrow *:user: Maria Lopez, 71 | Room 15\nrow :user: Ken Adams, 58 | Room 16',
      ),
      mock(
        'page Maria Lopez',
        'row *:user: Maria Lopez, 71 | Room 15\nrule\nh New order\nfield Drug | Insulin, 6 units\nmain Order for Maria in room 15',
      ),
      mock(
        'page Maria Lopez',
        'row *:user: Maria Lopez, 71 | Room 15\nalert No diabetes in this record\np Did you mean Maria Lopez, 34, in room 12?\nbutton Go to room 12\nbutton Order anyway, and say why',
      ),
      mock(
        'page Pharmacy',
        'row *:user: Maria Lopez, 34 | Room 12\nrow Insulin, 6 units | Diabetes\nquiet Moved from room 15 after 40 seconds\nmain Prepare it',
      ),
    ],
    twists: [
      {
        name: 'Type it every time',
        ask: 'The director wants everybody to type the patient’s initials and age before each order.',
        weak: 'That’s the safest way. Let’s do it everywhere.',
        strong:
          'It does work. In a large study, such a step cut these mix-ups by about 40%, much more than a simple “Are you sure?”. But it costs eight hours a day here. I’d begin with dangerous drugs, count, and then decide about the rest.',
        at: [2, 3],
        look: mock(
          'page Maria Lopez',
          'row *:user: Maria Lopez, 71 | Room 15\ntip This drug needs a check\nfield Initials and age | ML 71\nmain Order',
        ),
      },
      {
        name: 'Four in the morning',
        ask: 'Most of it happens between three and five in the morning.',
        weak: 'We remind people to be more careful at night.',
        strong:
          'Nobody becomes awake because of a poster. At night, orders that can wait should wait, dangerous ones get a second person, and shifts need an end. That last part isn’t a screen. Then I go and talk to the director.',
        at: [3, 4],
        look: mock(
          'page 4:12 am',
          'row *:moon: Can wait until 7 | 11 orders\nrow *:user: Needs a second person | 2 orders\nmain Ask Dr. Chen to look\nquiet You’ve been here for 13 hours',
        ),
      },
      {
        name: 'Twins',
        ask: 'Newborn twins came in tonight. Both are called “Baby Lee”.',
        weak: 'The nurses know who’s who.',
        strong:
          'The nurses change at six. From the first minute, each child gets a name of its own, with the parent’s first name in it. Twins need even more, because “A” and “B” look alike: a band with another color, and a scan before each drug.',
        at: [0],
        look: mock(
          'page Newborns',
          'row *:circle: Kim’s girl A, 4:12 | Blue band\nrow *:square: Kim’s girl B, 4:19 | Yellow band\ntip Scan the band before each drug',
        ),
      },
    ],
    more: [
      [
        'Why not find out who did it?',
        'Because then nobody tells you anymore, and you lose the only warning you have. If three people a day fall into the same hole, I’d look at the hole.',
      ],
      [
        'How would you prove that it works?',
        'I’d count orders that are canceled within ten minutes and written again for someone else. Half of the wards get the new version for two months, and a coin decides which half.',
      ],
      [
        'What would you do tomorrow?',
        'Put the age and the room next to every name. It’s one line in the list, and it doesn’t cost anybody a second.',
      ],
    ],
    sheet: cheat(
      'The right patient on one card',
      'List: Face, age and room next to the name|Record: Only one is awake|Question: Rare, and with a reason|Second person: Where a mix-up can kill|Proof: Orders canceled and written again',
    ),
    model: sim(
      'layers',
      {},
      'Get below 13 accidents per 10,000, and this time with only 5 points.',
      'all<13 cost<=5',
    ),
  },
  {
    title: 'Hands that may not touch',
    brief:
      'During an operation, surgeons look at X-rays on a screen. Their gloves are sterile, so they can’t touch it. They call out to a nurse with a mouse: “Next. No, back. Bigger.” Find something better.',
    aim: 'Do you compare several ways to give a command, or do you fall in love with the first one?',
    asks: [
      [
        'How often do they need a picture?',
        'About 20 times in one operation.',
        'Often enough to be worth it. But too rarely for a secret language of gestures that people would have to remember.',
      ],
      [
        'What are their hands doing?',
        'Both are usually holding something. One can let go for a moment.',
        'So nothing that needs two arms. And no movement that also happens during the work may ever be a command.',
      ],
      [
        'How loud is it in there?',
        'Machines beep, five people talk, and everybody wears a mask.',
        'Speech can work with a few short words that sound different. The screen has to show what it has understood.',
      ],
      [
        'What if it does the wrong thing?',
        'The wrong picture is annoying. The wrong patient would be a disaster.',
        'Leafing through pictures may go wrong now and then. Changing the patient isn’t possible from here at all.',
      ],
    ],
    dials: [
      { name: 'Pictures in one operation', min: 5, max: 50, step: 1, start: 20 },
      { name: 'Seconds until it’s right', min: 3, max: 60, step: 1, start: 25 },
      { name: 'Misunderstood', min: 0, max: 50, step: 5, start: 20, unit: '%' },
    ],
    math: ([times, sec, wrong]) => {
      const tries = times / (1 - wrong / 100)
      return [
        ['Said again', n0(tries - times) + ' times'],
        ['Time for pictures', time(tries * sec)],
        ['In 1,000 operations', n0((tries * sec * 1000) / 3600) + ' hours'],
      ]
    },
    say: ([times, sec, wrong]) => {
      const tries = times / (1 - wrong / 100)
      return `Somebody lies open on a table for ${time(tries * sec)} while others look for pictures. ${
        wrong > 10
          ? 'Being understood the first time would help more than a faster computer.'
          : 'Nearly everything’s understood now, so what’s left is the time for one command.'
      } And each interruption also costs the thread, which isn’t in this number.`
    },
    plan: wire(
      'Foot pedal:0:0|Awake:1:0|Words:2:0|Picture:3:0|Hand:1:1|One step back:3:1',
      '0>1 Hold it down|1>2 “Next”|2>3 Shown first|1>4 For moving|4>3 Moves it|3<>5 “Back”',
      [1, 2],
    ),
    steps: [
      [
        'A pedal to wake it',
        'Nothing listens until a foot holds the pedal down. So no word and no movement in the room becomes a command by accident.',
        2,
        1,
      ],
      [
        'Eight words',
        '“Next”, “back”, “bigger”, “side view” and four more. The screen shows the word that it has heard, and then does it. All eight are listed in a corner, so nobody has to remember them.',
        4,
        3,
      ],
      [
        'A hand for the rest',
        'Words are bad at “a little to the left”. While the pedal is down, an open hand moves the picture like a sheet of paper.',
        5,
        5,
      ],
      [
        'Always one step back',
        '“Back” undoes the last thing, whatever it was. If a mistake costs one word, people dare to use it.',
        6,
        6,
      ],
    ],
    looks: [
      mock('card.dark', 'pic.tall X-ray 3 of 12\nrow :circle: Asleep | Hold the pedal'),
      mock(
        'card.dark',
        'pic.tall X-ray 4 of 12\nrow *:mic: “Next” | Heard\nquiet next, back, bigger, smaller, side view',
      ),
      mock(
        'card.dark',
        'pic.tall The picture follows the hand\nrow *Moving | Let go of the pedal to stop',
      ),
      mock('card.dark', 'pic.tall X-ray 3 of 12\nrow *:undo: “Back” | Bigger is undone'),
    ],
    twists: [
      {
        name: 'Four pedals',
        ask: 'There are already three pedals under the table, and people step on the wrong one.',
        weak: 'We make ours red.',
        strong:
          'Nobody looks under the table. Ours needs another shape and another place, so that a foot can feel it. Or we let something else wake it: a look at the screen for a second, and then a word.',
        at: [0, 1],
        look: mock('card.dark', 'pic.tall X-ray 3 of 12\nrow *:eye: You’re looking at me | Say a word'),
      },
      {
        name: 'Another accent',
        ask: 'It understands the boss perfectly, and the new colleague only half of the time.',
        weak: 'They can train it with their voice for ten minutes.',
        strong:
          'A tool that serves some people worse isn’t finished. Fewer words that sound less alike help everybody, and I’d record them with everyone who works there. And the hand can do each of these things, too, so nobody depends on being understood.',
        at: [2, 4],
        look: mock(
          'card.dark',
          'pic.tall X-ray 3 of 12\nrow *:mic: Was that “next”? | Nod, or say it again\nquiet Or swipe with your hand',
        ),
      },
      {
        name: 'Let the AI pick',
        ask: 'Couldn’t an AI simply show the right picture at the right time?',
        weak: 'Sure, that saves even more time.',
        strong:
          'It may offer one, small and in the corner, and a single word fetches it. But it never changes the large picture by itself. If that happens while somebody’s cutting, it’s dangerous, even if the picture’s right.',
        at: [3],
        look: mock(
          'card.dark',
          'pic.tall X-ray 3 of 12\nrow :pic: Next could be: side view | Say “yes”',
        ),
      },
    ],
    more: [
      [
        'How would you test it without a patient?',
        'In a training room, with real gloves, real noise and a melon. At first, I wouldn’t build anything. Somebody sits behind the wall, listens and presses the keys. After a day, I’d know which words people really use.',
      ],
      [
        'What do you compare it with?',
        'With a nurse who knows the operation and has the picture ready before anybody asks. If we aren’t better than that, we shouldn’t build it.',
      ],
      [
        'Is there something simpler?',
        'A sterile cover over a touchscreen, if it’s within reach. It’s cheap, and everybody knows how it works. I’d try that first.',
      ],
    ],
    sheet: cheat(
      'No touching, on one card',
      'Wake: A pedal, so nothing happens by accident|Words: Few, short, different, and visible|Hand: For everything between two words|Mistakes: “Back” undoes anything|Proof: Seconds until the right picture is there',
    ),
    model: sim(
      'dwell',
      {},
      'Without hands, open a picture in at most 1.1 seconds, and never a single one by accident.',
      'hands=0 wrong=0 each<=1.1',
    ),
  },
  {
    title: 'Twenty minutes more sleep',
    brief:
      'Our app reads quiet stories to people in the evening. The ad says “Sleep 20 minutes longer”. We launch in two months. Find out whether it’s true.',
    aim: 'Do you plan a study that could also say no?',
    asks: [
      [
        'Where does the number come from?',
        'From 400 users who filled in a survey after a month.',
        'Those are the ones who stayed. Whoever kept lying awake has deleted the app, and nobody asked them.',
      ],
      [
        'How did you measure the sleep?',
        'They told us how long they’d slept.',
        'People are bad at judging that, and they like to be nice. A wristband isn’t perfect either, but it’s wrong in the same way for both groups.',
      ],
      [
        'Longer than what?',
        'Than before they had the app.',
        'People get such an app when their sleep is at its worst. After that, it mostly gets better anyway. You need others who get something else in the same weeks.',
      ],
      [
        'And if it doesn’t work?',
        'Hm. Then we’d have a problem with the ad.',
        'Settle that now. Write down which result leads to which sentence, and have it signed before the first night.',
      ],
    ],
    dials: [
      { name: 'Minutes gained in truth', min: 5, max: 40, step: 5, start: 20 },
      { name: 'How much people differ, in minutes', min: 20, max: 90, step: 5, start: 60 },
      { name: 'Give up on the way', min: 0, max: 50, step: 5, start: 20, unit: '%' },
    ],
    math: ([gain, differ, gone]) => {
      const n = Math.ceil(16 * (differ / gain) ** 2)
      return [
        ['People in each group', n0(n)],
        ['To invite, for both groups', n0((2 * n) / (1 - gone / 100))],
        ['In each group for half the effect', n0(n * 4)],
      ]
    },
    say: ([gain, differ, gone]) => {
      const n = Math.ceil(16 * (differ / gain) ** 2)
      return `To notice ${gain} minutes in 80 of 100 such studies, you need about ${n0(n)} people in each group, and ${n0((2 * n) / (1 - gone / 100))} invitations. ${
        n > 1000
          ? 'For two months, that’s too many. A difference this small may not be worth an ad, either.'
          : 'If the truth is only half as good, it takes four times as many. So settle first which difference matters.'
      }`
    },
    plan: wire(
      'Invite:0:0|A coin:1:0|Stories:2:0|Quiet radio:2:1|Compare:3:0|Report:3:1',
      '0>1 They say yes|1>2 One half|1>3 One half|2>4 Week four|3>4 Week four|4>5 What we agreed on',
      [1, 4],
    ),
    steps: [
      [
        'Ask people properly',
        'In plain words: what we record, who sees it, and how to stop. Whoever says no loses nothing.',
        1,
        0,
      ],
      [
        'A coin decides',
        'One half gets our stories. The other half gets a quiet radio play in an app that looks just as nice. Nobody’s told which of the two we believe in.',
        4,
        3,
      ],
      [
        'One number, chosen before',
        'We compare the minutes of sleep in week four, from the wristband. Everyone who began counts, and so do those who stopped, because they’re part of the truth.',
        5,
        5,
      ],
      [
        'Say it honestly',
        'The result comes with its range. If zero is inside, we change the ad and not the calculation.',
        6,
        6,
      ],
    ],
    looks: [
      mock(
        'phone A study',
        'h May we count your sleep?\np For four weeks, with a wristband. Only our team sees it.\ncheck Delete it all when the study ends\nmain Yes, I’ll take part\nbutton No, thanks',
      ),
      mock(
        'phone Tonight',
        'pic Lie down and listen\nh A quiet hour\nbar 0 | 24 minutes\nmain :play: Play\nquiet Some people hear stories, others the radio',
      ),
      mock(
        'page Week four',
        'row Stories | 6 h 52 min\nrow Quiet radio | 6 h 36 min\nrule\nrow *Difference | 16 min\nquiet Somewhere between 2 and 30',
      ),
      mock(
        'card',
        'quiet Before\np “Sleep 20 minutes longer”\nrule\nh “People slept about a quarter of an hour longer”\nquiet Four weeks, 288 people, compared with a quiet radio play',
      ),
    ],
    twists: [
      {
        name: 'Stop while it’s good',
        ask: 'After one week, we’re 30 minutes ahead! Let’s stop and print it.',
        weak: 'Great, then the result is clear.',
        strong:
          'Early numbers jump the most. If you look every day and stop as soon as it’s nice, luck wins sooner or later. We wrote down four weeks, so we wait four weeks. There’s one good reason to stop early: if it harms somebody.',
        at: [4],
        look: mock(
          'page Difference so far',
          'row Week 1 | 30 min\nrow Week 2 | 21 min\nrow Week 3 | 12 min\nrow *Week 4 | 16 min',
        ),
      },
      {
        name: 'It works for some',
        ask: 'On average, it doesn’t help. But it does for people over 50 who live alone!',
        weak: 'Then we’ll advertise to them.',
        strong:
          'If you look at twenty small groups, one of them shines by pure luck. That’s a good idea for the next study, and it isn’t a result of this one. With fresh people over 50, we’d know in six weeks.',
        at: [4, 5],
        look: mock(
          'page 20 groups',
          'cells no | no | no | no | no\ncells no | no | no | no | no\ncells no | *yes | no | no | no\ncells no | no | no | no | no\nquiet One of 20, as luck would have it',
        ),
      },
      {
        name: 'An offer for the data',
        ask: 'A health insurer would pay for the sleep data. Without names, of course.',
        weak: 'Without names, that’s fine.',
        strong:
          'Bedtime, age and neighborhood are often enough to find a person. And we promised that only our team would see it. So the answer’s no, and we delete the data on the day we named. A broken promise ends the next study before it begins.',
        at: [0],
        look: mock(
          'page Where the data goes',
          'row Our team, four people | *Yes\nrow The ad | Only averages\nrow The insurer | No\nrow Deleted on | *May 31',
        ),
      },
    ],
    more: [
      [
        'What if you only had two weeks?',
        'Then everybody gets both, one week each, and a coin decides about the order. Each person is their own comparison, so I need far fewer. The price is that the first week may still have an effect in the second.',
      ],
      [
        'Isn’t it unfair to the radio group?',
        'We don’t know yet that the stories are better. That’s why we’re asking. Afterward, everybody gets both for free.',
      ],
      [
        'And if it’s only four minutes?',
        'Then it may be real, and still not worth an ad. I’d write “Fall asleep to a good story”. It’s true, and nobody lies awake and feels cheated.',
      ],
    ],
    sheet: cheat(
      'A claim on one card',
      'Compare: With people who get something else|Assign: By coin, not by choice|Measure: One number, written down before|Count: Everybody who began|Report: The size, and how sure we are',
    ),
    model: sim(
      'dance',
      {},
      'Find a group size that notices the difference in 95 of 100 studies, and run 20 of them.',
      'power>=0.95 runs>=20',
    ),
  },
]
export const cases: Case[] = nice(all)
