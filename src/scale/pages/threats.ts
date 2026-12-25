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
  note,
  wire,
  labels,
  table,
  venn,
  branch,
  letter,
  strip,
  box,
} from '../../read/model.ts'

export default {
  1432: lesson(
    [
      page(
        'The key under the mat',
        `Someone buys a new front door. Steel, five bolts, the best lock in the shop. The key is under the mat, because the kids always forget theirs.

A burglar doesn't look at how strong the door is. They walk around the house and look for the easiest way in. That's the first rule of security, and people keep forgetting it: you're only as safe as your *weakest* spot. Making a strong spot even stronger is comforting. It just doesn't change anything.`,
        columns('Steel door:95|Window:40|Under the mat:2', '', 'How hard each way in is'),
      ),
      page(
        'What does each way cost?',
        `Thieves have a budget, too. Take Curtain's list of customers. Here are four ways to get it, and what each one costs somebody who wants it.`,
        choose(
          'Crack the encryption|Bribe an employee|Send a clever mail|Open the backup folder',
          [
            '{}: more money than there is on Earth. Nobody will ever come this way.',
            '{}: thousands of dollars, and a big risk of being caught.',
            '{}: a few hundred dollars and an afternoon. It works more often than you’d think.',
            '{}: nothing. Somebody made it public last spring, “just for a moment”.',
          ],
          (i) =>
            columns(
              `This way:${[1000, 450, 15, 1][i]}|The easiest one:1`,
              '',
              'How much it costs a thief',
            ),
        ),
      ),
    ],
    [
      page(
        'Draw the tree',
        `Take a sheet of paper. Write what a thief wants at the top, such as "read all orders". Below it, write every way to get there. Below each way, write what it takes. This is an [[attack tree]]. The security expert Bruce Schneier made it popular in 1999.

It takes an hour, and it's worth it, because now you can compare. You don't fix whatever was in the news last week. You fix the cheapest branch. Then you look again, because now another one is the cheapest.`,
        branch(
          'Read all orders{Steal a password{leaked elsewhere;clever mail};Find a copy{open backup;lost laptop}}',
        ),
      ),
      page(
        'When is it safe enough?',
        `Never completely. But a thief does the math as well. What would the loot bring, and what would the way in cost?`,
        dial(
          'What the loot is worth, in dollars',
          '500|8000|50000',
          (n) =>
            `The cheapest way in costs $9,000 now. The loot is worth \${}. ${n === 500 ? 'Nobody will bother.' : n === 8000 ? 'It’s not worth it, but it’s close. Check again if you grow.' : 'Somebody will do it. For this one, you need more than ordinary locks.'}`,
          (n) => columns(`Loot:${n}|Cheapest way in:9000`, '', 'dollars'),
        ),
      ),
    ],
    [
      page(
        'And who’s coming?',
        `Not everyone wants the same thing. Most attacks aren't about you at all. Robots try the same three tricks on every address on the internet, day and night. If you've done your updates and don't use a leaked password, they move on.

Very few people pick you in particular. A competitor, a former employee, a jealous ex-partner. They have more time and know more. And then there are states, but a ticket shop needn't worry much about those. Write down who you're protecting yourself against. It keeps you from being careless, and from being paranoid.`,
        tiles(
          'Robots=Try everybody. Not picky, and easy to put off.|Thieves=Want money. They look for the cheapest way.|Insiders=Know their way around, and already have a key.|States=Have time and money. Hardly interested in most of us.',
        ),
      ),
    ],
  ),
  1433: lesson(
    [
      page(
        'A walk around the house',
        `Before you go on vacation, you walk around once. Front door, balcony, basement window. Oh, right, the cat flap.

A company has lots of such doors, and nobody has a complete list. There's the website, of course. But also a test page from two years ago, a database that listens to the whole internet, and a camera in the hallway with its own public address. All of that together is the [[attack surface]]. Each door that's open has to be guarded, and you can't guard a door that you've forgotten.`,
        labels(
          'grid',
          'Shop=Needed by everyone.|Test page=Forgotten since 2023.|Database=Listens to the whole internet.|Camera=Has its own public address.',
        ),
      ),
      page(
        'Others have already looked',
        `How long does it take until somebody finds an open door? Not long, and they don't even have to know that you exist.`,
        walk(
          'A new address=You start a server and give it a public address. You haven’t told anyone.|After a few minutes=The first robot knocks. It tries all addresses on the internet, one after the other.|After an hour=Several have knocked. They write down what they’ve found: this program, that version.|Months later=A hole in that version becomes known. Now they only have to look at their list.',
          (i) => columns(`Knocks so far:${[0, 3, 60, 40000][i]}|You’ve noticed:0`),
        ),
      ),
    ],
    [
      page(
        'Three answers for each door',
        `Go through your list, and ask the same question for each door: who has to come in here? There are only three answers. *Everyone*, like at the shop. *Only us*, like at the admin page, the database and the backups. Or *no one*, like at the test page.

Most doors belong to the second or third group. Closing a door is the cheapest protection there is. It costs nothing, needs no updates, and no thief has ever broken through a door that isn't there.`,
        table(
          'Door,Who needs it?/Shop,everyone/Partners,four companies/Admin page,only us/Database,only us/Test page,no one',
        ),
      ),
      page(
        'More doors than you think',
        `A door isn't always an address on the internet. Tap a few of the others. These are the ones that people like to forget.`,
        parts(
          'grid',
          'Names=An old name, `summer-sale.curtain.example`, still points to a service you canceled. Somebody else can rent it now.|Accounts=Three people have left. Their accounts haven’t.|Libraries=Code from strangers that runs inside your program.|People=The help desk, if it resets passwords over the phone.|Partners=The company that looks after your heating, and has a login for its invoices.',
        ),
      ),
    ],
    [
      page(
        'Through the air conditioning',
        `In 2013, thieves stole about 40 million card numbers from the American store chain Target. They didn't come in through the front. According to the journalist Brian Krebs, they used the login of a small company that looked after refrigeration and air conditioning, and had access for its paperwork.

From there, they made their way to the registers. Two doors had been forgotten. The one for the partner was open wider than it had to be. And inside the house, there wasn't a door at all between the paperwork and the cash.`,
        wire('A partner:0:0|Paperwork:1:0|Registers:2:0', '0>1 A login|1>2 No door in between', [2]),
      ),
    ],
  ),
  1434: lesson(
    [
      page(
        'The form is polite. People don’t have to be',
        `Your order form is very careful. You can choose 1 to 8 tickets, and the price can't be changed. So that's settled, isn't it?

The form runs on the visitor's computer, and there, the visitor is in charge. A browser is only a program that sends messages. Anybody can write such a message by hand, and then it says whatever they like: minus three tickets, for one dollar each. Your server gets the message and can't see where it came from. Everything it knows is what it says.`,
        letter('A message to the shop', '{\n  "show": "Hamlet",\n  "tickets": -3,\n  "price": 1\n}'),
      ),
      page(
        'Draw the line',
        `Sketch your system, and draw a line around everything you control yourself. That's the [[trust boundary]]. Which of these is inside?`,
        parts(
          'grid',
          'The browser=Outside. It belongs to the visitor, with everything that runs in it.|The app=Outside, too. It’s on the visitor’s phone, and can be taken apart.|Your server=Inside. Nobody but you can change what it does.|The partner=Outside. They’re nice, but they make mistakes, and can be broken into.|Your database=Inside. But what’s in it may have come from outside.',
        ),
      ),
    ],
    [
      page(
        'Check it at the line',
        `Everything that crosses the line gets checked, once and thoroughly. Is it the right kind of thing? Is it within the limits? And, above all: do I need to believe this at all?

The price is a good example. You don't have to check it, because you don't have to ask. The server knows what a ticket costs. If the message contains a price anyway, ignore it. So the shortest rule isn't "check everything". It's: *ask only for what you can't know yourself, and look up the rest*.`,
        table(
          'In the message,What the server does/Which show,does it exist?/How many,1 to 8?/Price,looks it up itself',
        ),
      ),
      page(
        'Yes-lists beat no-lists',
        `There are two ways to check what comes in. One of them has a hole that you'll only find out about later.`,
        flip(
          'No-list=“Not `<script>`, not `DROP TABLE`, not …” You have to think of everything that’s bad. The next thief thinks of something new.',
          'Yes-list=“A whole number from 1 to 8.” You only have to know what’s right. Anything you haven’t thought of is refused.',
          box('refused: <script>|accepted: <ScRiPt>|accepted: 9999999|accepted: -3'),
          box('accepted: 2|refused: <ScRiPt>|refused: 9999999|refused: -3'),
        ),
      ),
    ],
    [
      page(
        'Friendly in front, strict behind',
        `So are checks in the browser useless? Not at all. They help honest people. "Please choose a date" appears at once, without a trip to the server. That's good design, but it isn't security.

You need both, and they have different jobs. The one in front is there for people who make a mistake. The one behind is there for people who do it on purpose. If you have time for only one of them, you know which one.`,
        cheat(
          'At the border',
          'Inside: What only you can change|Outside: Browsers, apps, partners, files, messages|Look up: What you know yourself|Check: The rest, with a yes-list|In the browser: Only to be friendly',
        ),
      ),
    ],
  ),
  1435: lesson(
    [
      page(
        'The key ring of the janitor',
        `The janitor has one key for every room. Very practical, until they leave the key ring on the bus. Now all the locks have to be changed.

The student who waters the plants has a key as well. It only opens the greenhouse. If they lose it, that's annoying, and by the evening it's fixed. The difference isn't how careful they are. It's how much each key can open. That's the idea of [[least privilege]]: everybody gets exactly the rights they need, and not one more. Two researchers, Saltzer and Schroeder, wrote it down in 1975.`,
        compare(
          'One key for everything=Practical every day, a disaster on one',
          'A key for one room=A little more work, and a lost key costs you one room',
        ),
      ),
      page(
        'What does a lost key cost?',
        `Somebody gets hold of the login of Curtain's intern. The intern only looks at the list of shows. See what the thief can do.`,
        dial(
          'Rooms the intern can enter',
          '1|3|6',
          (n) =>
            n === 1
              ? 'With {} room, the thief reads the list of shows. It’s on the website anyway.'
              : n === 3
                ? 'With {} rooms, the thief has the names and addresses of all customers. You’ll have to write to all of them.'
                : 'With all {}, the thief has payments and settings, and deletes the backups on the way out. That could be the end of the company.',
          (n) => columns(`Open to the thief:${n}|Still shut:${6 - n}`, '', 'rooms'),
        ),
      ),
    ],
    [
      page(
        'Programs have keys, too',
        `Most keys don't belong to people. The program that sends the mails has one for the database. So does the nightly report. Often they all use the same one, and it can do everything, because on the first day, that was the quickest way to make it work.

Then somebody finds a hole in the mail program. It only needed names and addresses. But its key also opens the payments. So each program gets its own, and it only fits where it has to. If one is stolen, you know which program it was, and you have to change just one lock.`,
        wire(
          'Shop program:0:0|Mail sender:0:2|Orders:1:0|Customers:1:2|Payments:1:1',
          '0>2 read, write|0>4 write|1>3 read|1>4x no',
          [],
        ),
      ),
      page(
        'How do you find out what’s needed?',
        `Asking doesn't work, because everybody says they need everything. Look at the log instead: which key was used, and when? The only question is how far back you look.`,
        choose(
          'Last 30 days|Last 90 days|Last 13 months',
          [
            '{}: take away the rest, and it looks tidy. In three weeks, the quarterly report fails.',
            '{}: better. But once a year, support has to change the tax rate, and that was in January.',
            '{}: covers everything that happens once a year. Take away what’s left, and tell people whom to ask.',
          ],
          (i) => columns(`Keys taken away:${[20, 19, 18][i]}|Somebody’s stuck:${[2, 1, 0][i]}`),
        ),
      ),
    ],
    [
      page(
        'Only while you need it',
        `The best key is one that crumbles after an hour. If somebody has to repair something in the payments, they ask for access, a second person agrees, and in the evening it's gone. Nothing lies around that could be stolen.

It also protects people from themselves. If you can't delete the real database, you can't do it by accident, on a Friday, in the wrong window. Rights aren't a sign of trust. If your boss can't open the vault on their own, nobody has been insulted. The company is just safer, and so is the boss.`,
        cheat(
          'As little as possible',
          'Start: With nothing, then add|Each program: Its own key|Dangerous things: For an hour, with a second person|Every few months: Take away what nobody has used|When someone leaves: On the same day',
        ),
      ),
    ],
  ),
  1436: lesson(
    [
      page(
        'Every wall has a hole',
        `Hold a slice of Swiss cheese up to the light. It's full of holes. Put a second slice behind it, and most of the light is gone. With the fourth one, it's dark, although each slice has as many holes as before.

The psychologist James Reason used this picture to explain accidents. It fits security just as well. A filter lets some things through. An update comes a day too late. Somebody falls for a mail. None of them is perfect, and none has to be. What matters is that the holes don't line up. That's called [[defense in depth]].`,
        strip(
          'Filter|Updates|Sign-in|Rights|Alarm',
          [],
          'stops 70%|stops 85%|stops 90%|stops 80%|stops 75%',
        ),
      ),
      page(
        'Multiply the holes',
        `If the walls have nothing to do with each other, you can multiply. Each one lets one in five through.`,
        dial(
          'Walls',
          '1|2|3|5',
          (n) =>
            `{} ${n === 1 ? 'wall lets' : 'walls let'} ${Math.round(100000 * 0.2 ** n) / 100} of 1,000 attempts through. ${n === 1 ? 'On its own, that’s bad.' : n === 2 ? 'Five times better, with a second wall that’s just as bad.' : n === 3 ? 'Now it’s getting quiet.' : 'Five mediocre walls beat one excellent one.'}`,
          (n) =>
            columns(
              `Get through:${Math.round(100000 * 0.2 ** n) / 100}|Stopped:${1000 - Math.round(100000 * 0.2 ** n) / 100}`,
            ),
        ),
      ),
    ],
    [
      page(
        'One wall, painted five times',
        `The math only works if the walls are really different. Suppose you have a filter, an alarm and an admin page, and all three are controlled with the same administrator's password. Somebody gets hold of it. Now they can switch off all three, one after the other. You never had three walls. You had one.

So for each pair of walls, ask: is there one thing that would bring down both? The same password, the same company, the same person, the same bug? If so, it's just one.`,
        venn('Filter', 'same key', 'Alarm', 'b'),
      ),
      page(
        'What each wall is there for',
        `Good walls do different things. If one of them fails, the next one has another chance, of another kind. Follow 1,000 attempts.`,
        walk(
          'Keep out=Updates, closed doors, second factor. Most attempts end here.|Slow down=Somebody’s in, but only in one room. Few rights, and doors in between.|Notice=An alarm: “The intern is reading 40,000 addresses, at four in the morning.”|Recover=A backup that the thief couldn’t reach. The company opens again on Monday.',
          (i) =>
            columns(
              `Thieves still at it:${[1000, 30, 6, 1][i]}`,
              '',
              ['at the door', 'inside', 'not noticed yet', 'did damage'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Expect to be broken into',
        `This idea changes how you plan. If you believe in the one perfect wall, you put everything into it, and have nothing once it breaks. If you expect someone to get through someday, you ask better questions. What would they find? Would we notice? Could we go on working?

You don't need twenty walls, though. Each one costs money and patience, and people start to go around walls that are only in the way. Three or four good ones, all of a different kind, are a lot more than most have.`,
        cheat(
          'Walls behind walls',
          'Different kinds: Keep out, slow down, notice, recover|Not the same key: One loss mustn’t open two walls|Three or four: Better than one perfect or twenty annoying ones|Ask: If this one falls, what’s next?',
        ),
      ),
    ],
  ),
  1437: lesson(
    [
      page(
        'The power goes out',
        `Two doors in the same building have electric locks. One is the emergency exit, and the other is the vault. Now the power goes out. The emergency exit has to spring open, or people will die. The vault has to stay shut, or the money's gone.

Every lock breaks someday, and then it falls to one side. Locksmiths call it *fail-open* and *fail-closed*. Software has the same choice, all over the place. The difference is that hardly anyone decides. It falls to whichever side the programmer didn't think about.`,
        compare(
          'Falls open=Emergency exit. Getting out matters more than anything',
          'Falls shut=Vault. Better nobody than the wrong one',
        ),
      ),
      page(
        'Hidden in three lines',
        `It's easy to miss in code. Both of these check whether somebody is an administrator. What happens if the check itself crashes?`,
        flip(
          'Falls open=`admin` starts out true and only becomes false if the check says so. If the check crashes, everyone’s an administrator.',
          'Falls shut=`admin` starts out false. Only a clear yes changes that. If the check crashes, nobody gets in, and somebody will call.',
          box('admin = true|try: admin = check(user)|catch: note(it)|→ crash: admin stays true'),
          box('admin = false|try: admin = check(user)|catch: note(it)|→ crash: admin stays false'),
        ),
      ),
    ],
    [
      page(
        'The default is no',
        `For everything that has to do with rights, there's an easy answer: if in doubt, no. No rule for this page? Then nobody may see it. The rights server doesn't answer? Then not now. A new employee? Starts with nothing.

It's annoying when it happens, and that's the good thing about it. A door that's wrongly shut gets reported within minutes. A door that's wrongly open doesn't bother anyone. Nobody calls you to say, "I can see too much." You find out months later, from someone who isn't your friend.`,
        columns('Wrongly shut:4|Wrongly open:290', '', 'Days until somebody tells you'),
      ),
      page(
        'And sometimes, in between',
        `The fraud check is down for an hour. Refuse every order, and you lose a lot of business. Accept every one, and it's a feast for thieves.`,
        dial(
          'Accept unchecked up to, in dollars',
          '0|100|250|600',
          (n) =>
            ({
              0: 'Up to ${}: no fraud, and no sales. The hour costs you $10,167 in lost profit.',
              100: 'Up to ${}: most honest customers get through. The hour costs $7,542.',
              250: 'Up to ${}: the cheapest point. Small orders are nearly always honest. The hour costs $6,252.',
              600: 'Up to ${}: thieves love you. The hour costs $6,925, and nearly all of that is fraud.',
            })[n]!,
          (n) =>
            columns(
              `Fraud:${{ 0: 0, 100: 1224, 250: 4531, 600: 6925 }[n]}|Lost profit:${{ 0: 10167, 100: 6319, 250: 1721, 600: 0 }[n]}`,
              '',
              'dollars',
            ),
        ),
      ),
    ],
    [
      page(
        'Decide it on a quiet day',
        `Make a small table. On the left, everything you depend on: sign-in, fraud check, the mail service, the address check. On the right, what should happen if it doesn't answer. Two words are enough for most lines.

Then try it. Turn off the fraud check in the test system, and look at what the shop does. Quite often, it does neither what you wrote down nor its opposite. It just hangs there and waits, for everyone. That's the third way to fall, and nobody ever chooses it on purpose.`,
        note(
          'If it doesn’t answer',
          'Sign-in:shut|Rights:shut|Fraud check:open up to $250|Address check:open, look later|Recommendations:leave them out',
        ),
      ),
    ],
  ),
  1438: lesson(
    [
      page(
        'Find it on paper',
        `A builder who forgets a window in the drawing needs an eraser. If the house is already standing, they need a sledgehammer. It's the same with gaps in security. On paper, fixing one takes five minutes.

So take the drawing of your system and go through it, box by box and arrow by arrow. It's hard to just "think of dangers", though. You always come up with the same two. It's easier with a list of questions. The best-known one was written at Microsoft in 1999. It's called [[STRIDE]], after the first letters of its six questions.`,
        columns('On paper:1|While building:10|After it’s live:100', '', 'What a gap costs, roughly'),
      ),
      page(
        'Six questions',
        `Tap through them. Each one stands for a way in which things go wrong, and for each one, there's something that helps.`,
        parts(
          'grid',
          'Pretend=Spoofing. Can somebody pretend to be someone else? What helps: sign-in, signatures.|Change=Tampering. Can somebody change something secretly? What helps: checks, seals.|Deny=Repudiation. Can somebody say “that wasn’t me”? What helps: a log that nobody can rewrite.|Read along=Information disclosure. Can somebody see too much? What helps: encryption, rights.|Block=Denial of service. Can somebody stop it for everyone? What helps: limits.|Climb=Elevation of privilege. Can somebody get more rights? What helps: as few as possible.',
        ),
      ),
    ],
    [
      page(
        'Draw it simply',
        `You don't need a work of art. Boxes for programs and people, arrows for whatever flows between them, and a dashed line where trust ends. If it doesn't fit on one sheet, draw a smaller part.

Then the six questions go to each box and each arrow. With five boxes, that's thirty questions. For twenty-five of them, the answer is "that's fine", and it takes ten seconds. The other five are why you're doing it. For the arrows that cross the dashed line, take your time.`,
        wire(
          'Visitor:0:0|Sign-in:1:0|Program:2:0|Admin page:1:1|Database:2:1',
          '0>1 Password|1>2 Who it is|2>4 Orders|3>4 Refunds',
          [],
        ),
      ),
      page(
        'One box, all six',
        `Take the admin page, where support staff can give people their money back. Walk through all six questions, and count the gaps.`,
        walk(
          'Pretend=Only a password. If it leaks, somebody else gives refunds. A gap.|Change=Changes need a second person. Fine.|Deny=Refunds aren’t written down. Nobody could say who did it. A gap.|Read along=Card numbers are never shown. Fine.|Block=The shop works without this page. Fine.|Climb=Support staff can edit their own role. So anyone can become administrator. A big gap.',
          (i) => columns(`Gaps so far:${[1, 1, 2, 2, 2, 3][i]}|Questions:${i + 1}`),
        ),
      ),
    ],
    [
      page(
        'And then?',
        `Now you have a list, and you can't fix everything today. For each gap, there are four honest answers. *Fix it.* *Leave the thing out*, because the export with all addresses wasn't that important. *Let somebody else carry it*, such as a payment service that's good at it. Or *live with it*, and write down who decided that, and why.

The only dishonest answer is to say nothing. Do this once per new feature, for an hour, with three or four people. Bring somebody who doesn't know the system. They ask the best questions.`,
        cheat(
          'An hour on paper',
          'Draw: Boxes, arrows, and the line where trust ends|Ask: Six questions for each box|Write down: Every gap, even small ones|Decide: Fix, leave out, hand over, or live with it|Again: With each new feature',
        ),
      ),
    ],
  ),
  1439: lesson(
    [
      page(
        'Seven people and a waiting room',
        `Doctor Okafor runs a dental practice with seven people. They want a small app: patients can pick an appointment and see their bills. Behind it, there are X-rays, allergies, and who's afraid of needles.

The data is about as private as it gets. The budget is $2,000 a year, and nobody in the practice knows much about computers. No bank would work like that, but most of the world does. So you can't do everything. You have to find out what brings the most.`,
        table(
          'What’s there,If it gets out/Appointments,embarrassing/Bills,annoying/Health data,really bad/Card numbers,none stored',
        ),
      ),
      page(
        'What’s likely, and what’s bad',
        `For each danger, two numbers are enough: how often does it happen, and what does it cost? Multiply them, and compare the results.`,
        choose(
          'Files locked for ransom|Password given away|Laptop on the train|A spy at the window',
          [
            '{}: once in 5 years, $60,000 in lost work. That’s $12,000 for an average year. The biggest one.',
            '{}: once in 3 years, $27,000. That’s $9,000 a year.',
            '{}: once in 5 years, $20,000. That’s $4,000 a year.',
            '{}: once in 1,000 years. Close the blinds, and don’t think about it anymore.',
          ],
          (i) => columns(`Per year:${[12000, 9000, 4000, 20][i]}|The biggest one:12000`, '', 'dollars'),
        ),
      ),
    ],
    [
      page(
        'Start with what’s free',
        `The best things cost nothing but an afternoon. Encrypting the laptops is a switch in the settings, and then a lost laptop is just a lost laptop. Automatic updates are another switch. The person at the reception needs appointments, but no X-rays.

After that come small amounts. A second factor for everyone costs a few keys. A backup that isn't connected to the network costs a disk, and a reminder in the calendar. That adds up to $500 and gets rid of four fifths of the damage. The box with the blinking lights for $2,500 can wait. For a long time.`,
        columns(
          'Nothing done:34000|The free things:20800|Plus $500:7135|Plus rented software:4513',
          '',
          'Expected damage per year, in dollars',
        ),
      ),
      page(
        'Build it yourself, or rent?',
        `Should the practice have its own app on its own server? Compare both honestly, and count who does the work in five years.`,
        flip(
          'Your own server=Exactly what you want. And you’re the one who does the updates, on vacation too. Nobody here can do that.',
          'Finished software=Costs $1,300 a year. A company with a whole team looks after the server. You still have to watch who can see what.',
          table('Task,Who does it?/Updates,you/Backups,you/Server,you/Rights,you'),
          table('Task,Who does it?/Updates,they/Backups,they/Server,they/Rights,you'),
        ),
      ),
    ],
    [
      page(
        'What would you say to the doctor?',
        `"Do these six things. They cost $1,800 a year and an afternoon. After that, the biggest danger is about seven times smaller. We leave out the big firewall, because it wouldn't change much for you. And twice a year, we'll try together whether the backup really comes back."

That's what good security advice sounds like. It talks about money and afternoons, and not about threats and hackers. It says what you're *not* doing, and why. And it fits the people who have to live with it.`,
        cheat(
          'A small budget',
          'First: What would really hurt?|Then: What’s free?|Then: What helps against the longest bar?|Hand over: What others do better|Say clearly: What you leave out, and why|Twice a year: Try the backup',
        ),
      ),
    ],
  ),
}
