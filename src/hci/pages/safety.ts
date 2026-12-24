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
  waffle,
  columns,
  compare,
  tiles,
  lines,
  links,
  loop,
  machine,
  mock,
  slices,
  table,
  talk,
  ruler,
  react,
  lanes,
  stack,
} from '../../read/model.ts'

export default {
  1241: lesson(
    [
      page(
        '“Human error” explains nothing',
        `A nurse pumps in the wrong dose, a pilot sets the wrong number, an accountant pays a bill twice. The report says “human error”, somebody gets a talk, and the same thing happens again next year to someone else.

People make mistakes all the time, and mostly the same ones. So an error is a clue about the design. The useful question isn't “who?” but “what made this easy to get wrong?”`,
        loop(
          'Something goes wrong|“Human error”|Somebody is sent to a training|Nothing about the machine changes',
        ),
      ),
      page(
        'Three kinds, three moments',
        `James Reason sorted errors by the moment when they happen. Follow one person who wants to mail a contract to a customer.`,
        walk(
          'A mistake=The plan itself is wrong. They believe that “Reply” goes to one person. It goes to forty.|A lapse=The plan is right, and a part of it gets lost. The mail goes out without the attachment.|A slip=The plan is right, and the hand misses. The finger lands on the name one line below.',
          (i) => strip('plan|keep in mind|do', [i]),
        ),
      ),
    ],
    [
      page(
        'Each one needs its own cure',
        `A [[slip]] happens to people who know exactly what they're doing, and experts have more of them, since they're fast and think of other things. No training will help. Space, a different shape or an undo button will.

A [[lapse]] needs a reminder at the right moment. And a [[mistake]] needs a better picture of what's going on, before anything is pressed. If you mix them up, you'll spend a lot of money on courses for people whose finger was just a little too wide.`,
        links(
          'The finger misses|A step is lost|The idea is wrong',
          'Space, shape, undo|A timely reminder|A better picture',
          '0>0|1>1|2>2',
          'The error|What helps',
        ),
      ),
      page(
        'The four classic slips',
        `Slips come in a few patterns, and you've probably met all of them this month. Each pattern has a cause of its own.`,
        parts(
          'row',
          'The neighbor=You wanted “Archive” and got “Delete”, because they’re side by side.|The habit=You drive to work on a Saturday, although you wanted to go to the lake.|The mix-up=You put the milk in the cupboard and the cereal in the fridge.|The wrong mode=You type a whole sentence with Caps Lock on.',
        ),
      ),
    ],
    [
      page(
        'Expect it, and make it cheap',
        `You'll never get the number of errors to zero. What you can do is choose what an error costs. If a wrong click can be undone, it's a shrug. If it can't, it's a phone call with a lawyer.

So look at your screens from the other side. Suppose each button will be pressed by accident once a week. Which of those accidents would be a catastrophe? Start there, and leave the rest in peace.`,
        table(
          'Pressed by accident, What it costs, So/Archive, nothing, leave it/Send, a red face, hold it for ten seconds/Delete everything, years of photos, a trash can for 30 days/Launch, more than money, two people',
        ),
      ),
    ],
  ),
  1242: lesson(
    [
      page(
        'Minus 3.3 or 3,300?',
        `On a January evening in 1992, an airliner was on its way down to Strasbourg. The crew probably wanted a gentle descent of 3.3 degrees. The autopilot had two ways to descend, by angle or by speed, and the same knob was used for both. In the other one, the same digits mean 3,300 feet per minute, which is about four times as steep.

The plane hit a mountain, and 87 people died. It was never proven beyond doubt. Afterward, the display was changed to show the speed with four digits.`,
        compare(
          'Angle=“−3.3” means 3.3 degrees down.',
          'Speed=“−33” means 3,300 feet per minute down.',
          mock('card.dark', 'big −3.3\np FPA'),
          mock('card.dark', 'big −33\np V/S'),
        ),
      ),
      page(
        'What a mode is',
        `Whenever the same action does different things, the machine has modes. Go through a few you know, and notice how they tell you which one is on.`,
        choose(
          'Caps Lock|a TV remote|a camera|a text editor',
          [
            'With {}, a small light far away from your eyes shows it. You notice when you look at what you’ve typed.',
            'With {}, one button says TV and another says AUX. Nothing on the remote shows which was pressed last.',
            'With {}, you see it on the screen all the time: “Video”. That works.',
            'With {}, the cursor changes its shape between adding and overwriting. It’s easy to miss, but it’s where you look.',
          ],
          (i) => balance('Hidden', 'In sight', [-6, -9, 9, 3][i]),
        ),
      ),
    ],
    [
      page(
        'Draw the machine',
        `There's a simple tool for this, and it fits on a napkin. Draw a circle for each mode and an arrow for each button. This is a [[state diagram]], and it answers questions that no screenshot can.

Is there a mode without a way out? Does the same button sometimes save and sometimes throw away? How many presses is it back to the start? You can see the answer, or let a program find it. Real devices have been sold with dead ends that anybody could have found with a pencil.`,
        links('Time|Alarm|Set hour', 'Time|Alarm|Set hour', '0>1|1>2|2>2', 'Now|After pressing A', [2]),
      ),
      page(
        'Four ways to deal with modes',
        `The best mode is the one you don't have. If you do need some, there's an order to try things in.`,
        walk(
          'Get rid of it=Two knobs for two jobs. Nobody can confuse what’s in two places.|Hold it down=The Shift key is a mode that ends when you let go. You can’t forget it, because your finger feels it.|Say it where people look=Not in a corner, but at the cursor, or in the number itself.|Always the same way out=One button that leads home from everywhere. The Home button on early phones was loved for this.',
          (i) => stack('No mode|A mode you hold|A mode you see|A way out', i),
        ),
      ),
    ],
    [
      page(
        'Automatic changes are the worst',
        `Modes that you switch yourself are bad enough. Now imagine that the machine changes them on its own because a limit was reached or a sensor failed. You're still acting on the old picture, and nothing told you that it's no longer true.

In cockpits, the question “What's it doing now?” became famous for a reason. If a system changes its mode, it has to say so, in words, and at the place where the person is looking.`,
        talk(
          'autopilot: Now holding the speed, no longer the angle.|pilot: Why?|autopilot: The engine is at its limit.|pilot: All right. I have control.',
        ),
      ),
    ],
  ),
  1243: lesson(
    [
      page(
        'It’s never just one thing',
        `Read any accident report, and you'll find a chain. The label was hard to read, *and* the pharmacy was short of staff, *and* the second nurse was called away, *and* the alarm had been silent since Tuesday. Each of these happens every week without consequences. On one day, they all happen together.

James Reason drew it as slices of Swiss cheese. Each layer of protection has holes, and most of the time the next slice covers them.`,
        slices('Label|Pharmacy|Second person|Alarm', -1),
      ),
      page(
        'Multiply, and be careful',
        `If each layer stops nine out of ten problems, how many get through? With layers that don't know about each other, you can simply multiply.`,
        dial(
          'Layers',
          '1|2|*3|4',
          (n) =>
            `With {} ${n === 1 ? 'layer' : 'layers'}, **1 in ${(10 ** n).toLocaleString('en-US')}** problems gets through. ${n === 1 ? 'In a large hospital, that’s several a day.' : n === 2 ? 'Better, though still far too many.' : n === 3 ? 'That sounds safe, as long as they fail independently.' : 'On paper. In reality, it’s never that good.'}`,
          (n) => slices(['One', 'Two', 'Three', 'Four'].slice(0, n).join('|'), -1),
        ),
      ),
    ],
    [
      page(
        'When the holes know each other',
        `The calculation above assumes that the layers fail for different reasons. Often they don't. If the whole team is on a double shift, the doctor writes less clearly, the pharmacist reads less carefully, *and* the nurse checks less closely. If the power goes out, the pump, the monitor and the alarm all go silent.

This is called a [[common cause]]. It's the reason why a fifth layer of the same kind helps so little, and why a rested team can help more than any device.`,
        lanes('Night shift|Doctor|Pharmacy|Nurse', '0>1 tired|0>2 tired|0>3 tired|3 Nobody notices'),
      ),
      page(
        'Holes behind the holes',
        `Some holes open in a second, when somebody presses the wrong key. Others have been there for years. Look at both kinds in the same accident.`,
        flip(
          'On the day=A nurse types 28.8 instead of 1.2. A colleague checks and nods.',
          'Years before=The label shows both numbers. The pump accepts any. The calculator lies in a drawer. Buying decided by price.',
          chips('28.8|1.2', [0]),
          steps(
            'The label shows both numbers|The pump accepts any number|Nobody tested it with nurses|The cheapest offer won',
          ),
        ),
      ),
    ],
    [
      page(
        'Look for the hole that’s easiest to close',
        `After an accident, everyone looks at the last slice, since that's where a person stood. But closing any of the holes would have been enough. So take the one that's easiest to close for good. That's usually far away from the person, in a label, a default or a purchase order.

And collect the near misses. For each accident, there are dozens of times when the last slice held. Those are free lessons, if nobody gets punished for telling them.`,
        cheat(
          'After something went wrong',
          'Ask: What made it easy?|List: Every layer that should have caught it|Shared: What weakened several of them at once?|Fix: The hole that stays closed by itself|Thank: Whoever reports a near miss',
        ),
      ),
    ],
  ),
  1244: lesson(
    [
      page(
        'Four days in four hours',
        `In 2006, a cancer patient in Canada got a pump with a drug that was meant to last four days. Two nurses worked out the rate, one with a calculator and one on paper. The result should have been 1.2 milliliters per hour. The pump was set to 28.8, which is the amount for a whole day.

It was empty after four hours, and the patient died. Both numbers were on the label. The pump accepted the wrong one without a word, because to a pump, every number looks fine.`,
        columns('Ordered:1.2|Typed in:28.8', ' mL/h', '24 times as fast'),
      ),
      page(
        'What a slip does to a number',
        `With numbers, small slips can have large effects. Take a dose of 2.5 and see what a single wrong key does to it.`,
        choose(
          'misses the point|presses it twice|adds a zero|hits the key next to it',
          [
            'Somebody who {} gets **25**: ten times too much, from one key that didn’t click.',
            'Somebody who {} gets “2..5”. What happens now depends on the pump. Some read 2, some 2.5, and some 0.',
            'Somebody who {} gets **2.50**, which is harmless, or **25.0**, which isn’t. It depends on the place.',
            'Somebody who {} gets **2.6** or **3.5**. A small mistake, for once.',
          ],
          (i) => strip(['2|–|5', '2|.|.|5', '2|5|.|0', '2|.|6'][i], [[1], [2], [3], [2]][i]),
        ),
      ),
    ],
    [
      page(
        'The machine that said nothing',
        `Harold Thimbleby and Paul Cairns looked at how devices deal with numbers that aren't numbers, like “2..5” or “.5.”. Many made something up without telling anyone. The researchers calculated that simply refusing such entries, and saying so, would cut the ten-fold errors about in half.

It's the cheapest safety measure in this course: a few lines of code. The keys stay the same, the nurses need no training, and nothing gets slower.`,
        compare(
          'Guesses=It turns “2..5” into 2 and starts.',
          'Asks=It stays red until the number makes sense.',
          mock('card.dark', 'big 2\np Running'),
          mock('card.dark', 'big 2..5\np Not a number. Again, please'),
        ),
      ),
      page(
        'Digits or arrows?',
        `Some pumps have no number keys. You hold an arrow until the number is right. Compare what each of them makes easy to get wrong.`,
        flip(
          'Number keys=Fast, and people look at the keys, not at the display. Errors are rare and huge.',
          'Arrows=Slow, and people watch the number the whole time, since they have to know when to stop. Errors are more frequent and small.',
          columns('Seconds:2.6|Ten times off:12', '', 'Per entry, and per 1,000 entries. An example.'),
          columns('Seconds:6.4|Ten times off:2.5', '', 'Per entry, and per 1,000 entries. An example.'),
        ),
      ),
    ],
    [
      page(
        'Give the number a meaning',
        `A rate of 28.8 says nothing to a tired person at four in the morning. “This bag will be empty at 8 am today. It's ordered for four days” says everything. The pump knew both. It has the volume, the rate and the clock.

So don't only check whether a number is allowed. Turn it into something people can judge: a time of day, a comparison with yesterday, or a picture of how full the bag will be. People are bad at checking digits, and good at noticing nonsense.`,
        mock(
          'card',
          'h 28.8 mL per hour\nalert Empty today at 8 am. Ordered for 4 days\nbar *100 | 4 hours\nbar.dim 100 | 96 hours\nbutton Change the rate',
        ),
      ),
    ],
  ),
  1245: lesson(
    [
      page(
        'The ironies of automation',
        `In 1983, Lisanne Bainbridge wrote a short paper that engineers still quote. The idea goes like this. We automate the easy part of a job, because it's the part we understand. What's left for the person is to watch, and to step in when something unusual happens.

So the person gets the two tasks people are worst at: staying alert while nothing happens, and doing something difficult without practice. And the better the machine works, the worse both of them get.`,
        loop(
          'The machine gets better|People step in less often|They lose practice and stop watching|The emergency finds them unprepared',
        ),
      ),
      page(
        '“Take over now”',
        `A car drives itself on the highway, and the driver reads. A broken-down truck appears. Follow the seconds after the beep.`,
        walk(
          'Look up=The eyes leave the book. That takes about a second.|Grab=Hands on the wheel after two seconds. From the outside, the person is now driving.|Understand=Where am I? What’s in front of me, what’s next to me? This takes much longer than the hands.|Act=Brake, or change lanes? Only now does anybody really drive.',
          (i) =>
            react(
              [
                'Look:900:eyes',
                'Look:900:eyes|Grab:1100:hands',
                'Look:900:eyes|Grab:1100:hands|Understand:4000:mind',
                'Look:900:eyes|Grab:1100:hands|Understand:4000:mind|Act:600:feet',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Averages hide the danger',
        `Alexander Eriksson and Neville Stanton had people take over from an automated car in a simulator, without any time pressure. The quickest needed 1.9 seconds. The slowest needed 25.7.

If you design for the one in the middle, half of the drivers are too late. The person who counts is the one at the far end: the one who was asleep, who has a coffee in the hand, or who can't see why the car is beeping. For safety, you look at the tail of a distribution, not at its middle.`,
        ruler('1.9:quickest|6:roughly the middle|25.7:slowest', ' s'),
      ),
      page(
        'How much should it do?',
        `Automation isn't simply on or off. There are official levels in between, and the ones in the middle are the trickiest.`,
        dial(
          'Level',
          '0|2|*3|4',
          (l) =>
            `At level {}, ${l === 0 ? 'the person drives, and the car warns at most. Clear for both.' : l === 2 ? 'the car steers and brakes, and the person has to watch *all the time*. That’s exactly what people can’t do for long.' : l === 3 ? 'the person may look away but has to be back within seconds when asked. This is where the handover problem lives.' : 'the car handles its area alone. If it gets stuck, it stops at the side and waits. Clear for both again.'}`,
          (l) => balance('Person', 'Car', { 0: -9, 2: 2, 3: 5, 4: 9 }[l]!),
        ),
      ),
    ],
    [
      page(
        'Keep people in the loop',
        `What helps isn't more beeping. Let the machine show what it sees and how sure it is, all the time and not only in an emergency. Let it hand over early, and say why: “Construction in 30 seconds” gives people something to look for. And let people do the job themselves every now and then, so that their hands remember.

This isn't only about cars. It's just as true for a program that sorts résumés, a pump that adjusts itself, and an assistant that writes code.`,
        tiles(
          ':ruler: Show how sure it is=A calm sign that turns uneasy in time.|:calendar: Early, with a reason=“Construction in 30 seconds.”|:undo: Practice=Now and then, people do it themselves.',
        ),
      ),
    ],
  ),
  1246: lesson(
    [
      page(
        'The card in the machine',
        `You wanted money, and now you're holding it. In your head, the visit is over, and your feet start walking. The card is still in the machine.

It isn't stupidity. As soon as we reach a goal, the mind drops everything that belonged to it, and small steps that come afterward fall with it. The original on the copier, the gas cap on the roof, the attachment after “Best regards”. It's called a [[post-completion error]].`,
        strip('card in|PIN|amount|money!|card back', [3]),
      ),
      page(
        'Change the order, not the people',
        `Banks tried stickers and beeps, and people still forgot. Then many of them simply swapped two steps. Compare the two conversations.`,
        flip(
          'Money first=The goal is reached, and the card is left over. Thousands of cards a year stay behind.',
          'Card first=“Please take your card to get your money.” Nobody walks away without the thing they came for.',
          lanes('You|Machine', '0>1 PIN and amount|1>0 $100|0 Done!|1>0x Your card…'),
          lanes('You|Machine', '0>1 PIN and amount|1>0 Your card|0 Not done yet|1>0 $100'),
        ),
      ),
    ],
    [
      page(
        'Locks that make sense',
        `A microwave doesn't run while its door is open. A car won't leave “Park” until your foot is on the brake. You don't need to remember anything, since the wrong order just isn't possible. Don Norman calls these [[forcing functions|forcing function]].

They're strong medicine. Use them where forgetting is dangerous, and where the step makes sense to everyone. If a lock seems pointless, people will tape it over, prop the door open, and be proud of it.`,
        links(
          'Open the door|Start driving|Get the money',
          'Oven turns off|Foot on the brake|Card is out',
          '0>0|1>1|2>2',
          'You want to…|…only with this',
        ),
      ),
      page(
        'Checklists work, sometimes',
        `In 2009, eight hospitals tried a checklist with 19 points before and after each operation. Deaths fell from 1.5 to 0.8%. Then a whole Canadian province introduced it by order.`,
        flip(
          'Eight hospitals=They chose it, adapted it and talked it through with the teams.',
          'A hundred and one=It was required. Nearly everyone ticked the boxes, and nothing measurable changed.',
          columns('Before:1.5|After:0.8', '%', 'Patients who died'),
          columns('Before:0.71|After:0.65', '%', 'Patients who died. The difference could be chance.'),
        ),
      ),
    ],
    [
      page(
        'What makes a good checklist',
        `A checklist doesn't replace knowledge. It catches the few steps that good people forget on a busy day. So it's short, it comes at a natural pause, and it contains the killers, not the obvious.

Its best effect isn't on the paper at all. For one minute, everybody in the room says their name and what worries them. The silent nurse has spoken once, and will find it easier to say “wait” later. If a list is only ticked, that's gone, and so is its effect.`,
        cheat(
          'A checklist that gets used',
          'Short: Five to nine points, one minute|When: At a pause that’s there anyway|What: Steps that are deadly and often forgotten|How: Read aloud by one, answered by another|Test: With real people, and change it',
        ),
      ),
    ],
  ),
  1247: lesson(
    [
      page(
        'People aren’t the weakest link',
        `Security experts like to say that users are the weakest link. Look at what we ask of them: check every link before a click, read each warning, remember forty passwords. If someone did all that, they wouldn't get any work done.

Most warnings are false alarms, and nothing bad ever happened after clicking them away. So ignoring them is a sensible habit that works 999 times out of 1,000. The last time is expensive, and it looks exactly like the others.`,
        waffle('Harmless:99|Not harmless:1'),
      ),
      page(
        'Who reads the questions?',
        `When people installed Android apps in 2012, they were shown a list of permissions first. Researchers watched what they did with it.`,
        choose(
          'looked at the list|understood it',
          [
            'Only 17 of 100 people {} during the installation. The others wanted the app, and the list was in the way.',
            'Just 3 of 100 people {} well enough to answer three questions about it.',
          ],
          (i) => waffle(['Looked:17|Did not:83', 'Understood:3|Did not:97'][i]),
        ),
      ),
    ],
    [
      page(
        'The brain stops looking first',
        `Bonnie Anderson and her colleagues showed people warnings while a scanner recorded their brains. The visual areas reacted strongly to the first one. At the second showing, the response had already dropped, and it kept falling. People weren't careless. Their eyes had been told that there was nothing new.

When the warning changed its look each time, the reaction lasted longer. That's a useful trick for the rare serious case. But if you use it for everything, you've only made the noise more colorful.`,
        lines(
          'Same look:10 5.5 4.2 3.4 3 2.8|New look each time:10 8.4 7.6 7 6.6 6.3',
          'times seen',
          'reaction',
        ),
      ),
      page(
        'Ask at the right moment',
        `Today, phones ask when the app needs something, not before. The same question gets a much better answer. Look at the three ways.`,
        walk(
          'All at once, in advance=Seven permissions for an app you haven’t even seen. Yes to everything, or no app.|At the moment=You press the microphone, and it asks for the microphone. Now the question makes sense.|Not at all=You choose one photo in the system’s own window, and the app gets that photo and nothing else. No question needed.',
          (i) =>
            mock(
              'phone',
              [
                'h This app needs\nrow Camera\nrow Contacts\nrow Location\nmain Accept all',
                'field Message:\nbutton Speak\nalert Use the microphone?',
                'h Choose a photo\npic\nmain Send this one',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Make the safe way the easy way',
        `The best security is the kind that nobody has to think about. Browsers now encrypt nearly every page on their own. Phones encrypt themselves with the screen lock. Updates install at night. No one took a course for it.

So if you catch yourself writing a warning, stop for a moment. Can the system decide it alone? Can it be made harmless, or undone? Only if the answer is no each time do you need a person. Then tell them three things: what could happen, how likely it is, and what to do.`,
        steps(
          'Can the system decide on its own?|Can the damage be undone?|If not: say what could happen, in plain words|Offer the safe way as the big button',
        ),
      ),
    ],
  ),
  1248: lesson(
    [
      page(
        'A gray box next to the bed',
        `An infusion pump pushes medicine into a vein, drop by drop, for hours or days. A nurse sets one up in about two minutes, between two other patients, sometimes at night. There are dozens of models, and each one works differently.

You've seen what can go wrong. Now you're on the team that builds the next model. You can't fix everything, since each change costs time and money. So the first job is to find out which dangers matter the most.`,
        machine('Bag, rate, volume', 'The pump', 'Drops, for four days'),
      ),
      page(
        'Rate every danger',
        `Engineers use a table for that. Each danger gets three numbers from 1 to 10, and multiplying them gives its risk. See what the three mean.`,
        parts(
          'row',
          'How bad?=1 is a nuisance and 10 is a death. The design can rarely change this number.|How often?=1 is once in the life of the pump and 10 is every day. Better keys and better defaults lower it.|How unseen?=1 means that somebody notices at once. 10 means that nobody will. It’s the forgotten number, and often the cheapest to improve.',
        ),
      ),
    ],
    [
      page(
        'One night with the pump',
        `Numbers come from watching. A person from your team spent a night on the ward and wrote down everything that nearly went wrong.

None of these made it into any statistics. Each one was noticed by somebody, just in time. That's why it's worth being there at night: the reports only know the holes that lined up.`,
        table(
          'Time, What happened, Noticed by/22:10, 25 typed instead of 2.5, at once/1:40, alarm silenced and forgotten, the patient’s neighbor/3:15, bag for bed 4 at bed 14, the wristband/5:50, battery at 3%, luck',
        ),
      ),
      page(
        'Which fix would you trust?',
        `Not all changes are equally strong. People who work on safety sort them by how much they depend on somebody paying attention.`,
        dial(
          'Rank',
          '1|2|*3|4',
          (r) =>
            `Rank {}: ${r === 1 ? '**training and warnings**. Everything depends on people. It fades within months.' : r === 2 ? '**rules and double checks**. Better, as long as there’s time for them.' : r === 3 ? '**reminders and limits in the machine**. It speaks up on its own, at the right moment.' : '**making it impossible**. The clamp closes when the door opens. It doesn’t need anybody.'}`,
          (r) =>
            stack(
              'Make it impossible|Limits and reminders|Rules and checks|Training and warnings',
              4 - r,
            ),
        ),
      ),
    ],
    [
      page(
        'Then try to break it',
        `When the new pump is ready, don't ask nurses whether they like it. Give them a normal order, a phone that rings, a patient who asks something, and a drug whose name looks like another one. Then watch their hands.

Authorities require tests like this for medical devices, with real users and with the tasks that can kill. If somebody makes a dangerous error, it isn't their fault. It's the reason why you did the test.`,
        cheat(
          'Before it goes to a ward',
          'People: Real nurses, after a real shift|Tasks: The dangerous ones, not the common ones|Noise: Phone, visitors, bad light|Count: Errors and near misses|Then: Change the pump, not the manual',
        ),
      ),
    ],
  ),
}
