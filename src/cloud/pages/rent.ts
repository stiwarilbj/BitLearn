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
  labels,
  lengths,
  strip,
  code,
  anatomy,
  runs,
  wire,
  table,
  stack,
  term,
  versus,
  waffle,
  lines,
  lanes,
  tiles,
  story,
  balance,
} from '../../read/model.ts'

export default {
  1557: lesson(
    [
      page(
        'A computer you’ll never see',
        `Ida runs the technology at Owlbook, a small company that prints photo books. She needs a server. Years ago, that meant ordering one, waiting three weeks and finding a corner with power and cool air.

Today she types a line. In a hall several hundred miles away, a computer starts working for her, and in half a minute it answers. When she doesn’t need it anymore, she gives it back. That’s the [[cloud]] in one sentence: computers that belong to somebody else, rented by the second and ordered by a program.`,
        term(
          'ida@owlbook',
          '$ cloud machine create shop-1 --cores 2 --memory 8\nshop-1 is running   (31 seconds)\n$ cloud machine delete shop-1\nshop-1 is gone      you used it for 0.4 hours',
          [1],
        ),
      ),
      page(
        'Five things that make it a cloud',
        `Renting computers is older than the internet. The American standards institute, NIST, once wrote down what’s different here. Its list has five points.`,
        parts(
          'grid',
          'You help yourself=No phone call and no salesperson. A program can order machines at 3 in the morning.|Over the network=You reach everything from wherever you are.|Shared=Many customers use the same hardware without seeing each other.|It stretches=From two machines to two hundred, and back again before lunch.|It’s metered=You pay for what you’ve used, as with water.',
        ),
      ),
    ],
    [
      page(
        'Renting isn’t cheap',
        `An hour in a rented machine costs more than an hour in your own. The landlord has a building, a night shift and shareholders. So why would anybody rent?

Think of a car. If you drive every day, you buy one. For a week by the sea, you rent, although each day costs far more. The question isn’t what an hour costs. It’s how many hours you need, and what the thing does for the rest of the time.`,
        versus(
          'Buy: Costs the same, busy or bored; Must be ready for your best day; Three weeks until it’s there',
          'Rent: Costs more per hour, and nothing when it’s gone; Grows with your best day; Half a minute until it’s there',
        ),
      ),
      page(
        'Where the two lines cross',
        `Say your own machine costs $1.20 a day, with power and wear. A rented one costs 10 cents an hour. These are round numbers for this course, and the crossing is real.`,
        dial(
          'Hours a day',
          '2|6|*12|18|24',
          (n) =>
            `A machine that’s needed for {} hours a day costs $1.20 if you own it, and $${(n / 10).toFixed(2)} if you rent it.${n === 12 ? ' That’s a draw.' : ''}`,
          (n) => columns(`Own:120|Rent:${n * 10}`, ' ¢'),
        ),
      ),
    ],
    [
      page(
        'What’s missing from the price',
        `So far, we’ve only compared machines. Your own also needs somebody who drives over on a Sunday when a fan dies. And a rented one makes it easy to forget things that keep costing money. Both belong in the sum.`,
        cheat(
          'Buy or rent?',
          'Busy all day, every day: Owning is often cheaper|A few hours, or only in December: Rent|You don’t know yet: Rent, and measure for some months|Both: Own the steady part, rent the peak|Don’t forget: People, power, repairs, and rented things nobody uses',
        ),
      ),
    ],
  ),
  1558: lesson(
    [
      page(
        'One big machine, many small ones',
        `The computers in those halls are huge: a hundred cores or more, and memory for hundreds of small programs. Hardly anybody needs one for themselves. So a small piece of software called a [[hypervisor]] cuts it into slices.

Each slice behaves like a computer of its own, with cores, memory, a disk and an operating system. It’s called a [[virtual machine]]. Owlbook’s shop may live right next to a bakery and a bank. None of them can tell.`,
        labels(
          'stack',
          'Owlbook’s shop=2 cores, 8 GB|A bakery=4 cores, 16 GB|A bank=8 cores, 64 GB|Hypervisor=keeps them apart|The real machine=96 cores, 384 GB',
        ),
      ),
      page(
        'What happens when you press Create',
        `Half a minute isn’t much for all that has to happen. Between your line and the first sign of life, five things take place, and the first two are the clever ones.`,
        walk(
          'Look=The [[scheduler]] goes through thousands of hosts and keeps those with enough cores and memory left.|Choose=Among those, it picks one, so that small gaps get filled and your machines don’t all end up in one place.|Reserve=The slice is marked as yours, before somebody else gets it.|Fill the disk=An image with an operating system is attached.|Start=The hypervisor starts your slice, and it boots like any computer.',
          (i) =>
            strip(
              [
                'Host 1: full|Host 2: 6 free|Host 3: 2 free|Host 4: 40 free',
                'Host 1: full|Host 2: 6 free|Host 3: 2 free|Host 4: 40 free',
                'Host 2|bakery|you, 2|4 free',
                'Host 2|image → disk',
                'Host 2|bakery|you: hello!',
              ][i].replaceAll(': ', ' · '),
              [[1, 2, 3], [2], [2], [1], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Full, and still half empty',
        `A host has 16 cores and 64 GB of memory. Two guests move in that love computing: 8 cores each, and only 8 GB. All the cores are taken. What about the 48 GB that are left? Nobody can use them, because there’s no core to go with them.

Halls full of such leftovers are expensive. That’s why the scheduler likes to mix: somebody who computes a lot next to somebody who remembers a lot.`,
        compare(
          'Two of a kind=48 GB lie idle for months.',
          'A good mix=Both are used up at the same time.',
          stack('8 cores, 8 GB|8 cores, 8 GB|48 GB without a core', 2),
          stack('12 cores, 16 GB|4 cores, 48 GB'),
        ),
      ),
      page(
        'May you sell more than you have?',
        `Airlines sell more seats than there are, because somebody always misses the flight. Landlords of computers can do the same with cores: most guests are bored most of the time. Suppose each one has rented a core and uses an eighth of it on average.`,
        dial(
          'Guests',
          '64|*128|256|480',
          (n) =>
            `With {} guests on a host with 64 cores, about ${n / 8} cores are busy on average.${n > 400 ? ' If a few wake up at the same time, everybody waits.' : ''}`,
          (n) => waffle(`Busy: ${n / 8}|Free: ${64 - n / 8}`),
        ),
      ),
    ],
    [
      page(
        'When the neighbor is loud',
        `Memory is hardly ever sold twice, because it can’t be used by turns. Cores sometimes are, above all in the cheapest machines. Then your program may be slow at times, although you haven’t changed anything. The neighbor is having a busy minute.`,
        cheat(
          'Living with neighbors',
          'Normal: You share a host, and you don’t notice|Cheap kinds: May share cores. Fine for tests and small sites|Same speed all day: Choose a kind with cores of its own|A whole host for yourself: Possible, expensive, sometimes required by a contract|Slow at random times?: Measure at several hours before you blame your code',
        ),
      ),
    ],
  ),
  1559: lesson(
    [
      page(
        'Names like license plates',
        `The menu of a big cloud has hundreds of machines, and their names look like something from a parking lot. Yet there’s a system behind them. The first letters stand for the kind, the number for the generation, and the end for the size.

Within a kind, each step up doubles everything: cores, memory and price. So there are really only two decisions: which kind, and how big.`,
        anatomy('m:the kind|7:the generation|.2xlarge:the size'),
      ),
      page(
        'Three kinds of machines',
        `Kinds differ in how much memory comes with each core. The names below are ours. Every cloud has its own, and nearly all of them have these three.`,
        choose(
          'all-rounder|thinker|elephant',
          [
            'The {} has 4 GB for each core. Web pages, small databases, everything you don’t know well yet.',
            'The {} has 2 GB for each core. It’s for programs that compute a lot: shrinking pictures, making videos, simulations.',
            'The {} never forgets: 8 GB for each core. Databases and caches like it, because memory is their workbench.',
          ],
          (i) => strip(['core|4 GB', 'core|2 GB', 'core|2 GB|2 GB|2 GB|2 GB'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'The part that runs out first',
        `The order database at Owlbook uses 3 cores and 50 GB of memory. In an all-rounder with 16 cores, the memory is just enough. And 13 cores sit around with nothing to do.

A machine is as good as the part that runs out first. You pay for the other part as well. So look at both numbers, and find the kind whose shape resembles your program.`,
        lengths(
          'Cores in use:19|Memory in use:78',
          '%',
          'An all-rounder with 16 cores and 64 GB, holding the order database',
        ),
      ),
      page(
        'Which one is the cheapest?',
        `A program needs 3 cores. How much memory it wants decides everything else. In this example, a fifth stays free for busy minutes.`,
        dial(
          'GB of memory',
          '6|*12|24|50',
          (n) =>
            ({
              6: 'For {} GB, the cheapest is a thinker with 4 cores: $126 a month.',
              12: 'For {} GB, it’s an all-rounder with 4 cores: $146 a month.',
              24: 'For {} GB, it’s an elephant with 4 cores: $193 a month.',
              50: 'For {} GB, it’s an elephant with 8 cores: $385 a month. Five of the cores are only there because of the memory.',
            })[n]!,
          (n) =>
            table(
              {
                6: 'Kind,Cores,GB/Thinker,4,8',
                12: 'Kind,Cores,GB/All-rounder,4,16',
                24: 'Kind,Cores,GB/Elephant,4,32',
                50: 'Kind,Cores,GB/Elephant,8,64',
              }[n]!,
            ),
        ),
      ),
    ],
    [
      page(
        'Try it on for two weeks',
        `Nobody knows at the start what a program will need. With a machine you’ve bought, a wrong guess stays with you for years. A rented one can be swapped on a Tuesday evening: stop, choose another size, start. So guess, measure, and swap.`,
        cheat(
          'The right size',
          'Start: One size bigger than you think|After two weeks: Look at cores and memory, on the busiest day|Under 40% both: Go down one size. It halves the price|Only one is low: Change the kind, not the size|Over 80%: Go up before your visitors notice|New generation: Often faster for the same money',
        ),
      ),
    ],
  ),
  1560: lesson(
    [
      page(
        'Most servers are bored',
        `Look over the shoulder of a small web server for a day. At night, nothing. In the morning, a few visitors, each of them for 20 milliseconds. On average, the core is busy 5% of the time, and then come those ten minutes when somebody uploads 300 photos.

For guests like that, there’s a special offer: the [[burstable machine]]. It costs a third or less, and it comes with a small print: you may use a full core, but not all the time.`,
        lines('How busy the core is:3 2 2 4 6 5 8 6 95 90 7 5 4 6 5 3', 'hours of a day', '%'),
      ),
      page(
        'A piggy bank for minutes',
        `The small print works like a savings account. The machine in this lesson earns 12 minutes of a full core each hour, whether it uses them or not.`,
        dial(
          'How busy it is, in percent',
          '5|10|*20|50|100',
          (n) =>
            `At {} percent, it spends ${Math.round(n * 0.6)} minutes an hour and ${n < 20 ? `saves ${Math.round(12 - n * 0.6)}` : n === 20 ? 'saves nothing' : `takes ${Math.round(n * 0.6 - 12)} from the bank`}.${n === 50 ? ' A full bank with 288 minutes lasts for 16 hours.' : n === 100 ? ' A full bank with 288 minutes lasts for 6 hours.' : ''}`,
          (n) => columns(`Earned:12|Spent:${Math.round(n * 0.6)}`, ' min'),
        ),
      ),
    ],
    [
      page(
        'The mystery of 4 o’clock',
        `Every afternoon at 4, Owlbook’s website gets slow. Ida opens the chart: the core is at 20%. That looks like a machine with plenty of time on its hands. So she searches the program for two days and finds nothing.

The line is suspiciously straight, though. It isn’t a machine that has little to do. It’s one that isn’t allowed to do more. The piggy bank has been empty since 4, and 20% is all it gets.`,
        runs('Wanted:20 60 80 90 90 40|Allowed:20 60 80 20 20 20', [3], true),
      ),
      page(
        'Slower, or more expensive?',
        `What happens when the bank is empty is your choice with many providers. It’s worth knowing which of the two is switched on.`,
        flip(
          'It slows down=The bill stays the same, and your visitors wait. Good for tests, where nobody’s waiting.',
          'It runs on credit=The machine stays fast, and every extra minute is billed. Good for a shop, if somebody watches the bill.',
          strip('full speed|full speed|empty|20%|20%', [3, 4]),
          strip('full speed|full speed|empty|full speed, $|full speed, $', [3, 4]),
        ),
      ),
    ],
    [
      page(
        'Who should save up?',
        `A machine that’s busy all the time never saves anything. For that one, the special offer turns into a trap. Everything with long pauses and short bursts of work is at home here.`,
        cheat(
          'Burstable machines',
          'Good for: Small websites, test systems, tools for the team|Bad for: Databases under load, videos, anything busy all day|Watch: The minutes in the bank, and not only the core|A flat line at 10, 20 or 40%?: The bank is empty|Just started: The bank is nearly empty, too|Long jobs: Do them after a quiet time, or in small portions',
        ),
      ),
    ],
  ),
  1561: lesson(
    [
      page(
        'Born with nothing on',
        `A new machine wakes up. It has an operating system and nothing else: no program, no settings, not even today’s updates. All of that has to be put on first, while more and more visitors are waiting outside.

There are two moments to get dressed. Before it’s born, by preparing a disk with everything on it: an [[image]]. Or right after, with a [[start script]] that runs once. Most teams use both.`,
        compare(
          'Image=A finished disk. Thousands of machines can start from it.',
          'Start script=A list of commands for the first minute.',
          stack('Your program|Language|Updates|Operating system'),
          code('update-system\ninstall python\nget-program shop\nstart shop'),
        ),
      ),
      page(
        'The same clothes, put on earlier',
        `The work is the same. It’s only done once for the image, and no longer by every single machine. Compare how long people wait in both cases.`,
        flip(
          'All at the start=Five minutes for each new machine, and each of them can fail in its own way.',
          'Most of it in the image=The machine starts, gets its settings, and is there.',
          columns('Start:25|Updates:80|Tools:140|Program:20|Cache:30', ' s', 'together: 295 seconds'),
          columns('Start:25|Settings:2|Cache:30', ' s', 'together: 57 seconds'),
        ),
      ),
    ],
    [
      page(
        'A photograph gets old',
        `An image is like a photograph. It shows the system on the day it was taken. If somebody finds a hole in the operating system in March, a machine that starts in May from a picture taken in February still has it.

So images need a routine. A program builds a new one every week, tests it, and new machines start from that one. Nobody repairs an old image. You take a new picture.`,
        story(
          'February 1=The image is built. Everything is up to date.|March 8=A hole is found and closed.|May 2=A new machine starts from the old image, and the hole is back.',
          (i) => strip(['image 1', 'image 1|update', 'image 1|new machine'][i], [[], [1], [0]][i]),
        ),
      ),
      page(
        'In the suitcase or on the spot?',
        `For each piece, ask two questions: how long does it take, and how often does it change? What’s slow and steady goes into the suitcase.`,
        parts(
          'grid',
          'Language and libraries=Takes minutes and changes rarely. Into the image.|Your program=Takes seconds and changes daily. Both ways work. Many teams build an image for each version.|Which shop am I?=Test or real? That differs from machine to machine. So it comes at the start.|Passwords=Never into the image. It gets copied, shared and forgotten. The machine asks for them when it starts.',
        ),
      ),
    ],
    [
      page(
        'Why the seconds matter',
        `A machine that needs five minutes helps you with tomorrow’s crowd, not with this one. With one minute, you can wait and see. That’s why getting ready quickly also saves money: you don’t have to keep spare machines around just in case.`,
        cheat(
          'Ready to serve',
          'Image: Everything that’s slow and rarely changes|Start script: Name, address, settings, passwords. Keep it short|Every week: Build a new image, automatically|Never: Repair a running machine by hand and forget the image|Measure: The time from “create” to the first visitor',
        ),
      ),
    ],
  ),
  1562: lesson(
    [
      page(
        'Three buttons that sound alike',
        `Restart, stop, delete. For the laptop on your desk, the first two are nearly the same. For a rented machine, they aren’t.

With a restart, it stays where it is and starts over. With a stop, you give back your place in the host, and somebody else may move in. The next morning, you get a new place, often in another host. With delete, it’s over: the machine leaves, and usually its main disk goes along.`,
        table(
          'After …, Same host?, Disk inside, Disk on the network/Restart, yes, still there, still there/Stop, probably not, gone, still there/Delete, no, gone, depends',
        ),
      ),
      page(
        'One night, from both sides',
        `Ida stops the test machine every evening, because a stopped machine doesn’t cost anything for its cores. What happens in the meantime?`,
        walk(
          '8:00 pm=Ida presses Stop. The machine shuts down, like a laptop.|8:01 pm=Its place in host 12 is free. The disk inside is wiped for the next guest.|3:00 am=A bakery’s machine moves in.|8:00 am=Ida presses Start. There’s room in host 40. The disk on the network is plugged in there.|8:01 am=Everything looks the same. Only the disk inside is empty, and the address may be a new one.',
          (i) =>
            runs(
              [
                'Host 12:Ida -|Host 40:- -',
                'Host 12:free -|Host 40:- -',
                'Host 12:bakery -|Host 40:- -',
                'Host 12:bakery -|Host 40:Ida disk',
                'Host 12:bakery -|Host 40:Ida disk',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'A disk on a long cable',
        `How can a disk survive when the machine it’s in is wiped? It isn’t in the machine. What looks like a disk to your program is a service in the same building, reached through the network. It keeps several copies of each block, on different devices.

The price is a detour of about a millisecond. The disk inside is ten times as fast, and it’s a guest room: nice to use, and nobody keeps your things there. It’s called an [[ephemeral disk]].`,
        wire(
          'Your machine:0:0|Disk inside:0:1|Network disk:1:0|Copy:2:0|Copy:2:1',
          '0<>1 very fast, and gone tomorrow|0<>2 about a millisecond|2>3 at once|2>4 at once',
          [2],
        ),
      ),
      page(
        'What goes where?',
        `Not everything has to survive. That’s the good news, because the unsafe place is the fastest, and it’s free. So sort your things into three piles.`,
        choose(
          'previews|orders|photos',
          [
            'The {} can be made again at any time. They may go on the disk inside.',
            'The {} are in a database, and it writes in the middle of its file all day. It needs a disk on the network.',
            'The {} never change once they’re there. They go into file storage. That’s the cheapest, and no machine is needed to read it.',
          ],
          (i) => code(['/tmp/preview-81.jpg', '/data/orders.db', 'owlbook-photos/81/cat.jpg'][i]),
        ),
      ),
    ],
    [
      page(
        'Treat it like a guest',
        `Hardware dies, and now and then a provider asks you to restart because a host has to be repaired. If a machine holds nothing that isn’t also somewhere else, you don’t mind. You start another one. For everything else, there’s the [[snapshot]], a copy of the disk as it is right now. Try it once, on purpose, with a machine you like.`,
        cheat(
          'Before you press Delete',
          'Which disks go along?: There’s a switch for each of them|A picture of the disk: A snapshot costs little and has saved many a weekend|The address: It may belong to somebody else tomorrow|What still costs money: Disks and fixed addresses without a machine|The test: Delete a copy first, and look for what’s missing',
        ),
      ),
    ],
  ),
  1563: lesson(
    [
      page(
        'The roof is theirs, the door is yours',
        `You rent an apartment. If the roof leaks, you call the landlord. If you leave the door open and the television disappears, that call won’t help.

In the cloud, it’s just like that, and it’s in the contract. The provider takes care of the building, the power and the machines. You take care of what you do with them. That line is called [[shared responsibility]], and its place depends on what you rent.`,
        balance('Theirs: house and power', 'Yours: keys and data', 0),
      ),
      page(
        'The more you rent, the less you do',
        `The line moves with what you rent. The four steps have clumsy names, and they turn up in nearly every job interview.`,
        choose(
          'a machine|a platform|functions|an app',
          [
            'If you rent {}, it’s called [[infrastructure as a service]]. The operating system and all its updates are yours.',
            'If you rent {}, it’s called [[platform as a service]]. You bring the program. The system below it is theirs.',
            'If you rent {}, you only bring single pieces of a program. There’s no server you’d have to look after.',
            'If you rent {}, it’s called [[software as a service]]. Mail in the browser is one. You bring your data, and people who may see it.',
          ],
          (i) =>
            stack(
              'Data and access: you|Your program|Language|Operating system|Hardware: them',
              [3, 1, 1, 0][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Everybody did their job',
        `A list of 4,000 customers stands open on the internet. Ida calls the provider. The person on the phone looks and says: everything’s working. The storage is up, the disks are healthy, and the setting says “everybody may read”. That’s what was ordered.

Nearly all the trouble you read about looks like that. The landlord’s part held. Somewhere in the tenant’s part, a switch was in the wrong place.`,
        lanes(
          'Ida|Provider',
          '0>1 Our data is open!|1 Disks fine, network fine|1>0 You’ve set it to public|0 Oh.',
        ),
      ),
      page(
        'What no landlord can know',
        `Some questions stay with you, even with the most expensive offer. The provider couldn’t answer them if they wanted to.`,
        parts(
          'grid',
          'Who still works here?=If somebody has left, only you know that their access has to go.|Is this public?=A photo for the front page, or somebody’s passport? For the storage, both are files.|Is that normal?=9,000 downloads in one night. A sale, or a thief?|How long do we keep it?=Laws differ, and so do your promises to customers.',
        ),
      ),
    ],
    [
      page(
        'Ask before you sign',
        `With every new service, draw the line once, on a real piece of paper. It takes ten minutes. The dangerous duties are the ones that each side believes the other one has.`,
        cheat(
          'Who does the dishes?',
          'Updates: Who installs them, and when?|Backups: Are there any? Has somebody tried to restore one?|Access: Yours. Always|Data: Yours. Always|Your program: Yours, with all the libraries in it|If it’s down: Who calls whom, and what do they owe you?',
        ),
      ),
    ],
  ),
  1564: lesson(
    [
      page(
        'Between coats and a vacuum cleaner',
        `Owlbook’s shop runs on a computer in the closet of the office. It has worked for six years. It’s warm in there, the cleaning crew has unplugged it twice, and on it are 48,000 orders and the only copy of the price list.

Today it moves. You know what you need from this unit: a machine of the right size, an image, and a disk that stays. What’s left is the hard part: people order while you carry the furniture.`,
        labels(
          'grid',
          'The machine=4 cores, 3 of them bored|The disk=120 GB, one copy|The address=remembered for an hour|The door=two new orders a minute',
        ),
      ),
      page(
        'The plan on the whiteboard',
        `Everything that can be done before the move is done before the move. The shop only closes for the last step.`,
        walk(
          'Days before=Build the new machine, from an image and a script. Test it with a copy of the data.|One day before=Shorten the time for which the address is remembered.|That evening=Copy everything while the shop is open. Then copy what’s new.|Five minutes=Close the shop, copy the rest, and point the address to the new house.|A week later=Switch off the closet. Not earlier.',
          (i) =>
            wire(
              `Visitors:0:0|Closet:1:0|Cloud:1:1`,
              i < 3 ? '0>1 order|1>2 copies' : '0>1x closed|0>2 order',
              [i < 3 ? 1 : 2],
            ),
        ),
      ),
    ],
    [
      page(
        'The first copy takes eight hours',
        `The big copy runs during the day while people keep ordering. When it’s done, 960 orders are missing. The second copy takes ten minutes for those, and then it’s 20. The third takes 12 seconds.

So you don’t need a shop that’s closed for eight hours. You need one that’s closed for the last tiny copy.`,
        lengths(
          'First copy:480|Second copy:9.6|Third copy:0.2',
          'min',
          'Each one only takes what came in since the one before.',
        ),
      ),
      page(
        'The sign that some people remember',
        `The address of a shop stands in the [[DNS]], and everybody who looks it up may keep the answer for a while. If you change it, some people go to the old house until their memory runs out.`,
        flip(
          'Remembered for an hour=You turn the sign at 9 pm. Until 10 pm, orders still arrive in the closet.',
          'Remembered for a minute=You turn the sign at 9 pm. At 9:01, everybody goes to the new house.',
          columns('at once:100|20 min:67|40 min:33|60 min:0', '%', 'who still goes to the closet'),
          columns('at once:100|1 min:0|2 min:0', '%', 'who still goes to the closet'),
        ),
      ),
    ],
    [
      page(
        'Don’t throw anything away',
        `The new shop has been open for an hour, and everything’s fine. The closet is still running, with its data untouched. If something goes wrong tonight, you turn the sign back. A week later, nobody misses it, and the vacuum cleaner moves back in.`,
        cheat(
          'Moving without losing anything',
          'Practice: Do the whole move once with a copy|Copy early: The first copy takes long, the last one hardly any time|Only one house takes orders: Never both at the same time|Shorten the memory of the address: A day before|Keep the old house: Until you’ve seen a whole week go by|Know the way back: Before you start, not when you need it',
        ),
      ),
    ],
  ),
}
