import { choose, compare, flip, lesson, page, story, table, walk } from '../../read/model.ts'
import { bars, cells, curve, lines, row, shape, slots, spans, web } from '../../structures/draw.ts'

export default {
  3150: lesson(
    [
      page(
        'Five million passport numbers',
        `In 2018, a large hotel chain found out that somebody had been in its systems for four years. Hundreds of millions of bookings were gone. Among them were more than five million passport numbers that weren’t even encrypted.

The chain had a duty to look at the passports when people arrived. It didn’t have to keep them all, for years, in one place. Some people say that data is the new oil. It’s more like the barrels behind the factory: of little use, a bit dangerous, and somebody has to guard them forever.`,
        shape(
          slots('needed=at_the_front_desk|for=two_minutes=|kept_for=years!', true),
          'Two minutes of use, and years of risk',
        ),
      ),
      page(
        'Four questions for each field',
        `Before something gets into a form, it should have an answer to these. It’s called [[data minimization]], and in Europe, it’s the law.`,
        choose('What for?|Less exact?|For how long?|Here?', [
          '{} If nobody has an answer, leave it out. “Maybe we’ll need it someday” isn’t an answer.',
          '{} For the bar, “over 18” is enough. You don’t need the birthday for that, and certainly not the whole passport.',
          '{} A delivery address can go when the package has arrived. Write down the date *now*, because later, nobody will think of it.',
          '{} Maybe it can stay on the guest’s phone. Then you never had it, and nobody can take it from you.',
        ]),
      ),
    ],
    [
      page(
        'Deleting is harder than it looks',
        `“Delete Ana.” That’s quickly said. But Ana is in the guest list, in the night book, in the newsletter, in a table that Hedda made for the tax office, in the search, and in 90 backups.

So you have to know where copies go *before* you make them. Each list gets a date on which it’s emptied, automatically, without anybody having to remember. Backups get overwritten after some weeks. And whoever wants to copy something into a new table has to say when that one will be gone. This is called a [[retention period]].`,
        shape(
          web(
            'Ana:0:1* guests:1:0 news:1:1 search:1:2 backup:2:0! table:2:2!',
            'Ana>guests Ana>news Ana>search guests>backup search>table',
            '',
            130,
          ),
          'Two of these five get forgotten nearly every time',
        ),
      ),
    ],
    [
      page(
        'Time works for you or against you',
        `How much can somebody steal tonight? It depends on a date, and on whether anybody ever cleans up. Look at the same hotel twice.`,
        flip(
          'Never deleted=Twenty guests arrive each day. After ten years, there are 73,000 in the file. Most of them have long forgotten the hotel, and they’ll be surprised by the letter.',
          'After 30 days=There are never more than 600 in there, no matter how old the hotel gets. The pile doesn’t grow anymore.',
          shape(bars('year_1:7300! year_5:36500! year_10:73000!', undefined, 74000)),
          shape(bars('year_1:600= year_5:600= year_10:600=', undefined, 74000)),
        ),
      ),
      page(
        'But what if we need it?',
        `Somebody will ask that, and it’s a fair question. Sometimes the answer is: yes, we do. The tax office wants invoices for years, and somebody who’s had a bad reaction to nuts would like to be remembered.

Then keep that, for that reason, in its own place. “Everything, forever, just in case” is something else. It’s comfortable today and expensive on one single day that nobody knows yet. What you don’t have can’t be stolen, can’t be demanded by a court, and doesn’t have to be explained to anybody.`,
        table(
          'What|Until when?\nallergies|checkout\nkey to the room|checkout\nemail|30 days, for questions\ninvoice|as long as the law says\npassport photo|never taken',
        ),
      ),
    ],
  ),
  3151: lesson(
    [
      page(
        'A question that nobody answers honestly',
        `“Have you ever taken a towel from a hotel?” If a person with a clipboard asks you that, you say no. Everybody says no. So the director knows nothing after a hundred interviews.

In 1965, a statistician had an idea. Give each guest a coin and turn around. Heads: tell the truth. Tails: toss again, and say “yes” for heads and “no” for tails. Nobody sees the coin. Suddenly, a “yes” isn’t a confession anymore. And still, you can find out how many towels are gone. This is called [[randomized response]].`,
        shape(
          web(
            'coin:0:1* truth:1:0= coin_2:1:2* yes:2:1.3 no:2:2.6',
            'coin>truth:heads coin>coin_2:tails coin_2>yes coin_2>no',
            '',
            150,
          ),
          'Only the guest knows which way it went',
        ),
      ),
      page(
        'Count it back',
        `A hundred guests, and 30 of them have taken one. None of the answers can be trusted. Follow them through the coins.`,
        walk(
          'The honest half=50 guests get heads and tell the truth. Of these, 15 say yes.|The other half=50 get tails. They toss again, and about 25 of them say yes, no matter what they did.|Together=15 and 25 make 40 yeses. That’s what the director sees.|Backward=The director knows about the coins. So: 40 minus 25 is 15, and that was only half of the guests. Times two, and it’s 30. That’s the right number, and nobody has confessed.',
          (i) =>
            shape(
              slots(
                [
                  'the_truth=15_yes*',
                  'the_truth=15_yes|the_coins=25_yes*',
                  'the_truth=15_yes|the_coins=25_yes|together=40*',
                  '40_−_25=15|times_two=30=',
                ][i],
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The lie belongs to you',
        `There’s something special about this trick. Usually, you tell a company the truth and hope that it takes good care of it. Here, the truth never *leaves* you. What arrives on the other side is already mixed up.

So you don’t have to trust anybody: not the company, not its employees, not a thief who steals the list in ten years. The noise was added on your side of the door. This is called the [[local model]], and large companies have used it since about 2014, for example to find out which emojis people like.`,
        compare(
          ':home: Mixed up at home=The phone tosses the coin. Nobody else ever knew the real answer.',
          ':server: Mixed up at the company=The company gets the truth and promises to blur it. That can be done well. But you have to believe it.',
        ),
      ),
    ],
    [
      page(
        'The price is a crowd',
        `Coins even each other out, but only if there are many of them. So how many people do you have to ask?`,
        choose('10 people|1,000 people|a million people', [
          '{} are far too few. If eight coins happen to land on heads, then the result is nonsense.',
          'With {}, the result is usually off by about three points. That’s enough for towels.',
          'With {}, it’s off by a tenth of a point. Now you can also ask about things that only one in a hundred does.',
        ]),
      ),
      page(
        'Ask me every day, and it’s gone',
        `One answer with a coin says little about you. But what if an app asks you the same question every day? After a month, there are 22 times yes and 8 times no. That wasn’t the coin anymore.

So a program has to remember its first answer, and always repeat the same lie. If the truth changes, for example how you’re feeling today, it’s harder. Then there has to be a limit for how much is asked at all. Remember this: privacy isn’t a switch. It’s more like money in your pocket, and each answer costs something.`,
        shape(
          row('yes yes no yes yes yes no yes', '', { from: false, name: 'Eight days, eight new coins' }),
          'One of them says nothing. All of them together say a lot',
        ),
      ),
    ],
  ),
  3152: lesson(
    [
      page(
        'Twelve people are ill. Who’s the twelfth?',
        `The Marabou counts how many guests have a cold, so that the doctor knows how much tea is needed. Yesterday it was 11, and today it’s 12. In between, only one person has arrived: Ben.

You remember the trick with the two averages. Each exact number has such a weak spot. So the hotel doesn’t say 12. It says 13, or 10, or 12 after all, and it rolls the dice for that each time. The doctor makes a large pot of tea either way.`,
        shape(
          slots('yesterday=11|today=12!|blurred=10_or_13_or_12=', true),
          'What the doctor needs, and what a spy needs, aren’t the same',
        ),
      ),
      page(
        'The same answer, with or without you',
        `That’s the whole idea, and you can say it in one sentence. It doesn’t promise secrecy. It promises that you make no difference.`,
        choose('With you|Without you|The difference', [
          '{} in the list, the answer is probably somewhere between 9 and 15.',
          '{}, it’s probably somewhere between 8 and 14. Nearly the same.',
          '{} is so small that nobody can tell from the answer whether you were in it. Then it can’t harm you, either, no matter what somebody already knows about you. This is called [[differential privacy]].',
        ]),
      ),
    ],
    [
      page(
        'A dial called epsilon',
        `How similar do the two answers have to be? There’s a dial for that, and it has the Greek name [[epsilon]]. If it’s small, both are almost the same, and there’s a lot of noise. If it’s large, the answer’s nearly exact, and so is the hint about you.

There’s no right setting that could be calculated. It’s a decision: how much is it worth to know it more exactly, and who pays for it? The nice part is that this decision is now a *number*. You can write it down, argue about it, and compare it.`,
        shape(
          curve(
            {
              'how far off': (n) => 1 / (0.2 + n * 0.4),
              'how much it says about you': (n) => 5 * (1 - Math.exp(-(0.2 + n * 0.4) / 2)),
            },
            [0, 10],
            'epsilon, from small to large',
            '',
            { top: 5 },
          ),
          'If one goes down, the other goes up',
        ),
      ),
    ],
    [
      page(
        'The budget',
        `Each answer gives away a little. If you ask twice, it’s twice as much. So you need a budget. Watch how quickly it’s gone.`,
        walk(
          'Full=The hotel decides: in total, no more than 1. That’s the budget for the whole list of guests.|First question=“How many are ill?” costs 0.3. What’s left is 0.7.|Second question=“How many come from Norway?” costs 0.3 as well. 0.4 is left.|Empty=After two more questions, there’s nothing left. Now the program doesn’t answer anymore, not even the director. It’s hard to accept, and it’s the only honest way.',
          (i) => shape(bars(['left:10=', 'left:7=', 'left:4*', 'left:0!'][i], undefined, 10)),
        ),
      ),
      page(
        'A country with blurred numbers',
        `In 2020, America counted its people and published numbers that had been changed on purpose, for the first time in this way. For a whole state, it makes no difference. For a street with four houses, the number can be quite wrong.

Some researchers and towns were angry, because they need the small numbers. Others said that it’s the only way to keep a promise to 330 million people. Both are right. But everybody can look up how much noise there is, and that’s new. Before, it was done in secret.`,
        table(
          'How many people?|Off by 3 means\n39,500,000 in a state|nothing at all\n4,200 in a small town|hardly anything\n9 in a street|a third',
        ),
      ),
    ],
  ),
  3153: lesson(
    [
      page(
        'Seven people with a key to the internet',
        `There’s a key that protects the address book of the whole internet. If it were lost, it would be a disaster. If it were stolen, too. So who should have it?

Nobody has it. In two buildings, far apart, there’s a copy in a safe, and it takes several people from all over the world to open it, each with a smart card. And if both buildings were gone, there are seven others who each keep a *piece*. Five of these seven have to come together. Two can be ill, or four can be bribed.`,
        shape(
          row('1= 2= 3= 4= 5= 6~ 7~', '', { from: false }),
          'Any five of seven are enough, and four are worth nothing',
        ),
      ),
      page(
        'Cutting it up doesn’t work',
        `The code is 7743. You could give Ana the 77 and Ben the 43. What’s wrong with that? Think about Ana’s evening.`,
        flip(
          'Cut up=Ana only has to try 100 numbers now, and not 10,000. The half is already most of the secret. And if Ben loses the note, the safe stays shut forever.',
          'Split properly=Ana gets a completely random number, 2918. Ben gets what’s missing: 4825. Together, it’s 7743. And each of the two alone has a random number that fits *every* code.',
          shape(slots('Ana=77_??!|left_to_try=100!', true)),
          shape(slots('Ana=2918=|Ben=4825=|left_to_try=10,000=', true)),
        ),
      ),
    ],
    [
      page(
        'A line through two points',
        `How do you do it so that any two of five are enough? Somebody had a beautiful idea for that in 1979. Draw a straight line that crosses the edge of the paper at the secret. Then choose five points on this line and give one to each person.

Somebody with *one* point knows nothing: through one point, there are lines in every direction, and they hit the edge everywhere. With *two* points, there’s only one line. Should it take three people? Then use a curve. It’s called [[secret sharing]].`,
        shape(
          curve(
            {
              'the line': (n) => 2 + n * 0.8,
              'could also be': (n) => 8 - n * 1.2,
              'or this': (n) => 5.5 - n * 0.37,
            },
            [0, 5],
            'people',
            'the secret is on this edge',
            { top: 9 },
          ),
          'They all go through the same point at the third person, and start somewhere else',
        ),
      ),
    ],
    [
      page(
        'Calculating with pieces',
        `It gets even better. You can *work* with the pieces without putting them together. Three people can add up their wages that way.`,
        walk(
          'Split=Each of three people cuts their wage into three random pieces.|Hand out=One piece stays, and the others go to the other two. Each piece looks like dice.|Add=Everybody adds up the three pieces in front of them. That’s still a random number.|Put together=Only now do they say their sums aloud and add them. The randomness cancels out, and what’s left is the sum of the wages.',
          (i) =>
            shape(
              cells(
                [
                  '2810 · ·/2640 · ·/3890 · ·',
                  '51* 90* 69*/17* 44* 79*/83* 2* 5*',
                  '51 90 69/17 44 79/83 2 5/151* 136* 153*',
                  '· · ·/· · ·/· · ·/151= 136= 153=',
                ][i],
                '',
                'Ana Ben Hedda sums',
              ),
            ),
        ),
      ),
      page(
        'The price of sugar beets',
        `In January 2008, 1,200 Danish farmers had to agree on a price for sugar beets. Nobody wanted to say what they’d accept, because that tells everybody how well the farm is doing. And nobody trusted the factory with the list.

So three computers, run by three different groups, each got random pieces. Together, they calculated the price in half an hour. None of them ever saw a single bid. It’s called [[secure computation]], and it was one of the first times that it was used for real money. Since then, banks and hospitals have used it, too.`,
        shape(
          web(
            'farmers:0:1* A:1:0 B:1:1 C:1:2 price:2:1=',
            'farmers>A farmers>B farmers>C A>price B>price C>price',
            '',
            130,
          ),
          'Three computers that don’t trust each other. That’s the point',
        ),
      ),
    ],
  ),
  3154: lesson(
    [
      page(
        'How do you show that you know?',
        `At the door, somebody asks for the password. If you say it, they know it, too. The guest in room 12 heard it as well. So each time you prove that you know a secret, it’s a little less of a secret.

Does it have to be like that? In 1985, three researchers asked if somebody can prove something *without* giving away anything else. It sounds like a riddle, and most people would say no. But it works. It’s called a [[zero-knowledge proof]].`,
        shape(
          slots('what_you_learn=it’s_true=|and_also=nothing=', true),
          'The word “zero” is meant literally',
        ),
      ),
      page(
        'Two pencils and a doubt',
        `Your friend can’t tell red from green. You have two pencils and say they’re different. How do you prove it?`,
        walk(
          'Behind the back=Your friend hides both behind their back, maybe swaps them, maybe not, and shows you one again.|You say it=“You swapped them.” You see it right away. Your friend knows that you’re right, but not why.|Luck?=If both were the same color, you could only guess, and you’d be right half of the time.|Again=After ten times, that’s 1 in 1,024. Your friend’s convinced now. And still has no idea which one’s red.',
          (i) =>
            shape(row(['?* ?', '?= ?', '1_in_2* 1_in_4 1_in_8', '1_in_1,024='][i], '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Why the other one has to surprise you',
        `The whole proof depends on the fact that you *can’t know* the question beforehand. If Ruben knew which side would be called, it’d be easy to wait there. And if your friend told you, “I’m swapping them now,” a parrot could do it.

So there are always three steps. First, you commit yourself. Then comes a question that nobody could’ve predicted. Then you answer. If you don’t know the secret, you can prepare for one question, but not for all of them.`,
        shape(row('go_in* call answer=', '', {}), 'The order is everything'),
      ),
    ],
    [
      page(
        'What could you do with it?',
        `It sounds like a game. But think of all the places where you show too much, just to prove one small thing.`,
        choose('Over 18|Enough money|The right person', [
          '{}? The bar sees “yes,” with a signature from the city. Not your birthday, not your name, and the city doesn’t find out that you were at a bar. Europe’s building that into digital ID cards right now.',
          '{} for the apartment? The landlord sees: “earns more than three times the rent.” Not how much, and not where.',
          '{}? You’ve known that one for a while. When you log in with a passkey or connect to a server, you prove that you have the key, and the key stays at home.',
        ]),
      ),
      page(
        'A proof doesn’t make anything true',
        `It’s easy to get carried away. A proof only says: the calculation is right. If the city has entered a wrong birthday, you’ll prove a wrong age, flawlessly.

It’s also hard to build. The programs behind it are complicated, and a small mistake in them means that somebody can prove anything at all. And it costs computing time. So first ask the simpler question from the beginning of this unit: does anybody need to know it in the first place?`,
        table(
          'It can show|It can’t show\nI know the secret|who told me about it\nthis sum is right|that the numbers were right\nI’m on the list|that the list is fair\nI’m over 18|that it’s me holding the phone',
        ),
      ),
    ],
  ),
  3155: lesson(
    [
      page(
        'The company that’s glad not to know',
        `When you send Ben a message, it goes through a company’s computers. There are two ways to do that. In the first one, it’s locked on the way to the company, opened there, and locked again for Ben. Everything’s encrypted, says the advertisement. That’s true. But in the middle, it lies open.

In the second one, only Ana’s and Ben’s phones have the key. The company carries a closed box. It can’t read along even if it wants to, or if somebody forces it to. That’s [[end-to-end encryption]].`,
        shape([
          row('Ana🔒 open! 🔒Ben', '', { from: false, name: 'On the way' }),
          row('Ana🔒 closed= 🔒Ben', '', { from: false, name: 'From end to end' }),
        ]),
      ),
      page(
        'How do you lock something for somebody who’s asleep?',
        `To agree on a key, both would have to be online. But it’s three in the morning, and Ben’s phone is off.`,
        walk(
          'A bowl of locks=When Ben set up the app, the phone left a hundred open padlocks with the company. The keys to them stayed on the phone.|Ana takes one=Ana’s phone gets one of them, puts something random inside and snaps it shut. Nobody but Ben can open it now.|Writing=From both random parts, Ana’s phone makes the first key and writes: “I can’t sleep.”|In the morning=Ben’s phone wakes up, finds the closed lock, opens it, and has the same key. They’ve never been online at the same time.',
          (i) =>
            shape(
              row(['locks* server Ana', 'locks Ana* ·', 'Ana* box🔒 Ben~', 'Ana box Ben='][i], '', {
                from: false,
              }),
            ),
        ),
      ),
    ],
    [
      page(
        'Two gears',
        `One key for all messages would be careless. If somebody gets hold of it once, then everything’s open, the last three years included. So the phones turn two gears.

The small one turns with *each message*. The new key is a fingerprint of the old one, and the old one is thrown away. So nobody can go back. The large one turns with *each reply*: a fresh secret is mixed in. So a thief loses the thread again. It’s called a [[ratchet]], after the tool that only turns in one direction. Billions of people use one each day.`,
        shape(
          cells('A1 A2= B1* B2 C1* C2', '', 'keys'),
          'The number goes up with each message, and the letter changes with each reply',
        ),
      ),
    ],
    [
      page(
        'Is it really Ben?',
        `The company hands out the locks. So what if it hands out a wrong one? Nothing on the screen would look different.`,
        choose('A lock from Ben|A lock from the company|The number', [
          '{} is what Ana expects. Then it’s all good.',
          '{} could have Ben’s name on it. Ana writes, the company opens it, reads, and locks it again for the real Ben. Nobody notices. You know this one: it’s the postcard trick from unit 3.',
          '{} helps. Both apps show a code of 60 digits that’s made from both locks. Ana and Ben compare it once, over breakfast. If it’s the same, nobody’s in between.',
        ]),
      ),
      page(
        'The ends are still open',
        `Between the phones, it’s about as safe as anything can be. So nobody attacks there. They look over your shoulder, or they get a program onto the phone. Ben takes a picture of the screen. Or the whole conversation is in a backup in the cloud, and that one has an ordinary lock to which the company has the key.

And the envelope is still visible: who, when, how often. End to end is a strong wall in a house with several doors. Close the backup, lock the phone, and choose whom you tell.`,
        table(
          'Protected|Not protected\nthe words on the way|who writes to whom, and when\nthe words on the server|the backup, unless you switch it on\nold messages, if a key is stolen|what’s on the phone itself\nphotos and calls|what Ben does with them',
        ),
      ),
    ],
  ),
  3156: lesson(
    [
      page(
        'Built so that it can’t',
        `There are two kinds of promises. “We don’t read your messages” is one. “We *can’t* read your messages” is the other. The first one depends on people: on today’s boss, on the next one, on somebody who’s angry or tired. The second one depends on how the thing is built.

This whole unit was about turning promises of the first kind into the second. It’s called [[privacy by design]]. It means that you think about it while the walls are still being drawn, and not when the hotel’s already full.`,
        compare(
          ':quote: Won’t=“Nobody looks at it without a reason.” Who decides what’s a reason?',
          ':lock: Can’t=There’s no key for it in the building. Whoever asks gets the same answer: we don’t have it.',
        ),
      ),
      page(
        'Which tool for which wish?',
        `You’ve got six tools now. They don’t compete with each other. Each one fits a different question. Begin with the question, then.`,
        choose('Yes or no|How many|Only for the other one|Nobody alone', [
          '{}? Over 18, on the list, paid. Take a signed ticket or a proof. It answers one question and nothing else.',
          '{}? For planning, for research, for towels. Take sums with noise, or let everybody toss a coin.',
          '{}? Messages, photos, medical letters. Lock it from end to end, and the house only carries it.',
          '{}? The master key, or a calculation between people who don’t trust each other. Split it up.',
        ]),
      ),
    ],
    [
      page(
        'Security and privacy aren’t the same',
        `A company can protect your data perfectly and still know far too much about you. That’s security without privacy. And somebody who keeps no data at all but leaves the door open has the opposite problem.

*Security* asks: who can get in? *Privacy* asks: why is it in there at all? You need both. And they help each other, because what you don’t keep doesn’t need a guard. It’s the same with people. If you respect them, you don’t ask for more than you need, and you look after what they’ve trusted you with.`,
        shape(
          cells(
            'a_full_vault! the_Marabou=/an_open_diary! open,_and_empty',
            'private:_no private:_yes',
            'secure not_secure',
          ),
          'Two questions, and four kinds of houses',
        ),
      ),
    ],
    [
      page(
        'A night at the Marabou',
        `It’s 11 in the evening, and you arrive at the hotel by the lake. Walk through the night with everything you know.`,
        walk(
          'At the desk=Henrike looks at your passport, nods, and gives it back. Nothing is copied. Your phone gets a ticket: room 7, until Sunday.|At the bar=The bar sees a green check mark. You’re old enough. What’s your name? It doesn’t know.|At night=You write to the front desk: “One more pillow, please.” The server carries a closed box. The guest in room 12 listens and hears noise.|In the morning=You check out. The kitchen throws away the note about the nuts. Your key’s deleted, and with it everything that was locked with it. “Have a good trip,” says Henrike, who will remember you. That’s allowed.',
          (i) =>
            shape(
              slots(
                [
                  'passport=seen,_given_back=|ticket=room_7*',
                  'over_18=yes=|name=unknown=',
                  'the_server=a_closed_box=|room_12=noise=',
                  'note=gone=|key=gone=|invoice=kept*',
                ][i],
                true,
              ),
            ),
        ),
      ),
      page(
        'What the guest in room 12 knows now',
        `The guest in room 12 has listened for nine units. They’ve heard keys, letters and footsteps, they’ve stood at the door with a package under their arm, and they’ve counted who sleeps where. And each time, it got a little quieter.

There’ll be new tricks, because there are always new doors. But the questions stay the same. What’s worth protecting? From whom? What happens if this wall falls? And do we need to know that at all? If you ask them early, you’ll build better things than most people. Good night.`,
        table(
          'Unit|One line to take along\nthink like a thief|what, from whom, and what if?\nletters and keys|a good lock is public, the key isn’t\nstrangers|check who’s on the other side\nthe page|text from outside stays text\nborders|count before you write\nthe line|ask again on another way\nthe night|know what’s normal\nthe trail|small things add up\nforgetting|don’t ask for what you don’t need',
        ),
      ),
    ],
  ),
}
