import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  cheat,
  links,
  runs,
  formula,
  table,
  lines,
  columns,
  balance,
  tiles,
  compare,
  story,
  labels,
  steps,
  mock,
} from '../../read/model.ts'

export default {
  1161: lesson(
    [
      page(
        'Everybody carries a theory',
        `Turn a thermostat up to 90, and the room gets warm faster. That's what many people believe, and it's wrong: most heaters only know on and off, so the room takes just as long and then ends up too hot.

Still, it's a sensible theory. A faucet works that way, and so does a gas pedal. People build such a picture of how a thing works from whatever they've used before. It's called a [[mental model]], and nobody ever reads a manual to correct it. Either your design fits the picture, or it quietly shows a better one.`,
        compare(
          'What people picture=A faucet. More turning means more heat per minute.',
          'What it does=A switch. It heats at full power until the number is reached.',
          mock(
            'card',
            'quiet Set to\nbig 90°\nbar 95 | How hard it heats, they think\nquiet “I’m freezing, so I turn it all the way up”',
          ),
          mock(
            'card',
            'quiet Set to\nbig 90°\nbar 60 | How hard it heats at 70°\nbar 60 | How hard it heats at 90°',
          ),
        ),
      ),
      page(
        'Things that map to things',
        `Good controls don't need labels, since their arrangement explains them. This link between a control and its effect is called [[mapping]]. See how three everyday things do it.`,
        walk(
          'Car windows=Pull the switch up, and the window goes up. The front switch moves the front window.|Volume=On a phone, the upper button makes it louder. Up is more, in nearly every culture that uses charts.|A seat in a car=The switch has the shape of the seat. Push the little backrest forward, and the big one follows.',
          (i) =>
            links(
              ['Switch up|Switch down', 'Upper button|Lower button', 'Little backrest|Little cushion'][
                i
              ],
              ['Window up|Window down', 'Louder|Quieter', 'Big backrest|Big cushion'][i],
              '0>0|1>1',
              'You move|It does',
            ),
        ),
      ),
    ],
    [
      page(
        'Your screen is shaped like the database',
        `When developers build a form, it often looks like the table behind it: the same fields, in the same order, under the same names. That's their own mental model showing through. For everybody else, it's a tour through somebody else's kitchen.

People think in tasks: “I'm moving, so my address changes.” The system thinks in records: contact, billing address, delivery address, tax region. A good screen speaks about the move and takes care of the four records behind the scenes.`,
        versus(
          'How the system sees it: contact.addr_1; billing.addr_1; shipping.addr_1; tax.region_id',
          'How people see it: I’m moving; To this address; On this day',
        ),
      ),
      page(
        'Borrow from what people know',
        `Nobody had to explain the shopping cart, because everybody had pushed one. Familiar things are the cheapest teachers there are. Tap a few that made it onto the screen, and what they brought along.`,
        parts(
          'grid',
          'Cart=You collect first and pay at the end, and you can put things back.|Trash=Thrown away isn’t gone yet. You can still fish it out.|Folder=Papers go in, and a folder can sit inside another one.|Shutter sound=A phone’s camera makes no noise by itself. The click tells you that it worked.|Floppy disk=Most people under 25 have never held one, but “save” still looks like that. A symbol can outlive the thing.',
        ),
      ),
    ],
    [
      page(
        'Where different is dangerous',
        `Jakob Nielsen has a saying about websites: people spend most of their time on *other* sites. They arrive with habits they learned there, such as the logo at the top left that leads home, or the cart at the top right.

You may break such a habit, but it has a price, and your visitors pay it. So do it for something that's clearly better, never for looking original.`,
        cheat(
          'Before you invent something new',
          'Who taught them? Look at the three apps your people use most|What’s the habit? Write down what they’ll expect to happen|What does different buy? A real gain, or only a fresh look|How do they find out? Show the new way at the moment it’s needed',
        ),
      ),
    ],
  ),
  1162: lesson(
    [
      page(
        'The door you push and pull',
        `A door has a big handle, so you pull. It doesn't move. You feel silly, although you did nothing wrong: a handle *says* pull, and the door only opens the other way. Doors like that are called Norman doors, after Don Norman, who has written about them since the 1980s.

A flat metal plate would have fixed it without a word. What a shape tells you about its use is a [[signifier]]. On a screen, there are no real handles, so signifiers are all you've got.`,
        compare(
          'Handle on a push door=It invites the wrong move and needs a sign to take it back.',
          'Flat metal on a push door=There’s only one thing you can do with it.',
          mock(
            'card',
            'box\ngap.big\nsigns.center :pause:\nquiet.center A handle\ngap\np.center.red PUSH\nend',
          ),
          mock(
            'card',
            'box\ngap.big\nbone 1\nquiet.center A flat plate\ngap\nquiet.center No sign needed\nend',
          ),
        ),
      ),
      page(
        'What makes a button a button?',
        `On screens, people have learned a few signs that say “press me”. Take them away one after the other and notice when you stop believing it.`,
        walk(
          'All of them=Color, shape, a verb, room around it. Nobody hesitates.|Without color=Still a button. The outline does the work.|Without an outline=Now it’s a word. Is it a link, a heading or just text?|Without a verb=“Information” is a noun. Even people who suspect that it can be pressed don’t know what happens then.',
          (i) =>
            mock(
              'card',
              'p Your seat is free until 6 pm.\ngap\n' +
                [
                  'main Keep my seat',
                  'button Keep my seat',
                  'p.bold Keep my seat',
                  'p.bold Information',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Looks pressed, isn’t',
        `The opposite mistake annoys people just as much: something looks like a button and does nothing. They tap it, wait, and tap again. In recordings of real visits, these places show up as *rage clicks*, many quick presses on the same spot.

The usual suspects are boxes with a colored background, underlined words that aren't links, and pictures that ought to open larger. If people keep pressing there, don't put up a sign. Make it do what they expect.`,
        columns(
          'Buy:210|Photo:164|Price box:92|Menu:75',
          '',
          'Presses in 100 visits. The photo and the price box do nothing.',
        ),
      ),
      page(
        'A button in five moods',
        `One button needs several looks, and each one answers a question before anybody has to ask it. Choose a mood.`,
        choose(
          'Resting|Under the mouse|Reached by keyboard|Working|Not possible',
          [
            '{}: “I can be pressed.” Color, shape and a verb.',
            '{}: “Yes, you mean me.” **A little darker**. Phones don’t have this one, so never rely on it.',
            '{}: “You’re here.” **A thick ring**, for everybody who moves with the Tab key.',
            '{}: “I heard you.” It can’t be pressed twice, and it says **what’s going on**.',
            '{}: “Not yet.” Faded, and next to it, **the reason**.',
          ],
          (i) =>
            mock(
              'card',
              [
                'main Send the form',
                'main.bold Send the form\nquiet.center One shade darker',
                'main.focus Send the form',
                'spin Sending…',
                'main.off Send the form\nquiet.center Your ZIP code is missing',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Flat, but not mute',
        `Around 2013, screens got flat. Shadows, bevels and gloss disappeared, and the pages looked wonderfully clean. In tests, people then took noticeably longer to find what could be pressed, as soon as the weak signs were all that was left.

You don't have to bring the gloss back. It's enough to keep a few promises in the whole app.`,
        labels(
          'row',
          'Color=The action color is only used for things you can press.|Shape=Buttons share one shape, and nothing else has it.|Words=They start with a verb: send, save, book.|Place=The main button is always in the same spot.',
        ),
      ),
    ],
  ),
  1163: lesson(
    [
      page(
        'The law of the big near thing',
        `Try to touch a coin on the other side of the table as fast as you can, and then a plate right next to you. The coin takes longer, and you'll probably miss it once. In 1954, the psychologist Paul Fitts found a formula for this that's still right today, for fingers, mice and even for feet.

It says that the time grows with the distance and shrinks with the size of the target. [[Fitts's law]] is one of the few laws in design that you can really calculate with.`,
        formula('time|=|a:to get going|+|b × log₂(distance ÷ size + 1):how hard it is'),
      ),
      page(
        'Double the size, half the trouble?',
        `Not quite. The formula has a logarithm in it, and so the first few pixels bring the most. Enlarge a small button that's 300 pixels away.`,
        dial('Size of the button', '*8|16|24|44|64|96', (n) => {
          const ms = Math.round(100 + 130 * Math.log2(300 / n + 1))
          return `A button of {} pixels takes about **${ms} milliseconds** to hit with a mouse.${n === 8 ? ' That’s the tiny cross on an ad.' : n === 24 ? ' It’s the smallest size that the accessibility guidelines accept.' : n === 44 ? ' Apple recommends this size for fingers.' : n === 96 ? ' Beyond that, you hardly gain anything.' : ''}`
        }),
      ),
    ],
    [
      page(
        'The four fastest spots on a computer',
        `Throw the mouse to the upper left with your eyes closed, and you'll land in the corner every time. The pointer simply stops there. An edge therefore acts like a target that's endlessly deep, and a corner is stopped by two of them.

That's why macOS keeps its menu bar right at the top edge, and why a button that sits *one* pixel away from the edge gives all of this up. On a touch screen, the trick doesn't work. Fingers don't stop at the glass.`,
        table(
          'Spot, Why it’s quick, Works with/Where the pointer is, No way to go, Mouse/A corner, Stopped twice, Mouse/An edge, Stopped once, Mouse/Under the thumb, No reaching, Touch',
        ),
      ),
      page(
        'Your thumb isn’t a pointer',
        `A mouse pointer ends in a single pixel. A fingertip covers about a centimeter, and it hides what it's pressing. Compare what that does to a list of small links.`,
        flip(
          'For a mouse=Five links, 16 pixels apart. A mouse hits each of them without trouble.',
          'For a thumb=The same five, each in a row of its own that’s 48 pixels high. The whole row can be pressed, not only the word.',
          mock(
            'phone Help',
            'link.tight Delivery\nlink.tight Returns\nlink.tight Payment\nlink.tight Contact\nlink.tight Press',
          ),
          mock(
            'phone Help',
            'row Delivery | :more:\nrule\nrow Returns | :more:\nrule\nrow Payment | :more:\nrule\nrow Contact | :more:',
          ),
        ),
      ),
    ],
    [
      page(
        'Far apart on purpose',
        `Fitts's law works in the other direction, too. If something is meant to be pressed rarely, it may be small and far away. The worst place for “Delete all” is right next to “Save”, in the same size.

Collect the sizes and distances you decide on, so that nobody has to think about them twice.`,
        cheat(
          'Targets',
          'Smallest size: 24 by 24 pixels, or enough empty space around it|For fingers: 44 to 48 pixels|Often used: Near the thumb or the pointer|Dangerous: Away from everything else, and never in the corner|The label: Pressing it counts as pressing the checkbox',
        ),
      ),
    ],
  ),
  1164: lesson(
    [
      page(
        'The menu with 140 dishes',
        `You sit down, hungry, and get a menu as thick as a phone book. Ten minutes later, you order what you always have. Too much choice doesn't make people free. It makes them tired, and tired people take what they know or leave.

How long a decision takes depends on the number of options, but not in a straight line. If you *know* what you want and the options are in order, twice as many cost only a little extra. If they aren't, you have to read them all.`,
        lines('In order:1 1.6 2.3 2.9 3.6|In a mess:1 2 4 8 16', 'Options: 4, 8, 16, 32, 64', 'time'),
      ),
      page(
        'What Hick’s law does and doesn’t say',
        `[[Hick's law]] is often quoted as “fewer buttons are better”. It really describes the best case: you know the options by heart and only have to react. Pick a situation and see whether it fits.`,
        choose('Switching gears|Choosing a font|Finding your name in a list', [
          '{}: it fits. You know all five, and **each doubling** of the options costs about the same extra moment.',
          '{}: it doesn’t. You have to **look at each one**, and with 300 fonts, that takes as long as it sounds.',
          '{}: it depends. **From A to Z**, you jump to the right spot. Unsorted, you read until you find it.',
        ]),
      ),
    ],
    [
      page(
        'Show the first step, hide the rest',
        `A camera app shows one big button. Behind a small symbol are the timer, the grid and the format, and behind those, a page of settings that one person in fifty ever opens. Nothing's been taken away. It's just not all there at once.

This is called [[progressive disclosure]]. It has one condition: people must be able to tell from the outside that there's more, and roughly what.`,
        labels(
          'nest',
          'Settings=For the few who want to change how it works, once.|More tools=Timer, grid, flash. Useful sometimes, and one tap away.|The button=What nearly everybody wants, every time.',
        ),
      ),
      page(
        'Pick for them, but let them change it',
        `Most people never touch a setting. What's chosen from the start, the [[default]], is therefore the most powerful decision on the whole page. See what the same form does with different ones.`,
        flip(
          'Nothing chosen=Four decisions before anything happens. Each one is small, and together they feel like homework.',
          'Chosen well=The usual case is already filled in. Whoever wants something else changes one thing.',
          mock(
            'card',
            'h Print\nradio One side | Both sides\nradio Color | Black\nradio A4 | Letter\nmain.off Print',
          ),
          mock(
            'card',
            'h Print\nradio One side | *Both sides\nradio Color | *Black\nradio A4 | *Letter\nmain Print',
          ),
        ),
      ),
    ],
    [
      page(
        'Whom does the default serve?',
        `A default is a small act of trust. “Both sides” saves paper and suits almost everybody. A box that's already checked and says “Yes, send me offers from partners” only suits the sender. In the EU, that isn't even allowed: silence and boxes checked in advance don't count as consent.

A simple test helps. Imagine explaining the default to the person it's for, face to face. If that's awkward, change it.`,
        balance('good for them', 'good for us', -1),
      ),
    ],
  ),
  1165: lesson(
    [
      page(
        'The elevator button that stays dark',
        `You press the button. No light, no sound. So you press again, harder this time, and then a third time. The elevator had been on its way since the first press, but how were you supposed to know?

Every action needs an answer: *I heard you, this is what's happening, and now it's done.* Without that, people do the only thing left to them. They repeat it. With an elevator, that's harmless. With a payment, it's a second payment.`,
        story(
          'Press=The button moves a little. That takes no time at all, and it says “I heard you”.|Wait=A line of text says what’s going on: “Asking your bank.”|Done=A clear end, with the thing people care about: “Paid. Your seats are 12A and 12B.”',
          (i) =>
            mock(
              'phone Checkout',
              [
                'p 2 tickets, $24.00\ngap\nmain.dim Pay',
                'p 2 tickets, $24.00\ngap\nspin Asking your bank',
                'ok Paid\np.bold Seats 12A and 12B\nlink Show my tickets',
              ][i],
            ),
        ),
      ),
      page(
        'Three limits you can feel',
        `How long may something take? The answer has hardly changed since the 1960s, because it depends on people and not on computers. Go up through the times. The numbers are rules of thumb that Jakob Nielsen made popular in 1993.`,
        dial('The answer takes', '*0.1|1|3|10|30', (n) =>
          n < 1
            ? 'After {} seconds, it feels **instant**, as if you had moved it with your own hand.'
            : n === 1
              ? 'After {} second, you notice the wait, but **your thoughts stay on the task**.'
              : n < 10
                ? 'After {} seconds, you want to see that something’s **going on**.'
                : n === 10
                  ? 'After {} seconds, **attention is gone**. People switch to another window.'
                  : 'After {} seconds, nobody’s watching anymore. **Let them leave** and send word when it’s done.',
        ),
      ),
    ],
    [
      page(
        'The same wait, half as long',
        `Airports know that people complain less if the walk to the baggage belt is longer and the wait at the belt shorter. The minutes stay the same. An occupied minute just feels shorter than an empty one.

Screens can do that, too. Gray outlines in the shape of the coming page make people start looking. A bar with named steps tells them what the time is being spent on. Neither makes the server any faster, and both help.`,
        compare(
          'An empty screen=Is it working? Is it the network? Is it me?',
          'Outlines=You can already see that a list is coming.',
          mock('phone Your trips', 'gap.big\nspin.center \ngap.big'),
          mock('phone Your trips', 'bone 3\nrule\nbone 3\nrule\nbone 2'),
        ),
      ),
      page(
        'Which answer fits?',
        `Not every action deserves a window that has to be closed. The answer should be as big as the event. Go from quiet to loud.`,
        walk(
          'A heart=It fills up. That’s all. A message would be in the way.|A saved note=A small line, “Saved at 9:41”, that nobody has to close.|A deleted letter=A strip at the bottom with “Undo”. It leaves by itself after ten seconds.|A money transfer=A page of its own with the amount, the name and the date, and a way to keep it.',
          (i) =>
            mock(
              'phone',
              [
                'pic\nsigns :heart: Liked',
                'h Shopping list\nlines 2\nquiet Saved at 9:41',
                'row *Ines | 9:41\nrow Tom | 9:20\ngap\ntoast Letter deleted | *Undo',
                'ok Sent\nbig $250.00\np to Ines Roy\nquiet Arrives on Friday\nlink Save as PDF',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where feedback gets lost',
        `When people say “it's broken”, it's often a missing answer. The system did its job, and it kept that to itself. These are the places to check first, and each one takes less than a minute to test on your own screen.`,
        tiles(
          'After a press=Something changes within a tenth of a second.|While it runs=It says what it’s doing, and roughly how long.|When it’s done=A clear end, in the words of the task.|When it fails=What happened, and what to do now.|When nothing’s there=“No messages” looks different from “still loading”.',
        ),
      ),
    ],
  ),
  1166: lesson(
    [
      page(
        'Where did it go?',
        `You delete an email, and the list jumps. Was it the third one or the fourth? If the row shrinks and the others move up, you *see* what happened. No sentence could say it as quickly.

That's the job of motion on a screen: it explains a change. Where something comes from, where it goes, and what belongs to what. A thing that slides in from the right can be pushed back out to the right. Nobody has to learn that.`,
        story(
          'Before=Three letters in a list.|Halfway=The middle one shrinks, and the one below starts to move up.|After=Two letters. You know which one is gone.',
          (i) =>
            mock(
              'phone Inbox',
              [
                'row *Ines | 9:41\nrule\nrow Tom | 9:20\nrule\nrow Dad | 8:55',
                'row *Ines | 9:41\nrule\nrow.tight.faint Tom | 9:20\nrow Dad | 8:55',
                'row *Ines | 9:41\nrule\nrow Dad | 8:55',
              ][i],
            ),
        ),
      ),
      page(
        'How fast is good?',
        `Too slow, and people wait for your decoration. Too fast, and they miss the point of it. Slide through the times and look for the range that most apps use.`,
        dial('Duration', '50|100|200|*300|500|1000', (n) =>
          n < 100
            ? 'In {} milliseconds, it’s over **before you’ve seen it**. You only notice that something’s different.'
            : n <= 200
              ? 'In {} milliseconds, it’s right for **small things**: a switch, a checkmark, a button.'
              : n === 300
                ? 'In {} milliseconds, a **card or a menu** can come in from the side without being in the way.'
                : n === 500
                  ? 'In {} milliseconds, it already feels slow. It’s only fine when something **crosses the whole screen**.'
                  : 'In {} milliseconds, it’s pretty once. **By the tenth time**, you’re drumming your fingers.',
        ),
      ),
    ],
    [
      page(
        'Nothing starts at full speed',
        `A drawer that you push rolls to a stop. A robot arm that moves at one steady speed and then freezes looks strange, since nothing around us does that. The change of speed over time is called [[easing]].

For screens, two rules are enough. What *comes in* starts fast and brakes gently, so that you see early where it's going. What *leaves* may start slowly and speed up, because by then nobody is waiting for it.`,
        runs('Even:1 1 1 1 1|Slow end:4 3 2 1 0|Slow start:0 1 2 3 4', [0, 4]),
      ),
      page(
        'When motion makes people sick',
        `For some people, large movements on a screen cause real dizziness, like reading in a car. Phones and computers have a setting for that, and web pages can ask for it. See what changes.`,
        flip(
          'Motion on=The card slides in from the right across the whole screen, and the background shifts with it.',
          'Less motion=The card simply appears, with a short fade at most. Nothing’s lost, because the card itself carries the message.',
          mock('phone Shop', 'row Rain jacket | $80\nbox\nquiet Sliding in…\np.right In your cart\nend'),
          mock('phone Shop', 'row Rain jacket | $80\nbox\np In your cart\nquiet 1 rain jacket\nend'),
        ),
      ),
    ],
    [
      page(
        'Ask every animation for its job',
        `Go through the moving parts of your app and ask each one what it explains. If the answer is “it looks nice”, that's allowed once per app, at a moment when people are happy anyway. Everything else that has no job gets in line behind the task.`,
        cheat(
          'Motion with a reason',
          'Job: Shows where something came from or went|Duration: 100 to 300 milliseconds, rarely 500|Coming in: Fast at first, then a gentle stop|Leaving: Shorter than coming in|Less motion: Respect the setting, always|Loops: Nothing keeps moving next to a text somebody reads',
        ),
      ),
    ],
  ),
  1167: lesson(
    [
      page(
        'It’s rarely “the user’s fault”',
        `You pour orange juice into your coffee. You knew better, and your hand did it anyway, because the two bottles stood side by side. That's a [[slip]]: right plan, wrong move. It happens to experts more often than to beginners, since they no longer watch their hands.

A [[mistake]] is different. There, the plan was already wrong, for example because somebody thought “Archive” meant “Delete”. Slips need better handles. Mistakes need better explanations.`,
        versus(
          'Slip: Right idea, wrong move; Pressing Send instead of Save; Cure: distance, size, undo',
          'Mistake: Wrong idea, careful move; Archiving to free up space; Cure: clearer words, a preview',
        ),
      ),
      page(
        'Four lines of defense',
        `Good designs don't hope that nobody slips. They're built like a pool: a fence, shallow water, a lifeguard, and a towel. Tap the lines from the outside in.`,
        parts(
          'stack',
          'Make it impossible=A date in the past can’t be picked. A plug only fits one way around.|Make it unlikely=“Delete” sits far away from “Save” and looks different.|Show it before it counts=“This goes to 4,210 people” right above the Send button.|Make it reversible=Undo, a trash can, old versions. This one catches everything that got through.',
        ),
      ),
    ],
    [
      page(
        '“Are you sure?” Always.',
        `The first time you see that question, you read it. The tenth time, your finger is already on “Yes” before the window has fully opened. A question that's nearly always answered the same way trains people not to read it, and on the one day it matters, it's just one more click.

Undo is better on both ends. It costs nothing if everything's fine, and it helps at the very moment people notice their slip, which is *after* it.`,
        columns(
          '1st time:95|3rd time:70|10th time:30|50th time:8',
          '%',
          'How many still read the question. A made-up but typical course',
        ),
      ),
      page(
        'When a question is right',
        `Some things can't be undone: a sent payment, a closed account, a rocket. For those, a question makes sense, if it's rare and if it can't be answered in your sleep. Look at the differences between a lazy one and a good one.`,
        flip(
          'Lazy=“Are you sure?” Sure of what? And does “Cancel” stop the closing, or the account?',
          'Good=It names what will be gone, and the buttons say what they do.',
          mock('card', 'h Are you sure?\nquiet This action cannot be undone.\npair Cancel | *OK'),
          mock(
            'card',
            'h Close your account?\np 312 photos will be deleted on June 30.\nlink Download them first\npair *Keep it | !Close it',
          ),
        ),
      ),
    ],
    [
      page(
        'The false alarm in Hawaii',
        `On a Saturday morning in January 2018, phones all over Hawaii said: “Ballistic missile threat inbound. Seek immediate shelter. This is not a drill.” It took 38 minutes until a second message called it off.

At first, everybody blamed a wrong click. The official report told a different story. The person had misunderstood an exercise and really believed the attack was coming. Still, the design let it happen: tests and real alerts looked alike, one person could send them alone, and nobody had prepared a message to take one back.`,
        steps(
          'A drill begins, and somebody takes it for real|The screen for tests and real alerts looks the same|One person is enough to send it|No message to call it off is ready|38 minutes of fear',
        ),
      ),
    ],
  ),
  1168: lesson(
    [
      page(
        'Two minutes to the train',
        `A ticket machine in a small station. The train leaves in two minutes, three people are waiting behind you, and the machine shows you nine buttons with names like “Zone 2 reduced (D)”. You've got the money. You know where you're going. What you don't have is time to learn how the railroad thinks.

People miss trains because of this screen. Look at it for as long as you'd have.`,
        mock(
          'page Tickets',
          `quiet Select tariff class
tiles Zone 1 (A) | Zone 1-2 (A) | Zone 2 red. (D)
tiles Day S | Day L+ | Group 5
tiles Strip 10 | Bike add-on | Other
row :back: | Lang | Help
quiet Session ends in 0:45`,
        ),
      ),
      page(
        'What goes through your head',
        `Follow one traveler through those two minutes. At every single stop, one of the tools from this unit would have helped.`,
        walk(
          'Which zone is it?=They think of a town, and the machine asks for a zone. The two pictures don’t match.|Is this a button?=“Help” and “Lang” look like labels. Nobody presses them.|Oops=The buttons are close together, and gloves are thick. That was “Group 5”.|Did it work?=The card’s in the slot, and the screen doesn’t change. Pull it out, or wait?|How do I get back?=There’s an arrow. It goes back to the very beginning.',
        ),
      ),
    ],
    [
      page(
        'Ask the way people think',
        `Somebody at a machine has one sentence in mind: “One ticket to Salem, please.” So the machine should start there, with the place. It knows the zones by itself.

Most people go to one of a handful of places, and most travel alone. Put those answers on large buttons and choose “one adult” from the start. Somebody with a dog, a bike and four children still gets what they need, only one step further in.`,
        mock(
          'page Tickets',
          `h Where to? #1
tiles Salem | Airport | Boston
field Another place | Type a name
row 1 adult, one way | Change #2
gap
main Pay $4.50 #3
quiet Next train 9:41, track 2`,
        ),
      ),
      page(
        'The machine talks back',
        `The most frightening part of any machine is the moment after you've put your card in. Choose an answer and imagine it's your card.`,
        choose(
          'Nothing|A spinner|A sentence',
          [
            '{}: after three seconds, people pull the card out. **That cancels the payment.**',
            '{}: something’s going on, but is it about **my** card, and may I take it out?',
            '{}: “Leave your card in. Asking your bank, about 5 seconds.” **Nobody touches it.**',
          ],
          (i) =>
            mock(
              'page Tickets',
              [
                'big Pay $4.50\nquiet Insert card',
                'big Pay $4.50\nspin ',
                'big Leave your card in\nspin Asking your bank, about 5 seconds\nquiet Next train 9:41, track 2',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What the station got for it',
        `The new machine has fewer buttons on its first screen, and it can still do everything the old one could. That's a pattern you'll see again and again: the work didn't disappear, it moved from the traveler to the machine.

If somebody asks you in an interview why your design is better, answer in this order.`,
        steps(
          'Who: a traveler with two minutes and gloves|What they want: one ticket to Salem|What was in the way: zones, tiny buttons, silence|What changed: places first, big targets, a sentence while paying|How you’d know: seconds per ticket, and missed trains',
        ),
      ),
    ],
  ),
}
