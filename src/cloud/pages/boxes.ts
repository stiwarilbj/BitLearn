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
  runs,
  wire,
  table,
  race,
  lines,
  tiles,
  story,
  code,
  note,
  letter,
  stack,
  loop,
  nest,
  term,
} from '../../read/model.ts'

export default {
  1581: lesson(
    [
      page(
        '“But it works on my computer”',
        `Noor has built a small program that turns photos into book covers. On Noor’s laptop, it runs. On the server, it doesn’t: another version of Python, a missing font, a library that nobody mentioned.

So don’t send the program alone. Send everything it needs along with it, in one box: the language, the libraries, the font. That’s a [[container image]]. Start one, and you have a [[container]]. It runs the same on the laptop, on the server and in ten years.`,
        nest(
          'Image:everything in one box|Your program:covers.py|Libraries:exactly these versions|Language:Python and the font',
          0,
        ),
      ),
      page(
        'A recipe with a few lines',
        `The box isn’t packed by hand. There’s a text file with a recipe, and a builder follows it line by line. Each line puts a layer on top of the last one.`,
        walk(
          'FROM python=Begin with a finished image that somebody else has packed.|COPY list=Put the list of your libraries in.|RUN install=Install what’s on the list. This is the slow one.|COPY everything=Now your own code. It’s tiny.|CMD start=Remember what should run when somebody opens the box.',
          (i) =>
            stack(
              [
                'Python',
                'Python|List',
                'Python|List|Libraries',
                'Python|List|Libraries|Code',
                'Python|List|Libraries|Code|Start',
              ][i],
              Math.min(i, 4),
            ),
        ),
      ),
    ],
    [
      page(
        'The builder remembers',
        `Building takes minutes the first time. After that, the builder looks at each line and asks: has anything changed here since last time? If not, it takes the finished layer from the shelf.

But a layer lies on top of the others. If one below has changed, those above it no longer fit and are made again. That’s why the order matters so much. What rarely changes belongs at the bottom, and what changes every hour belongs at the top.`,
        compare(
          'Code first=After each change, the libraries are installed again.',
          'Libraries first=After each change, only the last layer is new.',
          strip('Python|Code|Libraries', [1, 2]),
          strip('Python|Libraries|Code', [2]),
        ),
      ),
      page(
        'What’s in there that nobody needs?',
        `An image often weighs more than a gigabyte, for a program with 40 lines. Every new machine has to download that before it can start.`,
        parts(
          'stack',
          'A whole operating system=The standard version of an image brings editors, manuals and tools. The slim one leaves them out.|The compiler=Needed for building, never for running. Build in one box, and copy only the result into a second one.|The history=A file that you delete in a later line still lies in the layer below. It’s only covered.|Secrets=The same goes for passwords. Whoever has the image can dig them out.',
        ),
      ),
    ],
    [
      page(
        'Give it a name you can trust',
        `An image gets a name and a tag, such as \`owlbook/shop:41\`. Many people use the tag “latest”, and it sounds practical. But “latest” is a different image every week, and on Friday night nobody knows which one is running. Number your images, and never use a number twice.`,
        cheat(
          'A good image',
          'Order: What rarely changes goes to the bottom|Slim: Begin with the small version|Two steps: Build in one box, run in another|Ignore: Keep .git, test photos and passwords out|Name: A number for each build, never only “latest”|User: Don’t run as root inside the box|Fresh: Build again every week, because of the updates below',
        ),
      ),
    ],
  ),
  1582: lesson(
    [
      page(
        'An apartment or a room in a shared one',
        `A virtual machine is an apartment of its own. It has its own front door, its own kitchen and its own electricity meter. It has a whole operating system, although only one small program lives there.

A container is a room in a shared apartment. Everybody uses the same kitchen: the [[kernel]] of the host, the innermost part of the operating system. From your room, you can’t see the others. The walls, however, are more like curtains. They’re a trick of the kernel that hides the neighbors from you.`,
        compare(
          'Virtual machine=Each has a system of its own.',
          'Container=They all share the kernel.',
          stack('Program|System|Wall|Host', 1),
          stack('Program|Curtain|Kernel for all', 2),
        ),
      ),
      page(
        'Who’s up first?',
        `A room is ready as soon as you’ve carried your suitcase in. An apartment takes longer, because a whole system has to wake up first.`,
        race(
          'Container:0.3|Micro-VM:0.6|Virtual machine:40',
          's',
          'Round numbers. A micro-VM is a virtual machine in which everything unnecessary has been left out.',
        ),
      ),
    ],
    [
      page(
        'If the curtain tears',
        `Every now and then, somebody finds a hole in the kernel. Then a program can climb out of its container and look into the other rooms. If all of them are yours, that’s unpleasant. If they belong to 80 different companies, it’s a catastrophe.

That’s why cloud providers don’t put containers of different customers next to each other just like that. Around each customer, they build a real wall, usually a very thin one: a [[micro-VM]] with a tiny kernel. It starts nearly as fast as a container, and it holds like an apartment wall.`,
        wire('Stranger:0:0|Kernel:1:0|Your shop:2:0|Bank:2:1', '0>1 a hole|1>2 in|1>3 in', [1]),
      ),
      page(
        'Which one, then?',
        `The question is less technical than it seems. It’s about whom you trust, and what the program needs from the machine.`,
        choose(
          'container|virtual machine|micro-VM',
          [
            'Take a {} for your own programs. They trust each other, start quickly and hardly need any extra memory.',
            'Take a {} if you need another operating system, special drivers or one large program with a machine to itself.',
            'You’ll seldom order a {} yourself. It’s working behind the scenes when you rent functions or containers without a machine.',
          ],
          (i) =>
            columns(
              `Memory for the wall:${[20, 1000, 30][i]}`,
              ' MB',
              ['a curtain', 'an apartment wall', 'a thin wall'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Fewer things in the pockets',
        `A thief who gets in can only use what’s lying around. So take away what the program doesn’t need. If it only reads photos, it needs neither root nor the right to write to its own disk, nor a shell. Most holes can’t be used then, even if they’re there.`,
        cheat(
          'Walls and curtains',
          'Container: Fast and light, shares the kernel|Virtual machine: Its own system, strong wall|Micro-VM: A strong wall, and almost as light|Strangers: Never only behind a curtain|Inside the box: No root, no writing, no extra rights|Host: Install updates. All curtains hang on its kernel',
        ),
      ),
    ],
  ),
  1583: lesson(
    [
      page(
        'Like the thermostat on the wall',
        `You don’t tell a heater “burn for eleven minutes”. You set it to 70 degrees. A small device compares: 66 are there, 70 are wanted, so heat. Somebody opens a window, and it compares again.

A program that looks after containers works just like that, and the best-known one is [[Kubernetes]]. You don’t say “start two more”. You write down “I want five”. From then on, it compares, day and night. That’s called the [[desired state]].`,
        loop('Look: 3 are there|Compare: 5 are wanted|Repair: start 2'),
      ),
      page(
        'Command or wish?',
        `The difference sounds like splitting hairs, until something breaks at night. Then only one of the two still knows what you wanted.`,
        flip(
          'Command=“Start two boxes.” It’s carried out once. If one dies an hour later, nobody remembers that there should be two.',
          'Wish=“There should always be two.” If one dies, there’s a gap between wish and reality, and the gap gets closed.',
          code('start shop\nstart shop'),
          code('name: shop\ncopies: 2', [1]),
        ),
      ),
    ],
    [
      page(
        'Everybody only does one small thing',
        `Behind this, there isn’t one clever program. There are several simple ones, and each of them watches only one gap.

The first sees “five wanted, three there” and writes two new boxes on a list, without a place. The second looks for boxes without a place and finds a machine for each. On every machine, there’s a third one. It looks for boxes that belong to its machine, and starts them. None of them has to know the others. If one of them crashes, it starts again, looks at the list and continues.`,
        wire(
          'You:0:0|List of wishes:1:0|Counter:0:1|Placer:1:1|Machine:2:0',
          '0>1 five!|2>1 two are missing|3>1 this one there|4>1 what’s mine?',
          [1],
        ),
      ),
      page(
        'A pod, a node, a cluster',
        `You can’t get around a few words. These are the ones you’ll hear every day once a team uses Kubernetes.`,
        parts(
          'grid',
          'Pod=One box, sometimes with a small helper in it. It’s born, it dies, and it’s never repaired. In these lessons, it’s simply a “box”.|Node=One machine that boxes are placed on.|Cluster=All the machines together, plus the programs that compare.|Deployment=A wish: this image, this many copies, and how to replace them.|Service=A door with a fixed name in front of boxes that come and go.',
        ),
      ),
    ],
    [
      page(
        'Don’t work against it',
        `Somebody once tried to stop a container by hand, five times, and got more and more annoyed because it kept coming back. Of course it did. The wish still said one. So change the wish and not the reality. And keep the wish in a file, so that everybody can see what’s supposed to be.`,
        cheat(
          'Say what you want',
          'Wish: Write the number you want, not the step|Loop: Look, compare, repair, forever|After a crash: It starts again and looks. It doesn’t need a memory|Never by hand: Change the wish, or it’ll be changed back|In a file: So that you can read, compare and undo it|Also with: Machines, disks, certificates, whole clouds',
        ),
      ),
    ],
  ),
  1584: lesson(
    [
      page(
        'A table for four',
        `You call a restaurant and book a table for four. In the evening, only two of you turn up. The other two seats stay empty, and guests get turned away at the door. They were reserved.

Every box may reserve memory and cores. That’s its [[resource request]]. A machine takes boxes until everything’s booked, no matter how much is really used. If you reserve too much, you pay for empty chairs. And if you reserve nothing at all, you’re the first to be thrown out when it gets crowded.`,
        runs('Booked:A A B B C C|Used:A - B - C -', [], true),
      ),
      page(
        'Two numbers, not one',
        `Besides the reservation, there’s an upper limit. What happens when a box reaches it depends on what it’s running out of.`,
        choose(
          'memory|cores',
          [
            'If a box takes more {} than its limit, it’s killed, in the middle of a sentence. Memory can’t be shared by taking turns. In the list, it then says OOMKilled: out of memory.',
            'If a box wants more {} than its limit, it has to wait. It’s slowed down, but it lives. You notice it because everything takes twice as long, although the machine is half empty.',
          ],
          (i) => (i ? strip('work|wait|work|wait|work', [1, 3]) : strip('work|work|work|killed', [3])),
        ),
      ),
    ],
    [
      page(
        'The slow cover machine',
        `The covers took eight seconds instead of two, but only sometimes. The machine was bored, the program hadn’t changed. After two days, somebody looked at the limits: half a core per box.

The program uses four threads. Each of them works for a moment, and together they’ve used up their share within an eighth of the time. For the rest, all four stand still, a few times a second. The average looks harmless, 50%. That’s why many teams limit memory strictly and leave the cores open, as long as the reservation is right.`,
        runs(
          'Thread 1:go - - - - - - -|Thread 2:go - - - - - - -|Thread 3:go - - - - - - -|Thread 4:go - - - - - - -',
          [0],
          true,
        ),
      ),
      page(
        'How much is wasted?',
        `Twelve boxes that really use 600 megabytes on average. How many machines with 8 gigabytes do they occupy, depending on the reservation?`,
        dial(
          'Reserved',
          '600|1000|*1500|2000|4000',
          (n) => {
            const per = Math.floor(8000 / n)
            return `With {} MB reserved, ${per} boxes fit on a machine. You need ${Math.ceil(12 / per)} of them, and ${Math.round(100 - (100 * 12 * 600) / (Math.ceil(12 / per) * 8000))}% of the memory lies idle.`
          },
          (n) =>
            strip(
              Array.from(
                { length: Math.ceil(12 / Math.floor(8000 / n)) },
                (_, i) => 'machine ' + (i + 1),
              ).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Measure for a week, then decide',
        `Nobody can guess these numbers. Start generously, look for a week, including Monday morning and the end of the month, and then adjust. After every bigger change of the program, look again. In many clusters, half of what’s booked is never used.`,
        cheat(
          'Room for a box',
          'Request: What it normally needs. It decides where there’s room|Limit for memory: A little above the highest value seen|Limit for cores: Often better left open|OOMKilled: The limit is too low, or the program has a leak|Pending: Too much reserved, or too few machines|Slow with free cores: Look for throttling|Again: After each bigger change',
        ),
      ),
    ],
  ),
  1585: lesson(
    [
      page(
        'Up, but not dressed yet',
        `At 7 in the morning, somebody rings at the door. You’re awake. You’re alive, no question. But are you ready for visitors? Not for another ten minutes.

It’s the same with programs. The process is running, but it’s still loading prices and connecting to the database. If visitors are sent in now, they see an error. So somebody should ask two different questions: are you alive, and are you ready?`,
        tiles(
          'Alive?=If the answer is no, start over. Waiting won’t help.|Ready?=If the answer is no, send nobody for now. It’ll pass.',
        ),
      ),
      page(
        'What the answers lead to',
        `The two questions are called [[liveness probe]] and [[readiness probe]]. They look the same in the settings. What happens after a “no” couldn’t be more different.`,
        flip(
          'Ready? No=The door leads visitors to the other boxes. This one can finish what it’s doing, in peace. When it says yes again, they come back.',
          'Alive? No=After a few times, the box is killed and started anew. Everything it was working on is gone.',
          wire('Door:0:0|Box 1:1:0|Box 2:1:1', '0>1x not now|0>2 this way', [2]),
          wire('Watcher:0:0|Box 1:1:0', '0>1 kill and restart', [1]),
        ),
      ),
    ],
    [
      page(
        'The restart that brought everything down',
        `Owlbook’s boxes asked their database as part of “are you alive?”. That seemed thorough. One evening, the database was slow for 20 seconds, because of a big report.

All twelve boxes said “not alive”. All twelve were restarted. And all twelve then opened new connections at the same moment, to a database that was already struggling. It took 40 minutes until everything was quiet. The report had long been finished. If something is broken that a restart can’t repair, don’t answer with a restart.`,
        story(
          '20:00=A report slows down the database.|20:01=Twelve boxes say “not alive”.|20:02=Twelve boxes start and connect.|20:03=The database is slower than before.',
          (i) => strip(['db slow', '12 × no', '12 × start', 'db down'][i], i === 3 ? [0] : []),
        ),
      ),
      page(
        'Leaving is part of it',
        `When a box has to go, it’s asked politely first. What it does with the last few seconds is up to you.`,
        walk(
          'The signal=“Please finish.” The program gets a signal and usually has 30 seconds.|No new ones=It says “not ready” from now on. The door needs a few seconds to notice.|Finish=Requests that have begun are answered to the end.|Tidy up=Close connections, put half-done work back into the queue.|Go=The program ends by itself. If not, it’s killed after 30 seconds.',
          (i) => strip('signal|no new ones|finish|tidy up|go', [i]),
        ),
      ),
    ],
    [
      page(
        'Ask small questions',
        `“Alive?” should be the simplest question in the world: is the program answering at all? “Ready?” may ask for a little more, such as whether the prices are loaded. And give slow starters time before the first question, or they’ll never finish getting dressed.`,
        cheat(
          'Alive and ready',
          'Alive: Only the program itself, never the database|Ready: Everything it needs to answer visitors|First question: Later than the slowest start|How often: Every 5 to 10 seconds, three times no|At the end: Say “not ready”, finish, then go|Not sure? Begin with only “ready”',
        ),
      ),
    ],
  ),
  1586: lesson(
    [
      page(
        'Changing the crew during the show',
        `Eight boxes run version 1. Now version 2 should come, and nobody outside may notice. If you stop all eight and start eight new ones, the shop is closed for a minute.

So it’s done one by one, like changing the crew on a night train: one new person comes in, says “ready”, and only then may one of the old ones go home. That’s a [[rolling update]]. For some minutes, both versions are at work at the same time. Your program and your database have to be able to stand that.`,
        runs(
          'Step 1:v1 v1 v1 v1 v2|Step 2:v1 v1 v1 v2 v2|Step 3:v1 v1 v2 v2 v2|Step 4:v2 v2 v2 v2',
          [],
          true,
        ),
      ),
      page(
        'Two numbers set the pace',
        `How many boxes may there be in addition, and how many may be missing? With both, you decide between quick, cheap and careful.`,
        choose(
          'one extra|two missing|double',
          [
            'With {}, a new one always comes first. Slow and safe, and it needs a bit of room.',
            'With {}, two old ones leave before new ones come. No extra room needed, but only six of eight are working.',
            'With {}, eight new ones start next to the eight old ones. Then everybody moves over at once. Quick, and expensive for ten minutes.',
          ],
          (i) =>
            strip(
              ['v1|v1|v1|v1|v1|v1|v1|v1|v2', 'v1|v1|v1|v1|v1|v1|–|–', '8 × v1|8 × v2'][i],
              [[8], [6, 7], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The new one never says “ready”',
        `Version 42 had a typo in a setting. The first new box started, crashed, started, crashed. And then something beautiful happened: nothing. Because it never got ready, no old box was sent home. The shop kept running with version 41, and on Monday there was only a yellow line in the overview.

That only works if you’ve set two things. There must be a real “ready” question, or else a broken box counts as finished. And no box may be missing during the change, or else you’re stuck with fewer than before.`,
        runs('Old:8 8 8 8|New:start crash start crash', [], true),
      ),
      page(
        'Forward, back, stop',
        `A bad version can also say “ready” and do nonsense afterward. Then what counts is how fast you can get back.`,
        walk(
          'Notice=The errors rise from 0.1% to 4% within a minute. Is somebody looking, or something?|Stop=Pause the update. Three of eight are new, and it stays at three.|Back=The old version is still known. “Undo” is the same change in the other direction.|Look=Now you have time. The logs of the new boxes are still there.|Again=Version 43 comes a day later, first with one box.',
          (i) => columns(`Errors:${[4, 4, 0.5, 0.1, 0.1][i]}`, '%'),
        ),
      ),
    ],
    [
      page(
        'The database can’t roll along',
        `Boxes are easily replaced. A renamed column in the database isn’t, because the old boxes still look for it. So change it in small steps: first add the new column, then teach the programs to use it, and only take the old one away when nobody asks for it anymore.`,
        cheat(
          'One in, one out',
          'Missing: 0, if there’s room for extra ones|Extra: One, or a quarter|Ready: Without a real question, the brake doesn’t work|Two versions: Run side by side for minutes. Plan for it|Undo: Practice it, and know how long it takes|Database: Add first, take away later|Friday: Is it really urgent?',
        ),
      ),
    ],
  ),
  1587: lesson(
    [
      page(
        'Nobody knows box 7 by name',
        `Boxes come and go, get new addresses and strange names like \`shop-7c9d-x2k\`. If the door kept a list of names, it’d be wrong within the hour.

So each box wears a label, like suitcases at the airport: \`app=shop\`, \`version=2\`. The door says “everybody with app=shop, please”. Whoever carries the label belongs to it, from the first second. Whoever loses it is out. That’s called a [[selector]], and nearly everything in a cluster is connected this way.`,
        tiles(
          'app: shop=Which program is it?|version: 2=Which build?|team: covers=Who gets called at night?',
        ),
      ),
      page(
        'Who’s asking for labels?',
        `It isn’t only the door. The same small labels are read by several programs, and each does something else with them.`,
        parts(
          'grid',
          'The door=Sends visitors to all boxes that match.|The counter=“Five with this label” is wanted. If there are four, it makes one.|The firewall=Only boxes with app=shop may talk to the database.|The bill=Adds up the cost by team.',
        ),
      ),
    ],
    [
      page(
        'One in ten gets the new one',
        `The door looks for \`app=shop\` and doesn’t care about versions. So let nine boxes of version 1 and a single one of version 2 stand behind it. About every tenth visitor ends up with the new one.

If it goes wrong, one in ten has seen an error, and not everybody. If it goes well, you add more. It’s called a [[canary release]], and with labels, you don’t need anything for it except one more box.`,
        strip('v1|v1|v1|v1|v1|v1|v1|v1|v1|v2', [9]),
      ),
      page(
        'What share do they get?',
        `The door gives every box the same number of visitors. So you set the share by the number of boxes, and nothing else.`,
        dial(
          'New boxes next to nine old ones',
          '0|*1|3|9',
          (n) =>
            `With {} new ones next to nine old ones, the new version gets ${Math.round((100 * n) / (9 + n))}% of the visitors. ${n === 1 ? 'For one percent, you’d already need 99 old ones. For that, there are doors that can count.' : ''}`,
          (n) => columns(`Old:${Math.round(900 / (9 + n))}|New:${Math.round((100 * n) / (9 + n))}`, '%'),
        ),
      ),
    ],
    [
      page(
        'To the side, not away',
        `A box behaves strangely, and you’d like to know why. If you kill it, the evidence is gone. So peel off its label. The door sends nobody there anymore, and the counter makes a replacement. The patient keeps running, and you can take all the time you need to examine it.`,
        cheat(
          'Labels',
          'Label: A small pair of words on everything|Selector: “All with these labels”|No match: No error, only silence. Check the spelling|Test version: Same app label, a different version|Take aside: Change the label and leave it running|Agree early: app, version, team and environment, spelled the same everywhere',
        ),
      ),
    ],
  ),
  1588: lesson(
    [
      page(
        'The overview is red',
        `It’s Friday, 4 pm. A new cluster, five programs, and not one of them runs. The overview shows five words that sound like a car manual.

Don’t be scared of them. Each stands for one stage on the way from wish to running box, and it tells you how far the box has come. First it needs a place, then an image, then it has to start, stay alive and say “ready”.`,
        term(
          'ida@owlbook',
          '$ boxes\nshop     ImagePullBackOff\nmail     CrashLoopBackOff\nprints   OOMKilled\nreport   Pending\ncart     Running, 0 of 1 ready',
        ),
      ),
      page(
        'How far did it get?',
        `Go along the way with the box. Wherever it stops, that’s where the mistake is, and you can leave out everything after it.`,
        walk(
          'Place=“Pending”: no machine has enough room, or none is allowed.|Image=“ImagePull…”: the name is wrong, or the shelf is locked.|Start=“CrashLoop…”: it starts and ends again right away. Read its log.|Stay=“OOMKilled”: it ran, and then it wanted too much memory.|Ready=“0 of 1 ready”: it’s running, but the question goes to the wrong address.',
          (i) => strip('place|image|start|stay|ready', [i]),
        ),
      ),
    ],
    [
      page(
        'Two places to read',
        `There are two diaries, and people often look into the wrong one. The first belongs to the cluster: what did it do with the box? “Couldn’t find the image.” “Killed.” That’s the events.

The second belongs to the program: what did it say itself? “DATABASE is empty.” That’s the log. If the box never started, its log is empty, and only the events help. If it starts and crashes, it’s the other way around. After a crash, ask for the log of the previous run, because the new one has hardly said anything yet.`,
        compare(
          'Events=What the cluster did with it. For Pending, images and kills.',
          'Log=What the program said. For crashes and wrong answers.',
          note('events', 'found a machine: 4:01|got the image: 4:01|killed: 4:03'),
          note('log', 'reading settings: ok|connecting: ok|DATABASE: empty!'),
        ),
      ),
      page(
        'Why does it wait longer each time?',
        `A box that keeps crashing isn’t restarted right away every time. The pause doubles: 10 seconds, 20, 40, and so on, up to five minutes.`,
        dial(
          'Crash number',
          '1|2|*4|6|10',
          (n) =>
            `After crash number {}, the cluster waits ${Math.min(300, 10 * 2 ** (n - 1))} seconds. ${n > 5 ? 'It doesn’t get longer than five minutes.' : 'That way, it can’t keep a whole machine busy with crashing.'}`,
          (n) => columns(`Pause:${Math.min(300, 10 * 2 ** (n - 1))}`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Change one thing, then look',
        `It’s tempting to change the image, the memory and three settings at the same time. Then it runs, and nobody knows why. One change, one look. At the end, write the word and the solution on the team’s page. It’ll be back in three months.`,
        cheat(
          'A box doesn’t run',
          'Pending: Too much reserved, or no matching machine|ImagePull…: Name, number or access to the image|CrashLoop…: Read the log of the previous run|OOMKilled: Raise the limit, or find the leak|Not ready: Wrong port, wrong address, or still starting|Everything green, no visitors: Check the labels|Every time: First the events, then the log',
        ),
      ),
    ],
  ),
}
