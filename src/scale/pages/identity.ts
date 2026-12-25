import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  tiles,
  story,
  note,
  wire,
  labels,
  table,
  letter,
  strip,
  lengths,
  mock,
  ladder,
  box,
  waffle,
  formula,
} from '../../read/model.ts'

export default {
  1440: lesson(
    [
      page(
        'P@ssw0rd!',
        `For years, sign-up pages asked for a capital letter, a number and a symbol. So people took the word they knew and wrote \`P@ssw0rd!\`. Hard to remember for you, and one of the first things a computer tries.

A thief doesn't sit there and type. A program works through lists: common words, names, years, and all the usual tricks, such as 0 for o. Only if that fails does it try every possible combination. Against that, just one thing helps. There have to be so many combinations that it takes forever, and nothing makes the number grow as fast as *length*.`,
        lengths(
          'Eight with symbols:9|Twelve small letters:144|Fifteen small letters:2330000',
          ' h',
          'Until a fast thief has guessed it, on average',
        ),
      ),
      page(
        'One more character',
        `Each extra character multiplies the work. With small letters alone, that's times 26, every time. See how fast that adds up to something.`,
        dial(
          'Small letters, made up by chance',
          '8|10|12|15',
          (n) =>
            ({
              8: 'With {} letters, a fast thief needs a second. That’s not a lock. It’s a curtain.',
              10: 'With {} letters, it’s about 12 minutes.',
              12: 'With {} letters, it’s six days. Better, but not good.',
              15: 'With {} letters, it’s 266 years. Three more characters did that, and no symbol was needed.',
            })[n]!,
          (n) =>
            table(
              'Length,A fast thief needs/' +
                ['8,1 second', '10,12 minutes', '12,6 days', '15,266 years']
                  .slice(0, [8, 10, 12, 15].indexOf(n) + 1)
                  .join('/'),
            ),
        ),
      ),
    ],
    [
      page(
        'Four words and a dice',
        `Fifteen random letters are hard to remember. Words are easier. Take a list of 7,776 words, roll dice to choose six of them, and you get something like "lamp orbit velvet seven coach plum". You'll know it by tomorrow, and a fast thief needs about 35,000 years.

It only works if chance does the choosing. "I love my dog Bella" has five words too, but nobody would need long for it. And for the 90 other sites you use, don't remember anything. A password manager makes up something long for each one. You only have to know one good password: the one for the manager.`,
        strip(
          'lamp|orbit|velvet|seven|coach|plum',
          [],
          '× 7,776|× 7,776|× 7,776|× 7,776|× 7,776|× 7,776',
        ),
      ),
      page(
        'It depends on where they’re guessing',
        `The same eight characters can be safe or useless. What counts is how often per second a thief can try.`,
        choose(
          'At the sign-in page|Stolen list, slow lock|Stolen list, fast lock',
          [
            '{}: ten tries a minute, then you’re locked out. Eight random characters are plenty.',
            '{}: 10,000 a second. Eight random characters hold for thousands of years.',
            '{}: 100 billion a second, with a few graphics cards. Eight characters are gone overnight.',
          ],
          (i) =>
            table(
              'Where,Tries per second/' +
                ['Sign-in page,one every 6 seconds', 'Slow lock,ten thousand', 'Fast lock,100 billion'][
                  i
                ],
            ),
        ),
      ),
    ],
    [
      page(
        'Rules that help, and rules that don’t',
        `The American institute NIST wrote much of the old advice, and has since taken it back. Its current guidelines, from 2025, sound almost relaxed. At least 15 characters if the password is all you have. No rules about capitals and symbols. No new password every 90 days, because people just turn \`Summer25\` into \`Autumn25\`. Change it only if there's a sign that it has been stolen.

One new rule was added: check whether a password is on a list of known leaked ones, and refuse those. And let people paste. Whoever blocks that is locking out password managers.`,
        compare(
          'Out of date=Symbols required, a new one every 90 days, no pasting',
          'What helps=Long, never leaked anywhere, straight from a password manager',
        ),
      ),
    ],
  ),
  1441: lesson(
    [
      page(
        'A list nobody should have',
        `Your shop has to check passwords. So it stores them, right? Then there's a list somewhere with a million names and passwords. Someday, somebody will steal it, sell it, or find it on an old laptop.

The trick is not to have such a list. Instead of the password, you store a *fingerprint* of it, called a [[hash]]. It's easy to calculate from the password, and there's no way back. If someone signs in, you take the fingerprint again and compare. You can check a password without knowing it. You can't look it up either, and that's just the point.`,
        wire('sunshine:0:0|de9bf3506374:2:0', '0>1 Easy|1>0x No way back', [1]),
      ),
      page(
        'The thief is guessing',
        `There's no way back, but there's a way around. The thief takes the fingerprint of a million common passwords and compares.`,
        walk(
          'Take a word=“sunshine”. It’s near the top of every list.|Make a fingerprint=The same calculation as in your shop: `de9bf3506374`.|Search the list=Two people have it, Ana and Cleo. Both accounts are open.|Do it once, use it forever=The thief keeps the results. Next time, with another shop’s list, it’s just a matter of looking up.',
          (i) =>
            table(
              [
                'Name,Stored/ana,de9bf…/ben,f2a4d…/cleo,de9bf…',
                'Name,Stored/ana,de9bf…/ben,f2a4d…/cleo,de9bf…',
                'Name,Stored/ana,sunshine!/ben,f2a4d…/cleo,sunshine!',
                'Name,Stored/ana,sunshine!/ben,f2a4d…/cleo,sunshine!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'A pinch of salt',
        `Give everybody a few random characters of their own, and mix them in before you take the fingerprint. That's the [[salt]]. Ana's "k3sunshine" and Cleo's "p1sunshine" now look completely different. Nobody can see that they have the same password, and no list made in advance is worth anything.

The salt isn't a secret. It's right there next to the fingerprint, and the thief can read it. But now they have to do all the guessing again for each single person. A million times the work, for a few extra characters.`,
        table('Name,Salt,Stored/ana,k3,69a7578a/ben,w8,a41fbec7/cleo,p1,83a92769'),
      ),
      page(
        'And now, slowly',
        `Salt alone isn't enough, because computers calculate ordinary fingerprints billions of times a second. So use one that's slow on purpose.`,
        dial(
          'Your server needs, in milliseconds',
          '1|60|250|1000',
          (n) =>
            ({
              1: '{} ms for one fingerprint. A thief gets through a million accounts in about a month.',
              60: '{} ms: nobody notices at the sign-in. The thief needs about 6 years.',
              250: '{} ms: still hardly noticeable. The thief needs 23 years, with the same machine.',
              1000: '{} ms: 91 years for the thief. But your sign-in now feels slow, and your servers sweat.',
            })[n]!,
          (n) =>
            columns(`Years for the thief:${{ 1: 0.1, 60: 6, 250: 23, 1000: 91 }[n]}|A working life:45`),
        ),
      ),
    ],
    [
      page(
        'Don’t build this yourself',
        `You don't have to invent any of it, and you shouldn't. There are finished functions that take care of salt and slowness: Argon2id, scrypt or bcrypt. You choose how much work they do, and raise it every few years, because computers get faster.

That also explains a bad sign you can spot from the outside. If a site sends you your *old* password when you've forgotten it, it can read it. And if it can, so can whoever steals the list. A good site can't tell you your password, however nicely you ask. It can only let you set a new one.`,
        cheat(
          'Storing passwords',
          'Never: The password itself, or locked away with a key|Use: Argon2id, scrypt or bcrypt|Salt: Comes with them, different for everyone|Work: About a quarter of a second|Every few years: A bit more work|Bad sign: A site that can tell you your old password',
        ),
      ),
    ],
  ),
  1442: lesson(
    [
      page(
        'Somebody else’s break-in',
        `A small forum for aquarium fans gets robbed. A million names and passwords are out. You've never heard of that forum. Why should you care?

Because many of those people also shop at Curtain, with the same password. That night, a robot goes through the list and tries each pair on your sign-in page. It doesn't guess. It already *has* the right password for some of them. This is called [[credential stuffing]], and your own list didn't even have to leak.`,
        wire('Fish forum:0:0|List for sale:1:0|Your shop:2:0', '0>1 Stolen|1>2 Tried, one by one', [2]),
      ),
      page(
        'One percent of a lot',
        `Hardly any of the pairs fit. But there are a million of them, and trying one costs next to nothing. Do the math for one night.`,
        dial(
          'People who use the same password everywhere, in percent',
          '10|40|65',
          (n) =>
            `Say {} percent do, and one in 20 people on the list has an account with you. That makes ${(500 * n).toLocaleString('en-US')} open accounts in one night. ${n === 10 ? 'And that’s an optimistic number.' : n === 40 ? 'With saved cards, and addresses.' : 'Your support team will have a terrible week.'}`,
          (n) => columns(`On the list:1000000|Have an account here:50000|Open:${500 * n}`),
        ),
      ),
    ],
    [
      page(
        'The limit that doesn’t help',
        `"Five tries a minute, then you have to wait" stops someone who's guessing *one* account. This robot is different. It tries each account only once, and it comes from ten thousand different addresses, such as hacked cameras and routers in ordinary homes. From your side, it looks like ten thousand people who mistyped once.

You can still see it, if you look at the whole picture. On a normal day, one in ten sign-ins fails. Tonight, it's 98 out of 100. That's a good reason for an alarm.`,
        columns('Failed on a normal day:10|Failed tonight:98', '%', 'Of all sign-ins'),
      ),
      page(
        'Ask without telling',
        `You can check whether a password has leaked, before anyone chooses it. But you can't send it to a stranger to ask. There's a clever way around.`,
        walk(
          'Fingerprint=Your server takes the fingerprint of the password, `21BD1…`, 40 characters long.|Five characters=It sends only the first five to the service Have I Been Pwned.|A long list back=The service returns every leaked fingerprint that starts that way. That’s hundreds.|Compare at home=Your server looks for the rest itself. The service never learns which one you meant.',
          (i) =>
            box(
              [
                'password → 21BD1 2DC18…',
                'sent: 21BD1',
                'back: 21BD1 0A4…|back: 21BD1 2DC…|back: 21BD1 F7E…|back: … and hundreds more',
                'found: 21BD1 2DC…|→ “This one has leaked. Please take another.”',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What works best',
        `Refuse passwords that have leaked. That gets rid of most of it at once, and only a few people have to think of something new. Then ask for a second proof if somebody signs in from a device you've never seen. The thief's computers are always new. Your customers' phones hardly ever are.

Puzzles with traffic lights are the least good idea. They annoy everyone, some people can't solve them at all, and robots have become rather good at them. Good protection is only in the way of those it's meant for.`,
        cheat(
          'When their keys fit your lock',
          'At sign-up: Refuse leaked passwords|New device: Ask for a second proof|Alarm: When far more sign-ins fail than usual|Not enough: A limit per address|For you: A different password for each site',
        ),
      ),
    ],
  ),
  1443: lesson(
    [
      page(
        'Two watches and a secret',
        `Two spies agree on a secret word. Before each meeting, both look at their watch and calculate a number from the word and the time. They arrive, say their number, and it's the same. They've never sent it to each other, so nobody could have listened in.

The app with the six digits on your phone works like that. When you set it up, you scanned a square with a secret in it. Since then, your phone and the server haven't exchanged a word about it. Every 30 seconds, both calculate a new number. The method is called [[TOTP]], and it even works in airplane mode.`,
        wire(
          'Your phone:0:0|Secret + time:1:0|The server:2:0',
          '0>1 Calculates|2>1 Calculates, too',
          [1],
        ),
      ),
      page(
        'What’s in a second factor?',
        `There are three kinds of proof. Two of the *same* kind don't help much, because one trick gets both. Tap each one to compare.`,
        parts(
          'grid',
          'Something you know=A password, a PIN. Can be guessed, leaked, or told to someone.|Something you have=A phone, a key. Has to be stolen, one at a time.|Something you are=A fingerprint, a face. Always with you, and you can’t change it if it’s ever copied.',
        ),
      ),
    ],
    [
      page(
        'What if a clock is off?',
        `The watch in your phone may be a few seconds fast. You also need time for typing. So most servers accept the code from just before as well, and often the next one. That's 90 seconds in all, and nobody has to hurry.

More would be careless. Each additional code is another one that a thief could hit by chance or use later. For the same reason, a good server accepts each code only once, and stops after a few wrong tries. A million possibilities sound like a lot, but a robot would need just a few hours.`,
        strip('218 440|907 163|482 913|650 027|331 908', [1, 2, 3], '–60 s|–30 s|now|+30 s|+60 s'),
      ),
      page(
        'By app, by text, by tap',
        `Codes can reach you in different ways, and each way has its own weak spot. Pick the one you use, and see where it gives.`,
        choose(
          'Text message|App with codes|“Was that you?”',
          [
            '{}: better than nothing. But somebody can talk your phone company into moving your number to a new card.',
            '{}: nothing travels, so nobody can intercept it. You can still be tricked into typing it on the wrong page.',
            '{}: just one tap. Thieves send twenty in a row, at night, until you tap yes to make it stop.',
          ],
          (i) =>
            mock(
              'card',
              [
                'quiet Text message, 9:12 pm\np Your code for Curtain: 482913',
                'quiet Curtain\nbig 482 913\nquiet 12 seconds left',
                'h Was that you?\np New sign-in, 2:41 am\npair *Yes|No',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        '“Please confirm, this is IT”',
        `That's how it went at Uber in September 2022. The attacker had a contractor's password, but every sign-in asked for confirmation on the phone. So they kept triggering it. When that didn't work, they wrote to the person on WhatsApp, said they were from the support team, and asked them to accept. The next tap opened the door.

The lesson isn't that people are stupid. After the thirtieth message at night, anyone gets worn down. Modern apps show a number on the screen that you have to type in on the phone. If you're not sitting at that screen, you don't know it.`,
        cheat(
          'Second factors',
          'Any is better than none: Even a text message|App with codes: Good, and works everywhere|Tap to confirm: Only with a number to type in|Best: A key that knows the address. That’s next|Always: Spare codes on paper, in a drawer',
        ),
      ),
    ],
  ),
  1444: lesson(
    [
      page(
        'Look closely',
        `Which of these is the real address: \`curtain.example\` or \`curta1n.example\`? You can see it here, because I'm asking. In a mail at 11 pm, with the subject "Your tickets have been canceled", you wouldn't.

The page behind it looks perfect. It's a copy, down to the last pixel. You type your password, and the six digits from your phone. The fake site passes both on to the real one within two seconds, and signs in as you. Your second factor worked fine. You just gave it to the wrong person.`,
        ladder(
          'You|Fake site|Real shop',
          '0>1:4:14:Password, 482 913|1>2:24:34:Password, 482 913|2>1:46:56:Welcome, Ana|1>0:68:78:Sorry, try later',
          '',
        ),
      ),
      page(
        'What if you couldn’t give it away?',
        `The trouble is that you have to recognize the site, and people are bad at that. A [[passkey]] leaves that to the machine.`,
        walk(
          'Setting it up=Your phone makes a pair of keys for `curtain.example`. The secret one never leaves the phone. The shop gets the public one.|Signing in=The shop sends a random number. The browser adds the address it’s really on.|Your finger=You unlock the phone. It signs both, the number and the address.|Checking=The shop checks the seal with the public key. It fits, so you’re in.|On the fake site=The address is `curta1n.example`. The phone has no key for that. Nothing happens.',
          (i) =>
            wire(
              'Phone:0:0|Browser:1:1|Shop:2:0',
              [
                '0>2 Public key',
                '2>1 A random number',
                '0>1 Signed: number, address',
                '1>2 The seal',
                '1>0x No key for this address',
              ][i],
              [[0], [2], [0], [2], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Nothing worth stealing',
        `With a password, both sides know the secret. If somebody robs the shop, they have yours. With a passkey, the shop only has the public half. You can print it on a poster. It's good for checking a seal, but not for making one.

So a whole row of problems disappears at once. Nothing to guess, nothing to use twice, nothing to give away on the phone, and no list worth stealing. And it's quicker than typing, too. That's rare in security: safer and easier at the same time.`,
        table(
          'Attack,Password,Six digits,Passkey/Guessing,works,hard,no/Leaked elsewhere,works,no,no/Fake site,works,works,no/Shop is robbed,maybe,yes,no',
        ),
      ),
      page(
        'Does it work outside the lab?',
        `Google gave small security keys to all of its 85,000 or so employees in 2017, and made them mandatory. A year later, the company was asked how many accounts had been taken over by phishing since then.`,
        flip(
          'Before=Passwords and six-digit codes. Now and then, somebody fell for a mail. In a company that size, that’s only a matter of time.',
          'With keys=Not one confirmed case, according to Google. People still clicked on bad links. Their keys just didn’t play along.',
          columns('Employees:85000'),
          columns('Employees:85000|Accounts taken over:0'),
        ),
      ),
    ],
    [
      page(
        'What’s left',
        `Is that the end of all worries? No. If your phone is unlocked in somebody's hand, it signs for them, too. If a bad program is running on your computer, it waits until you've signed in and uses that. And if you lose the phone, you need a way back. That's often the new weak spot, and you'll deal with it at the end of this unit.

Still, if you can change just one thing about sign-in this year, take this one. Offer passkeys, and make them mandatory for anybody who can do a lot of damage.`,
        cheat(
          'Passkeys',
          'Idea: The key only answers to the right address|The shop stores: Just the public half|Good against: Guessing, leaks, fake sites|Not against: A stolen, unlocked phone|Start with: Administrators and support|Think of: The day somebody loses their phone',
        ),
      ),
    ],
  ),
  1445: lesson(
    [
      page(
        'The wristband',
        `At a festival, they check your ticket and ID once, and you get a wristband. After that, a look at your wrist is enough. Nobody wants to see your ID at every beer stand.

Websites do that, too. You sign in once, and your browser gets a small note, the [[session]], which it shows with every click. The question is how long the wristband is good for. One day, and you're signing in all the time. A year, and whoever finds your old phone in a drawer is you.`,
        compare(
          'Short=Safe, and annoying. People choose worse passwords if they have to type them all the time',
          'Long=Comfortable. A stolen one stays useful for a long time',
        ),
      ),
      page(
        'A number or a sealed ticket?',
        `There are two ways to make such a wristband. On a normal day, you won't notice a difference. On a bad day, you will.`,
        flip(
          'A number on a list=The note only says “7f3a”. The server looks up who that is, with every click. If you cross it off, it’s over at once.',
          'A sealed ticket=The note says “Ana, valid until Friday”, with a seal. Nobody has to look anything up. But nobody can take it back either.',
          wire('Phone:0:0|Server:1:0|List:2:0', '0>1 7f3a|1>2 Who’s that?|2>1 Ana', [2]),
          wire('Phone:0:0|Server:1:0', '0>1 Ana, until Friday, sealed', [1]),
        ),
      ),
    ],
    [
      page(
        'Take both',
        `Large sites mix the two. Your phone gets a sealed ticket that's good for 15 minutes, and a number that's on a list. With each click, it shows the ticket, and nobody has to look anything up. When it has run out, the phone shows the number once, and gets a new ticket.

If your phone is stolen, you cross off the number. The ticket is good for a few more minutes, and then it's over. So you look things up four times an hour instead of a hundred times, and still get a thief out within a quarter of an hour.`,
        columns('List only:120|Ticket and number:4|Ticket only:0', '', 'Look-ups per hour'),
      ),
      page(
        'Ask again when it matters',
        `Not everything needs the same certainty. Tap a few things that Ana does, and see how sure the shop should be.`,
        parts(
          'stack',
          'Looking at shows=The wristband is enough, even if it’s three weeks old.|Buying with a saved card=Unlock the phone, please. That takes a second.|Changing the mail address=Sign in again, completely. Whoever has this can reset everything else.|A sign-in from another country=Something’s odd. Ask again, and send a message to the other devices.',
        ),
      ),
    ],
    [
      page(
        'Sign out everywhere',
        `Give people a page with all the places where they're signed in: "Phone, Chicago, just now. Laptop, Chicago, yesterday. Unknown device, 3 am." And a button that ends them all.

Do it for them, too, without being asked. When somebody changes their password, all other sessions should end. Otherwise, the owner changes the lock, and the thief is still sitting on the sofa. It's surprising how many sites forget this one.`,
        mock(
          'page curtain.example/devices',
          'h Where you’re signed in\nrow Phone, Chicago|just now\nrow Laptop, Chicago|yesterday\nrow Unknown device|3:07 am\nmain Sign out everywhere',
        ),
      ),
    ],
  ),
  1446: lesson(
    [
      page(
        'A letter from someone they trust',
        `You check into a hotel. Nobody there knows you, but they accept your passport, because they trust the office that issued it. The hotel doesn't have to investigate who you are. And you don't leave the key to your house at the front desk.

"Sign in with Google" is the same idea. Another site vouches for you. In the early days, it was very different. Sites actually asked for your mail password, so that they could look up your contacts. That's like handing your house key to a stranger, so they can read one letter.`,
        compare(
          'Your password=Opens everything, for everyone who has it, until you change it',
          'A letter=Says who you are, and what this one site may see',
        ),
      ),
      page(
        'Seven steps in two seconds',
        `Curtain wants to know who you are. Postbox, your mail provider, knows. Here's what happens after you tap the button.`,
        walk(
          'Off you go=Curtain sends you to Postbox, with a list of what it wants to know.|You sign in there=At Postbox, on its own page. Curtain sees nothing of it.|“Is that all right?”=Postbox shows you the list, and you agree.|A code=Postbox sends you back with a short code. It’s good for a minute, and just once.|The trade=Curtain’s server swaps the code for a token, directly with Postbox.|Done=With the token, it reads your name and address, and nothing else.',
          (i) =>
            wire(
              'You:0:0|Curtain:1:0|Postbox:1:1',
              [
                '1>0 Go to Postbox',
                '0>2 Password',
                '2>0 Is that all right?',
                '2>0 Code|0>1 Code',
                '1>2 Code and secret|2>1 Token',
                '1>2 Token|2>1 Name, mail',
              ][i],
              [[1], [2], [0], [1], [2], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the detour with the code?',
        `Couldn't Postbox just send the token along with you? The way back leads through your browser, and there, a lot of eyes are on it: the address bar, the history, extensions, other apps on the phone. So only a short code travels that way. It's worthless on its own.

Curtain has to add a secret of its own to trade it in. Phone apps can't keep a permanent secret, so they make up a new one for each sign-in. That's called PKCE, pronounced "pixie". Whoever picks up the code on the way has half a key.`,
        formula('Code:seen by many|+|Secret:only Curtain has it|=|Token:the real thing'),
      ),
      page(
        'What does this app want?',
        `Look at the list before you agree. An app should ask only for what it needs. The technical word is [[scope]].`,
        choose(
          'Ticket shop|Calendar app|Flashlight',
          [
            '{}: your name and mail address. That fits.',
            '{}: read and change your calendar. That’s what it’s for.',
            '{}: your contacts, and permission to send mail as you. Close it, and look for another flashlight.',
          ],
          (i) =>
            mock(
              'page postbox.example',
              [
                'h Curtain would like to\ncheck *See your name\ncheck *See your mail address\npair *Allow|Refuse',
                'h Daybook would like to\ncheck *Read your calendar\ncheck *Change your calendar\npair *Allow|Refuse',
                'h SuperLight would like to\ncheck *Read all your contacts\ncheck *Send mail as you\npair Allow|*Refuse',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What you get, and what you owe',
        `For a small shop, this is a good deal. You don't store any passwords, you don't need a page for forgotten ones, and Postbox takes care of second factors. Many visitors like it, too.

In return, you depend on somebody else. If Postbox is down, nobody gets in. If Ana loses the account there, it's gone here as well. So always offer a second way in, and link accounts by the fixed number that Postbox gives you, and not by the mail address. Addresses can change hands. That mistake has let strangers into other people's accounts.`,
        cheat(
          'Let others vouch',
          'You get: No passwords to store|You owe: You depend on them. Offer a second way in|Ask for: Only what you need|The code: Useless without your secret|Link by: The fixed number, never the mail address|Names to know: OAuth is for rights, OpenID Connect for who you are',
        ),
      ),
    ],
  ),
  1447: lesson(
    [
      page(
        'The window next to the steel door',
        `You've done everything right. Long passwords, passkeys, short sessions. Then somebody calls the help desk. "Hi, it's Ana. My phone fell into the lake, and I have a flight in an hour. Could you reset my account? Please?"

The person at the help desk is kind, and wants to help. That's their job. Two minutes later, the account belongs to somebody else. However strong your sign-in is, it's only as strong as the way back in when it's lost. So plan that way as carefully as the front door.`,
        columns('Passkey:100|Password and code:60|The help desk:3', '', 'How hard each way in is'),
      ),
      page(
        'What could Ana prove?',
        `The phone is gone, and Ana is on the line. What's left that could prove it's really Ana, and how good is it? Tap each one.`,
        parts(
          'grid',
          'Birthday=It’s on the internet, along with the name of the first pet. Worth nothing.|Call back=You call the number that’s in the file. Never the one the caller gives you.|A code on paper=Ten codes, printed when the account was set up. They’re in a drawer at home.|A second device=The laptop is still signed in. It can vouch for a new phone.|Someone who knows Ana=The boss gets on a video call and says, “Yes, that’s Ana.”',
        ),
      ),
    ],
    [
      page(
        'Ten minutes on the phone',
        `In September 2023, slot machines, room keys and booking systems failed in the MGM hotels in Las Vegas. The company later put the damage at about $100 million. According to reports, it started with a phone call. Somebody had looked up an employee online, called the help desk in that person's name, and gotten into the account.

If that's how it went, no clever program was needed. The help desk had a rule that a stranger could fulfill. You can't blame the person who picked up the phone. A rule that depends on somebody being unfriendly to a caller in distress isn't a good rule.`,
        story(
          'Look someone up=Name, job, team. All on the internet.|Call the help desk=“I’m locked out.”|A new sign-in=The desk helps, as it should.|Inside=From here, it takes days to notice.',
        ),
      ),
      page(
        'Time is on the owner’s side',
        `There's a simple thing that thieves hate: waiting. Tell all known devices and addresses that somebody wants to get in, and then wait.`,
        dial(
          'Hours until the reset',
          '0|24|48',
          (n) =>
            ({
              0: 'After {} hours, it’s done before the real owner has a chance to see the message.',
              24: 'After {} hours, about 7 of 10 owners have read it: “Wasn’t you? Tap here to stop it.”',
              48: 'After {} hours, 9 of 10 have read it. But somebody who really lost their phone has been locked out for two days.',
            })[n]!,
          (n) =>
            columns(`Owners who could stop it:${{ 0: 0, 24: 70, 48: 90 }[n]}|Hours locked out:${n}`),
        ),
      ),
    ],
    [
      page(
        'A good way back',
        `Prepare it on the first day, and not on the day it's needed. Everybody sets up two keys, or a key and codes on paper. Then two out of three can help themselves, and never call.

For the rest, the help desk follows a list that leaves nothing to sympathy: call back on the known number, a second employee looks at it, and Ana's other devices get a message. For an administrator's account, it takes a video call with the boss. That sounds stiff. But it also protects the person on the phone, who can now say, "I'm really sorry, I'm not able to do that. Nobody here is."`,
        cheat(
          'I lost my phone',
          'First day: Set up two ways in|Never: Birthdays, pets, maiden names|Call back: On the number that’s in the file|Two people: Nobody can be talked into it alone|Tell everyone: All devices get a message|The more someone may do: The harder the way back',
        ),
      ),
    ],
  ),
}
