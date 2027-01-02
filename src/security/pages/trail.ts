import { choose, compare, flip, lesson, page, story, table, walk } from '../../read/model.ts'
import {
  bars,
  cells,
  curve,
  lines,
  plane,
  row,
  shape,
  slots,
  spans,
  web,
} from '../../structures/draw.ts'

export default {
  3143: lesson(
    [
      page(
        'You didn’t tell anybody',
        `You take the tram to work, buy a coffee, look something up on a map, and get groceries on the way home. Nobody asked you anything, and you didn’t sign anything.

Still, there are notes about this day. The tram gate has written down when you passed, the bank has your coffee, the phone company knows which antenna was closest. None of them is spying on you. They need it for the bill, or to find mistakes, or because nobody ever switched it off. This is your [[data trail]].`,
        shape(
          spans(
            'tram:8-9_gate= 17-18_gate=|bank:9-10_coffee*|phone:7-20_antennas|store:18-19_bread*',
            24,
            'o’clock',
          ),
          'Four diaries about one day, and you haven’t written in any of them',
        ),
      ),
      page(
        'Said, done, guessed',
        `Not everything in such a file comes from you directly. Three kinds of knowledge are in there, and the last one is strange.`,
        choose('What you say|What you do|What they guess', [
          '{} is the smallest part: your name, your birthday, the address for the package. You know about it because you typed it.',
          '{} is much more: when you get up, how long you look at a picture, where you hesitate. You’ve seen none of it, and it’s all true.',
          '{} is the strangest part. “Will probably move soon.” “Is probably expecting a child.” You never said it, and sometimes it isn’t even right.',
        ]),
      ),
    ],
    [
      page(
        'The store knew it first',
        `In 2012, a newspaper described how a large American chain of stores looked for pregnant customers. They tend to buy certain things: lotion without perfume, then vitamins, then large bags of cotton balls. About 25 products were enough for a guess, including the month of the birth.

None of these products is a secret. You can talk about cotton balls with anybody. It’s the *pattern* that talks. So “I’ve got nothing to hide” misses the point, because you don’t know what the single pieces add up to.`,
        shape(
          row('lotion vitamins cotton baby!', '3:nobody_said_that', { from: false }),
          'Three ordinary things and one conclusion',
        ),
      ),
    ],
    [
      page(
        'Who buys a list?',
        `Most people have never heard of the companies that trade in such lists. They’re called [[data broker]]s. Follow one line from hand to hand.`,
        walk(
          'Collect=An app for the weather knows where you are. A game knows when you’re bored. Both sell what they have.|Put together=The broker gets a thousand such lists. The same email or the same phone appears in many of them, and with that, they can be joined.|Sort=“Young parents.” “Worried about money.” “Likes expensive dogs.” One American broker had 3,000 such labels for nearly every adult in the country.|Sell=Shops buy it for advertising. But insurers, landlords and people with bad intentions can buy it, too.',
          (i) =>
            shape(
              row(
                [
                  'apps* broker labels buyers',
                  'apps~ broker* labels buyers',
                  'apps~ broker~ labels! buyers',
                  'apps~ broker~ labels~ buyers!',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'You may ask',
        `In Europe, every company has to tell you what it knows about you, for free and within a month. You write a mail with one sentence: “Please send me all the data you have about me.” California and a growing number of other places have similar laws.

Try it once with a company that you’ve used for years. Most people expect a page. They get a folder. Afterward, you can have mistakes corrected and, in many cases, have everything deleted.`,
        table(
          'You may say|And then\nShow me|they send you everything they have\nFix it|they have to correct mistakes\nDelete it|unless a law says they must keep it\nStop it|no more advertising, from that day on',
        ),
      ),
    ],
  ),
  3144: lesson(
    [
      page(
        'Nobody read your letter',
        `“We don’t listen to phone calls,” says the company. “We only keep who called whom, when, and for how long.” That sounds harmless. Look at four lines from such a list.

A call to a doctor for women, 20 minutes. Then the mother, 50 minutes. Then a number that wasn’t called for two years. Then the doctor again. You don’t need a single word of it. This is [[metadata]]: data *about* the message, and not the message itself.`,
        shape(
          lines(
            '09:10  a doctor            20 min\n09:41  {Mom}*                50 min\n19:05  {not for 2 years}!    1 min\n19:20  a doctor             6 min',
          ),
          'Without a word, and you already have a feeling about it',
        ),
      ),
      page(
        'The outside of the envelope',
        `Each message has an outside. Somebody has to read it, or it wouldn’t arrive. Often, that’s enough to tell a story. Try three.`,
        choose('A letter|An email|A photo', [
          '{} shows who it’s for, where it was mailed, and on which day. The mail carrier needs to know that.',
          '{} shows even more: both addresses, the time to the second, the size, and often the subject line.',
          '{} has it on the inside. The file knows the camera, the time, and often the exact place. In 2012, somebody in hiding was found because of such a photo in a magazine.',
        ]),
      ),
    ],
    [
      page(
        'Words lie, and habits don’t',
        `In words, you can lie or use a code. With metadata, that’s hard. You sleep at some point. You call the people you love more often than others. When a small company suddenly exchanges calls with a large one every night, something’s being sold.

There’s another reason why agencies and companies like it. A computer doesn’t have to understand language for it. It can count, and it can do that for a whole country at once. Listening to all calls would take millions of people.`,
        compare(
          ':quote: The content=Needs somebody who listens, knows the language and gets the joke.',
          ':table: The outside=Time, from, to, how long. It fits into a table, for 80 million people, and the table is sorted in an hour.',
        ),
      ),
    ],
    [
      page(
        'Can you hide the envelope, too?',
        `Encrypting the letter is easy by now. The envelope is harder, because somebody has to deliver it. There are ideas, though.`,
        flip(
          'With a lock only=The content is safe. The company in the middle still sees that Ana wrote to Ben at 2:14, and that the answer came after nine seconds.',
          'With the envelope inside=The sender’s name is inside the locked part, so the company only sees: something for Ben. Some messengers do that. But it still knows when Ben’s online.',
          shape(slots('words=locked=|from=Ana!|to=Ben!|when=2:14!', true)),
          shape(slots('words=locked=|from=hidden=|to=Ben!|when=2:14!', true)),
        ),
      ),
      page(
        'The silversmith in the middle',
        `In 1775, there were several clubs in Boston that wanted to get rid of the king. We still have their lists of members. In 2013, a sociologist put them into a computer, only who was in which club, and asked who connects the most people.

One name came out far on top: Paul Revere, a silversmith, and the one who rode through the night to warn the others. Every child in America knows that name. The king’s people could’ve found it with a table and an afternoon, without reading anything.`,
        shape(
          web(
            'a:0:0 b:0:2 c:1:0 Revere:2:1* d:3:0 e:4:1 f:3:2',
            'a-c b-Revere c-Revere Revere-d Revere-f d-e f-e',
            '',
            130,
          ),
          'Somebody always sits in the middle',
        ),
      ),
    ],
  ),
  3145: lesson(
    [
      page(
        'The boots that follow you',
        `You look at a pair of hiking boots. You don’t buy them. An hour later, they’re next to an article about the elections. In the evening, they’re waiting for you beside a recipe for soup.

The newspaper and the recipe page don’t know each other. But both have rented out a corner of their pages to the same ad company. That company is there whenever you turn a page, and it recognizes you each time. It’s called a [[third party]], because it’s neither you nor the website you wanted to visit.`,
        shape(
          web('boots:0:0 news:1:0 soup:2:0 ads:1:1!', 'boots>ads news>ads soup>ads', '', 120),
          'Three pages, and the same visitor behind all of them',
        ),
      ),
      page(
        'How a cookie becomes a tracker',
        `A cookie is a small note that a website leaves with your browser. That’s a good thing at first. Then strangers join in.`,
        walk(
          'For the cart=In 1994, somebody at a browser company needed a way for a shop to remember what’s in your cart. So the browser keeps a note: “visitor 4711.”|For one shop=The note only goes back to the shop that wrote it. The newspaper never gets to see it.|The trick=But a page can contain a picture from somewhere else. The browser fetches it *there*, and there, it can get a note, too.|Everywhere=If the same picture is on ten thousand pages, then the same company gets its own note back ten thousand times. Nobody broke a rule.',
          (i) =>
            shape(
              row(
                ['shop* note', 'shop= note= news', 'page picture* ads!', 'page page page ads!'][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'As small as a grain of dust',
        `The picture doesn’t have to show anything. Often, it’s one single dot, as white as the page, so that nobody sees it. What counts is that your browser asks for it, because the question contains everything: which page, when, from where, and the note.

The same dot is in many emails, by the way. That’s how a shop knows that you opened its newsletter at 11:40 at night. It’s called a [[tracking pixel]]. Mail programs that don’t load pictures by themselves protect you from it.`,
        shape(
          lines(
            'GET {/dot.gif}*\nfrom-page: {clinic.example/sleep}!\ncookie:    {visitor-4711}!\ntime:      23:40',
          ),
          'One dot, and everything that’s told along with it',
        ),
      ),
    ],
    [
      page(
        'What browsers do about it',
        `For twenty years, all notes were in a single jar. Then the browsers began to change that, each in its own way.`,
        choose('One jar|No jar for strangers|Many jars', [
          '{} for everybody is the old way. The ad company gets the same note back everywhere. Most browsers could still do this in 2018.',
          '{} means: pictures from elsewhere don’t get a note at all. That’s safe, but a few things stop working, such as the payment window inside a shop.',
          '{}, one for each website. The ad company can leave a note, but on the next page, it finds an empty jar. Nearly everything works, and nobody can follow you.',
        ]),
      ),
      page(
        'They found another way',
        `If notes don’t work anymore, something else can be the label. Your email address, for example. You type it into the shop, into the newspaper and into the game. All three send it on to the same company, scrambled so that it looks harmless. But the same address always gives the same scramble.

So jars are only half of the answer. The other half is to give away fewer labels yourself. And then there’s a third kind of label that you can’t leave at home. It’s the next lesson.`,
        table(
          'The label|What helps\na note in the browser|one jar per website\na link with a number at the end|browsers cut it off\nyour email address|a different one for each shop\nhow your browser looks|next lesson',
        ),
      ),
    ],
  ),
  3146: lesson(
    [
      page(
        'Twenty questions',
        `Think of a person, anywhere in the world. I may ask questions that you answer with yes or no. Each good question cuts the number of people in half. After 10 questions, 8 billion have become 8 million. After 33, there’s one left.

So 33 answers are enough to pick anybody out of all humans. Information of this kind is counted in [[bit]]s. Your birthday alone is worth more than 8 of them. Your browser gives away about 18, without being asked for your name.`,
        shape(
          slots('after_10=8_million|after_20=7,600|after_30=7|after_33=you!', true),
          'Each question takes away half of those who are left',
        ),
      ),
      page(
        'Small things that nobody hides',
        `A website needs some of these to look right on your screen. None of them is a secret. Together, they’re a face.`,
        choose('your fonts|a circle|your settings', [
          'A page can find out {} by measuring how wide a word becomes. If you’ve ever installed a program for design, you have some that hardly anybody else has.',
          'A page can ask your computer to draw {} and then look at the edges. Different graphics chips round a little differently. You don’t see it, but a program does.',
          'Even {} against tracking can be rare. For years, there was a switch called “Do not track.” Hardly anybody listened to it, but it was one more feature to recognize you by.',
        ]),
      ),
    ],
    [
      page(
        'Nearly half a million faces',
        `In 2010, people who fight for privacy put a page online and asked everybody to visit it. It looked at each browser and compared it with all the others. After 470,161 visits, the result was: 84 out of 100 were *unique*. Nobody else looked exactly the same.

A study from 2018 counted only about a third. Phones are more alike than computers, and browsers have learned a few things. But if you’re in that third, it doesn’t comfort you. This kind of recognition is called [[fingerprinting]].`,
        shape(
          bars('2010:84! 2018:34*', undefined, 100),
          'How many out of 100 had a face that nobody else had',
        ),
      ),
    ],
    [
      page(
        'Wear the same coat as everybody else',
        `There are two ways to hide. One works better than you’d think, and the other one worse. Look at both of them.`,
        flip(
          'Change all the time=Your browser claims to be a different one each day. But nobody has a phone with 64 processors and a font from 1993. You’re now the one person in the city with a false beard.',
          'Look like the rest=Everybody who uses this browser gives exactly the same answers: same size, same fonts, same time zone. They all know that you’re one of them. They don’t know which.',
          shape(row('coat coat beard! coat coat', '', { from: false })),
          shape(row('coat coat coat= coat coat', '2:you', { from: false })),
        ),
      ),
      page(
        'What isn’t shown can’t be counted',
        `In privacy, this is called an [[anonymity set]]: all the people it could’ve been. The larger it is, the better you’re hidden. So privacy isn’t something that you have alone. You need the others.

That’s also why protection that’s switched on for everybody is worth so much more than a clever setting that only experts know. If three people in the city use it, then it’s a name tag. If three million use it, then it’s a crowd.`,
        table(
          'You want to|Then\nbe harder to recognize|use a browser that protects everybody by default\nhide a single thing|don’t. It makes you rarer\ntest yourself|there are pages that show you your own face\nbuild a website|only ask for what you really need',
        ),
      ),
    ],
  ),
  3147: lesson(
    [
      page(
        'The governor’s health',
        `In the 1990s, an office in Massachusetts gave health data to researchers. The names had been removed, and the governor promised that everybody was protected.

A student, Latanya Sweeney, bought the public list of voters, with name, address, birthday and postal code. Only six people in town had the governor’s birthday. Three of them were men. And only one lived in that postal code. Shortly after that, the governor’s own health record arrived at the governor’s office by mail. It’s called [[re-identification]], and it took two lists that were each harmless.`,
        shape(slots('same_birthday=6|and_a_man=3|and_this_code=1!', true), 'Six, three, one'),
      ),
      page(
        'Which three things say who you are?',
        `A name is only one way to point at somebody. A few ordinary things do the job as well, if you put them together.`,
        choose('Birthday, code, gender|Four places|Three searches', [
          '{} are enough for most people in America. According to Sweeney’s estimate, 87 out of 100 can be told apart by them.',
          '{} with the time, from fifteen months of phone data. In 2013, researchers could pick out 95 of 100 people that way, among 1.5 million.',
          '{}, or a few hundred. In 2006, a company published what 650,000 people had searched for, with numbers in place of names. A newspaper found number 4417749 within days.',
        ]),
      ),
    ],
    [
      page(
        'Blur it until you have company',
        `What can you do? You make the information coarser. 41 becomes “40 to 49.” 20355 becomes “20•••.” The dog disappears altogether. And you go on until each line looks exactly like at least four others.

Then somebody who knows everything about you finds five lines, and not one. That’s called [[k-anonymity]], and k is the number of lines that look the same. With k = 5, you always have at least four people next to you.`,
        shape(
          cells('41 20355 dog!/40s* 20•••* –', 'age code pet', 'before after'),
          'Less exact, and no longer alone',
        ),
      ),
    ],
    [
      page(
        'Five in a group, and all of them ill',
        `Having company isn’t always enough. It also depends on what the five have in common. Look at two groups in the same list.`,
        flip(
          'A mixed group=Five people in their forties, postal code 20•••. One has an allergy, two have a broken arm, two have migraines. You know that your neighbor’s in there, and that’s all you know.',
          'All the same=Five people in their fifties, postal code 20•••. All five have heart trouble. You can’t say which one is your neighbor. But it doesn’t matter anymore.',
          shape(row('allergy arm arm head head', '', { from: false })),
          shape(row('heart! heart! heart! heart! heart!', '', { from: false })),
        ),
      ),
      page(
        '“Anonymous” is a promise about the future',
        `When you publish a list, you’re not only betting against what people know today. Somebody can lay it next to another list that comes out in five years. And you can’t take it back.

So “we removed the names” isn’t an answer. Better questions are: does anybody need single lines at all, or are sums enough? Can researchers come to the data, and the data stays here? And does somebody try to break it *before* it goes out? If you’re the one who publishes, hire your own Latanya Sweeney.`,
        table(
          'Instead of|Better\na list for everybody|a room where researchers can work\nsingle people|sums and averages\n“names removed”|somebody tried to find themselves\nforever online|for one question, for one year',
        ),
      ),
    ],
  ),
  3148: lesson(
    [
      page(
        'It’s only an average',
        `The director wants to know what people at the Marabou earn on average. That’s harmless, and Hedda builds a small page for it. To be safe, Hedda adds a rule: no answer for fewer than five people. So nobody can simply ask about one.

In January, the average of 21 people is 3,102.40. In February, there are 22, because Yara has started. Now it’s 3,118.20. Multiply, subtract, and you know what Yara earns: 3,450. Nobody asked about Yara.`,
        shape(
          slots('22_×_3,118.20=68,600.40|21_×_3,102.40=65,150.40|difference=3,450.00!', true),
          'Two averages, and a single person falls out',
        ),
      ),
      page(
        'Three harmless questions',
        `Each of these is about many people. None of them has a name in it. What do you learn if you have all three?`,
        walk(
          'First=How many people in the house are ill this week? 4. All right.|Second=How many of them don’t work in the kitchen? 3. So one person in the kitchen is ill.|Third=How many people in the kitchen are ill and younger than 60? 0. And only Kaspar’s over 60.|What happened=This is a [[differencing attack]]. Each answer is a sum over a crowd. The attack is in the *space between* the answers.',
          (i) =>
            shape(
              slots(
                [
                  'ill=4*',
                  'ill=4|not_in_the_kitchen=3*',
                  'ill=4|not_in_the_kitchen=3|kitchen,_under_60=0*',
                  'ill=4|not_in_the_kitchen=3|left_over=Kaspar!',
                ][i],
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'A whole country from sums',
        `Each country counts its people now and then and publishes tables: how many live on this block, how many of them are over 60, how many speak Spanish. Only sums. Names are kept secret for 72 years in America.

After the count of 2010, the office itself tried an experiment. It took only its *own published tables*, billions of numbers, and let a computer look for the people who fit all of them at once. For nearly half of the population, block, age, sex and origin came out exactly right.`,
        shape(
          cells('12 3 15/7 1? 8/19 4 23', 'under_60 over_60 all', 'block_A block_B both'),
          'If you know all the sums around it, the field in the middle has no choice',
        ),
      ),
    ],
    [
      page(
        'Can you forbid it?',
        `You could look at each question and refuse the dangerous ones. Try to write the rule. It’s harder than it sounds.`,
        choose('Groups of five|Remember everything|Say no', [
          '{} at least. You’ve seen what that’s worth. Two large groups can differ by one person.',
          '{} that was asked before, and check if the new question adds up to something. With a thousand old questions, no computer can check that in time. And what if two people share the questions?',
          '{} if it gets dangerous. But even the “no” is an answer. “I can’t tell you how many people in the kitchen are ill.” Aha. So it’s one.',
        ]),
      ),
      page(
        'Every true answer costs something',
        `In 2003, two researchers proved something uncomfortable. If you answer enough questions about a group of people, and answer them exactly enough, then somebody can always work out nearly everything about everyone. It doesn’t depend on how clever your rules are.

So there are only two ways out. You answer fewer questions, or you answer them a little *less exactly*. The second one sounds like giving up, but it isn’t. It’s one of the nicest ideas of the next unit.`,
        shape(
          curve(
            { 'what’s left of the secret': (n) => 100 / (1 + (n / 20) ** 2) },
            [0, 100],
            'exact answers',
            '%',
            { top: 100 },
          ),
          'You don’t lose privacy in one step. You spend it',
        ),
      ),
    ],
  ),
  3149: lesson(
    [
      page(
        'The map with the glowing circles',
        `In 2017, a company for sports watches published a beautiful map of the world. It showed where people run. A billion activities, no names, only bright lines.

Two months later, a student looked at it more closely. In the middle of a desert where nobody lives, there was a small, bright rectangle. And another one. Who runs in circles there, every morning? Soldiers. The map showed the outlines of bases that nobody was supposed to find. Every single point was anonymous. Together, they weren’t.`,
        shape(
          plane(
            '40:46* 46:45* 52:45* 58:45* 64:46* 66:52* 65:58* 58:60* 51:60* 44:59* 39:53* 15:20 84:82',
            '',
            200,
          ),
          'A desert, and somebody’s running laps',
        ),
      ),
      page(
        'How a dot gets a name',
        `You don’t need to be an expert. You need patience and a map. This is how reporters did it, more than once.`,
        walk(
          'Night=Where’s the dot between midnight and six? That’s the bed. There’s often just one doorbell.|Day=Where is it on weekdays at eleven? That’s the job. Now there’s one person who lives here and works there.|The exception=And on Wednesday at two, it’s somewhere else for an hour. You look it up, and it’s a clinic.|Everything else=From now on, every dot has a name: the bar, the demonstration, the new apartment of somebody else. Backward, too, for years.',
          (i) =>
            shape(
              row(
                ['bed* job ? ?', 'bed= job* ? ?', 'bed= job= clinic! ?', 'bed= job= clinic! all!'][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Who sells dots?',
        `An app for the weather wants to know where you are. That makes sense. But it asks for the exact place, all the time, also when it’s closed. Then a few lines from another company in the app send each dot on.

In 2019, a newspaper got a file with 50 billion such dots from 12 million phones in America. Journalists followed single dots to homes, to clinics and into government buildings, and then called the people. Nobody had known about it. Everybody had tapped “Allow” at some point.`,
        shape(
          row('you app* broker! anybody!', '', { from: false }),
          'You only know about the first arrow',
        ),
      ),
    ],
    [
      page(
        'What would be enough?',
        `The next time an app asks where you are, think about what it *needs*. That’s often much less than what it asks for.`,
        choose('The weather|A map|A flashlight', [
          '{} is the same for the whole town. So give it the rough place, and only while you’re using it. Phones have offered that for some years.',
          '{} needs to know it exactly, or it can’t lead you. But only now. What does it need your last three years for?',
          '{} needs nothing at all. If it still asks, then you’re not the customer.',
        ]),
      ),
      page(
        'Seven ways to lose a secret',
        `Nobody in this unit broke a lock or stole a password. Nobody even lied. Each time, somebody put two harmless things next to each other. That’s what makes privacy so hard to grasp. It doesn’t break with a bang, it *adds up*.

And it isn’t only your own affair. If your friends share their contacts, you’re on the list. If your sister sends in a DNA sample, half of yours is there. So it can’t be solved by everybody being careful. The systems have to be built differently, and that’s the last unit.`,
        table(
          'This unit|What gave you away\nthe trail|many small notes\nthe envelope|who, when, how often\nthe jar|the same label everywhere\nthe face|a rare mixture of ordinary things\nthe list|a second list\nthe question|the difference between two sums\nthe map|where you sleep',
        ),
      ),
    ],
  ),
}
