import {
  balance,
  choose,
  compare,
  dial,
  flip,
  formula,
  lesson,
  page,
  steps,
  table,
  tiles,
  trio,
  walk,
} from '../../read/model.ts'
import { bars, lines, shape, slots, spans, tree, web } from '../../structures/draw.ts'

export default {
  3094: lesson(
    [
      page(
        'Three promises',
        `The Hotel Marabou has 63 rooms and a lake in front of it. Henrike has been the night porter here for thirty years, and knows who snores, who cries, and who isn’t in their own room. Henrike says nothing about it. Samir started on Monday and looks after the keys and the computers.

Guests rely on three things without ever saying so. What they tell you stays *secret*. What’s in the book is *correct*. And what they need is *there*. In security, this is called [[confidentiality]], [[integrity]] and [[availability]]. Everything in this course protects at least one of them.`,
        trio('Secret|Correct|There', 'Safe'),
      ),
      page(
        'One night, three accidents',
        `It’s easy to think that security is about thieves who take something. Look at what was stolen in each of these cases.`,
        walk(
          'At 11=Somebody takes a photo of the guest list and puts it back. Nothing’s missing. But the list isn’t secret anymore.|At 1=Somebody changes a 6 into a 9. The guest in room 214 misses a flight. The list is there, and it’s wrong.|At 3=Somebody pours glue into the front door lock. Nobody has read or changed anything. And still, 20 people are standing in the rain.',
          (i) =>
            shape(
              lines(
                [
                  '{214  M. Okafor    wake-up at 6}!\n{305  L. Brandt    two nights}!',
                  '214  M. Okafor    wake-up at {9}!\n305  L. Brandt    two nights',
                  '{214  M. Okafor    wake-up at 6}-\n{305  L. Brandt    two nights}-\n{the door to the book won’t open}!',
                ][i],
              ),
              ['Not secret', 'Not correct', 'Not there'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'They pull in different directions',
        `Put the guest list into a safe, and it’s very secret. If the key gets lost, it’s also gone. Make ten copies, and it’s always there, in ten places where somebody can read it. Let everybody correct mistakes, and it’s more up to date, until somebody corrects the wrong thing.

So “is it secure?” is half a question. The other half is: *which of the three matters most here?* Only then can you decide what you’re willing to pay, and in which of the other two.`,
        balance('One copy in a safe', 'Ten copies on ten desks', 0),
      ),
    ],
    [
      page(
        'What matters most?',
        `The same three promises are worth different amounts in different places. Change the thing, and see how the order changes.`,
        choose('a diary|the height of a bridge|an emergency number|the minibar list', [
          'With {}, secret comes first. If it’s lost, that’s sad. If everybody reads it, it’s worse.',
          'With {}, correct comes first. Everybody may know it. But if the sign is wrong by half a meter, a truck gets stuck.',
          'With {}, there comes first. It has to work at 3 in the morning, even if somebody overhears it.',
          'With {}, nothing is dramatic. Don’t spend more on it than a bag of peanuts is worth.',
        ]),
      ),
      page(
        'Two more questions',
        `Sometimes it also matters *who* said something, and whether they can deny it later. These two aren’t extra promises. They’re about where a piece of information comes from, so they belong to “correct.”`,
        table(
          'Question|At the reception\nWas it really you?|Somebody calls and says: “It’s room 12. Please give my key to my friend.”\nCan you deny it later?|“I never ordered a bottle of champagne for 400 euros!”',
        ),
      ),
    ],
  ),
  3095: lesson(
    [
      page(
        'Somebody, but who?',
        `“We have to protect ourselves against hackers,” says the director. “Against which ones?” asks Henrike. That sounds like a strange question, but it’s the first one you need to answer.

A bored kid tries a few passwords and goes to bed. Someone who was fired last month still has a key. A reporter would call, sound charming, and ask. And a secret service could do nearly anything, but why would it want your cake recipe? If you don’t say who you mean, you’ll buy a steel door against somebody who walks in through the kitchen with their own key.`,
        tiles(
          ':moon: Bored kid=Has a lot of time, no plan and no money.|:key: Former cook=Has an old key, and knows when nobody’s around.|:phone: Reporter=Has a good story, and a budget.|:crown: Secret service=Has everything, including patience.',
        ),
      ),
      page(
        'Three things to write down',
        `A description of who you’re up against is called an [[attacker model]]. It fits on a small card. Go through one of them.`,
        walk(
          'What do they want?=The guest list, because a minister is on it. They don’t care about the silver spoons.|What can they do?=Call us. Write emails. Offer money to somebody who works here. They can’t climb through a window without risking their job.|What do they know?=Assume: everything that’s written down anywhere. Names of the staff, the layout of the house, and how our computer works.',
          (i) =>
            shape(
              lines(
                `The reporter\n{wants}${i === 0 ? '*' : '-'}   the guest list\n{can}${i === 1 ? '*' : '-'}     call, write, pay\n{knows}${i === 2 ? '*' : '-'}   everything except our keys`,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The most dangerous one has a badge',
        `Most people picture a stranger in a hood. But look at who already knows the alarm code: everybody who works here, and everybody who *used* to work here. They don’t have to break in. They only have to do something they shouldn’t.

That doesn’t mean you should distrust everyone. It means that nobody should have more than they need, and that a key comes back on the last day of work. It’s boring, it costs nothing, and it stops somebody who no alarm would ever stop.`,
        shape(
          slots(
            'Stranger=window! door!|Guest=hallway Wi-Fi door!|Staff=hallway Wi-Fi desk kitchen|Former_staff!=hallway desk! kitchen!',
            true,
          ),
          'What each of them can use without breaking anything. Red needs some effort or shouldn’t work anymore',
        ),
      ),
    ],
    [
      page(
        'Be honest about the last one',
        `There are visitors that a hotel can’t stop. Saying so isn’t giving up. It tells you what to do instead.`,
        flip(
          'We’re safe against everyone=That’s a sentence nobody can keep. So nobody knows what was forgotten, and the minister discusses everything in the lobby.',
          'We’re not safe against a secret service=So important talks happen somewhere else. And everything that’s kept here is something we could bear to lose.',
        ),
      ),
      page(
        'A card for your own things',
        `Try this with your phone, or with a project at work. Three lines are enough to end many arguments about security.`,
        shape(
          lines(
            'We protect  the photos on my phone\nagainst     somebody who finds it on a train\nwho can     try codes, and take it apart\n{but not     against somebody I’d tell the code}*',
          ),
          'The last line is the most honest one',
        ),
      ),
    ],
  ),
  3096: lesson(
    [
      page(
        'Six spoons in a safe',
        `Nobody spends a night with a drill for six silver spoons. They’re worth 90 euros, the drill costs 200, and then there’s the risk of meeting Henrike. So the spoons are safe, although any decent thief could get them.

That’s a comforting thought. You don’t have to make a break-in *impossible*. It’s enough if it costs more than it brings. An attacker calculates, too, even if only in their head.`,
        formula(
          'what it brings:the prize|×|how often it works:the chance|<|what it costs:time, tools, risk',
        ),
      ),
      page(
        'The same lock, twice',
        `A good lock takes an expert three hours. Is that a lot? It depends on what’s behind the door. Change the prize.`,
        dial(
          'Prize in euros',
          '90|900|*9000|90000',
          (n) =>
            n < 1000
              ? 'For {} euros, nobody works through three hours at night. The lock is more than good enough.'
              : n < 20000
                ? 'For {} euros, three hours are a good hourly wage. This lock needs a friend: a camera, or Henrike.'
                : 'For {} euros, somebody brings two experts and a van. Three hours are nothing. Don’t keep it here at all.',
          (n) => ({
            ...shape(
              bars(
                `3_hours,_tools,_risk:${1500} the_prize:${Math.min(n, 12000)}${n > 1500 ? '!' : '='}`,
                1500,
                12000,
              ),
            ),
          }),
        ),
      ),
    ],
    [
      page(
        'A million doors at once',
        `On the internet, this calculation looks different. A burglar can only rattle at one door at a time. A program can try a million accounts before breakfast, and each try costs next to nothing. So even a success rate of one in a thousand is a good business.

That’s why “who would want to hack *me*?” is the wrong comfort. Nobody picked you. You were number 418,223 on a list.`,
        shape(
          web(
            'program:0:1* you:3:0! bakery:3:1 museum:3:2 bank:2:0 school:2:2',
            'program>you* program>bakery program>museum program>bank program>school',
          ),
          'Nobody thinks about where the arrows go',
        ),
      ),
    ],
    [
      page(
        'Where you can turn the screw',
        `The calculation has three numbers, and you can change any of them. Often the cheapest one isn’t the one you think of first.`,
        choose('the prize|the chance|the cost', [
          'Make {} smaller: keep less money in the drawer, and don’t store card numbers at all.',
          'Make {} smaller: a second proof at the login, so a stolen password alone is worth nothing.',
          'Make {} higher: after five wrong tries, the next one has to wait. For one person that’s annoying, and for a program it’s the end.',
        ]),
      ),
      page(
        'Your side has a calculation, too',
        `A fence for 10,000 euros around a bicycle for 300 is a mistake, even if it’s a wonderful fence. Multiply how bad something would be by how likely it is in a year. The result is the [[expected loss]], and it’s a good upper limit for what you should spend against it.`,
        table(
          'What happens|Damage|Chance per year|Expected loss\nBicycle stolen|€300|20%|€60\nGuest data leaked|€80,000|3%|€2,400\nFire in the computer room|€200,000|0.2%|€400',
        ),
      ),
    ],
  ),
  3097: lesson(
    [
      page(
        'What if they find the manual?',
        `Two lock makers would like to sell Samir something. The first one whispers: “Our lock is secure because nobody knows how it works.” The second one puts the full construction plan on the table. “Take it with you. It only opens with the key.”

Which one would you buy? In 1883, a Dutch linguist named Auguste Kerckhoffs wrote down an answer that still holds: a system should stay secure even if the enemy gets hold of everything except the key. That’s [[Kerckhoffs’s principle]].`,
        compare(
          ':eye: Secret plan=Everybody who has ever worked on it can give it away. Then all 63 doors are open.',
          ':key: Secret key=Everybody may know the plan. If a key gets lost, you change that one key.',
        ),
      ),
      page(
        'What happens after a leak?',
        `Somebody always talks at some point. So the interesting question is how long it takes until everything’s fine again. Compare two kinds of secrets.`,
        flip(
          'The plan leaks=New locks for 63 doors, and somebody has to invent them first. That takes three months, if it goes well.',
          'A key leaks=A new key for that door, before lunch. The plan stays as it is.',
          shape(spans('Secret plan:0-20= 20-110_open!', 120, 'days')),
          shape(spans('Secret key:0-20= 20-21! 21-120=', 120, 'days')),
        ),
      ),
    ],
    [
      page(
        'Hidden isn’t locked',
        `The bookkeeper has put a list on the website, at an address that nobody knows: \`/guests-2026-final2.html\`. There’s no link to it. So nobody will find it, right?

But browsers remember addresses, and search engines find odd paths. And programs simply try the usual names. An address is written down in far too many places to be a key. This is called [[security by obscurity]]. It may be a curtain in front of the door. It’s never the door.`,
        shape(
          lines(
            'GET /guests.html             404\nGET /guests-2026.html        404\nGET /guests-2026-final.html  404\nGET /guests-2026-final2.html {200 OK}!',
          ),
          'Four tries. A program needs less than a second for that',
        ),
      ),
    ],
    [
      page(
        'The most famous contest',
        `How do you find a cipher that the whole world can rely on? You ask the whole world to break it.`,
        walk(
          '1997=An American agency invites everybody to propose a new cipher. All the plans have to be public.|1998=Fifteen teams from all over the world take part. And then everybody tries to break everybody else’s work.|2000=One called Rijndael, by two Belgians, wins. Nobody found a serious weakness.|Today=It’s called AES, and it’s in every phone. You can read how it works in any library, and it’s as strong as ever.',
        ),
      ),
      page(
        'So is hiding always bad?',
        `No. A safe behind a painting is still a safe, and the painting doesn’t hurt. You don’t have to print your network plan on the menu, either. It just can’t be the reason why you sleep well. Ask yourself: if this were in the newspaper tomorrow, what would we have to change?`,
        table(
          'In the newspaper tomorrow|What you’d have to do\nThe name of our cipher|nothing\nOur network plan|nothing urgent\nThe key to the safe|change it today\n“Our system is secret”|worry',
        ),
      ),
    ],
  ),
  3098: lesson(
    [
      page(
        'Start with the goal',
        `Samir has made a list: better passwords, a new lock for the office, cameras, a shredder. It’s a good list, and nobody knows whether anything is missing.

Turn it around. Write down what a thief *wants*, and draw it at the top. Below it, write all the ways to get there. Below each way, what it takes. This is an [[attack tree]]. Bruce Schneier made this kind of drawing popular in 1999, and it’s still one of the quickest ways to find out what you’ve forgotten.`,
        shape(
          tree('(Read_the_list* (At_the_desk Be_alone Password) (Ask Pay Lie) Paper_bin)', '', {
            calls: true,
          }),
          'The goal is at the top, and the ways to it are below',
        ),
      ),
      page(
        'One is enough, or both',
        `There are two kinds of branches, and it makes a big difference which one you’re looking at. Look at both, one after the other.`,
        flip(
          'One is enough=Pay somebody *or* lie to somebody. The thief takes the cheaper one. So you have to close both.',
          'Both are needed=Be alone at the desk *and* know the password. The prices add up. So it’s enough if you close one of them.',
          shape(tree('(Ask/€10! Pay/€60 Lie/€10!)', '', { calls: true })),
          shape(tree('(At_the_desk/€25 Be_alone/€20 Password/€5)', '', { calls: true })),
        ),
      ),
    ],
    [
      page(
        'The price climbs up the tree',
        `Write a price at each leaf. It can be euros, hours or just “easy” and “hard.” Then go up. Where one way is enough, take the *smallest* number. Where both are needed, *add* them.

What arrives at the top is what a break-in costs you. And the way down along the small numbers is where it’ll happen. In Samir’s tree, that’s the paper bin. None of the four things on the list would have helped, except the shredder, which was at the very bottom.`,
        shape(
          tree(
            '(Read_the_list/€5! (At_the_desk/€25 Be_alone/€20 Password/€5) (Ask/€10 Pay/€60 Lie/€10) Paper_bin/€5!)',
            '',
            { calls: true },
          ),
          'The red way is the cheapest one',
        ),
      ),
    ],
    [
      page(
        'What did we forget?',
        `A tree is never complete. But it asks better questions than a list. Point at a branch and ask somebody from another department.`,
        choose('Paper bin|Password|Be alone', [
          '“{}?” asks the cleaner. “We empty it at six. But the bags stand in the yard until eight.”',
          '“{}?” asks the cook. “It’s on a note under the keyboard. I thought everybody knew that.”',
          '“{}?” asks Henrike. “Between four and five, there’s nobody at the desk. That’s when I do my round.”',
        ]),
      ),
      page(
        'When to stop',
        `You could go on forever, down to the brand of the crowbar. Nobody would ever read that. Four rules keep the drawing useful.`,
        steps(
          'One tree for each goal, not one for everything|Stop when a leaf has a price|Work on the cheapest way, then draw it again|Look at it once a year, because prices fall',
        ),
      ),
    ],
  ),
  3099: lesson(
    [
      page(
        'A chair in the door',
        `The door to the yard closes by itself, and it only opens with a card. Very secure. And every evening, there’s a chair in it. The cooks smoke out there, and nobody wants to look for their card eight times with wet hands.

Who made a mistake here? It’s tempting to say: the cooks. But a rule that gets in the way of people’s work will be bent, by friendly people, with good reasons. If you don’t plan for that, you haven’t planned a door. You’ve planned a chair.`,
        compare(
          ':file: On paper=The door is closed 24 hours a day.',
          ':users: In real life=It’s open from five to eleven, and nobody tells you.',
        ),
      ),
      page(
        'A new password every month?',
        `For many years, this was a rule in nearly every company. Then somebody looked at what people really do. Follow one password through the months.`,
        walk(
          'January=“Marabou2026!” It took a while to think of it, and it’s long enough.|February=“Marabou2026!!” Well, it’s different.|March=“Marabou2026!!!” You can see where this is going. So can a thief who knows one of them.|Today=The American agency NIST advises against such a rule. Change a password when there’s a reason, such as a leak. And make it long.',
          (i) =>
            shape(
              lines(
                [
                  '{Marabou2026!}=',
                  'Marabou2026!{!}*',
                  'Marabou2026!!{!}*',
                  '{four storks walk home slowly}=',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'People have a budget',
        `Everybody at the hotel gives security a few minutes each day. Not because they’re lazy, but because there are guests waiting. When your rules cost more than that, they don’t work a little less well. They flip: a note under the keyboard, one account for the whole shift, a chair.

So treat those minutes like money. Spend them where they help the most, and stop asking for the rest.`,
        shape(
          bars('unlock_screen:6* new_password:1 key_list:2 alarm_test:1', 5),
          'Minutes per day for one person. The line is where most of them lose patience',
        ),
      ),
    ],
    [
      page(
        'Make the safe way the short way',
        `The best rules are those that nobody notices, because following them is less work than breaking them. Try three of them.`,
        choose('door|password|report', [
          'The {}: put a small table outside, and a card reader that works through a wet apron. The chair goes back to the kitchen.',
          'The {}: give people a program that remembers their passwords. Now a random one with 20 letters is *less* work than “Marabou.”',
          'The {}: “I think I clicked on something stupid.” Thank everybody who says that. If they’re afraid of you, you’ll find out three weeks later.',
        ]),
      ),
      page(
        'A test for each new rule',
        `Before you introduce one, spend a shift with the people it’s for. Carry their trays, open their doors. Then answer these questions honestly.`,
        table(
          'Question|A bad sign\nHow often a day?|more than ten times\nWhat does it cost each time?|more than a few seconds\nWhat happens when it fails?|“then I can’t work”\nWhat’s the easiest way around it?|you can think of one right away',
        ),
      ),
    ],
  ),
  3100: lesson(
    [
      page(
        'Tomorrow at nine',
        `Three ministers are coming to the Marabou. They’ll talk about fish in the lake, and somebody would love to know what they say. The director has called Samir into the office. “Make it safe. You have until tomorrow, and seven coins.”

Samir feels a little sick, and then remembers this week. What do we have to protect? From whom? Which ways are there, and what do they cost? You can’t do everything. But you can do the right things first.`,
        steps('What’s it worth?|Who wants it?|Which ways in?|What helps the most?|What’s left?'),
      ),
      page(
        'From fear to a list',
        `“Something could happen” is hard to work with. Turn each worry into a line with two numbers, and it becomes a list you can sort.`,
        walk(
          'The speech leaks=Very bad, and fairly likely. There are forty people in the house.|A fake delivery=Somebody in an overall with a large box. Bad, and it’s easy to try.|No power=Annoying, and the building is old.|Sorted=Now you can see where to begin. Not with the steel door, although that one was the director’s favorite.',
          (i) =>
            shape(
              bars(
                [
                  'speech_leaks:27!',
                  'speech_leaks:27! fake_delivery:15*',
                  'speech_leaks:27! fake_delivery:15* no_power:6',
                  'speech_leaks:27! spied_Wi-Fi:20! fake_delivery:15* lost_badge:15* no_power:6',
                ][i],
                undefined,
                30,
              ),
              'Chance × damage',
            ),
        ),
      ),
    ],
    [
      page(
        'Two measures, one danger',
        `“Talk only in room 3” helps against a leaked speech *and* against spying on the Wi-Fi. A second guard helps against a fake delivery, but if you call each supplier back, there’s not much left for the guard to do.

So don’t add up what each measure is worth on its own. Ask what it’s worth *after* the others are in place. A cheap measure that covers a gap is better than an expensive one in a spot that’s already covered.`,
        shape(
          slots(
            'Speech_leaks=Room_3= own_Wi-Fi=|Fake_delivery=call_back= guard- steel_door-|No_power!=',
            true,
          ),
          'Gray: not much left to do. Red: nobody takes care of it',
        ),
      ),
    ],
    [
      page(
        'Say what’s left',
        `After everything’s done, some danger remains. It’s called [[residual risk]]. What you do with it is a decision, and it isn’t Samir’s alone.`,
        choose('accept it|pass it on|avoid it', [
          'You can {}: “If the power fails, we’ll light candles. Please sign here.”',
          'You can {}: an insurance pays for the damage. It doesn’t bring a secret back, though.',
          'You can {}: the ministers don’t talk about the secret part here at all. That one’s free, and hard to beat.',
        ]),
      ),
      page(
        'What you can take along',
        `The ministers left, and nothing happened. Was that because of the plan, or luck? You rarely know that in security. What you do know is *why* you did each thing, and that’s what you can improve next time. In the next unit, we’ll look at the most beautiful tool of all: letters that nobody can read.`,
        table(
          'Question|From this unit\nWhat’s it about?|secret, correct, there\nWho?|what they want, can do and know\nHow?|a tree, and its cheapest branch\nHow much?|less than the expected loss\nFor whom?|for people who are busy',
        ),
      ),
    ],
  ),
}
