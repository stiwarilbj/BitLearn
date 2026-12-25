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
  chips,
  steps,
  balance,
  strip,
  waffle,
  columns,
  compare,
  story,
  lines,
  links,
  mock,
  table,
  talk,
  stack,
  map,
  cloud,
  runs,
  ruler,
  trio,
  hills,
  loop,
} from '../../read/model.ts'

export default {
  1257: lesson(
    [
      page(
        'From a feeling to a claim',
        `“The new checkout feels better.” Nobody can argue with that, and nobody can learn from it. Now try this: “People who've never used our shop will finish the new checkout at least five seconds faster than the old one.”

That sentence can be wrong, and that's exactly what makes it useful. It names the people, the task, the number and the comparison. If you can't imagine a result that would change your mind, you aren't testing. You're collecting applause.`,
        compare(
          'A feeling=“It’s more modern.”',
          'A claim=“New customers finish 5 seconds faster.”',
          chips('better|?'),
          strip('who|what|how much', [0, 1, 2]),
        ),
      ),
      page(
        'What you turn, what you read',
        `An experiment is like a mixing desk. One knob is turned on purpose, some needles are read, and everything else has to stay where it is.`,
        parts(
          'row',
          'You change one thing=The design: old or new. It’s called the *independent variable*.|You measure=Seconds, mistakes, or how hard it felt. These are the *dependent variables*.|The rest stays=Same room, same computer, same words. If something else moves along, you’ll never know what did it.',
        ),
      ),
    ],
    [
      page(
        'The thing you didn’t notice',
        `A team tests the old design on Monday and the new one on Friday. The new one wins. Is it better? On Friday, people were looking forward to the weekend, the network was faster, and the person leading the test had practice.

Something that changes together with your design is called a [[confound]]. It's sneaky, since the numbers look perfect. No calculation can find it afterward. You can only prevent it, by asking before the test: what else is different between the two groups?`,
        links(
          'New design|Friday mood|Faster network',
          'Five seconds less',
          '0>0|1>0|2>0',
          'What changed|The result',
          [0],
        ),
      ),
      page(
        'Same, or by chance',
        `There are two good ways to deal with a difference that you can't get rid of. See where each of them fits.`,
        choose(
          'the computer|the room|who the people are|how they slept',
          [
            'With {}, it’s easy: use the same one for everybody.',
            'With {}, book it for the whole week and close the door.',
            'With {}, you can’t make them equal. Let a coin decide who gets which design, so that both groups get a bit of everything.',
            'With {}, you don’t even know. That’s the beauty of the coin: it also spreads out what you haven’t thought of.',
          ],
          (i) => balance('Keep it equal', 'Leave it to a coin', [-5, -4, 5, 6][i]),
        ),
      ),
    ],
    [
      page(
        'Write it down before you look',
        `When the numbers are in, it's tempting to look around until something nice turns up. Among twenty measurements, one will look exciting by pure chance.

So write down beforehand what you're testing, with how many people, and what would count as a success. Put a date on it and show it to someone. If you discover something else later, great: that's your next question, not your result. Researchers call this [[preregistration]]. It protects you from the person who's easiest to fool, and that's you.`,
        cheat(
          'One page before the test',
          'Claim: What should be better, and by how much?|People: Who, and how many?|Task: The exact words you’ll read out|Measure: One main number|Decide: What will we do if it’s true? And if not?',
        ),
      ),
    ],
  ),
  1258: lesson(
    [
      page(
        'Two groups, or everyone twice?',
        `You want to compare two designs. Either half of the people get the first and half get the second. Or everybody tries both.

The second way needs far fewer people. If somebody is slow at everything, they're slow with both designs, and it cancels out. But there's a catch: whoever tries the second design has already practiced with the first.`,
        table(
          'Way, Good, Watch out/two groups, no practice effect, needs many people/everybody tries both, each person is their own yardstick, the order matters',
        ),
      ),
      page(
        'The second one always wins',
        `Practice isn't the only thing that travels from one round to the next. Go through a session with four designs.`,
        walk(
          'First=New room, new task, cold hands. The first design pays for all of it.|Second=Now they know the task. This one looks better than it is.|Third=Routine. The hands work on their own.|Fourth=Tired and hungry. Now it goes the other way.',
          (i) =>
            columns(
              ['1st:4', '1st:4|2nd:6.5', '1st:4|2nd:6.5|3rd:7.6', '1st:4|2nd:6.5|3rd:7.6|4th:6.2'][i],
              '',
              'Speed in each round. An example.',
            ),
        ),
      ),
    ],
    [
      page(
        'Everyone first, once',
        `The cure is as old as agriculture. When farmers compared seeds, one end of the field was always wetter. So they planted each kind once in every row and once in every column. This is a [[Latin square|latin square]].

With people, rows are persons and columns are rounds. Each design is first for a quarter of them, second for a quarter, and so on. Practice is still there, but now it helps all designs equally. In a good square, each design also follows every other one equally often.`,
        table('Person, 1st, 2nd, 3rd, 4th/1, A, B, D, C/2, B, C, A, D/3, C, D, B, A/4, D, A, C, B'),
      ),
      page(
        'When once is all you get',
        `Sometimes it makes no sense to give one person both designs, because the first one spoils the second. Compare these two questions.`,
        flip(
          'Which keyboard is faster?=Everybody can type on both, in changing order. After a break, the first one is nearly forgotten.',
          'Which introduction explains it better?=Whoever has understood it once can’t un-understand it. Here you need two groups, and more people.',
          loop('Try A|Break|Try B|Compare'),
          links(
            'Group 1|Group 2',
            'Introduction A|Introduction B',
            '0>0|1>1',
            'Each person|Sees only one',
          ),
        ),
      ),
    ],
    [
      page(
        'Plan the numbers around it',
        `A square with four rows only works if every row is used equally often. So invite 8, 12 or 16 people, and not 10. If somebody doesn't show up, replace that person with the same order.

And write the order on a sheet of paper before the first one arrives. In the middle of a busy day, everyone is sure that they'll remember, and nobody does.`,
        cheat(
          'Order without tears',
          'Two designs: Half start with A, half with B|Three or four: Use a Latin square|People: A multiple of the number of rows|Break: Two minutes between designs|Practice: One round that doesn’t count',
        ),
      ),
    ],
  ),
  1259: lesson(
    [
      page(
        'Why results jump',
        `Ask ten people to fill in a form. One needs 20 seconds, another needs 50. Take ten others, and the average moves, although the form is the same.

So the result of a study is never *the* number. It's one card from a large deck. A second study, just as carefully done, would have given another one. With few people, the cards are far apart, and it's a mistake to bet your product on a single one.`,
        cloud('1 5 1|2.2 7 1|3.1 3.4 1|4.2 6 1|5.4 2.2 2|6.3 8.2 2|7.4 4.9 2|8.5 6.6 2|5 5 1|7 2.9 2'),
      ),
      page(
        'Four times the people, half the blur',
        `How much does it jump? That depends on how different people are, and on how many you ask. But the number helps less than you'd hope.`,
        dial(
          'People',
          '4|*16|64|256',
          (n) =>
            `With {} people, the average is good to within about **${(12 / Math.sqrt(n)).toFixed(n > 100 ? 2 : 1).replace('.75', '.8')} seconds**. ${n === 4 ? 'You could just as well roll dice.' : n === 16 ? 'Enough for a large difference.' : n === 64 ? 'Four times the people for half the blur.' : 'And again four times as many. It gets expensive.'}`,
          (n) =>
            hills(
              `Average:5:${(4.4 / Math.sqrt(n) + 0.25).toFixed(2)}|One person:5:2.4`,
              'faster|slower',
            ),
        ),
      ),
    ],
    [
      page(
        'Show the blur',
        `“The new design saves 3 seconds” sounds certain. “It saves 3 seconds, give or take 4” is honest, and it changes the meeting. The range around the result is called a [[confidence interval]].

Read it like this: values inside fit your data well, and values outside don't. If zero is inside, then “no difference at all” still fits. That doesn't mean there's none. It only means that your study was too small to tell.`,
        ruler('-1:low end|0:none|3:your result|7:high end', ' s'),
      ),
      page(
        'How many are enough?',
        `There's no single right number for every study. It depends on what you want to find out, so start with your question.`,
        choose(
          'what goes wrong|which one is clearly faster|a difference of 2%',
          [
            'To see {}, watch 5 to 8 people. The third one already shows you the worst problems.',
            'To know {}, plan with 20 to 70. At the field’s largest conference, the most common number was only 12.',
            'To measure {}, you need tens of thousands. That’s work for a live test on a website.',
          ],
          (i) =>
            columns('What:6|Which:45|How much:100', '', 'People (the last one goes through the roof)'),
        ),
      ),
    ],
    [
      page(
        'The danger of small studies',
        `A small study finds a difference only if it looks huge, by luck. If it looks small, it stays in a drawer. So whatever gets told in the end is too good to be true, and the next team wonders why it doesn't work for them.

Two things help. Decide on the number of people *before* you start, and don't stop early because it looks nice right now. And report what you found even if it's nothing. A “no” saves somebody else two weeks.`,
        story(
          ':copy: Ten small studies=All test the same small effect.|:flame: One looks huge=By luck. It’s shown to everybody.|:folder: Nine look like nothing=They stay in a drawer.|:ask: The next team=“Why doesn’t it work for us?”',
        ),
      ),
    ],
  ),
  1260: lesson(
    [
      page(
        'Imagine that nothing is going on',
        `Eight people used the old design, eight others the new one. The new group was 3.8 seconds faster on average. Skeptics say: “That's just luck. You had the quicker people.”

Take them seriously. Suppose the design makes no difference. Then each person would have needed the same time in the other group, too. The labels “old” and “new” mean nothing, and you may hand them out again as you like. So do it, a thousand times, and look at how large the difference gets.`,
        links('31|27|28|24', 'Old|New', '0>1|1>0|2>0|3>1', 'Times|Shuffled labels'),
      ),
      page(
        'What the shuffle tells you',
        `After a thousand shuffles, you have a hill of differences that came from pure luck. Where does the real one lie?`,
        dial(
          'Real',
          '1|2|*4|6',
          (g) =>
            `A real difference of {} seconds is reached by luck in about ${{ 1: '34%', 2: '19%', 4: '3%', 6: '0.1%' }[g]} of all shuffles. ${g === 1 ? 'Nothing special at all.' : g === 2 ? 'Quite possible. Better ask more people.' : g === 4 ? 'Hard to explain by luck.' : 'Luck would need a miracle.'}`,
          (g) =>
            hills(
              'By luck:5:1.35|Yours:' + (5 + g * 0.65).toFixed(1) + ':0.12',
              'old is faster|new is faster',
              5 + g * 0.65,
            ),
        ),
      ),
    ],
    [
      page(
        'The famous p',
        `That share has a name: the [[p-value]]. If luck reaches your result in 3% of the shuffles, p is 0.03. By custom, people call a result “significant” below 0.05. There's nothing magic about that line. It's a habit from the 1920s.

And be careful with the sentence that follows. It is *not* “with 97% certainty, the new design is better”. It's only “if there were no difference, a result like this would be rare”. That's a smaller claim, and it's the only one you've earned.`,
        versus(
          'p is: how rare this would be by luck; if nothing were going on',
          'p isn’t: the chance that you’re right; or how large the effect is',
        ),
      ),
      page(
        'Significant isn’t important',
        `Two teams present their results on the same day. Look at what each of them has found, and which one you'd act on.`,
        flip(
          'Team 1=“Highly significant, p below 0.001!” They had 200,000 visitors, and the new page is 0.02 seconds faster.',
          'Team 2=“Not significant, p = 0.08.” They had 12 people, and the new form saves about 40 seconds.',
          balance('Certain', 'Matters', -6),
          balance('Certain', 'Matters', 5),
        ),
      ),
    ],
    [
      page(
        'Three numbers instead of a star',
        `So never write only “significant”. Say how large the difference is, how sure you are, and what it means in real life: “The new form saves about 40 seconds. Anything from nothing to 80 would fit our data. With 300 forms a day, 40 seconds add up to three hours of work.”

Now everyone can decide whether it's worth it, including people who've never heard of p. And look at the raw data first, always. One person who fell asleep can turn an average upside down.`,
        cheat(
          'How to say it',
          'Size: “40 seconds faster”|Range: “Between 0 and 80”|Meaning: “Three hours of work a day”|Who: “12 people, all from our office”|Never: “It’s proven”',
        ),
      ),
    ],
  ),
  1261: lesson(
    [
      page(
        'People leave tracks',
        `Every visit to a website leaves a trail: which page, when, what next. Nobody has to remember anything, nobody tries to be polite, and it's there for thousands of people.

It's like footprints in the snow. You see where somebody walked, where they stopped, and where they turned around. You don't see *why* they stopped. Maybe they were lost. Maybe the view was beautiful.`,
        map(
          'start:1:8.6|books:4:8.8|rules:7:7.8|help:4.6:6|account:2:3.8|loans:5.6:2.4|renew:8.8:1.2',
          'start>books|books>rules|rules>help|help>account|account>loans|loans>renew',
        ),
      ),
      page(
        'Signs of trouble',
        `Raw logs are millions of dull lines. But a few patterns stand out once you know them, and they're worth looking for.`,
        parts(
          'row',
          'A long pause=Half a minute on a page with two buttons. Somebody is thinking hard, or making tea.|Back and forth=Page, back, page, back. The titles promise the wrong things.|Rage clicks=Five clicks in a second on the same spot. It looks like a button and isn’t.|The search box=Whoever searches for “renew” didn’t find it in the menu. And you learn their word for it.',
        ),
      ),
    ],
    [
      page(
        'A number for being lost',
        `Pauline Smith suggested one in 1996. Compare three counts: the pages somebody opened, how many of them were different ones, and how many it would have taken on the straight way.

If all three are equal, the [[lostness]] is 0. Each detour and each repeat makes it larger. Below 0.4, people hardly notice their detours. Above 0.5, they usually say that they were lost. It isn't perfect, but it's a fair way to compare two menus.`,
        columns('Straight way:4|Different pages:6|All pages:9', '', 'This visit has a lostness of 0.47'),
      ),
      page(
        'What, but not why',
        `Here’s a real kind of finding: 40% of visitors leave on the page with the shipping costs. Compare what different people make of it.`,
        choose(
          'marketing|the programmers|somebody who asked',
          [
            '“Shipping is too expensive”, says {}. So they lower the price, and nothing changes.',
            '“The page loads too slowly”, say {}. They make it twice as fast, and nothing changes.',
            '“I only wanted to know how much it costs”, heard {} from five customers. They were never going to buy that day.',
          ],
          (i) =>
            talk(
              [
                'marketing: It’s the price!|log: 40% leave here',
                'programmers: It’s the speed!|log: 40% leave here',
                'researcher: Why did you leave?|customer: I was only looking',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two halves of the truth',
        `Logs tell you what thousands of people do, and nothing about their reasons. Watching five people tells you the reasons, and nothing about how common they are. Together, they're strong.

A good rhythm goes like this. The log shows *where* something is odd. You watch a few people right there, and understand it. You change it, and the log shows whether it helped. Then it starts over.`,
        loop('The log shows where|Watch five people there|Change something|The log shows if it helped'),
      ),
    ],
  ),
  1262: lesson(
    [
      page(
        'Fast isn’t the same as good',
        `A team is proud: the new form takes 20 seconds instead of 30. Then somebody counts the wrong addresses. There are twice as many, and each one costs a phone call.

People can always trade one for the other. Tell them to hurry, and they get faster and sloppier. Tell them to take care, and they slow down. So a time without the number of mistakes means nothing. This is the [[speed–accuracy trade-off]], and it's hiding in nearly every study.`,
        lines('Mistakes:9 5.4 3.4 2.3 1.7 1.4 1.2', 'time per form', 'mistakes'),
      ),
      page(
        'Three things worth measuring',
        `The international standard for usability names three, and they really are different. One design can win in one of them and lose in another.`,
        parts(
          'row',
          'Does it work?=Did they finish, and was the result right? Without this, the rest is irrelevant.|What does it cost?=Time, steps, and how tired they are afterward.|How was it?=Would they do it again? Some things are quick and hated. Others are slow and loved.',
        ),
      ),
    ],
    [
      page(
        'Ask about the effort, right away',
        `Two people finish in 30 seconds without a mistake. One hums a song, and the other has wet hands. The stopwatch can't tell them apart, and tomorrow, only one of them will come back.

So ask, directly after the task: “How hard was that, from 1 to 7?” One question is enough. NASA has a longer version for pilots, with six scales, such as how hurried and how frustrated they felt. Ask right away, because an hour later, people remember only the end.`,
        cheat(
          'After each task',
          'One question: How hard was that? 1 to 7|When: Right away, before you talk|Words: The same for everybody|Compare: With the other design, not with a wish|Listen: “Easy”, said after a loud sigh',
        ),
      ),
      page(
        'Liked, and slower',
        `What people like and what helps them can be two different things. In experiments, some even preferred the version that slowed them down, because it looked more impressive.`,
        flip(
          'What they say=“The 3D chart is great!” Eight of ten choose it.',
          'What they do=With the plain bars, they read the values faster and more precisely.',
          waffle('3D chart:80|Plain bars:20'),
          columns('3D chart:14|Plain bars:8', ' s', 'Time to read a value. An example.'),
        ),
      ),
    ],
    [
      page(
        'Don’t mix it into one number',
        `Bosses love a single score. You take time, mistakes and happiness, multiply here, add there, and get 74. Is that good? Nobody knows, and nobody can see what went down when it went up.

Leave the three next to each other. And decide beforehand which one matters most for *this* thing. For an emergency call, it's mistakes. For a form that everyone fills in once, it's finishing. For a game, it's joy, and then the slowest version may be the best.`,
        table(
          'Thing, Comes first, May suffer/emergency call, no mistakes, beauty/tax form, finishing, speed/checkout till, speed, joy/game, joy, speed',
        ),
      ),
    ],
  ),
  1263: lesson(
    [
      page(
        'Behind each row, a person',
        `In January 2012, a social network changed what 689,003 people saw. Some got fewer happy posts, and some got fewer sad ones, to see if moods are contagious. The effect was tiny. The outrage in 2014 wasn't: nobody had been asked.

It was probably legal, thanks to a sentence in the terms of use. It still broke something. If you study people, you owe them a few things, and the first one is that they know.`,
        columns('Knew about it:0|Took part:689', ' thousand', ''),
      ),
      page(
        'A real yes',
        `[[Informed consent]] isn't a form that somebody signs. It's something that has to happen in their head. Look at what it takes.`,
        walk(
          'They know=What you’ll do, what you’ll record, who will see it, and for how long. In words that a friend would use.|They can say no=Without losing money, a grade or a job. “Do you mind?”, asked by the boss, isn’t a question.|They can stop=At any time, without a reason. And what you’ve recorded so far gets deleted if they want.',
          (i) => stack('They can stop|They can say no|They know', 2 - i),
        ),
      ),
    ],
    [
      page(
        'Names aren’t the problem',
        `“The data is anonymous. We've deleted the names.” In 2000, Latanya Sweeney looked at the American census. She found that zip code, date of birth and sex are enough to single out 87% of all people. A later study came to 63%. Either way, it's most of us.

Each detail is harmless. Together, they're a fingerprint. And whoever knows you a little, like a neighbor, a colleague or an ex, already has half of them.`,
        trio('Zip code|Birthday|Sex', 'You'),
      ),
      page(
        'Hide in a crowd',
        `One idea to protect people: make the data coarser until everybody looks like at least a few others. If five people share the same row, it's called *5-anonymous*. See what it costs.`,
        dial(
          'Group',
          '1|*3|5|20',
          (k) =>
            `Groups of at least {}: ${k === 1 ? 'everything is exact, and everybody can be found.' : k === 3 ? 'ages in steps of ten years. Still useful.' : k === 5 ? 'only a decade and a region. Many questions can’t be answered anymore.' : '“An adult from the north”. Safe, and nearly worthless.'}`,
          (k) => balance('Protected', 'Useful', { 1: 6, 3: 1, 5: -2, 20: -6 }[k]!),
        ),
      ),
    ],
    [
      page(
        'The best protection is not having it',
        `Even a crowd can give you away. If all five people in your group gave the same answer, one look is enough. And data that's harmless today can be combined with something that leaks next year.

So start at the other end. Which question do you want to answer, and what's the least you need for it? Do you need the date of birth, or just “over 65”? The video, or only the time? What you never collected can't be lost, stolen or subpoenaed.`,
        cheat(
          'Before you collect anything',
          'Need: Which question does this answer?|Less: An age group instead of a birthday|Apart: Names in one file, answers in another|End: A date on which it’s deleted|Ask: Would I want this for my family?',
        ),
      ),
    ],
  ),
  1264: lesson(
    [
      page(
        'A city buys 400 machines',
        `A city wants new ticket machines, 400 of them, for the next fifteen years. Two companies have built one. Machine A asks where you want to go. Machine B shows all the tickets at once. Both companies have a study that proves that theirs is better.

You have three weeks and a small team. Whatever you recommend, a few hundred thousand people will stand in front of it, many of them in a hurry, some with a stroller, and some who can't read the language.`,
        compare(
          'Machine A=First the destination, then the ticket.',
          'Machine B=All tickets on one screen.',
          mock('card', 'h Where to?\nfield To | Main St'),
          mock('card', 'h Tickets\ncells Single | Day | Week\ncells Child | Group | Bike'),
        ),
      ),
      page(
        'What do you need to know?',
        `“Which one is better?” is really four questions in one. Go through them, because each of them needs a different kind of study.`,
        parts(
          'row',
          'Why?=Where do people get stuck, and what were they thinking? Watch a few and listen.|How much?=Is it two seconds or twenty? Count, with enough people and in a fair order.|For real?=At a station it’s loud, cold and crowded, and the train leaves in three minutes.|For whom?=An average can hide that it doesn’t work at all for one person in ten.',
        ),
      ),
    ],
    [
      page(
        'What the companies’ studies show',
        `Machine A was tested by people who'd already used one at work. Machine B won a survey: “Which looks more modern?” Neither is a lie, and neither helps you.

This is how you read any study, including your own. Who took part? What did they do? What was it compared with? And who paid for it? It takes five minutes, and it often answers the question of whether to read on.`,
        table(
          'Ask, Company A, Company B/Who?, their own staff, people online/Did what?, bought a ticket, looked at a photo/Against what?, last year’s model, nothing/Who paid?, company A, company B',
        ),
      ),
      page(
        'Put the methods together',
        `Three weeks are enough for several small studies instead of a single large one. Follow a plan that answers all four questions.`,
        walk(
          'Week 1=Watch six people at each machine. You find out that nobody understands the word “zone”.|Week 2=Test 40 people in the lab, half of them with A first. A is four seconds faster, give or take three.|Week 2, too=Invite people who use a wheelchair, who see poorly, or who have just arrived in the country. B can’t be used with a screen reader.|Week 3=Two machines at a real station, for a few days. In sunlight, nobody can read B.',
          (i) =>
            runs(
              'Watch:w w - - - -|Lab:- - l l - -|Everyone:- - e e - -|Station:- - - - s s',
              [
                [0, 1],
                [2, 3],
                [2, 3],
                [4, 5],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Say what you know, and what you don’t',
        `“We recommend machine A. On average, it saves four seconds, and it can be used by people who can't see the screen. We're sure about the second point and fairly sure about the first. The word *zone* has to go. We haven't tested it in winter.”

A recommendation like this is short, and it's honest about its gaps. That's not a weakness. The next team will find its holes anyway, and they'll trust you more if you've already marked them on the map.`,
        steps(
          'What we recommend|What it’s based on, with numbers|How sure we are, point by point|What has to change first|What we don’t know yet',
        ),
      ),
    ],
  ),
}
