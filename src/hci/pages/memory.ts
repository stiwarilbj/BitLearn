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
  balance,
  steps,
  runs,
  strip,
  waffle,
  columns,
  compare,
  tiles,
  story,
  lines,
  links,
  mock,
  table,
  talk,
} from '../../read/model.ts'

export default {
  1225: lesson(
    [
      page(
        'A desk with room for four',
        `Think of working memory as a very small desk. Whatever you're thinking about right now lies on it: the number you're about to dial, the sentence you're reading, the thing you walked into the kitchen for. When something new arrives, something else falls off the edge.

For a long time, people said there was room for seven things. Today, most researchers believe that it's closer to four, as soon as you can't rehearse or group them.`,
        chips('the number|the name|the question|the plan|the tea?', [4]),
      ),
      page(
        'What counts as one thing?',
        `There's a way around the small desk. It counts things, not letters, and a thing can be as big as you like if you already know it. Read these ten letters in three ways.`,
        choose(
          'one by one|cut in the wrong places|cut in the right places',
          [
            'Read {}, they’re ten things. Hardly anybody can repeat them.',
            'Read {}, they’re five things, and none of them means anything.',
            'Read {}, they’re four things you’ve known for years. That’s a [[chunk|chunk]].',
          ],
          (i) => chips(['N|A|S|A|F|B|I|U|S|B', 'NA|SAF|BIU|S|B', 'NASA|FBI|USB'][i]),
        ),
      ),
    ],
    [
      page(
        'Screens that borrow the desk',
        `A website shows a code on one page and asks for it on the next. A form rejects a password without repeating the rules. A help text explains step 5 while covering step 4. In each case, the person carries something in their head that the machine knows perfectly well.

Carrying uses up the desk, and the actual task has to share it. So people don't say “my memory was full”. They say “this is complicated”.`,
        compare(
          'You remember it=The code was on the last page. Six digits, and the phone rings.',
          'The screen remembers it=The code is right there, in two groups, with a button to copy it.',
          mock('card', 'h Enter your code\nfield _ _ _ _ _ _\nmain Continue'),
          mock('card', 'h Your code\nbig 482 913\nbutton Copy\nmain Continue'),
        ),
      ),
      page(
        'Twenty seconds later',
        `How long does something stay on the desk if you can't repeat it to yourself? In the 1950s, Lloyd and Margaret Peterson had people remember three consonants while counting backward by threes.`,
        dial(
          'Seconds of counting',
          '0|3|*9|18',
          (s) =>
            `After {} seconds, about **${{ 0: 95, 3: 80, 9: 30, 18: 10 }[s]}%** of the letters are still right. ${s === 0 ? 'Three letters are easy.' : s === 3 ? 'The first ones get lost.' : s === 9 ? 'A short distraction is enough.' : 'And it was only three letters.'}`,
          (s) =>
            columns(
              ['0:95', '3:80', '9:30', '18:10'].filter((c) => +c.split(':')[0] <= s).join('|'),
              '%',
              'Still right, by seconds of counting (rounded)',
            ),
        ),
      ),
    ],
    [
      page(
        'Keep the desk clear',
        `The rule for designers is short: *never ask people to remember what you could show them.* Bring the information to the place where it's needed. Cut long numbers into groups of three or four. Finish one thing before the next one begins.

And don't turn it into a law about menus. “No more than seven items” is a popular misunderstanding. A menu stays visible, so nobody has to keep it in mind.`,
        cheat(
          'Go easy on the desk',
          'Show: What’s needed now, next to where it’s needed|Group: Long codes in threes or fours|Carry over: Fill in what the system already knows|One at a time: Finish a step before the next one|Not a rule: “At most seven menu items”',
        ),
      ),
    ],
  ),
  1226: lesson(
    [
      page(
        'The name on the tip of your tongue',
        `You meet someone at a party. You know the face, the job, even the dog. The name won't come. Then somebody whispers three names, and you know at once which one it is.

It was there the whole time. You just couldn't find the way to it. Producing something from memory is called [[recall]], and picking it out when you see it is called [[recognition]]. The second is much easier, because what you see shows you the way.`,
        versus(
          'Recall: you produce it; nothing helps you; commands, passwords, names',
          'Recognition: you spot it; the sight of it helps; menus, icons, faces',
        ),
      ),
      page(
        'From commands to menus',
        `The history of the computer follows this path, from recall to recognition. Go through four ways to copy a file, from the 1970s to today.`,
        walk(
          'A command=You have to know the word, the order and the spelling. Fast for those who know, a wall for everyone else.|A menu=All the words are there. You only have to see which one you mean.|An icon=Even faster to spot, if you’ve met it before. If you haven’t, it’s a riddle.|A suggestion=You type two letters and recognize the rest. It’s a bit of both worlds.',
          (i) =>
            mock(
              'card',
              [
                'cells $ cp plan.txt old/',
                'row Cut\nrow *Copy\nrow Paste',
                'chips :trash: | *:copy: | :print:',
                'field co\nrow *Copy\nrow Compare\nrow Collapse',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ten thousand photos',
        `How good is recognition? In 1973, Lionel Standing showed people thousands of photos, each one for five seconds. Days later, they saw pairs of an old and a new photo. In the largest test, with 10,000 pictures, they picked the right one in about 83% of the cases.

Nobody could have listed even a small part of them. That's why the pages of your last hour work so well as small pictures, and why a list of file names is so hard to search.`,
        waffle('Right photo:83|Wrong photo:17'),
      ),
      page(
        'Where recall is still needed',
        `Recognition needs something to look at. Some things on a screen can't be seen, and they fall back on recall. Go through the usual ones.`,
        parts(
          'row',
          'Gestures=Nothing on the screen tells you that you can swipe with three fingers.|Shortcuts=Invisible as well. Print them next to the menu item, so people meet them on the way.|Voice=“What can I say?” is the first question to any speaker, and the box can’t show a menu.|Search=An empty field asks people to produce a word. Suggestions turn that into recognition.',
        ),
      ),
    ],
    [
      page(
        'Let people see their options',
        `When you design something, look for places where people stare at an empty field and wonder what to type. Offer the last three things. Offer the most common things. Show examples of what works.

But leave the fast road open. Someone who uses your tool all day will recall the command with their fingers, and they'll be annoyed by every menu in between. The best tools let people start with recognition and grow into recall.`,
        mock(
          'phone Send money',
          'field To: \np.gray Recent\ntiles Mia | Omar | Rent\np.gray Often used\nrow Electricity | $64\nrow Soccer club | $20',
        ),
      ),
    ],
  ),
  1227: lesson(
    [
      page(
        'Learning nonsense for science',
        `In the 1880s, Hermann Ebbinghaus learned thousands of made-up syllables like “ZOF” and “WUX” by heart and took a test after an hour, a day and a month. It was a study with a single test person, and it went on for years.

What he found has been confirmed many times. Forgetting is steep at the start and then levels off. More than half is gone within an hour, but what survives the first week often stays for a long time. The picture is known as the [[forgetting curve]].`,
        lines('Left:100 58 44 36 33 28 25 21', 'time', 'percent'),
      ),
      page(
        'Every review flattens the curve',
        `Come back to something before it's completely gone, and two things happen: you know it again, and from now on it fades more slowly. Follow one word through two months.`,
        walk(
          'Day 0=You learn that “pomme” means apple. Tomorrow, half of the new words will be gone.|Day 2=You nearly forgot it, and it takes a moment. That effort is what makes it stick.|Day 7=It fades more slowly now. A week was no problem.|Day 21=Three weeks later, it still comes. The gaps keep growing.|Day 60=Two months between two reviews. The word has moved in.',
          (i) => strip('day 0|day 2|day 7|day 21|day 60', [i]),
        ),
      ),
    ],
    [
      page(
        'Rereading feels better than it works',
        `Henry Roediger and Jeffrey Karpicke let students learn a text. One group read it a second time. The other closed it and wrote down what they remembered. After five minutes, the readers were ahead. After a week, it had turned around: 61% for those who had tested themselves, and 40% for the readers.

Reading twice feels smooth, and we mistake smooth for learned. Getting something out of your own head feels hard, and that's exactly what strengthens it.`,
        lines(
          'Read twice:81 40|Wrote it down:75 61',
          '5 minutes later, 1 week later',
          'percent remembered',
        ),
      ),
      page(
        'Everything at once, or bit by bit?',
        `Two people learn for the same exam, and both spend four hours on it. Compare what's left after a few weeks.`,
        flip(
          'The night before=Four hours in one go. Great the next morning, and mostly gone a month later.',
          'An hour a week=The same four hours in four parts. Each time, a little had faded and had to be fetched again.',
          lines('Memory:20 90 40 15 8 5', 'weeks', 'percent'),
          lines('Memory:60 70 78 85 74 66', 'weeks', 'percent'),
        ),
      ),
    ],
    [
      page(
        'Teaching people your software',
        `Most apps explain everything on the first day, in six slides that nobody can skip fast enough. By now you know what happens to them: more than half is gone within the hour.

Spread it out instead. Show one thing when it's needed. Remind people a few days later, while they're doing the task by hand: “You can also press Ctrl K for this.” A hint at the right moment is worth more than a tour at the wrong one.`,
        story(
          'Day 1=Only what’s needed to start.|Day 3=A hint about search, after the third time of scrolling.|Day 10=The shortcut, for those who search every day.',
          (i) =>
            mock(
              'card',
              [
                'h Welcome\nmain Write your first note',
                'row Notes | 42\ntip You can search for this',
                'field Search\ntip Ctrl K gets you here',
              ][i],
            ),
        ),
      ),
    ],
  ),
  1228: lesson(
    [
      page(
        'The cigar makers',
        `In the 1950s, somebody measured workers in a cigar factory. The beginners became faster every week, which surprised no one. The surprise was how long it went on. After years and millions of cigars, people still gained a tiny bit of speed.

Practice pays a lot at the beginning and less and less later on, but it never quite stops. Drawn as a curve, it drops steeply and then runs almost flat. This shape shows up nearly everywhere and is called the [[power law of practice]].`,
        lines('Time:10 6.6 5.2 4.4 3.8 3.5 3.2 3', 'tries', 'seconds'),
      ),
      page(
        'What the tenth try costs',
        `A useful way to put it: each time the number of tries doubles, the time shrinks by about the same share. Here, it's a quarter.`,
        dial(
          'Tries',
          '1|2|4|8|*16|32',
          (n) => {
            const t = 10 * 0.75 ** Math.log2(n)
            return `On try {}, it takes **${t.toFixed(1)} seconds**. ${n === 1 ? 'You’re looking for everything.' : n < 9 ? 'Each doubling still saves a lot.' : `To save another ${(t * 0.25).toFixed(1)} seconds, you need ${n} more tries.`}`
          },
          (n) => {
            const all = [1, 2, 4, 8, 16, 32].filter((v) => v <= n)
            return columns(
              all.map((v) => `${v}:${(10 * 0.75 ** Math.log2(v)).toFixed(1)}`).join('|'),
              's',
              'Seconds, by the number of tries',
            )
          },
        ),
      ),
    ],
    [
      page(
        'The menu that knew better',
        `Around the year 2000, some programs rearranged their menus on their own and put the most used items at the top. It sounds clever. But people don't look for things with their eyes for long. After a few times, the hand simply goes there.

Move the item, and the learning starts over. Users had to read the menu every single time, as if on the first day. A few versions later, the feature was gone.`,
        compare(
          'On Monday=“Print” is the third item. The hand knows that.',
          'On Friday=“Print” is popular now, so it’s first. The hand presses “Close”.',
          mock('card', 'row Open\nrow Save\nrow *Print\nrow Close'),
          mock('card', 'row *Print\nrow Open\nrow !Close\nrow Save'),
        ),
      ),
      page(
        'Two curves meet',
        `A shortcut is slow at first because you have to remember it, and a menu is fine right away. Later, it's the other way around. Where do you want your users to end up?`,
        choose(
          'once a year|every week|a hundred times a day',
          [
            'For something people do {}, give them a clear menu with words. Nobody will ever get to the fast part of the curve.',
            'For something people do {}, a button in a fixed place is enough. The hand will learn it in a month or two.',
            'For something people do {}, a shortcut pays for itself within the first day, even if learning it is annoying.',
          ],
          (i) => balance('Easy to start', 'Fast forever', [-6, -2, 6][i]),
        ),
      ),
    ],
    [
      page(
        'Protect what hands have learned',
        `A redesign takes something away from your most loyal users: thousands of hours of practice. They're the ones who complain the loudest, and they aren't just being stubborn. For a few weeks, they're really slower.

So move things only for a good reason, and move everything once instead of a bit each month. Keep the shortcuts working. And measure again after a month, not on the first day. On the first day, everything new looks bad.`,
        lines('Old design:3 3 3 3 3 3 3|New design:5.4 4 3.3 2.9 2.6 2.4 2.3', 'days', 'seconds'),
      ),
    ],
  ),
  1229: lesson(
    [
      page(
        'Rules made for machines',
        `At least eight characters, a capital letter, a digit, a symbol, and a new one every 90 days. For a machine, such rules are easy. For a person, each one uses up memory, and people have to do this for dozens of accounts.

So they cope. “Summer1!” becomes “Summer2!”. The hardest one goes on a note. And one good password gets used everywhere. These people aren't lazy. They've been given a task that human memory can't do, and they've solved it.`,
        steps(
          'One password that’s easy to keep in mind|Used on four websites|One of them leaks|All four are open',
        ),
      ),
      page(
        'What the rule does to people',
        `Every rule has an intention and an effect, and the two can be far apart. Compare them for four common rules.`,
        parts(
          'row',
          'Add a symbol=Meant: more possible passwords. Real: an exclamation mark at the end, and attackers know it.|Change it often=Meant: a stolen password stops working. Real: the number at the end goes up by one.|No pasting=Meant: careful typing. Real: password managers don’t work, and people pick short ones.|A minimum length=Meant: harder to guess. Real: it works, if people know that a sentence is allowed.',
        ),
      ),
    ],
    [
      page(
        'Half a million people',
        `Dinei Florêncio and Cormac Herley looked at the habits of half a million users in 2007. A typical person had 25 accounts and only 6.5 passwords. On average, each of those opened about four websites.

That's what a security rule has to live with. If a small forum loses its passwords, attackers try them at the bank the same evening. The strength of a password hardly matters once it's been stolen somewhere else.`,
        links(
          'One password|Another one',
          'Mail|Shop|Forum|Bank|Work',
          '0>0|0>1|0>2|0>3|1>4',
          'What people know|What it opens',
          [2, 3],
        ),
      ),
      page(
        'Length beats decoration',
        `How many guesses does it take to try every possibility? Look at what symbols add, and then at what length adds.`,
        choose(
          '8 small letters|8 signs of all kinds|16 small letters|4 random words',
          [
            'With {}, there are about 200 billion possibilities. A fast computer tries them all in seconds.',
            'With {}, there are 6 million billion. That sounds like a lot, and it takes hours to days. People’s real choices fall much faster.',
            'With {}, the number has 23 digits. Length wins by far, as long as it isn’t a famous quote.',
            'With {} from a list of 7,776, there are 3.7 million billion, about as many as with 8 wild signs. And you can remember them.',
          ],
          (i) =>
            columns(
              '8 letters:12|8 signs:16|16 letters:23|4 words:16',
              '',
              `Digits in the number of possibilities. Now: ${['12', '16', '23', '16'][i]}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Take the memory out of it',
        `The American standards institute NIST changed its advice a few years ago, and it now reads like a page about memory. No regular changes. No rules about symbols. Long passwords allowed, pasting allowed, and the most common ones refused.

Even better is not to need memory at all. A password manager remembers for you. With a passkey, the phone proves who you are, and your finger or face unlocks the phone. There's nothing to know, so there's nothing to forget or to give away.`,
        cheat(
          'Kind and safe',
          'Length: Allow long ones, and say so|Refuse: Only what’s common or has leaked|Expire: Only after a leak|Paste: Always allowed|Best: Nothing to remember at all',
        ),
      ),
    ],
  ),
  1230: lesson(
    [
      page(
        'One word, seven miles an hour',
        `In 1974, Elizabeth Loftus and John Palmer showed students a film of a car accident and asked how fast the cars had been going. The only difference was one word in the question. When the cars “smashed into” each other, people estimated 40.8 miles an hour. When they “contacted” each other, it was 31.8.

Nobody lied. The word had slipped into the memory and changed it a little.`,
        columns(
          'smashed:40.8|collided:39.3|bumped:38.1|hit:34|contacted:31.8',
          '',
          'Estimated miles an hour',
        ),
      ),
      page(
        'Broken glass that wasn’t there',
        `A week later, the same people came back. Loftus asked them whether they'd seen broken glass. There was none in the film.`,
        flip(
          'After “hit”=14% remembered broken glass. A few people always do.',
          'After “smashed”=32% remembered it. A harder crash should have broken something, so the memory added it.',
          waffle('No glass:86|Saw glass:14'),
          waffle('No glass:68|Saw glass:32'),
        ),
      ),
    ],
    [
      page(
        'A memory is put together',
        `We like to think of memory as a film in an archive. It's more like a story that we tell again each time, with a few saved details and a lot of common sense in the gaps. Psychologists call it [[reconstruction]].

For anyone who interviews users, this is an important warning. Ask about last month, and you'll get a plausible story, told in good faith. If you want to know what people did, watch them, or read the log.`,
        table(
          'Question, What you get/What did you do last month?, a plausible story/Show me how you do it, what they do/What will you do next year?, a wish/What did the log say?, clicks without reasons',
        ),
      ),
      page(
        'The worst moment and the last',
        `Memory keeps two moments and throws away most of the rest: the worst one and the end. In one study, people held a hand in painfully cold water for 60 seconds. In a second round, the same 60 seconds were followed by 30 more that were slightly less cold. Which round did they choose to repeat?`,
        flip(
          'By the numbers=The short one. It contains strictly less pain.',
          'By the memory=The long one. Most people chose it, because it ended a little better.',
          columns('Short:60|Long:90', 's', 'Seconds in cold water'),
          lines('Short:2 5 7 8 8.4 8.4|Long:2 5 7 8 8.4 8.4 7.6 6.8 6', 'time', 'pain'),
        ),
      ),
    ],
    [
      page(
        'Ask without helping',
        `Once you know how easily memories move, you'll hear it in every survey. “How much did you like our new checkout?” has already decided that you liked it. “What was annoying about it?” does the same in the other direction.

Good interviewers use plain words, ask about one particular time, and leave the silence alone. They also ask soon, before the memory has been told too often.`,
        talk(
          'interviewer: How much did our new page help you?|visitor: Oh, a lot, I think.|interviewer: Tell me about the last time you used it.|visitor: Yesterday. I gave up and called my son.',
        ),
      ),
    ],
  ),
  1231: lesson(
    [
      page(
        'Fingers, lists and knots',
        `Try 47 times 36 in your head. Now do it on paper. You didn't get any smarter in between, and still you can suddenly do it. The paper held the numbers, and you only had to look at two of them at a time.

People have always done this. They count on fingers, line up pills by day, and put the letter next to the door. Don Norman calls it knowledge in the world, as opposed to knowledge in the head. The general idea is called [[distributed cognition]].`,
        links(
          'Remember the letter|Multiply 47 by 36|Know the way',
          'In the head|In the world',
          '0>1|1>1|2>0|2>1',
          'The job|Where it can be done',
        ),
      ),
      page(
        'The same facts, a different picture',
        `A good representation doesn't add anything. It only moves work from thinking to seeing. Look at the same week in three forms.`,
        choose(
          'a paragraph|a list|a week view',
          [
            'As {}, you have to read all of it and build the week in your head.',
            'As {}, each entry is easy to find, but you can’t see whether Thursday is still free.',
            'As {}, the free time is a white gap. You see it before you’ve read a word.',
          ],
          (i) =>
            [
              mock(
                'card',
                'p Dentist on Monday at 9, Tuesday the team at 2, Wednesday the team again, and Friday lunch with Sam.',
              ),
              mock(
                'card',
                'row Mon 9:00 | Dentist\nrow Tue 2:00 | Team\nrow Wed 2:00 | Team\nrow Fri 12:00 | Sam',
              ),
              runs(
                'Mon:D - - - - - -|Tue:- - - - T T -|Wed:- - - - T T -|Thu:- - - - - - -|Fri:- - S S - - -',
              ),
            ][i],
        ),
      ),
    ],
    [
      page(
        'A cockpit remembers',
        `Before landing, a crew has to know at which speed to extend the flaps. These numbers depend on the weight and change with every flight. Edwin Hutchins, who studied how cockpits think, described the solution: small plastic markers around the edge of the speed dial.

The crew sets them once. After that, nobody has to remember or compare numbers. They look at whether the needle is above or below a marker. Memory and arithmetic have turned into looking.`,
        steps(
          'Look up the speeds for today’s weight|Set the markers on the dial|Glance: has the needle passed the marker?|Extend the flaps',
        ),
      ),
      page(
        'What to move out of the head',
        `Not everything needs a tool. But some jobs are so bad in the head that they should never be done there.`,
        parts(
          'row',
          'Holding=Numbers, names and steps. Paper and screens never forget.|Comparing=Put the two things side by side, so the eye can do it.|Counting time=Let something ring. People are terrible at noticing that ten minutes have passed.|Watching=A machine doesn’t get bored. Give it a limit, and let it call you.',
        ),
      ),
    ],
    [
      page(
        'Good pictures do some of the work',
        `When you choose how to show something, ask what people want to *do* with it. Comparing prices? Same place, same unit, one below the other. Finding a gap? Draw time as space. Following a chain? Draw arrows.

The number you're most proud of may be the one that nobody can use in that form. A screen isn't a place where data gets stored. It's part of how people think.`,
        table(
          'People want to…, So draw/compare amounts, bars from one line/find a gap, time as space/see what’s left, a filling bar/follow a cause, arrows/look up one value, a sorted table',
        ),
      ),
    ],
  ),
  1232: lesson(
    [
      page(
        'One pill, every evening, for years',
        `According to the World Health Organization, only about half of the people with a long-term illness take their medicine as planned. Few of them decided against it. They forgot, or they weren't sure whether they'd already taken it.

A reminder sounds like the obvious answer, and on day 3 it works very well. The hard part is day 300. By then, everything this unit is about has happened to it.`,
        waffle('As planned:50|Not as planned:50'),
      ),
      page(
        'Four ways it goes wrong',
        `A buzz at eight, a pill, a glass of water. It looks so simple. Follow one evening and look at what can break at each step.`,
        walk(
          'The buzz comes=At 8 o’clock, you’re on the train and the pills are at home. Right message, wrong place.|You put it off=“In a minute.” The desk holds four things, and this one falls off.|You swipe it away=After ten months, the thumb does that on its own. The app believes you took it.|You wonder=“Did I take it already?” Yesterday and today look the same in memory. Some people take a second one.',
          (i) =>
            mock(
              'phone 20:00',
              [
                'toast Time for your pill\nlines',
                'toast Time for your pill\nbutton Later',
                'toast Time for your pill\nmain Done',
                'big ?\np Taken today?',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Tie it to something that happens',
        `Remembering to do something later is called [[prospective memory]], and it comes in two kinds. “At eight” is hard, since nothing in the world looks like eight o'clock. “After brushing my teeth” is easier, because the toothbrush itself becomes the reminder.

So put the pills next to the toothbrush, and let the phone help only if the evening went differently. A habit does the work for free, and it's still there when the battery is empty.`,
        compare(
          'Tied to a time=Works if you’re at home, awake and not busy at eight.',
          'Tied to a habit=Works wherever the toothbrush is.',
          strip('19:00|20:00|21:00|22:00', [1]),
          strip('teeth|pill|lamp|bed', [1]),
        ),
      ),
      page(
        'Did I take it?',
        `The question that worries people the most has nothing to do with remembering to take a pill. It's about remembering that you did. Compare who has to know the answer.`,
        choose(
          'your memory|a “Done” button|the pill box',
          [
            'If {} has to know it, 300 evenings blend into one. Nobody can tell them apart.',
            'If {} knows it, that’s better, as long as the thumb hasn’t learned to press it by itself.',
            'If {} knows it, you just look: Thursday’s compartment is empty, so Thursday is done. No battery and no app.',
          ],
          (i) =>
            [
              chips('?|?|?|?|?', [3]),
              mock('card', 'row Tuesday | :info: Done\nrow Wednesday | Done\nrow *Thursday | Done?'),
              strip('–|–|–|–|Fri|Sat|Sun', [3]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'The whole unit in one small box',
        `Look at how much of the last seven lessons fits into a pill reminder. The box takes over what working memory can't hold. The compartments let you recognize instead of recall. The routine uses practice, and the box counts what really happened instead of what people say.

Now set one up yourself, and check it where it matters: in month ten.`,
        cheat(
          'A reminder for day 300',
          'When: After something that happens anyway|Where: Next to the thing itself|Again: Once more later, not five times|Proof: The box knows, not the thumb|State: “Taken today” in one glance|Quiet: Silent when it’s already done',
        ),
      ),
    ],
  ),
}
