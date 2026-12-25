import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  chips,
  steps,
  balance,
  strip,
  compare,
  tiles,
  story,
  lines,
  links,
  machine,
  mock,
  table,
  talk,
  react,
  lanes,
  cloud,
  runs,
  ruler,
  lengths,
} from '../../read/model.ts'

export default {
  1249: lesson(
    [
      page(
        'Things that stay where you put them',
        `Put two fingers on a paper photo and move them. The photo comes along, and the tree that was under your left finger is still under your left finger. You never think about it, because paper can't do anything else.

On a screen, somebody has to make that happen. If the spots stay under the fingers, it feels like a thing. If they slide away even a little, it feels like a remote control. That's nearly the whole secret of [[direct manipulation]].`,
        compare(
          'A remote control=Press “+” and look what happened.',
          'A thing=It moves with your hand, at once.',
          mock('card', 'cells − | 100% | *+'),
          strip('finger|=|tree', [0, 2]),
        ),
      ),
      page(
        'Two fingers know four things',
        `Two fingers are two points, and each one has an x and a y. That's four numbers. A photo that can move, turn and grow needs exactly four, too.`,
        parts(
          'row',
          'Across=The middle between the fingers moves left or right. The photo follows it.|Down=The middle moves up or down.|Turn=The line between the fingers tilts, and the photo tilts by the same angle.|Size=The distance between the fingers grows from 4 to 8 centimeters. The photo doubles.',
        ),
      ),
    ],
    [
      page(
        'No menu, no mode, no manual',
        `Compare it with an old photo program. Choose the zoom tool, click, choose the hand, drag, choose “Rotate”, type an angle. Each of these is a step that you have to know, and a mode that you can forget.

With two fingers, all of it happens in one movement, and you can change your mind on the way. Myron Krueger showed gestures like this in the 1980s, with cameras and shadows on a wall. It took 25 years until the screens were good and cheap enough for everybody's pocket.`,
        runs('Old way:tool click tool drag tool angle|Two fingers:pinch - - - - -'),
      ),
      page(
        'What if you go too far?',
        `Paper has edges, and pictures on a screen have to pretend. There are different ways to tell a hand that this is the end.`,
        choose(
          'stops dead|stretches and springs back|goes on forever',
          [
            'If the page {}, people think that the screen has frozen. They pull again, harder.',
            'If the page {}, everyone understands without a word: you’re at the end, and the device is alive.',
            'If the page {}, people land in the void and don’t find their way back.',
          ],
          (i) =>
            lines(
              [
                'Finger:0 1 2 3 4 5 6|Page:0 1 2 2 2 2 2',
                'Finger:0 1 2 3 4 5 6|Page:0 1 2 2.5 2.8 2.9 2',
                'Finger:0 1 2 3 4 5 6|Page:0 1 2 3 4 5 6',
              ][i],
              'time',
              'position',
            ),
        ),
      ),
    ],
    [
      page(
        'The price of a hand on the glass',
        `Fingers are thick and cover what they touch. That's why a magnifier appears above your finger when you place a cursor, and why buttons at the bottom are easier than those at the top.

And nothing on the glass tells you which gestures exist. Pinching a photo spread because everyone saw it in an ad. A swipe with three fingers is something that most people never discover. So offer each hidden gesture a second time, as something visible.`,
        cheat(
          'Before you add a gesture',
          'Follow: The spot stays under the finger|Speed: Below a tenth of a second, better 20 ms|Way back: Stop halfway, and nothing happens|Second way: A visible button does the same|One hand: Somebody is holding a bag',
        ),
      ),
    ],
  ),
  1250: lesson(
    [
      page(
        'No two circles are alike',
        `Draw a circle ten times, and you get ten different lists of points. One is larger, one is squashed, one started at the bottom. For you, they're all circles. A computer sees only numbers, and no two lists match.

You could teach a neural network with thousands of examples. Or you could think about what you want to ignore. Speed, size, tilt and place don't matter, so take them away first. What's left can simply be compared.`,
        cloud(
          '2 7 1|2.6 8.2 1|3.8 8.4 1|4.5 7.3 1|4 6 1|2.8 5.8 1|6 3 2|6.8 4.6 2|8.6 4.9 2|9.4 3.4 2|8.4 2 2|6.9 1.8 2',
        ),
      ),
      page(
        'Four steps and a comparison',
        `Jacob Wobbrock, Andrew Wilson and Yang Li published the recipe in 2007 and called it the *$1 recognizer*. It fits into about 100 lines.`,
        walk(
          'Even out=Put 64 points along the line at equal distances. Now it doesn’t matter how fast you drew.|Turn=Turn the shape until its start lies to the right of its center. Now the tilt is gone.|Scale=Stretch it to a fixed square and move it to the middle. Size and place are gone.|Compare=Measure how far each point is from the matching point of the example. The closest example wins.',
          (i) => strip('speed|tilt|size|shape', [i]),
        ),
      ),
    ],
    [
      page(
        'One example is enough',
        `In their study, the recognizer was right 97 times out of 100 with one example for each shape. With three examples, it was 99. That's as good as methods that need a lot more math.

It changes who can use it. You don't need a data set or a week of training. You draw a shape once, name it, and it works. So the people who use the program can add gestures of their own, and those are the ones they'll remember.`,
        lengths('One example:97|Three examples:99', '% right', 'With 16 shapes. Rounded.'),
      ),
      page(
        'What it can’t see',
        `Everything that you throw away is gone for good. Look at a few pairs of drawings that this recognizer gets wrong.`,
        choose(
          'an arrow up and an arrow down|a square and a flat rectangle|a line and a slightly bent line|two circles in opposite directions',
          [
            '{}: after turning, they’re the same. If the direction matters to you, leave the turning out.',
            '{}: scaling makes them equal. It can’t tell them apart.',
            '{}: scaling a line to a square stretches the smallest wobble into a mountain. Lines need their own check.',
            '{}: for you the same, for the recognizer two different shapes. Teach it both.',
          ],
          (i) => chips(['↑|↓|=|↑|↑', '□|▭|=|□|□', '—|⌒|=|?|?', '○|○|=|↻|↺'][i], [3, 4]),
        ),
      ),
    ],
    [
      page(
        'The hard part isn’t the recognizing',
        `Suppose it's right 99 times out of 100, and people make 50 gestures an hour. Then something they didn't want happens every two hours. What counts is what that something is.

So put harmless things on gestures, like the next song, and never “Delete”. Show at once what was understood. Keep the shapes few and far apart, since six that are easily told apart beat thirty that aren't. And think about hands that move for other reasons: people scratch their heads, too.`,
        table(
          'Gesture, Mixed up with, So/swipe left, scrolling, fine for “back”/circle, a careless zero, needs a preview/shake, running for the bus, only for “undo”/wave, greeting a friend, never for “buy”',
        ),
      ),
    ],
  ),
  1251: lesson(
    [
      page(
        'Fast in, slow out',
        `People speak about 150 words a minute and type 36 on a phone. So talking to a machine is about four times as fast as typing. That's why dictating a message feels like flying.

But listening is slow. You can read 240 words in the time in which somebody reads you 160. Worse, you can't skim a voice, look back, or start at the end. Everybody who has waited for option 7 on a telephone menu knows this.`,
        lengths(
          'Speaking:150|Typing on a phone:36|Reading:240|Listening:160',
          'words a minute',
          'Rounded. People differ a lot.',
        ),
      ),
      page(
        'What can I say?',
        `A screen shows its buttons. A voice assistant shows nothing, so people don't know what it can do. This is the [[gulf of execution]] in its purest form. Watch one try to help.`,
        walk(
          'The empty stage=“How can I help?” That’s friendly, and it leaves people alone with an infinite number of possibilities.|The long list=“You can say balance, transfer, cards, loans, hours…” By the fifth, the first is forgotten.|One hint=“Your bill is due on Friday. You can say: pay it.” One suggestion that fits the moment.',
          (i) =>
            talk(
              [
                'bank: How can I help?|person: Uh… hello?',
                'bank: Say balance, transfer, cards, loans, hours…|person: What was the second one?',
                'bank: Your bill is due on Friday. Say “pay it”.|person: Pay it.',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Say back what you heard',
        `Machines mishear, like people do. “Fifteen” becomes “fifty”, “Dan” becomes “Ann”. There are three ways to deal with it, and the art lies in using all three.

If a mistake is harmless, just do it: the light goes on. If it matters a little, do it and repeat what you understood: “Timer, *fifteen* minutes”. That costs a second, and the person can interrupt. Only if it's serious should you ask first: “Send 1,500 dollars to Dan. Is that right?”`,
        steps(
          'Light on: just do it|Timer: do it and say the number|Money: say it back and wait for a yes',
        ),
      ),
      page(
        'Turns have a rhythm',
        `When people talk, the gap between one speaker and the next is about 0.2 seconds. We start to plan our answer while the other person is still speaking. How long may a machine take?`,
        dial(
          'Gap',
          '0.2|0.5|*1|3',
          (s) =>
            `After {} s, ${s === 0.2 ? 'it feels like a person. And it sometimes cuts you off when you were only thinking.' : s === 0.5 ? 'it feels alert.' : s === 1 ? 'you notice the pause. A small sound or a light helps: “I’m on it.”' : 'you say it again. Now it hears two half sentences on top of each other.'}`,
          (s) =>
            runs(
              `You:u u u ${Array(Math.min(4, Math.round(s * 1.7) + 1))
                .fill('-')
                .join(
                  ' ',
                )} -|It:- - - ${s === 0.2 ? 'm m m - -' : s === 0.5 ? '- m m m -' : s === 1 ? '- - m m m' : '- - - - m'}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Where a voice is the best choice',
        `Voice is great when your hands and eyes are busy, when you know exactly what you want, and when the answer is short. Cooking, driving, or getting dressed are perfect.

It's poor at comparing ten hotels, on a train full of people, or for anything you'd rather not say out loud. And some people can't use it at all, because of an accent that the machine never learned, or because they can't speak. The strongest design often mixes both: say it, then see it.`,
        cheat(
          'Voice, screen or both?',
          'Say, then hear: “How long is the pasta?”|Say, then see: “Hotels in Rome under 100”|Tap, then see: Everything in public|Never only voice: Somebody can’t speak|Always: A way to stop it with one word',
        ),
      ),
    ],
  ),
  1252: lesson(
    [
      page(
        'Your eyes get there first',
        `Before your hand moves to a button, your eyes have already been there for a third of a second. So why not leave out the hand? A camera can see where you're looking, and for people who can't move their arms, this has been a way to write and speak for decades.

The idea sounds perfect. Then you try it, and after a minute, you've opened eleven things you only wanted to look at.`,
        react('Eyes arrive:250:look|Hand starts:300:move|Click:150:press'),
      ),
      page(
        'The Midas touch',
        `Midas was the king whose touch turned everything into gold, including his lunch. With eye control, everything you look at gets clicked. Robert Jacob gave the problem its name in 1990.`,
        flip(
          'A mouse=The pointer can rest anywhere. Looking and choosing are two different things, done by two different organs.',
          'Eyes=They can’t rest. They’re always looking at something, because that’s their job.',
          links('Eyes|Hand', 'Look|Choose', '0>0|1>1', 'You have|To do'),
          links('Eyes', 'Look|Choose', '0>0|0>1', 'You have|To do'),
        ),
      ),
    ],
    [
      page(
        'Four ways to mean it',
        `All solutions add a small sign that says “now I mean it”. You can rest your gaze a little longer, which is called [[dwell time]]. You can look at a second, small spot next to the thing. You can press a key, if a finger still moves. Or you can blink, though people blink 15 times a minute without meaning anything.

Each one trades speed against accidents. Those who write with their eyes all day start at one second and end up below half, since practice makes the eyes calm.`,
        table(
          'Sign, Good, Bad/rest longer, no extra device, slow or jumpy/a second spot, few accidents, takes space/press a key, fast and safe, needs a finger/blink, sounds easy, happens by itself',
        ),
      ),
      page(
        'Eyes are bad at pointing',
        `Even a perfect camera couldn't tell exactly what you're looking at. The sharp spot of your eye covers about one degree, and it trembles. See what that means for a button.`,
        dial(
          'Distance',
          '30|*60|100|300',
          (cm) =>
            `From {} cm away, one degree is ${Math.round(cm * 0.01746 * 10)} millimeters on the screen. ${cm === 30 ? 'A phone key is about that size, with no room for error.' : cm === 60 ? 'With the error of the camera, buttons should be three times as large.' : cm === 100 ? 'Links in a text are far too small.' : 'On a television, that’s a whole poster.'}`,
          (cm) => ruler(`0:edge|${Math.round(cm * 0.01746 * 10)}:your gaze|60:end`, ' mm'),
        ),
      ),
    ],
    [
      page(
        'Let the eyes help, not decide',
        `The best use of gaze may be a quiet one. The screen that stays on while you're reading it. The headset that draws sharply only where you look, and saves most of the work. The window that gets the keyboard because you've turned to it, and only when you start to type.

In all of these, a wrong guess costs nothing. That's a rule for every sensor that watches people without being asked: use it for hints, and leave decisions to something people do on purpose.

It's also private. A gaze shows what interests somebody, and even what frightens them. Keep it on the device.`,
        tiles(
          ':memory: Quiet helper=The screen stays on while you read.|:bolt: Save work=Draw sharply only where the gaze is.|:lock: Private=Raw gaze data never leaves the device.',
        ),
      ),
    ],
  ),
  1253: lesson(
    [
      page(
        'Your ears don’t believe your eyes',
        `Deep in your ears, small tubes filled with liquid tell your brain how the head is turning. They're quick and never sleep. In a headset, your eyes see a second version of the same movement, and that one has to be calculated first.

If the two disagree, the brain gets suspicious. One theory says that it suspects poison, since that's what mixes up the senses in nature. So you turn pale and want to lie down. It isn't weakness. It's a very old alarm.`,
        links(
          'Ears: turning',
          'Same: all is well|Different: sick',
          '0>0|0>1',
          'Your head says|Your eyes say',
        ),
      ),
      page(
        'Every millisecond is a distance',
        `How bad is a small delay? Suppose you turn your head at a normal speed of 100 degrees per second.`,
        dial(
          'Delay',
          '10|20|*50|100',
          (ms) =>
            `With {} ms, the room hangs behind by **${ms / 10} ${ms === 10 ? 'degree' : 'degrees'}**. ${ms === 10 ? 'Practically nobody notices.' : ms === 20 ? 'About the limit that good headsets aim for.' : ms === 50 ? 'That’s ten times the width of the moon. The walls start to swim.' : 'You reach for a cup, and it isn’t there yet.'}`,
          (ms) => ruler(`0:where it should be|${ms / 10}:where you see it|12:`, '°'),
        ),
      ),
    ],
    [
      page(
        'Cheating with the future',
        `You can't make a computer infinitely fast. But a head is heavy and can't change its movement in an instant. So the system looks at its speed and draws the picture for where the head *will be* in 30 milliseconds.

Then comes the second trick. Right before the picture is shown, the headset asks the sensor once more, and simply shifts the finished picture by the last fraction of a degree. That takes almost no time, and it hides most of the delay. It's called [[reprojection]].`,
        steps(
          'Measure the head and its speed|Guess where it will be in 30 ms|Draw the scene for that moment|Measure again and shift the picture',
        ),
      ),
      page(
        'When you walk, and your body doesn’t',
        `Turning is solved quite well today. Walking isn't, because living rooms are small. Compare how games move people through a large world.`,
        walk(
          'With a joystick=The eyes see walking and the ears feel nothing. This is what makes most people sick.|By jumping=You point to a place and you’re there. No fake movement and no conflict, though it’s easy to lose your bearings.|With blinders=While you move, the edges of the picture get dark. Studies found that people stay comfortable longer, and many don’t even notice.|With your feet=You really walk. It’s perfect, until you reach the wall.',
          (i) => balance('Eyes', 'Ears', [6, 1, 3, 0][i]),
        ),
      ),
    ],
    [
      page(
        'Rules for a world around you',
        `On a flat screen, a bad idea is annoying. In a headset, it can make somebody fall. So the rules are stricter, and most of them come from the body.

Never move the camera without the person doing it. Keep a horizon. Put text about two meters away, since nearby things make the eyes cross. Let people sit. And give everybody an exit within a second, even with closed eyes: taking the thing off has to pause everything.`,
        cheat(
          'Before somebody puts it on',
          'Delay: Below 20 ms from head to picture|Camera: Moves only when the head does|Horizon: Always there, always level|Break: After 20 minutes, offer one|Arms: Nothing above the shoulders for long',
        ),
      ),
    ],
  ),
  1254: lesson(
    [
      page(
        'The paper clip that meant well',
        `In the late 1990s, an office program had a paper clip with eyes. As soon as you typed “Dear”, it appeared: “It looks like you're writing a letter.” It was often right. People hated it anyway.

It interrupted, it didn't learn from a “no”, and its help was worth less than the interruption. An assistant can be clever and still get the most important thing wrong: *when to speak*.`,
        talk(
          'clip: It looks like you’re writing a letter!|person: Go away.|clip: Would you like help with that?|person: I said go away.',
        ),
      ),
      page(
        'Three things it can do',
        `Eric Horvitz described a better way in 1999. A helper that isn't sure has three options, and each has its price.`,
        parts(
          'row',
          'Act=It enters the appointment. Great if it’s right. If not, you have to find the error and clean it up.|Ask=“Shall I enter this?” That always costs a moment, even if it’s right.|Leave it=It does nothing. If it was an appointment, you enter it yourself, as before.',
        ),
      ),
    ],
    [
      page(
        'Calculate it',
        `Say a wrong entry costs you 12 minutes, a question costs 1, and a missed appointment 3. The helper is 80% sure. Acting costs 12 minutes in 20% of all cases, so 2.4 on average. Leaving it costs 3 minutes in 80%, which is 2.4 as well. Asking costs 1. So it should ask.

At 95%, acting costs 0.6, and it should act. At 20%, leaving it costs 0.6, and it should be quiet. You don't have to choose the limits by feeling. They follow from the prices.`,
        lines(
          'Act:12 9.6 7.2 4.8 2.4 0|Leave it:0 0.6 1.2 1.8 2.4 3|Ask:1 1 1 1 1 1',
          'how sure, 0 to 100%',
          'minutes',
        ),
      ),
      page(
        'Undo moves the limits',
        `One feature changes the whole calculation. Look at what happens to the zone in which the helper may act alone.`,
        flip(
          'Without undo=A wrong entry costs 12 minutes. It may act from 92% on. Most of the time, it has to ask.',
          'With undo=A wrong entry costs 2 minutes, because one tap removes it. It may act from 50% on.',
          strip('leave it|ask|ask|ask|act', [4]),
          strip('leave it|ask|act|act|act', [2, 3, 4]),
        ),
      ),
    ],
    [
      page(
        'Honest about its doubts',
        `All of this only works if “80% sure” means that it's right 8 times out of 10. Many systems are more confident than they should be, and language models can sound certain about anything.

So check it: collect everything it was 80% sure about and count. And show doubts in a way that people understand, such as “I think it's Tuesday, but the mail only says *next week*”. That's better than a number. A helper that admits its doubts gets corrected. One that hides them gets switched off.`,
        cheat(
          'A helper people keep',
          'Act: When it’s cheap to undo|Ask: When it matters and it’s unsure|Quiet: When the help is worth less than the noise|Say why: “The mail says Tuesday at 3”|Learn: Two times “no” means no',
        ),
      ),
    ],
  ),
  1255: lesson(
    [
      page(
        'Final_v3_really_final.doc',
        `Two people work on one text. In the old days, they mailed it back and forth. Ana changes the start, Ben changes the end, both send their version, and somebody spends an evening putting them together.

Doing it at the same time is much nicer, and much harder. The network needs a tenth of a second at best, and sometimes a train goes into a tunnel. For a moment, there are always two truths.`,
        lanes(
          'Ana|The network|Ben',
          '0>1 “fresh”|2>1 “wine”|1>2 “fresh”|1>0 “wine”|1 Which one counts?',
        ),
      ),
      page(
        'Lock, replace or merge',
        `Everyone who builds something for several people at once has to choose one of these three. Each is the right one somewhere.`,
        walk(
          'Lock it=Only one may write. Simple and safe, until that person goes to lunch.|The last one wins=The newer version replaces the older one. Fine for a light switch. For a text, somebody’s work is gone without a trace.|Merge=Both changes go in. It’s the nicest for people, and the most work for programmers.',
          (i) =>
            lanes(
              'Ana|Text|Ben',
              [
                '0>1 writes|2>1x writes|2 waits',
                '0>1 writes|2>1 writes|0 Mine is gone!',
                '0>1 writes|2>1 writes|1 Both are in',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Give every letter a name',
        `“Insert *fresh* at position 6” goes wrong as soon as somebody else has inserted something before it. The positions have moved.

So don't count. Give each letter a name that never changes, and say “after the letter Ben-17”. Now it doesn't matter which change arrives first, since each finds its place. Data built this way is called a [[CRDT|crdt]], and it has a beautiful property: everybody ends up with the same text, in whatever order the messages arrive.`,
        strip('B|r|i|n|g|fresh', [5], '1|2|3|4|5|after 5'),
      ),
      page(
        'Same text, wrong sentence',
        `Merging saves every letter, though it doesn't know what you meant. Look at what happens in a few typical cases.`,
        choose(
          'fix the same typo|cut and rewrite a sentence|set two different prices',
          [
            'Both {}, and both add the missing “l”. The word now has one too many. Funny, and easy to spot.',
            'Ana deletes a sentence while Ben improves it. If they {}, half of a sentence floats in the middle of nowhere.',
            'If they {}, no computer can know which one is right. Show both, and let people talk.',
          ],
          (i) => chips(['helo|hello|helllo', 'The sentence|…better…|?', '$10|$12|$1012'][i], [2]),
        ),
      ),
    ],
    [
      page(
        'The other half is knowing who’s there',
        `Most conflicts never happen, because people avoid them. You see a colored cursor with a name in the second paragraph, so you work on the third. This is called [[awareness]], and it does more for peace than any algorithm.

But don't show everything. Nobody writes well with an audience. Good tools let you draft alone and share when you're ready. And they keep a history, because the bravest editing happens when nothing can be lost.`,
        mock(
          'card',
          'h Packing list\np Bring fresh bread\nchips *:pen: Ana is here\np and wine\nchips :pen: Ben is here\np Older versions are kept',
        ),
      ),
    ],
  ),
  1256: lesson(
    [
      page(
        'Floury fingers on the glass',
        `Watch somebody cook from a tablet. They wash and dry their hands, wake up the screen, scroll to the next step, and go back to the dough. Ten minutes later, the same again. Some use their nose.

That's a design problem with everything in it: hands that can't touch, a fan that's louder than any voice, eyes on a knife. Nobody needs a kitchen robot for this. But they could use a helper that knows when to be touched, when to be told, and when to act on its own.`,
        story(
          ':target: Hands=Wet, sticky, or holding a hot pan.|:bolt: Ears=A roaring fan, a radio, a child.|:ruler: Eyes=On the knife, and three steps away from the screen.|:calendar: Time=The sauce doesn’t wait.',
        ),
      ),
      page(
        'What each way is good for',
        `You've met all of these in this unit. Go through them once more, this time with an apron on and dough on your hands.`,
        parts(
          'row',
          'Voice=Free hands and any wish. Bad with noise, with numbers that sound alike, and next to a sleeping child.|Touch=Precise and quiet. Bad with dough.|Waving=Works with dirty hands and noise. Bad for anything with more than three meanings.|On its own=Perfect if nobody is there. Bad if it’s about taste.',
        ),
      ),
    ],
    [
      page(
        'Moments, not features',
        `A list of features leads to a machine that does everything a bit. So start with moments. Follow one dinner from the first egg to the last plate, and write down for each moment where the hands, ears and eyes are.

Then choose one way for each moment, and only then ask which sensors you need. You'll notice that one microphone, one simple motion sensor and one button cover nearly everything. The camera that seemed so exciting may not be on the list.`,
        table(
          'Moment, Hands, Ears, Eyes/kneading, busy, free, half/frying, one free, busy, busy/tasting, free, free, free/dishes, wet, half, free',
        ),
      ),
      page(
        'One evening, minute by minute',
        `Here’s one dinner from start to finish, with a way of talking to the helper that was chosen well for each moment.`,
        walk(
          '18:10=“Timer, fifteen minutes.” It answers: “*Fifteen*, from now.” Fifty would have been noticed.|18:20=The fan is on. A wave of the hand, and the next step appears in large letters.|18:24=The milk is about to boil over, and the kitchen is empty. The stove turns down on its own, and the phone rings.|18:40=Dinner is ready, and a child is asleep. A hand above the device, and the alarm is quiet.',
          (i) =>
            lanes(
              'Cook|Helper',
              [
                '0>1 “Fifteen minutes”|1>0 “Fifteen, from now”',
                '0>1 waves|1>0 Step 4, large',
                '1 Nobody there?|1 Stove down|1>0 Calls the phone',
                '1>0 Beep|0>1 hand over it|1 Quiet',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Test it with real dough',
        `You can try all of this before a single line of code. Hide a person in the next room who listens and presses the buttons, while a cook believes that they're talking to a machine. This is called [[Wizard of Oz|wizard of oz]] testing, and it shows within an evening what people really say.

They won't say “Next step”. They'll say “okay”, “and now?”, “what was that again?”. Write it all down. And bring a loud fan, a radio and flour. A test in a quiet room only proves that quiet rooms are easy.`,
        machine('“And now?”', 'A person behind the door', 'Step 4, on the screen'),
      ),
    ],
  ),
}
