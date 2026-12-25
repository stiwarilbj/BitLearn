import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  versus,
  cheat,
  chips,
  stack,
  balance,
  venn,
  runs,
  strip,
  waffle,
  columns,
  compare,
  lengths,
  tiles,
  story,
  react,
  hills,
  mock,
  table,
  talk,
  lanes,
  lines,
  links,
} from '../../read/model.ts'

export default {
  1217: lesson(
    [
      page(
        'Looking is not seeing',
        `You're searching for your keys, and they're on the table in front of you. Your eyes passed over them twice. The light reached your eye, the picture was sharp, and still nothing arrived.

That's because seeing takes a second step. [[Attention]] picks a small part of what the eye delivers, and only that part gets through to you. The rest isn't stored somewhere for later. For you, it never happened.`,
        stack(
          'Everything in front of you|What the sharp spot lands on|What attention picks|What you could tell a friend',
          2,
        ),
      ),
      page(
        'Twenty of twenty-four experts',
        `In 2013, researchers asked 24 radiologists to look for lung nodules in medical scans. In the last set, they'd hidden a small picture of a gorilla, 48 times the size of a nodule. Go through what happened.`,
        walk(
          'The task=“Find the small white spots.” These people do that for a living, and they’re very good at it.|The gorilla=It’s the size of a matchbox and shows up in five images in a row, clearly visible.|The eyes=An eye tracker followed them. Most of those who missed it had looked straight at the spot.|The result=20 of the 24 didn’t see it. They weren’t careless. Their attention was busy with small white spots.',
          (i) => waffle(i < 3 ? 'Radiologists:24' : 'Missed it:20|Saw it:4'),
        ),
      ),
    ],
    [
      page(
        'Why warnings go unseen',
        `The effect is called [[inattentional blindness]], and it's part of every working day. A user who's looking for the “Save” button doesn't see the yellow box that explains why saving is off. A visitor who's looking for opening hours doesn't see the banner about the holiday.

Web users have even learned to skip everything that looks like an ad. If your most important message sits in a colorful box on the right, many people will treat it as one.`,
        compare(
          'Out of the way=A bright box at the edge. Few people who want to pay will notice it.',
          'In the way=The same words, right above the button they’re looking for.',
          mock('page Pay', 'pair Total $84 | :info: No cards today!\nmain Pay by card'),
          mock(
            'page Pay',
            'row Total | $84\nalert No cards today. Pay by phone or cash\nmain Pay by phone',
          ),
        ),
      ),
      page(
        'What makes the difference',
        `Whether something unexpected gets noticed depends less on how big it is than on the job at hand. Try four situations.`,
        choose(
          'counting passes|waiting for a friend|scanning for red things|just looking around',
          [
            'Somebody who is {} has no attention left over. About half of them miss a person in a gorilla suit.',
            'Somebody who is {} checks every face, and only faces. A changed platform number slips by.',
            'Somebody who is {} notices a red bag at once and misses a blue one that’s twice as big.',
            'Somebody who is {} has plenty to spare, and notices nearly everything odd.',
          ],
          (i) =>
            balance(
              ['The task', 'The task', 'The task', 'Hardly any task'][i],
              'Room for surprises',
              [-10, -6, -5, 9][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Stand where they look',
        `There's no way to make people pay more attention. It would be like asking them to be taller. What you can do is find out where attention already is, and put your message there.

Ask yourself what the person is doing in this very second. The message belongs next to that thing: at the field they're filling in, on the button they're about to press, or in the sentence they came to read.`,
        tiles(
          ':swap: In the path=Place it on the way to the thing they want.|:equal: In their terms=Use the word they’re looking for, such as “Pay”.|:calendar: In the moment=Show it when it matters, and not a minute before.',
        ),
      ),
    ],
  ),
  1218: lesson(
    [
      page(
        'The blink that hides a truck',
        `Movement grabs us, so a change right before our eyes should be impossible to miss. It is, as long as we can see the *moment* of the change. Cover that moment with a flicker, a blink or a jump of the eye, and enormous changes go by unnoticed.

Researchers call this [[change blindness]]. We don't carry a full copy of the scene in our heads. We keep a rough sketch and trust that the world will hold still.`,
        strip('street|–|street, no tree|–|street|–|street, no tree', [2, 6]),
      ),
      page(
        'Ask the way, get another person',
        `In a well-known experiment from the 1990s, a stranger with a map asked people on a campus for directions. Two workers carried a door between them, and behind the door, the stranger was swapped for someone else. Did anyone notice?`,
        flip(
          'What we’d expect=Everybody notices. The new person has another face, other clothes and another voice.',
          'What happened=Around half went on explaining the way. They had stored “a person with a map”, and that was still true.',
          waffle('Would notice:10'),
          waffle('Noticed:5|Went on talking:5'),
        ),
      ),
    ],
    [
      page(
        'Screens are full of flicker',
        `A page that reloads is a perfect flicker. For a moment everything is white, and then everything is back, with one number changed. The shopping cart now says $92 instead of $84, and the person pays without knowing why it's more.

The same happens when a list is sorted again, when a window comes back after a message, or when someone looks down at the keyboard while typing. The change is real, and nobody saw it happen.`,
        story(
          'Before=The cart says $84.|Reload=A white page for half a second.|After=It says $92. The person looks at the button.',
          (i) =>
            mock(
              'card',
              [
                'row Shoes | $80\nrow Shipping | $4\nmain Pay $84',
                'spin Loading',
                'row Shoes | $80\nrow Shipping | $12\nmain Pay $92',
              ][i],
            ),
        ),
      ),
      page(
        'Where a change can hide',
        `Go through the usual hiding places. For each one, there's a simple way to bring the change back into view.`,
        parts(
          'row',
          'Behind a reload=Update only the part that changed, and leave the rest of the page standing.|Far from the eye=Show the change where the person just clicked, or let it move from there.|Among many=Mark it for a few seconds, the way a chat marks unread messages.|While away=When people return, tell them what’s new since last time.',
        ),
      ),
    ],
    [
      page(
        'Say what changed',
        `Since people can't compare the present with a past they never stored, the machine has to do it for them. Software is good at this. A document can mark new sentences. A dashboard can say “up 12 since yesterday”. A price can say what it was before.

A useful rule: whenever the system knows that something is different, and the difference matters, it says so in words and at the place where it happened.`,
        mock(
          'page Your cart',
          'row Shoes | $80\nrow *Shipping | $12\ntip Shipping went up from $4 because you chose Alaska\nmain Pay $92\nlink Change the address',
        ),
      ),
    ],
  ),
  1219: lesson(
    [
      page(
        'Some pairs get along',
        `Walking and talking work fine together. Reading and talking don't. The difference isn't how hard the tasks are. It's *what they need*. A person has one pair of eyes, one pair of hands, one voice and one inner voice for words, and each of them can only be busy with one demanding thing.

Christopher Wickens turned this into a simple idea: people have several small tanks, not one big one. Trouble starts when two tasks drink from the same tank.`,
        venn('Cooking', 'Mind', 'Podcast', 'lr'),
      ),
      page(
        'Which tank runs dry?',
        `Someone is driving through normal traffic and wants to know what a new message says. The message is the same each time. Only the way it arrives is different.`,
        choose(
          'reads it on the phone|hears it read aloud|discusses it on a call|reads it at a red light',
          [
            'The driver {}, and the eyes are needed twice. At 50 kilometers an hour, two seconds of reading are 28 meters without looking.',
            'The driver {}, and the ears were free anyway. This works, unless the traffic gets hard.',
            'The driver {}. Eyes and hands stay free, but the mind doesn’t. A talk takes much more thinking than listening.',
            'The driver {}. The tank is free for a moment. It only goes wrong if the light turns green in the middle of a sentence.',
          ],
          (i) =>
            table(
              'Eyes, Ears, Mind, Hands/' +
                [
                  'empty!, full, low, low',
                  'fine, low, fine, fine',
                  'fine, low, empty!, fine',
                  'fine, full, fine, fine',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Hands-free isn’t free',
        `In 2001, David Strayer and William Johnston let people drive in a simulator. During a phone call, drivers missed twice as many traffic signals, and reacted more slowly to those they saw. The surprise was the hands-free phone: it was no better at all. Listening to the radio, on the other hand, did no harm.

So the hands had never been the problem. A conversation needs planning and answers, and it uses up the thinking that driving needs when a child runs into the street.`,
        tiles(
          ':ask: With the radio on=No difference from driving alone.|:swap: On a hands-free call=Twice as many missed signals.|:key: Phone in the hand=Twice as many, too. The hand made no difference.',
        ),
      ),
      page(
        'Meters you don’t see',
        `A look at the screen feels like nothing. For the car, it's a distance. Two seconds is a normal time to read a short line.`,
        dial(
          'Speed',
          '30|*50|80|120',
          (v) => {
            const m = Math.round((v / 3.6) * 2)
            return `At {} kilometers an hour, two seconds without looking are **${m} meters**. That’s ${m < 20 ? 'about one long truck' : m < 30 ? 'the length of a public pool, and a bit more' : m < 50 ? 'almost four city buses in a row' : 'most of a soccer field'}.`
          },
          (v) =>
            columns(
              '30:17|50:28|80:44|120:67',
              'm',
              `At ${v} km/h: ${Math.round((v / 3.6) * 2)} meters`,
            ),
        ),
      ),
    ],
    [
      page(
        'Design for the free channel',
        `Before you add something to a busy moment, ask which channels are taken. A cook has wet hands and free ears. A surgeon has busy eyes and hands and can still talk. A teacher talks and listens, and a small light at the wrist would get through.

If no channel is free, wait. The best moment for a question is often thirty seconds later.`,
        table(
          'Somebody who is…, Busy, Free, So use/cooking, eyes and hands, ears and voice, speech/teaching, voice and ears, skin, a soft buzz/cycling, eyes and hands, ears, a short sound/on a call, ears and voice, eyes, the screen',
        ),
      ),
    ],
  ),
  1220: lesson(
    [
      page(
        'There is no doing both',
        `Nobody writes a report and answers messages at the same time. What happens is switching, back and forth, and every switch has a price. You have to drop the old goal, bring up the new one, and find the place where you stopped.

A single switch in the lab costs a few tenths of a second. In real work, it's far more, because the place where you stopped was a thought.`,
        runs('Feels like:R R R R R R R R|What happens:R x M x R x M R', [1, 3, 5]),
      ),
      page(
        'Twenty-three minutes',
        `Gloria Mark and her team followed 36 office workers for three days with a stopwatch. When work was interrupted, it took 23 minutes and 15 seconds on average until people were back at it. Follow one interruption.`,
        walk(
          'A question=“Do you have a minute?” It really takes one minute.|A detour=The answer needs a file. Next to the file, there’s a mail from yesterday.|A second one=On average, people did two other things before they came back.|The return=“Where was I?” The cursor is still blinking in the middle of a sentence.|The restart=They read the last page again, and slowly the thought comes back.',
          (i) =>
            runs(
              'Report:' +
                'R R - - - - - - R R'
                  .split(' ')
                  .map((c, k) => (k < 2 + i * 2 || i === 4 ? c : '-'))
                  .join(' ') +
                '|Other:' +
                '- - Q F F M M x - -'
                  .split(' ')
                  .map((c, k) => (k < 2 + i * 2 || i === 4 ? c : '-'))
                  .join(' '),
            ),
        ),
      ),
    ],
    [
      page(
        'When it isn’t just annoying',
        `Johanna Westbrook watched 98 nurses give out 4,271 medications. Every interruption went along with about 12.7% more clinical errors. With four interruptions, the risk of a major error was twice as high as without any.

Some hospitals now have quiet zones around the medicine cabinet, and pilots don't chat below 10,000 feet. Both rules protect a stretch of work from other people's questions.`,
        columns('None:2.3|Four:4.7', '%', 'Risk of a major error, by the number of interruptions'),
      ),
      page(
        'Good and bad moments',
        `If you must interrupt, the moment matters more than the message. Between two tasks, the price is small. In the middle of one, it's at its highest.`,
        parts(
          'row',
          'While planning=Cheap. Nothing has been loaded into the mind yet.|In the middle=The worst moment. Five things are being kept in mind at once, and all of them fall down.|Right before the end=Dangerous. People believe they’ve finished, and the last step gets lost.|After sending=The best moment of all. The mind is empty and ready for something new.',
        ),
      ),
    ],
    [
      page(
        'Leave a trail back',
        `You can't stop the phone from ringing. But you can make the way back shorter. Good software keeps the place: the cursor stays where it was, the half-written text is saved, and a line says what comes next.

Two seconds of preparation help just as much. People who note “next: check the totals” before they turn around find their way back much faster. A screen can offer that note by itself.`,
        cheat(
          'Interruptions, made cheaper',
          'Wait: Hold it until the current step is done|Bundle: One disturbance with five things in it|Save: Keep every half-finished state|Point: Mark where the person stopped|Remind: Say what the next step was',
        ),
      ),
    ],
  ),
  1221: lesson(
    [
      page(
        'What happens in 240 milliseconds',
        `A light goes on, and you press a button. It feels like one act, but it runs through three stations. The eye and the visual brain need about 100 milliseconds, one simple decision about 70, and the hand another 70.

Stuart Card, Thomas Moran and Allen Newell drew this picture in 1983. They described a person like a computer, with three processors and their cycle times. It's rough, and it's good enough to predict a lot.`,
        react('See:100:eye|Decide:70:mind|Move:70:hand'),
      ),
      page(
        'One more thought, please',
        `Now make the task a bit harder. Each extra step in the mind adds another cycle of about 70 milliseconds.`,
        choose(
          'a light goes on|the same letter appears|the same letter, in lowercase|both are vowels',
          [
            'Press if {}. One decision is enough, so 240 milliseconds.',
            'Press if {} again. You also have to compare it with the one in your memory: 310 milliseconds.',
            'Press if {}. “A” and “a” look different, so you first have to fetch the name: 380 milliseconds.',
            'Press if {}. Fetch the name, look up the kind, compare: 450 milliseconds.',
          ],
          (i) =>
            react(
              [
                'See:100:eye|Decide:70:mind|Move:70:hand',
                'See:100:eye|Compare:70:mind|Decide:70:mind|Move:70:hand',
                'See:100:eye|Name:70:mind|Compare, decide:140:mind|Move:70:hand',
                'See:100:eye|Name, kind:140:mind|Compare, decide:140:mind|Move:70:hand',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'More options, more time',
        `With one lamp, you only need to know *that* something happened. With four, you also need to know *which one*. William Hick and Ray Hyman found in the 1950s that the time grows with the number of options, though slowly. Each doubling adds about the same amount.

You can halve the options in your mind again and again, which is why eight choices don't take twice as long as four. All of this holds for things you know by heart. An unfamiliar list has to be read.`,
        lines('Time:2.8 4.4 6.1 7.8', 'lamps: 1, 2, 4, 8', 'milliseconds'),
      ),
      page(
        'Why the brake light is where it is',
        `The third brake light at the height of the rear window came to American cars in 1986. It doesn't tell drivers anything new. It wins time at the first station, because that's where they're already looking.`,
        race(
          'Eye and mind:240|Foot to the brake:300|Surprised driver:1500',
          'ms',
          'The first two numbers belong to a person who’s ready and waiting. Somebody who expects nothing needs about a second and a half, and that’s the number roads are built for.',
        ),
      ),
    ],
    [
      page(
        'Numbers to calculate with',
        `These values are averages, and people vary a lot: with age, with practice, and with the time of day. Even so, they answer practical questions. Can someone react to a warning that shows for 200 milliseconds? No, because the eye alone takes half of that. Can a player avoid a ball that needs 500 milliseconds? Yes, if it's the only one.

Keep them at hand. They'll come back when we predict how long an entire task takes.`,
        table(
          'Station, Typical, From person to person/Eye, 100 ms, 50 to 200 ms/Mind, 70 ms, 25 to 170 ms/Hand, 70 ms, 30 to 100 ms/All three, 240 ms, 105 to 470 ms',
        ),
      ),
    ],
  ),
  1222: lesson(
    [
      page(
        'Driving home without you',
        `You wanted to stop at the pharmacy. Ten minutes later, you're in front of your own house, and the pharmacy is on the other side of town. Your hands knew the way home so well that nobody asked you.

With enough practice, an action runs by itself. It gets fast, takes no effort and leaves the mind free for other things. This is [[automaticity]], and without it you couldn't read, ride a bike or type. The price is that it also starts when you don't want it to.`,
        versus(
          'On autopilot: fast; costs no effort; runs next to other things; starts by itself',
          'On purpose: slow; tiring; one thing at a time; can follow a new plan',
        ),
      ),
      page(
        'You can’t not read',
        `Try to look at this word without reading it: elephant. It's impossible, because reading has become automatic. In 1935, John Ridley Stroop showed how strong the effect is. Go through a modern version of the experiment with three rounds.`,
        walk(
          'Plain patches=“Name the colors.” Red, blue, green. Easy, about 0.6 seconds each.|Words that agree=“Name the ink.” The word says the same as the ink, so reading even helps a little.|Words that disagree=“Name the ink.” The word BLUE is printed in red. The mouth wants to say blue, and holding it back takes time.',
          (i) =>
            columns(
              ['Patches:0.6', 'Patches:0.6|Agree:0.55', 'Patches:0.6|Agree:0.55|Disagree:0.95'][i],
              's',
              'Seconds per item, roughly',
            ),
        ),
      ),
    ],
    [
      page(
        'Habits read your screen first',
        `Your users come with habits from a thousand other screens. The blue button on the right means yes. The X closes. Red means stop or delete. When your screen agrees with them, it feels effortless. When it doesn't, you've built a small Stroop experiment, and people will press the wrong button although they've read the right word.

That's no reason to never change anything. It's a reason to change things only when the gain is worth the relearning.`,
        compare(
          'Against the habit=Red keeps the photo, and the friendly blue button deletes it.',
          'With the habit=Red deletes it, and the harmless way out looks harmless.',
          mock('card', 'h Delete this photo?\ndanger Keep\nmain Delete'),
          mock('card', 'h Delete this photo?\ndanger Delete\nbutton Keep'),
        ),
      ),
      page(
        'The click that nobody decided',
        `“Are you sure?” works on the first day. After a hundred harmless ones, clicking OK is part of the movement. Look at what the same question does to people over time.`,
        dial(
          'Times seen before',
          '0|3|*20|100',
          (n) =>
            `After {} earlier questions of the same kind, ${n === 0 ? 'people stop and read it.' : n === 3 ? 'they read the first word.' : n === 20 ? 'they recognize the shape and press OK, in about half a second.' : 'the finger is there before the window is. If it says something else today, nobody will know.'}`,
          (n) =>
            columns(
              'Needed to read it:2.5|Spent on it:' + { 0: 3.2, 3: 1.4, 20: 0.5, 100: 0.3 }[n],
              's',
              'Seconds',
            ),
        ),
      ),
    ],
    [
      page(
        'Use autopilot, and wake it up',
        `So there are two jobs. Where things are routine, help people build habits: same place, same order, same key, every time. And where something rare and serious is about to happen, break the rhythm. Let them type a word, hold a key, or press in a new place.

Spend this sparingly. If every action asks for full attention, none gets it.`,
        links(
          'Saving|Sending a mail|Deleting an account|Paying $9,000',
          'Let it flow|Break the rhythm',
          '0>0|1>0|2>1|3>1',
          'What people do|What the screen does',
        ),
      ),
    ],
  ),
  1223: lesson(
    [
      page(
        'The beep that means nothing',
        `A hospital ward beeps all night. A clip slips off a finger, a patient turns over, a battery runs low. The Joint Commission, which inspects American hospitals, estimated that 85 to 99% of these alarms need no action at all. In the same report, it counted 98 serious incidents with alarms in three and a half years. 80 of these patients died.

Nobody had been lazy. After the hundredth false alarm, a beep is just a sound. This is [[alarm fatigue]].`,
        waffle('Need no action:92|Need somebody:8'),
      ),
      page(
        'Every threshold is a trade',
        `A monitor sees a number and has to decide: trouble or not? Calm and serious cases overlap, so no line separates them cleanly. Move the line to the left and right.`,
        dial(
          'Where the alarm starts',
          '3|4|*5|6|7',
          (v) =>
            `With the line at {}, ${v <= 3 ? 'you catch every case, and the alarm rings for half of the healthy people as well.' : v === 4 ? 'hardly anything is missed, but there are many false alarms.' : v === 5 ? 'both mistakes are equally common.' : v === 6 ? 'it’s fairly quiet, and some real cases go by.' : 'the ward is silent, and half of the real cases go by without a sound.'}`,
          (v) => hills('All fine:3:1.1|Trouble:7:1.1', 'normal value|worrying value', v),
        ),
      ),
    ],
    [
      page(
        'Four things that can happen',
        `[[Signal detection theory]] was made for radar operators in the 1950s. It sorts every decision into one of four boxes, and it separates two questions that people love to mix up. How well can the signal be told apart at all? And how much of a sign does somebody need before they say yes?

A better sensor pushes the two hills apart, and both kinds of mistakes become rarer. Moving the line only trades one kind for the other.`,
        table(
          'The alarm…, There’s trouble, All is fine/rings, caught, false alarm/stays silent, missed, quiet',
        ),
      ),
      page(
        'Watching for hours',
        `During the Second World War, radar operators missed more and more submarines the longer they sat there. Norman Mackworth put people in front of a clock hand that made a double jump now and then. Even keen volunteers got worse, and quickly.`,
        flip(
          'The first half hour=Fresh eyes. Most of the double jumps are noticed, roughly 85 of 100.',
          'After that=Another ten or so are missed, and it doesn’t get better. A short break or a change of task helps.',
          waffle('Noticed:85|Missed:15'),
          waffle('Noticed:74|Missed:26'),
        ),
      ),
    ],
    [
      page(
        'Fewer, clearer, believable',
        `The cure isn't a louder beep. It's fewer false ones. Waiting a few seconds before ringing gets rid of the loose clips, since they fix themselves. Limits that fit the patient get rid of many others. And whatever doesn't need anybody *now* belongs on a list.

An alarm is a promise: someone has to do something. Each time it breaks the promise, it's worth a little less.`,
        cheat(
          'Before you add an alarm',
          'Who? One person who can do something|What? One thing to do, said in a few words|When? Now. If not, it belongs on a list|How often? More than once a shift wears off|How sure? Wait a moment, and look again',
        ),
      ),
    ],
  ),
  1224: lesson(
    [
      page(
        'Your phone’s first question',
        `A phone that buzzes 37 times a day isn't evil. Every single sender had a reason. But all of them together leave no stretch of time in which a person can think, and nobody is responsible for the sum.

So a good phone asks one question before it makes a sound: *does this have to be now?* Everything from this unit goes into the answer.`,
        talk(
          'app: 20% off, only today!|phone: She’s writing. I’ll keep it for the evening.|app: The team shared four photos.|phone: At the next break.|app: Her son’s school is calling.|phone: That’s for now.',
        ),
      ),
      page(
        'Three ways to deliver',
        `Not every message needs the same door. Sort them by how long they can wait and what it costs if they come too late.`,
        parts(
          'stack',
          'Right now=Only what gets worse by the minute, from a person or a machine that rarely calls. Sound and buzz.|At the next break=Things people want to know today. Bundled, and without a sound.|Whenever you look=Offers, news and statistics. They wait in a list until somebody opens it.',
        ),
      ),
    ],
    [
      page(
        'Finding the break',
        `How can a phone know that it's a good moment? It can't read minds, but it can read signs. You've just sent a mail. You stood up. You closed a document, or a call ended. All of these are gaps between two tasks, and in a gap, an interruption costs very little.

Guessing wrong is fine, as long as the cheap mistake is the likely one. A photo that comes ten minutes late hurts nobody.`,
        lanes(
          'App|Phone|Person',
          '0>1 Four new photos|1 Wait, she’s typing|2 Sends a mail|1>2 A quiet hint: 3 things',
        ),
      ),
      page(
        'What it does to a day',
        `Here's the same day under two sets of rules. The messages are identical, down to the minute. Only the door they come through is different.`,
        flip(
          'Everything rings=37 interruptions. The longest quiet stretch is less than an hour.',
          'Only what can’t wait=2 interruptions, and everything else at three breaks. Two and a half hours stay in one piece.',
          runs('Work:w x w x x w x w x x w x'),
          runs('Work:w w w b w w w b w w x w', [3, 7]),
        ),
      ),
    ],
    [
      page(
        'A policy on one card',
        `If you design an app that sends messages, write down your rules before the first one goes out. It's much harder to become quiet later, when some team's numbers depend on the noise.

And give people the last word, in plain language. “Tell me now, at a break, or not at all” is a choice that anybody can make. Forty switches in a settings menu are not.`,
        cheat(
          'Rules for polite software',
          'Now: Only if waiting makes it worse|Bundle: Everything else, at a break|Place: Next to what they’re doing|Change: Say what is new|Back: Leave a trail to where they were|Choice: Three simple options, not forty',
        ),
      ),
    ],
  ),
}
