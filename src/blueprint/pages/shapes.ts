import {
  atlas,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lanes,
  lengths,
  lesson,
  lines,
  page,
  parts,
  racks,
  shifts,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

export default {
  2022: lesson(
    [
      page(
        'Two kinds of programs',
        `Some programs forget you as soon as you’ve got your answer. Give one of them a picture, and it gives you a smaller one. Ask again tomorrow, and it does the same work without having any idea who you are. Such a program is [[stateless]].

Others remember. A catalog that forgets its stars isn’t a catalog. These are [[stateful]], and they’re where most of the trouble in this course comes from.`,
        compare(
          ':scissors: Forgets=Makes small pictures, checks a password, draws a map. Any copy of it will do.',
          ':database: Remembers=The catalog, the archive, who’s steering. If it’s gone, something’s missing.',
        ),
      ),
      page(
        'Why forgetting is so practical',
        `Suppose one of ten servers dies. If it was one that forgets, you start another one somewhere else and you’re done. Nobody has to be asked, and nothing has to be copied. You can even switch servers off on purpose when it’s quiet.

With a server that remembers, there are questions. What was on it? Is there a copy, and how old is it? Who’s allowed to continue? A replacement takes hours, and not seconds.`,
        lengths(
          'Forgets, starts new:20|Remembers 1 TB, copies it back:2000|Remembers 20 TB:40000',
          's',
          'Until a dead server has been replaced, at half a gigabyte per second',
        ),
      ),
    ],
    [
      page(
        'Memory that crept in',
        `Nobody plans to put memory into the wrong place. It creeps in. Somebody counts visitors in a variable, because that’s easiest, and it’s right as long as there’s only one server.

Then a second one is added. Run it: both servers count correctly, and still, both numbers are wrong.`,
        cluster(
          `class Website(Node):
    def start(self):
        self.visitors = 0

    def visit(self):
        if shared_store:
            self.send("Store", "one_more")
        else:
            self.visitors += 1       # in my own memory

    def on_one_more(self, sender):
        self.visitors += 1

shared_store = False                 # try True
machines(Website, "Web1 Web2 Store")

for i in range(8):                   # a balancer takes turns
    at(i * 50, pick(["Web1", "Web2"]), "visit")

watch("visitors")
def end():
    return [n.visitors for n in nodes]`,
          'Let both servers count in one shared place. Set `shared_store` to `True`.',
          'shared_store = False  ~> shared_store = True ',
          '[0, 0, 8]',
        ),
      ),
      page(
        'Push the memory outward',
        `That’s why most large systems have the same outline. In front, there are many programs that forget everything. Behind them is a small number of parts that remember, and these get all the care: copies, backups, people who know them well.

You can’t get rid of the memory. You can decide where it is, though, and that there’s as little of it as possible in as few places as possible.`,
        topo(
          'user Visitors:0:1|box Web 1:1:0|box Web 2:1:1|box Web 3:1:2|disk Catalog:2:0.5*|disk Archive:2:1.5*',
          'Visitors-Web 1|Visitors-Web 2|Visitors-Web 3|Web 1-Catalog|Web 2-Catalog|Web 2-Archive|Web 3-Archive|Web 1-Archive~|Web 3-Catalog~',
        ),
      ),
    ],
    [
      page(
        'Which of these may forget?',
        `Go through the parts of Night Watch and ask one question each time: if I switched it off now and started an empty copy next door, would anybody miss something?

Often you can turn a part that remembers into one that forgets. The finder, for example, notes after every picture how far it’s come. If it dies, the next one reads the note and goes on.`,
        parts(
          'grid',
          ':search: Finder=Looks for flashes. **Forgets**, as long as its progress is written down elsewhere.|:globe: Website=Shows pages. **Forgets**, if logins are in a shared store.|:list: Catalog=Knows every star and flash. **Remembers**, and there’s no way around it.|:archive: Archive=All pictures. **Remembers**, and it’s by far the largest.|:telescope: Steering=Who’s moving the mirror right now? **Remembers** very little, but it’s critical.|:ruler: Scaler=Makes small pictures. **Forgets**. If one is missing, it’s made again.',
        ),
      ),
    ],
  ),
  2023: lesson(
    [
      page(
        'Who’s allowed to say yes?',
        `Two astronomers change the same entry in the catalog. One calls it a variable star, the other a supernova. Both are sitting at different sites. Which of the two counts?

It depends on who may accept a change. There are only three answers to that, and you’ll find them in every database, every queue and every file store: one boss, several bosses, or none.`,
        tiles(
          ':crown: One boss=All changes go to one place. It sets the order, and the others copy it. That’s [[single leader]].|:users: Several bosses=Every site accepts changes and tells the others later. Two can clash.|:vote: No boss=A change counts as soon as enough copies have confirmed it, no matter which.',
        ),
      ),
      page(
        'One boss is a very good start',
        `With one boss, there’s one queue. Whoever comes first is first, and the other copies do the same things in the same order. Nothing can clash. That’s simple enough for a tired person at three in the morning, and that’s why most databases work this way.

Two things are bad about it. If you’re far away, every change takes a long trip. And when the boss dies, somebody has to notice, choose a new one, and make sure that the old one doesn’t come back and carry on.`,
        ladder(
          'Alice|Palma (boss)|Hilo (copy)',
          '0>1:0:86:change it|1>2:86:151:do the same|1>0:90:176:done',
          '0:176:176 ms',
        ),
      ),
    ],
    [
      page(
        'Three shapes on a map',
        `Here’s the same change with all three shapes. Look at who has to be asked before somebody hears “done”.

There’s no best one. A phone book for five sites is fine with one boss. A diary that you also write in when you’re offline needs several. And a store that must never stop for a single machine gets by without any.`,
        choose(
          'One boss|Several bosses|No boss',
          [
            '{}: Alice asks Palma, and that takes 172 ms. If Palma is gone, nobody can change anything for a while.',
            '{}: Alice says “done” right away and tells the others later. Quick, and two sites may now disagree.',
            '{}: Alice asks everyone, and the two quickest are enough, because that makes three of five. That takes 106 ms.',
          ],
          (i) =>
            atlas(
              [
                'Alice>Palma:172 ms|Andes|Cape|Hilo',
                'Alice|Palma|Andes|Cape|Hilo',
                'Alice>Hilo:90 ms|Alice>Cape:106 ms|Andes|Palma',
              ][i],
            ),
        ),
      ),
      page(
        'What several bosses have to settle',
        `If two bosses accept a change to the same thing at the same time, both are right, and only one can stay. So you need a rule before it happens. The most common one is also the most dangerous: the later one wins, and the other one disappears without a word.

It’s better to choose data for which there’s nothing to settle. Two lists of flashes can simply be merged. Two different values for one field can’t.`,
        table(
          'What two sites changed|A good rule|What’s lost\nboth added a flash|keep both|nothing\nboth added a tag|keep all tags|nothing\nboth counted visitors|add up per site|nothing\nboth renamed a star|later one wins|one name\nboth booked the telescope|there’s none|a booking',
        ),
      ),
    ],
    [
      page(
        'Mix them, on purpose',
        `A system isn’t one shape. It’s several, next to each other, and each kind of data gets the one it needs. That’s the reason why you wrote down the promises before you drew anything.

For Night Watch, it looks like this. Tap a row to see why.`,
        walk(
          ':telescope: Steering=One boss per telescope. Two would break it, and it’s right there on the mountain anyway.|:list: Catalog=One boss for the whole world, in Palma. Changes are rare, and 172 ms don’t bother anyone.|:bolt: Flashes=Every site is its own boss. Two lists can be merged, and nobody has to wait for a line.|:archive: Archive=No boss. Pictures never change, so any two of three copies will do.',
          (i) =>
            topo(
              [
                'telescope Mirror:0:0|boss Mountain:1:0*',
                'boss Palma:1:0*|dome Andes:0:1|dome Cape:1:1|dome Hilo:2:1',
                'boss Andes:0:0*|boss Cape:1:0*|boss Hilo:2:0*',
                'disk Copy 1:0:0*|disk Copy 2:1:0*|disk Copy 3:2:0',
              ][i],
              [
                'Mountain>Mirror',
                'Andes>Palma|Cape>Palma|Hilo>Palma',
                'Andes-Cape~|Cape-Hilo~',
                'Copy 1-Copy 2|Copy 2-Copy 3~',
              ][i],
            ),
        ),
      ),
    ],
  ),
  2024: lesson(
    [
      page(
        'Where do the files live?',
        `Suppose you have ten servers and 120 TB. In the first design, each server has its own disks with a tenth of the data, and nobody else can get at it. That’s called [[shared nothing]]. In the second one, all the files are in one large storage, and every server can read all of them.

This sounds like a detail for people who buy disks. It isn’t. It decides how quickly you can grow, and what a read costs.`,
        compare(
          ':disk: Own disks=Each server owns a tenth, and answers for it alone.',
          ':cloud: Shared storage=Servers only compute. The files belong to all.',
          racks('Server 1=own:A B|Server 2=own:C D|Server 3=own:E F'),
          racks('Servers=1:-,2:-,3:-|Storage=all:A B C D E F'),
        ),
      ),
      page(
        'What’s near is quick',
        `With its own disks, a server finds a file in a tenth of a millisecond, and nobody else is using that disk. With shared storage, every read goes over the network and stands in line with everybody else’s.

So shared storage always comes with a cache: each server keeps what it has just used. If nine of ten reads are found there, you hardly notice the difference. If it’s only one of ten, you notice nothing else.`,
        dial(
          'Reads found in the cache',
          '0|50|*80|90|99',
          (n) =>
            `With {} percent found nearby, an average read takes **${(0.1 * (n / 100) + 20 * (1 - n / 100)).toFixed(1)} ms**. On an own disk, it’s 0.1 ms.`,
          (n) =>
            columns(
              `Shared storage:${(0.1 * (n / 100) + 20 * (1 - n / 100)).toFixed(1)}|Own disk:0.1`,
              ' ms',
              'One read',
            ),
        ),
      ),
    ],
    [
      page(
        'What it costs to grow',
        `At night, Night Watch needs 24 servers, and by day only 4. With shared storage, you switch 20 of them off in the morning. In the evening you start 20 new ones, and a minute later they’re working.

With own disks, that isn’t possible. The new ones are empty. Before they can help, five sixths of all files have to move to them, and in the morning all the way back. That’s why such systems grow rarely and hardly ever shrink.`,
        lines(
          'Own disks:24 24 24 24 24 24 24|Shared storage:4 4 4 4 24 24 24',
          'from 6 in the morning until midnight',
          'servers',
        ),
      ),
      page(
        'When everyone has a piece',
        `Own disks have a second price. A question about one star goes to one server. A question about *all* stars goes to every server, and somebody has to put the answers together. And the answer is only as quick as the slowest of them.

Run it. The first number is what a single server needs. Then look at what happens with a hundred.`,
        python(
          `import random
random.seed(7)

def one_answer():                  # 1 in 100 is slow
    return 200 if random.random() < 0.01 else 10

servers = 100                      # try 5
questions = 1000

slow = 0
for _ in range(questions):
    answers = [one_answer() for _ in range(servers)]
    if max(answers) > 100:         # we wait for the last one
        slow += 1
print(servers, "servers:", slow / 10, "% of questions are slow")`,
          'Put the data on *5* servers, and look at the share of slow questions again.',
          'servers = 100  ~> servers = 5  ',
          '/^5 servers: [2-9]\\.\\d %/',
        ),
      ),
    ],
    [
      page(
        'What people choose today',
        `Large systems in the cloud often separate the two: servers that compute, and a storage that keeps. You pay for each of them on its own, and the storage takes care of the copies. Snowflake, Aurora and many newer systems work roughly like this.

Own disks haven’t died out, though. If every millisecond counts, or if you move so much data that the network becomes the bottleneck, it’s still best to compute where the data already is.`,
        table(
          'If you…|then rather\nneed far more at night|shared storage\nneed an answer in 1 ms|own disks\nhave few people|shared storage\nread everything, all the time|own disks\ndon’t know yet|shared storage',
        ),
      ),
    ],
  ),
  2025: lesson(
    [
      page(
        'Somebody plans, somebody works',
        `On a building site, one person has the plan and thirty people work. If the one with the plan goes to lunch, the others go on. They know what they have to do this afternoon.

Large systems are built the same way. The hands do the actual work for users: serving pictures, passing on requests. That’s the [[data plane]]. The brain decides who does what, and notices when somebody’s missing. That’s the [[control plane]].`,
        topo(
          'boss Brain:1:0*|worker Hand 1:0:1|worker Hand 2:1:1|worker Hand 3:2:1|user Users:1:2',
          'Brain>Hand 1:plan|Brain>Hand 2:plan|Brain>Hand 3:plan|Users-Hand 1|Users-Hand 2|Users-Hand 3',
        ),
      ),
      page(
        'Two very different animals',
        `Why keep them apart? Because they want different things. The hands do something simple, millions of times, and must never stop. The brain does something complicated, rarely, and has to be right.

If you mix them, you get the worst of both. Then a mistake in the clever planning software takes down the simple part that was working fine.`,
        table(
          'What|Hands|Brain\nHow often|millions per second|a few per minute\nCode|small, rarely changed|large, changed weekly\nIf it’s down|users notice at once|nobody, for a while\nMost important|keep going|be right',
        ),
      ),
    ],
    [
      page(
        'Say what you want, not what to do',
        `A good brain doesn’t give orders like “start a server now”. It writes down what should be there, looks at what’s really there, and closes the gap. Then it starts again from the beginning. You’ve seen this if you know Kubernetes.

The nice thing about it is that it doesn’t matter why something’s missing. Whether a server crashed or you wanted one more, it’s the same loop. Even a brain that was away itself only has to look again.`,
        cluster(
          `class Brain(Node):
    def start(self):
        self.seen = set()
        self.after(100, "look")

    def on_alive(self, sender):
        self.seen.add(sender)

    def look(self):
        free = [s for s in spare if s not in self.seen]
        for name in free[:max(0, wanted - len(self.seen))]:
            print("start", name)
            self.send(name, "work")
        self.seen = set()
        self.after(100, "look")

wanted = 2                          # try 3
spare = ["H3", "H4"]`,
          'You want one more server. Change nothing but the wish: set `wanted` to `3`.',
          'wanted = 2  ~> wanted = 3 ',
          '/start H4/',
          `class Hand(Node):
    def start(self):
        self.works = self.name in ("H1", "H2")
        self.beat()
    def beat(self):
        if self.works:
            self.send("Brain", "alive")
        self.after(80, "beat")
    def on_work(self, sender):
        if not self.works:
            self.works = True
            self.send("Brain", "alive")
def scene():
    machines(Brain, "Brain")
    machines(Hand, "H1 H2 H3 H4")
    crash("H1", at=150)
    delay(5)
    stop(420)
def end():
    return " ".join(sorted(n.name for n in nodes if n.up and getattr(n, "works", 0))) + " work"`,
        ),
      ),
      page(
        'What the hands need to know',
        `If the hands are to go on without the brain, they need everything in advance. Not “ask me for every request”, but “here’s the whole plan, and it’s valid until noon”.

Engineers call this [[static stability]]: when the brain is gone, everything stays as it is. Nothing new is added, nothing is repaired, but what worked a minute ago still works now. The hands even replace a dead neighbor themselves, because the plan already names a second one.`,
        code(
          `plan 4711, valid until 12:00

pictures 0-49    server 3, else server 8
pictures 50-99   server 5, else server 1
alerts           server 2, else server 6`,
          [0],
          'Everything a hand has to know, on one page',
        ),
      ),
    ],
    [
      page(
        'The day it comes back',
        `There’s one more moment to think about: the brain comes back after an hour, and all 5,000 hands ask for the new plan in the same second. It breaks down again. The large clouds have learned this the hard way.

So let the brain publish the plan as a file that anyone can fetch, and let every hand wait for a random moment. Then a big day for the brain looks exactly like a normal one.`,
        flip(
          'All at once=5,000 requests in one second. The brain manages 200, and most of them ask again.',
          'Spread out=The same 5,000 over a minute, from a simple file. That’s 83 per second.',
          columns('1st second:5000|2nd:4800|3rd:4600|4th:4400', '', 'Requests'),
          columns('1st second:83|2nd:85|3rd:81|4th:84|The brain can do:200', '', 'Requests'),
        ),
      ),
    ],
  ),
  2026: lesson(
    [
      page(
        'One big ship, or ten boats?',
        `Night Watch is growing, and 48 universities now use the catalog. You could build one big system for all of them. If it breaks, it breaks for all 48.

Or you build the same small system several times and give each one a few universities. These copies are called [[cells|cell]]. They share nothing: no database, no queue, no deployment. If one of them sinks, the others don’t even get wet.`,
        racks(
          'Cell 1=servers:A B|Cell 2!=servers:C* D*|Cell 3=servers:E F|Cell 4=servers:G H',
          'Only a quarter of the universities notices that cell 2 is down',
        ),
      ),
      page(
        'How far does the damage reach?',
        `You can’t prevent all mistakes. But you can decide how many people one mistake reaches. This is called the [[blast radius]].

A useful question in every review: if this part does the worst thing it can do, who notices? If the answer is “everybody”, look for a line along which you can cut.`,
        dial(
          'Number of cells',
          '1|2|*4|8|24',
          (n) =>
            `With {} ${n === 1 ? 'cell' : 'cells'}, a broken one hits **${48 / n} of 48** universities. You look after ${n === 1 ? 'one system' : n + ' systems'}.`,
          (n) =>
            racks(
              Array.from(
                { length: Math.min(n, 8) },
                (_, i) => `${i ? '' : ''}${i + 1}${i ? '' : '!'}=:${i ? 'A' : 'C*'}`,
              ).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Small enough to know',
        `Cells have a second advantage that’s easy to overlook. A system that’s ten times as large behaves in ways nobody has ever tested. A cell never grows. When it’s full, you build another one of the same size.

So you know what the maximum is, because you’ve tried it. And a new version goes to one cell first. If something’s wrong, 1 of 12 notices, and the other 11 never get it.`,
        story(
          ':ruler: One size=You test a cell with 4 universities until it breaks. Now you know its limit.|:box: Full? Build another=The next 4 get a new cell, exactly like the others.|:flag: One goes first=The new version runs in cell 1 for a day.|:copy: Then the rest=If nothing happens, the others follow, a few at a time.',
        ),
      ),
      page(
        'The door has to be simple',
        `Somebody has to know which university lives in which cell. This door stands in front of all cells, and that makes it the one part that still reaches everyone. So it may do almost nothing: look up a name in a small table, and pass the request on.

If you catch yourself adding “just one more feature” to the door, stop. Every line in there has a blast radius of 48.`,
        topo(
          'user Users:0:1|router Door:1:1*|box Cell 1:2:0|box Cell 2:2:1|box Cell 3:2:2',
          'Users>Door|Door>Cell 1:A to P|Door>Cell 2:Q to S|Door>Cell 3:T to Z',
        ),
      ),
    ],
    [
      page(
        'What cells make harder',
        `It isn’t free. Questions across all cells are hard, such as “how many flashes were there this year?”. And if one university grows a lot, it has to move, while people are working.

Every system also has a customer who’s bigger than a whole cell. Decide early what happens then. Tap the four questions that come with cells.`,
        parts(
          'stack',
          ':search: Questions across cells=Each cell reports its numbers to a separate place every night. Nobody asks all cells live.|:swap: Moving=Copy, catch up, switch over in the door. Practice it before you need it.|:ruler: The big one=It gets a cell of its own, or it’s split by telescope.|:scale: Spare room=Every cell needs its own reserve. Ten small ones are more than a big one.',
        ),
      ),
    ],
  ),
  2027: lesson(
    [
      page(
        'Three ways to ask for something',
        `You need something from a colleague. You can call and stay on the phone until it’s done. You can say “please do this” and hang up. Or you put a note on the board that says what has happened, and whoever cares reads it.

Programs have the same three ways. The first one is a request, the second one a message to a [[queue]], and the third one an [[event]].`,
        tiles(
          ':phone: Ask and wait=“Give me the entry for M31.” You need the answer now.|:mail: Tell and go on=“Please make a small picture.” Somebody will do it soon.|:pin: Leave a note=“There’s a new picture.” You don’t know who reads it.',
        ),
      ),
      page(
        'Waiting is contagious',
        `The first way is the easiest to understand, and often it’s the right one. But whoever asks also takes over the other side’s problems. If A asks B and B asks C, then A is only as quick as all three together. And if C is down, A is down as well.

With notes, that’s different. The camera writes “new picture” and goes on. If the finder is down, the notes pile up, and nobody in front of it notices.`,
        shifts(
          'Camera:0-1 asks;1-9? waits|Finder:1-3 looks;3-8? waits|Catalog:3-8 is slow!',
          's',
          '',
          'The catalog is slow today, so the camera stands still',
          10,
        ),
      ),
    ],
    [
      page(
        'What ties two programs together',
        `Two programs can depend on each other in several ways: in time, because both have to run at the same moment. In place, because one knows the other’s address. In form, because both have to understand the same message.

Each way of talking unties some of these knots. No way unties the last one. If you change what a note looks like, everyone who reads it will notice.`,
        table(
          'Way|Same moment|Knows the other|Same words\nAsk and wait|yes|yes|yes\nTell and go on|no|only the queue|yes\nLeave a note|no|no|yes',
        ),
      ),
      page(
        'When a note is the wrong choice',
        `Notes sound better in every respect, so why not use them everywhere? Because you lose the answer. Move the mirror to Vega: did it work? With a note, you’d have to wait for another note and match the two.

And when something doesn’t happen, there’s no error message. There’s just silence, and somebody has to notice it. Compare the two for a command.`,
        flip(
          'Ask and wait=After 40 ms, you know: it moves, or it doesn’t and here’s the reason.',
          'Leave a note=Written in 2 ms. Whether anybody moves the mirror is something you find out by looking.',
          lanes('You|Telescope', '0>1 Move to Vega|1 Checks the clouds|1>0 No, it’s raining'),
          lanes('You|Board|Telescope', '0>1 Please move to Vega|1>0 Noted|2 Is switched off'),
        ),
      ),
    ],
    [
      page(
        'A rule that nearly always helps',
        `Ask yourself whether the person in front has to know the result in order to go on. If yes, ask and wait. If no, write it down and go on.

Kai opens an entry in the catalog: Kai needs the answer, so ask. A picture has arrived and needs a small version, a place in the archive and a check for flashes: nobody has to wait for any of that. One note is enough, and three programs read it.`,
        choose('open an entry|make a small picture|a new picture is there|move the mirror', [
          'You want to {}: **ask and wait**. Without the answer, there’s nothing to show.',
          'You want to {}: **tell and go on**. It’s done within a few seconds, and nobody’s watching.',
          'You report that {}: **leave a note**. Today, three programs care about it. Next year, there may be five.',
          'You want to {}: **ask and wait**. You have to know whether it worked before you take a picture.',
        ]),
      ),
    ],
  ),
  2028: lesson(
    [
      page(
        'What do you stand on?',
        `Every service needs others. The website needs the catalog, the catalog needs a disk, and the disk needs the network. So far, so good: it’s a tower, and you can say what’s at the bottom.

A tower has a property that you’ll only appreciate later. You can start it from the bottom to the top. Everything finds what it needs, because that’s already running.`,
        parts(
          'stack',
          'Website=Needs the catalog and login.|Login=Needs the catalog, because that’s where the people are stored.|Catalog=Needs a disk.|Disks=Need the network.|Network=Needs nothing. That’s what makes it the bottom.',
        ),
      ),
      page(
        'A small arrow closes the circle',
        `Now somebody has a good idea: the network settings should only be changed by people who’ve logged in. That’s sensible. So the network asks the login service from now on.

Nothing happens, for two years. All of them are running, and everyone finds everyone. Only one day, everything goes out at once, and then the network waits for the login, the login for the catalog, the catalog for the disk, and the disk for the network.`,
        topo(
          'box Login:0:0|disk Catalog:1:0|disk Disks:1:1|router Network:0:1*',
          'Login>Catalog|Catalog>Disks|Disks>Network|Network>Login:new*',
        ),
      ),
    ],
    [
      page(
        'It has really happened',
        `In October 2021, Facebook disappeared from the internet for about six hours. A command had taken down the connections between its data centers. The servers that tell the world Facebook’s addresses noticed that they’d lost touch, and withdrew themselves.

So the tools that people would have used for the repair couldn’t be reached either. Even getting into the buildings took longer than usual, because everything there is well protected. The company described it itself afterward.`,
        story(
          ':wrench: 15:39 UTC=A command meant for maintenance cuts the lines between the data centers.|:x: Minutes later=The name servers withdraw. Nobody finds facebook.com anymore.|:lock: Then=Tools and access need the same network that’s missing.|:user: On site=People drive to the data centers and repair it by hand.|:clock: About 22:00=The first services come back, slowly and one after another.',
        ),
      ),
      page(
        'Let a program find the circle',
        `Nobody sees such a circle by looking at a drawing with eighty boxes. A program does. It keeps starting everything whose needs are met, until nothing’s left. If something is left over, that’s your circle.

Run it once, and then give the network a way to start without the login.`,
        python(
          `needs = {
    "website": ["catalog", "login"],
    "login": ["catalog"],
    "catalog": ["disks"],
    "disks": ["network"],
    "network": ["login"],          # try []
}
running = []
while True:
    ready = [name for name in needs if name not in running
             and all(n in running for n in needs[name])]
    if not ready:
        break
    print("start:", ", ".join(ready))
    running += ready

stuck = [name for name in needs if name not in running]
print("stuck in a circle:", stuck or "nobody")`,
          'Let the network start with settings from its own disk. Empty its list.',
          '"network": ["login"],  ~> "network": [],  ',
          'stuck in a circle: nobody',
        ),
      ),
    ],
    [
      page(
        'Need it, or use it?',
        `Hardly ever does the solution mean giving something up. It’s about the difference between *needing* and *using*. The network may use the login service, as long as it starts with the last known settings when that one doesn’t answer.

For every arrow in your drawing, there should be a sentence about what happens if the other side isn’t there. “Then we’re down as well” is a valid answer. It just shouldn’t be the only one.`,
        compare(
          ':link: Needs=No login, no network. Both stay dark until somebody comes with a cable.',
          ':copy: Uses=No login? Then the network starts with yesterday’s settings and asks again later.',
          code('settings = ask(login)\nstart(settings)', [0]),
          code('settings = ask(login) or last_known()\nstart(settings)', [0]),
        ),
      ),
    ],
  ),
  2029: lesson(
    [
      page(
        'The wall in Palma',
        `In the evening, there’s a wall with paper, and there are three pens. The task: every telescope has to know what to look at next, all night. There’s one schedule per night, and astronomers can ask for changes until the last minute.

Thabo draws one boss in Palma. Leilani draws a small copy for each mountain. Elin draws five equal servers that vote. All three are good, and all three will be wrong for somebody.`,
        tiles(
          ':crown: Thabo=One boss in Palma, with a deputy in Andes. The others ask.|:copy: Leilani=Each mountain has its own schedule and its own servers.|:vote: Elin=Five equals. A change counts if three agree.',
        ),
      ),
      page(
        'Four questions for a sketch',
        `Don’t ask which one’s better. Ask each sketch the same four questions, and write the answers underneath. After that, the discussion is usually short.

The questions are the lessons of this unit. You can use them for any drawing, also for the ones that you’ll see at your next company.`,
        walk(
          ':brain: Who remembers?=Where’s the schedule, and what’s gone if that server is gone?|:crown: Who may change it?=One, several, or a majority? What happens to two changes at the same time?|:link: Who waits for whom?=What does a telescope do if nobody answers?|:bolt: Who notices a mistake?=If a new version is broken, is it one mountain or all five?',
        ),
      ),
    ],
    [
      page(
        'The same night, three times',
        `Here are the answers for the schedule. Look at the row with the cut line. It happens four times a year, and it’s a clear night each time, because nobody remembers the others.

The schedule has a property that decides everything: Hilo’s telescope only needs Hilo’s schedule. There’s nothing the five would have to agree on.`,
        table(
          'What happens|One boss|Five cells|Votes\nA server dies|2 min pause|2 min, one site|nothing\nThe line is cut|Hilo stands still|nothing|Hilo stands still\nA broken version|all five|one|one\nServers to look after|2|10|5',
        ),
      ),
      page(
        'And now for catalog numbers',
        `Every new flash gets a number, and no number may be given out twice. With cells, two mountains could both give out number 4711. So do you need a boss here after all?

Not if you cut the numbers as well. Andes gives out A-1, A-2, A-3, and Cape gives out C-1, C-2. They never clash, although nobody asks anybody. It’s the cheapest trick in this whole course: give everyone their own part of the numbers.`,
        flip(
          'One counter=Unique, and nobody gets a number while the line is cut.',
          'One counter each=Unique as well, because the letter in front tells them apart.',
          ladder('Hilo|Palma', '0>1:0:65:a number, please|1>0:65:130:4711'),
          table('Andes|Cape|Hilo\nA-1|C-1|H-1\nA-2|C-2|H-2\nA-3|C-3|H-3'),
        ),
      ),
    ],
    [
      page(
        'What goes with you from the wall',
        `In the end, Leilani’s sketch wins for the schedule, and Thabo’s for the catalog. Elin’s will come back in a later unit, when it’s about who’s in charge at all.

You’ve probably noticed that nobody asked which database it should be. That comes later, and by then, it’s an easy question.`,
        cheat(
          'Shapes of a system',
          'Memory: Few places, and well looked after|Changes: One boss, several, or a majority|Files: Own disks are quick, shared ones are flexible|Brain and hands: The hands go on with the last plan|Cells: Many small copies, and a very simple door|Talking: Ask if you need the answer, else leave a note|Circles: Every arrow has a plan B',
        ),
      ),
    ],
  ),
}
