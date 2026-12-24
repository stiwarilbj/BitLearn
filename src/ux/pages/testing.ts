import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  branch,
  cheat,
  wire,
  links,
  venn,
  runs,
  table,
  columns,
  compare,
  lengths,
  talk,
  steps,
  ruler,
  mock,
} from '../../read/model.ts'

export default {
  1185: lesson(
    [
      page(
        'Everybody eats salad, they say',
        `Ask people what they'd like to see in the cafeteria, and they say salad. Then look at the cash register: fries. Nobody lied. When we answer questions, we describe the person we'd like to be.

So designers trust what people *do* more than what they *say*, and trust what they say about yesterday more than what they say about next year. “Would you use this?” is a worthless question. “How did you do it last time?” is a good one.`,
        compare(
          'In the survey=“I’d plan my trips a week ahead with that.”',
          'At the bus stop=Buys the ticket with one hand while the bus pulls in.',
          mock('card', 'h Would you plan trips in the app?\nbar 81 | Yes, 81%\nbar 19 | No, 19%'),
          mock(
            'card',
            'h Trips planned last month\nbar 4 | A day or more ahead, 4%\nbar 96 | Just before leaving, 96%',
          ),
        ),
      ),
      page(
        'Four ways to find out',
        `Research methods differ in two things: do you hear what people say or see what they do, and do you learn *how many* or *why*? Tap the four corners.`,
        parts(
          'grid',
          'Survey=What people say, in large numbers. Good for “how satisfied are you?”, bad for “what should we build?”.|Interview=What people say, and why. One hour with one person, mostly listening.|Usage data=What people do, in large numbers. It shows where they leave, and never why.|Watching=What people do, and why. Slow, a little awkward, and nearly always worth it.',
        ),
      ),
    ],
    [
      page(
        'Questions that open doors',
        `A good interview feels like a conversation with a curious guest. You ask for a story, you wait, and you ask “and then?”. The silence after an answer is your best tool, because people like to fill it, often with the thing that matters.

Watch out for questions that already contain their answer. “Isn't it annoying that you have to log in?” will get you a yes from anybody polite.`,
        talk(
          'you: Tell me about the last time you bought a ticket.|rider: Tuesday. I was late, as always.|you: And then?|rider: I opened the app, and it wanted my password. So I ran for the machine.|you: …|rider: Honestly, I always use the machine. I don’t even know my password.',
        ),
      ),
      page(
        'A better question',
        `Turn three bad questions into good ones. What changes each time is that the person can talk about something that really happened.`,
        flip(
          'Before=“Would you use a favorites list?” “Do you like the new menu?” “How often do you check the timetable?”',
          'After=“Show me how you find your usual line.” “What did you look for just now?” “When did you last check the timetable, and why?”',
        ),
      ),
    ],
    [
      page(
        'From a pile of notes to a problem',
        `After five conversations, you have forty notes and no idea what they mean. Put each one on a card, on paper or on a screen, and push the ones together that are about the same thing. After an hour, there are piles, and the piles have names.

Then write down the biggest one as a sentence with a person, a need and a reason. If you can't build three different things from it, it's a solution in disguise.`,
        steps(
          'Forty single notes, one thought on each|Piles of what belongs together|A name for each pile, in people’s own words|One sentence: somebody needs something because something',
        ),
      ),
    ],
  ),
  1186: lesson(
    [
      page(
        'Ugly on purpose',
        `Show somebody a finished-looking design, and they'll talk about the shade of blue. Show them a pencil sketch, and they'll talk about whether the thing makes any sense. People see how much work is in it, and only criticize what still seems open.

So the roughness of a sketch isn't laziness. It's an instruction: *talk to me about the big things.* It has another advantage, too. Nobody falls in love with something that took four minutes.`,
        compare(
          'Four minutes=“Why would I pick the zone first?”',
          'Four days=“Could the button be a bit more teal?”',
          mock('phone ~', 'bone 1\nbox\nquiet place?\nend\nbox\nquiet when?\nend\nbutton go'),
          mock(
            'phone Tickets',
            'pic.low\nh Where to?\nfield Place | Salem\nfield When | Today\nmain Find a ride',
          ),
        ),
      ),
      page(
        'Eight ideas in eight minutes',
        `Your first idea is everybody's first idea. It comes from the apps you used last week. A popular exercise gets you past it: fold a sheet of paper into eight boxes, and fill one per minute. Go through how that feels.`,
        walk(
          'Minutes 1 to 3=The obvious ones. A list, a map, a search box.|Minutes 4 to 6=It gets hard. You start to take things away or turn them around.|Minutes 7 and 8=Silly ideas. “What if there’s no app at all, and people just get on?” Contactless cards at the door are exactly that.',
        ),
      ),
    ],
    [
      page(
        'How real does it have to be?',
        `A [[prototype]] is a thing that lets you find something out before you build it. It should be exactly as real as your question demands, and no more. Paper is enough to learn whether people understand the order of the steps. For the feeling of a swipe, you need a phone.

The most expensive prototype is the finished product. Quite a few teams use it anyway.`,
        ruler(
          '5:paper sketch|60:clickable drawing|480:page with real data|9600:finished product',
          'minutes',
          true,
        ),
      ),
      page(
        'The computer made of paper',
        `You lay a sheet of paper in front of somebody, and they tap on it with a finger. You're the computer: you take the sheet away and put down the next one. It sounds childish, and it works astonishingly well. Watch one round.`,
        walk(
          'Tap=“I’d press here.” They tap on “Buy a ticket”.|Swap=You put down the sheet with the places. Nobody says a word.|Stuck=They look for the way back, and there is none. You note: “no way back from the places”.|Repair=You draw an arrow with a pen. It took five seconds, and the next person already gets the new version.',
          (i) =>
            mock(
              'phone Paper',
              [
                'button.focus Buy a ticket\nbutton Help',
                'button Airport\nbutton Boston\nbutton Salem',
                'button Airport\nbutton Boston\nquiet.center And back?',
                'signs :back:\nbutton Airport\nbutton Boston',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Follow the threads',
        `When you connect your sketches with arrows, the holes become visible. Every button needs a place it leads to, every page needs a way out, and the very end needs a new beginning. This drawing is called a [[user flow]], and it finds mistakes that no beautiful single screen ever shows.`,
        wire(
          'Start:0:0|Choose:1:0|Pay:2:0|Done:2:1|Help:0:1',
          '0<>1 Buy|1<>2 Next|2>3 Pay|0<>4 Help',
          [2],
        ),
      ),
    ],
  ),
  1187: lesson(
    [
      page(
        'The longest twenty minutes of your life',
        `You sit next to somebody who's trying to use your design, and you're not allowed to help. They read the wrong heading. They look at the right button and don't press it. Everything in you wants to say “up there!”. You say nothing, and you write it down.

That's a [[usability test]]. It's the single most useful thing in this whole course, since it shows you in twenty minutes what no meeting could have told you in a month. You need one person, one task and the nerve to keep quiet.`,
        talk(
          'you: Please buy a ticket to the airport for tomorrow at 9. And say out loud what you’re thinking.|test person: Okay. Tickets… is that this? No, those are the old ones.|your notes: “Tickets” is taken for the archive|test person: What would you do here?|you: What would you do if I weren’t here?',
        ),
      ),
      page(
        'Five people are enough. For what?',
        `Jakob Nielsen and Tom Landauer worked out in 1993 that one person runs into about 31 percent of the problems. The second one finds many of the same ones again, and so each additional person brings less that's new.`,
        dial('People', [1, 15, 1], (n) => {
          const p = 100 * (1 - 0.69 ** n)
          return `With {} ${n === 1 ? 'person' : 'people'}, you’ll have seen about **${Math.round(p)}%** of the problems.${n === 1 ? ' Far more than with none.' : n === 5 ? ' That’s where the famous “five” comes from.' : n > 11 ? ' You’re hearing the same things over and over now.' : ''}`
        }),
      ),
    ],
    [
      page(
        'Three times five beats fifteen',
        `If you have fifteen people, don't invite them all at once. Take five, repair what they found, and take the next five. The second group doesn't stumble over the first problems anymore, so it gets to those hidden behind them.

Be careful with the number itself, though. It assumes that each problem is met by a third of all people. In one study that checked this, the first five sometimes found hardly more than a third of the problems. Rare ones need more people, and so do very different groups of users.`,
        runs('All at once:15 - - fix|In rounds:5 fix 5 fix 5 fix', [], true),
      ),
      page(
        'The task makes the test',
        `If the task contains the word on the button, you only test whether people can read. Pick a way of asking.`,
        choose('Word for word|As a story|Without any task', [
          '{}: “Click on *Manage bookings* and choose *Rebook*.” They’ll do it, and you’ll learn **nothing**.',
          '{}: “Your meeting got moved to Thursday. What do you do with your ticket?” Now they have to **find the way** themselves.',
          '{}: “Just look around a bit.” People stroll through it, find everything “quite nice”, and **no problem turns up**.',
        ]),
      ),
    ],
    [
      page(
        'What to say, and what never to say',
        `Begin with the sentence that takes the pressure off: “We're testing the design and not you. You can't do anything wrong here.” After that, less is more.`,
        cheat(
          'Next to a test person',
          'Before: “Say out loud what you’re thinking”|Stuck: Count to ten in your head, then “What are you looking for?”|Asked: “What would you expect?”|Never: “It’s up there”, “Really?” or “Most people see that”|After: “What was the hardest part?”|Notes: What they did, not what you think it means',
        ),
      ),
    ],
  ),
  1188: lesson(
    [
      page(
        'Ten rules on one page',
        `In the 1990s, Jakob Nielsen went through hundreds of problems that had turned up in tests, and boiled them down to ten rules of thumb. They're called [[heuristics]], and they've hardly aged, because they're about people. You've already met nearly all of them in this course under other names.`,
        table(
          'Rule, In plain words/Status, Say what’s going on/Real world, Use people’s words/Freedom, There’s always a way back/Consistency, Same thing gets the same name/Prevention, Make slips hard/Recognition, Show it instead of asking them to remember/Shortcuts, Let regulars go faster/Less, Nothing that distracts/Errors, Say what to do now/Help, Short and right where it’s needed',
        ),
      ),
      page(
        'Play inspector',
        `With the rules in hand, a few people can go through a design without any test person. It takes two hours and finds other things than a test does. Walk through one window the way an inspector would.`,
        walk(
          'First look=“Error 0x41.” That breaks *real world* and *errors*: nobody knows what it means or what to do.|Second look=The only button says OK. That breaks *freedom*, since there’s no way back to the form.|Third look=The form behind it is empty again. *Prevention*: the entries should’ve been kept.|Result=Three findings, each with a rule, a place and an idea for a repair. No “I don’t like it”.',
          (i) =>
            mock(
              'card',
              i < 3
                ? 'alert Error 0x41\nquiet Operation failed.\nbutton OK'
                : 'alert We couldn’t reach your bank.\nquiet Nothing was charged. Your entries are still here.\npair Change card | *Try again',
            ),
        ),
      ),
    ],
    [
      page(
        'Several pairs of eyes',
        `One inspector alone only finds about a third of what's there, and not always the easy part. Somebody else sees other things. That's why three to five people go through the design *separately* and only put their lists together at the end. If they do it together, everyone follows the first person who speaks.`,
        venn('Ana', 'Both', 'Ben', 'lbr'),
      ),
      page(
        'Which one first?',
        `Now there are 40 findings, and time for eight. Weigh each one by how many people run into it, how bad it is, and whether it comes back every time. Choose a finding.`,
        choose('A typo in the footer|Payment fails without a word|The date starts on Sunday', [
          '{}: nearly nobody sees it, and it hurts nobody. **Later**, on a rainy afternoon.',
          '{}: it hits one in twenty people and costs them **money and trust**. Now.',
          '{}: it only bothers people in some countries, but **every single time**. This month.',
        ]),
      ),
    ],
    [
      page(
        'What rules can’t see',
        `An inspection finds what breaks a rule. It can't find that nobody needs the thing, or that people in this clinic use the screen in a way nobody imagined. For that, you still have to go there.

The two methods work best one after the other. First clear away the obvious things with the rules. Then don't waste your five test people on a typo.`,
        versus(
          'Inspection: No test people needed; Finds broken rules; Done in an afternoon',
          'Test: Five real people; Finds what nobody thought of; Convinces the boss',
        ),
      ),
    ],
  ),
  1189: lesson(
    [
      page(
        'Let the visitors decide',
        `Two people in a meeting argue about a button. One wants “Buy now” and the other “Add to cart”. They could go on until lunch, or they could show each version to half of the visitors and count. That's an [[A/B test]].

It has one great strength: all the rest stays the same. The same day, the same weather, the same ad campaign. If B sells more, then it's because of B. Or because of luck, and that's where it gets interesting.`,
        branch('Visitors{half~A: Buy now{5.0% buy};half~B: Add to cart{5.6% buy}}'),
      ),
      page(
        'Is that luck?',
        `Toss a coin ten times and get six heads. Nobody would call the coin crooked. With a thousand tosses and 600 heads, everybody would. It's the same with visitors: small numbers wobble a lot.`,
        dial('Visitors per version', '*100|1000|10000|100000', (n) => {
          const e = 196 * Math.sqrt((2 * 0.05 * 0.95) / n)
          return `With {} visitors each and 5 of 100 buying, luck alone can make a difference of **±${e < 1 ? e.toFixed(1) : e.toFixed(1)} percentage points**.${n === 100 ? ' You could “prove” anything with that.' : n === 1000 ? ' A step from 5.0 to 5.6 is lost in the noise.' : n === 10000 ? ' Now 5.0 against 5.6 is just about visible.' : ' Even small differences show now.'}`
        }),
      ),
    ],
    [
      page(
        'Don’t peek',
        `The test runs for three weeks, and somebody looks every morning. On day four, B is ahead, “significant”, champagne! They stop. In truth, both versions were the same.

The numbers wander up and down like a kite in the wind. If you look often enough, they'll cross the line at some point just by chance. That's why you decide *beforehand* how long to run it, and only judge on that day.`,
        columns(
          'One look at the end:5|A look every day:22',
          '%',
          'How often equal versions produce a “winner”, roughly',
        ),
      ),
      page(
        'What a test can’t tell you',
        `Numbers have a way of ending discussions, even those they know nothing about. Tap four questions and see whether an A/B test is any use.`,
        parts(
          'grid',
          'Which of two texts sells more?=Made for it. Quick, clear, cheap.|Why do people leave?=It says *that* they leave more often with B. For the reason, you have to talk to somebody.|Do people trust us more?=Not within three weeks. It may even show the opposite: tricks sell well, for a while.|What should we build?=No. It can only choose between things you’ve already thought of.',
        ),
      ),
    ],
    [
      page(
        'Write it down before you start',
        `Fill in this card *before* the test starts, and have somebody else sign it. It protects you from the greatest danger, which is yourself on the day the results come in.`,
        cheat(
          'Before the test',
          'We believe: “Add to cart” scares fewer people than “Buy now”|We count: Finished orders, not clicks on the button|We also watch: Returns and calls to support|We need: 30,000 visitors for each version|We stop: On May 21, whatever it looks like before|If nothing happens: Then the text doesn’t matter, and we move on',
        ),
      ),
    ],
  ),
  1190: lesson(
    [
      page(
        '114 buttons that are nearly the same',
        `A company with 200 screens and six teams counts its buttons. The count ends at 114 kinds. Nobody wanted that. Each time, somebody needed a button on a Tuesday afternoon and drew one, close enough to the last.

A [[design system]] ends that. It's a shared box of finished parts with instructions: *this* is our button, this is what it looks like when it's off, and this is when you use it. The boring questions get answered once, and people have their heads free for the interesting ones.`,
        compare(
          'Without=Six teams, six buttons. Each one was made with care.',
          'With=One button. Any improvement reaches all six on the same day.',
          mock('card', 'main Save\nbutton Save\nmain.small Save\nmain.dim Save'),
          mock('card', 'main Save\nmain Send\nmain Pay\nmain Book'),
        ),
      ),
      page(
        'From a number to a page',
        `The parts are stacked. Small ones make larger ones, and what's decided at the bottom carries all the way up. Tap from the bottom to the top.`,
        parts(
          'stack',
          'Page=The checkout. Made of forms and buttons, arranged for one task.|Pattern=A form with a button and a message. Several parts that show up together again and again.|Component=The button, in all of its states, for design *and* as code.|Token=A name for a decision: “action color” is #2457d6. The lowest level, and the most powerful.',
        ),
      ),
    ],
    [
      page(
        'Names instead of numbers',
        `Suppose \`#2457d6\` is written in 300 places. Now the company wants green. Search and replace? But that same blue is also in a chart, where it has to stay.

A [[design token]] is a name for the purpose: \`action-color\`. All buttons use the name, and the chart uses a different one. Then changing the brand takes one line, and dark mode is nothing but a second list with the same names.`,
        links(
          'action-color|danger-color|space-medium',
          'Buttons|Links|Delete|Gaps in forms',
          '0>0|0>1|1>2|2>3',
          'Token|Where it’s used',
        ),
      ),
      page(
        'When to leave the path',
        `A system that allows nothing gets ignored. One that allows everything isn't one. Look at how teams answer someone who says “our button doesn't fit here”.`,
        choose('It fits after all|Others need it, too|Just this once', [
          '{}: most of the time, a look at the instructions helps, and there **already is** a version for it.',
          '{}: then the part gets **extended for everybody**, and the next team finds it in the box.',
          '{}: allowed, but with a **note on why**. If the same note comes up three times, it wasn’t an exception.',
        ]),
      ),
    ],
    [
      page(
        'Start with three parts',
        `Don't build a system for two years. Take the three things that exist most often, usually the button, the input field and the message, and make each one really good, with all its states and in both design and code. Put them to work in one place. The rest grows from what people ask for.

And give it an owner. Without one, it's a museum within a year.`,
        steps(
          'Count what’s there: how many kinds of button?|Pick the best one and give it all its states|Write down when to use it, in two sentences|Put it into one real product|Answer questions, every week',
        ),
      ),
    ],
  ),
  1191: lesson(
    [
      page(
        'Good at the wrong thing',
        `Everything in this course can be turned around. You know how to make people see a button, so you can also make sure that they *don't* see one. You know that nobody changes defaults. You know that tired people press whatever's blue.

Designs that use this against people are called [[dark patterns]], or deceptive patterns. The designer Harry Brignull gave them the name in 2010. They aren't bad design. They're often made with great skill, and that's exactly the problem.`,
        mock(
          'phone Cancel?',
          `h.center We’ll be sad to see you go
quiet.center You’d lose 3 benefits and your free mug.
main Keep my benefits
gap
quiet.faint.center No thanks, I don’t like saving money #1`,
        ),
      ),
      page(
        'Know them by name',
        `Once a trick has a name, you'll find it everywhere. Go through five of them that you've almost certainly met before.`,
        walk(
          'Roach motel=Getting in takes one click, getting out takes a phone call on a weekday.|Shaming=“No, I like paying more.” The way out insults you. Designers call this *confirmshaming*.|Sneaking=At the last step, there’s insurance in the cart that you never put there.|Fake hurry=“Only 2 left!” Reload the page tomorrow. Still two.|Hidden costs=The price goes up with every page, and the real one comes when you’re already tired.',
          (i) =>
            mock(
              'card',
              [
                'main Start now\nquiet.faint To cancel, call Mon to Thu, 9 to 11',
                'main Get 10% off\nquiet.center No, I like paying more',
                'row Flight | $89\nrow Insurance | $24\nrow *Total | *$113',
                'alert Only 2 left! 14 people are looking.\nmain Book now',
                'row Ticket | $40\nrow Service fee | $6\nrow Processing | $4\nrow *Total | *$50',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The bill for the Iliad',
        `Inside Amazon, the way out of a Prime membership reportedly had a nickname: *Iliad*, after the very long poem about a very long war. According to the US consumer protection agency, it took four pages, six clicks and fifteen options, while joining took one or two clicks.

In September 2025, the company agreed to pay 2.5 billion dollars: a billion as a penalty, and 1.5 billion back to about 35 million customers. It didn't admit to doing anything wrong. In the EU, large platforms have been forbidden to use such designs for a while.`,
        lengths(
          'Joining:2|Leaving:6',
          'clicks',
          'As described by the FTC. Six clicks was the shortest way out',
        ),
      ),
      page(
        'Works great, for a month',
        `The bad part is that these tricks *work* in every A/B test, because tests only look at a few weeks. Change how far ahead you look.`,
        choose('This week|This quarter|This year', [
          '{}: fewer people leave. The chart points up, and somebody gets **a bonus**.',
          '{}: calls to support go up, and so do the **refunds** and the angry reviews.',
          '{}: those who fought their way out **never come back**, and they tell their friends. Some of them tell the authorities.',
        ]),
      ),
    ],
    [
      page(
        'Where’s the line?',
        `Persuading people isn't bad. A good photo persuades, and so does an honest reason. The line runs where a design only works *because* somebody misunderstands it, overlooks it or gives up. These questions help, and it's worth asking them out loud.`,
        cheat(
          'Is it fair?',
          'Both ways: Is getting out as easy as getting in?|In the open: Could we show it to the customer and explain why?|With full attention: Would they decide the same if they read everything?|Your parents: Would you be fine with them using it alone?|If someone asks you to: “It’ll cost us more than it brings. May I show you?”',
        ),
      ),
    ],
  ),
  1192: lesson(
    [
      page(
        'It charged me twice',
        `“I pressed Pay, nothing happened, so I pressed again. Now I've paid twice, and I still got a ticket!” The parking app has 41 reviews like this one. The boss suspects a bug in the payment system. The developers look for it, and find nothing: two presses, two payments. It works as built.

This is the last case, and you'll need the whole course for it. It begins like most real projects, with an angry sentence and a wrong suspicion.`,
        mock(
          'phone Parking',
          `field Zone | 4410
field Plate | BLN 512
quiet 2 hours, $6.00
main Pay
gap
quiet.faint.center Processing may take a while.`,
        ),
      ),
      page(
        'From the complaint to the cause',
        `Follow the trail for one week. Each day adds one method from this unit, and the picture changes with each one.`,
        walk(
          'Mon: reviews=41 say “twice”. Of those, 38 mention that “nothing happened”.|Tue: data=After “Pay”, it takes 6 seconds on average. One in nine people presses a second time.|Wed: parking lot=You watch five people. Three hold their phone up into the air, looking for a signal.|Thu: the rules=First rule: say what’s going on. The screen doesn’t change for six seconds.|Fri: a sentence=People at the edge of the network need to know that their payment’s on its way, or they’ll pay again.',
        ),
      ),
    ],
    [
      page(
        'Three layers of repair',
        `The quick fix is to switch off the button after the first press. That's good, but not enough: people without an answer close the app and start over.

So the repair needs three layers. The *screen* answers at once and says what's happening. The *flow* survives a lost connection and shows the open payment again when the app is reopened. And the *system* recognizes a second payment for the same car and time, so that even a slip doesn't cost anything.`,
        mock(
          'phone Parking',
          `h Your payment’s on its way #1
spin Asking your bank, about 6 seconds
quiet You can put your phone away. #2
rule
row BLN 512 | Zone 4410
row Until 11:40 | $6.00
tip This car can’t be charged twice. #3`,
        ),
      ),
      page(
        'Out into the world, one step at a time',
        `You could give the new version to everybody on Monday morning. Or you could sleep well. Go through the release.`,
        walk(
          'Paper=Three sketches of the waiting screen, five people in the parking lot. Two of them wanted to know whether they may walk away. That’s where the second sentence comes from.|One lot=For a week, only zone 4410 has it. If something’s wrong, 300 people notice, and not 90,000.|Half and half=An A/B test for two weeks. What counts: double payments, and calls to support.|Everybody=Double presses fall from 11% to 1%. And the old reviews get an answer, one by one.',
        ),
      ),
    ],
    [
      page(
        'What you can do now',
        `You began with where people look first. By now, you can explain why somebody pays twice, prove it, repair it and check whether it helped. That's the whole job. All of it fits on one card, and the card is the same for a parking app, a hospital and a game.

In the interview guide, five cases are waiting for you, with people who ask back. Take your pencil with you.`,
        cheat(
          'The whole course on one card',
          'Who? A real person, in a real place|What for? Their words, not the database’s|See: One thing first, the rest in groups|Do: Big targets, clear words, an answer for every press|Everyone: In the sun, by keyboard, by ear, in any language|Check: Watch five people, repair, repeat|Fair: As easy to leave as to join',
        ),
      ),
    ],
  ),
}
