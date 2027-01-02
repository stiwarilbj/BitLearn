import { choose, compare, flip, lesson, page, table, walk } from '../../read/model.ts'
import { lines, row, shape, slots, web } from '../../structures/draw.ts'

export default {
  3129: lesson(
    [
      page(
        'Radio goes through walls',
        `Your phone doesn’t send its messages to the router. It shouts them into the room. The router listens, and so can everybody else who’s near enough, also in room 12. No cable, no trace, and nobody notices.

In 2010, somebody published a small add-on for a browser. In a café with open Wi-Fi, it showed a list of all the people around you who were logged in somewhere. One click, and you were them. A few years later, nearly every website was encrypted. Sometimes it takes a demonstration.`,
        shape(
          web(
            'phone:1:1* router:2:1= room_12:1:0! room_9:0:1 hallway:1:2',
            'phone-router phone-room_12 phone-room_9 phone-hallway',
            '',
            130,
          ),
          'It’s sent once, and it arrives everywhere',
        ),
      ),
      page(
        'The lock in the address bar',
        `Nearly every page begins with https today, and that’s a great thing. But what does room 12 still get to see?`,
        choose('The words|The name|The time|The amount', [
          '{} on the page are gone. Passwords, messages, pictures: nothing but noise.',
          '{} of the website is usually still there, because your computer asks for the address, and because the first greeting says whom it’s for.',
          '{} is always there. At 2 in the morning, somebody’s awake.',
          '{} is there, too. A film is big, a message is small, and a certain page might have a size that no other page has.',
        ]),
      ),
    ],
    [
      page(
        'Your network’s password isn’t a wall',
        `“But our Wi-Fi has a password!” says the director. It’s on a little card in all 63 rooms. Everybody who knows it is in the same hallway.

With older systems, a guest who knew the password and heard your phone say hello could read along. Newer ones, called WPA3, agree on a fresh key with each phone, just as you learned it in the third unit. That’s better. But the real protection travels along with your data: the encryption between your phone and the website. Then it doesn’t matter whose hallway it is.`,
        table(
          'Protection|From where to where\nWi-Fi password|from your phone to the router\nhttps|from your phone to the website\na tunnel|from your phone to the tunnel’s end',
        ),
      ),
    ],
    [
      page(
        'The twin in the lobby',
        `Room 12 doesn’t have to listen from outside. There’s a more comfortable way, and it only takes a small box in a backpack.`,
        walk(
          'A name=Room 12 sets up a small router, and calls it “Hotel Marabou,” too. Anybody may choose any name.|A familiar voice=Your phone knows that name. It takes the one with the stronger signal, without asking you.|In the middle=Now everything you send goes through room 12 first. It can listen, and also answer.|And the lock?=The false router can’t prove that it’s your bank. Your browser shows a large warning. *That’s* the moment to stop.',
          (i) =>
            shape(
              row(
                [
                  'you · router= bank',
                  'you twin! router= bank',
                  'you twin! router= bank',
                  'you* twin! router= bank',
                ][i],
                ['1:?', '1:same_name', '1:all_through_here', '1:no_proof'][i],
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'What remains, and for whom',
        `Should you be afraid of hotel Wi-Fi? Much less than ten years ago. If a page begins with https and your browser doesn’t complain, nobody in the building can read or change it.

What’s left is the outside of the envelope: where, when, how much. For most of us, that’s boring. For somebody who’s looking for a doctor, a lawyer or another job, it isn’t. Good protection doesn’t ask if you have something to hide. It works for the person who does, because it works for all.`,
        shape(
          slots('words=hidden=|name=often_visible*|time=visible!|amount=visible!', true),
          'The state of things in an ordinary café today',
        ),
      ),
    ],
  ),
  3130: lesson(
    [
      page(
        'Asking in a dark hallway',
        `“Where’s the bank?” your computer calls. It calls that many times a day, because it only knows names and needs numbers. Somebody answers: “198.51.100.7!” Your computer says thank you and goes there.

Who was that? The voice doesn’t say. And your computer writes the answer down, so that it doesn’t have to ask again. If it was wrong, it stays wrong for hours. Giving false answers to such questions is called [[spoofing]].`,
        shape(
          web(
            'you:0:1* room_12:1:0! server:2:1=',
            'you>room_12 room_12>you:over_here! you>server',
            '',
            120,
          ),
          'The nearer one is quicker, not more honest',
        ),
      ),
      page(
        'Three questions that believe anybody',
        `Your computer doesn’t only ask for websites. It asks for two other things as well, with the same kind of trust each time.`,
        choose('a name|a neighbor|the network itself', [
          'For {}, it asks a server: where’s `bank.example`? The false answer sends you to a false bank.',
          'For {}, it calls into the local network: who’s the router here? If room 12 answers, everything for the internet goes through room 12.',
          'For {}, it says: I’m new here, who am I, and whom should I ask? If room 12 is the first to answer, it gets to choose both.',
        ]),
      ),
    ],
    [
      page(
        'A number that only I know',
        `The first protection is as simple as a coat check. The question gets a random number, and only an answer with the same number counts. Somebody who can’t hear the question has to guess.

For many years, this number had 16 bits, so 65,536 possibilities. It sounded like a lot. Then, in 2008, a researcher found out how to make a server ask the same thing again and again, and each time, there was a new chance to guess. So the whole world quietly repaired its servers in one summer. Now there’s a second random number.`,
        shape(
          slots('one_number=65,536!|two_numbers=about_4,000,000,000=', true),
          'So many tickets are in the hat',
        ),
      ),
    ],
    [
      page(
        'Who can hear the question?',
        `A secret number helps against some attackers, and against others, it’s useless. It depends on where they’re sitting when you ask.`,
        flip(
          'Somebody far away=They only know *that* you’re asking. They send thousands of answers and hope. With two random numbers, they’d need luck for years.',
          'Somebody in the hallway=They hear the question, with its number. They simply copy it. Against them, only a signature helps, or an encrypted line to a server that you trust.',
          shape(row('4711?! 0815?! 1234?! 9999?!', '0:guessing', { from: false })),
          shape(row('7352!', '0:heard_it', { from: false })),
        ),
      ),
      page(
        'A wrong address, but the right proof',
        `Is everything lost after a false answer? You go to the address of room 12, and there’s a page that looks just like your bank. But before your browser shows anything, it wants to see the certificate, and room 12 has none for \`bank.example\`. So a warning appears, and that’s it.

That’s why it’s good to have several layers. Each of them assumes that the one before has failed. The question for an address was never safe, and for a long time, that was fine, because nobody relied on it alone.`,
        compare(
          ':globe: The address=Says where to go. It may be false, and you can’t see it.',
          ':shield: The certificate=Says who’s there. Room 12 can’t copy it, because the secret key is missing.',
        ),
      ),
    ],
  ),
  3131: lesson(
    [
      page(
        'A doorman who can only read',
        `At the back door of the Marabou’s network, there’s a doorman. This doorman doesn’t know anybody and can’t guess. There’s only a list: who, where to, yes or no. For each visitor, the doorman reads it from the top and stops at the first line that fits.

This is a [[firewall]]. It’s simple, and that’s its strength. But the order of the lines decides everything. “Everybody may” on top of “the card reader may not” means: the card reader may.`,
        shape(
          lines(
            '1  everybody    → internet   {yes}=\n2  guests       → inside     {no}!\n3  card reader  → internet   {no}~   never reached',
          ),
          'The third line is right, and nobody ever reads it',
        ),
      ),
      page(
        'The last line says the most',
        `What happens to somebody who isn’t on the list at all? That’s the most important choice, and it’s easy to forget.`,
        flip(
          'Yes, unless forbidden=Everything works right away, and nobody complains. And each new device, each forgotten service is open until somebody thinks of it.',
          'No, unless allowed=On the first day, three things don’t work, and you hear about all of them. What you forget is closed. *Forgetting* makes it safer.',
          shape(slots('printer=open!|old_server=open!|camera=open!|web=open=', true)),
          shape(slots('printer=closed=|old_server=closed=|camera=closed=|web=open=', true)),
        ),
      ),
    ],
    [
      page(
        'The way out matters, too',
        `Most people only think about who comes in. Look at it from the other side. A thief’s program is already in the kitchen’s card reader. What does it need now? A way *out*, to send what it has found and to get new orders.

The card reader only ever talks to one bank. So write exactly that down: this device, this bank, nothing else. Then the thief’s program sits there and can’t call home. And if the doorman notes down whoever was sent away, you have an alarm on top of it, for free.`,
        shape(
          web('reader:0:1* bank:2:0= thief:2:2!', 'reader>bank:yes reader-thief:no', '', 120),
          'One line in the list, and a stolen device becomes quiet',
        ),
      ),
    ],
    [
      page(
        'Ten years later',
        `A list like this grows. Nobody dares to delete anything. Look at four lines that you’ll find in nearly every old one.`,
        choose(
          '“test, please delete”|“everybody, everywhere”|“for Leonie’s laptop”|“the old rule, but again”',
          [
            '{} is seven years old. It opens the database for one afternoon.',
            '{} was for a day when nothing worked and somebody was in a hurry. After that, all lines below it have been decoration.',
            '{} names a number. The laptop’s long gone, and today, that number belongs to a guest’s phone.',
            '{} is there twice, with small differences. Only the upper one counts. People change the lower one, and then wonder.',
          ],
        ),
      ),
      page(
        'What a doorman can’t do',
        `The doorman sees the envelope: from whom, to whom, which door. What’s inside is encrypted, and that’s good. So a false mail from an allowed server comes in, and a guest who carries an infected laptop through the front door wasn’t even on the list.

A firewall makes the house smaller for attackers. It doesn’t make it safe. Write down for each line *who* wanted it and until when. It’s boring, and in three years, somebody will thank you.`,
        table(
          'It stops|It doesn’t stop\na way in that nobody needs|a false mail\na device that suddenly calls abroad|an infected laptop in the office\nguests in the staff network|a mistake in an open service',
        ),
      ),
    ],
  ),
  3132: lesson(
    [
      page(
        'An envelope around the envelope',
        `You put your letter into an envelope and write the clinic’s address on it. Then you put it into a *second* one, lock it, and address it to a company in Iceland. Room 12 sees only Iceland. There, somebody opens the outer envelope, finds the clinic’s address, and sends it on.

That’s a [[virtual private network]], or VPN: an encrypted line to somebody who passes your things on. From outside, it looks as if you were sitting over there.`,
        shape(
          web(
            'you:0:0* room_12:1:0! tunnel:2:0= clinic:3:0',
            'you-room_12 room_12-tunnel tunnel>clinic',
            '',
            70,
          ),
          'Room 12 carries a locked box and can’t see where it’s going next',
        ),
      ),
      page(
        'Two very different tunnels',
        `The same technology is used for two things that have little to do with each other. Ads like to mix them up.`,
        flip(
          'Into the office=Hedda works from home and needs the booking system, which isn’t on the internet. The tunnel ends *inside* the hotel. Both ends belong to people who trust each other.',
          'Out into the world=An app for three euros a month promises “military-grade security.” The tunnel ends at a company you’ve never met. You trust it with everything that your provider saw before.',
          shape(row('Hedda* tunnel= hotel=', '1:our_own', { from: false })),
          shape(row('you* tunnel? the_web', '1:whose?', { from: false })),
        ),
      ),
    ],
    [
      page(
        'You can’t remove trust, only move it',
        `Before, your provider saw which websites you visit. Now your provider sees nothing, and the tunnel’s owner sees it all. Is that better? It depends on who they are.

In a hallway full of strangers, or in a country that punishes people for reading the wrong things, it can be a lot better. At home, it’s often just a different company, sometimes one that lives on selling such lists. “We keep no logs” is a promise. You can’t check it from outside.`,
        compare(
          ':home: Your provider=You know its name, it has to follow your country’s laws, and it sees where you go.',
          ':globe: The tunnel’s owner=Somewhere else, under other laws, often with a name you’ve never heard. It sees where you go.',
        ),
      ),
    ],
    [
      page(
        'Cut the knowledge in pieces',
        `What if nobody had to be trusted? Send your letter through three strangers who don’t know each other. Each one learns very little.`,
        walk(
          'Pack=You put the letter into three envelopes, one inside the other, each locked for a different helper.|First helper=Sees you, opens the outer one, and finds the address of the second helper. Nothing more.|Second helper=Sees only the two others. It doesn’t know who began or where it ends.|Third helper=Sees the clinic, and has no idea who’s writing.',
          (i) =>
            shape(
              row(
                [
                  'you* 1 2 3 clinic',
                  'you= 1* 2= 3? clinic?',
                  'you? 1= 2* 3= clinic?',
                  'you? 1? 2= 3* clinic=',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'What no tunnel can hide',
        `All of this hides the *way*. It doesn’t hide you. Log in with your name at the other end, and everybody there knows who you are. Your browser also has many small habits that give it away. More about that in the eighth unit.

And somebody who watches both ends of the way at once can compare: here, something went in, and there, half a second later, something of the same size came out. So think first about *whom* you’d like to hide something from. After that, the right tool is often quite small.`,
        table(
          'From whom?|What helps\nroom 12 in the Wi-Fi|https, already there\nyour provider|a tunnel, or three helpers\nthe website itself|not logging in\neverybody at once|very hard',
        ),
      ),
    ],
  ),
  3133: lesson(
    [
      page(
        'From: whoever you like',
        `“I’m in a meeting. Please buy five gift cards at once and send me the codes. It’s a surprise, so don’t tell anybody. The director.” Kaspar is already looking for the company’s credit card.

This is [[phishing]]: a letter that pretends to come from somebody you trust. And it’s easy, because in an email, the sender is just a line of text, as on an envelope. Anybody can write anything there. That was in 1982, when everybody on the network knew everybody else.`,
        shape(
          lines(
            'From: {The Director <director@marabou.example>}*\nTo:   Kaspar\n\nIt’s {urgent}!, it’s a {secret}!, and I {can’t talk}! right now.',
          ),
          'Three words that should make you slow',
        ),
      ),
      page(
        'How it gets you to hurry',
        `These letters are bad at facts and good at feelings. Each one pulls the same few strings. Learn to notice the pull.`,
        choose('A boss|A deadline|A secret|A gift', [
          '{} is somebody you don’t want to keep waiting. So you don’t ask.',
          '{} means: “in one hour, your account will be closed.” You act before you’ve read it twice.',
          '{} cuts you off from the one thing that would help: asking somebody else.',
          '{} makes you curious. A package, a refund, photos of the party. Just click.',
        ]),
      ),
    ],
    [
      page(
        'Three lines against false senders',
        `The hotel can’t stop strangers from writing letters. But it can tell the world how to recognize its *own* ones. It publishes a list of its mail servers, puts a seal on each letter, and adds a request: if something comes in our name and has neither, throw it away.

Large mail companies read these three lines. Since 2024, they’ve demanded them from everybody who sends a lot of mail. If you own a domain, look up if yours has them. It’s an afternoon of work, and it protects the people you write to.`,
        table(
          'Line|What it says\nSPF|these servers send our mail\nDKIM|this is the key for our seal\nDMARC|reject whatever has neither, and send us a report',
        ),
      ),
    ],
    [
      page(
        'The name next door',
        `Now nobody can use your exact name anymore. So they register one of their own that looks like it. Look very closely.`,
        choose('rnarabou.example|marabou-booking.example|marabou.example.pay.example', [
          '{} begins with an r and an n. In a small font, that’s an m.',
          '{} could be real! It’s a completely different name, though, and anybody can buy it for ten dollars.',
          '{} belongs to `pay.example`. Everything in front of that is only decoration.',
        ]),
      ),
      page(
        'Don’t train people, give them a button',
        `The director wants a course where everybody learns to spot false mails. It helps a little. But the letters are written very well today, without spelling mistakes, and somebody who opens eighty mails a day will click on one. Everybody will, at some point.

So build for that day. A login that doesn’t work on a false page. A label on everything from outside. And a button, “This looks odd,” that leads to a person who says thank you. Too often, the first one who notices keeps quiet, out of embarrassment.`,
        shape(
          slots('of_100_people=96_don’t_click 4_click!|one_of_the_four=presses_the_button=', true),
          'Somebody always clicks. It’s enough if one of them says so quickly',
        ),
      ),
    ],
  ),
  3134: lesson(
    [
      page(
        'Ask through another door',
        `The mail says it’s from the director. How could Kaspar find out? By writing back? If somebody’s sitting in the director’s mailbox, they answer: “Yes, it’s me.” By calling the number at the bottom of the mail? The thief has written it there.

Kaspar takes the old phone list from the drawer. That number was there *before* the letter. And it’s a different way, one that the thief doesn’t hold in their hands. This is called checking [[out of band]].`,
        shape(
          web(
            'Kaspar:0:1* mail:1:0! list:1:2= director:2:1',
            'Kaspar-mail mail-director Kaspar-list list-director',
            '',
            130,
          ),
          'Two ways to the same person. A thief rarely holds both',
        ),
      ),
      page(
        'Is that really a second way?',
        `A code on your phone is meant to be a second way. But what does a thief need to get hold of it?`,
        choose('a text message|a code from an app|a key on your phone', [
          'For {}, they talk to the phone company: “I’ve lost my phone, please move my number to this card.” In 2019, that’s how somebody got into the account of Twitter’s own boss.',
          'For {}, they build a false page that asks for it, and type it in on the real page within thirty seconds.',
          'For {}, nothing of that works. It only answers to the real page, and there’s nothing that you could read out to anybody.',
        ]),
      ),
    ],
    [
      page(
        'Asked until you’re tired',
        `In September 2022, somebody had the password of a person who worked for a large taxi app. At the login, the real person’s phone asked: “Is that you?” No. And again. No. It went on for more than an hour. Then a message arrived: “Hi, I’m from IT. If you want it to stop, just press yes.”

The thief got in, and from there, nearly everywhere. Nobody had broken any encryption. The question was simply too easy to answer, and nobody got suspicious about how *often* it was asked.`,
        shape(
          row('no= no= no= no= no= no= yes!', '6:just_stop', { from: false }),
          'Six right answers, and one wrong one. The thief only needs one',
        ),
      ),
    ],
    [
      page(
        'Say what it’s about',
        `“Confirm?” is a bad question, because you can’t see what you’re saying yes to. At night, half asleep, nobody asks. Compare these two.`,
        flip(
          'Is that you?=You just wanted to log in somewhere anyway. Or did you? It’s quicker to press yes than to think about it.',
          'Pay 5,000 euros to room 12?=You see at once that something’s wrong, even at two in the morning, and even if your computer shows something completely different.',
          shape(slots('phone=Is_that_you?_[yes]!', true)),
          shape(slots('phone=€5,000_→_room_12_[yes]=', true)),
        ),
      ),
      page(
        'Two ways are twice as much only if …',
        `Two checks are only worth two if they can’t fail for the same reason. The password and the code in the same app on the same phone: whoever has the phone has both. Two people who read the same false letter: both believe it.

So whenever somebody says “We check that twice,” ask what a thief would need to get past *both*. If the answer is one thing, then it was only one check, and it had a nicer name.`,
        table(
          'Twice?|In truth\npassword and code, both on the phone|once\nmail, and a mail back|once\nmail, and a call to the old number|twice\nletter, and somebody else who reads the letter|once, or a little more',
        ),
      ),
    ],
  ),
  3135: lesson(
    [
      page(
        'Nobody broke in',
        `It’s ten past five on a Friday. “The boat builder has a new account,” the director writes. “Please send the 48,000 today, or we lose our place. I’m about to get on a plane.” The boat builder is real. The bill is real. The amount is right. Only the account isn’t.

This trick has no virus and no hole. It’s only a letter. And in the statistics of the American police, it costs companies nearly three billion dollars a year, far more than all the locked computers.`,
        shape(
          slots('boat_builder=real=|bill=real=|€48,000=real=|new_account=false!', true),
          'Three out of four things are right. That’s why it works',
        ),
      ),
      page(
        'They’ve been reading along',
        `How did the thief know about the boat? Somebody has been sitting in the boat builder’s mailbox for weeks. Go through it.`,
        walk(
          'Week 1=Somebody at the boat builder’s typed the password into a false page. A rule now forwards all mails about “bill” and “account.”|Week 2=The thief reads. Who pays whom, how much, how do they write to each other? Who’s on vacation?|Week 3=The real bill goes out, 48,000 euros. The thief waits.|Friday=Now comes the second letter, in the same tone, with the same greeting, in the same conversation. Only the account is new.',
          (i) =>
            shape(
              row(
                [
                  'in! · · ·',
                  'in~ reading! · ·',
                  'in~ reading~ bill ·',
                  'in~ reading~ bill new_account!',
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
        'Even the voice, even the face',
        `“Then I’ll call the director,” says Kaspar. Good! But who called whom? In 2024, somebody at a large engineering company joined a video call with the head of finance and several colleagues. They all looked right and sounded right, and they asked for a few transfers. All of them were fakes, made by a computer. It cost 25 million dollars.

A voice doesn’t prove anything anymore. What still helps is the *direction*: you call, and you use a number you already had. That’s much harder to prepare for.`,
        compare(
          ':phone: They call you=You hear a voice that you know. It proves nothing today.',
          ':file: You call them=On the number from last year’s file. That’s very hard to fake.',
        ),
      ),
    ],
    [
      page(
        'The habit that has no exceptions',
        `The office writes three sentences on a card. What makes them strong isn’t what they say, but for whom they’re valid.`,
        choose('new accounts|large amounts|hurry', [
          'For {}, somebody calls back. Always, also if the letter says that it isn’t necessary.',
          'For {}, two people have to agree, and the second one starts from the beginning and doesn’t just look at the first one’s notes.',
          'For {}, there’s a rule: the more urgent it is, the slower we get. A real business partner understands that on Monday, too.',
        ]),
      ),
      page(
        'The director gets a call',
        `On Friday, at 5:25 p.m., Kaspar calls. The director is sitting in the garden and knows nothing about a boat builder’s new account. There’s a short silence. Then comes the sentence that matters more than any program: “Thank you for calling.”

If people get scolded for asking, they stop. Two big internet companies paid false bills for a hundred million dollars, over two years. Surely, somebody there had a funny feeling. Make sure that in your house, it’s easy to say it out loud.`,
        table(
          'This unit|The line that stays\nlistening|encrypt from end to end, not only to the router\nfalse answers|the first one isn’t the right one\nrules|narrow ones on top, and “no” at the end\nfalse letters|slow down when it’s urgent\na second way|one that was there before',
        ),
      ),
    ],
  ),
}
