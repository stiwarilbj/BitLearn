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
  cloud,
  loop,
  trio,
  runs,
  ruler,
  columns,
  compare,
  lengths,
  tiles,
  story,
  glimpse,
  react,
  mock,
  table,
  steps,
  formula,
} from '../../read/model.ts'

export default {
  1209: lesson(
    [
      page(
        'You, the machine, and a loop',
        `You want your slides on the wall. You press something, the projector does something, and you look up to see whether it helped. If not, you try again. Nearly everything people do with computers is this small loop, over and over.

[[Human–computer interaction]] studies the loop, and it takes the human half as seriously as the technical one. Eyes, attention, memory and hands have limits that can be measured, just like the speed of a processor. This course measures them, and you'll be the first test person.`,
        loop(
          'Want something|Do something|The machine reacts|See what happened|Compare it with the wish',
        ),
      ),
      page(
        'Where people get lost',
        `Don Norman described two gaps in this loop. In the first one, you know what you want and can't find out how to do it. In the second, you did something and can't tell what came of it. Look at one projector on both sides.`,
        flip(
          'The gap before acting=You want slides on the wall. There are four buttons with symbols, and none of them says “show my slides”. Norman called this the [[gulf of execution]].',
          'The gap after acting=You pressed one. The projector hums, the wall stays dark. Is it broken, or warming up? This is the [[gulf of evaluation]].',
          mock('card', 'h Projector\nrow I/O | ⏏\nrow ⇄ | ▤'),
          mock('card', 'h Projector\np ●\np The wall stays dark'),
        ),
      ),
    ],
    [
      page(
        'Three things decide together',
        `A cash register that works well for a cashier with ten years of practice can be hopeless for a customer who has never seen it. Nothing about the machine changed. What changed is the person, and the job they came to do.

That's why nobody in this field asks whether something is easy to use, full stop. Easy for *whom*, for *which task*, and *where*? A timetable app is used by people who are late, in the rain, with one hand on a stroller. Leave out one of the three, and you'll design for someone who doesn't exist.`,
        trio('The person|The task|The place', 'What works'),
      ),
      page(
        'Which gap is the wide one?',
        `The two gaps ask for different repairs, so it pays to know which one you're looking at. Change the thing in the sentence.`,
        choose(
          'a light switch|a smart speaker|a password form|a washing machine',
          [
            'With {}, both gaps are tiny. You can see what to press, and the room answers in an instant.',
            'With {}, the first gap is wide. It can do a thousand things, and nothing on it tells you which.',
            'With {}, the second gap is wide. “Invalid input” tells you that something failed and keeps the reason to itself.',
            'With {}, the second gap comes late. You learn that the wool was washed too hot when it’s all over.',
          ],
          (i) =>
            versus(
              'Before acting: ' + ['narrow', 'wide', 'narrow', 'middling'][i],
              'After acting: ' + ['narrow', 'middling', 'wide', 'wide'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Questions for any machine',
        `The next time a parking meter defeats you, resist the urge to blame yourself. Stand still for a moment and go through this card. One of its lines will describe the trouble, and usually it's the same line for the ten people behind you.

It works on software too. Pick a screen you know well and imagine that it's your first day with it.`,
        cheat(
          'Once around the loop',
          'Goal: Can this thing do what I came for?|Plan: Is it clear what comes first?|Action: Can I find the control, and reach it?|Signal: Did something visibly change?|Meaning: Do I understand what it says?|Match: Can I tell that I’m done?',
        ),
      ),
    ],
  ),
  1210: lesson(
    [
      page(
        'A window the size of a thumbnail',
        `Stretch out your arm and look at your thumbnail. That's about how much of the world you see sharply. The spot in your eye that does it is called the [[fovea]], and it covers roughly two degrees. Everything around it is blurred, and more so with every step outward.

In this picture, all the letters are equally easy to read as long as you look at the cross. To make up for the blur, the outer ones had to grow a lot.`,
        glimpse('HKTNRESAZDUVLMGCOB'),
      ),
      page(
        'Your eyes jump',
        `If the sharp spot is so small, why does the whole page look sharp? Because your eye keeps moving. Follow one second of reading.`,
        walk(
          'It rests=For about a quarter of a second, the eye stands still. Only now does it take anything in. This is a [[fixation]].|It jumps=In a few hundredths of a second, it flies seven to nine letters ahead. During this [[saccade]] you see nothing, and you never notice.|It plans=The blurry edge is good enough to choose the next stop. Short words like “the” are often skipped.|It goes back=One jump in ten or so goes backward, because something didn’t make sense.|The brain sews=Three or four sharp patches a second become one calm picture. That picture is made in your head.',
          (i) =>
            chips(
              'The|train|to|Salem|leaves|from|track|six',
              [[1], [3], [4], [1], [0, 1, 2, 3, 4, 5, 6, 7]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where the eyes land',
        `Eye trackers show the same picture again and again. People don't read a screen like a page in a novel. They sample it: a headline, the start of a line, a number, a face. Whatever isn't sampled might as well not be there.

So put the word that matters at the *start* of a line. “Salem, 8:30, track 6” works for a glance. “The next train that goes to Salem will leave at 8:30” makes the eye work for it.`,
        compare(
          'Made for sentences=The answer sits at the end of every line.',
          'Made for glances=The first word of every line is enough.',
          mock(
            'card',
            'p The next train to Dover is at 8:04\np The next train to Salem is at 8:30\np The next train to Milton is at 8:37',
          ),
          mock('card', 'row *Dover | 8:04\nrow *Salem | 8:30\nrow *Milton | 8:37'),
        ),
      ),
      page(
        'How far away is that?',
        `Size on a screen means little without the distance. What counts is the angle it takes up in your eye. At 57 centimeters, one centimeter covers one degree. Step back and see what happens to letters that are 5 millimeters tall.`,
        dial(
          'Distance',
          '30|*60|120|300|600',
          (cm) =>
            `From {} centimeters away, the letters cover ${((0.5 / cm) * 57.3).toFixed(2)} degrees. ${cm <= 60 ? 'That’s comfortable to read.' : cm <= 120 ? 'Readable, with a little effort.' : 'Too small for most people. For a hallway screen, they’d have to be ' + Math.round((0.35 / 57.3) * cm * 10) + ' millimeters tall.'}`,
          (cm) =>
            ruler(
              '0.1:too small|0.35:readable|0.7:comfortable|' +
                Math.min(1, (0.5 / cm) * 57.3).toFixed(2) +
                ':this one',
              '°',
            ),
        ),
      ),
    ],
    [
      page(
        'Design for a small window',
        `Two messages can both be on the screen and still be seconds apart for the eye. The error text at the top and the field at the bottom, the total on the left and the button on the right: every pair like this costs jumps, and with each jump there's a chance to miss something.

A car dashboard shows the idea at its best. What the driver needs often sits close to the road, and everything else is a glance farther away.`,
        tiles(
          'Close to the eye=Put news where people already look: next to the field, the button, the cursor.|:letters: Front of the line=Start labels and headings with the word that tells them apart.|:up: Bigger outward=What must be noticed at the edge has to be larger, or it has to move.',
        ),
      ),
    ],
  ),
  1211: lesson(
    [
      page(
        'It jumps right at you',
        `One red dot among fifty gray ones doesn't have to be looked for. It's simply there. Before you decide where to look, your visual system has already checked the entire scene for a handful of simple features, all at the same time and in about a fifth of a second.

Color is one of them. Size, tilt, brightness and movement are others. Researchers call them [[preattentive features|preattentive feature]], because they do their work before attention gets involved.`,
        compare(
          'Color=The red one is found at once, whether there are ten others or a thousand.',
          ':letters: Shape of a letter=Finding one T among many Ls takes a search, one letter after the other.',
          cloud('1 2 0|2 6 0|3 3 0|4 8 0|5 1 0|6 5 1|7 8 0|8 3 0|9 6 0|3 5 0|5 3 0|7 1 0'),
          chips('L|L|L|L|T|L|L|L|L'),
        ),
      ),
      page(
        'One sign is free, two are not',
        `Finding *the red one* is easy. Finding *the square* is easy too. But the red square among red circles and blue squares takes real searching, because no single feature sets it apart. See how the time grows when the field gets fuller.`,
        dial(
          'Shapes in the field',
          '10|*20|40|80|160',
          (n) =>
            `Among {} shapes, the only red one is found in about 0.55 seconds. The only red square takes ${(0.5 + 0.028 * n).toFixed(1)} seconds, because the eye has to check many of them.`,
          (n) => columns(`One sign:0.55|Two signs:${(0.5 + 0.028 * n).toFixed(1)}`, 's'),
        ),
      ),
    ],
    [
      page(
        'Spend it on one thing',
        `Pop-out has a catch: it only works against a calm background. If the warning is red, the logo is red, and the sale banner is red as well, nothing pops out anymore. Each new highlight takes away some of the strength of all the others.

Think of it as a budget. A screen can afford one loud thing, or perhaps two. Spend it on what somebody must not miss, and turn everything else down.`,
        compare(
          'Everything shouts=Four loud things. The eye doesn’t know where to go first.',
          'One thing shouts=The late order is found at a glance.',
          mock(
            'card',
            'alert 12 new orders!\ntip Sale ends today!\nalert 1 order is late\nok 98% happy buyers!',
          ),
          mock('card', 'p 12 new orders\np Sale ends today\nalert 1 order is late\np 98% happy buyers'),
        ),
      ),
      page(
        'Which feature for which job?',
        `Color, size and position are all fast, but they aren't good at the same things. Some say *how much*, others only say *which kind*. Go through them one by one.`,
        parts(
          'grid',
          'Position=The most exact of all. Compare two heights on a common line, and you see small differences.|Length=Nearly as good for amounts. That’s why bars work so well.|Size of an area=Fine for a rough “more” or “less”. People misjudge areas badly.|Color=Great for kinds, up to about six of them. Poor for amounts.|Movement=The strongest of all, even at the edge of vision. It can’t be ignored, so use it for emergencies.',
        ),
      ),
    ],
    [
      page(
        'Reading a chart in one glance',
        `Good charts are built on this. The question behind the chart decides which bar gets the color, and the rest stays gray. The reader's eye finds the answer first and reads the details later, if at all.

Try it on your next report. Print it, hold it at arm's length for one second, and look away. What do you remember? If it isn't the main point, the emphasis is in the wrong place.`,
        mock(
          'page Sales by month',
          'bar.dim 42 | March, 42\nbar.dim 47 | April, 47\nbar.dim 45 | May, 45\nbar 88 | June, 88: the new store opened\nbar.dim 51 | July, 51',
        ),
      ),
    ],
  ),
  1212: lesson(
    [
      page(
        'The same shape, two readings',
        `Look at the middle of each row. In one it's a B, in the other it's the number 13, and both times the very same shape is printed. Your eye delivered some lines. Your brain looked at the neighbors and decided what the lines had to be.

This happens all the time, and mostly it helps. Speech in a noisy bar, a friend's handwriting, a road sign in the fog: you understand them because you know what's likely.`,
        compare(
          'Between letters=It’s a B.',
          'Between numbers=It’s a 13.',
          mock('card', 'h A\u2003I3\u2003C'),
          mock('card', 'h 12\u2003I3\u200314'),
        ),
      ),
      page(
        'Expecting is seeing',
        `The brain's guess comes from two directions: up from the eye, and down from everything you know. Change what somebody expects, and the same button gets read in another way.`,
        choose(
          'just paid|wants to leave|is new here|is in a hurry',
          [
            'Someone who {} sees “Continue” and reads “finish my order”.',
            'Someone who {} sees “Continue” and reads “no, stay here”.',
            'Someone who {} sees “Continue” and reads “next step of the tour”.',
            'Someone who {} doesn’t read “Continue” at all. It’s where the OK button always is, so they press.',
          ],
          () => mock('card', 'p Your changes are saved.\nmain Continue\nlink Cancel'),
        ),
      ),
    ],
    [
      page(
        'The neighborhood changes the color',
        `A gray patch looks lighter on black and darker on white, although nothing about it changed. The eye was never built to measure light. It was built to recognize a gray stone at noon and at dusk, so it judges everything against the surroundings.

For a screen, this means that a color has no fixed look. The same light gray text is fine on white and disappears on beige. A chart on a dark page needs other colors than the same chart on paper. Test a color where it will live.`,
        compare(
          'On a dark page=The label looks bright.',
          'On a light page=The same gray looks faint.',
          mock('card.dark', 'p.gray Sent at 9:41\np See you there!'),
          mock('card', 'p.gray Sent at 9:41\np See you there!'),
        ),
      ),
      page(
        'Proofreading your own work',
        `Reading what should be there instead of what *is* there has a well-known price. Look at how a wrong number gets past three careful people.`,
        walk(
          'The writer=Types “1,240” and means “1,420”. While checking, they read the number they have in mind.|The colleague=Compares it with last month: 1,238. Looks right, and that’s exactly why nobody stops.|The boss=Reads the text and skips the figures, because two people have checked them.|The customer=Has no expectation at all. They see the wrong number at once.',
          (i) => mock('card', `h Invoice\nrow ${i === 3 ? '*Total' : 'Total'} | $1,240`),
        ),
      ),
    ],
    [
      page(
        'Make the guess come true',
        `Fighting the guessing is pointless, since it's faster than any warning you could write. Work with it. Put controls where people expect them, and use the words they'd use. When something is truly different this time, it has to *look* different, because a changed word inside a familiar window won't be read.

And let someone check your work who doesn't know what it should say.`,
        cheat(
          'Working with a guessing brain',
          'Familiar: Same place and same word for the same thing|Unusual: Give it another shape, not just another sentence|Colors: Judge them on their real background|Numbers: Read them aloud, digit by digit|Checks: Ask somebody without expectations',
        ),
      ),
    ],
  ),
  1213: lesson(
    [
      page(
        'A candle in the sunshine',
        `Light one candle in a dark room, and everything changes. Light the same candle at noon in the garden, and nobody will notice. The candle gives the same light both times. What you perceive is the difference *compared with what was there before*.

Ernst Heinrich Weber measured this with weights in the 1830s. The smallest change that people notice is always about the same *share* of the starting value. He'd found one of the first laws about the mind.`,
        formula('change you notice:grows|=|share:fixed|×|what was there:grows'),
      ),
      page(
        'Two percent of what?',
        `Every sense has its own share. For weights it's about 2%, for the length of a line about 3%, for loudness about 5% and for brightness about 8%. Load the backpack and see how much more it takes.`,
        dial(
          'Weight in the backpack',
          '1|*5|10|20|40',
          (kg) =>
            `With {} kilograms on your back, you’d first notice an extra ${kg * 20} grams. ${kg === 1 ? 'That’s a chocolate bar cut in five.' : kg <= 5 ? 'That’s an apple, or so.' : kg <= 20 ? 'Somebody could slip in a full water glass, and you’d never know.' : 'That’s a big bottle of milk.'}`,
          (kg) => columns('Already there:' + kg + '|First noticed:' + kg * 0.02, 'kg'),
        ),
      ),
    ],
    [
      page(
        'Changes nobody sees',
        `Designers can use this [[just noticeable difference]] in both directions. Say you want to replace an old logo without upsetting anyone. Change it in steps that stay below the threshold, and most people won't mention it. Big brands have done this for decades.

The other direction matters more. If two buttons should look different, a slightly darker blue won't do it. Make the difference clearly bigger than the threshold, or leave it out completely.`,
        compare(
          'Almost the same=Two sizes, 16 and 17. It looks like a mistake.',
          'Clearly different=Two sizes, 16 and 26. It looks like a plan.',
          mock('card', 'p Order 2291\np Two shirts, one pair of socks'),
          mock('card', 'h Order 2291\np Two shirts, one pair of socks'),
        ),
      ),
      page(
        'Twice the light, not twice as bright',
        `Because we notice shares and not amounts, our senses squeeze large values together. A slider that adds the same amount at each step feels wrong: huge jumps at the dark end, nothing at the bright end. Look at both kinds.`,
        flip(
          'Equal amounts=Each step adds 25 units of light. The first step is dramatic, and the last one can’t be seen.',
          'Equal shares=Each step multiplies the light by the same factor. Now every step feels alike, so dimmers and volume knobs work this way.',
          columns('0:2|1:27|2:52|3:77|4:102', '', 'Units of light'),
          columns('0:2|1:5|2:14|3:38|4:102', '', 'Units of light'),
        ),
      ),
    ],
    [
      page(
        'Where the law shows up at work',
        `Once you've met this law, you'll find it in odd places. A page that loads in 4.0 seconds instead of 4.2 feels the same. A price rise from $10 to $11 hurts, and one from $400 to $401 doesn't. A progress bar that moves by a single pixel looks frozen.

Before you spend a week on an improvement, ask whether anyone will be able to tell. As a rule of thumb for waiting times, a change should be at least 20% to be worth mentioning.`,
        table(
          'What changes, From, To, Noticed?/Loading time, 4.0 s, 3.8 s, no/Loading time, 4.0 s, 3.0 s, yes/Text size, 16 px, 17 px, hardly/Extra weight, 200 g, 230 g, yes',
        ),
      ),
    ],
  ),
  1214: lesson(
    [
      page(
        'Still pictures that move',
        `There's no movement in a movie. It's 24 photos a second, and each one stands still. Your brain connects them because they arrive fast enough and differ just a little. Phones do the same with 60 or 120 pictures a second.

The time it takes for one glance to be processed is around a tenth of a second. Whatever happens inside this window melts into a single impression. Remember this number, since it decides whether a button feels alive.`,
        runs('Movie:1 1 2 2 2 3 3 4 4 4|Phone:1 2 3 4 5 6 7 8 9 10'),
      ),
      page(
        'Cause and coincidence',
        `Albert Michotte showed people two moving squares in the 1940s. If the second one started at the moment the first one touched it, everyone saw a push. With a pause in between, the push vanished. Change the pause between a tap and the answer on a screen.`,
        dial(
          'Pause after the tap',
          '20|*100|200|500|1000',
          (ms) =>
            ms <= 100
              ? `After {} milliseconds, the button moves *because you pressed it*. Finger and picture are one thing.`
              : ms <= 200
                ? `After {} milliseconds, there’s a hint of rubber between finger and button. It still belongs together.`
                : ms <= 500
                  ? `After {} milliseconds, you press and then wait. The machine answers, but it no longer feels like touching.`
                  : `After {} milliseconds, many people have already pressed again. Whatever happens now looks like the result of the second press.`,
          (ms) => ruler('0:push|250:a wait|600:two events|' + ms + ':this one', 'ms'),
        ),
      ),
    ],
    [
      page(
        'Sixteen milliseconds',
        `At 60 pictures a second, the computer has about 16 milliseconds for each one. Reading the touch, calculating, drawing: it all has to fit. When a picture comes too late, the old one stays on the screen for another round, and the eye sees a stutter.

One long pause is far easier to notice than a slightly lower rate all the time. Games therefore often run at a steady 30 instead of a jumpy 50.`,
        runs('Smooth:a b c d e f g h|Stutter:a b c c c d e f|What was late:- - - x x - - -', [3, 4]),
      ),
      page(
        'The eye, the ear and the lips',
        `Things that belong together also have to *arrive* together. How much delay slips through depends on which senses are involved, and dragging is the harshest judge of all.`,
        race(
          'Pen on a screen:20|Touch and picture:100|Lips and voice:150|Light switch, lamp:200',
          'ms',
          'Beyond roughly these delays, most people sense that something is off. With a pen, the ink visibly trails behind the tip, so even 20 milliseconds can be too many.',
        ),
      ),
    ],
    [
      page(
        'Buying time honestly',
        `Real work often takes longer than a tenth of a second. The trick is to answer in two parts. First comes something that needs no work at all: the button sinks in, the photo moves to its place, a line says “Sending”. The result follows when it's ready.

Messaging apps do this with every line you write. The bubble appears at once, with a small clock in the corner, long before the server knows about it.`,
        story(
          'Tap=The bubble appears right away, a little pale.|0.4 seconds=The server has it. The clock turns into a check mark.|If it fails=The bubble stays and says so, with a way to try again.',
          (i) =>
            mock(
              'phone Ann',
              ['tip On my way! ·', 'tip On my way! ✓', 'tip On my way!\nalert Not sent. Try again'][i],
            ),
        ),
      ),
    ],
  ),
  1215: lesson(
    [
      page(
        'The sense that never closes',
        `Eyes have lids, and they face forward. Ears have neither limit. A sound reaches you from behind, in the dark, and while your hands are full. It also gets there faster: people react to a beep some 40 milliseconds sooner than to a light.

That makes sound precious, and annoying. A loud signal takes hold of everybody in the room, including the nine people it isn't meant for.`,
        versus(
          'Seeing: only where you look; many things at once; stays until you’re ready; silent for others',
          'Hearing: from any direction; one thing at a time; gone in a moment; heard by the whole room',
        ),
      ),
      page(
        'Three kinds of signals',
        `Designers have three ways to say something without words. They differ in how much the listener has to learn first.`,
        parts(
          'row',
          'A sound from life=Paper crumples when a file goes into the trash. Nobody has to learn it. This is called an [[auditory icon]].|A short melody=Three rising notes for “connected”, three falling ones for “gone”. It’s an [[earcon]]. It has to be learned, but it can stand for anything.|A buzz=One long, or two short. Private, and it works in a noisy street. People tell apart about three or four patterns.',
        ),
      ),
    ],
    [
      page(
        'What a melody can say',
        `Without any training, listeners agree on a few things. Rising notes sound like a beginning or a success. Falling ones sound like an ending or a failure. Fast and high means urgent, slow and low means calm. Two notes that rub against each other sound wrong, in the literal sense.

Good signals use this and stay short. Half a second is plenty for a sound that you'll hear forty times a day.`,
        table(
          'Meaning, Direction, Speed, Height/Connected, rising, medium, medium/Gone, falling, medium, medium/New message, rising, quick, high/Urgent, level, very quick, high/Battery low, falling, slow, low',
        ),
      ),
      page(
        'One signal, several channels',
        `Phones are often silent, streets are loud, and some of your users don't hear at all. Never let one channel carry an important message alone. Change the place, and see which one still gets through.`,
        choose(
          'at a concert|in a library|in the car|with the phone on a table',
          [
            'For someone {}, sound is useless and the light gets lost. A strong buzz in the pocket works.',
            'For someone {}, a sound embarrasses them in front of forty people. Buzz softly and show it on the screen.',
            'For someone {}, looking is dangerous. Speak, and keep it short.',
            'For someone {}, a buzz turns into a rattle that the whole office hears. A small light does the job.',
          ],
          (i) =>
            table(
              'Light, Sound, Buzz/' +
                ['lost, lost, works', 'works, no!, works', 'no!, works, lost', 'works, works, rattles'][
                  i
                ],
            ),
        ),
      ),
    ],
    [
      page(
        'How fast the senses are',
        `Each sense needs a moment to deliver. Touch and hearing beat seeing, which is why a race starts with a bang and not with a flag. In a car, a buzz in the seat can win a few meters at highway speed.

Being quick isn't the same as being understood, though. A bang tells you *that* something happened. For *what* happened, people still turn around and look.`,
        lengths(
          'Touch:145|Hearing:150|Seeing:190',
          'ms',
          'Typical times until a person presses a button after a simple signal.',
        ),
      ),
    ],
  ),
  1216: lesson(
    [
      page(
        'Three people, one wall, all night',
        `In a dispatch center, a big screen shows 24 ambulances. Three people watch it for eight hours, while talking on the phone. Most of the time, nothing on the wall needs them. Once or twice a night, a crew presses the button for help, and then seconds count.

This unit has everything you need for such a screen: the small sharp spot, pop-out, the guessing brain, noticeable differences, the tenth of a second, and sound.`,
        table(
          'What we know, What it means here/Sharp vision is tiny, Nobody reads 24 tiles/One loud thing pops out, Keep the rest calm/Red and green look alike to some, Never use color alone/Ears work backward, One sound for real trouble only',
        ),
      ),
      page(
        'From loud to calm',
        `The first version of the screen gave every state a strong color. It looked great in the presentation. Compare it with the one that survived the first month.`,
        flip(
          'The first version=Green, yellow, blue and purple, all at full strength. The ambulance in trouble is one of many colorful tiles.',
          'After a month=Everything normal is nearly gray. The tile in trouble is larger, red, carries a sign and moves to the top left.',
          mock(
            'page Fleet',
            'ok A11 Free\ntip A12 Driving\nalert A13 Needs help\nok A14 Free\ntip A15 Driving',
          ),
          mock(
            'page Fleet',
            'alert A13 Needs help · Mill Street 4\nrow A11 | Free\nrow A12 | Driving\nrow A14 | Free',
          ),
        ),
      ),
    ],
    [
      page(
        'What the numbers say',
        `Suppose each tile takes a quarter of a second to read. Searching 24 of them means looking through half on average, so three seconds, and that's if somebody happens to be looking. A color that pops out brings it down to about half a second.

In front of the wall, though, people are on the phone. The first signal has to work without anybody looking, so a short sound says *that* something is up. The wall then says *where*.`,
        lengths(
          'Reading tile by tile:3.1|Red, among bright colors:2.1|Red, among gray:0.5',
          's',
          'Time until the tile is noticed by someone who is looking at the wall.',
        ),
      ),
      page(
        'Following one emergency',
        `Walk through the first ten seconds. At each step, exactly one of the senses has the lead, and the design hands over to the next one.`,
        walk(
          'The ear=Two quick high notes. All three look up, whatever they were doing.|The edge of the eye=A tile grows at the top left. Movement works even far away from the sharp spot.|The sharp spot=The eyes land on it: A13, needs help, Mill Street 4. Large letters, readable from five meters.|The hand=One person taps it. The sound stops for everybody, and the tile shows who took the case.',
          (i) =>
            react(
              [
                'Sound:150:ear|Look up:250:eyes',
                'Growing tile:200:edge|Jump:50:eyes',
                'Read:600:sharp spot|Know:300:mind',
                'Decide:300:mind|Tap:900:hand',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Your card for any screen',
        `Keep this one. It fits a wall in a control room, a dashboard in a car, and the start page of an app.

One more test costs nothing. Take a photo of the screen, blur it until no letter can be read, and look at it for a second. The thing that still stands out is what your screen is about.`,
        cheat(
          'What to check on a screen',
          'Glance: The first word of a line is enough|Loud: One thing, or none|Difference: Clearly visible, or gone|Color: Always with a second sign|Speed: A first answer within 0.1 seconds|Sound: Only for what can’t wait',
        ),
      ),
    ],
  ),
}
