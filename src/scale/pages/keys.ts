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
  strip,
  lengths,
  mock,
  box,
  formula,
  branch,
} from '../../read/model.ts'

export default {
  1456: lesson(
    [
      page(
        'Still a penguin',
        `Take a picture of a penguin, cut it into small squares, and scramble each one with a good, modern method and a secret key. Not a single square can be read. Now step back a little. It's still a penguin.

The method isn't the problem. The problem is that the same square always turns into the same scramble. All the white squares look alike, and so do all the black ones. You can't read the picture, but you can *see* it. That mode of working even has a name, *ECB*, and it's what many people get if they don't choose one.`,
        strip('A|B|A|A|C|A|B', [0, 2, 3, 5], '7f|e2|7f|7f|09|7f|e2'),
      ),
      page(
        '130 million passwords',
        `In 2013, a file with about 130 million encrypted passwords was stolen from Adobe. Nobody had the key. See how much could be found out anyway.`,
        walk(
          'Same goes in, same comes out=Every password was scrambled on its own, always with the same key.|Count=One scramble appeared almost two million times. That’s probably the most popular password.|Read the hints=People had saved hints, and those weren’t encrypted: “1 to 6”, “numbers”.|Done=It’s 123456. Known for almost two million people at once, without cracking anything.',
          (i) =>
            table(
              [
                'Scrambled,Hint/EQ7f…,?/a81c…,?/EQ7f…,?',
                'Scrambled,How often/EQ7f…,almost 2 million/a81c…,3',
                'Scrambled,Hint/EQ7f…,1 to 6/EQ7f…,numbers',
                'Scrambled,Password/EQ7f…,123456',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Mix in a counter',
        `The cure is simple. Don't scramble the squares themselves. Scramble a counter: 1, 2, 3 and so on. That gives you a different noise for each place, and you lay it over the picture. Two white squares now look completely different, because one is number 17 and the other is number 18.

To unscramble, you count again and take the noise off. There's just one rule, and it's strict: never use the same key with the same count twice. So each message starts somewhere else. That starting point is called a [[nonce]], a number used once.`,
        formula('Picture:what you have|+|Noise:key and counter|=|Scramble:all different'),
      ),
      page(
        'And if you use it twice?',
        `Two messages with the same noise. Each one looks perfect. But a thief who has both can subtract one from the other.`,
        flip(
          'Same start=The noise cancels out. What’s left is one message minus the other, and that’s surprisingly easy to guess.',
          'Two starts=Two different noises. Subtract them, and you get even more noise.',
          box('  message A + noise 1|– message B + noise 1|= A – B       no noise left'),
          box('  message A + noise 1|– message B + noise 2|= nothing you could read'),
        ),
      ),
    ],
    [
      page(
        'Take the finished box',
        `You've just seen three ways to use a flawless lock wrongly. There are many more. That's why the first rule of encryption isn't "use a strong method". It's: don't put it together yourself.

Modern libraries offer a single function that's hard to use wrongly. You hand over the key and the text, and it picks the nonce, counts, and adds a seal. The names to look for are AES-GCM and ChaCha20-Poly1305. If a program asks you to choose a "mode", you're one level too deep, and should look for a simpler library.`,
        cheat(
          'Scramble it properly',
          'Never: Each block for itself (ECB)|Good: A counter, and a new nonce each time|Never: The same nonce twice with one key|Take: AES-GCM or ChaCha20-Poly1305|Passwords: Not encrypted at all. Slow fingerprints|Rule: One function from a library, nothing home-made',
        ),
      ),
    ],
  ),
  1457: lesson(
    [
      page(
        'Unreadable isn’t unchangeable',
        `You put a letter into a steel box and lock it. Nobody can read it on the way. Good. But could somebody *change* it? With a steel box, no. With encryption, often yes, and that surprises almost everyone.

Scrambling with a counter lays noise over each letter. Change one letter of the scramble, and exactly that letter changes in the message, and no other. If Kim knows that the amount starts at the fifth place, that's enough. Kim turns a 0 into a 9 without ever having read a single word.`,
        table(
          'Place,You wrote,Kim sends,Bank reads/5,0,changed,9/6,0,as it was,0/7,4,as it was,4/8,0,as it was,0',
        ),
      ),
      page(
        'Wax on the envelope',
        `In the old days, a letter was closed with wax and a stamp. Anyone could break it. Nobody could put it back. How do you do that with bits?`,
        parts(
          'grid',
          'The message=“PAY 0040 TO KIM”, scrambled or not.|The key=Only you and the bank have it.|The seal=A fingerprint of both together. A few characters that go along with the message.|The check=The bank calculates it again. One changed letter, and it’s completely different.|For Kim=To make a new seal that fits, Kim would need the key.',
        ),
      ),
    ],
    [
      page(
        'Two kinds of seal',
        `If both sides share a key, it's called a [[MAC|mac]], a message authentication code. It's fast, and it's enough between your own servers. But either side could have made it. In court, that proves nothing.

For that, there's the *signature*, with a pair of keys. Only you have the half that makes it. Everyone can have the half that checks it. That's how your phone knows that an update really comes from the manufacturer, and how a contract is signed online. It's slower, but anybody in the world can check it, including people you've never met.`,
        compare(
          'Shared key=A MAC. Fast. Either of the two could have made it',
          'Signature=A pair of keys. Only one side can make it, everyone can check it',
        ),
      ),
      page(
        'Genuine, but twice',
        `Kim can't change anything any more. But Kim can wait until the message comes by, copy it, and send it again tomorrow.`,
        walk(
          'Monday=“Pay $40 to Kim.” The seal is genuine. The bank pays.|Tuesday=The same message again, to the last bit. The seal is still genuine. The bank pays again.|A number inside=So write a number into the message, before you seal it: “no. 1042”.|Seen before=On Tuesday, the bank looks at its list: 1042 is done. It throws the copy away.',
          (i) => columns(`Kim has, in dollars:${[40, 80, 40, 40][i]}|You meant:40`),
        ),
      ),
    ],
    [
      page(
        'Which question are you asking?',
        `"Is it encrypted?" sounds like *the* security question. There are really three. Can somebody read it? Can somebody change it? Can somebody send it again? Each one needs its own answer, and the first one helps with none of the others.

Quite often, you don't need the first one at all. A software update isn't a secret, and everyone may read it. But if somebody could change it, that would be a disaster. The library functions from the last lesson do both, scramble and seal. The number, you have to add yourself.`,
        cheat(
          'Three questions',
          'Can they read it?: Encryption|Can they change it?: A seal|Can they send it again?: A number or a time inside|Among your servers: MAC|For the whole world: Signature|Order: Check the seal first, then read',
        ),
      ),
    ],
  ),
  1458: lesson(
    [
      page(
        'Encrypted, says the report',
        `"All customer data is encrypted." You hear that in every report. Then ask a follow-up question: *and where's the key?* Often, there's a long pause.

Very often, it's right next to the data, on the same server, in a file next door. That's like a safe with the combination on a sticky note. Encryption doesn't get rid of your secret. It makes it smaller. Forty terabytes that you'd have to protect have turned into 32 characters that you have to protect. That's a very good trade, but only if you look after the 32 characters.`,
        lengths('What you had to protect:40000000000000|What you have to protect now:32', ' bytes'),
      ),
      page(
        'What’s stolen, and what does it help?',
        `Encryption only helps against thefts in which the key *isn't* stolen along with the rest. So ask about each case.`,
        choose(
          'A disk from the trash|Last night’s backup|A break-in while it’s running',
          [
            '{}: the key was somewhere else. Nothing can be read.',
            '{}: nothing can be read, as long as the key isn’t in the backup, too. Take a look.',
            '{}: the server can read everything, or it couldn’t do its job. So can the thief.',
          ],
          (i) => columns(`Readable, in percent:${[0, 0, 100][i]}|Scrambled:${[100, 100, 0][i]}`),
        ),
      ),
    ],
    [
      page(
        'A key for the keys',
        `Curtain has a million customers. Give each of them a small key of their own, and lock the small keys with a big one. The locked small keys may lie right next to the data. They're worthless on their own.

The big one is in a vault: a special service that never hands it out. You send it a locked small key, and it sends back the open one. Each time, it writes down who asked. That's called [[envelope encryption]]. A thief on the server doesn't get "everything" any more, only what's open at that moment. And if somebody suddenly wants 100,000 keys an hour, the vault can sound the alarm.`,
        wire(
          'Shop:0:0|Vault:1:0|Data:0:1',
          '0>1 Locked small key|1>0 Open small key|0>2 Reads one customer',
          [1],
        ),
      ),
      page(
        'Changing the lock',
        `Keys should be changed now and then, and at once if something has happened. That's when you find out how you built it.`,
        dial(
          'Terabytes of data',
          '1|40|400',
          (n) =>
            `With {} TB and one key for all of it, everything has to be scrambled again. That takes ${n === 1 ? 'half an hour' : n === 40 ? 'most of a day' : 'more than nine days'}. With small keys, only the million small ones are locked again: eight minutes, no matter how much data there is.`,
          (n) =>
            columns(`One key, in minutes:${Math.round((n * 1e6) / 500 / 60)}|Small keys, in minutes:8`),
        ),
      ),
    ],
    [
      page(
        'Forgetting as a feature',
        `Small keys come with a bonus. A customer writes, "Please delete everything you have about me." You find it in the database, and delete it. And in the backups? There are ninety of them, on tapes, in another state.

If each customer has a key of their own, you throw away that key. Everything that was ever scrambled with it is now noise, in every backup, everywhere. It's called *crypto-shredding*. That's the flip side of the coin, too: whoever loses the big key has shredded the whole company. So keep a second one, in a different building.`,
        cheat(
          'Keys',
          'First question: Where’s the key?|Never: Next to the data, or in the code|Best: In a vault that doesn’t hand it out|A million small keys: Locked by one big one|Change it: Once a year, and after every scare|Losing it: Is as bad as a fire. Keep a second one',
        ),
      ),
    ],
  ),
  1459: lesson(
    [
      page(
        'Just for a quick test',
        `It's late, the payment doesn't work, and you want to know if it's the key. So you write it straight into the program. It works! You save, publish, and go to bed.

Now the key is in the code. The code is on a platform for everyone to see, because you like sharing. And a robot looks through every new line that's published there, around the clock, in search of just this. According to the company GitGuardian, 23.8 million such secrets were published on GitHub in 2024 alone. You're in good company. It doesn't help.`,
        box("// TODO: remove later!|const key = 'live_9f2c71…'|charge(order, key)"),
      ),
      page(
        'How long does it take?',
        `Security researchers have published keys on purpose, as bait, and looked at the clock. In one study, the first visitor came within five minutes. Here's such an evening.`,
        walk(
          'You save it=14:00. The line is public.|The robot reads=14:01. It looks at everything new, and knows what keys look like.|It tries the key=14:04. Yes, it works. What may it do?|It gets to work=14:05. Forty large servers start up, in your name, and mine cryptocurrency.',
          (i) => columns(`Your servers:3|Theirs:${[0, 0, 0, 40][i]}`),
        ),
      ),
    ],
    [
      page(
        'Deleting it doesn’t help',
        `The first reflex is to delete the line and save again. But a project remembers everything. The old version is still there, one click away. That's what the history is *for*.

So you rewrite the history as well. That works, for your copy. What about the ones that others have made? And the robot's list? You can't get a secret back. It's like shouting something across a restaurant and then saying, "Please forget that." Only one thing helps: make sure that what you shouted isn't true any more. *Get a new key, and cancel the old one.*`,
        strip('v1|v2: key|v3|v4|v5: deleted', [1, 2, 3], '|still there|still there|still there|'),
      ),
      page(
        'Where does it belong?',
        `The program needs the key in some way, or it can't charge anyone. Compare three places, and count who gets to see it.`,
        choose(
          'In the code|In a settings file|From a vault',
          [
            '{}: everyone with the code has the key. That includes the intern’s laptop, and the backup of it.',
            '{}: better, as long as the file is never saved with the project. One wrong command, and it is.',
            '{}: when it starts, the program fetches it. Nobody has to see it, and tomorrow it can be a different one.',
          ],
          (i) => columns(`People who could read it:${[24, 6, 0][i]}|Copies of it:${[90, 12, 1][i]}`),
        ),
      ),
    ],
    [
      page(
        'The best key is none at all',
        `Before each save, let a small check run that knows what keys look like. It stops you *before* the line leaves your computer. That's a matter of five minutes, once, and it has saved many a weekend.

It gets even better if there's nothing to leak. On most clouds, a server can simply prove which server it is, and gets a key that's good for an hour. It isn't in any file, and nobody ever types it in. By the time a robot found it, it would have crumbled.`,
        cheat(
          'If a key gets out',
          'First: Make a new one, cancel the old one|Then: See what it was used for|Last: Tidy up the history|Before each save: A check for keys|Place: A vault, never the code|Best: Keys that last an hour, and that nobody sees',
        ),
      ),
    ],
  ),
  1460: lesson(
    [
      page(
        'Eleven lines',
        `On March 22, 2016, programs all over the world suddenly couldn't be built any more, at large companies, too. After a dispute, a developer had taken a number of small packages off the internet. One of them was \`left-pad\`. It adds spaces to the left of a word until it's long enough. Eleven lines.

Hardly anyone had ever chosen it. It was a part of a part of a part. That's how software is made today: you write 2,000 lines, and they stand on 200,000 that strangers have written. Mostly, that's a blessing. You just ought to know about it.`,
        lengths('Your lines:2000|Lines from others:200000', ' lines'),
      ),
      page(
        'Who’s in your kitchen?',
        `You take six packages, because you're sensible. Each one brings friends, though, and they bring theirs. Go down the stairs, and count.`,
        walk(
          'You choose=Six packages. You’ve read about them, and people like them.|They choose=Those six use 40 others. You’ve heard of three.|And they, too=The 40 use 300 more. Nobody has a list in their head.|Everyone may come in=154 people can publish a new version of one of them. Tonight, if they like, and tomorrow it runs in your shop.',
          (i) =>
            columns(
              [
                'Packages:6',
                'Packages:6|Their packages:40',
                'Packages:6|Their packages:40|And theirs:300',
                'You trust:154',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When one of them breaks',
        `In December 2021, a gap was found in Log4j, a small program that writes logs. If it was given a certain line of text to write down, it fetched a program from the internet and ran it. Text came from everywhere: a name, a chat message, a search. It was about as bad as it gets.

The patch was there within days. The real question took weeks: *do we use that anywhere?* Hardly anyone knew. It was a part of a part, in cash registers, in games, in elevators. Whoever had a complete list of parts, called an [[SBOM|sbom]], searched for one word and went to work.`,
        branch('Your shop{Mail{Log4j};Search{Log4j;Index};Charts}'),
      ),
      page(
        'Hold on to what you have',
        `By default, many tools take the newest version of everything, each time you build. You can decide that differently, with one small file.`,
        flip(
          'Always the newest=“Version 2 or later, please.” A stranger publishes something at midnight. In the morning, it’s in your shop, unread.',
          'Pinned=“Exactly version 2.3.1, with this fingerprint.” Nothing changes until you change it. If somebody swaps the file, the fingerprint doesn’t fit.',
          box('charts: ≥ 2.0|→ 2.3.1 on Monday|→ 2.4.0 on Tuesday, who knows?'),
          box('charts: 2.3.1|sha256: 8c1f…e07|→ the same, every day'),
        ),
      ),
    ],
    [
      page(
        'Build it, or take it?',
        `Should you write everything yourself, then? Please don't. Your own encryption is far more dangerous than somebody else's. Thousands of people have looked for mistakes in a well-known library, and nobody has in yours.

Turn it around: what would you have to write, and what do you get? Eleven lines for padding, you can write yourself. A date picker, perhaps. For encryption, databases and sign-in, take the well-known part, and take it seriously. Read what's new before you update. A few days of patience help as well. Many poisoned versions are discovered within days.`,
        cheat(
          'Parts from strangers',
          'Ten lines: Write them yourself|Encryption, databases: Never yourself|Pin: The exact version, with its fingerprint|Wait: A few days before taking a new one|Know: A complete list of parts, always up to date|Throw out: What nobody uses',
        ),
      ),
    ],
  ),
  1461: lesson(
    [
      page(
        'Half a second too long',
        `In March 2024, the engineer Andres Freund noticed that signing in to a server took half a second longer than it should. Most people would have shrugged. Freund kept looking, and found a back door in *xz*, a small tool that packs files and is part of nearly every Linux system.

Someone calling themselves "Jia Tan" had been helping out there for about two years. Patiently, politely, with good work. Until the exhausted maintainer handed over the keys. A few weeks later, and it would have been in servers all over the world. Half a second saved us.`,
        columns('Expected:300|Measured:800', ' ms', 'Signing in, roughly'),
      ),
      page(
        'From the code to the server',
        `Between "a person writes a line" and "the line runs" lies a small factory. Each station is a place where somebody could slip something in.`,
        parts(
          'row',
          'Code=Somebody uses a stolen account, or has earned trust. The change looks harmless.|Build=The machine that turns code into a program adds something. The code stays clean.|Store=The finished file is swapped for another one.|Server=It takes whatever the store hands out.',
        ),
      ),
    ],
    [
      page(
        'A clean recipe, a poisoned cake',
        `In 2020, up to 18,000 customers of the company SolarWinds installed an ordinary update. It came from the right address, and it was properly signed. But somebody had been sitting on the machine that *built* it. The code was clean. Whoever read it found nothing. The poison was only added in the oven.

That's why a signature only says *who* built something. It doesn't say *from what*. It's like a cake with the genuine seal of the bakery on it. It's worth a lot, but it doesn't tell you who was in the kitchen last night.`,
        story(
          'Clean code=Everybody may read it.|The build machine=Adds a few lines of its own.|The genuine seal=It really does come from the company.|18,000 customers=Install it, as they should.',
        ),
      ),
      page(
        'Bake it twice',
        `How do you find poison that's only added in the oven? Take the same recipe to another kitchen, and compare the cakes.`,
        flip(
          'Baked once=You get a file. Is it what’s in the code? You can only believe it.',
          'Baked twice=Two machines that have nothing to do with each other build from the same code. If both files are the same, bit for bit, no one has added anything.',
          wire('Code:0:0|Machine A:1:0|File:2:0', '0>1 Builds|1>2 8c1f…', [2]),
          wire(
            'Code:0:0|Machine A:1:0|Machine B:1:1|The same?:2:0',
            '0>1 Builds|0>2 Builds|1>3 8c1f…|2>3 8c1f…',
            [3],
          ),
        ),
      ),
    ],
    [
      page(
        'Whom do you trust in the end?',
        `In 1984, Ken Thompson, who'd helped to invent Unix, gave a famous talk. It showed how to hide a back door not in a program, but in the *compiler* that builds programs, so that it appears in no code at all. The conclusion: you can't fully trust code that you didn't create entirely yourself.

Nobody creates everything themselves. So it isn't about trusting *nobody*. It's about never having to trust just *one*. Two people for each change. Two machines for each build. And servers that can only talk to the addresses they need, in case something gets through anyway.`,
        cheat(
          'Who built this?',
          'Each change: Two people|Each build: On a clean machine that’s then thrown away|The result: Sealed, with a note on what it’s made from|The server: Takes only what’s sealed|To compare: Build it twice, bit for bit|If it gets through anyway: No free way out',
        ),
      ),
    ],
  ),
  1462: lesson(
    [
      page(
        'Four hundred warnings',
        `On Monday morning, the scanner has found 400 known gaps in your system. 90 of them are marked "critical", in red. You have time for ten. A colleague suggests starting at the top.

Doing everything would be nice, but every update can also break something. It has to be tried, scheduled and watched. So nobody ever gets through the list, and next Monday, there's a new one. The question isn't "how do we fix everything?" It's "which ten?" And the answer isn't at the top.`,
        columns('Warnings:400|Marked critical:90|Time for:10'),
      ),
      page(
        'Which ones are really used?',
        `By May 2024, about 237,000 gaps had been published. Researchers counted how many of them had ever been seen in a real attack.`,
        dial(
          'Published gaps',
          '100|1000|10000',
          (n) =>
            `Out of {}, about ${(n * 0.06).toLocaleString('en-US')} have ever been used, so 6 percent. ${n === 100 ? 'You could work through that.' : n === 1000 ? 'The others exist, but nobody has bothered.' : 'And that hasn’t changed much over the years.'}`,
          (n) => columns(`Published:${n}|Ever used:${n * 0.06}`),
        ),
      ),
    ],
    [
      page(
        'Two questions',
        `The score of a gap says how bad it *would* be. It doesn't know your house. A terrible gap in a program that isn't connected to anything is a broken window on the fourth floor, without a ladder.

So ask two questions first. *Is anyone already using it for attacks?* There are public lists of that, for instance from the American agency CISA. And *can anyone get there from outside?* Whatever gets a yes to both is urgent, no matter what the score says. In our 400, that's six. Six can be done by lunchtime.`,
        table(
          ',Reachable from outside,Only inside/Used in attacks,today,this week/Not used,this month,with the next update',
        ),
      ),
      page(
        'Two months are a long time',
        `In March 2017, a patch for the web software Struts came out. Go through what happened at Equifax, which holds credit data on most Americans.`,
        walk(
          'March 7=The patch is published, and with it, a description of the gap for all the world to read.|March 9=An internal mail goes around: please install it within 48 hours. One system is overlooked.|Mid-May=Somebody comes in through that very system.|July 29=It’s noticed. By then, data on about 147 million people is gone.',
          (i) => strip('Mar 7|Mar 9|mid-May|Jul 29', [i], 'patch|mail|break-in|noticed'),
        ),
      ),
    ],
    [
      page(
        'Make it boring',
        `Nobody at Equifax had said, "We'll leave it open." One system wasn't on the list, that's all. You can't repair what you don't know you have. So the most important tool on patch day is a complete list of what's running, and who's responsible for it.

The rest is habit. Small updates every week are boring, and boring is good. If you only update once a year, it's an adventure each time, so you put it off, and it gets worse. Then comes the day when it has to be done by evening, and you haven't practiced.`,
        cheat(
          'Patch day',
          'Know: What’s running, and who looks after it|First: Used in attacks and reachable from outside|Then: Used, or reachable|The score: Only for everything else|Every week: Small updates, automatically|For emergencies: Practice doing it in one day',
        ),
      ),
    ],
  ),
  1463: lesson(
    [
      page(
        '14:02',
        `Your phone buzzes. "Unusual activity: 40 new servers in your account." You have three. You feel hot and cold at the same time. In the project's history, you find it quickly: eight minutes ago, somebody saved a key along with the code.

Everyone in the room has an idea. Delete the line! Shut the servers down! Tell the boss! All of them are right, and only one of them is right *first*. In the next half hour, the order is worth more than the speed.`,
        note('14:02', 'Public since:13:54|New servers:40|Costs:$8 a minute|Room:very quiet'),
      ),
      page(
        'What’s still running away?',
        `Tap the five things that are on everyone's mind. For each one, ask: does something get worse while I'm not doing this?`,
        parts(
          'grid',
          'The key works=Every minute, the thief can do more. This is the tap that’s open.|The 40 servers=They cost money. But as long as the key works, new ones come back.|The line in the code=It’s embarrassing. But it changes nothing any more. The robot has it.|What was read=You have to know, by law, too. But it won’t change in the next ten minutes.|The boss=Should hear it from you, and soon. After the tap is off.',
        ),
      ),
    ],
    [
      page(
        'Don’t lock yourself out',
        `So, cancel the key. Now! Wait: your own shop uses it, too. Cancel it, and nobody can pay any more.

It takes four minutes to make a second key and give it to the shop. After that, you can cancel the old one, and only the thief notices. Are four minutes too long? That depends on what the key can do. If it opens all customer data, take the four minutes of downtime instead. If it only rents servers, make the second one first. You should think about that on a quiet day, and write it down next to the key.`,
        strip(
          'new key|cancel old|throw out|read log|clean|tell',
          [0, 1],
          '4 min|1 min|15 min|20 min|30 min|5 min',
        ),
      ),
      page(
        'What the thief leaves behind',
        `The key is dead. But the thief was inside for a while, and a good one doesn't rely on just one key.`,
        choose(
          'New servers|New accounts|New keys',
          [
            '{}: easy to see, and expensive. Shut them all down, in every region, also in the ones you never use.',
            '{}: a new user named “backup-service”. Looks perfectly normal. Did any of you create it?',
            '{}: a second key for an old account. The one you canceled was only the first.',
          ],
          (i) =>
            table(
              [
                'Region,Servers/Ohio,3/Oregon,20/Tokyo,20',
                'Account,Created/ana,2023/sam,2024/backup-service,today at 13:59',
                'Account,Keys/ana,1/sam,1/reports,2',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Friday’s conversation',
        `On Friday, you sit down together. The question isn't who it was. It could have been anyone, at 11 pm. The question is why it was *possible*.

Why was there a key that never expires? Why could a key for payments rent servers? Why did nobody stop the save? Why did eight minutes go by before anybody noticed? Each answer is a small task, and none of them costs more than a day. And when the bill of $184 arrives, somebody frames it and puts it on the wall. It could have been $50,000.`,
        cheat(
          'A key on the internet',
          'First: A second key for the shop|Then: Cancel the leaked one|If it opens everything: Cancel at once, accept the downtime|Throw out: Servers, accounts, keys, in every region|Read: What was opened? Who has to be told?|Friday: Why was it possible?',
        ),
      ),
    ],
  ),
}
