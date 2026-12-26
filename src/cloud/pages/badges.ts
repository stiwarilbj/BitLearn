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
  strip,
  runs,
  wire,
  table,
  tiles,
  story,
  code,
  note,
  nest,
  stack,
  labels,
  term,
} from '../../read/model.ts'

export default {
  1597: lesson(
    [
      page(
        'The key under the doormat',
        `The program that makes the pages needs the photos. So somebody created a key and wrote it into the program’s settings. From there, it got into a backup, into a chat and onto two laptops. It has been valid for three years now.

A key like that is like one under the doormat. It fits forever, for whoever finds it. And you can’t tell who came in, because all of them had the same key. Most break-ins in the cloud don’t begin with a clever trick. They begin with a key that was lying around.`,
        wire(
          'Settings:1:0|Backup:0:1|Chat:1:1|Laptops:2:1',
          '0>1 a copy|0>2 a copy|0>3 two copies',
          [0],
        ),
      ),
      page(
        'Like in a company with a front desk',
        `In the cloud, a machine or function doesn’t need its own key. It has a role, and the desk knows it.`,
        walk(
          'Ask=“I’m the page program on machine 4.” The desk can check that, because it started the machine itself.|Role=The program has the role “pages”. It’s written there what that may do.|Badge=It gets a badge that’s valid for an hour.|Door=The bucket looks at the badge and at the time.|Again=Before the hour is over, it fetches a new one. Nobody has to think of it.',
          (i) => strip('ask|role|badge|door|again', [i]),
        ),
      ),
    ],
    [
      page(
        'Nothing to lose',
        `The program’s settings now contain no secret at all. Nobody can post it in a chat by accident, because there’s nothing to post. That’s the real gain.

If somebody still gets hold of a badge, it’s soon worthless. Even the length is a decision: an hour is common. With five minutes, the program would have to ask all the time, and if the desk is ever closed, everything stands still at once. So it’s fetched early, while the old one still works.`,
        compare(
          'Key=Valid until somebody notices. It lies in files, and all copies look the same.',
          'Badge=Valid for an hour. It’s fetched when needed, and lies nowhere.',
          strip('day 1|day 2|…|year 3', [3]),
          strip('1 hour'),
        ),
      ),
      page(
        'People and programs',
        `Both have to say who they are. But they do it in different ways, and mixing them up causes trouble.`,
        choose(
          'person|program in the cloud|program outside',
          [
            'A {} logs in once, with a password and a second factor, and gets a badge for the day.',
            'A {} needs nothing. The cloud started it and knows its role.',
            'A {}, for example at a code host, shows an ID from there. The cloud trusts the issuer and hands out a badge for it. No key is stored anywhere.',
          ],
          (i) => strip(['login|2nd factor|badge', 'role|badge', 'ID|trust|badge'][i], [i === 1 ? 1 : 2]),
        ),
      ),
    ],
    [
      page(
        'If there’s no way around a key',
        `Sometimes an old device or a foreign program can’t handle roles. Then it does get a key, but one that can only do a single thing, that has an expiry date, and that’s written on a list with a name next to it. And look at the list every few months.`,
        cheat(
          'A badge instead of a key',
          'Role: What somebody may do, without a name|Badge: Short-lived, fetched when needed|Machines and functions: Always a role|People: One login with a second factor|From outside: Trust the issuer, don’t copy keys|Leaked key: Lock it first, then investigate|Root user: Only for emergencies, with a hardware key',
        ),
      ),
    ],
  ),
  1598: lesson(
    [
      page(
        'The bouncer with the list',
        `A bouncer stands at every door in the cloud. Whoever wants something gets checked: who are you, what do you want to do, and with what? The bouncer has a list, and it’s called a [[policy]].

Each line says yes or no to something. The bouncer doesn’t think and has no feelings. If it says \`photos/*\`, that’s every photo, including the embarrassing one. So you have to read a policy exactly the way the bouncer does: word by word.`,
        labels('row', 'allow=yes or no|read=to do what|photos/*=with which things'),
      ),
      page(
        'Three questions, in this order',
        `No matter how many rules there are, the decision always follows the same path. You only have to learn it once.`,
        walk(
          'A no?=Is there any rule that says no? Then it’s no, and nobody reads on.|A yes?=Is there a rule that says yes? Then you may.|Nothing?=No rule fits. Then it’s no as well.',
          (i) => stack('a no wins|then a yes|otherwise no', i),
        ),
      ),
    ],
    [
      page(
        'Silence means no',
        `At first, everything’s closed. That’s called “default deny”, and it’s the most important sentence of this unit. Whoever forgets a rule locks somebody out, who will complain. If it were the other way around, whoever forgets a rule would leave a door open. Nobody complains about that.

So you rarely need a no. It’s only for exceptions that must hold even if somebody writes a generous yes later on: “never the private photos, no matter what else it says here”.`,
        table('Rules that fit,Answer/none,no/a yes,yes/a yes and a no,no/two yeses and a no,no'),
      ),
      page(
        'Read it like the bouncer',
        `This rule is supposed to let a program read photos. Go through it line by line. There’s more in it than intended.`,
        walk(
          'Effect=Yes. All right.|Action=“photos:*”: the star means everything you can do with photos. So deleting, too.|Resource=“owlbook-*”: all buckets whose name begins like that, including owlbook-backups.|Condition=Empty. It could say “only from our network” or “only until Friday”.|Better=“read”, only “owlbook-photos”, and nothing else.',
          (i) =>
            i < 4
              ? code('effect:    allow\naction:    photos:*\nresource:  owlbook-*\ncondition: none', [i])
              : code('effect:    allow\naction:    photos:read\nresource:  owlbook-photos/*', [1, 2]),
        ),
      ),
    ],
    [
      page(
        'Several lists at once',
        `One rule hangs on the person, another on the bucket, and the company has one on top of that. For a yes, all levels have to agree, and a single no is enough to stop it. If you don’t understand an answer, look for the no first. It could be hanging on a door you weren’t thinking of.`,
        cheat(
          'How to read a policy',
          'Three parts: Yes or no, do what, with what|Nothing fits: No|Yes and no: No|Star: Really everything, tomorrow’s things included|Condition: From where, until when, with a second factor|Surprising no: Look on all levels|Try it: Most clouds can simulate a request',
        ),
      ),
    ],
  ),
  1599: lesson(
    [
      page(
        '“Just give it everything, it’s urgent”',
        `Friday, 6 pm. The program gets a “no” and nobody knows why. Somebody writes a star into the rule, and it works. “We’ll tidy up on Monday.”

That was two years ago. Since then, a small program that makes pages has been allowed to delete backups and create users. It doesn’t do that. But whoever takes over the program can. Every right is a present for the burglar, and a star is the whole shop. The opposite is called [[least privilege]]: as much as needed, and not a bit more.`,
        nest('What’s allowed:24 rights|What’s used:6 rights', 1),
      ),
      page(
        'How much a mistake costs',
        `The same mistake, once with few rights and once with a star. In both cases, somebody types the wrong folder.`,
        flip(
          'With a star=“Delete folder pages-old” is typed as “pages”. Everything’s gone, and so are the backups, because the clean-up program was allowed to do that, too.',
          'With few rights=“No, you may not delete pages.” An annoying message, a second look, and a correction. That was all.',
          strip('photos|pages|orders|backups', [0, 1, 2, 3]),
          strip('pages-old', [0]),
        ),
      ),
    ],
    [
      page(
        'Look at what’s used',
        `Nobody knows by heart what a program needs. But there’s a diary: every cloud writes down who did what, and when. If you go through a few months of it, you know which rights were really used. The rest can go.

There’s one trap. Some things happen rarely: the report for each quarter, the archive on December 31, the recovery after an outage. In a diary of 30 days, they don’t show up. So look back a whole year, and ask the people who know the program.`,
        runs('Read photos:x x x x x x|Bills report:- - x - - x|Archive:- - - - - x', [5], true),
      ),
      page(
        'Which way around?',
        `You can start with everything and take away, or with nothing and add. Both work, but they don’t feel the same.`,
        choose(
          'nothing|everything',
          [
            'Start with {}. On the first day, there’ll be five “no” messages, and each one tells you exactly what’s missing. After an hour, the list’s complete and short.',
            'Start with {}, and it works at once. Tidying up needs a diary, courage and a free afternoon. That’s why it’s often postponed forever.',
          ],
          (i) => columns(i ? 'Rights on day 1:24|After a year:24' : 'Rights on day 1:0|After a year:6'),
        ),
      ),
    ],
    [
      page(
        'Rights that expire on Friday',
        `Some rights are only needed for an afternoon, for example to repair something in the live database. Don’t hand them out for good. Let people ask for them, with a reason and an end: “for two hours, because of order 1041”. Somebody else says yes, and at 5 pm they’re gone by themselves.`,
        cheat(
          'As much as needed',
          'New program: Start with nothing, add what’s missing|Old program: Look at a year of its diary|Rare jobs: Quarter, end of the year, recovery|Star: Never for “do what”, seldom for “with what”|Sharp things: Delete, share, create users|For an hour: Rights with an end and a reason|Every few months: What hasn’t been used?',
        ),
      ),
    ],
  ),
  1600: lesson(
    [
      page(
        'The bookkeeper needs a look inside',
        `Owlbook doesn’t do its own books. A company called Countwell does, and for that its program has to see the bills in Owlbook’s account. In the past, people sent a key by mail. By now you know what happens to keys.

Instead, Owlbook creates a role: “may read bills”. Next to it, there’s a note about who may put it on: only Countwell’s account. Countwell’s program puts on the role like a visitor’s badge, looks at the bills, and takes it off again. No secret ever changes hands.`,
        wire('Countwell:0:0|Role:1:0|Bills:2:0', '0>1 put on|1>2 read', [1]),
      ),
      page(
        'Two signatures',
        `Between two accounts, one yes isn’t enough. Both sides have to agree, just like a trip abroad needs a passport and a visa.`,
        flip(
          'At Owlbook=“Countwell may put on this role.” That’s the visa. Without it, nobody gets in.',
          'At Countwell=“Our program may put on roles of other accounts.” That’s the passport. Without it, nobody gets out. In this way, Countwell keeps control of its own people.',
          strip('passport|visa ✓', [1]),
          strip('passport ✓|visa', [0]),
        ),
      ),
    ],
    [
      page(
        'The honest guest with the wrong errand',
        `Now it gets tricky. Countwell works for 500 companies. Each of them types into a form: “This is my account number, please look at my bills.” A crook signs up, too, and types in Owlbook’s number.

Countwell’s program goes to Owlbook’s door and says: “Countwell here.” That’s true. The door lets it in. And the crook gets to read Owlbook’s bills in their own report. Nobody was hacked. An honest helper was sent on the wrong errand. It’s called the [[confused deputy]].`,
        wire(
          'Crook:0:0|Countwell:1:0|Owlbook:2:0',
          '0>1 “my account”|1>2 Countwell here!|2>1 bills|1>0 a report',
          [1],
        ),
      ),
      page(
        'A number between the two',
        `The way out is a number that Countwell makes up for each customer. Owlbook’s door asks for it, every single time.`,
        walk(
          'Agree=Countwell gives Owlbook the number owl-7731.|Write it down=Owlbook adds to the role: “only with owl-7731”.|The right errand=Countwell comes for Owlbook and brings owl-7731. Open.|The wrong errand=The crook sends Countwell. It brings the crook’s number, crook-1. Closed.',
          (i) =>
            note(
              'Role: may read bills',
              [
                'trusts: Countwell',
                'trusts: Countwell|number: owl-7731',
                'trusts: Countwell|number: owl-7731 ✓',
                'trusts: Countwell|number: crook-1 ✗',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who’s visiting you?',
        `Many companies have a dozen visitors like that: for bills, for security, for diagrams. After two years, nobody remembers half of them. So write down each one with its purpose and a contact, and give it only what it needs. If the contract ends, the role goes the same day.`,
        cheat(
          'Visitors from other accounts',
          'Role: Instead of a key by mail|Two signatures: One here, one there|Whom to trust: One account, never a star|Number: Shows for whom the visitor is coming|What they may do: Mostly just read|Diary: Every visit is in it|Contract over: Delete the role',
        ),
      ),
    ],
  ),
  1601: lesson(
    [
      page(
        'The box on the sidewalk',
        `The catalog picture didn’t show up in the shop. Theo looked it up, found a switch called “public”, and the picture was there. Problem solved, 30 seconds.

But the switch wasn’t for the picture. It was for the whole box, and there was a backup of all orders in it. As if you’d put your box of old photos on the sidewalk with a sign saying “take one”, and your tax papers were at the bottom. Many famous data leaks happened just like this. Nobody broke in. It was open.`,
        table('In the box,Meant for/catalog.jpg,everybody/eva.jpg,only Eva/backup.sql,nobody'),
      ),
      page(
        'How long until somebody looks?',
        `You might think that nobody knows the address. But programs guess names all day: company, dash, backup. It costs almost nothing.`,
        dial(
          'Names they try per second',
          '10|*100|1000',
          (n) =>
            `At {} tries per second, a list of a million likely names is done after ${n === 10 ? '28 hours' : n === 100 ? '3 hours' : '17 minutes'}. “owlbook-backup” is on it.`,
          (n) => columns(`Tried in an hour:${n * 3600}`),
        ),
      ),
    ],
    [
      page(
        'Three locks in a row',
        `Good clouds have several locks, and each catches the mistakes of the one before. The first is at the file or at the bucket: who may read it? The second is for the whole account: “nothing here is ever public, no matter what anybody sets”. New accounts often have it switched on already, so leave it.

The third is a guard who walks around, looks at every bucket each hour and rings if one is open. Because sooner or later, somebody’s in a hurry again.`,
        stack('Guard: looks every hour|Main lock: never public|Bucket: who may read', 1),
      ),
      page(
        'And how do visitors see the picture?',
        `There has to be a way for things that everybody may see. There are three of them, and each has its own purpose.`,
        parts(
          'stack',
          'A front door=A content network stands in front of the bucket. It’s the only one allowed to read, and it only hands out the catalog. The bucket itself stays closed.|A link that expires=For one file and one person, valid for ten minutes. Good for Eva’s finished book.|A separate account=For websites that are entirely public. There’s nothing else in it that could leak.',
        ),
      ),
    ],
    [
      page(
        'If it has happened',
        `Close it first, and don’t search for the culprit. Then look at the bucket’s diary: who was there, and what did they fetch? If there’s no diary, you have to assume that everything’s gone. If people’s data was in it, there are deadlines for reporting, and in the EU it’s usually 72 hours.`,
        cheat(
          'The box on the sidewalk',
          'Main lock: On, for the whole account|Public things: Through a front door, or an account of their own|For one person: A link that expires|Backups: Never next to public files|Diary: Who read what? Switch it on beforehand|Guard: Looks for open buckets every hour|It happened: Close, look, report',
        ),
      ),
    ],
  ),
  1602: lesson(
    [
      page(
        'One account for everything?',
        `Owlbook started with one account. It had the shop in it, the orders, Theo’s experiments and the backups. That was practical, and it went well for three years.

Then Theo posted a small program online, with a key for the experiments. It was found within minutes. The key belonged to the playground, but the playground belonged to the same account as everything else. Rules had been written to keep the two apart. One of them had a hole. An account, however, is a wall that doesn’t need any rules: whatever isn’t in it can’t be reached.`,
        compare(
          'One account=Rules keep things apart, if they’re all correct.',
          'Several=A wall keeps them apart, whatever the rules say.',
          strip('shop|play|backups', [0, 1, 2]),
          strip('play', [0]),
        ),
      ),
      page(
        'Which accounts, then?',
        `You don’t need twenty. For a small company, a handful is enough, as long as each of them has a clear purpose.`,
        parts(
          'grid',
          'Live=The shop and its orders. Hardly anybody has access.|Playground=For trying things out. Never with real customers, and with a small budget.|Diaries=All other accounts write into it. Nobody can delete anything.|Backups=Copies from the live account. Nobody who works on the shop gets in.|Top=Pays the bills and sets the guardrails. Nothing runs here.',
        ),
      ),
    ],
    [
      page(
        'Guardrails along the road',
        `With five accounts, do you have to write every rule five times? No. Accounts hang on a tree, and at the branches, you can put up a guardrail that holds for everything below it: “nobody may delete diaries”, “only cities in Europe”.

A guardrail doesn’t give anybody any rights. It only says how far they can go at most. Even the administrator of an account can’t get past it. So the teams can do as they like on their road, without anybody ending up in the ditch.`,
        nest(
          'Owlbook: nobody deletes diaries|Teams: only cities in Europe|Playground: at most $500 a month',
          0,
        ),
      ),
      page(
        'How far does it spread?',
        `When something goes wrong, the first question is what else is affected. It’s called the [[blast radius]], and you decide it long before.`,
        dial(
          'Accounts for 12 systems',
          '1|2|*4|12',
          (n) =>
            `With {} account${n > 1 ? 's' : ''} for 12 systems, a break-in reaches ${12 / n} of them at most. ${n === 1 ? 'That’s everything.' : n === 12 ? 'But now somebody has to look after 12 accounts.' : 'The others don’t notice anything.'}`,
          (n) =>
            strip(
              Array.from({ length: 12 }, (_, i) => String(i + 1)).join('|'),
              Array.from({ length: 12 / n }, (_, i) => i),
            ),
        ),
      ),
    ],
    [
      page(
        'Start early, it’s cheap',
        `Moving a running shop into another account takes weeks. Creating an empty account takes a minute. So draw the lines before there’s anything in there. And don’t open the accounts by hand: a small recipe gives each new one its diary, its guardrails and its budget.`,
        cheat(
          'Not all eggs in one basket',
          'Account: The strongest wall there is|At least: Live, playground, diaries, backups|Guardrail: Limits, but gives no rights|One login: People switch accounts, they don’t collect passwords|Bill: Each account shows what it costs|Top account: Nothing runs in it|New ones: From a recipe, never by hand',
        ),
      ),
    ],
  ),
  1603: lesson(
    [
      page(
        'Changing the lock while people walk through',
        `Some secrets can’t be replaced by badges. The database of the print shop only knows passwords. They have to be changed from time to time, and right away if one was in a chat.

Nobody likes to do it. Change it at noon, and from that second on, every program with the old one is standing outside. So people wait until the weekend, and then until next year. But there’s a trick that makes it boring: for a while, two passwords are valid.`,
        runs('Old:✓ ✓ ✓ ✗|New:✗ ✓ ✓ ✓', [], true),
      ),
      page(
        'Four steps, and nobody notices',
        `The order is everything. Swap two steps, and somebody’s locked out. The third one is the step that people like to skip.`,
        walk(
          'Add=The database gets a second password. Both work.|Hand out=The programs switch one after another.|Look=Has the old one been used in the last 24 hours? By whom?|Delete=Nobody anymore? Then away with it.',
          (i) =>
            note(
              'Who uses which one?',
              [
                'old: everybody|new: nobody yet',
                'old: some|new: some',
                'old: anybody?|new: all',
                'old: deleted|new: all',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where do secrets live?',
        `Not in the code. There, everybody can read them, and they stay in its history forever. Not in the image either, because you’ve already seen that its layers never forget.

They belong in a safe, a service just for that. The program asks for the password when it starts and again every few minutes, and shows its badge for it. In this way, the safe knows who fetched which secret. If the password changes, the programs get the new one by themselves. Many safes can even do all four steps on their own, at 3 am.`,
        wire(
          'Program:0:0|Safe:2:0|Database:1:1',
          '0>1 badge|1>0 password|0>2 hello|1>2 changes it',
          [1],
        ),
      ),
      page(
        'In the code or in the safe?',
        `It’s the same password both times. What differs is who gets to see it, and what happens to it over the years.`,
        flip(
          'In the code=Everybody who has ever had the code has it. A new password means a new version of the program. And in the history, you can still find all the old ones.',
          'In the safe=Only the program with the right badge gets it. A new password means one entry. And you can see who has asked for it.',
          term(
            'grep password',
            '$ grep -r password .\nshop/settings: password=owl2023\nold/backup: password=owl2023',
          ),
          term('grep password', '$ grep -r password .\nshop/settings: password from the safe'),
        ),
      ),
    ],
    [
      page(
        'Practice when nothing’s burning',
        `One day, a secret will be out, on a Friday. Then you want it to take ten minutes and not a weekend. Whoever changes passwords automatically every month practices every month. And somebody notices in peace that a report runs at night that nobody remembered.`,
        cheat(
          'Change the lock',
          'Best secret: None at all. Take a role|Where: In a safe, never in code or images|Two at once: Old and new, for a while|Look first: Who still uses the old one?|Leaked: Change it now, investigate later|Deleted from the code: It’s still in the history|Automatic: Every month, so that it stays boring',
        ),
      ),
    ],
  ),
  1604: lesson(
    [
      page(
        'Cake at three, doors at four',
        `Jo is changing jobs. There’ll be cake at three. At four, somebody has to make sure that nobody can get in as Jo anymore. That has nothing to do with distrust. An account without a person is like an apartment nobody lives in: if there’s a break-in, nobody notices.

“I’ve locked the main login” is a good start. But in four years, a person collects more ways in than anybody has on their list. Now everything from this unit is needed at once.`,
        tiles(
          'Main login=mail, chat, console|Open sessions=still valid for hours|Old keys=they don’t know the login|Shared passwords=everybody has them|Guest elsewhere=at partners',
        ),
      ),
      page(
        'The order matters',
        `If you lock first and think later, something breaks tonight. Take these five steps instead, and take them in this order.`,
        walk(
          'Look=What’s open under this name? Logins, keys, guests.|Move=Does anything run with it? Give it an identity of its own.|Lock=The main login, and end all open sessions.|Clean up=Delete keys, change shared passwords, end guest access.|Check=A week later: did anybody knock?',
          (i) => strip('look|move|lock|clean up|check', [i]),
        ),
      ),
    ],
    [
      page(
        'The backup that ran as Jo',
        `Three years ago, Jo set up the nightly backup, and quickly used the personal key for it. It ran. On the day after the farewell, it didn’t run anymore. Nobody noticed until May, when somebody needed a backup from March.

Programs shouldn’t borrow a person’s identity. A person falls ill, changes teams or leaves. A program needs its own role, with a name that says what it does. If you find a person behind a program, that’s a good reason to stop for a moment.`,
        compare(
          'Runs as Jo=Stops when Jo leaves. And the diary says that Jo works at 3 am.',
          'Runs as “backup”=Keeps running, whoever comes and goes.',
          strip('Jo|backup', [0]),
          strip('role “backup”', [0]),
        ),
      ),
      page(
        'One switch or thirty?',
        `How long the last day takes is decided on the first one: by how many places know a person’s password.`,
        dial(
          'Tools with their own password',
          '0|3|*12|30',
          (n) =>
            `With {} tools that have their own password, there are ${n + 1} ${n ? 'places' : 'place'} to think of on the last day. ${n ? `If you think of each with 95% certainty, one is forgotten in ${Math.round(100 * (1 - 0.95 ** n))}% of all cases.` : 'One switch, and that’s all.'}`,
          (n) => columns(`Something forgotten:${Math.round(100 * (1 - 0.95 ** n))}`, '%'),
        ),
      ),
    ],
    [
      page(
        'The best farewell is prepared',
        `Connect everything to one login, as far as possible. Then there’s one switch. For the rest, keep a list from the very first day, and go through it with Jo in the last week. Nobody knows better where there’s still a door. And after that, there’s cake.`,
        cheat(
          'The last day at work',
          'One login: For as many tools as possible|Sessions: End them too, not just the password|Keys: Search for everything under this name|Programs: Have their own role, never a person’s|Shared passwords: Change them, better: abolish them|Guest elsewhere: Tell the partner|A week later: Has anybody knocked?',
        ),
      ),
    ],
  ),
}
