import { choose, compare, flip, lesson, page, story, table, walk } from '../../read/model.ts'
import { bars, cells, lines, row, shape, slots, spans, web } from '../../structures/draw.ts'

export default {
  3136: lesson(
    [
      page(
        'Seventy-five cents',
        `In 1986, an astronomer got a job in a computer center in California. The first task was tiny: the monthly bill was off by 75 cents. Somebody had used the computer for nine seconds without paying.

The astronomer could’ve shrugged. Instead, it turned into a hunt of almost a year, across two continents, and at the end, there was a small group in Germany that sold military files to the KGB. All of it came to light because the computer wrote down who used it and for how long. And because somebody *read* it.`,
        shape(
          lines(
            'user       seconds   cents\nanselm         412   3,433\nyara            95     791\n{?}!                {9}!      {75}!',
          ),
          'One line that fits nobody',
        ),
      ),
      page(
        'Which of these lines would help you?',
        `The night book, or [[log]], is for the morning after. Look at four lines through the eyes of somebody who wants to know what happened.`,
        choose('“Error!”|“Login failed”|“Ana, safe, no, 2:15”|“Ana typed 7734”', [
          '{} says that something was wrong. Where, when and for whom? You’ll have to guess.',
          '{} is better. But was it one person who failed a hundred times, or a hundred people who failed once?',
          '{} has everything: who, where, what came of it, and when. You can count such lines and put them in order.',
          '{} says too much. The right code is 7743, so whoever reads this book has the safe open after three tries.',
        ]),
      ),
    ],
    [
      page(
        'The book isn’t in the same room',
        `The first thing a careful thief does is go to the night book and tear out a page. If the book lies in the room that was broken into, that’s easy.

So each line goes somewhere else the moment it’s written, to a computer that can only *receive* lines and never delete any. The thief can be the boss of everything in the kitchen and still can’t reach it. And if the lines from the kitchen suddenly stop, that’s a message, too. Silence is often the first sign.`,
        shape(
          web(
            'kitchen:0:0! office:0:1 doors:0:2 book:2:1=',
            'kitchen>book office>book doors>book',
            '',
            120,
          ),
          'Everybody may write, and nobody may erase',
        ),
      ),
    ],
    [
      page(
        'How much is enough?',
        `If you write down everything, you’ll find nothing. If you write down too little, there’s nothing to find. Try it with one evening.`,
        flip(
          'Everything=Each click, each step, each picture that was loaded. Four million lines a day, a large bill for the storage, and the one that matters is in there somewhere.',
          'What changes something=Logins, also the failed ones. Rights that were given. Data that was taken out. Settings that were changed. A few thousand lines, and you can ask each of them a question.',
          shape(slots('lines=4,000,000!|useful=5|found=after_weeks!', true)),
          shape(slots('lines=3,000=|useful=5|found=in_minutes=', true)),
        ),
      ),
      page(
        'They’re in there longer than you think',
        `How long does it take until somebody notices a break-in? In 2011, a company that investigates such cases counted 416 days, more than a year. By 2023, it was 10. That’s much better, but ten days are a long time if somebody’s reading your mail.

So keep the book for longer than you’d expect, at least a few months. Otherwise, on the day when you finally want to know how it began, exactly that page is gone. But it’s about people, so it can’t be kept forever, either.`,
        shape(
          bars('2011:416! 2023:10=', undefined, 440),
          'Days until somebody noticed. In half of the cases, it took even longer',
        ),
      ),
    ],
  ),
  3137: lesson(
    [
      page(
        'The best alarm in the world',
        `A salesperson sits in the director’s office. “Our alarm is right 99% of the time!” The director is impressed and would like to sign. Samir asks a question that sounds odd: “How many thieves do we have per day?”

Nobody knows exactly. Maybe ten, in 10,000 logins. Then let’s count. The alarm finds all ten. But it’s wrong about one percent of the others, too, and there are 9,990 of them. So it rings a hundred times for nothing. Ninety-nine percent right, and nine out of ten alarms are false.`,
        shape(
          slots('10_thieves=10_alarms!|9,990_others=100_alarms*', true),
          'Who’s behind the next alarm?',
        ),
      ),
      page(
        'The crowd makes the mistakes',
        `The alarm is always the same. Only the number of thieves changes. What does it mean when it rings? Make them rarer.`,
        choose('1,000|100|10|1', [
          'With {} thieves among 10,000, nine of ten alarms are real. Everybody loves this alarm.',
          'With {}, half of them are real. That’s still worth getting up for.',
          'With {}, one in eleven is real. After a week, people sigh when it rings.',
          'With {}, it’s one in a hundred. By now, somebody’s put a pillow over it.',
        ]),
      ),
    ],
    [
      page(
        'It rang, and nobody came',
        `In the fall of 2013, somebody was inside the network of a large American chain of stores. The expensive new alarm noticed it and sent a message. And another one. The people who got it looked at it, decided that it wasn’t important, and went on.

They weren’t lazy. Alarms came all day long, and nearly all of them were for nothing. A few weeks later, the numbers of 40 million credit cards were gone. An alarm that rings too often isn’t an alarm. People call this [[alert fatigue]].`,
        shape(
          row('no no no no no no YES! no no no', '6:it_was_this_one', { from: false }),
          'The same sound, each time',
        ),
      ),
    ],
    [
      page(
        'Three ways out',
        `You can’t order more thieves, and you wouldn’t want to. But you can change what’s being asked, and how loud the answer is.`,
        choose('Two signs|A better crowd|A cheap reaction', [
          '{} have to fit: a strange country *and* a download at night. Each one alone happens all the time. Together, they almost never do.',
          '{} helps, too. Don’t look at all logins, but only at those to the safe. There, thieves are a much larger share.',
          '{} doesn’t wake anybody. The program simply asks for the second factor again. If it was a false alarm, nobody lost more than five seconds.',
        ]),
      ),
      page(
        'Ask for the number that matters',
        `The next time somebody says “99% right,” ask two things. How many of the *alarms* are real? And how many does it ring for each day? If the first answer is below a half, or the second one is above ten, nobody will read them in a month.

It’s the same with medical tests, with filters for mail, and with cameras that are supposed to recognize faces in a train station. If what you’re looking for is rare, the crowd around it makes most of the noise.`,
        table(
          'They say|You ask\nfinds 99% of all thieves|and how many others?\n1% false alarms|one percent of how many?\n100 alarms a day|who reads the hundredth one?',
        ),
      ),
    ],
  ),
  3138: lesson(
    [
      page(
        'You recognize a footstep',
        `After thirty years, Henrike knows each sound of the night. The elevator at six is the baker. The door at eleven is the guest from room 20, who likes to walk. And when it’s *quiet* at six, Henrike gets up and looks.

Nobody has given Henrike a list of dangerous sounds. It’s the other way around: there’s a picture of an ordinary night, and everything that doesn’t fit it stands out. Computers can learn that, too. It’s called [[anomaly detection]].`,
        shape(
          spans('usual:1-2_door= 6-7_baker=|tonight:1-2_door= 3-4_?! ', 8, 'o’clock'),
          'Two odd things: a sound at three, and no baker',
        ),
      ),
      page(
        'What’s normal depends on who you are',
        `The same number can be boring for one person and alarming for another. So one limit for everybody will always be wrong.`,
        choose('600 MB|3 a.m.|a login from Oslo', [
          '{} in a night is an ordinary Tuesday for Hedda, who does the accounts. For Paloma, it’s fifteen times as much as usual.',
          '{} is the middle of the workday for Henrike. For Kaspar, it would be the first time in nine years.',
          'And {}? Romy’s on vacation there and told everybody. An hour ago, though, Romy’s key was used in the kitchen. Nobody can be in both places.',
        ]),
      ),
    ],
    [
      page(
        'Odd isn’t the same as bad',
        `On the last day of the month, Hedda needs twice as much as usual. When there’s a wedding, the kitchen works until four. A new colleague does *everything* for the first time. All of that is unusual, and none of it is a crime.

So an odd night isn’t proof. It’s a reason to look, and the best next step is often a friendly question: “Hi Paloma, was that you last night?” If the answer is no, you’ve found something. If it’s yes, you’ve learned something about normal nights.`,
        shape([
          row('month_end wedding new_colleague', '', { from: false, name: 'Odd, and fine' }),
          row('thief!', '', { from: false, name: 'Odd, and not fine' }),
        ]),
      ),
    ],
    [
      page(
        'The patient thief',
        `If you know how the alarm learns, you can teach it something wrong. All it takes is time. Watch somebody do it.`,
        walk(
          'First week=Paloma’s account usually takes 40 megabytes a night. The thief takes 50. Nobody notices.|Second week=Now 60. The program adjusts: ah, that’s how much Paloma needs these days.|Fourth week=100, then 150. Each step is small, and the picture of “normal” moves along.|Tenth week=Now it’s 600, and the alarm is silent. It was never fooled in one night. It was *raised*.',
          (i) =>
            shape(
              bars(
                [
                  'usual:40= thief:50!',
                  'usual:48= thief:60!',
                  'usual:110= thief:150!',
                  'usual:480= thief:600!',
                ][i],
                undefined,
                620,
              ),
            ),
        ),
      ),
      page(
        'Who’s watching the watchers?',
        `To know that Paloma usually goes home at four, somebody has to write down when Paloma goes home. Such a system knows who’s ill, who’s looking for a new job, and who meets whom for lunch.

That’s a lot of power for a few lines in a program. So agree on rules before it starts: what’s it for, who may look, when is it deleted? People accept an alarm against thieves. They don’t forgive one that was secretly used to count their breaks. In many countries, that’s also the law.`,
        compare(
          ':shield: For this=“Somebody else is using this account.” Kept for 90 days, two people may look, and everybody knows about it.',
          ':eye: Not for this=“Kaspar took 52 minutes for lunch.” Nobody agreed to that.',
        ),
      ),
    ],
  ),
  3139: lesson(
    [
      page(
        'A door with a bell',
        `On the third floor, there’s a door with a sign: “Director’s private archive.” It’s not locked. Behind it, there’s an empty closet, and a small bell that rings at Samir’s. Everybody who works here knows about it. Guests have no reason to be on the third floor.

So when it rings, somebody’s looking for something that isn’t theirs. No statistics, no learning, no false alarms. This is a [[honeypot]]: something that only makes sense for a thief.`,
        shape(
          cells('301 302 303 archive*/201 202 203 204', '', 'third second'),
          'Seven ordinary rooms, and one that only thieves find interesting',
        ),
      ),
      page(
        'What can you use as bait?',
        `It doesn’t have to be a whole computer. Small things often work better, and they cost nothing. Here are four of them.`,
        choose('a file|a guest|a password|a link', [
          'Put {} called “passwords 2027” on the shared drive. Whoever opens it sends you a message.',
          'Add {} who doesn’t exist, with an email address that’s used nowhere else. If mail arrives there, your list has been sold.',
          'Leave {} in an old script. It opens nothing, but the system tells you when somebody tries it, and from where.',
          'Hide {} in a document. As soon as it’s opened, on whatever computer in the world, you get a note.',
        ]),
      ),
    ],
    [
      page(
        'The secret plan that kept them busy',
        `Remember the 75 cents? The astronomer needed the thief to stay on the line for longer, so that the phone company could find out where the call came from. But the thief was always gone after a few minutes.

So the astronomer wrote a whole folder of boring documents about a secret defense network that didn’t exist, with forms, lists and letters. The thief was delighted and read for over an hour. That was long enough. It may have been the first bait of this kind, written in an afternoon, in 1987.`,
        story(
          '75 cents=a thief, but where?|A false folder=the thief stays and reads|One hour=the phone company finds the line',
        ),
      ),
    ],
    [
      page(
        'Bait that doesn’t work',
        `It sounds so easy that people get it wrong. A bait has to be found, and it has to be believed.`,
        flip(
          'Too clever=A whole false hotel with forty rooms. It took three months to build, it’s out of date, and it has a hole through which a thief gets into the real one.',
          'Too quiet=The door has a bell. It rings in a mailbox that nobody has opened since March. Bait without somebody who *comes* is only a strange closet.',
          shape(slots('time=3_months!|upkeep=every_week!|risk=a_new_hole!', true)),
          shape(slots('bell=rang_4_times!|read_by=nobody!', true)),
        ),
      ),
      page(
        'The thief’s problem is now yours, reversed',
        `Usually, you have to do everything right, and the thief needs just one mistake. With bait, it’s the other way around. Now the *thief* has to be right each time. Is this password real? Is this file real? One wrong door, and everybody’s awake.

You don’t need many of them. Five in the right places, next to what’s valuable, and put up with care. Then tell somebody where they are, and write down what happens when one rings.`,
        table(
          'Where|What to put there\nshared drive|a file with a tempting name\nguest list|a guest who doesn’t exist\nan old script|a password that opens nothing\nthe quiet corner of the network|a “printer” that only listens',
        ),
      ),
    ],
  ),
  3140: lesson(
    [
      page(
        'The thermometer in the aquarium',
        `A casino in America had a beautiful aquarium. Its thermometer was on the internet, so that somebody could check if the fish were warm enough. In 2017, a security company reported that 10 gigabytes had left the building through the aquarium. A year later, its boss told the rest: thieves had come in through the thermometer, found the list of the guests who bet the most, and pulled it out the same way.

Nobody wanted the thermometer. It was only the smallest open window. What comes after that is called [[lateral movement]]: from room to room, sideways, until there’s something worth taking.`,
        shape(
          row('thermometer! office! database!', '0:in 2:and_out', { from: false }),
          'Nobody would’ve put these three on one list',
        ),
      ),
      page(
        'Walk along with the thief',
        `The first computer is almost never the one they want. Each room has something that opens the next one. Follow the trail.`,
        walk(
          'The card reader=An old device in the kitchen, never updated. From here, you can see everything else. Why, actually?|Hedda’s computer=It shares a folder with the whole house. Inside, there’s a table with phone numbers and a few passwords.|Samir’s key=Samir repaired something on this computer last week, and the login is still in its memory. Now the thief is Samir.|The guest list=Samir may do everything. So the thief may, too.',
          (i) =>
            shape(
              row(
                [
                  'reader! Hedda Samir guests',
                  'reader~ Hedda! Samir guests',
                  'reader~ Hedda~ Samir! guests',
                  'reader~ Hedda~ Samir~ guests!',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'A ship has more than one wall',
        `Large ships are divided by walls down to the keel. If there’s a hole at the front, the front fills with water, and the rest floats. Nobody builds these walls because they expect a hole. They build them because they can’t rule it out.

In a network, it’s the same idea: the kitchen here, the office there, the guests somewhere else, and a door with a doorman in between. It’s called [[segmentation]]. Between the card reader and the guest list, there should be at least two walls.`,
        shape(
          slots(
            'kitchen=reader! fridge|guests=phones TVs|office=Hedda printer|treasures=guest_list= copies=',
            true,
          ),
          'The water stays in the first chamber',
        ),
      ),
    ],
    [
      page(
        'The keys make the longest jumps',
        `Walls help against walking. They don’t help if somebody has the master key. So where do thieves find keys? In three places, mostly.`,
        choose('in memory|in a file|everywhere the same', [
          'A computer keeps them {} after somebody has logged in. So a person with great rights should never log in on a computer where others read mail.',
          'Somebody saved them {} called “do not delete.” Every thief searches for the word “password” first.',
          'And often they’re {}. If one password fits on forty computers, then it’s really just *one* computer, with forty screens.',
        ]),
      ),
      page(
        'Draw the map before they do',
        `Somebody who works here sees single computers. A thief sees *ways*: from here, I can get there. In that sense, attackers know your network better than you do, because they’ve asked the right question.

So ask it yourself, on a rainy afternoon. Take any computer, and suppose it’s lost. Where can you get to from it in three steps? If the answer is “everywhere,” don’t buy an alarm. Close a few doors first. That big chain of stores was robbed through the company that looked after its air conditioning.`,
        table(
          'Step|What stops it\na forgotten device|know what you have, and update it\na shared network|walls between the departments\na key in memory|a separate computer for repairs\nthe same password|a different one on each machine',
        ),
      ),
    ],
  ),
  3141: lesson(
    [
      page(
        'Everything leaves a trace',
        `Somebody was in the office at night, and the rug’s a little crooked. A cup is warm. Whoever enters a room leaves something and takes something along. People who investigate crimes have known that for a hundred years, and it’s no different in computers.

A door lock, a camera, the Wi-Fi, a file that was “last opened at 2:16.” Each one only knows a small piece and has no idea what it means. Reading these pieces and putting them in order is called [[forensics]].`,
        shape(
          slots('door=2:14_opened|Wi-Fi=2:13_a_phone|safe=2:17_opened*|camera=2:08_red_coat?', true),
          'Four witnesses, and one of them doesn’t fit',
        ),
      ),
      page(
        'Every clock tells its own time',
        `Before you build a story from times, ask each clock how it knows. There are three usual reasons why two clocks disagree.`,
        choose('too slow|another zone|daylight saving', [
          'The camera is {}. It was set once, when it was installed, and loses a minute a month. After a year, it’s eleven minutes behind.',
          'The Wi-Fi uses {}. Many devices write down the time in London, because that never changes. That’s good, as long as you know about it.',
          'Then there’s {}. In one night of the year, half past two happens twice. In another one, it doesn’t happen at all.',
        ]),
      ),
    ],
    [
      page(
        'Find something that everybody saw',
        `How do you set four clocks, days later? You look for a moment that all of them noticed. The lights flickered. The power was gone for a second. Somebody restarted the router, and all devices had to sign in again.

Lay the four diaries next to each other so that this moment is on one line. Now everything before and after it falls into place. Each event in its own diary was right all along. Only the distance between the diaries wasn’t known.`,
        shape(
          spans('doors:3-4+ 7-8|safe:3-4+ 9-10|camera:3-4+ 10-11|Wi-Fi:3-4+ 6-7', 12),
          'One flicker, and four diaries become one',
        ),
      ),
    ],
    [
      page(
        'First copy, then look',
        `Looking changes things. Open a file, and it says “last opened: just now.” The old time is gone. So do it this way.`,
        walk(
          'Hands off=Don’t click around. Write down what you see, or take a photo of the screen.|Memory first=What’s in memory disappears with the power. So copy that first, and the disk after it.|Seal it=Take a fingerprint of the copy, and write it down together with a colleague. Later, you can show that nobody has changed anything.|Only now=Work with the *copy*. If you break something, make a new one. The original stays in the drawer.',
          (i) =>
            shape(
              row(
                ['original* · ·', 'original copy* ·', 'original copy= seal*', 'original= copy* seal='][
                  i
                ],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'What the traces don’t say',
        `“Ana’s key opened the safe at 2:17.” That’s what the book says. It *doesn’t* say that Ana opened it. Keys are borrowed, stolen and left lying around. It’s a small difference in words, and a big one for Ana.

So write down what you know, what you think, and why, in three different columns. And look for something that would prove you wrong. In the case of the red coat, it was a clock that nobody had asked about.`,
        table(
          'We know|We think|What would change our mind?\nAna’s key, 2:17|Ana was there|was the key at the desk?\nred coat, 2:19|somebody left|who else has one?\na phone, 2:13|a guest’s|whose is it?',
        ),
      ),
    ],
  ),
  3142: lesson(
    [
      page(
        'Your hands want to do something',
        `It’s 2:40, and the phone rings. “Somebody’s in the booking system.” Your heart beats faster, and your hands are already on the keyboard. Restart it! Delete it! Write to everybody!

Wait. Most damage in the first hour doesn’t come from the thief. It comes from tired people who do something quickly. Pilots have a list for this moment, and doctors, too. They know everything by heart and still read it out loud, because nobody can think clearly with a pulse of 150.`,
        shape(
          lines(
            '{1}*  Breathe. Who’s with me?\n{2}*  Write down the time.\n{3}*  Stop the bleeding.\n{4}*  Save the traces.\n{5}*  Close the door behind them.',
          ),
          'It hangs next to the phone, and it’s on paper',
        ),
      ),
      page(
        'Three good ideas that go wrong',
        `Each of these feels right at three in the morning, and each of them makes it worse. Look at what happens next.`,
        choose('Restart it|Write to everybody|Change one password', [
          '“{}!” The thief’s program only lived in memory. Now you’ll never know what it did. And ten minutes later, its starter brings it back.',
          '“{}!” The mail system is theirs, too. Now they know that you know, and they delete what they still can.',
          '“{}!” But they’ve got four others, and a door of their own that they built on the first day. First find out where they are, and then close everything *at once*.',
        ]),
      ),
    ],
    [
      page(
        'Roles, even if there are only two of you',
        `One person acts. One person writes everything down, with the time, and asks every ten minutes: “What do we know now? What’s next?” It sounds like too much for two people at night. But the one who’s typing always loses track of time.

And talk outside the house: by phone, or in a chat that isn’t connected to the broken system. Prepare that on a quiet day. At 2:40, it’s hard to find out somebody’s private number.`,
        shape(
          slots(
            'acts=Samir*|writes_it_down=Hedda=|decides_about_money=the_director|calls=a_list_on_paper',
            true,
          ),
          'Four jobs. Two people can share them, but nobody should have all of them',
        ),
      ),
    ],
    [
      page(
        'Who has to know?',
        `At 4:00, it’s quiet again. 1.2 gigabytes are gone, and it was the guest list. Would you rather keep that to yourself?`,
        flip(
          'Say nothing=Maybe nobody will notice. Then the list turns up for sale in June. Now it’s in the newspaper, and the question isn’t “How did it happen?” anymore, but “Why did you hide it?”',
          'Say it=“Somebody has copied names and dates of stay. No card numbers. We’ve closed the hole. This is what you can do.” Unpleasant, for a week. In Europe, the authorities have to hear about it within 72 hours.',
          shape(slots('this_week=quiet=|in_June=everybody_knows!|trust=gone!', true)),
          shape(slots('this_week=many_calls*|in_June=a_story_from_January=|trust=dented', true)),
        ),
      ),
      page(
        'The best meeting of the year',
        `A week later, all of them sit together. The rule for this meeting is: nobody asks *who*. They ask how. How could a card reader reach the guest list? Why did nobody see the first alarm? What would’ve had to be different, so that an ordinary, tired person gets it right?

If you look for somebody to blame, you’ll get silence next time. If you look for the hole, you’ll get honest answers, and a list of things to fix. Then practice the night, once a year, in daylight and with cake.`,
        table(
          'This unit|The line that stays\nthe book|who, what, when, and never the code\nalarms|how many of them are real?\nodd nights|ask, and don’t accuse\nbait|nobody honest opens that door\nwalls|where can I get to from here?\nclocks|find what everybody saw\nthe first hour|stop it, copy it, then clean up',
        ),
      ),
    ],
  ),
}
