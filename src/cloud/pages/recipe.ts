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
  race,
  note,
  nest,
  stack,
  lengths,
  labels,
  loop,
  term,
} from '../../read/model.ts'

export default {
  1612: lesson(
    [
      page(
        'Grandma’s soup',
        `Everybody loved the soup, and nobody ever wrote it down. “A bit of this, some of that, until it tastes right.” Then Grandma moves away.

Many clouds are built like that. Somebody clicks through eleven pages, ticks boxes, chooses sizes, and in the end it works. Three months later, a second one is needed. Which box was it again? You can write it all down in a text file instead: one machine, this large, in this city, behind this door. A tool reads the text and builds what it says. That’s called [[infrastructure as code]].`,
        compare(
          'Clicked=Eleven pages, and only one person remembers.',
          'Written down=Three lines, and everybody can read them.',
          strip('click|click|tick|save', [2]),
          code('machine shop\n  size = medium\n  city = frankfurt'),
        ),
      ),
      page(
        'What you gain from a text',
        `A text file seems like a step back. But you know a lot of tricks with text that don’t work with clicks.`,
        parts(
          'grid',
          'Compare=What has changed since March? Two versions next to each other.|Discuss=Somebody reads it before it happens.|Repeat=The same thing again, in another city, in ten minutes.|Go back=Take the version from yesterday.',
        ),
      ),
    ],
    [
      page(
        'And then somebody clicks after all',
        `Sunday, 8 pm. The shop is crawling. Theo opens the website of the cloud, makes the machine larger, and all’s well. Nobody would blame anybody for that.

But the recipe still says “medium”. On Tuesday, Ben changes something quite different and lets the recipe run. The tool sees “large”, reads “medium” and tidies up. By evening, the shop is crawling again, and nobody knows why. When recipe and reality move apart, it’s called [[drift]]. It almost always starts with good intentions.`,
        story(
          'Sun, 8 pm=Theo makes the machine larger by hand|Mon=Everybody’s happy|Tue, 10 am=Ben lets the recipe run|Tue, 10:01=The machine is small again',
        ),
      ),
      page(
        'Which side is right?',
        `Not every difference is a mistake. Ask why it’s there, and only then decide which side has to change. There are three cases.`,
        choose(
          'needed|an accident|unclear',
          [
            'If it was {}, it belongs in the recipe. The machine really was too small, so now it says “large” there, too.',
            'If it was {}, let the recipe run. It closes the door that somebody had opened “just quickly”.',
            'If it’s {}, ask first. Three days of backups instead of thirty: was that meant to save money, or did somebody slip?',
          ],
          (i) =>
            table(
              ['Recipe,Cloud/large,large', 'Recipe,Cloud/office,office', 'Recipe,Cloud/30 days,3 days?'][
                i
              ],
            ),
        ),
      ),
    ],
    [
      page(
        'In an emergency, clicking is allowed',
        `If it’s burning, nobody should have to write a text first. Click, put out the fire, and then write it into the recipe the next morning. That last step gets forgotten, so let the tool look once a day and send a message if something doesn’t match. A list of zero differences is a good way to start the day.`,
        cheat(
          'Somebody clicked something',
          'Recipe: A text that says what should be there|Advantages: Compare, discuss, repeat, go back|Drift: Recipe and cloud move apart|Needed change: Into the recipe|Accident: Back to the recipe|Emergency: Click, but write it down tomorrow|Check: Compare automatically, every day',
        ),
      ),
    ],
  ),
  1613: lesson(
    [
      page(
        'Measure twice, cut once',
        `A carpenter doesn’t saw off a board to see whether it fits. A tool for recipes works in two steps as well. First it compares and says: “This is what I would do.” That’s the [[plan]]. Nothing happens yet. Only when somebody says yes does it start.

The plan has few signs. A plus is something new. A wave is something that’s changed while it keeps running. A minus gets deleted. And then there’s the one you have to look out for: thrown away and built again.`,
        labels(
          'stack',
          '+ new=didn’t exist before|~ changed=keeps running|- deleted=gone, with everything in it|± replaced=deleted and built again, empty',
        ),
      ),
      page(
        'Why can’t it just be changed?',
        `Some properties are fixed at birth. A machine can get more memory. But it can’t move to another city while it’s alive.`,
        choose(
          'a larger machine|a larger disk|another city',
          [
            'For {}, a restart is enough. It stays the same machine, with the same name.',
            'For {}, nothing has to stop at all. A disk can grow while it’s running. It just can’t shrink.',
            'For {}, there has to be a new one, and the old one gets deleted. If it’s a database, its content goes with it.',
          ],
          (i) =>
            strip(
              ['medium|restart|large', '200 GB|400 GB', 'delete|build|empty!'][i],
              [[1], [1], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Eleven seconds',
        `Kim wanted to tidy up. The bucket was called “photos”, and “pictures” sounded nicer. One word in the recipe. The plan had 40 lines that day, and somewhere in the middle it said: minus, bucket photos. Kim pressed “yes”, as always.

The tool didn’t ask about the name. It saw a bucket that was no longer in the recipe, and one that didn’t exist yet. So it deleted the first and created the second. Two terabytes, in eleven seconds. Fortunately, there was a copy. Since then, two people read every plan, and they begin with the lines that have a minus.`,
        table(
          'Sign,What,Read it/~,38 small changes,quickly/+,bucket pictures,yes/-,bucket photos,twice!!',
        ),
      ),
      page(
        'A lock for the valuable things',
        `People get tired, and a plan with 40 lines is long. So write into the recipe what must never be deleted.`,
        flip(
          'Without a lock=“1 to delete. Continue?” “Yes.” And it’s gone.',
          'With a lock=“Bucket photos is protected. I’m stopping here.” Whoever really means it has to remove the lock first, in a second step.',
          code('bucket photos\n  public = no'),
          code('bucket photos\n  public = no\n  keep   = always', [2]),
        ),
      ),
    ],
    [
      page(
        'Small plans are read',
        `Nobody reads 400 lines. So change one thing at a time and carry it out right away. Then a plan has three lines, and a minus stands out. And if a plan surprises you, don’t say yes. Either you don’t understand something, or somebody has clicked something. Both are worth five minutes.`,
        cheat(
          'Look before you leap',
          'Plan: What would happen, nothing happens yet|Read first: Minus, and “replaced”|New name: Means deleted and created anew|Fixed at birth: City, sometimes the type|Lock: For databases and buckets|Small steps: Three lines, not 400|Surprised?: Don’t say yes',
        ),
      ),
    ],
  ),
  1614: lesson(
    [
      page(
        'First the pants, then the shoes',
        `Nobody’s ever taught you the order in which you get dressed. You know what needs what, and everything else follows from that. Socks before shoes. Whether the shirt comes before the socks doesn’t matter.

In a recipe, you do the same. You don’t write “first this, then that”. You only write that the shop talks to the database, and that the database is in the network. From that, the tool knows everything: the network comes first, then the database, then the shop. What needs nothing can start at once.`,
        wire('Network:0:0|Database:1:0|Shop:2:0|Bucket:1:1', '2>1 needs|1>0 needs|2>3 needs', [0, 3]),
      ),
      page(
        'Where do the arrows come from?',
        `You rarely write them yourself. As soon as one part mentions another, the tool knows about it and draws the arrow.`,
        walk(
          'Network=It mentions nobody. It can start.|Database=It says “network = net”. So it waits for the network.|Shop=It says “database = orders”. So it waits for the database.|Front door=It says “behind = shop”. So it comes last.',
          (i) =>
            code(
              [
                'network net',
                'database orders\n  network = net',
                'machine shop\n  database = orders',
                'door www\n  behind = shop',
              ][i],
              [i ? 1 : 0],
            ),
        ),
      ),
    ],
    [
      page(
        'At the same time, if possible',
        `If you build seven things one after another, it takes 14 minutes. The database alone takes six of them. In the meantime, the bucket and the role could be ready long ago.

So the tool builds in rounds: everything whose needs have been met starts at the same time. There’s a limit to that, though. Network, firewall, database, shop, door: each waits for the one before. This longest chain takes twelve minutes, no matter how many hands are helping. If you want to be faster, you have to shorten the chain, not add hands.`,
        runs('Chain:net fire db shop door|Beside:role - - - -|Beside too:bkt - - - -', [], true),
      ),
      page(
        'Tearing it down goes backward',
        `When everything has to go, the same arrows count, only the other way round. Otherwise, somebody’s left standing without a floor.`,
        flip(
          'Build=Network, database, shop, door. First what’s underneath.',
          'Tear down=Door, shop, database, network. First what’s on top. If you start with the network, the tool refuses: somebody’s still living there.',
          stack('door|shop|database|network', 3),
          stack('door|shop|database|network', 0),
        ),
      ),
    ],
    [
      page(
        'When arrows go in circles',
        `The firewall wants to know the address of the shop, and the shop wants to know the firewall. Neither can start. Nearly always, one of the two arrows is a rule that could be added later. So build both without it, and then the rule as a third thing. If you have many circles, the parts are too closely entangled.`,
        cheat(
          'What needs what?',
          'Write down: What it needs, not in which order|Arrow: Appears when one mentions another|Same time: Everything whose needs are met|Longest chain: That’s how long it takes at least|Tear down: The other way round|Circle: Take the rule out and add it later|Hidden need: Say so, the tool can’t guess it',
        ),
      ),
    ],
  ),
  1615: lesson(
    [
      page(
        'How does the tool know what it has built?',
        `In the recipe, it says “machine shop”. In the cloud, there’s a machine with the number i-7f3a9. Who knows that the two belong together?

The tool keeps a notebook. In it is a line for every part: this name in the recipe is that number in the cloud, and this is how it looked last time. It’s called the [[state]]. Without the notebook, the tool would look at the recipe, find nothing it knows, and build everything a second time.`,
        table(
          'In the recipe,In the cloud,Size/shop,i-7f3a9,medium/orders,db-22c1,200 GB/photos,bkt-90,-',
        ),
      ),
      page(
        'Where should the notebook be?',
        `Three places, two of them bad. The notebook is as important as the thing itself, so its place needs some thought.`,
        choose(
          'on Ida’s laptop|in the project’s files|in a bucket with a lock',
          [
            'If it’s {}, only Ida can change anything. And if the laptop falls into a lake, the tool no longer knows what belongs to it.',
            'If it’s {}, everybody has their own copy, and soon the copies differ. What’s more, passwords are often in it in plain text.',
            'If it’s {}, everybody works with the same one, one after another, and old versions are kept.',
          ],
          (i) => strip(['laptop|?', 'Ida’s copy|Theo’s copy', 'bucket|lock'][i], [[0], [0, 1], [1]][i]),
        ),
      ),
    ],
    [
      page(
        'A quarter past three',
        `Ida reads the notebook: four machines. Theo reads it, too: four. Ida adds two and writes “six”. Then Theo adds three to what’s in Theo’s head, and writes “seven”.

Nine machines were wanted, and seven are there. No red message, nothing. Each did everything right, and still, two machines are gone. You know this problem if you’ve ever changed the same document with somebody. The solution is old: whoever has the notebook puts a sign on it, “taken”. The others wait. That’s a [[lock]].`,
        runs('Ida:reads +2 6 -|Theo:reads - +3 7', [3], true),
      ),
      page(
        'What if the lock gets stuck?',
        `Ida’s train goes into a tunnel, right in the middle of the work. The sign still says “taken”. Now what?`,
        walk(
          'Wait=Maybe it’s still running. A large change takes 20 minutes.|Look=The sign says who took it, and when: Ida, 3:15 pm.|Ask=“Ida, are you still at it?” “No, the train’s stuck.”|Break it=Only now remove the lock by hand. Then make a plan first and see what’s half-finished.',
          (i) =>
            note(
              'notebook',
              [
                'taken: since 3:15|by: Ida',
                'taken: since 3:15|by: Ida|now: 4:40',
                'taken: since 3:15|Ida: “stuck”',
                'free: since 4:42|next: make a plan',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'One notebook for each room',
        `If everything’s in one notebook, everybody waits for everybody, and one mistake affects the whole house. So divide it: network, databases, shop. The network rarely changes, the shop does every day. Then the shop can’t knock over the network by accident, and a plan gets shorter as well.`,
        cheat(
          'The notebook in the kitchen',
          'State: Which name belongs to which number|Place: A bucket with old versions, never a laptop|Secret: It often contains passwords|Lock: One at a time writes|Stuck: Ask first, then break it|Divide: Network, databases, shop|Never: Change it by hand with an editor',
        ),
      ),
    ],
  ),
  1616: lesson(
    [
      page(
        'Rehearsal in the wrong theater',
        `The play worked perfectly in the rehearsal room. On opening night, nobody fits through the door, because the stage is built differently.

With software, that sounds like this: “It worked on the test system.” Of course it did. It had one machine instead of five, no front door and an older database. Somebody had clicked it together two years ago. If you want a rehearsal to mean something, the room has to be built just like the stage. It can be smaller. It mustn’t be different.`,
        compare(
          'Different=No front door, an older database. The rehearsal proves little.',
          'Smaller=The same parts in the same order, just fewer of them.',
          stack('shop|old database', 1),
          stack('door|shop|database'),
        ),
      ),
      page(
        'A recipe with gaps',
        `You don’t copy the recipe three times. You leave gaps in it, and for each kitchen, there’s a small sheet with the values.`,
        choose(
          'test|rehearsal|live',
          [
            'For {}, the sheet says: small, 1 machine, 1 house. $30 a month, and it may break at any time.',
            'For {}, the sheet says: small, 3 machines, 2 houses. $130, and it looks just like the real thing.',
            'For {}, the sheet says: large, 5 machines, 2 houses. $590, and here’s where the visitors are.',
          ],
          (i) =>
            code(
              [
                'size   = small\ncount  = 1\nhouses = 1',
                'size   = small\ncount  = 3\nhouses = 2',
                'size   = large\ncount  = 5\nhouses = 2',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Copied three times, forgotten once',
        `At first, Owlbook had three recipes: test.txt, rehearsal.txt and live.txt. In May, somebody found out that the backups weren’t encrypted, and fixed it in two of them. The third was live.txt.

You know this from code: whatever exists twice drifts apart. So there’s one recipe for “a shop”, as a building block with inputs, a [[module]]. Whoever improves the block improves it everywhere. And the three sheets of values are so short that you can lay them next to each other and see every difference.`,
        table(
          'Backups,Copied,One recipe/Test,encrypted,encrypted/Rehearsal,encrypted,encrypted/Live,open!!,encrypted',
        ),
      ),
      page(
        'How a change travels',
        `Each change walks through the same three doors. If it trips, it should do so as early as possible, where nobody’s watching.`,
        walk(
          'Test=The recipe runs, the machine starts. That finds typing mistakes.|Rehearsal=Two houses, 200 made-up visitors, one house gets turned off. That finds mistakes in the design.|Live=The same recipe, only the sheet is different. First in one house, then in the other.',
          (i) => strip('test|rehearsal|live', [i]),
        ),
      ),
    ],
    [
      page(
        'What doesn’t belong in the sheet',
        `Each value is a difference, and each difference is something that your rehearsal can’t find. So keep the sheets short: size, number, name. If you find “if live, then” in the recipe, look closely: that part has never been rehearsed. And passwords go into the vault, never on the sheet.`,
        cheat(
          'One recipe, three kitchens',
          'Recipe: The same for all, with gaps|Values: One short sheet for each kitchen|Module: A block with inputs, used many times|Smaller: Yes|Different: No|“If live, then”: Never rehearsed|Separate: Its own account for each kitchen',
        ),
      ),
    ],
  ),
  1617: lesson(
    [
      page(
        'Every snowflake is different',
        `The machine is called “goethe” and has been running for three years. Somebody once installed a font by hand. Somebody else edited the timetable at 2 am. It’s been stroked, repaired and never restarted, because nobody knows whether it would come back.

Such a machine is called a snowflake: beautiful, and there’ll never be a second one. As long as it runs, it’s no trouble. On the day it breaks, you find out what it could do. And that’s the most expensive moment to learn it.`,
        note(
          'goethe',
          'running: 1,140 days|by hand: at least 9 things|written down: 2|restart: please don’t!',
        ),
      ),
      page(
        'Repair or replace?',
        `The new update is out. You can bring it to the old machine, or bring a new machine that already has it.`,
        flip(
          'Repair=Log in, update, check, on to the next one. At number three, the connection drops. Now there are two kinds of machines, and nobody has noticed.',
          'Replace=Put the update in the recipe, build a new image, start new machines, turn off the old ones. They’re all alike, because they come from the same mold.',
          strip('v2|v2|v1|v2', [2]),
          strip('v2|v2|v2|v2'),
        ),
      ),
    ],
    [
      page(
        'Nobody logs in anymore',
        `With this way of working, there’s a strict rule: a running machine doesn’t get changed. Never. That’s called [[immutable]]. If something’s wrong, you change the recipe and build new ones.

At first, it feels like using a sledgehammer to crack a nut. A new machine because of one letter? But starting one takes two minutes, and you get something in return: what you tested is exactly what’s running. And going back is easy, too. The old image is still there, so you just start it again.`,
        runs('Monday:v1 v1 v1|Tuesday:v2 v1 v1|Later:v2 v2 v2|Oh no:v1 v1 v1', [], true),
      ),
      page(
        'What must not live on the machine',
        `If you want to throw machines away, nothing valuable can be on them. So where does all of it go instead?`,
        parts(
          'grid',
          'Photos=Into the bucket. Every machine can get at them.|Orders=Into the database. That’s the one thing that isn’t thrown away.|Diaries=Sent off at once, or they disappear with the machine.|Logins=Into a shared memory. Otherwise, everybody gets logged out.',
        ),
      ),
    ],
    [
      page(
        'Throw one away every day',
        `A machine that’s never replaced quietly turns into a snowflake again. So give each one an expiry date, say 14 days. Then it’s normal that they come and go, and what’s missing from the recipe shows up on a Tuesday morning. Not on the night when three of them fail together.`,
        cheat(
          'Don’t fix it, replace it',
          'Snowflake: Repaired by hand, can’t be rebuilt|Image: The mold for all new machines|Rule: Never change a running machine|Go back: Start the old image again|Valuable things: In the bucket and the database|Expiry date: Replace all of them every two weeks|Logging in: A sign that the recipe lacks something',
        ),
      ),
    ],
  ),
  1618: lesson(
    [
      page(
        'Thursday, 8 am',
        `The account is gone. It doesn’t matter how: a stolen key, a wrong button, an unpaid bill in the spam folder. There are no machines, no database, no bucket. There’s an email with the subject “Shop?”.

Nobody at Owlbook panics for long, because this day was rehearsed. The recipe is somewhere else. A copy of the orders and photos is in another account. Whoever’s awake opens the page “Rebuild everything” and starts with line one. Everything from this unit comes together here.`,
        story(
          '8:00=Everything’s gone|8:20=New account, the recipe runs|9:00=Network, roles, firewall|12:00=The copy is back|4:30 pm=First order',
        ),
      ),
      page(
        'What can come back, and what can’t?',
        `Divide everything you have into two heaps. One can be built again, and the other can’t. Then look at the second one for a while.`,
        parts(
          'stack',
          'From the recipe=Network, machines, firewall, roles, front door. In minutes, as often as you like.|From the copy=Orders and photos. Only up to the last copy, and it takes hours.|From somewhere else=Passwords for the bank, the name of the shop, the certificate. Who has them?|From nowhere=Whatever was in none of the three.',
        ),
      ),
    ],
    [
      page(
        'The copy next to the original',
        `“We have backups” is a nice sentence. Where? In the same account. Whoever deletes the account deletes the backups along with it. That’s like keeping the spare key inside the locked house.

So the copy belongs in a second account that the first one can’t delete anything from. It may write new copies into it, but it can’t change or remove old ones. Then a thief can take everything and still doesn’t get this one. It costs a few dollars a month, and it’s the only thing on this list that can’t be made up for later.`,
        wire('Shop account:0:0|Copy account:2:0|Thief:0:1', '0>1 may add|2>0 takes all', [1]),
      ),
      page(
        'How much may be missing?',
        `Whatever came in after the last copy is gone. So the time between two copies decides how much you’ll have to look for afterward.`,
        dial(
          'Hours between two copies',
          '1|6|*24',
          (n) =>
            `With a copy every {} hours, up to ${n * 25} orders are missing in the worst case. ${n === 1 ? 'With a list from the bank, that’s an hour of work.' : n === 6 ? 'It’s a long afternoon of phone calls.' : 'That’s a whole day of angry mail.'}`,
          (n) => columns(`Orders missing:${n * 25}`),
        ),
      ),
    ],
    [
      page(
        'A plan that was never tried is a wish',
        `Twice a year, Ida builds the whole shop in an empty account, with a stopwatch, and tears it down again. The first time, it took three days, because the certificate was only in somebody’s mailbox. Now it’s nine hours. Each rehearsal finds something, and each find is one surprise less on a real Thursday.`,
        cheat(
          'Rebuild it by Friday',
          'Recipe: Kept outside the account|Copy: In another account, can’t be deleted|Secrets: Two people know where they are|Names: Who can move the address?|Order: Network, rights, data, shop, door|At the end: Compare orders with payments|Rehearsal: Twice a year, with a stopwatch',
        ),
      ),
    ],
  ),
}
